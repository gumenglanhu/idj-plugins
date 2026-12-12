// idj1 单文件插件：短剧聚合站（xsg-base64-v2 混淆壳 / HTML 全链路）
// 无 import，联网只走 host.http.request，分类动态抓不硬编码

const HOST = 'https://www.sub807.com';
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.6723.58 Mobile Safari/537.36';
const HEADERS = { 'User-Agent': UA, 'Referer': HOST + '/' };

// ---------- 纯手写 base64 解码（不依赖 atob / host.codec） ----------
function b64decode(str) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let bin = '';
  let buf = 0, bits = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charAt(i);
    if (c === '=') break;
    const v = chars.indexOf(c);
    if (v < 0) continue;
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bin += String.fromCharCode((buf >>> bits) & 255);
      buf = buf & ((1 << bits) - 1);
    }
  }
  return bin;
}

// ---------- UTF-8 手写解码（atob 出 latin1，转码点，不用 TextDecoder） ----------
function utf8Decode(bin) {
  let out = '';
  let i = 0;
  const n = bin.length;
  while (i < n) {
    const c = bin.charCodeAt(i++);
    if (c < 0x80) {
      out += String.fromCharCode(c);
    } else if (c >= 0xC0 && c < 0xE0 && i < n) {
      const c2 = bin.charCodeAt(i++);
      out += String.fromCharCode(((c & 0x1F) << 6) | (c2 & 0x3F));
    } else if (c >= 0xE0 && c < 0xF0 && i + 1 < n) {
      const c2 = bin.charCodeAt(i++);
      const c3 = bin.charCodeAt(i++);
      out += String.fromCharCode(((c & 0x0F) << 12) | ((c2 & 0x3F) << 6) | (c3 & 0x3F));
    } else if (c >= 0xF0 && i + 2 < n) {
      const c2 = bin.charCodeAt(i++);
      const c3 = bin.charCodeAt(i++);
      const c4 = bin.charCodeAt(i++);
      let cp = ((c & 0x07) << 18) | ((c2 & 0x3F) << 12) | ((c3 & 0x3F) << 6) | (c4 & 0x3F);
      cp -= 0x10000;
      out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF));
    } else {
      out += '\uFFFD';
    }
  }
  return out;
}

// ---------- 整页 xsg-base64-v2 解码 ----------
function decodeShell(html) {
  if (!html) return '';
  if (html.indexOf('__xsg_hv_gate.php') >= 0) return html;
  // 精确抓 <script data-xsg-obfuscation="xsg-base64-v2">...</script>
  const scRe = /<script[^>]*data-xsg-obfuscation="xsg-base64-v2"[^>]*>([\s\S]*?)<\/script>/;
  const scm = scRe.exec(html);
  let code = '';
  if (scm) {
    code = scm[1];
  } else {
    // 退路：所有 script 里找最长 base64
    const allRe = /<script[^>]*>([\s\S]*?)<\/script>/g;
    let m, best = '';
    while ((m = allRe.exec(html)) !== null) {
      const s = m[1];
      const b64Re = /[A-Za-z0-9+/]{1000,}={0,2}/g;
      let bm;
      while ((bm = b64Re.exec(s)) !== null) {
        if (bm[0].length > best.length) best = bm[0];
      }
    }
    if (!best) return html;
    code = best;
  }
  // 从 code 里抓 )("BASE64") 括号内的串
  let b64 = '';
  const pm = /\)\s*\(\s*"([A-Za-z0-9+/=]{100,})"\s*\)/.exec(code);
  if (pm) b64 = pm[1];
  if (!b64) {
    const bm2 = /[A-Za-z0-9+/]{1000,}={0,2}/.exec(code);
    if (bm2) b64 = bm2[0];
  }
  if (!b64) return html;
  try {
    const bin = b64decode(b64);
    const t = utf8Decode(bin);
    if (t.indexOf('<') >= 0) return t;
    return t;
  } catch (e) {
    return html;
  }
}

