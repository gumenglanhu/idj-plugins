/**
 * xxxtik · iDuanJu (idj1) video plugin
 *
 * Data source: xxxtik.com JSON API (cursor paginated).
 * Feeds:
 * - 最新上线  /post/new
 * - 本周热门  /post/top/week
 * - 标签分类  /post/tag/{tag}
 *
 * Playback: HLS master playlist generated from post uid + salt on the media CDN.
 */

const SITE = 'https://xxxtik.com';
const API = 'https://xxxtik-api-iw98m.ondigitalocean.app';
const SPACES = ['https://p5rn.com', 'https://porncomx.com', 'https://xcdn.tv'];
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const PAGE_SIZE = 30;
const MAX_SCAN_PAGES = 24;

const CATEGORIES = [
  { id: 'home', name: '最新上线', kind: 'new' },
  { id: 'top-week', name: '本周热门', kind: 'top' },
  { id: 'amateur', name: '素人自拍', kind: 'tag', tag: 'amateur' },
  { id: 'babes', name: '欧美美女', kind: 'tag', tag: 'babes' },
  { id: 'asian', name: '亚裔', kind: 'tag', tag: 'asian' },
  { id: 'big-tits', name: '巨乳', kind: 'tag', tag: 'big tits' },
  { id: 'ass', name: '美臀', kind: 'tag', tag: 'ass' },
  { id: 'cumshots', name: '颜射', kind: 'tag', tag: 'cumshots' },
  { id: 'egirl', name: '网感女孩', kind: 'tag', tag: 'egirl' },
  { id: 'blowjob', name: '口交', kind: 'tag', tag: 'blowjob' },
  { id: 'pussy', name: '嫩穴', kind: 'tag', tag: 'pussy' },
  { id: 'anal', name: '肛交', kind: 'tag', tag: 'anal' },
  { id: 'hardcore', name: '硬核', kind: 'tag', tag: 'hardcore' },
  { id: 'milf', name: '少妇熟女', kind: 'tag', tag: 'milf' },
  { id: 'fingering', name: '指交', kind: 'tag', tag: 'fingering' },
  { id: 'masturbation', name: '自慰', kind: 'tag', tag: 'masturbation' },
  { id: 'blonde', name: '金发', kind: 'tag', tag: 'blonde' },
  { id: 'creampie', name: '内射', kind: 'tag', tag: 'creampie' },
  { id: 'lingerie', name: '内衣', kind: 'tag', tag: 'lingerie' },
  { id: 'college', name: '学生妹', kind: 'tag', tag: 'college' },
  { id: 'public-sex', name: '野战', kind: 'tag', tag: 'public sex' },
  { id: 'big-dick', name: '大屌', kind: 'tag', tag: 'big dick' },
  { id: 'threesome', name: '3P', kind: 'tag', tag: 'threesome' },
  { id: 'lesbian', name: '百合', kind: 'tag', tag: 'lesbian' },
  { id: 'black', name: '黑珍珠', kind: 'tag', tag: 'black' },
  { id: 'latina', name: '拉美', kind: 'tag', tag: 'latina' },
  { id: 'cosplay', name: '角色扮演', kind: 'tag', tag: 'cosplay' },
  { id: 'homemade', name: '自制', kind: 'tag', tag: 'homemade' },
  { id: 'teen', name: '嫩模', kind: 'tag', tag: 'teen' },
  { id: 'small-tits', name: '小胸', kind: 'tag', tag: 'small tits' },
  { id: 'redhead', name: '红发', kind: 'tag', tag: 'redhead' },
  { id: 'squirt', name: '潮吹', kind: 'tag', tag: 'squirt' },
  { id: 'voyeur', name: '偷窥', kind: 'tag', tag: 'voyeur' },
  { id: 'japanese', name: '日系', kind: 'tag', tag: 'japanese' }
];

const CATEGORY_BY_ID = {};
for (let i = 0; i < CATEGORIES.length; i++) CATEGORY_BY_ID[CATEGORIES[i].id] = CATEGORIES[i];
CATEGORY_BY_ID.new = CATEGORIES[0];
CATEGORY_BY_ID.top = CATEGORIES[1];

