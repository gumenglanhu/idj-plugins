'use strict';
/*
 * JavDB — i 短剧插件 v1.0.0（AVPlay 2.3.0-beta2 静态逆向 + 在线实测）
 *
 * 浏览：JavDB 官方 App API（jdforrepam.com，jdSignature 签名头）。
 *   实测匿名可用：api/v1/movies/latest（type 0有码/1无码/2欧美/3FC2/4动漫）、
 *   api/v1/reviews/hotly。搜索/详情/排行榜/标签/磁力接口匿名返回
 *   JWTVerificationError「请登录帐号」，故这几处改走 JavMenu
 *   （AVPlay 内的 JavMenu 播放线路源，站方数据与 JavDB 同源）：
 *   排行榜 /zh/rank/censored/{day,week,month}、搜索 /zh/search?wd=、
 *   详情+播放 /zh/{番号}（data-m3u8 多线路）。
 * 播放：JavMenu 详情页 data-m3u8 线路（实测 DSOD-131/SONE-106 出流 200；
 *   个别线路 CDN 会 451/断连，插件把全部线路都返回供切换）。
 * 注意：Jable/MissAV/JavGG/Jav.Guru 在 VM 出口均被 Cloudflare 403，
 *   未纳入；新片 JavMenu 可能暂无线路，详情会明说。
 */

var API = 'https://jdforrepam.com';
var JM = 'https://javmenu.com';
var UA = 'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
// JavDbApiSignature：ts + '.lpw6vgqzsp.' + md5(ts + SALT)
var SIG_SALT = '71cf27bb3c0bcdf207b64abecddc970098c7421ee7203b9cdae54478478a199e7d5a6e1a57691123c1a931c057842fb73ba3b3c83bcd69c17ccf174081e3d8aa';

function fail(code, message) {
	if (typeof host !== 'undefined' && host && typeof host.error === 'function') throw host.error(code, message);
	throw new Error((code ? code + ': ' : '') + message);
}

// ---- 纯 JS MD5（宿主只给 host.http.request / host.error，无 crypto 保证）----
function md5(input) {
	var S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
		5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
		4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
		6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
	var K = [];
	for (var i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
	var bytes = [];
	for (var j = 0; j < input.length; j++) bytes.push(input.charCodeAt(j) & 0xff);
	var bitLen = bytes.length * 8;
	bytes.push(0x80);
	while (bytes.length % 64 !== 56) bytes.push(0);
	for (var b = 0; b < 8; b++) bytes.push(Math.floor(bitLen / Math.pow(2, 8 * b)) & 0xff);
	var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
	function rotl(x, c) { return (x << c) | (x >>> (32 - c)); }
	for (var chunk = 0; chunk < bytes.length; chunk += 64) {
		var M = [];
		for (var w = 0; w < 16; w++) {
			var o = chunk + w * 4;
			M[w] = bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) | (bytes[o + 3] << 24);
		}
		var A = a0, B = b0, C = c0, D = d0;
		for (var t = 0; t < 64; t++) {
			var F, g;
			if (t < 16) { F = (B & C) | (~B & D); g = t; }
			else if (t < 32) { F = (D & B) | (~D & C); g = (5 * t + 1) % 16; }
			else if (t < 48) { F = B ^ C ^ D; g = (3 * t + 5) % 16; }
			else { F = C ^ (B | ~D); g = (7 * t) % 16; }
			var tmp = D; D = C; C = B;
			var sum = (A + F + K[t] + M[g]) | 0;
			B = (B + rotl(sum, S[t])) | 0;
			A = tmp;
		}
		a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
	}
	function hexWord(x) {
		var s = '';
		for (var i = 0; i < 4; i++) {
			var byte = (x >>> (8 * i)) & 0xff;
			s += (byte < 16 ? '0' : '') + byte.toString(16);
		}
		return s;
	}
	return hexWord(a0) + hexWord(b0) + hexWord(c0) + hexWord(d0);
}

function signature() {
	var ts = Math.floor(Date.now() / 1000);
	return ts + '.lpw6vgqzsp.' + md5(String(ts) + SIG_SALT);
}

async function httpReq(url, headers) {
	var res = await host.http.request({ url: url, method: 'GET', headers: headers });
	var body = res ? res.body : '';
	if (typeof body !== 'string') {
		try { body = body == null ? '' : String(body); } catch (e) { body = ''; }
	}
	return { status: res && res.status ? res.status : 0, body: body };
}

