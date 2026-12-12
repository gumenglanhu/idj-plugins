'use strict';
/*
 * XChina — i短剧插件 v1.0.0
 * 来源：AVPlay 2.3.0-beta2 静态逆向（service/xchina/*）。
 * 站点 https://xchina.co，纯 HTML 解析（无 API、无登录）：
 *   系列列表 videos/series-{seriesId}/{page}.html
 *   搜索     videos/keyword-{keyword}.html（第 2 页起 /{page}.html）
 *   详情     video/id-{id}.html（JSON-LD VideoObject + 页面 script 里的播放地址）
 * 四个系列与 AVPlay 首页一致（XChinaSeries 枚举）。
 * 注意：2026-12-11 从云端 VM 实测全站被 Cloudflare 403
 * （Attention Required），真机网络是否可通未验证；被拦时插件会
 * 明确报 Cloudflare 错误，不会假装无数据。
 */
var BASE = 'https://xchina.co';
var UA = 'Mozilla/5.0 (Linux; Android 15; 22081212C) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
var CATEGORIES = [
  { id: '63824a975d8ae', name: '华语AV' },
  { id: '6030196781d85', name: '模特私拍' },
  { id: '617d3e7acdcc8', name: '素人自拍' },
  { id: '60192e83c9e05', name: '其他视频' }
];

function fail(code, message) {
  if (typeof host !== 'undefined' && host && typeof host.error === 'function') throw host.error(code, message);
  throw new Error((code ? code + ': ' : '') + message);
}
function decodeEntities(s) {
  return String(s || '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(Number(n)); });
}
function stripTags(s) { return decodeEntities(String(s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(); }
function absUrl(u) {
  u = decodeEntities(String(u || '')).trim();
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  if (u.indexOf('//') === 0) return 'https:' + u;
  return BASE + (u.charAt(0) === '/' ? u : '/' + u);
}

async function fetchPage(path) {
  var res;
  try {
    res = await host.http.request({
      url: BASE + '/' + path.replace(/^\//, ''), method: 'GET',
      headers: { 'User-Agent': UA, 'Referer': BASE + '/', 'Accept': 'text/html,application/xhtml+xml' }
    });
  } catch (e) {
    fail('E_HTTP', 'XChina 连接失败（可能被 Cloudflare 拦截或网络不通）：' + (e && e.message ? e.message : e));
  }
  var body = res && res.body ? String(res.body) : '';
  if (res && res.status === 403 && /cloudflare|attention required/i.test(body)) {
    fail('E_CLOUDFLARE', 'XChina 被 Cloudflare 拦截（HTTP 403），当前网络无法直连，请换网络/VPN 节点后重试');
  }
  if (!res || res.status !== 200) fail('E_HTTP', 'XChina 页面 HTTP ' + (res && res.status) + '：' + path);
  return body;
}

// 列表项解析（对齐 XChinaParser.parseVideoItem 的选择器语义，改正则实现）
function parseList(html) {
  var items = [];
  var blocks = String(html).split(/<div[^>]*class="[^"]*\bitem\b[^"]*\bvideo\b[^"]*"[^>]*>/i).slice(1);
  for (var i = 0; i < blocks.length; i++) {
    var b = blocks[i];
    var link = b.match(/<a[^>]*href="([^"]*\/video\/id-([^"/]+)\.html[^"]*)"[^>]*>/i);
    if (!link) continue;
    var id = link[2] || '';
    if (!id) continue;
    var titleM = link[0].match(/title="([^"]*)"/i);
    var title = titleM ? decodeEntities(titleM[1]) : '';
    if (!title) {
      var tm = b.match(/<div[^>]*class="[^"]*\btitle\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
      title = tm ? stripTags(tm[1]) : '';
    }
    var cover = '';
    var cm = b.match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/i) || b.match(/<img[^>]*src="([^"]+)"/i);
    if (cm) cover = absUrl(cm[1]);
    var duration = '';
    var dm = b.match(/fa-clock[^<]*<\/i>([^<]+)/i);
    if (dm) duration = stripTags(dm[1]);
    var models = [];
    var mm, mre = /<a[^>]*class="[^"]*model-item[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
    while ((mm = mre.exec(b)) !== null) { var n = stripTags(mm[1]); if (n) models.push(n); }
    var descParts = [];
    if (models.length) descParts.push(models.join(' / '));
    items.push({
      id: id, title: title, cover: cover,
      desc: descParts.join(' · '), remarks: duration, total: 1
    });
  }
  return items;
}
function parseHasMore(html, page) {
  if (/<a[^>]*class="[^"]*\bnext\b[^"]*"/i.test(html)) return true;
  var nums = [], m, re = /pager-num[^>]*>\s*(\d+)\s*</gi;
  while ((m = re.exec(html)) !== null) nums.push(Number(m[1]));
  if (nums.length) return page < Math.max.apply(null, nums);
  return false;
}

async function home() {
  var html = await fetchPage('videos/series-' + CATEGORIES[0].id + '/1.html');
  return { categories: CATEGORIES, items: parseList(html) };
}
async function category(args) {
  var id = String((args && args.id) || CATEGORIES[0].id);
  var page = Number((args && args.page) || 1) || 1;
  var html = await fetchPage('videos/series-' + encodeURIComponent(id) + '/' + page + '.html');
  var items = parseList(html);
  return { items: items, page: page, hasMore: parseHasMore(html, page) && items.length > 0 };
}
async function search(args) {
  var keyword = String((args && args.keyword) || '').trim();
  if (!keyword) return { items: [], page: 1, hasMore: false };
  var page = Number((args && args.page) || 1) || 1;
  var kw = encodeURIComponent(keyword.replace(/\s+/g, '+'));
  var path = page <= 1 ? 'videos/keyword-' + kw + '.html'
                       : 'videos/keyword-' + kw + '/' + page + '.html';
  var html = await fetchPage(path);
  var items = parseList(html);
  return { items: items, page: page, hasMore: parseHasMore(html, page) && items.length > 0 };
}

function parseDetail(html, id) {
  var video = null, breadcrumb = null;
  var m, re = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  while ((m = re.exec(html)) !== null) {
    try {
      var parsed = JSON.parse(decodeEntities(m[1].trim()));
      var arr = Array.isArray(parsed) ? parsed : [parsed];
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] && arr[i]['@type'] === 'VideoObject') video = arr[i];
        if (arr[i] && arr[i]['@type'] === 'BreadcrumbList') breadcrumb = arr[i];
      }
    } catch (e) { /* 继续找下一块 */ }
  }
  var playUrl = '';
  var sm, sre = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  while ((sm = sre.exec(html)) !== null && !playUrl) {
    var src = sm[1].match(/src:\s*['"]([^'"]+)['"]/i)
      || sm[1].match(/(https?:\/\/[^\s"']+\.(?:m3u8|mp4)[^\s"']*)/i);
    if (src) playUrl = absUrl(src[1]);
  }
  if (!playUrl && video && video.contentUrl) playUrl = absUrl(video.contentUrl);
  var categoryName = '';
  if (breadcrumb && Array.isArray(breadcrumb.itemListElement) && breadcrumb.itemListElement.length > 1) {
    var el = breadcrumb.itemListElement[breadcrumb.itemListElement.length - 2];
    categoryName = (el && (el.name || (el.item && el.item.name))) || '';
  }
  var models = [];
  if (video && Array.isArray(video.actor)) {
    video.actor.forEach(function (a) { if (a && a.name) models.push(String(a.name)); });
  }
  var duration = '';
  if (video && video.duration) {
    var dm = String(video.duration).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (dm) {
      var h = Number(dm[1] || 0), mi = Number(dm[2] || 0), s = Number(dm[3] || 0);
      duration = (h ? h + ':' : '') + String(mi).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }
  }
  var title = (video && video.name) || '';
  if (!title) {
    var tm = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<title>([^<]+)<\/title>/i);
    title = tm ? stripTags(tm[1]) : '';
  }
  var cover = '';
  if (video && video.thumbnailUrl) cover = absUrl(Array.isArray(video.thumbnailUrl) ? video.thumbnailUrl[0] : video.thumbnailUrl);
  if (!cover) {
    var og = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i);
    if (og) cover = absUrl(og[1]);
  }
  return {
    id: id, title: decodeEntities(title), cover: cover, playUrl: playUrl,
    categoryName: decodeEntities(categoryName), models: models,
    date: (video && video.datePublished) ? String(video.datePublished).slice(0, 10) : '',
    duration: duration,
    description: (video && video.description) ? decodeEntities(String(video.description)) : ''
  };
}

