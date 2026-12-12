// 超短剧 idj1 shortdrama plugin
const BASE = 'https://tvriyv.shanekids.com';
const UA = 'Mozilla/5.0 (Linux; Android 14; 22127RK46C/Pixel5) Chrome/120 Mobile';

function s(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
function txt(node) { return node ? s(node.text()) : ''; }

function headers(referer) {
  return {
    'User-Agent': UA,
    'Referer': referer || BASE + '/',
    'Accept-Language': 'zh-CN,zh;q=0.9'
  };
}

async function get(url, referer) {
  const res = await host.http.request({ url: url, method: 'GET', headers: headers(referer), timeout: 20000 });
  if (res.status === 404) throw host.error('E_NOT_FOUND', '页面不存在');
  if (res.status < 200 || res.status >= 300) throw host.error('E_HTTP', 'HTTP ' + res.status);
  const body = String(res.body == null ? '' : res.body);
  if (!body.trim()) throw host.error('E_PARSE', '页面为空');
  return { body: body, url: res.url || url, doc: host.html.parse(body, res.url || url) };
}

async function postJson(url, payload, referer) {
  const h = headers(referer);
  h['Content-Type'] = 'application/json';
  const res = await host.http.request({
    url: url, method: 'POST', headers: h,
    body: JSON.stringify(payload), timeout: 20000
  });
  const body = String(res.body == null ? '' : res.body);
  let j = null;
  try { j = JSON.parse(body); } catch (_) {}
  return { status: res.status, body: body, json: j };
}

function parsePager(doc) {
  const body = doc.html ? doc.html() : '';
  const m = String(body).match(/<span>\s*(\d+)\s*\/\s*(\d+)\s*<\/span>/);
  if (m) return { cur: parseInt(m[1], 10), total: parseInt(m[2], 10) };
  return { cur: 0, total: 0 };
}

function parseCards(doc, pageUrl) {
  const items = [];
  const seen = {};
  for (const a of doc.select('a.card')) {
    const href = s(a.attr('href'));
    const m = String(href).match(/\/drama\/([A-Za-z0-9_\-]+)/);
    if (!m) continue;
    const slug = m[1];
    if (seen[slug]) continue;
    let title = s(a.attr('title'));
    if (!title) title = txt(a.selectFirst('.card-title'));
    if (!title) title = slug;
    const img = a.selectFirst('img');
    let cover = '';
    if (img) cover = s(img.attr('src') || img.attr('data-src') || '');
    let remark = txt(a.selectFirst('.card-eps'));
    seen[slug] = true;
    const item = { id: slug, title: title };
    if (cover) item.cover = cover.indexOf('http') === 0 ? cover : (BASE + '/' + cover.replace(/^\/+/, ''));
    if (remark) item.remarks = remark;
    items.push(item);
  }
  return items;
}

function parseCategories(doc) {
  const out = [{ id: 'explore', name: '最新', isHome: true }];
  const seen = { explore: true };
  for (const a of doc.select('a.chip')) {
    const href = s(a.attr('href'));
    const m = String(href).match(/\/tag\/([^\/?#]+)/);
    if (!m) continue;
    let tag = m[1];
    try { tag = decodeURIComponent(tag); } catch (_) {}
    const name = txt(a);
    if (!tag || !name || seen[tag]) continue;
    seen[tag] = true;
    out.push({ id: 'tag:' + tag, name: name });
  }
  return out;
}

function parseDetail(doc, slug) {
  let title = '';
  const h1 = doc.selectFirst('h1');
  if (h1) title = txt(h1);
  if (!title) {
    const og = doc.selectFirst('meta[property="og:title"]');
    if (og) title = s(og.attr('content')).replace(/\s*-.*$/, '');
  }
  if (!title) throw host.error('E_PARSE', '详情页没有标题');

  let cover = '';
  const ogi = doc.selectFirst('meta[property="og:image"]');
  if (ogi) cover = s(ogi.attr('content'));

  let desc = '';
  const md = doc.selectFirst('meta[name="description"]');
  if (md) desc = s(md.attr('content')).slice(0, 500);

  const body = doc.html ? doc.html() : '';
  let did = '';
  const dm = String(body).match(/data-drama-id="(\d+)"/);
  if (dm) did = dm[1];

  let seqs = [];
  const seqSet = {};
  const reSeq = /data-seq="(\d+)"/g;
  let sm;
  while ((sm = reSeq.exec(body)) !== null) {
    const n = parseInt(sm[1], 10);
    if (!seqSet[n]) { seqSet[n] = true; seqs.push(n); }
  }
  seqs.sort(function (a, b) { return a - b; });

  if (!seqs.length) {
    const pd = doc.selectFirst('script#player-data');
    if (pd) {
      try {
        const arr = JSON.parse(pd.text());
        const set2 = {};
        for (const o of arr) {
          if (!o || o.seq == null) continue;
          const n = parseInt(o.seq, 10);
          if (!isNaN(n) && !set2[n]) { set2[n] = true; seqs.push(n); }
        }
        seqs.sort(function (a, b) { return a - b; });
      } catch (_) {}
    }
  }
  return { title: title, cover: cover, desc: desc, did: did, seqs: seqs };
}

function derivePublic(m3u8Text) {
  const lines = String(m3u8Text || '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.charAt(0) === '#') continue;
    const m = line.match(/^(https?:\/\/[^\/]+)\/(.+)\/[^\/]+\.(?:ts|m4s|mp4|aac|m4a)(?:\?.*)?$/);
    if (m) return m[1] + '/' + m[2] + '/playlist.m3u8';
  }
  return '';
}

export default {
  async home() {
    const { doc } = await get(BASE + '/explore?page=1', BASE + '/');
    const items = parseCards(doc, BASE + '/explore?page=1');
    const categories = parseCategories(doc);
    if (!items.length) throw host.error('E_PARSE', '首页没有内容');
    return { categories: categories, items: items };
  },

  async category({ id, page }) {
    const rawId = s(id) || 'explore';
    const p = parseInt(page, 10) || 1;
    let url;
    if (rawId.indexOf('tag:') === 0) {
      const tag = rawId.slice(4);
      url = BASE + '/tag/' + encodeURIComponent(tag) + '?page=' + p;
    } else {
      url = BASE + '/explore?page=' + p;
    }
    const { doc } = await get(url, BASE + '/');
    const items = parseCards(doc, url);
    const pg = parsePager(doc);
    let hasMore = items.length > 0;
    if (pg.total > 0) hasMore = p < pg.total && items.length > 0;
    return { items: items, page: p, hasMore: hasMore };
  },

  async search({ keyword, page }) {
    const kw = s(keyword);
    if (!kw) return { items: [], page: 1, hasMore: false };
    const url = BASE + '/search?q=' + encodeURIComponent(kw);
    const { doc } = await get(url, BASE + '/');
    const items = parseCards(doc, url);
    return { items: items, page: 1, hasMore: false };
  },

  async detail({ id }) {
    const slug = s(id).split('|')[0];
    if (!slug) throw host.error('E_NOT_FOUND', '缺少剧集 ID');
    const { doc, url } = await get(BASE + '/drama/' + encodeURIComponent(slug), BASE + '/');
    const info = parseDetail(doc, slug);
    if (!info.seqs.length || !info.did) throw host.error('E_PARSE', '没有解析到剧集');
    const episodes = info.seqs.map(function (sq, i) {
      return { id: slug + '|' + info.did + '|' + sq, name: '第' + (i + 1) + '集' };
    });
    return {
      title: info.title,
      cover: info.cover || undefined,
      desc: info.desc || '',
      lines: [{ name: '默认', episodes: episodes }],
      totalEps: episodes.length,
      episodeLabel: '共 ' + episodes.length + ' 集'
    };
  },

  async play({ episodeId, id }) {
    let raw = s(episodeId);
    if (raw.indexOf('$') >= 0) raw = raw.split('$').pop();
    if (!raw) raw = s(id);
    if (!raw) throw host.error('E_PARSE', '缺少播放 ID');

    if (raw.indexOf('http') === 0) {
      return { streams: [{ name: '默认', url: raw, format: 'hls', headers: headers(BASE + '/') }] };
    }

    const parts = raw.split('|');
    let slug = '', did = '', seq = '';
    if (parts.length >= 3) { slug = parts[0]; did = parts[1]; seq = parts[2]; }
    else if (parts.length === 2) { slug = ''; did = parts[0]; seq = parts[1]; }
    else throw host.error('E_PARSE', '播放 ID 格式不对');

    const referer = BASE + '/drama/' + encodeURIComponent(slug || did);

    const r = await postJson(BASE + '/api/play', {
      drama_id: parseInt(did, 10) || did,
      seq: parseInt(seq, 10) || seq,
      view: Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2)
    }, referer);

    if (!r.json || !r.json.ok) {
      const err = r.json && r.json.error ? String(r.json.error) : ('HTTP ' + r.status);
      throw host.error('E_HTTP', '取链失败：' + err);
    }

    let src = String(r.json.src || '');
    if (!src) throw host.error('E_PARSE', '取链返回空 src');
    if (src.indexOf('http') !== 0) src = BASE + '/' + src.replace(/^\/+/, '');

    let m3u8Text = '';
    try {
      const res2 = await host.http.request({ url: src, method: 'GET', headers: headers(referer), timeout: 20000 });
      if (res2.status >= 200 && res2.status < 300) m3u8Text = String(res2.body || '');
    } catch (_) {}

    const pub = derivePublic(m3u8Text);
    if (pub) {
      let pubOk = false;
      try {
        const res3 = await host.http.request({ url: pub, method: 'GET', headers: headers(BASE + '/'), timeout: 20000 });
        if (res3.status >= 200 && res3.status < 300 && String(res3.body || '').indexOf('#EXTM3U') >= 0) pubOk = true;
      } catch (_) {}
      if (pubOk) {
        return {
          streams: [{ name: '默认', url: pub, format: 'hls', headers: { 'User-Agent': UA } }],
          expiresAt: Math.floor(Date.now() / 1000) + 1800
        };
      }
    }

    return {
      streams: [{ name: '默认', url: src, format: 'hls', headers: headers(referer) }],
      expiresAt: Math.floor(Date.now() / 1000) + 300
    };
  }
};