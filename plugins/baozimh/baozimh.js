// 包子漫画 · iDuanJu idj1 外部漫画插件
const MIRRORS = ['https://cn.webmota.com', 'https://www.webmota.com', 'https://cn.baozimh.com', 'https://www.baozimh.com'];
const COVER_BASE = 'https://static-tw.baozimh.com/cover/';
const CATEGORIES = [
  ['all|all', '全部'], ['all|cn', '国漫'], ['all|jp', '日本'], ['all|kr', '韩国'],
  ['lianai|all', '恋爱'], ['rexie|all', '热血'], ['xuanhuan|all', '玄幻'], ['gaoxiao|all', '搞笑'],
  ['kehuan|all', '科幻'], ['xuanyi|all', '悬疑'], ['gufeng|all', '古风']
].map(([id, name]) => ({ id, name }));

function unescapeHtml(s) {
  return String(s || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').trim();
}

async function fetchMirror(path) {
  let lastErr = null;
  for (const base of MIRRORS) {
    try {
      const r = await host.http.request({ url: base + path, direct: true, timeout: 15000 });
      if (r.status >= 200 && r.status < 300) {
        const body = String(r.body || '');
        if (body.indexOf('challenge_required') >= 0) {
          lastErr = host.error('E_HTTP', base + ' 需要人机验证');
          continue;
        }
        return body;
      }
      lastErr = host.error('E_HTTP', 'HTTP ' + r.status);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || host.error('E_NETWORK', '包子漫画镜像均不可达');
}

function parseListJson(raw) {
  let o = null;
  try { o = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (_) { o = null; }
  const arr = (o && Array.isArray(o.items)) ? o.items : [];
  const items = [];
  for (const it of arr) {
    const id = String((it && it.comic_id) || '').trim();
    const title = String((it && it.name) || '').trim();
    if (!id || !title) continue;
    const topicImg = String((it && it.topic_img) || (id + '.jpg')).trim();
    items.push({
      id,
      title,
      cover: topicImg.startsWith('http') ? topicImg.replace(/^http:\/\//, 'https://') : (COVER_BASE + topicImg),
      author: String((it && it.author) || '').trim(),
      tags: Array.isArray(it && it.type_names) ? it.type_names.map(String) : []
    });
  }
  return { items, hasMore: !!(o && typeof o.next === 'string' && items.length > 0) };
}

function parseCardsHtml(html) {
  const items = [], seen = {};
  const re = /<a href="\/comic\/([^"/]+)" title="([^"]*)"[^>]*class="comics-card__poster[^"]*"[^>]*>\s*<amp-img[^>]*src="([^"]+)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const id = m[1];
    if (!id || seen[id]) continue;
    seen[id] = 1;
    items.push({
      id,
      title: unescapeHtml(m[2]),
      cover: unescapeHtml(m[3]).replace(/^http:\/\//, 'https://')
    });
  }
  return items;
}

function parseChapterPages(html) {
  const out = [], seen = {};
  const re = /<amp-img[^>]*id="chapter-img-[^"]*"[^>]*>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const tag = m[0];
    const ds = tag.match(/data-src="([^"]+)"/) || tag.match(/src="([^"]+)"/);
    if (!ds || !ds[1]) continue;
    const fixed = unescapeHtml(ds[1]).replace(/^https?:\/\/[a-z0-9-]+\.bzcdn\.net\//i, 'https://static-tw.baozimh.com/').replace(/^http:\/\//, 'https://');
    if (fixed && !seen[fixed]) {
      seen[fixed] = 1;
      out.push(fixed);
    }
  }
  return out;
}

export default {
  async home() {
    const body = await fetchMirror('/api/bzmhq/amp_comic_list?type=all&region=all&state=all&filter=*&page=1&limit=36&language=cn');
    const r = parseListJson(body);
    return { categories: CATEGORIES, items: r.items, hasMore: r.hasMore };
  },

  async category({ id = 'all|all', page = 1 }) {
    const parts = String(id || 'all|all').split('|');
    const t = encodeURIComponent(parts[0] || 'all');
    const reg = encodeURIComponent(parts[1] || 'all');
    const body = await fetchMirror(`/api/bzmhq/amp_comic_list?type=${t}&region=${reg}&state=all&filter=*&page=${page}&limit=36&language=cn`);
    return parseListJson(body);
  },

  async search({ keyword = '', page = 1 }) {
    if (page > 1 || !String(keyword).trim()) return { items: [], hasMore: false };
    const body = await fetchMirror('/search?q=' + encodeURIComponent(String(keyword).trim()));
    return { items: parseCardsHtml(body), hasMore: false };
  },

  async detail({ id }) {
    const html = await fetchMirror('/comic/' + encodeURIComponent(String(id)));
    const doc = host.html.parse(html);
    const titleEl = doc.selectFirst('.comics-detail__title');
    const authorEl = doc.selectFirst('.comics-detail__author');
    const descEl = doc.selectFirst('.comics-detail__desc');
    const tags = doc.select('.tag-list .tag').map(el => el.text().trim()).filter(Boolean);
    const status = tags.find(t => t.indexOf('连载') >= 0 || t.indexOf('完结') >= 0) || '';
    const cleanTags = tags.filter(t => t !== status);

    const seen = {}, raw = [];
    const re = /comic_id=[^&"]+&amp;section_slot=(\d+)&amp;chapter_slot=(\d+)"[^>]*>\s*<div[^>]*>\s*<span[^>]*>([^<]*)<\/span>/g;
    let m;
    while ((m = re.exec(html)) !== null) {
      const sec = parseInt(m[1], 10), ch = parseInt(m[2], 10);
      const key = sec + '_' + ch;
      if (seen[key]) continue;
      seen[key] = 1;
      raw.push({ sec, ch, id: key, name: unescapeHtml(m[3]) || ('第' + (raw.length + 1) + '话') });
    }
    raw.sort((a, b) => (a.sec - b.sec) || (a.ch - b.ch));
    const chapters = raw.map(c => ({ id: c.id, name: c.name }));
    return {
      title: titleEl ? titleEl.text().trim() : '',
      author: authorEl ? authorEl.text().trim() : '',
      desc: descEl ? descEl.text().trim() : '',
      status,
      tags: cleanTags,
      chapters
    };
  },

  async pages({ id, mangaId, chapterId }) {
    const cid = String(id || mangaId || '').trim(), chId = String(chapterId || '').trim();
    if (!cid || !chId) throw host.error('E_NOT_FOUND', '缺少漫画或章节 ID');
    const out = [], seen = {};
    let path = `/comic/chapter/${cid}/${chId}.html`;
    for (let n = 2; n <= 12; n++) {
      const html = await fetchMirror(path);
      for (const u of parseChapterPages(html)) {
        if (!seen[u]) { seen[u] = 1; out.push(u); }
      }
      if (html.indexOf(`/${cid}/${chId}_${n}.html`) < 0) break;
      path = `/comic/chapter/${cid}/${chId}_${n}.html`;
    }
    if (!out.length) throw host.error('E_NOT_FOUND', '本章没有图片（可能需要登录或已下架）');
    return { images: out.map(url => ({ url })) };
  }
};
