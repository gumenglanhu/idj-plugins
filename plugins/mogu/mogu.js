'use strict';
/*
 * 蘑菇 — i 短剧插件 v1.0.4（静态逆向 com.asdfg.ducgpq）
 *
 * 接口：POST {host}/api/v2/*，JSON body 带公共参数
 *   {app_id:"1", device_info:"android", uuid, version:"2.2.1",
 *    request_id, sign}，sign = md5(md5(request_id + SALT) + SALT)，
 *   SALT = "xxxxxx5200"。无需登录。
 * 响应：整包 Base64 后 AES-128-CBC/PKCS7 加密，
 *   key = md5(SALT) 十六进制前 16 字符，iv = 后 16 字符。
 *   解密后信封 {code, message, data}，code == 200 成功。
 * 域名：App 启动时经 DoH 查 newapi.mgsp.me 的 TXT 记录
 *   （Base64 的 {"url":["https://..."]}）得到当前接口域名；
 *   本插件同样先查 TXT，查不到用兜底域名。
 * 封面：init 接口下发 photo_domain，封面路径拼域名即明文 jpeg。
 * 播放：vod/playurl 返回带签名的 m3u8（HLS AES-128，key URI 在清单内）。
 */

var SALT = 'xxxxxx5200';
var FALLBACK_HOST = 'https://newapi.jzzxtg.com';
var FALLBACK_PHOTO = 'https://biii.winitss.cn';
var UA = 'okhttp/4.12.0';