const KEYWORD_TAGS = {
  '亚裔': 'asian', '亚洲': 'asian', '素人': 'amateur', '自拍': 'homemade',
  '巨乳': 'big tits', '大胸': 'big tits', '美臀': 'ass', '屁股': 'ass',
  '颜射': 'cumshots', '口交': 'blowjob', '嫩穴': 'pussy', '肛交': 'anal',
  '硬核': 'hardcore', '少妇': 'milf', '熟女': 'milf', '人妻': 'milf',
  '指交': 'fingering', '自慰': 'masturbation', '金发': 'blonde',
  '内射': 'creampie', '内衣': 'lingerie', '学生': 'college', '学生妹': 'college',
  '野战': 'public sex', '户外': 'public sex', '3p': 'threesome', '三人': 'threesome',
  '百合': 'lesbian', '女同': 'lesbian', '黑人': 'black', '拉美': 'latina',
  '角色扮演': 'cosplay', 'cos': 'cosplay', '嫩模': 'teen', '小胸': 'small tits',
  '红发': 'redhead', '潮吹': 'squirt', '偷窥': 'voyeur', '日本': 'japanese',
  '日系': 'japanese', '欧美': 'babes', '美女': 'babes', '大屌': 'big dick'
};

const POST_CACHE = {};
const FEED_STATE = {};
let cacheCount = 0;

function cleanText(value, max) {
  const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  if (text === 'None' || text === 'null' || text === 'undefined') return '';
  const limit = max || 0;
  return limit > 0 && text.length > limit ? text.slice(0, limit).trim() : text;
}

function flag(value) {
  return value === true || String(value).toLowerCase() === 'true';
}

function mediaHeaders() {
  return {
    'User-Agent': USER_AGENT,
    'Referer': SITE + '/',
    'Origin': SITE,
    'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8'
  };
}

function streamHeaders() {
  return {
    'User-Agent': USER_AGENT,
    'Referer': SITE + '/',
    'Origin': SITE,
    'Accept': '*/*'
  };
}

function mediaSalt(post) {
  const raw = cleanText(post.salt);
  if (raw && /^[0-9A-Za-z]+$/.test(raw)) return raw;
  if (cleanText(post.format).toUpperCase() === 'XV2') return '0312';
  return '';
}

function mediaUid(post) {
  const uid = cleanText(post.uid);
  return uid && uid !== 'None' ? uid : '';
}

function hlsUrl(post, space) {
  const salt = mediaSalt(post);
  const uid = mediaUid(post);
  if (!salt || !uid) return '';
  return (space || SPACES[0]) + '/cdn/production/media/' + salt + '/' + uid + '/master.m3u8';
}

function coverUrl(post) {
  const salt = mediaSalt(post);
  const uid = mediaUid(post);
  if (salt && uid) return SPACES[0] + '/cdn/production/media/' + salt + '/' + uid + '/thumbnail.webp';
  const redgifsThumb = cleanText(post.redGifsThumbnailUrl).split('#')[0];
  return redgifsThumb;
}

function directUrl(post) {
  const raw = cleanText(post.redGifsVideoUrl).split('#')[0];
  return raw && /^https?:\/\//i.test(raw) ? raw : '';
}

function tagNames(post) {
  const out = [];
  const list = post.tags;
  if (Array.isArray(list)) {
    for (let i = 0; i < list.length; i++) {
      const name = cleanText(list[i] && list[i].name);
      if (name && out.indexOf(name) < 0) out.push(name);
    }
  }
  return out.slice(0, 10);
}

function dateText(post) {
  const raw = cleanText(post.createdAt);
  if (!raw) return '';
  return raw.slice(0, 10);
}

function titleOf(post) {
  const desc = cleanText(post.description, 90);
  if (desc) return desc;
  const tags = tagNames(post);
  const base = tags.length ? tags.slice(0, 3).join(' ') : 'xxxtik';
  return base + ' · ' + cleanText(post.id);
}

