// 漫蛙漫画 · idj1 comic plugin
// 站点入口：https://fuwbm.cc/（跳转到 manwaup.cc 等镜像）
// 章节图：AES-128-CBC，key = iv = "my2ecret782ecret"（站点自带脚本同款），由 App 原生 transform 解密。

const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const GATEWAY = 'https://fuwbm.cc/';
const BUILTIN = [
  'https://manwaup.cc',
  'https://manwaun.cc',
  'https://manwail.cc',
  'https://manwaq.cc',
  'https://manwa.me'
];
const AES_TRANSFORM = {
  type: 'aes',
  mode: 'cbc',
  key: 'my2ecret782ecret',
  iv: 'my2ecret782ecret',
  keyEncoding: 'utf8',
  padding: 'pkcs7'
};
const CATEGORIES = [
  { id: 'sort:latest', name: '最近更新' },
  { id: 'sort:hot', name: '人气收藏' },
  { id: 'sort:new', name: '新漫' },
  { id: 'end:2', name: '连载中' },
  { id: 'end:1', name: '已完结' },
  { id: 'gender:2', name: '一般向' },
  { id: 'gender:0', name: 'BL' },
  { id: 'gender:1', name: '禁漫' },
  { id: 'gender:3', name: 'TL' },
  { id: 'gender:4', name: 'GL' },
  { id: 'area:2', name: '韩国' },
  { id: 'area:3', name: '日漫' },
  { id: 'area:4', name: '国漫' },
  { id: 'area:5', name: '台漫' },
  { id: 'tag:大女主', name: '女主逆袭' },
  { id: 'tag:悬疑', name: '悬疑系列' },
  { id: 'rank:newest', name: '新番榜' },
  { id: 'rank:hot', name: '人气榜' },
  { id: 'rank:end', name: '完结榜' }
];

let cachedBase = '';