// 宿主禁止直接访问 IP 主机（permissions 只认域名）。站方 TXT/init
// 在部分地区会下发 IP 形式的地址，凡 IP 主机一律换回已知域名。
function isIpHost(h) {
	return /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.indexOf(':') >= 0;
}
function hostOf(url) {
	var m = String(url || '').match(/^https?:\/\/([^\/:?#]+)/i);
	return m ? m[1] : '';
}
function sanitizeBase(url, fallback) {
	url = String(url || '').replace(/\/+$/, '');
	if (!/^https?:\/\//i.test(url)) return fallback;
	return isIpHost(hostOf(url)) ? fallback : url;
}

function fail(code, message) {
	if (host && typeof host.error === 'function') throw host.error(code, message);
	throw new Error((code ? code + ': ' : '') + message);
}

async function httpReq(options) {
	options = options || {};
	var fn = null;
	if (host.http && typeof host.http.request === 'function') fn = host.http.request;
	else if (typeof host.http === 'function') fn = host.http;
	else if (typeof host.fetch === 'function') fn = host.fetch;
	if (!fn) fail('E_HOST', '宿主没有提供 http/fetch 接口');
	var res = await fn({
		url: options.url,
		method: options.method || 'GET',
		headers: options.headers || {},
		body: options.body,
		timeout: options.timeout || 20000,
		anyStatus: true,
		followRedirects: true
	});
	var body = res ? res.body : '';
	if (typeof body !== 'string') {
		try { body = body == null ? '' : String(body); } catch (e) { body = ''; }
	}
	return { status: res && res.status ? res.status : 0, body: body };
}

/* ---------------- 纯 JS MD5 ---------------- */
function md5hex(input) {
	var S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
		5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
		4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
		6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
	var K = [];
	for (var i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
	var bytes = [];
	var utf8 = unescape(encodeURIComponent(String(input)));
	for (i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i) & 0xff);
	var bitLen = bytes.length * 8;
	bytes.push(0x80);
	while (bytes.length % 64 !== 56) bytes.push(0);
	for (i = 0; i < 8; i++) bytes.push(Math.floor(bitLen / Math.pow(2, 8 * i)) & 0xff);
	var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
	function rol(x, c) { return (x << c) | (x >>> (32 - c)); }
	for (var off = 0; off < bytes.length; off += 64) {
		var M = [];
		for (i = 0; i < 16; i++) {
			M[i] = bytes[off + i * 4] | (bytes[off + i * 4 + 1] << 8) |
				(bytes[off + i * 4 + 2] << 16) | (bytes[off + i * 4 + 3] << 24);
		}
		var A = a0, B = b0, C = c0, D = d0;
		for (i = 0; i < 64; i++) {
			var F, g;
			if (i < 16) { F = (B & C) | (~B & D); g = i; }
			else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
			else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
			else { F = C ^ (B | ~D); g = (7 * i) % 16; }
			var tmp = D; D = C; C = B;
			B = (B + rol((A + F + K[i] + M[g]) | 0, S[i])) | 0;
			A = tmp;
		}
		a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
	}
	function hexWord(w) {
		var s = '';
		for (var j = 0; j < 4; j++) {
			var b = (w >>> (8 * j)) & 0xff;
			s += (b < 16 ? '0' : '') + b.toString(16);
		}
		return s;
	}
	return hexWord(a0) + hexWord(b0) + hexWord(c0) + hexWord(d0);
}

/* ---------------- 纯 JS AES-128-CBC 解密 ---------------- */
var AES_SBOX = [
0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16];
var AES_INV_SBOX = [];
for (var _i = 0; _i < 256; _i++) AES_INV_SBOX[AES_SBOX[_i]] = _i;
var AES_RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];

function aesExpandKey(key) {
	var w = key.slice();
	for (var i = 4; i < 44; i++) {
		var t = w.slice((i - 1) * 4, i * 4);
		if (i % 4 === 0) {
			t = [AES_SBOX[t[1]] ^ AES_RCON[i / 4 - 1], AES_SBOX[t[2]], AES_SBOX[t[3]], AES_SBOX[t[0]]];
		}
		for (var j = 0; j < 4; j++) w.push(w[(i - 4) * 4 + j] ^ t[j]);
	}
	return w;
}
function aesGmul(a, b) {
	var p = 0;
	for (var i = 0; i < 8; i++) {
		if (b & 1) p ^= a;
		var hi = a & 0x80;
		a = (a << 1) & 0xff;
		if (hi) a ^= 0x1b;
		b >>= 1;
	}
	return p;
}
function aesDecryptBlock(block, w) {
	var s = block.slice();
	function addRound(r) { for (var i = 0; i < 16; i++) s[i] ^= w[r * 16 + i]; }
	function invShiftRows() {
		var t = s.slice();
		// state index = row + 4*col；逆行移位：第 r 行右移 r
		for (var r = 0; r < 4; r++)
			for (var c = 0; c < 4; c++)
				s[r + 4 * c] = t[r + 4 * ((c - r + 4) % 4)];
	}
	function invSubBytes() { for (var i = 0; i < 16; i++) s[i] = AES_INV_SBOX[s[i]]; }
	function invMixColumns() {
		for (var c = 0; c < 4; c++) {
			var a = s.slice(c * 4, c * 4 + 4);
			s[c * 4]     = aesGmul(a[0],14) ^ aesGmul(a[1],11) ^ aesGmul(a[2],13) ^ aesGmul(a[3],9);
			s[c * 4 + 1] = aesGmul(a[0],9)  ^ aesGmul(a[1],14) ^ aesGmul(a[2],11) ^ aesGmul(a[3],13);
			s[c * 4 + 2] = aesGmul(a[0],13) ^ aesGmul(a[1],9)  ^ aesGmul(a[2],14) ^ aesGmul(a[3],11);
			s[c * 4 + 3] = aesGmul(a[0],11) ^ aesGmul(a[1],13) ^ aesGmul(a[2],9)  ^ aesGmul(a[3],14);
		}
	}
	addRound(10);
	for (var round = 9; round >= 1; round--) {
		invShiftRows(); invSubBytes(); addRound(round); invMixColumns();
	}
	invShiftRows(); invSubBytes(); addRound(0);
	return s;
}
function base64ToBytes(b64) {
	var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
	var out = [], buf = 0, bits = 0;
	var clean = String(b64).replace(/[^A-Za-z0-9+/=]/g, '');
	for (var i = 0; i < clean.length; i++) {
		var ch = clean[i];
		if (ch === '=') break;
		buf = (buf << 6) | chars.indexOf(ch);
		bits += 6;
		if (bits >= 8) { bits -= 8; out.push((buf >>> bits) & 0xff); }
	}
	return out;
}
function bytesToUtf8(bytes) {
	var s = '';
	for (var i = 0; i < bytes.length; i += 8192) {
		s += String.fromCharCode.apply(null, bytes.slice(i, i + 8192));
	}
	return decodeURIComponent(escape(s));
}
var _aesW = null, _aesIv = null;
function decryptResponse(b64) {
	if (!_aesW) {
		var h = md5hex(SALT);
		var key = [], iv = [];
		for (var i = 0; i < 16; i++) { key.push(h.charCodeAt(i)); iv.push(h.charCodeAt(16 + i)); }
		_aesW = aesExpandKey(key);
		_aesIv = iv;
	}
	var data = base64ToBytes(b64);
	var out = [], prev = _aesIv;
	for (var off = 0; off + 16 <= data.length; off += 16) {
		var block = data.slice(off, off + 16);
		var dec = aesDecryptBlock(block, _aesW);
		for (var j = 0; j < 16; j++) out.push(dec[j] ^ prev[j]);
		prev = block;
	}
	var pad = out[out.length - 1];
	if (pad > 0 && pad <= 16) out = out.slice(0, out.length - pad);
	return bytesToUtf8(out);
}

/* ---------------- 域名发现 ---------------- */
var hostCache = null;
var photoCache = null;
var deviceId = null;

function uuid() {
	return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
		var r = Math.random() * 16 | 0;
		return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
	});
}

async function discoverHost() {
	if (hostCache) return hostCache;
	var resolvers = [
		'https://doh.pub/dns-query?name=newapi.mgsp.me&type=TXT',
		'https://dns.alidns.com/resolve?name=newapi.mgsp.me&type=TXT',
		'https://dns.google/resolve?name=newapi.mgsp.me&type=TXT'
	];
	for (var i = 0; i < resolvers.length; i++) {
		try {
			var res = await httpReq({ url: resolvers[i], headers: { 'Accept': 'application/dns-json' }, timeout: 8000 });
			if (res.status !== 200) continue;
			var json = JSON.parse(res.body);
			var ans = (json && json.Answer) || [];
			for (var j = 0; j < ans.length; j++) {
				var data = String(ans[j].data || '').replace(/^"|"$/g, '');
				try {
					var cfg = JSON.parse(bytesToUtf8(base64ToBytes(data)));
					var urls = (cfg && cfg.url) || [];
					for (var u = 0; u < urls.length; u++) {
						var cand = sanitizeBase(urls[u], '');
						if (cand) { hostCache = cand; return hostCache; }
					}
				} catch (e) { /* 继续试下一条 */ }
			}
		} catch (e) { /* 继续试下一个解析器 */ }
	}
	hostCache = FALLBACK_HOST;
	return hostCache;
}

async function api(path, extra) {
	var base = await discoverHost();
	try {
		return await apiOnce(base, path, extra);
	} catch (e) {
		if (base === FALLBACK_HOST) throw e;
		hostCache = FALLBACK_HOST;
		return apiOnce(FALLBACK_HOST, path, extra);
	}
}

async function apiOnce(base, path, extra) {
	if (!deviceId) deviceId = uuid();
	var rid = uuid();
	var body = {
		app_id: '1',
		device_info: 'android',
		uuid: deviceId,
		version: '2.2.1',
		request_id: rid,
		sign: md5hex(md5hex(rid + SALT) + SALT)
	};
	if (extra) for (var k in extra) body[k] = extra[k];
	var res = await httpReq({
		url: base + path,
		method: 'POST',
		headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': UA },
		body: JSON.stringify(body)
	});
	if (res.status !== 200) fail('E_HTTP', '蘑菇接口 HTTP ' + res.status + '：' + path);
	var json;
	try { json = JSON.parse(decryptResponse(res.body.trim())); }
	catch (e) { fail('E_DECRYPT', '蘑菇接口解密失败：' + path); }
	if (!json || (json.code !== 200 && json.code !== 1)) {
		fail('E_API', (json && (json.message || json.msg)) || ('蘑菇接口返回失败：' + path));
	}
	return json.data;
}

async function photoBase() {
	if (photoCache) return photoCache;
	try {
		var cfg = await api('/api/v2/init');
		var list = (cfg && cfg.photo_domain) || [];
		photoCache = sanitizeBase(list[0], FALLBACK_PHOTO);
	} catch (e) {
		photoCache = FALLBACK_PHOTO;
	}
	return photoCache;
}

function coverUrl(base, cover) {
	if (!cover) return '';
	cover = String(cover);
	if (/^https?:\/\//i.test(cover)) {
		if (isIpHost(hostOf(cover))) {
			return base + cover.replace(/^https?:\/\/[^\/?#]+/i, '');
		}
		return cover;
	}
	return base + '/' + cover.replace(/^\/+/, '');
}

// 封面是 AES-128-CBC 加密字节流（原 App DecryptAppGlideModule）：
// key = iv = md5(文件名去扩展名) 的原始字节，PKCS5 填充。
// 附 coverTransform 让宿主拉图时解密（同黄果插件做法）。
function coverTransformFor(url) {
	if (!url || String(url).indexOf('vlog') >= 0) return null;
	var seg = String(url).split('?')[0].split('/');
	var name = (seg[seg.length - 1] || '').split('.')[0];
	if (!name) return null;
	var k = md5hex(name);
	return { type: 'aes', mode: 'cbc', key: k, iv: k, keyEncoding: 'hex', ivEncoding: 'hex', padding: 'pkcs5' };
}
function attachCoverTransform(item) {
	if (!item || !item.cover) return item;
	var ct = coverTransformFor(item.cover);
	if (ct) item.coverTransform = ct;
	return item;
}

function fmtDuration(sec) {
	sec = Number(sec) || 0;
	if (!sec) return '';
	var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
	function p(n) { return (n < 10 ? '0' : '') + n; }
	return h ? (h + ':' + p(m) + ':' + p(s)) : (m + ':' + p(s));
}
function fmtCount(n) {
	n = Number(n) || 0;
	if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
	if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
	return String(n);
}
function userNames(users) {
	return (users || []).map(function (u) { return String(u.name || '').trim(); })
		.filter(Boolean).join('、');
}

function toItem(base, raw) {
	var dur = fmtDuration(raw.duration);
	var parts = [];
	if (dur) parts.push('时长 ' + dur);
	if (raw.views != null) parts.push('播放 ' + fmtCount(raw.views));
	var up = userNames(raw.users);
	if (up) parts.push('UP主 ' + up);
	return attachCoverTransform({
		id: String(raw.id),
		title: String(raw.title || '').trim(),
		cover: coverUrl(base, raw.cover),
		badge: dur,
		desc: parts.join(' · '),
		total: 1
	});
}

function dedupe(items) {
	var seen = {}, out = [];
	for (var i = 0; i < items.length; i++) {
		if (!items[i].id || seen[items[i].id]) continue;
		seen[items[i].id] = true;
		out.push(items[i]);
	}
	return out;
}

/* ---------------- 首页 ---------------- */
async function home() {
	var base = await photoBase();
	var data = await api('/api/v2/index/all');
	var categories = [];
	(data.vodTypeData || []).forEach(function (parent) {
		var section = String(parent.name || '').trim();
		(parent.child || []).forEach(function (child) {
			var name = String(child.name || '').trim();
			categories.push({ id: String(child.id), name: section ? (section + ' · ' + name) : name });
		});
	});
	var items = [];
	(data.vodLabelListData || []).forEach(function (group) {
		(group.list || []).forEach(function (v) { items.push(toItem(base, v)); });
	});
	return { categories: categories, items: dedupe(items).slice(0, 60) };
}

/* ---------------- 分类 ---------------- */
async function category(args) {
	var id = String((args && args.id) || '');
	var page = Number((args && args.page) || 1) || 1;
	var base = await photoBase();
	var extra = { limit: 20, page: page };
	if (id) extra.types = id;
	var data = await api('/api/v2/vod/list', extra);
	var list = (data && data.list) || [];
	return {
		items: list.map(function (v) { return toItem(base, v); }),
		page: page,
		hasMore: list.length >= 20
	};
}

/* ---------------- 搜索 ---------------- */
async function search(args) {
	var keyword = String((args && args.keyword) || '').trim();
	if (!keyword) return { items: [], hasMore: false };
	var page = Number((args && args.page) || 1) || 1;
	var base = await photoBase();
	var data = await api('/api/v2/vod/clever', { limit: 20, page: page, wd: keyword });
	var list = (data && data.list) || [];
	return {
		items: list.map(function (v) { return toItem(base, v); }),
		page: page,
		hasMore: list.length >= 20
	};
}

/* ---------------- 详情 ---------------- */
// episode.id 编码 "vodId:hls_type:line_id"，play() 直接取用
async function detail(args) {
	var id = String((args && args.id) || '').trim();
	if (!id) fail('E_ARGS', '详情缺少视频 id');
	var base = await photoBase();
	var v = await api('/api/v2/vod/info', { id: Number(id) });
	if (!v) fail('E_EMPTY', '蘑菇没有返回视频详情');
	var labelNames = (v.labels || []).map(function (l) { return String(l.name || '').trim(); })
		.filter(Boolean);
	var labels = labelNames.join(' / ');
	var up = userNames(v.users);
	// 标签 chips：站方标签 + UP主名（去掉 # 前缀）去重
	var tags = [], seenTag = {};
	labelNames.concat((v.users || []).map(function (u) {
		return String(u.name || '').trim().replace(/^#+/, '');
	})).forEach(function (t) {
		if (t && !seenTag[t]) { seenTag[t] = true; tags.push(t); }
	});
	var info = [];
	if (labels) info.push('标签：' + labels);
	if (up) info.push('UP主：' + up);
	if (v.nubmer) info.push('番号：' + v.nubmer);
	var stats = [];
	if (v.views != null) stats.push('播放 ' + fmtCount(v.views));
	if (v.favorites != null) stats.push('收藏 ' + fmtCount(v.favorites));
	if (v.comments != null) stats.push('评论 ' + fmtCount(v.comments));
	if (stats.length) info.push(stats.join(' · '));
	return attachCoverTransform({
		title: String(v.title || '').trim(),
		cover: coverUrl(base, v.cover),
		desc: info.join('\n'),
		category: labels,
		tags: tags,
		author: up,
		remark: stats.join(' · '),
		status: '',
		total: 1,
		lines: [{
			name: '播放线路',
			episodes: [{
				id: String(v.id) + ':' + (v.hls_type || 'vodhls') + ':' + (v.line_id || 1),
				name: '正片'
			}]
		}]
	});
}

/* ---------------- 播放 ---------------- */
async function play(args) {
	var episodeId = String((args && args.episodeId) || (args && args.id) || '');
	var parts = episodeId.split(':');
	var vodId = Number(parts[0]);
	var hlsType = parts[1] || 'vodhls';
	var lineId = Number(parts[2]) || 1;
	if (!vodId) fail('E_ARGS', '播放缺少视频 id');
	// 默认线路 + 海外线路(9) + 优化线路(8)，任一失败不影响其他
	var lineIds = [lineId, 9, 8].filter(function (v, i, a) { return a.indexOf(v) === i; });
	var names = { 1: '默认线路', 8: '优化线路', 9: '海外线路' };
	var streams = [];
	for (var i = 0; i < lineIds.length; i++) {
		try {
			var data = await api('/api/v2/vod/playurl', {
				vod_id: vodId, hls_type: hlsType, line_id: lineIds[i]
			});
			var url = data && data.play_url;
			if (url) {
				streams.push({
					name: names[lineIds[i]] || ('线路' + lineIds[i]),
					url: url,
					format: /\.m3u8(\?|$)/i.test(url) ? 'hls' : 'mp4',
					headers: { 'User-Agent': UA }
				});
			}
		} catch (e) { /* 跳过失败线路 */ }
	}
	if (!streams.length) fail('E_EMPTY', '蘑菇没有返回播放地址（视频 ' + vodId + '）');
	return { streams: streams };
}

export default { home: home, category: category, search: search, detail: detail, play: play };
