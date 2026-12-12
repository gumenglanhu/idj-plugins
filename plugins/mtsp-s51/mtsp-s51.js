'use strict';
/*
 * S51 视频 — i 短剧插件 v1.0.8
 * 来源：com.mtsp.s51 APK 静态逆向（jadx + libtools.so 分析），2026-12-11 实测接口可用。
 * 接口：logic/cache 走 443 标准端口（51111 被宿主拦截），多域名轮换。
 * 签名：headers ts=<毫秒>，sign=hex(HMAC-SHA1(key, "method|path|sortedQuery|ts|appId=second[&userId=..]|"))
 * 响应：header encrypted:1，body 为 AES-256-CBC 密文（key/iv 见下，PKCS7）。
 * 账号：POST /user/anonymous 匿名初始化，token 走 X-Token 头，userId 参与签名。
 * 注意：宿主默认按 UTF-8 解码 body 会损坏二进制密文，故请求带 responseType:'base64'
 * （与订阅内 fanqie 插件同款用法），body 以 base64 文本返回后本地解码再解密。
 * 封面：图片 CDN 返回 AES-256-CBC 加密字节流，key/iv 按 appInit 图片组的 index
 * 从 native m12 的 30 组表里选（sres 当前 index=2，ures index=0 不加密）；
 * 条目附 coverTransform 让宿主拉图时解密（同黄果/蘑菇插件做法），已实测解出 JPEG。
 * 播放：playUrl 是 IP:非标准端口直链，宿主拒绝；同一路径在图片 CDN 域名 443
 * 上同样可达（m3u8/secret.key/分片均为相对路径，已实测 200），故把主机换成
 * 当前 sres 域名再返回。
 */
var LOGIC_BASES = ['https://flogic.shecross.com', 'https://flogic.shecultural.com', 'https://flogic.zohuasi.cn', 'https://flogic.daoxdc.com', 'https://flogic.shecurrently.com', 'https://flogic.shecurrent.com'];
var CACHE_BASES = ['https://fcache.shecross.com', 'https://fcache.shecultural.com', 'https://fcache.zohuasi.cn', 'https://fcache.daoxdc.com', 'https://fcache.shecurrently.com', 'https://fcache.shecurrent.com'];
var logicIdx = 0, cacheIdx = 0;
var SIGN_KEY = 'bdew23d749!#@lskdjlad';
var RESP_KEY = 'bf507b3596c2c4576cbdc6f65d9431b0';
var RESP_IV = '93c2c4576cbdc6f6';
var UA = 'com.mtsp.s51/1.0.0 Dalvik/2.1.0 (Linux; U; Android 15; 22081212C Build/AP3A.240905.015.A2)';
var DEVICE_INFO = '{"brand":"Xiaomi","model":"22081212C","type":"phone","resolutionX":"1080","resolutionY":"2400","orientation":"1","osName":"android","osVersion":"15","osLevel":"35","abi":"arm64-v8a"}';
var MOVIE_TABS = [];
var CATEGORY_NAMES = {};
var categoriesCache = null;
var COLLECTION_CACHE = {};
var HOME_RAW_CACHE = {};
var HOME_SECTIONS_CACHE = null;
var IMG_GROUPS = {
  sres: { domain: 'https://fec2.rgptrdv.cn', index: 2 },
  ures: { domain: 'https://fdc.mtz02.com', index: 0 }
};
/* native m12(index, bytes) 的 30 组 AES-256-CBC key/iv（ASCII），index 来自 appInit 图片组 */
var IMG_KEYS = {1:['bf507b3596c2c4576cbdc6f65d9431b0','93c2c4576cbdc6f6'],2:['fgbfb9b3e766d8bbf1cf3bdbcff86c57','7cbcc4e2f6a87851'],3:['b7c0b1a21130379afef2887ec791fa96','1130379afef2887e'],4:['c8f0bd2d1a711208e70cb5718f693f5f','1a711208e70cb571'],5:['fc2512dd3d19a8a3510645391c49c4a2','3d19a8a351064539'],6:['f60ac155c4985108cf87b4f250115658','c4985108cf87b4f2'],7:['b3d0e1625efd30000b3704245e90635f','5efd30000b370424'],8:['244bbfede968064076b8127f567bd00e','2968064076b8127f'],9:['6092e814f339c56f093b7d69841495bd','6339c56f093b7d69'],10:['ffc6968be0865a20e8b4510f1af9b439','e0865a20e8b4510f'],11:['c2c63f4adeb9b1c2fac9554e84bd40f5','deb9b1c2fac9554e'],12:['421301eaeed2f05ef089067359c7d8e6','eed2f05ef0890673'],13:['8416c397084dae729a5ff548bae82b83','084dae729a5ff548'],14:['84805deb6d419d134d123b8d5939c548','6d419d134d123b8d'],15:['6aa736abc8e93779b06dc6d5a467f2ba','c8e93779b06dc6d5'],16:['7c33672ba8a0532a6823add3220dbebd','a8a0532a6823add3'],17:['9e8503460b0a7fe49c3d9c9d8df69528','0b0a7fe49c3d9c9d'],18:['1552f56931fdd881ef86e0630278a71a','31fdd881ef86e063'],19:['c83a35825bfb2ce0c9fff07c83397349','5bfb2ce0c9fff07c'],20:['b57a68284c55b71c8fe28bc131bf4e72','4c55b71c8fe28bc1'],21:['336f0e32e516f7b6e9daed952e904429','e516f7b6e9daed95'],22:['1380f570a216b71087c464b3b96e8a4a','a216b71087c464b3'],23:['f703d93edfc8a0fe30e4da6c2532b8a9','dfc8a0fe30e4da6c'],24:['0fdd25818592108f6267d16f4828234e','8592108f6267d16f'],25:['aaa50b88f1bc3e9c159475d3a1bcd1f5','f1bc3e9c159475d3'],26:['4ed73a1185aceff6f28492544af471fe','85aceff6f2849254'],27:['53117114a518132328a4841c68f5fc3c','a518132328a4841c'],28:['2d733816c0f0a1e79f1ec11c353de1fa','c0f0a1e79f1ec11c'],29:['216388851c7695e790de30785d51bffd','1c7695e790de3078'],30:['25c190a0834a8eebe9fb643b1cad8f28','834a8eebe9fb643b']};