async function apiLatest(type, page) {
	var url = API + '/api/v1/movies/latest?type=' + type + '&filter_by=all&sort_by=release&order_by=desc&page=' + page + '&limit=24';
	var res = await httpReq(url, {
		'jdSignature': signature(),
		'Accept': 'application/json',
		'Accept-Language': 'zh-CN,zh-Hans;q=0.9',
		'User-Agent': UA
	});
	if (res.status !== 200) fail('E_HTTP', 'JavDB 接口 HTTP ' + res.status);
	var json;
	try { json = JSON.parse(res.body); } catch (e) { fail('E_JSON', 'JavDB 接口返回不是 JSON'); }
	if (!json || json.success !== 1) fail('E_API', (json && json.message) || 'JavDB 接口返回失败');
	return (json.data && json.data.movies) || [];
}

async function jmGet(path) {
	var res = await httpReq(JM + path, {
		'Accept': 'text/html,application/xhtml+xml',
		'Accept-Language': 'zh-CN,zh;q=0.9',
		'Referer': JM + '/zh',
		'User-Agent': UA
	});
	if (res.status === 429) fail('E_RATE', 'JavMenu 请求太频繁（429），稍后再试');
	if (res.status !== 200) fail('E_HTTP', 'JavMenu 页面 HTTP ' + res.status + '：' + path);
	return res.body;
}

function decodeEntities(s) {
	return String(s || '')
		.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
		.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
		.replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(Number(n)); })
		.replace(/\s+/g, ' ').trim();
}

function apiItem(m) {
	var remarks = [];
	if (m.release_date) remarks.push(m.release_date);
	if (m.duration) remarks.push(m.duration + '分钟');
	if (m.has_cnsub) remarks.push('中字');
	if (m.magnets_count) remarks.push(m.magnets_count + '磁力');
	return {
		id: String(m.number || m.id || ''),
		title: (m.number ? m.number + ' ' : '') + (m.title || ''),
		cover: m.cover_url || m.thumb_url || '',
		desc: m.title || '',
		remarks: remarks.join(' · '),
		total: 1
	};
}