// ---------- 请求封装：唯一联网入口 ----------
function fnv1a(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  let hex = (h >>> 0).toString(16);
  while (hex.length < 8) hex = '0' + hex;
  return hex;
}

function needsGate(html) {
  return !!html && html.indexOf('__xsg_hv_gate.php') >= 0;
}

async function gatePass(html) {
  let ch = '';
  let rh = '';
  const mc = /var\s+CH\s*=\s*"([^"]+)"/.exec(html);
  if (mc) ch = mc[1];
  const mr = /var\s+RH\s*=\s*"([^"]+)"/.exec(html);
  if (mr) rh = mr[1];
  if (!ch || !rh) return false;
  const mode = 'auto_mobile';
  const proof = fnv1a(ch + '|' + rh + '|' + mode + '|xsg_3tier_2026');
  const payload = {
    ch: ch,
    proof: proof,
    mode: mode,
    hl: '0',
    tr: '0',
    pf: 'Linux arm',
    gpu: '',
    tp: 1,
    cr: 1,
    ref: ''
  };
  try {
    const r = await host.http.request({
      url: HOST + '/__xsg_hv_gate.php',
      method: 'POST',
      headers: Object.assign({}, HEADERS, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
      timeout: 15000
    });
    if (!r) return false;
    const body = r.body || r.text || '';
    try {
      const j = JSON.parse(body);
      if (j && (j.ok || j.success)) return true;
      if (j && j.dead) return false;
      return false;
    } catch (e) {
      return body.indexOf('"ok"') >= 0 && body.indexOf('true') >= 0;
    }
  } catch (e) {
    return false;
  }
}

async function get(url) {
  let res;
  try {
    res = await host.http.request({
      url: url,
      method: 'GET',
      headers: HEADERS,
      timeout: 20000
    });
  } catch (e) {
    throw host.error('E_NETWORK', '请求失败: ' + (e && e.message ? e.message : String(e)));
  }
  if (!res || typeof res.status !== 'number') {
    throw host.error('E_NETWORK', '空响应');
  }
  if (res.status < 200 || res.status >= 300) {
    throw host.error('E_HTTP', 'HTTP ' + res.status);
  }
  let text = res.body || res.text || '';
  if (needsGate(text)) {
    const ok = await gatePass(text);
    if (!ok) {
      throw host.error('E_CF_REQUIRED', '人机验证未通过');
    }
    try {
      const r2 = await host.http.request({
        url: url,
        method: 'GET',
        headers: HEADERS,
        timeout: 20000
      });
      if (r2 && r2.status >= 200 && r2.status < 300) {
        text = r2.body || r2.text || text;
      }
    } catch (e) {
      // 重试失败保留原文本，后续解析自然暴露结构问题
    }
    if (needsGate(text)) {
      throw host.error('E_CF_REQUIRED', '过闸后仍返回验证页');
    }
  }
  const dec = decodeShell(text);
  try {
    host.log('[subvod] url=' + url.slice(0, 60) + ' raw=' + text.length + ' dec=' + dec.length + ' same=' + (dec === text) + ' hasGate=' + needsGate(text));
  } catch (e) {}
  return { text: dec, url: url };
}

// ---------- 相对转绝对 ----------
function absUrl(u) {
  if (!u) return '';
  const s = String(u).trim();
  if (s.indexOf('//') === 0) return 'https:' + s;
  if (/^https?:/i.test(s)) return s;
  return HOST + '/' + s.replace(/^\/+/, '');
}

function stripTags(s) {
  return String(s == null ? '' : s).replace(/<[^>]*>/g, '').trim();
}

// ---------- 只截第一个 module-video-list 区块（分页列表） ----------
function listBlock(html) {
  if (!html) return '';
  const i = html.indexOf('<div class="module-video-list');
  if (i < 0) return html;
  const j = html.indexOf('<div class="module-video-list', i + 10);
  return j > 0 ? html.slice(i, j) : html.slice(i);
}