function remember(post) {
  const key = String(post.id);
  if (!POST_CACHE[key]) {
    cacheCount += 1;
    if (cacheCount > 4000) {
      for (const k in POST_CACHE) delete POST_CACHE[k];
      cacheCount = 0;
    }
  }
  POST_CACHE[key] = post;
  return post;
}

function toItem(post) {
  const tags = tagNames(post);
  const remarks = [dateText(post), tags.slice(0, 2).join(' ')].filter(Boolean).join(' · ');
  return {
    id: String(post.id),
    title: titleOf(post),
    cover: coverUrl(post),
    coverHeaders: mediaHeaders(),
    remarks: remarks,
    tags: tags
  };
}

async function requestJson(url) {
  let res;
  try {
    res = await host.http.request({
      url: url,
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'application/json',
        'Origin': SITE,
        'Referer': SITE + '/'
      },
      timeout: 20000
    });
  } catch (error) {
    const message = error && error.message ? error.message : String(error);
    throw host.error('E_NETWORK', '接口请求失败：' + message);
  }
  const status = Number(res && res.status) || 0;
  if (status === 404) throw host.error('E_NOT_FOUND', '接口不存在（404）');
  if (status < 200 || status >= 300) throw host.error('E_HTTP', '接口返回 HTTP ' + status);
  const raw = String(res && res.body != null ? res.body : '');
  if (!raw.trim()) throw host.error('E_PARSE', '接口返回空内容');
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw host.error('E_PARSE', '接口返回的不是 JSON');
  }
}

function feedPath(cat) {
  const kind = cat.kind || 'tag';
  if (kind === 'new') return '/post/new';
  if (kind === 'top') return '/post/top/week';
  return '/post/tag/' + encodeURIComponent(cat.tag || cat.id);
}

async function fetchFeed(cat, cursor, limit) {
  const size = limit && limit > 0 ? Math.floor(limit) : PAGE_SIZE;
  const url = API + feedPath(cat) + '?limit=' + size + '&cursor=' + encodeURIComponent(String(cursor || 0));
  const body = await requestJson(url);
  if (!Array.isArray(body)) return [];
  const out = [];
  for (let i = 0; i < body.length; i++) {
    const post = body[i];
    if (!post || post.id == null) continue;
    if (cleanText(post.status) && cleanText(post.status) !== 'approved') continue;
    if (post.visible !== undefined && !flag(post.visible)) continue;
    out.push(remember(post));
  }
  return out;
}

function stateFor(cat) {
  const key = (cat.kind || 'tag') + ':' + (cat.tag || cat.id || '');
  if (!FEED_STATE[key]) FEED_STATE[key] = { pages: [] };
  return FEED_STATE[key];
}

async function loadPage(cat, page) {
  const state = stateFor(cat);
  let target = page > 0 ? page : 1;
  while (state.pages.length < target) {
    const prev = state.pages.length ? state.pages[state.pages.length - 1] : null;
    if (prev && prev.items.length < PAGE_SIZE) return [];
    const cursor = prev && prev.items.length ? prev.items[prev.items.length - 1].id : 0;
    const items = await fetchFeed(cat, cursor);
    if (!items.length) return [];
    state.pages.push({ items: items });
  }
  const rows = state.pages[target - 1] ? state.pages[target - 1].items : [];
  return rows;
}

function decodeEpisodeId(value) {
  const raw = cleanText(value);
  const parts = raw.split('|');
  if (parts.length !== 3) return null;
  const id = cleanText(parts[0]);
  const salt = cleanText(parts[1]);
  const uid = cleanText(parts[2]);
  if (!id || !salt || !uid) return null;
  return { id: id, salt: salt, uid: uid, format: 'XV2' };
}

function encodeEpisodeId(post) {
  const salt = mediaSalt(post);
  const uid = mediaUid(post);
  if (!salt || !uid) return String(post.id);
  return String(post.id) + '|' + salt + '|' + uid;
}