async function detail(args) {
  var id = String((args && args.id) || '').trim();
  if (!id) fail('E_ARGS', '详情缺少视频 id');
  var html = await fetchPage('video/id-' + encodeURIComponent(id) + '.html');
  var d = parseDetail(html, id);
  var descParts = [];
  if (d.description) descParts.push(d.description.trim());
  var info = [];
  if (d.models.length) info.push('模特：' + d.models.join(' / '));
  if (d.categoryName) info.push('分类：' + d.categoryName);
  if (d.date) info.push('发布日期：' + d.date);
  if (d.duration) info.push('时长：' + d.duration);
  if (info.length) descParts.push(info.join('\n'));
  return {
    title: d.title, cover: d.cover, desc: descParts.join('\n\n'),
    tags: d.models, author: d.models.join(' / '), category: d.categoryName,
    remark: d.duration,
    lines: [{ name: '播放', episodes: [{ id: id, name: '正片' + (d.duration ? ' ' + d.duration : '') }] }]
  };
}

async function play(args) {
  var id = String((args && args.episodeId) || (args && args.id) || '').trim();
  if (!id) fail('E_ARGS', '播放缺少视频 id');
  var html = await fetchPage('video/id-' + encodeURIComponent(id) + '.html');
  var d = parseDetail(html, id);
  if (!d.playUrl) fail('E_EMPTY', 'XChina 详情页没有找到播放地址（可能需要登录或页面结构已变化）');
  return {
    streams: [{
      name: 'XChina', url: d.playUrl,
      format: /\.m3u8(\?|$)/i.test(d.playUrl) ? 'hls' : 'mp4',
      headers: { 'User-Agent': UA, 'Referer': BASE + '/video/id-' + id + '.html' }
    }]
  };
}

export default { home: home, category: category, search: search, detail: detail, play: play };