// ---------- 分页盒判定 ----------
function hasNext(html, page) {
  if (!html) return false;
  const i = html.indexOf('id="page"');
  if (i < 0) return false;
  const box = html.slice(i, i + 1500);
  if (box.indexOf('\u4e0b\u4e00\u9875') < 0) return false;
  const nums = [];
  const re = /page=(\d+)/g;
  let m;
  while ((m = re.exec(box)) !== null) nums.push(parseInt(m[1], 10));
  if (!nums.length) return true;
  return Math.max.apply(null, nums) > page;
}

// ---------- 卡片解析（分类页 / 首页） ----------
function parseCards(html) {
  const out = [];
  const seen = {};
  const re = /<a\b([^>]*)href="([^"]*?\/detail\/[^"]*)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1] || '';
    const href = m[2];
    // 只处理 module-poster-item 标准卡片，跳过 cc-slide 轮播等
    if (attrs.indexOf('module-poster-item') < 0) continue;
    let vid = href.split('/detail/')[1];
    if (!vid) continue;
    vid = vid.split('/')[0].split('?')[0];
    if (vid.slice(-5) === '.html') vid = vid.slice(0, -5);
    if (!vid || seen[vid]) continue;
    seen[vid] = 1;
    const start = Math.max(0, m.index - 200);
    const win = html.slice(start, m.index + 1500);
    let name = '';
    let mt = /module-poster-item-title[^>]*>([\s\S]*?)</.exec(win);
    if (mt) name = stripTags(mt[1]);
    if (!name) {
      const mt2 = /title="([^"]+)"/.exec(attrs);
      if (mt2) name = mt2[1].trim();
    }
    if (!name) {
      const mt3 = /<img[^>]*alt="([^"]+)"/.exec(win);
      if (mt3) name = mt3[1].trim();
    }
    if (!name) {
      const mt4 = /<h3[^>]*>([\s\S]*?)<\/h3>/.exec(win);
      if (mt4) name = stripTags(mt4[1]);
    }
    if (!name) name = '未知标题';
    
    let pic = '';
    // 优先 data-xsg-c（真封面），再 data-original/data-src，最后 src 且必须是 http
    const mc = /<img[^>]*data-xsg-c="([^"]+)"/.exec(win);
    if (mc) pic = absUrl(mc[1]);
    if (!pic) {
      const mo = /<img[^>]*data-original="([^"]+)"/.exec(win);
      if (mo) pic = absUrl(mo[1]);
    }
    if (!pic) {
      const ms = /<img[^>]*data-src="([^"]+)"/.exec(win);
      if (ms) pic = absUrl(ms[1]);
    }
    if (!pic) {
      const mp = /<img[^>]*src="([^"]+)"/.exec(win);
      if (mp && /^https?:/i.test(mp[1])) pic = absUrl(mp[1]);
    }
    out.push({ id: vid, title: name, cover: pic || undefined });
  }
  try {
    let withCover = 0;
    for (let i = 0; i < out.length; i++) if (out[i].cover) withCover++;
    host.log('[subvod] parseCards n=' + out.length + ' cover=' + withCover + ' html_len=' + html.length);
    if (out.length === 0 && html.length > 0) {
      host.log('[subvod] parseCards sample: has_detail=' + (html.indexOf('/detail/') >= 0) + ' has_xsgc=' + (html.indexOf('data-xsg-c') >= 0) + ' has_module=' + (html.indexOf('module-video-list') >= 0));
    }
  } catch (e) {}
  return out;
}

// ---------- 卡片解析（搜索页） ----------
function parseSearchCards(html) {
  const out = [];
  const seen = {};
  const re = /<a\b([^>]*)href="([^"]*?\/detail\/[^"]*)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1] || '';
    const href = m[2];
    if (attrs.indexOf('module-poster-item') < 0) continue;
    let vid = href.split('/detail/')[1];
    if (!vid) continue;
    vid = vid.split('/')[0].split('?')[0];
    if (vid.slice(-5) === '.html') vid = vid.slice(0, -5);
    if (!vid || seen[vid]) continue;
    seen[vid] = 1;
    const start = Math.max(0, m.index - 100);
    const win = html.slice(start, m.index + 900);
    let name = '';
    const mt = /<h3[^>]*>([\s\S]*?)<\/h3>/.exec(win);
    if (mt) name = stripTags(mt[1]);
    if (!name) continue;
    let pic = '';
    const mc = /<img[^>]*data-xsg-c="([^"]+)"/.exec(win);
    if (mc) pic = absUrl(mc[1]);
    if (!pic) {
      const mp = /<img[^>]*src="([^"]+)"/.exec(win);
      if (mp && /^https?:/i.test(mp[1])) pic = absUrl(mp[1]);
    }
    out.push({ id: vid, title: name, cover: pic || undefined });
  }
  return out;
}