async function findPost(id) {
  const key = cleanText(id);
  if (!key) throw host.error('E_PARSE', '内容 ID 为空');
  if (POST_CACHE[key]) return POST_CACHE[key];

  const feeds = [{ kind: 'new' }, { kind: 'top' }];
  for (let f = 0; f < feeds.length; f++) {
    let cursor = 0;
    for (let page = 0; page < MAX_SCAN_PAGES; page++) {
      const rows = await fetchFeed(feeds[f], cursor, 200);
      if (!rows.length) break;
      for (let i = 0; i < rows.length; i++) {
        if (String(rows[i].id) === key) return rows[i];
      }
      cursor = rows[rows.length - 1].id;
    }
  }
  throw host.error('E_NOT_FOUND', '内容已下架或被移除：' + key);
}

function normalizeCategory(rawId) {
  const id = cleanText(rawId) || 'home';
  if (CATEGORY_BY_ID[id]) return CATEGORY_BY_ID[id];
  return { id: id, name: id, kind: 'tag', tag: id };
}

function pageNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

export default {
  async home() {
    const rows = await loadPage(CATEGORIES[0], 1);
    return {
      categories: CATEGORIES.map(function (cat) {
        return { id: cat.id, name: cat.name };
      }),
      items: rows.map(toItem)
    };
  },

  async category({ id, page }) {
    const cat = normalizeCategory(id);
    const p = pageNumber(page);
    const rows = await loadPage(cat, p);
    return {
      items: rows.map(toItem),
      page: p,
      hasMore: rows.length >= PAGE_SIZE
    };
  },

  async search({ keyword, page }) {
    const raw = cleanText(keyword, 60);
    if (!raw) return { items: [], page: 1, hasMore: false };
    const lower = raw.toLowerCase();
    const tag = KEYWORD_TAGS[raw] || KEYWORD_TAGS[lower] || lower;
    const cat = { id: 'search:' + tag, kind: 'tag', tag: tag };
    const p = pageNumber(page);
    const rows = await loadPage(cat, p);
    return {
      items: rows.map(toItem),
      page: p,
      hasMore: rows.length >= PAGE_SIZE
    };
  },

  async detail({ id }) {
    const post = await findPost(id);
    const tags = tagNames(post);
    const descParts = [];
    const desc = cleanText(post.description, 400);
    if (desc) descParts.push(desc);
    if (tags.length) descParts.push('标签：' + tags.join('、'));
    const date = dateText(post);
    if (date) descParts.push('发布：' + date);
    descParts.push('来源：xxxtik.com');

    const poster = coverUrl(post);
    const episode = { id: encodeEpisodeId(post), name: '正片' };

    return {
      title: titleOf(post),
      cover: poster,
      coverHeaders: mediaHeaders(),
      desc: descParts.join('\n'),
      tags: tags,
      post: poster,
      episodeLabel: '正片',
      totalEps: 1,
      // i短剧 从 lines[].episodes 读取剧集，缺了它详情页就是「暂无剧集」
      lines: [{ name: 'XXTik', episodes: [episode] }],
      episodes: [episode],
      blocks: []
    };
  },

  async play({ id, episodeId }) {
    const ep = cleanText(episodeId, 2000);
    let post = decodeEpisodeId(ep);
    if (!post) {
      const postId = cleanText(id) || (ep && ep.indexOf(':') < 0 ? ep : '');
      post = await findPost(postId);
    }
    const streams = [];
    for (let i = 0; i < SPACES.length; i++) {
      const url = hlsUrl(post, SPACES[i]);
      if (!url) continue;
      streams.push({
        name: i === 0 ? '默认线路' : '备用线路 ' + (i + 1),
        url: url,
        format: 'hls',
        headers: streamHeaders()
      });
    }
    const direct = directUrl(post);
    if (direct) {
      streams.push({
        name: '源站直链',
        url: direct,
        format: 'mp4',
        headers: streamHeaders()
      });
    }
    if (!streams.length) throw host.error('E_PARSE', '这条内容没有可播放的地址');
    return {
      streams: streams,
      expiresAt: Math.floor(Date.now() / 1000) + 3600
    };
  }
};
