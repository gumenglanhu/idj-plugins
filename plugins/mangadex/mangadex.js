// MangaDex · iDuanJu idj1 外部漫画插件（官方公开 API，仅 safe/suggestive）
const API = 'https://api.mangadex.org';
const RATINGS = 'contentRating%5B%5D=safe&contentRating%5B%5D=suggestive';
const LANGS = ['zh', 'zh-hk', 'en'];
const HDRS = { 'User-Agent': 'iDuanJu/1.6 (MangaDex API plugin)' };
const CATEGORIES = [
  ['followedCount', '热门'],
  ['latestUploadedChapter', '最近更新'],
  ['createdAt', '新作'],
  ['rating', '高分']
].map(([id, name]) => ({ id, name }));

async function getJson(url) {
  const r = await host.http.request({ url, headers: HDRS, responseType: 'json', timeout: 15000 });
  if (r.status < 200 || r.status >= 300 || !r.body || typeof r.body !== 'object') {
    throw host.error('E_HTTP', 'MangaDex HTTP ' + r.status);
  }
  return r.body;
}

function pickTitle(attrs) {
  const t = (attrs && attrs.title) || {};
  const alts = {};
  for (const d of ((attrs && attrs.altTitles) || [])) {
    if (!d || typeof d !== 'object') continue;
    for (const k of Object.keys(d)) { if (!alts[k]) alts[k] = d[k]; }
  }
  for (const k of ['zh', 'zh-hk']) {
    if (t[k] || alts[k]) return String(t[k] || alts[k]);
  }
  const first = Object.keys(t).length ? t[Object.keys(t)[0]] : '';
  return String(t.en || t['ja-ro'] || first || alts.en || '?');
}

function parseItem(d) {
  if (!d || !d.id || !d.attributes) return null;
  const a = d.attributes;
  if (a.contentRating && a.contentRating !== 'safe' && a.contentRating !== 'suggestive') return null;
  const rels = Array.isArray(d.relationships) ? d.relationships : [];
  let coverFile = '', author = '';
  for (const r of rels) {
    if (r.type === 'cover_art' && r.attributes && r.attributes.fileName && !coverFile) coverFile = r.attributes.fileName;
    if (r.type === 'author' && r.attributes && r.attributes.name && !author) author = r.attributes.name;
  }
  const tags = (Array.isArray(a.tags) ? a.tags : [])
    .map(tg => tg && tg.attributes && tg.attributes.name && tg.attributes.name.en)
    .filter(Boolean).slice(0, 6);
  return {
    id: String(d.id),
    title: pickTitle(a),
    cover: coverFile ? `https://uploads.mangadex.org/covers/${d.id}/${coverFile}.256.jpg` : '',
    coverHeaders: HDRS,
    author,
    tags,
    remarks: a.lastChapter ? ('第' + a.lastChapter + '话') : ''
  };
}

function parseList(o) {
  const data = Array.isArray(o && o.data) ? o.data : [];
  const items = data.map(parseItem).filter(Boolean);
  const total = Number((o && o.total) || 0), off = Number((o && o.offset) || 0);
  return { items, hasMore: off + data.length < total };
}

export default {
  async home() {
    const o = await getJson(`${API}/manga?limit=30&offset=0&${RATINGS}&includes%5B%5D=cover_art&includes%5B%5D=author&availableTranslatedLanguage%5B%5D=zh&availableTranslatedLanguage%5B%5D=zh-hk&order%5BfollowedCount%5D=desc`);
    const r = parseList(o);
    return { categories: CATEGORIES, items: r.items, hasMore: r.hasMore };
  },

  async category({ id = 'followedCount', page = 1 }) {
    const off = Math.max(0, (page - 1) * 30);
    const o = await getJson(`${API}/manga?limit=30&offset=${off}&${RATINGS}&includes%5B%5D=cover_art&includes%5B%5D=author&availableTranslatedLanguage%5B%5D=zh&availableTranslatedLanguage%5B%5D=zh-hk&order%5B${encodeURIComponent(id)}%5D=desc`);
    return parseList(o);
  },

  async search({ keyword = '', page = 1 }) {
    const q = String(keyword || '').trim();
    if (!q) return { items: [], hasMore: false };
    const off = Math.max(0, (page - 1) * 30);
    const o = await getJson(`${API}/manga?limit=30&offset=${off}&title=${encodeURIComponent(q)}&${RATINGS}&includes%5B%5D=cover_art&includes%5B%5D=author&order%5Brelevance%5D=desc`);
    return parseList(o);
  },

  async detail({ id }) {
    const o = await getJson(`${API}/manga/${encodeURIComponent(id)}?includes%5B%5D=cover_art&includes%5B%5D=author`);
    const item = parseItem(o.data) || { id: String(id), title: '' };
    const a = (o.data && o.data.attributes) || {};
    const dObj = a.description || {};
    const desc = String(dObj.zh || dObj['zh-hk'] || dObj.en || '').trim();

    const feed = [];
    let off = 0;
    const langQ = LANGS.map(l => 'translatedLanguage%5B%5D=' + encodeURIComponent(l)).join('&');
    while (off < 2000) {
      const f = await getJson(`${API}/manga/${encodeURIComponent(id)}/feed?limit=500&offset=${off}&${langQ}&${RATINGS}&order%5Bvolume%5D=asc&order%5Bchapter%5D=asc`);
      const arr = Array.isArray(f.data) ? f.data : [];
      for (const x of arr) feed.push(x);
      off += arr.length;
      if (off >= Number(f.total || 0) || !arr.length) break;
    }

    const best = {};
    for (const c of feed) {
      const ca = c && c.attributes;
      if (!c || !c.id || !ca || Number(ca.pages || 0) <= 0 || ca.externalUrl) continue;
      const ch = String(ca.chapter || '');
      const lang = String(ca.translatedLanguage || '');
      const rank = LANGS.indexOf(lang) >= 0 ? LANGS.indexOf(lang) : 9;
      const key = ch || String(c.id);
      const t = String(ca.title || '').trim();
      const title = (ch ? ('第' + ch + '话') : '单话') + (t ? (' ' + t) : '') + (lang === 'en' ? ' (EN)' : '');
      const num = ch && !isNaN(Number(ch)) ? Number(ch) : 1e9;
      if (best[key] && best[key].rank <= rank) continue;
      best[key] = { rank, id: String(c.id), name: title, num };
    }
    const chapters = Object.values(best).sort((x, y) => x.num - y.num).map(x => ({ id: x.id, name: x.name }));
    return {
      title: item.title,
      cover: item.cover,
      coverHeaders: HDRS,
      author: item.author || '',
      tags: item.tags || [],
      desc,
      status: String(a.status || ''),
      chapters
    };
  },

  async pages({ chapterId }) {
    const o = await getJson(`${API}/at-home/server/${encodeURIComponent(chapterId)}`);
    const base = String(o.baseUrl || '').replace(/\/$/, '');
    const ch = o.chapter || {};
    const hash = String(ch.hash || '');
    const files = (Array.isArray(ch.dataSaver) && ch.dataSaver.length) ? ch.dataSaver : (Array.isArray(ch.data) ? ch.data : []);
    const mode = (Array.isArray(ch.dataSaver) && ch.dataSaver.length) ? 'data-saver' : 'data';
    if (!base || !hash || !files.length) throw host.error('E_NOT_FOUND', '本章暂无图片');
    return {
      images: files.map(f => ({ url: `${base}/${mode}/${hash}/${f}` })),
      headers: HDRS
    };
  }
};