// ---------- 分类动态抓：a[href*=type/] 配对 id/name ----------
function parseCategories(html) {
  const cats = [];
  const seen = {};
  let doc = null;
  try {
    doc = host.html.parse(html);
  } catch (e) {
    doc = null;
  }
  if (doc && typeof doc.select === 'function') {
    let nodes = [];
    try {
      nodes = doc.select('a[href*="type/"]') || [];
    } catch (e) {
      nodes = [];
    }
    for (let k = 0; k < nodes.length; k++) {
      const a = nodes[k];
      let href = '';
      let name = '';
      try { href = a.attr('href') || ''; } catch (e) { href = ''; }
      try { name = (a.text() || '').trim(); } catch (e) { name = ''; }
      if (!href || !name) continue;
      const mm = /type\/([^\/?"#]+)/.exec(href);
      if (!mm) continue;
      // 直接存 href（包含 /type/ 的路径），方便后续直接请求
      const tid = href;
      if (seen[tid]) continue;
      seen[tid] = 1;
      cats.push({ id: tid, name: name });
    }
  }
  return cats;
}

// ---------- 兜底分类（首页抓不到时保底可用，不含题材词） ----------
function fallbackCategories() {
  return [{ id: '__home', name: '\u9996\u9875', isHome: true }];
}

export default {
  async home() {
    const r = await get(HOST + '/');
    let cats = parseCategories(r.text);
    if (!cats.length) cats = fallbackCategories();
    // 确保有首页项
    let hasHome = false;
    for (let i=0; i<cats.length; i++) { if (cats[i].isHome || cats[i].id === '__home') { hasHome = true; break; } }
    if (!hasHome) cats.unshift({ id: '__home', name: '首页', isHome: true });

    const items = parseCards(listBlock(r.text)).slice(0, 30);
    return {
      categories: cats,
      items: items
    };
  },

  async category({ id, page }) {
    const p = parseInt(page, 10) || 1;
    // 兼容：id 为 home、空、首页、__home 都走首页
    if (!id || id === 'home' || id === '__home' || id === '首页') {
      const r0 = await get(HOST + '/' + (p > 1 ? '?page=' + p : ''));
      let items0 = parseCards(listBlock(r0.text)).slice(0, 30);
      if (!items0.length) {
        items0 = parseCards(r0.text).slice(0, 30);
      }
      return { items: items0, page: p, hasMore: items0.length >= 20 };
    }

    // id 可能是绝对 URL 或带 /type/ 的相对路径
    let url = '';
    if (/^https?:/i.test(id)) {
      url = id;
    } else if (id.startsWith('/')) {
      url = HOST + id;
    } else if (id.indexOf('/') >= 0) {
      url = HOST + '/' + id;
    } else {
      url = HOST + '/type/' + id;
    }
    
    if (p > 1) {
      url += (url.indexOf('?') >= 0 ? '&' : '?') + 'page=' + p;
    }

    let r;
    try {
      r = await get(url);
    } catch (e) {
      // 分类请求失败，退回到首页拿数据
      r = await get(HOST + '/');
    }
    
    let items = parseCards(listBlock(r.text));
    if (!items.length) {
      items = parseCards(r.text);
    }
    
    const more = items.length > 0 && hasNext(r.text, p);
    return { items: items, page: p, hasMore: more };
  },

  async search({ keyword, page }) {
    const p = parseInt(page, 10) || 1;
    const kw = String(keyword == null ? '' : keyword);
    let url = HOST + '/search?q=' + encodeURIComponent(kw);
    if (p > 1) url += '&page=' + p;
    const r = await get(url);
    const items = parseSearchCards(r.text);
    return { items: items, page: p, hasMore: items.length >= 30 };
  },

  async detail({ id }) {
    const vid = String(id == null ? '' : id).split('|$|')[0];
    if (!vid) throw host.error('E_PARSE', '缺少 id');
    const detailUrl = vid.slice(-5) === '.html'
      ? HOST + '/detail/' + vid
      : HOST + '/detail/' + vid + '.html';
    const r = await get(detailUrl);
    const html = r.text;
    let title = '';
    let mt = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
    if (mt) title = stripTags(mt[1]);
    if (!title) {
      mt = /property="og:title" content="([^"]*)"/.exec(html);
      if (mt) title = mt[1].trim();
    }
    let cover = '';
    const mp = /property="og:image" content="([^"]*)"/.exec(html);
    if (mp) cover = absUrl(mp[1]);
    let desc = '';
    const md = /name="description" content="([^"]*)"/.exec(html);
    if (md) desc = md[1].trim();

    const clean = html.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');
    let lineName = '';
    const mh = /class="ys-web-detail__section-title"[^>]*>([\s\S]*?)<\/h2>/.exec(clean);
    if (mh) lineName = stripTags(mh[1]);
    if (!lineName) lineName = '\u9ed8\u8ba4';

    const episodes = [];
    const seenEp = {};
    // 从 watch 链接提取：/watch/{vid}/1/{ep} 或完整 URL
    const epRe = /<a[^>]*href="([^"]*\/watch\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
    let em;
    while ((em = epRe.exec(clean)) !== null) {
      const href = em[1];
      const name = stripTags(em[2]);
      const wm = /\/watch\/([^\/]+)\/1\/(\d+)/.exec(href);
      if (!wm) continue;
      const key = wm[1] + '/' + wm[2];
      if (seenEp[key]) continue;
      seenEp[key] = 1;
      const pid = HOST + '/watch/' + wm[1] + '/1/' + wm[2];
      episodes.push({ id: pid, name: name || ('\u7b2c' + wm[2] + '\u96c6') });
    }
    episodes.sort(function(a, b) {
      const ma = /\/1\/(\d+)/.exec(a.id);
      const mb = /\/1\/(\d+)/.exec(b.id);
      return (ma ? parseInt(ma[1], 10) : 0) - (mb ? parseInt(mb[1], 10) : 0);
    });
    if (!episodes.length) {
      throw host.error('E_PARSE', '没有集数');
    }
    return {
      title: title || '\u672a\u77e5\u6807\u9898',
      cover: cover || undefined,
      desc: desc,
      lines: [{ name: lineName, episodes: episodes }],
      totalEps: episodes.length
    };
  },

  async play({ episodeId }) {
    let pid = String(episodeId == null ? '' : episodeId);
    if (pid.indexOf('$') >= 0) pid = pid.split('$').slice(1).join('$');
    if (!/^https?:/i.test(pid)) pid = absUrl(pid);
    const r = await get(pid);
    // 从 watch 页正则提 m3u8 直链
    let stream = '';
    const mm = /(https?:\/\/[^"'\s]+\.m3u8[^"'\s]*)/.exec(r.text);
    if (mm) stream = mm[1];
    if (!stream) {
      const md = /data-stream="([^"]+)"/.exec(r.text);
      if (md) stream = md[1];
    }
    if (!stream) {
      throw host.error('E_PARSE', '没找到视频地址');
    }
    if (stream.indexOf('//') === 0) stream = 'https:' + stream;
    const streamHost = (stream.match(/^https?:\/\/([^\/]+)/) || [])[1] || '';
    return {
      streams: [{
        name: '\u9ed8\u8ba4',
        url: stream,
        format: 'hls',
        headers: { 'User-Agent': UA, 'Referer': HOST + '/', 'Origin': HOST }
      }],
      expiresAt: Math.floor(Date.now() / 1000) + 300
    };
  }
};