'use strict';
/*
 * 黄果短剧 — i 短剧插件 v1.0.3（按潮流AV .idjplugin 样本 + iDuanJu SPEC_ZH idj1 重写导出）
 *
 * 来源：AVPlay (com.javrocket.playground) 静态逆向。
 *   域名 https://huangguoai.com；公开内容接口全部是直连 HTTP，无需登录、
 *   无需 Edge 握手（Edge 仅用于账号/收藏等接口，本插件不用）。
 *   接口信封 {data, status, msg, req_time}，status == 1 为成功。
 *
 * 封面修复（v1.0.2）：站方 CDN 上的封面是 AES-CBC 加密过的字节流，
 *    插件在每个条目上附 coverTransform（key/iv 与 AVPlay 内
 *    HuangGuoImageDecryptor 一致），宿主拉图时按描述解密后显示。
 *    实测验证：AES-128-CBC、key/iv 按 UTF-8 取字节、无填充，解出合法 WEBP。
 * 封面修复（v1.0.3）：站方图片 CDN 已迁移（webp.base 由 new2.qnlycc.cn
 *    改为 new2.gwvoos.com，旧域名已不通）；v1.0.2 的 coverTransformFor
 *    只认 drleao/qnlycc/adjykj，gwvoos.com 匹配不到、没附解密描述，
 *    所以封面仍空白。v1.0.3 起 gwvoos.com 走同一路 AES 解密，实测
 *    新 CDN 封面用原 key/iv 解出合法 WEBP；兜底 base 也同步改成 gwvoos。
 * 已知限制（见 README）：
 *    Referer/User-Agent/Cookie，该头送不到播放器；直链本身是否带签名
 *    需实测确认。
 *  - 未做过真机实测：公开接口的在线可用性、分类 slug、集数编号都以
 *    静态代码为准，首次使用请先打开首页/分类验证。
 */

var BASE = 'https://huangguoai.com';
var UA = 'Mozilla/5.0 (Linux; Android 15; 22081212C) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
// 注意：UA 是通用 Android Chrome UA。AVPlay 原生用的 WebView UA 来自其
// service 配置，静态代码里没有写死具体串；服务端是否校验 UA 未验证。

function fail(code, message) {
	if (host && typeof host.error === 'function') throw host.error(code, message);
	throw new Error((code ? code + ': ' : '') + message);
}

function defaultHeaders() {
	return {
		'Accept': 'application/json',
		'Origin': BASE,
		'Referer': BASE + '/',
		'User-Agent': UA
	};
}

// 统一走 host.http.request（i 短剧规范唯一联网方式）。返回 {status, body, headers}。
async function httpReq(options) {
	options = options || {};
	var res = await host.http.request({
		url: options.url,
		method: options.method || 'GET',
		headers: options.headers || defaultHeaders(),
		body: options.body
	});
	var status = res && res.status ? res.status : 0;
	var body = res ? res.body : '';
	if (typeof body !== 'string') {
		try { body = body == null ? '' : String(body); } catch (e) { body = ''; }
	}
	return { status: status, body: body, headers: (res && res.headers) || {} };
}

async function apiGet(path) {
	var res = await httpReq({ url: BASE + path, method: 'GET', headers: defaultHeaders() });
	if (res.status !== 200) fail('E_HTTP', '黄果接口 HTTP ' + res.status + '：' + path);
	var json;
	try { json = JSON.parse(res.body); } catch (e) { fail('E_JSON', '黄果接口返回不是 JSON：' + path); }
	if (!json || json.status !== 1) fail('E_API', (json && json.msg) || ('黄果接口返回失败：' + path));
	return json.data;
}

async function apiPost(path, bodyObj) {
	var res = await httpReq({
		url: BASE + path,
		method: 'POST',
		headers: Object.assign(defaultHeaders(), { 'Content-Type': 'application/json' }),
		body: JSON.stringify(bodyObj || {}),
		bodyType: 'json'
	});
	if (res.status !== 200) fail('E_HTTP', '黄果接口 HTTP ' + res.status + '：' + path);
	var json;
	try { json = JSON.parse(res.body); } catch (e) { fail('E_JSON', '黄果接口返回不是 JSON：' + path); }
	if (!json || json.status !== 1) fail('E_API', (json && json.msg) || ('黄果接口返回失败：' + path));
	return json.data;
}

