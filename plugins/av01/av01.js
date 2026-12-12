'use strict';
/* AV01 (av01.media) — i短剧插件 v1.0.0
 * 来源：AVPlay 静态逆向 (service/av01) + 站方公开接口实测。
 * App 内仅搜索/解析；本站接口本身支持最新/热门/标签/搜索/详情，插件做全量浏览。
 * 播放链：geo(files.iw01.xyz/edge/geo.js?json) -> cdn-access(customers.iw01.xyz)
 *   -> master.m3u8 选 <=1080p 变体 -> 变体 URL 带 access_token&segment_path=hls，
 *   变体清单内分片为 customers.iw01.xyz/hls/...?access_token=...（IP 绑定，手机同 IP 可用）。
 * 封面：static.av01.tv/media/videos/tmb/{id}/1.jpg/...?access_token=<geo JWT>。
 */
var BASE = 'https://www.av01.media';
var GEO_URL = 'https://files.iw01.xyz/edge/geo.js?json';
var UA = 'Mozilla/5.0 (Linux; Android 15; 22081212C) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
function fail(code, message) {
  if (typeof host !== 'undefined' && host && typeof host.error === 'function') throw host.error(code, message);
  throw new Error((code ? code + ': ' : '') + message);
}
function headers(extra) {
  var h = { 'Accept': 'application/json, text/plain, */*', 'Referer': BASE + '/', 'User-Agent': UA };
  if (extra) for (var k in extra) h[k] = extra[k];
  return h;
}
async function httpReq(url, method, body, extraHeaders) {
  var res = await host.http.request({ url: url, method: method || 'GET', headers: headers(extraHeaders), body: body });
  var text = res && res.body != null ? String(res.body) : '';
  return { status: (res && res.status) || 0, body: text };
}
async function apiJson(url, method, bodyObj) {
  var body = bodyObj ? JSON.stringify(bodyObj) : undefined;
  var res = await httpReq(url, method, body, bodyObj ? { 'Content-Type': 'application/json' } : null);
  if (res.status !== 200) fail('E_HTTP', 'AV01 接口 HTTP ' + res.status);
  try { return JSON.parse(res.body); } catch (e) { fail('E_JSON', 'AV01 接口返回不是 JSON'); }
}
var geoCache = null, geoAt = 0;
async function getGeo() {
  if (geoCache && Date.now() - geoAt < 240000) return geoCache;
  try {
    var res = await httpReq(GEO_URL, 'GET');
    if (res.status === 200) { geoCache = JSON.parse(res.body); geoAt = Date.now(); return geoCache; }
  } catch (e) {}
  return geoCache;
}
function cn(obj, fallback) {
  if (!obj) return fallback || '';
  if (typeof obj === 'string') return obj;
  return obj.cn || obj.tw || obj.en || fallback || '';
}
function fmtDur(sec) {
  sec = Number(sec) || 0; if (!sec) return '';
  var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return (h ? h + ':' + p(m) : m) + ':' + p(s);
}
async function toItems(videos) {
  var geo = await getGeo();
  var token = geo && geo.access_token ? String(geo.access_token) : '';
  return (videos || []).map(function (v) {
    var title = cn(v.title_translations, v.title || '');
    var actresses = (v.actresses || []).map(function (a) { return cn(a.name_translations, a.name || ''); }).filter(Boolean);
    return {
      id: String(v.id),
      title: (v.dvd_id ? v.dvd_id + ' ' : '') + title,
      cover: token ? 'https://static.av01.tv/media/videos/tmb/' + v.id + '/1.jpg/format=webp/wlv=480?access_token=' + encodeURIComponent(token) : '',
      desc: cn(v.description_translations, v.description || ''),
      remarks: [fmtDur(v.duration), actresses.join(' / ')].filter(Boolean).join(' · '),
      total: 1
    };
  });
}
function hasMore(data, page) {
  var p = (data && data.pagination) || {};
  return !!(p.totalPages && page < p.totalPages);
}
async function home() {
  var data = await apiJson(BASE + '/api/v1/videos/types/latest?page=1&limit=24');
  var cats = [{ id: 'latest', name: '最新' }, { id: 'hottest', name: '热门' }];
  try {
    var tags = await apiJson(BASE + '/api/v1/tags/by-score?page=1&limit=14');
    (tags.tags || []).forEach(function (t) {
      var name = cn(t.name_translations, t.name || '');
      if (name) cats.push({ id: 'tag:' + t.id, name: name });
    });
  } catch (e) {}
  return { categories: cats, items: await toItems(data.videos) };
}
async function category(args) {
  var id = String((args && args.id) || 'latest');
  var page = Number((args && args.page) || 1) || 1;
  var url;
  if (id.indexOf('tag:') === 0) url = BASE + '/api/v1/videos/tag/' + encodeURIComponent(id.slice(4)) + '?page=' + page + '&limit=24';
  else if (id === 'hottest') url = BASE + '/api/v1/videos/types/hottest?page=' + page + '&limit=24';
  else url = BASE + '/api/v1/videos/types/latest?page=' + page + '&limit=24';
  var data = await apiJson(url);
  return { items: await toItems(data.videos), page: page, hasMore: hasMore(data, page) };
}
async function search(args) {
  var keyword = String((args && args.keyword) || '').trim();
  if (!keyword) return { items: [], hasMore: false };
  var page = Number((args && args.page) || 1) || 1;
  var data = await apiJson(BASE + '/api/v1/videos/search?lang=cn&include_facets=true', 'POST',
    { query: keyword, pagination: { page: page, limit: 24 } });
  return { items: await toItems(data.videos), page: page, hasMore: hasMore(data, page) };
}
async function detail(args) {
  var id = String((args && args.id) || '').trim();
  if (!id) fail('E_ARGS', '详情缺少视频 id');
  var v = await apiJson(BASE + '/api/v1/videos/' + encodeURIComponent(id) + '?lang=cn');
  var items = await toItems([v]);
  var actresses = (v.actresses || []).map(function (a) { return cn(a.name_translations, a.name || ''); }).filter(Boolean);
  var tags = (v.tags || []).map(function (t) { return cn(t.name_translations, t.name || ''); }).filter(Boolean);
  var maker = cn(v.maker_translations, v.maker || '');
  var director = cn(v.director_translations, v.director || '');
  var info = [];
  if (v.dvd_id) info.push('番号：' + v.dvd_id);
  if (actresses.length) info.push('女优：' + actresses.join(' / '));
  if (maker) info.push('片商：' + maker);
  if (director) info.push('导演：' + director);
  if (v.published_time) info.push('发行：' + String(v.published_time).slice(0, 10));
  if (v.duration) info.push('时长：' + fmtDur(v.duration));
  if (v.views) info.push('观看：' + v.views);
  var summary = cn(v.description_translations, v.description || '');
  return {
    title: items[0].title,
    cover: items[0].cover,
    desc: (summary ? summary + '\n\n' : '') + info.join('\n'),
    tags: tags,
    author: actresses.join(' / '),
    category: maker,
    remark: v.dvd_id || '',
    lines: [{ name: 'AV01', episodes: [{ id: id, name: '正片' }] }]
  };
}
async function play(args) {
  var id = String((args && (args.episodeId || args.id)) || '').trim();
  if (!id) fail('E_ARGS', '播放缺少视频 id');
  var geo = await getGeo();
  if (!geo || !geo.token_v2) fail('E_GEO', 'AV01 geo 凭证获取失败');
  var q = 'token_v2=' + encodeURIComponent(geo.token_v2) + '&expires=' + encodeURIComponent(geo.expires || '') + '&ip=' + encodeURIComponent(geo.ip || '');
  var cdn = await apiJson('https://customers.iw01.xyz/api/v1/videos/' + encodeURIComponent(id) + '/cdn-access?' + q);
  if (!cdn || !cdn.access_token) fail('E_CDN', 'AV01 CDN 凭证获取失败');
  var master = await httpReq(BASE + '/api/v1/videos/' + encodeURIComponent(id) + '/manifest/master.m3u8', 'GET');
  if (master.status !== 200 || master.body.indexOf('#EXTM3U') < 0) fail('E_MANIFEST', 'AV01 播放清单获取失败 HTTP ' + master.status);
  var lines = master.body.split(/\r?\n/), best = '', bestH = -1;
  for (var i = 0; i < lines.length; i++) {
    var m = lines[i].match(/RESOLUTION=\d+x(\d+)/);
    if (lines[i].indexOf('#EXT-X-STREAM-INF') >= 0 && m) {
      var h = Number(m[1]) || 0;
      var next = (lines[i + 1] || '').trim();
      if (next && h <= 1080 && h > bestH) { bestH = h; best = next; }
    }
  }
  if (!best) fail('E_MANIFEST', 'AV01 清单里没有可播放变体');
  var file = best.split('?')[0];
  var url = BASE + '/api/v1/videos/' + encodeURIComponent(id) + '/manifest/' + file +
    '?access_token=' + encodeURIComponent(cdn.access_token) + '&segment_path=hls';
  return { streams: [{ name: 'AV01 ' + (bestH ? bestH + 'p' : ''), url: url, format: 'hls',
    headers: { 'Referer': BASE + '/', 'User-Agent': UA, 'cdn-access-token': String(cdn.access_token) } }] };
}
export default { home: home, category: category, search: search, detail: detail, play: play };