function fail(code, message) {
  if (typeof host !== 'undefined' && host && typeof host.error === 'function') throw host.error(code, message);
  throw new Error((code ? code + ': ' : '') + message);
}
function utf8Bytes(str) {
  var out = [], s = unescape(encodeURIComponent(String(str)));
  for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i) & 255);
  return out;
}
function bytesToUtf8(bytes) {
  var s = '';
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return decodeURIComponent(escape(s));
}
/* ---- SHA1 / HMAC-SHA1 ---- */
function sha1(bytes) {
  var ml = bytes.length, words = [], i;
  for (i = 0; i < ml; i++) words[i >> 2] = (words[i >> 2] || 0) | (bytes[i] << (24 - (i % 4) * 8));
  words[ml >> 2] = (words[ml >> 2] || 0) | (0x80 << (24 - (ml % 4) * 8));
  var total = (((ml + 8) >> 6) + 1) << 4;
  while (words.length < total) words.push(0);
  words[total - 1] = ml * 8;
  var h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
  var w = new Array(80);
  function rol(x, n) { return (x << n) | (x >>> (32 - n)); }
  for (var b = 0; b < total; b += 16) {
    for (i = 0; i < 16; i++) w[i] = words[b + i] | 0;
    for (i = 16; i < 80; i++) w[i] = rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    var a = h0, bb = h1, c = h2, d = h3, e = h4;
    for (i = 0; i < 80; i++) {
      var f, k;
      if (i < 20) { f = (bb & c) | (~bb & d); k = 0x5A827999; }
      else if (i < 40) { f = bb ^ c ^ d; k = 0x6ED9EBA1; }
      else if (i < 60) { f = (bb & c) | (bb & d) | (c & d); k = 0x8F1BBCDC; }
      else { f = bb ^ c ^ d; k = 0xCA62C1D6; }
      var t = (rol(a, 5) + f + e + k + w[i]) | 0;
      e = d; d = c; c = rol(bb, 30); bb = a; a = t;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + bb) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
  }
  var out = [];
  [h0, h1, h2, h3, h4].forEach(function (h) {
    out.push((h >>> 24) & 255, (h >>> 16) & 255, (h >>> 8) & 255, h & 255);
  });
  return out;
}
function hmacSha1Hex(keyStr, msgStr) {
  var key = utf8Bytes(keyStr), msg = utf8Bytes(msgStr), i;
  if (key.length > 64) key = sha1(key);
  while (key.length < 64) key.push(0);
  var ipad = [], opad = [];
  for (i = 0; i < 64; i++) { ipad.push(key[i] ^ 0x36); opad.push(key[i] ^ 0x5c); }
  var digest = sha1(opad.concat(sha1(ipad.concat(msg))));
  return digest.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
}
/* ---- AES-256-CBC decrypt (tables generated) ---- */
var AES = (function () {
  var sbox = [], invSbox = [], i, x;
  function gfMul(a, b) { var r = 0; while (b) { if (b & 1) r ^= a; a = (a << 1) ^ ((a & 0x80) ? 0x11b : 0); b >>= 1; } return r & 255; }
  function gfInv(a) { if (!a) return 0; for (var i2 = 1; i2 < 256; i2++) if (gfMul(a, i2) === 1) return i2; return 0; }
  for (i = 0; i < 256; i++) {
    x = gfInv(i);
    var s = x ^ ((x << 1) | (x >> 7)) ^ ((x << 2) | (x >> 6)) ^ ((x << 3) | (x >> 5)) ^ ((x << 4) | (x >> 4)) ^ 0x63;
    sbox[i] = s & 255; invSbox[s & 255] = i;
  }
  var rcon = [1,2,4,8,16,32,64,128,27,54,108,216,171,77];
  function expandKey(key) { // 32 bytes -> 60 words (arrays of 4)
    var w = [], i2, t;
    for (i2 = 0; i2 < 8; i2++) w.push(key.slice(i2 * 4, i2 * 4 + 4));
    for (i2 = 8; i2 < 60; i2++) {
      t = w[i2 - 1].slice();
      if (i2 % 8 === 0) { t = [sbox[t[1]] ^ rcon[i2 / 8 - 1], sbox[t[2]], sbox[t[3]], sbox[t[0]]]; }
      else if (i2 % 8 === 4) { t = t.map(function (v) { return sbox[v]; }); }
      w.push([w[i2 - 8][0] ^ t[0], w[i2 - 8][1] ^ t[1], w[i2 - 8][2] ^ t[2], w[i2 - 8][3] ^ t[3]]);
    }
    return w;
  }
  function decryptBlock(block, w) {
    var s = block.slice(), round, i2;
    function addRK(r) { for (var j = 0; j < 4; j++) for (var k2 = 0; k2 < 4; k2++) s[j * 4 + k2] ^= w[r * 4 + j][k2]; }
    function invShiftRows() {
      var t = s.slice();
      for (var r2 = 0; r2 < 4; r2++) for (var c = 0; c < 4; c++) s[c * 4 + r2] = t[((c - r2 + 4) % 4) * 4 + r2];
    }
    function invSub() { for (var j = 0; j < 16; j++) s[j] = invSbox[s[j]]; }
    function invMix() {
      for (var c = 0; c < 4; c++) {
        var a0 = s[c * 4], a1 = s[c * 4 + 1], a2 = s[c * 4 + 2], a3 = s[c * 4 + 3];
        s[c * 4]     = gfMul(a0,14) ^ gfMul(a1,11) ^ gfMul(a2,13) ^ gfMul(a3,9);
        s[c * 4 + 1] = gfMul(a0,9)  ^ gfMul(a1,14) ^ gfMul(a2,11) ^ gfMul(a3,13);
        s[c * 4 + 2] = gfMul(a0,13) ^ gfMul(a1,9)  ^ gfMul(a2,14) ^ gfMul(a3,11);
        s[c * 4 + 3] = gfMul(a0,11) ^ gfMul(a1,13) ^ gfMul(a2,9)  ^ gfMul(a3,14);
      }
    }
    addRK(14);
    for (round = 13; round >= 1; round--) { invShiftRows(); invSub(); addRK(round); invMix(); }
    invShiftRows(); invSub(); addRK(0);
    return s;
  }
  return {
    decryptCbc: function (data, key, iv) {
      var w = expandKey(key), out = [], prev = iv.slice();
      for (var off = 0; off + 16 <= data.length; off += 16) {
        var block = data.slice(off, off + 16);
        var dec = decryptBlock(block, w);
        for (var j = 0; j < 16; j++) out.push(dec[j] ^ prev[j]);
        prev = block;
      }
      var pad = out[out.length - 1];
      if (pad > 0 && pad <= 16) out = out.slice(0, out.length - pad);
      return out;
    }
  };
})();
/* ---- body bytes handling ---- */
function b64ToBytes(s) {
  var table = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  var clean = String(s).replace(/[^A-Za-z0-9+/=]/g, '');
  if (!clean || clean.length % 4 === 1) return null;
  var out = [], acc = 0, bits = 0;
  for (var i = 0; i < clean.length; i++) {
    var ch = clean[i];
    if (ch === '=') break;
    var v = table.indexOf(ch);
    if (v < 0) return null;
    acc = (acc << 6) | v; bits += 6;
    if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); }
  }
  return out.length ? out : null;
}
function bodyToBytes(body) {
  if (body == null) return [];
  if (typeof body === 'object') {
    if (body instanceof ArrayBuffer) return Array.from(new Uint8Array(body));
    if (ArrayBuffer.isView && ArrayBuffer.isView(body)) return Array.from(new Uint8Array(body.buffer, body.byteOffset, body.byteLength));
    if (Array.isArray(body)) return body.map(function (v) { return v & 255; });
    return null; // already-parsed JSON object
  }
  var s = String(body);
  var bytes = [];
  for (var i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i) & 255);
  return bytes;
}
function tryParseJson(text) {
  try { return JSON.parse(text); } catch (e) { return undefined; }
}
/* 把响应 body 还原成 JSON：优先 base64 解码（responseType:'base64'），
   其次 latin1 原始字节；加密响应再做 AES 解密。每条路径都以 JSON 可解析为准。 */