// ---- 封面 URL 解析（对齐 HuangGuoService.resolveHuangGuoMediaUrl）----
// webp 基址来自 /api/site/config 的 webp.base，缺省 https://new2.gwvoos.com
//（2026-12-08 实测：webp.base 已由 new2.qnlycc.cn 迁为 new2.gwvoos.com，旧域名不通）。
var webpBaseCache = null;
async function getWebpBase() {
	if (webpBaseCache) return webpBaseCache;
	try {
		var cfg = await apiGet('/api/site/config');
		var base = cfg && cfg.webp && cfg.webp.base;
		webpBaseCache = base ? String(base).replace(/\/+$/, '') : 'https://new2.gwvoos.com';
	} catch (e) {
		webpBaseCache = 'https://new2.gwvoos.com';
	}
	return webpBaseCache;
}

async function resolveCover(path) {
	if (!path) return '';
	path = String(path);
	if (/^https?:\/\//i.test(path)) return path;
	var base = await getWebpBase();
	var url = base + (path.charAt(0) === '/' ? path : '/' + path);
	if (!/\.webp$/i.test(url)) url += '.webp';
	return url;
}

// ---- 封面解密描述（对齐订阅版黄果插件的 coverTransformFor）----
// 站方 CDN 上的封面是加密过的字节流，宿主（i 短剧/小果影视）拉图时
// 按条目上的 coverTransform 描述解密后显示。AES 一路的 key/iv 来自
// AVPlay 内 HuangGuoImageDecryptor；XOR 一路是另一路 CDN 的做法。
// v1.0.3：图片 CDN 已迁到 gwvoos.com，同一路 AES（实测新 CDN 封面
// 用原 key/iv 解出合法 WEBP）。
function coverTransformFor(url) {
	var u = String(url || '').toLowerCase();
	if (u.indexOf('drleao.') >= 0 || u.indexOf('qnlycc.') >= 0 || u.indexOf('adjykj.') >= 0 || u.indexOf('gwvoos.') >= 0) {
		return { type: 'aes', mode: 'cbc', key: 'f5d965df75336270', iv: '97b60394abc2fbe1', keyEncoding: 'utf8', padding: 'none' };
	}
	if (u.indexOf('lkkwip.cn') >= 0 || (u.indexOf('/cf') >= 0 && u.indexOf('/image/') >= 0)) {
		return { type: 'xor', key: '2019ysapp7527', maxBytes: 100 };
	}
	return null;
}

function attachCoverTransform(item) {
	if (!item || !item.cover) return item;
	var ct = coverTransformFor(item.cover);
	if (ct) item.coverTransform = ct;
	return item;
}

function toItem(raw) {
	// 实测返回是 snake_case：episode_count / total_episodes / description
	//（jadx 模型用 camelCase，兼容两种写法）
	return {
		id: String(raw.id),
		title: raw.title || '',
		cover: raw.cover || '',
		desc: raw.description || raw.desc || '',
		total: raw.episode_count || raw.episodeCount || raw.total_episodes || raw.totalEpisodes || 0
	};
}

function pagedHasMore(data) {
	var p = (data && data.pagination) || {};
	return !!(p.page && p.pages && p.page < p.pages);
}

function dedupe(items) {
	var seen = {}, out = [];
	for (var i = 0; i < items.length; i++) {
		var id = String(items[i].id);
		if (!id || seen[id]) continue;
		seen[id] = true;
		out.push(items[i]);
	}
	return out;
}

// ---- 首页：GET /api/home ----
// data = {banners, cate_rec, featured, latest, topic_rec}
async function home() {
	var data = await apiGet('/api/home');
	var items = [];
	(data.featured || []).forEach(function (v) { items.push(toItem(v)); });
	(data.latest || []).forEach(function (v) { items.push(toItem(v)); });
	items = dedupe(items);
	for (var i = 0; i < items.length; i++) { items[i].cover = await resolveCover(items[i].cover); attachCoverTransform(items[i]); }
	return {
		categories: [
			{ id: 'ai-duanju', name: 'AI短剧' },
			{ id: 'ai-manju', name: 'AI漫剧' },
			{ id: 'hot', name: '热门' },
			{ id: 'new', name: '最新' },
			{ id: 'original', name: '原创' }
		],
		items: items
	};
}

// ---- 分类 ----
// ai-duanju / ai-manju: GET /api/videos/category/{slug}?page=&size=&sort=latest
// hot:  GET /api/videos?page=&size=&sort=hot_window
// new:  GET /api/videos?page=&size=&sort=new
// original: GET /api/videos?page=&size=&is_original=1
async function category(args) {
	var id = String((args && args.id) || 'ai-duanju');
	var page = Number((args && args.page) || 1) || 1;
	var size = 24;
	var path;
	if (id === 'ai-duanju' || id === 'ai-manju') {
		path = '/api/videos/category/' + encodeURIComponent(id) + '?page=' + page + '&size=' + size + '&sort=latest';
	} else if (id === 'hot') {
		path = '/api/videos?page=' + page + '&size=' + size + '&sort=hot_window';
	} else if (id === 'new') {
		path = '/api/videos?page=' + page + '&size=' + size + '&sort=new';
	} else if (id === 'original') {
		path = '/api/videos?page=' + page + '&size=' + size + '&is_original=1';
	} else {
		path = '/api/videos/category/' + encodeURIComponent(id) + '?page=' + page + '&size=' + size + '&sort=latest';
	}
	var data = await apiGet(path);
	var list = (data && data.items) || [];
	var items = list.map(toItem);
	for (var i = 0; i < items.length; i++) { items[i].cover = await resolveCover(items[i].cover); attachCoverTransform(items[i]); }
	return { items: items, page: page, hasMore: pagedHasMore(data) };
}

// ---- 搜索：GET /api/search?q=&type=video&page=&size= ----
async function search(args) {
	var keyword = String((args && args.keyword) || '').trim();
	if (!keyword) return { items: [], hasMore: false };
	var page = Number((args && args.page) || 1) || 1;
	var data = await apiGet('/api/search?q=' + encodeURIComponent(keyword) + '&type=video&page=' + page + '&size=24');
	var list = (data && data.items) || [];
	var items = list.map(toItem);
	for (var i = 0; i < items.length; i++) { items[i].cover = await resolveCover(items[i].cover); attachCoverTransform(items[i]); }
	return { items: items, page: page, hasMore: pagedHasMore(data) };
}

// ---- 详情：GET /api/videos/{id} ----
// episodes[] 字段：number（序列化名 ep_num，未完全确认，兼容 ep_num/episode）
// 桥接层 play() 只会收到 episode.id，所以把视频 id 和集号编码进 episode.id：
//   episode.id = "<videoId>:<epNumber>"
async function detail(args) {
	var id = String((args && args.id) || '').trim();
	if (!id) fail('E_ARGS', '详情缺少视频 id');
	var v = await apiGet('/api/videos/' + encodeURIComponent(id));
	var episodes = [];
	var list = (v && v.episodes) || [];
	for (var i = 0; i < list.length; i++) {
		var ep = list[i] || {};
		var num = ep.number != null ? ep.number : (ep.ep_num != null ? ep.ep_num : (ep.episode != null ? ep.episode : (i + 1)));
		num = Number(num) || (i + 1);
		episodes.push({
			id: String(v.id) + ':' + num,
			name: ep.title ? String(ep.title) : ('第 ' + num + ' 集')
		});
	}
	if (!episodes.length) {
		var total = Number(v.total_episodes || v.totalEpisodes || v.episode_count || v.episodeCount || 0) || 1;
		for (var n = 1; n <= total; n++) {
			episodes.push({ id: String(v.id) + ':' + n, name: '第 ' + n + ' 集' });
		}
	}
	var coverUrl = await resolveCover(v.cover || '');
	var out = {
		title: v.title || '',
		cover: coverUrl,
		desc: v.description || v.desc || '',
		category: (v.tags || []).join(' / '),
		lines: [{ name: '选集', episodes: episodes }]
	};
	var ct = coverTransformFor(coverUrl);
	if (ct) out.coverTransform = ct;
	return out;
}

// ---- 播放：POST /api/videos/{id}/episodes/{ep}/playback，body {} ----
// 响应 data = {streams:{main, hevc, preview}, videoUrl, videoUrlHevc, cdn:{authKey,authValue}}
// 取址优先级（对齐 HuangGuoService.getPlayback）：streams.main → streams.hevc → videoUrl
async function play(args) {
	var episodeId = String((args && args.episodeId) || (args && args.id) || '');
	var parts = episodeId.split(':');
	var videoId = parts[0] || '';
	var ep = Number(parts[1]) || 1;
	if (!videoId) fail('E_ARGS', '播放缺少视频 id');
	var data = await apiPost('/api/videos/' + encodeURIComponent(videoId) + '/episodes/' + ep + '/playback', {});
	var streams = (data && data.streams) || {};
	var url = streams.main || streams.hevc || data.videoUrl || data.video_url || data.videoUrlHevc || data.video_url_hevc || '';
	if (!url) fail('E_EMPTY', '黄果没有返回播放地址（视频 ' + videoId + ' 第 ' + ep + ' 集）');
	var headers = {
		'Origin': BASE,
		'Referer': BASE + '/video/' + videoId + '/',
		'User-Agent': UA
	};
	var cdn = (data && data.cdn) || {};
	if (cdn.authKey && cdn.authValue) headers[cdn.authKey] = cdn.authValue;
	return {
		streams: [{
			name: '黄果',
			url: url,
			format: /\.m3u8(\?|$)/i.test(url) ? 'hls' : 'mp4',
			headers: headers
		}]
	};
}

export default { home: home, category: category, search: search, detail: detail, play: play };