function s(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
function txt(node) { return node ? s(node.text()) : ''; }
function hostOf(u) {
  const m = /^https?:\/\/([^\/?#]+)/i.exec(String(u || ''));
  return m ? m[1].toLowerCase() : '';
}
function absUrl(u) {
  let v = String(u || '').trim();
  if (!v) return '';
  if (v.indexOf('//') === 0) return 'https:' + v;
  if (/^http:\/\//i.test(v)) return 'https://' + v.slice(7);
  if (/^https:\/\//i.test(v)) return v;
  return '';
}
function bookId(href) {
  const m = /\/book\/(\d+)/.exec(String(href || ''));
  return m ? m[1] : '';
}
function coverOf(img) {
  if (!img) return '';
  const cands = [img.attr('data-original'), img.attr('data-home-src'), img.attr('data-src'), img.attr('src')];
  for (let i = 0; i < cands.length; i++) {
    const u = absUrl(cands[i]);
    if (!u) continue;
    if (u.indexOf('/static/images/') >= 0) continue;
    return u;
  }
  return '';
}
function blocked(res) {
  if (!res || res.status < 200 || res.status >= 300) return true;
  const h = hostOf(res.url);
  if (h.indexOf('google') >= 0) return true;
  const body = String(res.body || '');
  if (body.length < 300) return true;
  if (/<title>\s*Google\s*<\/title>/i.test(body)) return true;
  return false;
}
async function request(url, timeout) {
  return await host.http.request({
    url: url,
    method: 'GET',
    headers: {
      'User-Agent': UA,
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.7'
    },
    timeout: timeout || 15000
  });
}
function allowed(base) {
  try { return !!host.http.allowed(base + '/'); } catch (e) { return false; }
}
async function probe(base) {
  const res = await request(base + '/', 12000);
  if (blocked(res)) return false;
  const body = String(res.body || '');
  return body.indexOf('漫蛙') >= 0 || /manwa/i.test(body) || /manga/i.test(body);
}
async function gatewayMirrors() {
  const out = [];
  try {
    const res = await request(GATEWAY, 10000);
    const body = String(res.body || '');
    const m = /atob\(['"]([^'"]+)['"]\)/.exec(body);
    if (!m) return out;
    const txt64 = host.codec.base64Decode(m[1]);
    const arr = JSON.parse(txt64);
    if (arr && arr.length) {
      for (let i = 0; i < arr.length; i++) {
        if (typeof arr[i] === 'string') out.push(arr[i].replace(/\/+$/, ''));
      }
    }
  } catch (e) {}
  return out;
}
function loadStoredBase() {
  if (cachedBase) return;
  try {
    const v = host.storage.get('base');
    if (v && typeof v === 'object' && v.url) cachedBase = String(v.url).replace(/\/+$/, '');
  } catch (e) {}
  if (cachedBase && !allowed(cachedBase)) cachedBase = '';
}
async function resolveBase(force, avoid) {
  loadStoredBase();
  const skip = avoid || {};
  if (!force && cachedBase && !skip[hostOf(cachedBase)]) return cachedBase;
  const seen = {};
  const order = [];
  const setting = s(host.settings && host.settings.mirror);
  if (setting && setting !== '自动') order.push('https://' + setting.replace(/^https?:\/\//, '').replace(/\/+$/, ''));
  if (!force && cachedBase) order.push(cachedBase);
  const fromGateway = await gatewayMirrors();
  for (let i = 0; i < fromGateway.length; i++) order.push(fromGateway[i]);
  for (let i = 0; i < BUILTIN.length; i++) order.push(BUILTIN[i]);
  let probes = 0;
  for (let i = 0; i < order.length; i++) {
    const base = String(order[i] || '').replace(/\/+$/, '');
    const h = hostOf(base);
    if (!h || seen[h] || skip[h]) continue;
    seen[h] = 1;
    if (!allowed(base)) continue;
    if (probes++ >= 5) break;
    try {
      if (await probe(base)) {
        cachedBase = base;
        try { host.storage.set('base', { url: base, at: Math.floor(Date.now() / 1000) }); } catch (e) {}
        return base;
      }
    } catch (e) {}
  }
  throw host.error('E_NETWORK', '漫蛙镜像暂时都不可用，请稍后重试');
}
async function fetchPath(path) {
  const avoid = {};
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const base = await resolveBase(attempt > 0, avoid);
    const h = hostOf(base);
    if (avoid[h]) continue;
    try {
      const res = await request(base + path, 15000);
      if (!blocked(res)) return res;
      lastErr = host.error('E_HTTP', '镜像返回异常页面');
    } catch (e) {
      lastErr = e;
    }
    avoid[h] = 1;
  }
  throw lastErr || host.error('E_NETWORK', '请求失败');
}
function parseListItems(root) {
  const out = [];
  const seen = {};
  const lis = root.select('ul.manga-list-2 li');
  for (let i = 0; i < lis.length; i++) {
    const li = lis[i];
    const a = li.selectFirst('a[href*="/book/"]');
    if (!a) continue;
    const id = bookId(a.attr('href'));
    if (!id || seen[id]) continue;
    const titleNode = li.selectFirst('.manga-list-2-title a') || li.selectFirst('.manga-list-2-title');
    let title = txt(titleNode);
    if (!title) title = s(a.attr('title'));
    if (!title) continue;
    seen[id] = 1;
    out.push({
      id: id,
      title: title,
      cover: coverOf(li.selectFirst('img')),
      remarks: txt(li.selectFirst('.manga-list-2-tip'))
    });
  }
  return out;
}
function parseSearchItems(doc) {
  const out = [];
  const seen = {};
  const lis = doc.select('ul.book-list li');
  for (let i = 0; i < lis.length; i++) {
    const li = lis[i];
    const a = li.selectFirst('a[href*="/book/"]');
    if (!a) continue;
    const id = bookId(a.attr('href'));
    if (!id || seen[id]) continue;
    const title = txt(li.selectFirst('.book-list-info-title')) || s(a.attr('title'));
    if (!title) continue;
    seen[id] = 1;
    out.push({
      id: id,
      title: title,
      cover: coverOf(li.selectFirst('img')),
      remarks: txt(li.selectFirst('.book-list-info-desc')) || txt(li.selectFirst('.book-list-info-bottom'))
    });
  }
  if (out.length) return out;
  return parseListItems(doc);
}
function parsePager(doc, page) {
  let maxPage = 0;
  const as = doc.select('ul.pagination2 a[data-page]');
  for (let i = 0; i < as.length; i++) {
    const n = parseInt(as[i].attr('data-page'), 10);
    if (n > maxPage) maxPage = n;
  }
  return maxPage > page;
}
function cleanTitle(v) {
  let t = s(v);
  t = t.replace(/-漫蛙漫画$/, '').replace(/\s*-\s*漫蛙漫画\s*$/, '');
  return t;
}
function detailTags(doc) {
  const out = [];
  const seen = {};
  const push = function (v) {
    const parts = s(v).split(/[,，|]/);
    for (let i = 0; i < parts.length; i++) {
      const t = s(parts[i]);
      if (!t || t === '全部' || seen[t]) continue;
      seen[t] = 1;
      out.push(t);
    }
  };
  const as = doc.select('a[href*="booklist"][href*="tag="]');
  for (let i = 0; i < as.length; i++) push(txt(as[i]));
  if (!out.length) {
    const meta = doc.selectFirst('meta[name="description"]');
    const desc = meta ? s(meta.attr('content')) : '';
    const m = /类型为([^的]+)的/.exec(desc);
    if (m) push(m[1]);
  }
  return out.slice(0, 12);
}
function detailChapters(doc) {
  const out = [];
  const seen = {};
  let as = doc.select('.detail-list-select a.chapteritem');
  if (!as.length) as = doc.select('a.chapteritem[href*="/chapter/"]');
  for (let i = 0; i < as.length; i++) {
    const a = as[i];
    const m = /\/chapter\/(\d+)/.exec(a.attr('href'));
    if (!m || seen[m[1]]) continue;
    seen[m[1]] = 1;
    const name = s(a.attr('title')) || txt(a) || ('第' + (out.length + 1) + '话');
    out.push({ id: m[1], name: name });
  }
  return out;
}
function chapterImages(doc, body) {
  const out = [];
  const seen = {};
  let imgs = doc.select('img.content-img');
  if (!imgs.length) imgs = doc.select('.img-content img');
  for (let i = 0; i < imgs.length; i++) {
    const img = imgs[i];
    const cands = [img.attr('data-r-src'), img.attr('data-original'), img.attr('data-src'), img.attr('src')];
    let url = '';
    for (let j = 0; j < cands.length; j++) {
      const u = absUrl(cands[j]);
      if (!u) continue;
      if (u.indexOf('/static/images/') >= 0) continue;
      url = u;
      break;
    }
    if (!url || seen[url]) continue;
    seen[url] = 1;
    out.push(url);
  }
  return out;
}
async function rankList(type, page) {
  if (page > 1) return { items: [], page: page, hasMore: false };
  const res = await fetchPath('/rank?type=' + encodeURIComponent(type));
  const doc = host.html.parse(String(res.body || ''));
  let uls = doc.select('.rank-list[data-type="' + type + '"]');
  if (!uls.length) uls = doc.select('.rank-list');
  if (!uls.length) throw host.error('E_PARSE', '榜单页面结构已变化');
  const root = uls[0];
  const out = [];
  const seen = {};
  const as = root.select('a[href*="/book/"]');
  for (let i = 0; i < as.length; i++) {
    const a = as[i];
    const id = bookId(a.attr('href'));
    if (!id || seen[id]) continue;
    let title = txt(a.selectFirst('p.rank-list-info-right-title')) || s(a.attr('title'));
    if (!title) continue;
    seen[id] = 1;
    out.push({
      id: id,
      title: title,
      cover: coverOf(a.selectFirst('img')),
      remarks: txt(a.selectFirst('p.rank-list-info-right-detail'))
    });
  }
  return { items: out, page: 1, hasMore: false };
}

export default {
  async home() {
    const res = await fetchPath('/');
    const doc = host.html.parse(String(res.body || ''));
    let latest = null;
    const boxes = doc.select('.manga-list');
    for (let i = 0; i < boxes.length; i++) {
      const t = txt(boxes[i].selectFirst('.manga-list-title'));
      if (t.indexOf('最近更新') >= 0) { latest = boxes[i]; break; }
    }
    let items = latest ? parseListItems(latest) : [];
    if (!items.length) items = parseListItems(doc);
    return { categories: CATEGORIES, items: items.slice(0, 40), hasMore: false };
  },

  async category(arg) {
    const id = s(arg && arg.id);
    let page = parseInt(arg && arg.page, 10);
    if (!(page > 0)) page = 1;
    if (id.indexOf('rank:') === 0) return await rankList(id.slice(5), page);
    const q = [];
    if (id.indexOf('sort:') === 0) {
      const v = id.slice(5);
      q.push('sort=' + (v === 'latest' ? '-1' : v === 'hot' ? '1' : v === 'new' ? '2' : '-1'));
    } else if (id.indexOf('gender:') === 0) {
      q.push('gender=' + encodeURIComponent(id.slice(7)));
      q.push('sort=-1');
    } else if (id.indexOf('area:') === 0) {
      q.push('area=' + encodeURIComponent(id.slice(5)));
      q.push('sort=-1');
    } else if (id.indexOf('end:') === 0) {
      q.push('end=' + encodeURIComponent(id.slice(4)));
      q.push('sort=-1');
    } else if (id.indexOf('tag:') === 0) {
      q.push('tag=' + encodeURIComponent(id.slice(4)));
      q.push('sort=-1');
    } else {
      q.push('sort=-1');
    }
    q.push('page=' + page);
    const res = await fetchPath('/booklist?' + q.join('&'));
    const doc = host.html.parse(String(res.body || ''));
    const items = parseListItems(doc);
    return { items: items, page: page, hasMore: items.length > 0 && parsePager(doc, page) };
  },

  async search(arg) {
    const kw = s(arg && arg.keyword);
    let page = parseInt(arg && arg.page, 10);
    if (!(page > 0)) page = 1;
    if (!kw) return { items: [], page: page, hasMore: false };
    const res = await fetchPath('/search?keyword=' + encodeURIComponent(kw) + '&page=' + page);
    const doc = host.html.parse(String(res.body || ''));
    const items = parseSearchItems(doc);
    return { items: items, page: page, hasMore: items.length > 0 && parsePager(doc, page) };
  },

  async detail(arg) {
    const id = s(arg && arg.id);
    if (!id) throw host.error('E_NOT_FOUND', '缺少漫画 ID');
    const res = await fetchPath('/book/' + encodeURIComponent(id));
    const body = String(res.body || '');
    const doc = host.html.parse(body);

    let title = txt(doc.selectFirst('h1.detail-main-info-title'));
    if (!title) title = cleanTitle(txt(doc.selectFirst('title')));
    if (!title) throw host.error('E_PARSE', '详情页结构已变化');

    let cover = coverOf(doc.selectFirst('.detail-main-cover img'));
    if (!cover) cover = coverOf(doc.selectFirst('.detail-main-bg'));

    let author = '';
    let statusRaw = '';
    const rows = doc.select('p.detail-main-info-author');
    for (let i = 0; i < rows.length; i++) {
      const field = txt(rows[i].selectFirst('.detail-main-info-author-field'));
      const value = txt(rows[i].selectFirst('.detail-main-info-value'));
      if (field.indexOf('作者') >= 0 && !author) author = value;
      if (field.indexOf('更新状态') >= 0 && !statusRaw) statusRaw = value;
    }

    let desc = txt(doc.selectFirst('p.detail-desc'));
    if (!desc) {
      const meta = doc.selectFirst('meta[name="description"]');
      const md = meta ? s(meta.attr('content')) : '';
      const m = /漫画简介：([\s\S]+)$/.exec(md);
      if (m) desc = s(m[1]);
    }

    const chapters = detailChapters(doc);
    if (!chapters.length) {
      if (/不存在|找不到|已下架|404/.test(body)) throw host.error('E_NOT_FOUND', '漫画不存在或已下架');
      throw host.error('E_PARSE', '没有解析到章节列表');
    }
    const status = /完结/.test(statusRaw) ? 'completed' : /连载/.test(statusRaw) ? 'ongoing' : '';

    return {
      id: id,
      title: title,
      cover: cover,
      desc: desc,
      author: author,
      status: status,
      tags: detailTags(doc),
      chapters: chapters
    };
  },

  async pages(arg) {
    const chapterId = s(arg && arg.chapterId);
    if (!chapterId) throw host.error('E_NOT_FOUND', '缺少章节 ID');
    const res = await fetchPath('/chapter/' + encodeURIComponent(chapterId));
    const body = String(res.body || '');
    const doc = host.html.parse(body);
    const urls = chapterImages(doc, body);
    if (!urls.length) {
      if (/请登入|登录后|会员|VIP/.test(body)) throw host.error('E_LOGIN_REQUIRED', '该章节需要登录后阅读');
      throw host.error('E_PARSE', '没有解析到章节图片，源可能已失效');
    }
    const images = [];
    for (let i = 0; i < urls.length; i++) images.push({ url: urls[i], transform: AES_TRANSFORM });
    return { images: images };
  }
};