function decodeBody(body, encrypted) {
  var candidates = [];
  if (typeof body === 'string') {
    var b64 = b64ToBytes(body);
    if (b64) candidates.push(b64);
    candidates.push(bodyToBytes(body));
  } else {
    var raw = bodyToBytes(body);
    if (raw) candidates.push(raw);
  }
  var i, bytes, json;
  if (encrypted) {
    for (i = 0; i < candidates.length; i++) {
      bytes = candidates[i];
      if (bytes && bytes.length > 0 && bytes.length % 16 === 0) {
        json = tryParseJson(bytesToUtf8(AES.decryptCbc(bytes, utf8Bytes(RESP_KEY), utf8Bytes(RESP_IV))));
        if (json !== undefined) return json;
      }
    }
    fail('E_DECRYPT', '响应解密失败（密文长度或内容异常）');
  }
  if (typeof body === 'string') {
    json = tryParseJson(body);
    if (json !== undefined) return json;
  }
  for (i = 0; i < candidates.length; i++) {
    bytes = candidates[i];
    if (!bytes || !bytes.length) continue;
    json = tryParseJson(bytesToUtf8(bytes));
    if (json !== undefined) return json;
    if (bytes.length % 16 === 0) { // 无 encrypted 头时也试解密
      json = tryParseJson(bytesToUtf8(AES.decryptCbc(bytes, utf8Bytes(RESP_KEY), utf8Bytes(RESP_IV))));
      if (json !== undefined) return json;
    }
  }
  return undefined;
}
/* ---- API client ---- */
var session = { token: null, userId: null, initDone: false };
async function rawRequest(method, path, query, cdn, form) {
  query = query || {};
  var ts = Date.now();
  var headers = {
    'User-Agent': UA, 'appId': 'second', 'os': 'android', 'appVersion': '1.0.0',
    'package': 'com.mtsp.s51', 'channelId': 'c1', 'deviceInfo': DEVICE_INFO
  };
  if (cdn) headers['X-CDN'] = '1'; else headers['apiVer'] = 'v2';
  if (session.token) headers['X-Token'] = session.token;
  if (session.userId) headers['userId'] = String(session.userId);
  var qkeys = Object.keys(query).sort();
  var qstr = qkeys.map(function (k) { return k + '=' + query[k]; }).join('&');
  var sel = 'appId=second' + (session.userId ? '&userId=' + session.userId : '');
  var signStr = [method.toLowerCase(), path, qstr, String(ts), sel, ''].join('|');
  headers['ts'] = String(ts);
  headers['sign'] = hmacSha1Hex(SIGN_KEY, signStr);
  var suffix = path;
  if (qstr) suffix += '?' + qkeys.map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(query[k]); }).join('&');
  if (form) headers['Content-Type'] = 'application/x-www-form-urlencoded';
  var bases = cdn ? CACHE_BASES : LOGIC_BASES;
  var start = cdn ? cacheIdx : logicIdx;
  var res = null, lastErr = null;
  for (var bi = 0; bi < bases.length; bi++) {
    var idx = (start + bi) % bases.length;
    var opts = { url: bases[idx] + suffix, method: method, headers: headers, timeout: 25000, responseType: 'base64' };
    if (form) opts.body = Object.keys(form).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(form[k]); }).join('&');
    try {
      res = await host.http.request(opts);
      if (res && res.status) { if (cdn) cacheIdx = idx; else logicIdx = idx; break; }
      lastErr = new Error('empty response');
    } catch (e) { lastErr = e; res = null; }
  }
  if (!res) throw lastErr || new Error('network error');
  var rh = (res && res.headers) || {};
  var newToken = rh['X-Token'] || rh['x-token'];
  if (newToken) session.token = newToken;
  var encrypted = rh['encrypted'] === '1' || rh['Encrypted'] === '1';
  var body = res ? res.body : '';
  if (body && typeof body === 'object' && !ArrayBuffer.isView(body) && !(body instanceof ArrayBuffer) && !Array.isArray(body)) {
    return { status: res.status, json: body };
  }
  var json = decodeBody(body, encrypted);
  if (json === undefined) fail('E_JSON', '接口返回不是 JSON：' + path);
  return { status: res ? res.status : 0, json: json };
}
async function ensureInit() {
  if (session.initDone) return;
  var r = await rawRequest('POST', '/user/anonymous', {}, false, null);
  var data = r.json && r.json.data;
  if (data) {
    if (data.id) session.userId = data.id;
    if (data.token && !session.token) session.token = data.token;
  }
  try {
    var init = await rawRequest('GET', '/config/second/appInit.html', {}, false, null);
    MOVIE_TABS = (init.json && init.json.movieTabs) || [];
    MOVIE_TABS.forEach(function (t) {
      if (t && t.type === 'category' && Number(t.index) > 10000 && t.text) CATEGORY_NAMES[String(Number(t.index) - 10000)] = String(t.text);
    });
    var groups = (init.json && init.json.groups) || [];
    groups.forEach(function (g) {
      if (g && g.id && g.url && g.url[0] && g.url[0].domain) {
        IMG_GROUPS[g.id] = {
          domain: String(g.url[0].domain).replace(/\/+$/, ''),
          index: Number(g.url[0].index) || 0
        };
      }
    });
  } catch (e) {}
  session.initDone = true;
}
async function api(method, path, query, cdn, form) {
  await ensureInit();
  var r = await rawRequest(method, path, query, cdn, form);
  if (r.json && r.json.code === 40401) { // 请重新初始化
    session.initDone = false; session.token = null; session.userId = null;
    await ensureInit();
    r = await rawRequest(method, path, query, cdn, form);
  }
  return r.json;
}
function imgGroup(raw) {
  return IMG_GROUPS[raw && raw.imageGroup] || IMG_GROUPS.sres;
}
function coverUrl(raw) {
  if (!raw || !raw.imagePath) return '';
  if (/^https?:\/\//i.test(raw.imagePath)) return String(raw.imagePath);
  return imgGroup(raw).domain + '/' + String(raw.imagePath).replace(/^\/+/, '');
}
function coverTransformFor(raw) {
  if (!raw || !raw.imagePath || /^https?:\/\//i.test(raw.imagePath)) return null;
  var pair = IMG_KEYS[imgGroup(raw).index];
  if (!pair) return null;
  return { type: 'aes', mode: 'cbc', key: pair[0], iv: pair[1], keyEncoding: 'utf8', ivEncoding: 'utf8', padding: 'pkcs5' };
}
function attachCover(item, raw) {
  var ct = coverTransformFor(raw);
  if (ct && item.cover) item.coverTransform = ct;
  return item;
}
function fmtDuration(sec) {
  sec = Number(sec) || 0;
  if (sec <= 0) return '';
  var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60);
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return h > 0 ? (h + ':' + p(m) + ':' + p(s)) : (m + ':' + p(s));
}
function fmtCount(n) {
  n = Number(n) || 0;
  if (n >= 100000000) return (Math.round(n / 10000000) / 10) + '亿';
  if (n >= 10000) return (Math.round(n / 1000) / 10) + '万';
  return String(n);
}
function lockText(raw) {
  if (!raw) return '';
  if (Number(raw.gold) > 0) return Number(raw.gold) + '金币';
  if (Number(raw.lockType) > 0) return raw.lockButtonName || raw.unLockExpiredText || 'VIP';
  if (raw.unLocked === 0 || raw.unLocked === false) return raw.lockButtonName || raw.unLockExpiredText || '锁定';
  return '';
}
function statsText(raw) {
  var parts = [];
  if (Number(raw.playCount) > 0) parts.push('播放 ' + fmtCount(raw.playCount));
  if (Number(raw.likeCount) > 0) parts.push('点赞 ' + fmtCount(raw.likeCount));
  if (Number(raw.favorCount) > 0) parts.push('收藏 ' + fmtCount(raw.favorCount));
  if (Number(raw.shareCount) > 0) parts.push('分享 ' + fmtCount(raw.shareCount));
  if (Number(raw.commentCount) > 0) parts.push('评论 ' + fmtCount(raw.commentCount));
  return parts.join(' · ');
}
function collectionTagId(raw) {
  var m = String((raw && raw.url) || '').match(/[?&]tagId=(\d+)/);
  return m ? m[1] : '';
}
function isCollectionRaw(raw) {
  return !!(raw && raw.title && collectionTagId(raw) && String(raw.url).indexOf('movie/listForCache') === 0);
}
function toCollectionItem(raw, opts) {
  opts = opts || {};
  var tagId = collectionTagId(raw);
  var id = 'tag:' + tagId + ':' + encodeURIComponent(raw.title || '');
  COLLECTION_CACHE[id] = { raw: raw, section: opts.section || '' };
  var total = Number(raw.shareCount) || 0;
  var tip = String(raw.tipText || raw.createdAtText || (total ? ('专题合集-' + total + '部') : '专题合集'));
  return attachCover({
    id: id,
    title: raw.title || '',
    cover: coverUrl(raw),
    desc: [opts.section, tip].filter(Boolean).join(' · '),
    remarks: tip,
    badge: tip,
    duration: '',
    section: opts.section || '',
    category: opts.section || '专题合集',
    group: opts.section ? '首页区块' : '',
    tags: [opts.section, '专题合集'].filter(Boolean),
    total: total || 1
  }, raw);
}
function toItem(raw, opts) {
  if (isCollectionRaw(raw)) return toCollectionItem(raw, opts);
  opts = opts || {};
  var dur = fmtDuration(raw.duration);
  var lock = lockText(raw);
  var when = Number(raw.tipType) === 1 ? String(raw.tipText || raw.createdAtText || '') : '';
  var remarks = [lock || when, dur].filter(Boolean).join(' · ') || opts.section || opts.categoryName || '';
  var descParts = [];
  if (opts.section) descParts.push(opts.section);
  if (raw.summary) descParts.push(String(raw.summary));
  var stats = statsText(raw);
  if (stats) descParts.push(stats);
  if (when && !lock) descParts.push(when);
  if (lock) descParts.push(lock);
  return attachCover({
    id: String(raw.id),
    title: raw.title || raw.summary || '',
    cover: coverUrl(raw),
    desc: descParts.join(' · '),
    remarks: remarks,
    badge: remarks,
    duration: dur,
    section: opts.section || '',
    category: opts.section || opts.categoryName || '',
    group: opts.section ? '首页区块' : '',
    tags: [opts.section, opts.categoryName].filter(Boolean),
    total: 1
  }, raw);
}
function isMovieRaw(raw) {
  if (!raw || !(Number(raw.id) > 0) || !(raw.title || raw.summary)) return false;
  if (isCollectionRaw(raw)) return true;
  if (raw.url && String(raw.url).indexOf('movie/detail') !== 0) return false;
  return true;
}
function validItems(list, opts) {
  return (list || []).filter(isMovieRaw).map(function (raw) { return toItem(raw, opts); });
}
async function loadCategories() {
  if (categoriesCache) return categoriesCache;
  var all = [];
  try {
    var cat = await api('GET', '/movie/category/all.html', {}, true);
    all = ((cat && cat.data) || []).filter(function (c) { return c && c.id && c.name; });
  } catch (e) {}
  all.forEach(function (c) { CATEGORY_NAMES[String(c.id)] = String(c.name); });
  var seen = {}, ordered = [];
  MOVIE_TABS.forEach(function (t) {
    if (!t || t.type !== 'category' || !(Number(t.index) > 10000)) return;
    var id = String(Number(t.index) - 10000);
    if (seen[id]) return;
    seen[id] = 1;
    ordered.push({ id: id, name: String(t.text || CATEGORY_NAMES[id] || id), group: '站方页签' });
  });
  all.forEach(function (c) {
    var id = String(c.id);
    if (seen[id]) return;
    seen[id] = 1;
    ordered.push({ id: id, name: String(c.name), group: '分类' });
  });
  categoriesCache = ordered;
  return ordered;
}
function headerParam(url, key) {
  var m = String(url || '').match(new RegExp('[?&]' + key + '=(\\d+)'));
  return m ? m[1] : '';
}
function sectionCategoryId(header, title) {
  var url = String((header && header.url) || '');
  var tabId = headerParam(url, 'tabId');
  if (tabId && Number(tabId) > 10000) return 'section:category:' + (Number(tabId) - 10000) + ':' + encodeURIComponent(title);
  var tagId = headerParam(url, 'tagId');
  if (tagId) return 'section:tag:' + tagId + ':' + encodeURIComponent(title);
  return 'section:home:' + encodeURIComponent(title);
}
function parseHomeSections(blocks) {
  var sections = [];
  (blocks || []).forEach(function (b) {
    var title = (b && b.header && b.header.title) ? String(b.header.title).trim() : '';
    if (!title) return; // 无标题的是导航/广告块，不进页面结构
    var list = [b.items, b.data, b.movies, b.list].filter(Array.isArray)[0] || [];
    if (title === '热门标签') {
      var tags = list.map(function (raw) {
        var tagId = headerParam(raw && raw.url, 'tagId');
        var name = String((raw && (raw.text || raw.title || raw.name)) || '').trim();
        return tagId && name ? { id: 'tag:' + tagId + ':' + encodeURIComponent(name), name: name, group: '热门标签' } : null;
      }).filter(Boolean);
      if (tags.length) sections.push({ id: 'section:hot-tags', title: title, name: title, group: '首页区块', kind: 'tags', cols: b.cols, more: b.header.url || '', categories: tags, items: [] });
      return;
    }
    var rawItems = list.filter(isMovieRaw);
    if (!rawItems.length) return;
    rawItems.forEach(function (raw) { if (raw.id) HOME_RAW_CACHE[String(raw.id)] = raw; });
    var categoryId = sectionCategoryId(b.header, title);
    sections.push({
      id: categoryId,
      categoryId: categoryId,
      title: title,
      name: title,
      group: '首页区块',
      kind: rawItems.some(isCollectionRaw) ? 'collections' : 'videos',
      cols: b.cols,
      more: b.header.url || '',
      items: rawItems.map(function (raw) { return toItem(raw, { section: title }); })
    });
  });
  return sections;
}
async function loadHomeSections() {
  if (HOME_SECTIONS_CACHE) return HOME_SECTIONS_CACHE;
  var homeData = await api('GET', '/movie/home/second/android.html', {}, true);
  HOME_SECTIONS_CACHE = parseHomeSections((homeData && homeData.blocks) || []);
  return HOME_SECTIONS_CACHE;
}
function homeCategories(sections, siteCategories) {
  var out = [], seen = {};
  function push(c) { if (c && c.id && !seen[c.id]) { seen[c.id] = 1; out.push(c); } }
  (sections || []).forEach(function (sec) {
    if (sec.kind === 'tags') (sec.categories || []).forEach(push);
    else push({ id: sec.categoryId, name: sec.title, group: '首页区块' });
  });
  (siteCategories || []).forEach(push);
  return out;
}
async function home() {
  var siteCategories = [];
  try { siteCategories = await loadCategories(); } catch (e) {}
  var sections = [];
  try { sections = await loadHomeSections(); } catch (e) {}
  var items = [];
  sections.forEach(function (sec) { items = items.concat(sec.items || []); });
  if (!items.length && siteCategories.length) {
    var page1 = await category({ id: siteCategories[0].id, page: 1 });
    items = page1.items;
  }
  var seen = {}, dedup = [];
  items.forEach(function (it) { if (!seen[it.id]) { seen[it.id] = 1; dedup.push(it); } });
  return {
    categories: homeCategories(sections, siteCategories),
    sections: sections,
    items: dedup.slice(0, 60),
    hasMore: false
  };
}
function decodeName(s) {
  try { return decodeURIComponent(s || ''); } catch (e) { return s || ''; }
}
async function category(args) {
  var id = String((args && args.id) || '1');
  var page = Number((args && args.page) || 1) || 1;
  var siteCategories = [];
  try { siteCategories = await loadCategories(); } catch (e) {}
  var kind = 'category', targetId = id, categoryName = '', section = '';
  var m = id.match(/^section:(category|tag):(\d+):(.*)$/);
  if (m) {
    kind = m[1]; targetId = m[2]; section = decodeName(m[3]); categoryName = section;
  } else if ((m = id.match(/^tag:(\d+):(.*)$/))) {
    kind = 'tag'; targetId = m[1]; categoryName = decodeName(m[2]); section = '热门标签';
  } else {
    categoryName = CATEGORY_NAMES[id] || '';
    siteCategories.forEach(function (c) { if (c.id === id) categoryName = c.name; });
  }
  if (kind === 'tag') {
    try { await loadHomeSections(); } catch (e) {}
    var tagData = await api('GET', '/movie/tag/' + targetId + '/' + targetId + '/1_' + page + '.html', {}, true);
    var tagItems = ((tagData && tagData.items) || []).filter(isMovieRaw).map(function (raw) {
      var cached = HOME_RAW_CACHE[String(raw.id)];
      var merged = cached ? Object.assign({}, cached, raw) : raw;
      if (cached && (raw.shareCount == null || raw.shareCount === 0)) merged.shareCount = cached.shareCount;
      if (cached && (!raw.tipText || /专题合集-部/.test(raw.tipText))) merged.tipText = cached.tipText;
      return toItem(merged, { section: section, categoryName: categoryName });
    });
    return { items: tagItems, page: page, hasMore: !!(tagData && tagData.next) };
  }
  var data = await api('GET', '/movie/category/' + targetId + '/' + targetId + '/1_' + page + '.html', {}, true);
  var items = validItems(data && data.items, { section: section, categoryName: categoryName });
  return { items: items, page: page, hasMore: !!(data && data.next) };
}
async function search(args) {
  var keyword = String((args && args.keyword) || '').trim();
  if (!keyword) return { items: [], hasMore: false };
  var page = Number((args && args.page) || 1) || 1;
  var data = await api('GET', '/v4/movie/search/query', { k: keyword, next: page > 1 ? 'page=' + page : '' }, false);
  var d = (data && data.data) || {};
  return { items: validItems(d.items), page: page, hasMore: !!d.next };
}
async function collectionDetail(id) {
  var parts = id.split(':');
  var tagId = parts[1] || '';
  var title = '';
  try { title = decodeURIComponent(parts.slice(2).join(':')); } catch (e) {}
  var cached = COLLECTION_CACHE[id] || {};
  var raw = cached.raw || {};
  var episodes = [], seen = {};
  for (var page = 1; page <= 3; page++) {
    var data = await api('GET', '/movie/tag/' + tagId + '/' + tagId + '/1_' + page + '.html', {}, true);
    (data && data.items || []).filter(isMovieRaw).forEach(function (v) {
      if (seen[v.id]) return;
      seen[v.id] = 1;
      episodes.push({ id: String(v.id), name: v.title || v.summary || ('视频 ' + v.id), duration: Number(v.duration) || undefined });
    });
    if (!data || !data.next) break;
  }
  if (!episodes.length) fail('E_EMPTY', '合集里没有拿到视频：' + tagId);
  var total = Number(raw.shareCount) || episodes.length;
  var tip = String(raw.tipText || raw.createdAtText || ('专题合集-' + total + '部'));
  var section = cached.section || '';
  var tags = [section, '专题合集'].filter(Boolean);
  var desc = [section ? ('板块：' + section) : '', tip, '共 ' + total + ' 部，当前展示 ' + episodes.length + ' 部'].filter(Boolean).join('\n');
  return attachCover({
    id: id,
    title: title || raw.title || '专题合集',
    cover: coverUrl(raw),
    desc: desc,
    author: '', actors: [], director: '',
    category: section,
    tags: tags,
    status: tip,
    remarks: tip,
    duration: '',
    chapters: episodes,
    episodes: episodes,
    lines: [{ name: '合集', episodes: episodes }],
    related: []
  }, raw);
}
async function detail(args) {
  var id = String((args && args.id) || '').trim();
  if (!id) fail('E_ARGS', '详情缺少 id');
  if (id.indexOf('tag:') === 0) return collectionDetail(id);
  var data = await api('GET', '/v4/movie/detail', { movieId: id }, false);
  var v = (data && data.data) || {};
  if (!v.id) fail('E_EMPTY', '没有拿到详情：' + id);
  try { await loadCategories(); } catch (e) {}
  var categoryName = CATEGORY_NAMES[String(v.categoryId)] || '';
  var tags = [];
  [categoryName].concat((v.labels || []).map(function (l) { return l && l.name ? String(l.name).replace(/^#/, '') : ''; }))
    .forEach(function (t) { if (t && tags.indexOf(t) < 0) tags.push(t); });
  var lock = lockText(v);
  var dur = fmtDuration(v.duration);
  var info = [];
  if (categoryName) info.push('分类：' + categoryName);
  if (tags.length) info.push('标签：' + tags.join(' / '));
  if (dur) info.push('时长：' + dur);
  if (v.width && v.height) info.push('清晰度：' + v.width + 'x' + v.height);
  var stats = statsText(v);
  if (stats) info.push(stats);
  if (v.createdAtText) info.push('发布时间：' + v.createdAtText);
  info.push('解锁：' + (lock || '可观看'));
  var summary = String(v.summary || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .trim();
  var desc = summary ? (summary + '\n\n' + info.join('\n')) : info.join('\n');
  var episodes = [{ id: String(v.id), name: '正片', duration: Number(v.duration) || undefined }];
  return attachCover({
    id: String(v.id),
    title: v.title || v.summary || '',
    cover: coverUrl(v),
    desc: desc,
    author: '',
    actors: [],
    director: '',
    category: categoryName,
    tags: tags,
    status: lock || '可观看',
    remarks: [lock, dur].filter(Boolean).join(' · '),
    duration: dur,
    chapters: episodes,
    episodes: episodes,
    lines: [{ name: '正片', episodes: episodes }],
    related: []
  }, v);
}
/* playUrl 为 IP:非标准端口直链时宿主拒绝；换成图片 CDN 域名 443，路径不变 */
function playUrlFix(u) {
  var s = String(u);
  var m = s.match(/^https?:\/\/(\d{1,3}(?:\.\d{1,3}){3})(?::\d+)?(\/.*)?$/i);
  if (m) return IMG_GROUPS.sres.domain + (m[2] || '/');
  return s;
}
async function play(args) {
  var id = String((args && args.episodeId) || (args && args.id) || '').trim();
  if (!id) fail('E_ARGS', '播放缺少 id');
  var data = await api('GET', '/v4/movie/detail', { movieId: id }, false);
  var v = (data && data.data) || {};
  var urls = (v.playUrl || []).filter(Boolean);
  if (!urls.length) fail('E_EMPTY', '没有返回播放地址（可能需 VIP/金币解锁）');
  return {
    streams: urls.map(function (u, i) {
      return {
        name: urls.length > 1 ? ('线路' + (i + 1)) : 'S51',
        url: playUrlFix(u),
        format: /\.m3u8(\?|$)/i.test(u) ? 'hls' : 'mp4',
        headers: { 'User-Agent': UA }
      };
    })
  };
}
export default { home: home, category: category, search: search, detail: detail, play: play };