// JavMenu 列表卡片：<a href=".../zh/{CODE}"> ... data-src=封面 alt="{CODE} - 标题 - ..."
function jmListItems(html) {
	var items = [], seen = {};
	var re = /href="https:\/\/javmenu\.com\/zh\/([A-Za-z0-9][A-Za-z0-9._-]*)"[\s\S]{0,1200}?data-src="([^"]+)"[^>]*?alt="([^"]*)"/g;
	var m;
	while ((m = re.exec(html)) !== null) {
		var code = m[1];
		if (!/-/.test(code) && !/^FC2/i.test(code)) continue;
		if (seen[code]) continue;
		seen[code] = true;
		var alt = decodeEntities(m[3]).replace(/\s*-\s*JAV目录大全.*$/, '');
		var title = alt.indexOf(code) === 0 ? alt : (code + ' ' + alt);
		items.push({ id: code, title: title, cover: m[2], desc: alt, remarks: code, total: 1 });
		if (items.length >= 48) break;
	}
	return items;
}

var CATEGORIES = [
	{ id: 'latest-0', name: '有码最新' },
	{ id: 'latest-1', name: '无码最新' },
	{ id: 'latest-2', name: '欧美最新' },
	{ id: 'latest-3', name: 'FC2最新' },
	{ id: 'latest-4', name: '动漫最新' },
	{ id: 'rank-day', name: '排行榜·日榜' },
	{ id: 'rank-week', name: '排行榜·周榜' },
	{ id: 'rank-month', name: '排行榜·月榜' }
];

async function home() {
	var movies = await apiLatest(0, 1);
	return { categories: CATEGORIES, items: movies.map(apiItem) };
}

async function category(args) {
	var id = String((args && args.id) || 'latest-0');
	var page = Number((args && args.page) || 1) || 1;
	if (id.indexOf('latest-') === 0) {
		var type = Number(id.slice(7)) || 0;
		var movies = await apiLatest(type, page);
		return { items: movies.map(apiItem), page: page, hasMore: movies.length >= 24 };
	}
	if (id.indexOf('rank-') === 0) {
		var period = id.slice(5);
		if (['day', 'week', 'month'].indexOf(period) < 0) period = 'day';
		var html = await jmGet('/zh/rank/censored/' + period);
		return { items: jmListItems(html), page: 1, hasMore: false };
	}
	var fallback = await apiLatest(0, page);
	return { items: fallback.map(apiItem), page: page, hasMore: fallback.length >= 24 };
}

async function search(args) {
	var keyword = String((args && args.keyword) || '').trim();
	if (!keyword) return { items: [], hasMore: false };
	var page = Number((args && args.page) || 1) || 1;
	var path = '/zh/search?wd=' + encodeURIComponent(keyword) + (page > 1 ? '&page=' + page : '');
	var html = await jmGet(path);
	var items = jmListItems(html);
	return { items: items, page: page, hasMore: items.length >= 20 };
}

function metaContent(html, prop) {
	var re = new RegExp('<meta[^>]+(?:property|name)="' + prop + '"[^>]+content="([^"]*)"');
	var m = html.match(re);
	if (!m) {
		re = new RegExp('<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="' + prop + '"');
		m = html.match(re);
	}
	return m ? decodeEntities(m[1]) : '';
}

function jmLines(html) {
	var lines = [], seen = {};
	var re = /data-m3u8="(https:\/\/[^"]+\.m3u8[^"]*)"/g, m;
	while ((m = re.exec(html)) !== null) {
		if (seen[m[1]]) continue;
		seen[m[1]] = true;
		lines.push(m[1]);
	}
	return lines;
}

async function jmDetail(code) {
	return jmGet('/zh/' + encodeURIComponent(code));
}

async function detail(args) {
	var code = String((args && args.id) || '').trim();
	if (!code) fail('E_ARGS', '详情缺少番号');
	var html = await jmDetail(code);
	var title = metaContent(html, 'og:title') || code;
	var desc = metaContent(html, 'og:description') || metaContent(html, 'description');
	var cover = metaContent(html, 'og:image');
	var tags = [], seenTag = {};
	var genreRe = /href="https:\/\/javmenu\.com\/zh\/[a-z]+\/genre\/\d+"[^>]*>([\s\S]*?)<\/a>/g, gm;
	while ((gm = genreRe.exec(html)) !== null) {
		var tag = decodeEntities(gm[1].replace(/<[^>]+>/g, ' '));
		if (tag && !seenTag[tag]) { seenTag[tag] = true; tags.push(tag); }
	}
	var actors = [], seenActor = {};
	var actorRe = /href="https:\/\/javmenu\.com\/zh\/actor\/[^"]+"[^>]*>([\s\S]*?)<\/a>/g, am;
	while ((am = actorRe.exec(html)) !== null) {
		var actor = decodeEntities(am[1].replace(/<[^>]+>/g, ' '));
		if (actor && !seenActor[actor] && actors.length < 12) { seenActor[actor] = true; actors.push(actor); }
	}
	var urls = jmLines(html);
	var episodes = urls.length
		? urls.map(function (u, i) { return { id: code + '|' + i, name: '线路 ' + (i + 1) }; })
		: [{ id: code + '|0', name: '在线播放（暂无线索，点播重试）' }];
	if (!urls.length) desc = (desc ? desc + '\n' : '') + '（JavMenu 暂未收录该番号的在线线路，新片常见，稍后再试。）';
	return {
		title: title,
		cover: cover,
		desc: desc,
		tags: tags,
		author: actors.join(' / '),
		category: tags.join(' / '),
		remark: code,
		lines: [{ name: 'JavMenu', episodes: episodes }]
	};
}

async function play(args) {
	var episodeId = String((args && args.episodeId) || (args && args.id) || '');
	var parts = episodeId.split('|');
	var code = parts[0] || '';
	var idx = Number(parts[1]) || 0;
	if (!code) fail('E_ARGS', '播放缺少番号');
	var html = await jmDetail(code);
	var urls = jmLines(html);
	if (!urls.length) fail('E_EMPTY', 'JavMenu 暂无 ' + code + ' 的在线线路（新片常见，稍后再试）');
	var ordered = urls.slice(idx).concat(urls.slice(0, idx));
	return {
		streams: ordered.map(function (url, i) {
			return {
				name: 'JavMenu 线路 ' + (((idx + i) % urls.length) + 1),
				url: url,
				format: 'hls',
				headers: { 'Referer': JM + '/zh/' + code, 'User-Agent': UA }
			};
		})
	};
}

export default { home: home, category: category, search: search, detail: detail, play: play };
