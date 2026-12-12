// Converted from Hentai-Park (ixxx.js) for iDuanJu idj1
// QuickJS-compatible Web API polyfills + Park.__native bridge for iDuanJu idj1 plugins.
(function (G) {
  'use strict';

  // --- Base64 (binary-safe atob/btoa) ---
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  if (typeof G.btoa !== 'function') {
    G.btoa = function btoa(str) {
      const s = String(str);
      let out = '';
      for (let i = 0; i < s.length; i += 3) {
        const a = s.charCodeAt(i) & 0xff;
        const b = i + 1 < s.length ? s.charCodeAt(i + 1) & 0xff : 0;
        const c = i + 2 < s.length ? s.charCodeAt(i + 2) & 0xff : 0;
        const n = (a << 16) | (b << 8) | c;
        out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] +
          (i + 1 < s.length ? B64[(n >> 6) & 63] : '=') +
          (i + 2 < s.length ? B64[n & 63] : '=');
      }
      return out;
    };
  }
  if (typeof G.atob !== 'function') {
    G.atob = function atob(str) {
      const s = String(str).replace(/[\s=]+/g, '');
      let out = '';
      let buf = 0, bits = 0;
      for (let i = 0; i < s.length; i++) {
        const v = B64.indexOf(s[i]);
        if (v < 0) continue;
        buf = (buf << 6) | v;
        bits += 6;
        if (bits >= 8) {
          bits -= 8;
          out += String.fromCharCode((buf >> bits) & 0xff);
        }
      }
      return out;
    };
  }
  if (typeof G.setTimeout !== 'function') {
    G.setTimeout = function setTimeout(fn) {
      Promise.resolve().then(function () { if (typeof fn === 'function') fn(); });
      return 1;
    };
    G.clearTimeout = function clearTimeout() {};
  }

  // --- URLSearchParams & URL polyfill ---
  if (typeof G.URLSearchParams !== 'function') {
    class URLSearchParamsPoly {
      constructor(init) {
        this._list = [];
        if (typeof init === 'string') {
          const s = init.charAt(0) === '?' ? init.slice(1) : init;
          if (s) {
            const parts = s.split('&');
            for (let i = 0; i < parts.length; i++) {
              if (!parts[i]) continue;
              const eq = parts[i].indexOf('=');
              const k = eq >= 0 ? parts[i].slice(0, eq) : parts[i];
              const v = eq >= 0 ? parts[i].slice(eq + 1) : '';
              this._list.push([decodeURIComponent(k.replace(/\+/g, ' ')), decodeURIComponent(v.replace(/\+/g, ' '))]);
            }
          }
        } else if (init && typeof init === 'object') {
          if (Array.isArray(init)) {
            for (let i = 0; i < init.length; i++) this._list.push([String(init[i][0]), String(init[i][1])]);
          } else {
            const ks = Object.keys(init);
            for (let i = 0; i < ks.length; i++) this._list.push([ks[i], String(init[ks[i]])]);
          }
        }
      }
      get(k) { const f = this._list.find(p => p[0] === String(k)); return f ? f[1] : null; }
      getAll(k) { return this._list.filter(p => p[0] === String(k)).map(p => p[1]); }
      has(k) { return this._list.some(p => p[0] === String(k)); }
      set(k, v) {
        const key = String(k), val = String(v);
        let replaced = false;
        const next = [];
        for (let i = 0; i < this._list.length; i++) {
          if (this._list[i][0] === key) {
            if (!replaced) { next.push([key, val]); replaced = true; }
          } else next.push(this._list[i]);
        }
        if (!replaced) next.push([key, val]);
        this._list = next;
      }
      append(k, v) { this._list.push([String(k), String(v)]); }
      delete(k) { this._list = this._list.filter(p => p[0] !== String(k)); }
      entries() { return this._list[Symbol.iterator](); }
      [Symbol.iterator]() { return this._list[Symbol.iterator](); }
      forEach(cb) { this._list.forEach(p => cb(p[1], p[0], this)); }
      toString() { return this._list.map(p => encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1])).join('&'); }
    }
    G.URLSearchParams = URLSearchParamsPoly;
  }

  if (typeof G.URL !== 'function') {
    class URLPoly {
      constructor(input, base) {
        let raw = String(input == null ? '' : input).trim();
        if (base !== undefined) {
          raw = host.url.resolve(String(base), raw);
        }
        const m = /^([a-zA-Z][a-zA-Z0-9+.-]*:)\/\/(?:([^:@/?#]*)(?::([^@/?#]*))?@)?(\[[^\]]+\]|[^:/?#]+)(?::(\d+))?([^?#]*)(\?[^#]*)?(#.*)?$/.exec(raw);
        if (!m) throw new TypeError('Invalid URL: ' + raw);
        this.protocol = m[1].toLowerCase();
        this.username = m[2] || '';
        this.password = m[3] || '';
        this.hostname = (m[4] || '').toLowerCase();
        this.port = m[5] || '';
        if ((this.protocol === 'https:' && this.port === '443') || (this.protocol === 'http:' && this.port === '80')) this.port = '';
        this.pathname = m[6] || '/';
        this._search = m[7] || '';
        this.hash = m[8] || '';
        this.searchParams = new G.URLSearchParams(this._search);
      }
      get host() { return this.port ? (this.hostname + ':' + this.port) : this.hostname; }
      get origin() { return this.protocol + '//' + this.host; }
      get search() {
        const s = this.searchParams.toString();
        return s ? '?' + s : (this._search === '?' ? '' : this._search);
      }
      set search(v) {
        const s = String(v || '');
        this._search = s ? (s[0] === '?' ? s : '?' + s) : '';
        this.searchParams = new G.URLSearchParams(this._search);
      }
      get href() {
        const auth = this.username ? (this.username + (this.password ? ':' + this.password : '') + '@') : '';
        return this.protocol + '//' + auth + this.host + this.pathname + this.search + this.hash;
      }
      toString() { return this.href; }
    }
    G.URL = URLPoly;
  }

  // --- DOMParser polyfill backed by host.html.parse ---
  function normalizeSel(sel) {
    return String(sel || '')
      .replace(/:scope\s+/g, '')
      .replace(/\s+i\]/g, ']')
      .trim();
  }
  const VOID_TAGS = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  function extractElementAt(html, startIdx) {
    const openMatch = /^<\s*([a-zA-Z][a-zA-Z0-9:-]*)\b[^>]*>/.exec(html.slice(startIdx));
    if (!openMatch) return '';
    const tag = openMatch[1].toLowerCase();
    const selfClose = /\/>\s*$/.test(openMatch[0]) || VOID_TAGS.has(tag);
    if (selfClose) return openMatch[0];
    let pos = startIdx + openMatch[0].length;
    let depth = 1;
    const re = new RegExp('<(\\/)?' + tag + '\\b[^>]*>', 'gi');
    re.lastIndex = pos;
    let m;
    while ((m = re.exec(html)) !== null) {
      if (m[1]) depth--;
      else if (!/\/>\s*$/.test(m[0])) depth++;
      if (depth === 0) return html.slice(startIdx, re.lastIndex);
    }
    return html.slice(startIdx);
  }
  function findParentOuter(rootHtml, childOuter) {
    if (!rootHtml || !childOuter) return '';
    const idx = rootHtml.indexOf(childOuter);
    if (idx <= 0) return '';
    const before = rootHtml.slice(0, idx);
    const stack = [];
    const re = /<!--[\s\S]*?-->|<(\/)?([a-zA-Z][a-zA-Z0-9:-]*)\b[^>]*>/g;
    let m;
    while ((m = re.exec(before)) !== null) {
      if (m[0].startsWith('<!--')) continue;
      const closing = Boolean(m[1]);
      const t = m[2].toLowerCase();
      if (VOID_TAGS.has(t) || /\/>\s*$/.test(m[0])) continue;
      if (!closing) {
        stack.push({ tag: t, pos: m.index });
      } else {
        for (let i = stack.length - 1; i >= 0; i--) {
          if (stack[i].tag === t) { stack.length = i; break; }
        }
      }
    }
    if (!stack.length) return '';
    return extractElementAt(rootHtml, stack[stack.length - 1].pos);
  }
  function findNextSiblingOuter(rootHtml, nodeOuter) {
    if (!rootHtml || !nodeOuter) return '';
    const idx = rootHtml.indexOf(nodeOuter);
    if (idx < 0) return '';
    let pos = idx + nodeOuter.length;
    while (pos < rootHtml.length) {
      const ch = rootHtml[pos];
      if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') { pos++; continue; }
      if (rootHtml.startsWith('<!--', pos)) {
        const end = rootHtml.indexOf('-->', pos + 4);
        if (end < 0) return '';
        pos = end + 3;
        continue;
      }
      if (ch === '<') {
        if (rootHtml[pos + 1] === '/') return '';
        return extractElementAt(rootHtml, pos);
      }
      const nextTag = rootHtml.indexOf('<', pos);
      if (nextTag < 0) return '';
      pos = nextTag;
    }
    return '';
  }
  function parseSingleEl(outerHtml, rootHtml) {
    if (!outerHtml) return null;
    try {
      const parsed = host.html.parse(outerHtml);
      const list = parsed.select('*') || [];
      for (let i = 0; i < list.length; i++) {
        const o = list[i].outerHtml() || '';
        if (o && !/^<\s*(?:html|head|body)\b/i.test(o)) return wrapNode(list[i], false, rootHtml);
      }
      return list.length ? wrapNode(list[0], false, rootHtml) : null;
    } catch (e) { return null; }
  }
  function wrapNode(raw, isDoc, rootHtml) {
    if (!raw) return null;
    let cachedOuter = null;
    function outer() {
      if (cachedOuter === null) {
        try { cachedOuter = raw.outerHtml() || ''; } catch (e) { cachedOuter = ''; }
      }
      return cachedOuter;
    }
    function tag() {
      if (isDoc) return '#document';
      const m = /^<\s*([a-zA-Z0-9:-]+)/.exec(outer());
      return m ? m[1].toUpperCase() : 'DIV';
    }
    function qAll(sel) {
      const q = normalizeSel(sel);
      if (!q) return [];
      let list = [];
      try { list = raw.select(q) || []; } catch (e) { return []; }
      if (!isDoc && list.length) {
        const selfOuter = outer();
        if (selfOuter && list[0].outerHtml() === selfOuter) list = list.slice(1);
      }
      return list.map(n => wrapNode(n, false, rootHtml));
    }
    function qOne(sel) {
      const list = qAll(sel);
      return list.length ? list[0] : null;
    }
    function getAttr(k) {
      const v = raw.attr(String(k));
      return v === '' || v == null ? null : String(v);
    }
    const el = {
      nodeType: isDoc ? 9 : 1,
      get tagName() { return tag(); },
      get nodeName() { return tag(); },
      get textContent() { return raw.text() || ''; },
      get innerText() { return raw.text() || ''; },
      get innerHTML() { return raw.html() || ''; },
      get outerHTML() { return outer(); },
      get className() { return raw.attr('class') || ''; },
      get id() { return raw.attr('id') || ''; },
      get href() { return raw.attr('href') || ''; },
      get src() { return raw.attr('src') || ''; },
      get alt() { return raw.attr('alt') || ''; },
      get title() { return raw.attr('title') || ''; },
      get content() { return raw.attr('content') || ''; },
      get value() { return raw.attr('value') || ''; },
      get name() { return raw.attr('name') || ''; },
      get type() { return raw.attr('type') || ''; },
      get body() { return isDoc ? (qOne('body') || el) : null; },
      get documentElement() { return isDoc ? (qOne('html') || el) : null; },
      get parentElement() { return isDoc ? null : parseSingleEl(findParentOuter(rootHtml, outer()), rootHtml); },
      get parentNode() { return isDoc ? null : parseSingleEl(findParentOuter(rootHtml, outer()), rootHtml); },
      get nextElementSibling() { return isDoc ? null : parseSingleEl(findNextSiblingOuter(rootHtml, outer()), rootHtml); },
      get children() { return qAll('*'); },
      get childNodes() { return []; },
      get classList() {
        const parts = (raw.attr('class') || '').trim().split(/\s+/).filter(Boolean);
        return {
          contains(c) { return parts.indexOf(String(c)) >= 0; },
          toString() { return parts.join(' '); },
          [Symbol.iterator]() { return parts[Symbol.iterator](); },
        };
      },
      get dataset() {
        return new Proxy({}, {
          get(_, prop) {
            if (typeof prop !== 'string') return undefined;
            const attrName = 'data-' + prop.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
            const v = getAttr(attrName);
            return v === null ? undefined : v;
          },
        });
      },
      getAttribute: getAttr,
      hasAttribute(k) { return getAttr(k) !== null; },
      querySelector: qOne,
      querySelectorAll: qAll,
      getElementsByTagName(t) { return qAll(String(t)); },
      getElementById(id) { return qOne('#' + String(id)); },
      closest(sel) {
        let cur = el;
        let guard = 0;
        const q = normalizeSel(sel);
        while (cur && guard++ < 16) {
          try {
            const p = host.html.parse(cur.outerHTML);
            const m = p.select(q);
            if (m && m.length && m[0].outerHtml() === cur.outerHTML) return cur;
          } catch (e) {}
          cur = cur.parentElement;
        }
        return null;
      },
      cloneNode() { return wrapNode(host.html.parse(outer()), false, rootHtml); },
      remove() {},
    };
    return el;
  }

  G.DOMParser = function DOMParser() {};
  G.DOMParser.prototype.parseFromString = function (text) {
    const html = String(text == null ? '' : text);
    const parsed = host.html.parse(html);
    let rootHtml = html;
    try {
      const ser = parsed.outerHtml() || parsed.html();
      if (ser && ser.length > 0) rootHtml = ser;
    } catch (e) {}
    return wrapNode(parsed, true, rootHtml);
  };

  // --- Park.__native backed by iDuanJu host ---
  const DEFAULT_DESKTOP_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
  const ParkBridgeNative = {
    async request(opts) {
      const hdrs = Object.assign({}, opts.headers || {});
      const hasUA = Object.keys(hdrs).some(k => k.toLowerCase() === 'user-agent');
      if (!hasUA) hdrs['User-Agent'] = DEFAULT_DESKTOP_UA;
      const req = {
        url: String(opts.url),
        method: String(opts.method || 'GET').toUpperCase(),
        headers: hdrs,
        timeout: Math.min(Number(opts.timeout) || 15000, 30000),
        redirect: opts.followRedirects === false ? 'manual' : 'follow',
      };
      if (opts.bodyBase64 !== undefined) {
        req.body = String(opts.bodyBase64);
        req.bodyType = 'base64';
      } else if (opts.body !== undefined) {
        req.body = typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body);
        req.bodyType = 'text';
      }
      if (opts.responseType === 'base64') req.responseType = 'base64';
      try {
        const r = await host.http.request(req);
        return {
          status: Number(r.status) || 0,
          headers: r.headers || {},
          body: r.body == null ? '' : String(r.body),
          url: String(r.url || opts.url),
        };
      } catch (e) {
        const code = e && e.code;
        if (code === 'E_CF_REQUIRED') {
          const err = new Error(e.message || 'CLOUDFLARE');
          err.code = 'CLOUDFLARE';
          err.status = 403;
          throw err;
        }
        const err = new Error((e && e.message) || String(e));
        err.code = code === 'E_TIMEOUT' ? 'TIMEOUT' : 'NETWORK';
        throw err;
      }
    },
    async crypto(op, args) {
      args = args || {};
      if (op === 'md5Hex') {
        if (Array.isArray(args.text)) return args.text.map(t => host.crypto.md5(String(t)));
        return host.crypto.md5(String(args.text));
      }
      if (op === 'sha256Hex') return host.crypto.sha256(String(args.text));
      if (op === 'hmacSha256Hex') return host.crypto.hmac('sha256', String(args.key), String(args.text));
      if (op === 'aesEcbDecrypt') {
        return host.crypto.aes({
          op: 'decrypt', mode: 'ecb', padding: 'pkcs7',
          key: String(args.key), keyEncoding: 'utf8',
          data: String(args.base64), in: 'base64', out: 'utf8',
        });
      }
      if (op === 'aesGcmEncrypt' || op === 'aesGcmDecrypt') {
        const enc = op === 'aesGcmEncrypt';
        const hex = host.crypto.aes({
          op: enc ? 'encrypt' : 'decrypt',
          mode: 'gcm',
          key: String(args.key), keyEncoding: 'hex',
          iv: String(args.iv), ivEncoding: 'hex',
          aad: args.aad ? String(args.aad) : '', aadEncoding: 'hex',
          data: String(enc ? args.plaintext : args.ciphertext), in: 'hex', out: 'hex',
        });
        const out = [];
        for (let i = 0; i < hex.length; i += 2) out.push(parseInt(hex.slice(i, i + 2), 16));
        return out;
      }
      if (op === 'digestBytes') {
        const alg = String(args.algorithm || 'sha256').toLowerCase().replace('-', '');
        const bytes = Array.isArray(args.bytes) ? args.bytes : [];
        let hexIn = '';
        for (let i = 0; i < bytes.length; i++) hexIn += (bytes[i] & 0xff).toString(16).padStart(2, '0');
        const fn = alg === 'md5' ? host.crypto.md5 : (alg === 'sha1' ? host.crypto.sha1 : host.crypto.sha256);
        const hex = fn(hexIn, { in: 'hex', out: 'hex' });
        const out = [];
        for (let i = 0; i < hex.length; i += 2) out.push(parseInt(hex.slice(i, i + 2), 16));
        return out;
      }
      if (op === 'randomBytes') {
        const hex = host.crypto.randomHex(Number(args.length) || 16);
        const out = [];
        for (let i = 0; i < hex.length; i += 2) out.push(parseInt(hex.slice(i, i + 2), 16));
        return out;
      }
      if (op === 'uuid') {
        const h = host.crypto.randomHex(16);
        return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-a' + h.slice(17, 20) + '-' + h.slice(20, 32);
      }
      throw new Error('Unsupported crypto op: ' + op);
    },
    async cookies() { return {}; },
    async persist(_key, data) {
      try { host.storage.set('park.store', data); } catch (e) {}
    },
    log(sourceKey, _level, msg) {
      if (host.log && msg != null) {
        host.log('[hp:' + sourceKey + '] ' + (typeof msg === 'string' ? msg : JSON.stringify(msg)));
      }
    },
  };

  G.Park = G.Park || {};
  G.Park.__native = ParkBridgeNative;
})(globalThis);

/*
 * HentaiPark source runtime.
 *
 * Shared by the app (loaded into a headless WebView) and the Node test runner.
 * The host injects `Park.__native` before any source script is evaluated:
 *
 *   request(opts)            -> Promise<{status, headers, body, url}>
 *   crypto(op, args)         -> Promise<any>
 *   cookies(op, args)        -> Promise<any>
 *   persist(sourceKey, data, flush) -> Promise<void> (flush waits for durable storage)
 *   log(sourceKey, level, message)
 *
 * Source scripts call `Park.register(definition)`; see docs/SOURCE_API.md.
 */
(function (global) {
  'use strict';

  const API_VERSION = 2;

  class ParkError extends Error {
    constructor(code, message, extra) {
      super(message || code);
      this.name = 'ParkError';
      this.code = code;
      if (extra) Object.assign(this, extra);
    }
  }

  const ErrorCode = Object.freeze({
    NOT_FOUND: 'NOT_FOUND',
    LOGIN_REQUIRED: 'LOGIN_REQUIRED',
    BLOCKED: 'BLOCKED',
    CLOUDFLARE: 'CLOUDFLARE',
    CONFIRM_REQUIRED: 'CONFIRM_REQUIRED',
    NETWORK: 'NETWORK',
    HTTP: 'HTTP',
    UNSUPPORTED: 'UNSUPPORTED',
    PARSE: 'PARSE',
    CONFIG: 'CONFIG',
  });

  function isPublicChatHost(host) {
    return /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/.test(host) &&
      !host.split('.').some(label => !label || label.startsWith('-') || label.endsWith('-')) &&
      !/(?:^|\.)(?:localhost|local)$/.test(host);
  }

  function parseChatEndpoint(value) {
    if (typeof value !== 'string' || !value || /[\x00-\x20\x7f\\/?#@]/.test(value)) return null;
    const wildcard = value.startsWith('*.');
    const authority = wildcard ? value.slice(2) : value;
    try {
      const endpoint = new URL('https://' + authority);
      if (endpoint.username || endpoint.password || endpoint.pathname !== '/' || endpoint.search || endpoint.hash ||
          !isPublicChatHost(endpoint.hostname)) return null;
      const port = Number(endpoint.port || 443);
      if (port !== 443 && (port < 1024 || port > 65535)) return null;
      return {host: endpoint.hostname, port, wildcard};
    } catch (_) {
      return null;
    }
  }

  function parseChatUrl(value, domains) {
    if (value == null || !String(value).trim() || /[\x00-\x20\x7f\\]/.test(String(value))) return null;
    try {
      const target = new URL(String(value));
      if (target.protocol !== 'https:' || target.username || target.password || target.hash ||
          !isPublicChatHost(target.hostname) || !Array.isArray(domains)) return null;
      const port = Number(target.port || 443);
      const allowed = domains.some(value => {
        const endpoint = parseChatEndpoint(value);
        if (!endpoint || endpoint.port !== port) return false;
        if (!endpoint.wildcard) return target.hostname === endpoint.host;
        const suffix = '.' + endpoint.host;
        if (!target.hostname.endsWith(suffix)) return false;
        const label = target.hostname.slice(0, -suffix.length);
        return label.length > 0 && !label.includes('.');
      });
      return allowed ? target : null;
    } catch (_) {
      return null;
    }
  }

  function createChatHttp(source, invocation) {
    return {async request(opts) {
      const target = parseChatUrl(opts?.url, source.chat?.domains || []);
      if (!target) throw new ParkError(ErrorCode.CONFIG, '访问受限');
      const o = {...opts, url: target.href, invocation, source: source.key};
      if (o.json !== undefined) {
        o.body = JSON.stringify(o.json);
        o.headers = {...o.headers, 'Content-Type': 'application/json'};
        delete o.json;
      }
      let result;
      try { result = await native().chatRequest(o); } catch (_) {
        throw new ParkError(ErrorCode.NETWORK, '弹幕连接失败');
      }
      if (!result || result.status < 200 || result.status >= 300) throw new ParkError(ErrorCode.NETWORK, '弹幕连接失败');
      return {status: result.status, body: result.body, json() {
        try { return JSON.parse(result.body); } catch (_) { throw new ParkError(ErrorCode.PARSE, '直播数据无效'); }
      }};
    }};
  }

  function native() {
    if (!Park.__native) throw new ParkError(ErrorCode.CONFIG, 'Park host is not attached');
    return Park.__native;
  }

  function rethrowNative(err) {
    if (err instanceof ParkError) throw err;
    if (err && typeof err === 'object' && err.code) {
      throw new ParkError(err.code, err.message, err);
    }
    throw new ParkError(ErrorCode.NETWORK, String((err && err.message) || err));
  }

  // Only structured, non-secret transport facts are allowed in automatic logs.
  function networkDiagnostics(err) {
    const d = err && err.diagnostics;
    if (!d || typeof d !== 'object') return {};
    const safe = {};
    if (typeof d.host === 'string' && d.host.length <= 253 && /^[a-z0-9.-]+$/i.test(d.host)) safe.host = d.host;
    if (['native', 'browser'].includes(d.transport)) safe.transport = d.transport;
    if (['TLS_CERTIFICATE', 'TLS_HANDSHAKE', 'TLS_HANDSHAKE_TERMINATED', 'DNS', 'CONNECTION', 'CONNECT_TIMEOUT',
      'RECEIVE_TIMEOUT', 'SEND_TIMEOUT', 'RESPONSE_STREAM', 'NETWORK'].includes(d.reason)) safe.reason = d.reason;
    return safe;
  }

  // ── HTTP ────────────────────────────────────────────────

  function encodeForm(form) {
    return Object.keys(form)
      .filter((k) => form[k] !== undefined && form[k] !== null)
      .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(String(form[k])))
      .join('&');
  }

  function withQuery(url, params) {
    if (!params) return url;
    const query = encodeForm(params);
    if (!query) return url;
    const hash = url.indexOf('#');
    const base = hash < 0 ? url : url.slice(0, hash);
    const fragment = hash < 0 ? '' : url.slice(hash);
    return base + (base.includes('?') ? '&' : '?') + query + fragment;
  }

  // 所有只读页面和资源共用目的域判断；作品路径、分页身份仍由源判断。
  const url = {
    parse(value, base, domains) {
      if (value == null || !String(value).trim() || /[\x00-\x20\x7f\\]/.test(String(value))) return null;
      try {
        const u = new URL(String(value), base);
        if (u.protocol !== 'https:' || u.port || u.username || u.password ||
            !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/.test(u.hostname) ||
            u.hostname.split('.').some(label => !label || label.startsWith('-') || label.endsWith('-')) ||
            /(?:^|\.)(?:localhost|local)$/.test(u.hostname) ||
            domains != null && (!Array.isArray(domains) || !domains.some(domain => {
              const d = String(domain).toLowerCase();
              return d && (u.hostname === d || u.hostname.endsWith('.' + d));
            }))) return null;
        u.hash = '';
        return u;
      } catch (_) { return null; }
    },
    site(source, value, base = source.BASE || source.homepage) {
      return url.parse(value, base, source.domains);
    },
    response(source, response, requested) {
      const target = url.site(source, response.url || requested, requested);
      if (!target) throw new ParkError(ErrorCode.BLOCKED, '访问受限');
      return target;
    },
  };

  function createHttp(source, invocation) {
    const defaults = source.network || {};

    function canBrowserFallback(request) {
      const method = String(request.method || 'GET').toUpperCase();
      const target = url.site(source, request.url);
      const origin = request.origin || target?.origin;
      const read = ((method === 'GET' || method === 'HEAD') && request.body === undefined) ||
        (method === 'POST' && request.readOnly === true && typeof request.body === 'string' && request.body.length <= 2097152);
      return request.mode === 'auto' && request.followRedirects !== false && request.connectAddress === undefined && read &&
        request.bodyBase64 === undefined &&
        !!target && !!origin && target.origin === origin;
    }

    function shouldBrowserFallback(response) {
      const status = Number(response?.status);
      // 403/429 can be request-layer challenges or rate limits that a real
      // browser session may clear. Ordinary 5xx responses are origin-side
      // failures; opening a browser cannot repair them and only adds latency.
      return status === 403 || status === 429;
    }

    function shouldRetryInBrowser(error, request) {
      if (!canBrowserFallback(request) || !error) return false;
      if (error.code === ErrorCode.CLOUDFLARE) return true;
      if (error.code !== ErrorCode.NETWORK) return false;
      // The native transport already classifies failures. Browser fallback is
      // useful for a transient connection failure, but it cannot repair DNS,
      // TLS, timeout, or response-stream failures and would multiply latency.
      const reason = error.diagnostics?.reason;
      return reason === 'CONNECTION';
    }

    async function request(opts) {
      const o = Object.assign({ method: 'GET', headers: {} }, opts);
      o.url = withQuery(o.url, o.params);
      delete o.params;
      o.headers = Object.assign({}, defaults.headers || {}, o.headers || {});
      if (o.multipart !== undefined) {
        if (o.json !== undefined || o.form !== undefined || o.body !== undefined || o.bodyBase64 !== undefined || o.mode === 'browser' || defaults.mode === 'browser') {
          throw new ParkError(ErrorCode.CONFIG, '二进制请求参数无效');
        }
        const input = o.multipart;
        const file = input && input.file;
        const validToken = value => typeof value === 'string' && /^[A-Za-z0-9_.-]{1,100}$/.test(value);
        if (!file || !validToken(file.name) || !validToken(file.filename) || !/^image\/(png|jpeg|webp|gif)$/.test(file.mimeType) ||
          typeof file.base64 !== 'string' || file.base64.length > 2796204 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(file.base64) || !file.base64) {
          throw new ParkError(ErrorCode.CONFIG, '二进制请求参数无效');
        }
        const boundary = 'Park' + await crypto.uuid();
        const utf8 = text => unescape(encodeURIComponent(text));
        let body = '';
        for (const [name, value] of Object.entries(input.fields || {})) {
          if (!validToken(name) || typeof value !== 'string' || value.length > 4096) throw new ParkError(ErrorCode.CONFIG, '二进制请求参数无效');
          body += '--' + boundary + '\r\nContent-Disposition: form-data; name="' + name + '"\r\n\r\n' + utf8(value) + '\r\n';
        }
        body += '--' + boundary + '\r\nContent-Disposition: form-data; name="' + file.name + '"; filename="' + file.filename + '"\r\nContent-Type: ' + file.mimeType + '\r\n\r\n' + atob(file.base64) + '\r\n--' + boundary + '--\r\n';
        if (body.length > 2097152) throw new ParkError(ErrorCode.CONFIG, '二进制请求过大');
        for (const key of Object.keys(o.headers)) if (key.toLowerCase() === 'content-type') delete o.headers[key];
        o.headers['Content-Type'] = 'multipart/form-data; boundary=' + boundary;
        o.bodyBase64 = btoa(body);
        delete o.multipart;
      } else if (o.json !== undefined) {
        o.body = JSON.stringify(o.json);
        if (!hasHeader(o.headers, 'content-type')) o.headers['Content-Type'] = 'application/json; charset=UTF-8';
        delete o.json;
      } else if (o.form !== undefined) {
        o.body = encodeForm(o.form);
        if (!hasHeader(o.headers, 'content-type')) o.headers['Content-Type'] = 'application/x-www-form-urlencoded';
        delete o.form;
      }
      // 统一采用原生请求优先；可判定的拦截由请求层回退到浏览器。
      // 需要浏览器验证、年龄确认或动态页面的源仍可显式声明 mode: 'browser'。
      o.mode = o.mode || defaults.mode || 'auto';
      o.origin = o.origin || ((o.mode === 'browser' || o.mode === 'auto') && url.site(source, o.url)?.origin) || defaults.origin || '';
      o.source = source.key;
      if (invocation !== undefined) o.invocation = invocation;
      let res;
      let fallbackAttempted = false;
      try {
        const nativeRequest = {...o, mode: o.mode === 'auto' ? 'native' : o.mode};
        try {
          res = await native().request(nativeRequest);
          if (shouldBrowserFallback(res) && canBrowserFallback(o)) {
            fallbackAttempted = true;
            res = await native().request({...o, mode: 'browser'});
          }
        } catch (err) {
          rethrowNative(err);
        }
      } catch (err) {
        if (fallbackAttempted) throw err;
        if (!shouldRetryInBrowser(err, o)) throw err;
        try {
          fallbackAttempted = true;
          res = await native().request({...o, mode: 'browser'});
        } catch (fallbackError) {
          rethrowNative(fallbackError);
        }
      }
      res.headers = res.headers || {};
      res.ok = res.status >= 200 && res.status < 300;
      res.json = () => {
        try {
          return JSON.parse(res.body);
        } catch (e) {
          throw new ParkError(ErrorCode.PARSE, '响应不是 JSON（HTTP {status}）：{body}', { status: res.status, params: { status: res.status, body: String(res.body).slice(0, 120) } });
        }
      };
      return res;
    }

    function ensureOk(res, allow) {
      if (res.ok || (allow && allow.includes(res.status))) return res;
      if (res.status === 404) throw new ParkError(ErrorCode.NOT_FOUND, '内容不存在或已被删除', { status: 404 });
      throw new ParkError(ErrorCode.HTTP, 'HTTP {status}', { status: res.status, body: String(res.body || '').slice(0, 300), params: { status: res.status } });
    }

    return {
      invocation,
      request,
      async get(url, opts) {
        return request(Object.assign({}, opts, { url, method: 'GET' }));
      },
      async post(url, opts) {
        return request(Object.assign({}, opts, { url, method: 'POST' }));
      },
      async text(url, opts) {
        const res = ensureOk(await request(Object.assign({ url }, opts)), opts && opts.allowStatus);
        return res.body;
      },
      async json(url, opts) {
        const res = ensureOk(await request(Object.assign({ url }, opts)), opts && opts.allowStatus);
        return res.json();
      },
      ensureOk,
    };
  }

  function hasHeader(headers, name) {
    const lower = name.toLowerCase();
    return Object.keys(headers).some((k) => k.toLowerCase() === lower);
  }

  // Resolve a source's origin only from its own publication page and validate
  // candidates before storing them. Redirects must stay on the current origin.
  function createDomainResolver(config) {
    if (!config || typeof config.initialOrigin !== 'string' || typeof config.accept !== 'function' ||
        typeof config.discover !== 'function' || typeof config.verify !== 'function') {
      throw new ParkError(ErrorCode.CONFIG, '访问受限');
    }
    let initial;
    function origin(value) {
      try {
        const u = new URL(String(value || ''));
        if (u.protocol !== 'https:' || u.username || u.password || u.port ||
            u.pathname !== '/' || u.search || u.hash || !url.parse(u.href, u.href, [u.hostname])) return '';
        return u.origin;
      } catch (_) { return ''; }
    }
    function initialOrigin() {
      if (!initial) initial = origin(config.initialOrigin);
      if (!initial) throw new ParkError(ErrorCode.CONFIG, '访问受限');
      return initial;
    }
    function allowed(value) {
      const candidate = origin(value);
      return candidate && (candidate === initialOrigin() || config.accept(candidate)) ? candidate : '';
    }
    function current(source) {
      return allowed(source.store.get('resolvedOrigin')) || initialOrigin();
    }
    async function requestAt(source, base, path, options) {
      if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
        throw new ParkError(ErrorCode.CONFIG, '访问受限');
      }
      let target = new URL(path, base);
      for (let hop = 0; hop < 5; hop++) {
        if (target.origin !== base || target.username || target.password) throw new ParkError(ErrorCode.BLOCKED, '访问受限');
        const response = await source.http.request({...options, url: target.href, followRedirects: false, mode: 'native'});
        if (new URL(response.url || target.href).origin !== base) throw new ParkError(ErrorCode.BLOCKED, '访问受限');
        if (![301, 302, 303, 307, 308].includes(response.status)) return response;
        const location = response.headers?.location || response.headers?.Location;
        if (!location || !['GET', 'HEAD'].includes(String(options.method || 'GET').toUpperCase())) {
          throw new ParkError(ErrorCode.BLOCKED, '访问受限');
        }
        target = new URL(location, target);
      }
      throw new ParkError(ErrorCode.NETWORK, '访问受限');
    }
    function recoverable(error) {
      if (error?.code === 'TIMEOUT') return true;
      if (error?.code === 'CLOUDFLARE' && error.status === 403) return true;
      if (error?.code === 'BLOCKED' && error.diagnostics?.reason === 'FIREWALL_BLOCKED') return true;
      return error?.code === 'NETWORK' &&
        ['DNS', 'CONNECTION', 'CONNECT_TIMEOUT', 'RECEIVE_TIMEOUT', 'SEND_TIMEOUT', 'NETWORK'].includes(error.diagnostics?.reason);
    }
    async function refresh(source, failed) {
      return (async () => {
        const values = await config.discover(source.http);
        if (!Array.isArray(values) || values.length > 100) throw new ParkError(ErrorCode.PARSE, '加载失败');
        for (const value of [...new Set(values)]) {
          const candidate = allowed(value);
          if (!candidate || candidate === failed) continue;
          try {
            const probe = await requestAt(source, candidate, '/', {method: 'GET', timeout: 12000});
            if (!probe.ok || !config.verify(probe.body)) continue;
            source.store.set('resolvedOrigin', candidate);
            return candidate;
          } catch (error) {
            if (error?.code === 'CANCELLED') throw error;
          }
        }
        return '';
      })();
    }
    return {
      current,
      async request(source, path, options = {}) {
        const method = String(options.method || 'GET').toUpperCase();
        const safeHeaders = new Set(['accept', 'accept-language', 'cache-control', 'pragma', 'x-requested-with']);
        const headers = {...source.network?.headers, ...options.headers};
        const publicHeaders = Object.keys(headers).every(name => safeHeaders.has(name.toLowerCase()));
        const noBody = ['body', 'bodyBase64', 'multipart', 'form', 'json'].every(key => options[key] === undefined);
        const replayable = publicHeaders && ((['GET', 'HEAD'].includes(method) && noBody) ||
          (method === 'POST' && options.bodyBase64 === undefined && options.multipart === undefined &&
           options.readOnly === true && options.allowDomainRetry === true));
        const requestOptions = {...options, method};
        delete requestOptions.allowDomainRetry;
        const base = current(source);
        let response, failure;
        try { response = await requestAt(source, base, path, requestOptions); }
        catch (error) { failure = error; }
        if (failure?.code === 'NETWORK' && failure.diagnostics?.reason === 'DNS' && !failure.status) {
          failure = new ParkError(ErrorCode.NETWORK, '网络连接失败', {diagnostics: failure.diagnostics});
        }
        if (!replayable || (failure ? !recoverable(failure) : ![403, 502, 503, 504].includes(response.status))) {
          if (failure) throw failure;
          return {response, origin: base};
        }
        let next = '';
        try { next = await refresh(source, base); }
        catch (error) { if (error?.code === 'CANCELLED') throw error; }
        if (!next) {
          if (failure) throw failure;
          return {response, origin: base};
        }
        return {response: await requestAt(source, next, path, requestOptions), origin: next};
      },
    };
  }

  // ── Crypto / cookies ────────────────────────────────────

  function call(kind, op, args) {
    return native()[kind](op, args).catch(rethrowNative);
  }

  const crypto = {
    /** md5 of utf8 text; accepts a string or an array of strings (batched). */
    md5Hex: (text) => call('crypto', 'md5Hex', { text }),
    sha256Hex: (text) => call('crypto', 'sha256Hex', { text }),
    hmacSha256Hex: (key, text) => call('crypto', 'hmacSha256Hex', { key, text }),
    /** AES-ECB decrypt base64 data with an utf8 key, PKCS7 unpadding, returns utf8 text. */
    aesEcbDecrypt: (base64, key) => call('crypto', 'aesEcbDecrypt', { base64, key }),
    aesGcmEncrypt: (plaintext, key, iv, aad = '') => call('crypto', 'aesGcmEncrypt', { plaintext, key, iv, aad }),
    aesGcmDecrypt: (ciphertext, key, iv, aad = '') => call('crypto', 'aesGcmDecrypt', { ciphertext, key, iv, aad }),
    uuid: () => call('crypto', 'uuid', {}),
    digestBytes: (algorithm, bytes) => call('crypto', 'digestBytes', { algorithm, bytes: Array.from(bytes) }),
    randomBytes: (length) => call('crypto', 'randomBytes', { length }),
  };

  function createCookies(source) {
    return {
      get: (url) => call('cookies', 'get', { url, source: source.key }),
      set: (url, cookies) => call('cookies', 'set', { url, cookies, source: source.key }),
      clear: (url) => call('cookies', 'clear', { url, source: source.key }),
    };
  }

  // ── HTML ────────────────────────────────────────────────

  const html = {
    // Extract only text, preserving block and BR boundaries without running site markup.
    paragraphs(node) {
      if (!node) return [];
      const root = node.cloneNode(true);
      for (const unwanted of root.querySelectorAll('script,style,nav,form,button,iframe,aside')) unwanted.remove();
      let value = '';
      const blocks = /^(P|DIV|SECTION|ARTICLE|BLOCKQUOTE|H[1-6]|LI|PRE)$/;
      function walk(n) {
        if (n.nodeType === 3) { value += n.textContent; return; }
        if (n.nodeName === 'BR') { value += '\n'; return; }
        const block = blocks.test(n.nodeName);
        if (block) value += '\n';
        for (const child of n.childNodes || []) walk(child);
        if (block) value += '\n';
      }
      walk(root);
      return value.replace(/\r/g, '').split(/\n+/).map(p => p.replace(/[\t \u00a0]+/g, ' ').trim()).filter(Boolean);
    },
    parse(text) {
      if (typeof DOMParser === 'undefined') throw new ParkError(ErrorCode.CONFIG, 'DOMParser unavailable');
      return new DOMParser().parseFromString(String(text || ''), 'text/html');
    },
    text(node) {
      if (!node) return '';
      return String(node.textContent || '').replace(/\s+/g, ' ').trim();
    },
    attr(node, name) {
      return node ? node.getAttribute(name) || '' : '';
    },
    unescape(text) {
      const named = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' '};
      return String(text || '').replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#[xX][0-9a-fA-F]+);/g, (_, entity) => {
        if (entity[0] !== '#') return named[entity];
        const code = entity[1].toLowerCase() === 'x'
          ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
        return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
          ? String.fromCodePoint(code) : '\ufffd';
      });
    },
    strip(text) {
      return html.unescape(String(text || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    },
  };

  // ── Utils ───────────────────────────────────────────────

  const utils = {
    toInt(value, fallback) {
      const n = parseInt(String(value === undefined || value === null ? '' : value).replace(/,/g, ''), 10);
      return Number.isFinite(n) ? n : fallback === undefined ? null : fallback;
    },
    toFloat(value, fallback) {
      const n = parseFloat(String(value === undefined || value === null ? '' : value).replace(/,/g, ''));
      return Number.isFinite(n) ? n : fallback === undefined ? null : fallback;
    },
    /** Parses "7K", "1.2M", "185.8萬" style counts. */
    parseCount(text) {
      const m = /^([\d.,]+)\s*([KkMmWw萬万億亿]?)/.exec(String(text || '').trim());
      if (!m) return null;
      const units = { k: 1e3, m: 1e6, w: 1e4, 万: 1e4, 萬: 1e4, 亿: 1e8, 億: 1e8 };
      const n = parseFloat(m[1].replace(/,/g, ''));
      return Number.isFinite(n) ? Math.round(n * (units[m[2].toLowerCase()] || 1)) : null;
    },
    formatDate(value) {
      let n = Number(value);
      if (!Number.isFinite(n) || n <= 0) return String(value || '');
      if (n < 1e11) n *= 1000;
      const d = new Date(n);
      const pad = (x) => String(x).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    },
    sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },
    /** Serialises calls so that consecutive starts are at least `interval` ms apart. */
    rateLimiter(interval) {
      let last = 0;
      let chain = Promise.resolve();
      return function wait() {
        const run = chain.then(async () => {
          const delay = last + interval - Date.now();
          if (delay > 0) await utils.sleep(delay);
          last = Date.now();
        });
        chain = run.catch(() => {});
        return run;
      };
    },
    /** Runs async `fn` over items with bounded concurrency, preserving order. */
    async mapLimit(items, limit, fn) {
      if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError('Invalid concurrency limit');
      const results = new Array(items.length);
      let next = 0;
      async function worker() {
        while (next < items.length) {
          const i = next++;
          results[i] = await fn(items[i], i);
        }
      }
      await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
      return results;
    },
    lruMap(limit) {
      if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError('Invalid cache capacity');
      const map = new Map();
      return {
        get(key) {
          if (!map.has(key)) return undefined;
          const value = map.get(key);
          map.delete(key);
          map.set(key, value);
          return value;
        },
        set(key, value) {
          map.delete(key);
          map.set(key, value);
          while (map.size > limit) map.delete(map.keys().next().value);
        },
        has: (key) => map.has(key),
        delete: (key) => map.delete(key),
      };
    },
  };

  // ── Registry ────────────────────────────────────────────

  const sources = {};

  function createStore(source, initial) {
    const data = Object.assign({}, initial || {});
    let pending = Promise.resolve();
    const snapshot = () => JSON.parse(JSON.stringify(data));
    return {
      get(key, fallback) {
        return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : fallback;
      },
      set(key, value) {
        if (value === undefined || value === null) delete data[key];
        else data[key] = value;
        const next = snapshot();
        pending = pending.then(() => native().persist(source.key, next, false)).catch(() => {});
      },
      /** Flush must succeed before externally creating an account whose credentials cannot be lost. */
      async flush() {
        const next = snapshot();
        pending = pending.catch(() => {}).then(() => native().persist(source.key, next, true));
        return pending;
      },
      all: () => Object.assign({}, data),
    };
  }

  function settingDefaults(def) {
    const out = {};
    for (const s of def.settings || []) out[s.key] = s.default;
    return out;
  }

  function rankingDefs(def) {
    return (def.rankings || []).map(board => ({
      ...board,
      section: board.section || (def.rankingOnly ? 'market' : 'site'),
      kind: board.kind || 'work',
      options: board.options || (def.feeds || []).find(feed => feed.key === board.feed)?.options || [],
    }));
  }

  function normalizeCommonFilters(value, declaration) {
    if (value === undefined || value === null) return {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new ParkError(ErrorCode.CONFIG, '通用筛选参数无效');
    }
    const allowedDimensions = ['pages', 'likes', 'duration', 'score', 'favorites'];
    const result = {};
    let sorted = false;
    for (const [key, input] of Object.entries(value)) {
      const capability = declaration && declaration[key];
      if (!allowedDimensions.includes(key) || !capability || typeof capability !== 'object' ||
          Array.isArray(capability) || !input || typeof input !== 'object' || Array.isArray(input) ||
          Object.keys(input).some(field => !['min', 'max', 'order'].includes(field))) {
        throw new ParkError(ErrorCode.CONFIG, '通用筛选参数无效');
      }
      const range = capability.range === true
        ? ['min', 'max']
        : Array.isArray(capability.range) ? capability.range : [];
      const sort = capability.sort === true
        ? ['asc', 'desc']
        : Array.isArray(capability.sort) ? capability.sort : [];
      const validRangeDeclaration = capability.range === undefined || capability.range === false || capability.range === true ||
        (Array.isArray(capability.range) && range.length > 0 &&
          range.every(field => field === 'min' || field === 'max') &&
          new Set(range).size === range.length);
      const validSortDeclaration = capability.sort === undefined || capability.sort === false || capability.sort === true ||
        (Array.isArray(capability.sort) && sort.length > 0 &&
          sort.every(order => order === 'asc' || order === 'desc') &&
          new Set(sort).size === sort.length);
      if (!validRangeDeclaration || !validSortDeclaration) {
        throw new ParkError(ErrorCode.CONFIG, '通用筛选声明无效');
      }
      const normalized = {};
      for (const field of ['min', 'max']) {
        const bound = input[field];
        if (bound === undefined || bound === null || bound === '') continue;
        const validNumber = key === 'duration'
          ? typeof bound === 'number' && Number.isFinite(bound) && bound >= 0
          : typeof bound === 'number' && Number.isSafeInteger(bound) && (key === 'score' || bound >= 0);
        if (!range.includes(field) || !validNumber) {
          throw new ParkError(ErrorCode.CONFIG, '通用筛选范围无效');
        }
        normalized[field] = bound;
      }
      const order = input.order;
      if (order !== undefined && order !== null && order !== '') {
        if (!sort.includes(order) || sorted) {
          throw new ParkError(ErrorCode.CONFIG, '通用筛选排序无效');
        }
        normalized.order = order;
        sorted = true;
      }
      if (normalized.min !== undefined && normalized.max !== undefined && normalized.min > normalized.max) {
        throw new ParkError(ErrorCode.CONFIG, '通用筛选范围无效');
      }
      if (Object.keys(normalized).length) result[key] = normalized;
    }
    return result;
  }

  /** Strips functions so that the manifest can cross the bridge as JSON. */
  function manifestOf(def) {
    const pick = (obj) => JSON.parse(JSON.stringify(obj === undefined ? null : obj));
    return {
      apiVersion: def.apiVersion || API_VERSION,
      minAppVersion: def.minAppVersion,
      key: def.key,
      name: def.name,
      version: def.version || '0.0.0',
      type: def.type || 'comic',
      category: def.category || 'other',
      reverseSearchCategory: def.reverseSearchCategory || 'general',
      color: def.color || '#7C4DFF',
      icon: def.icon || '',
      description: def.description || '',
      homepage: def.homepage || '',
      domains: Array.isArray(def.domains) ? def.domains.map(String) : [],
      language: def.language || '',
      linkPatterns: def.linkPatterns || [],
      idPattern: def.idPattern || '',
      idExample: def.idExample || '',
      imageHeaders: def.imageHeaders || {},
      imageNetwork: def.imageNetwork ? pick(def.imageNetwork) : null,
      imageDecrypt: pick(def.imageDecrypt || {}),
      network: pick(def.network || {}),
      media: pick(def.media || {}),
      chat: pick(def.chat || {}),
      postShortVideos: def.postShortVideos === true,
      subscription: pick(def.subscription ? {hint:def.subscription.hint || '',joinedTargets:typeof def.subscription.targets === 'function',joinedCreators:def.subscription.joinedCreators === true,communities:def.subscription.communities === true,communityHint:def.subscription.communityHint || '',communityExample:def.subscription.communityExample || ''} : null),
      updateSubscriptions: pick(def.updateSubscriptions ? {dimensions:def.updateSubscriptions.dimensions} : null),
      settings: pick(def.settings || []),
      account: def.account
        ? {
            type: def.account.type,
            title: def.account.title || '',
            hint: def.account.hint || '',
            fields: pick(def.account.fields || []),
            loginUrl: def.account.loginUrl || '',
            loginDomains: Array.isArray(def.account.loginDomains) ? def.account.loginDomains.map(String) : [],
            cookieUrl: def.account.cookieUrl || '',
            requiredCookies: def.account.requiredCookies || [],
            localStorageKeys: Array.isArray(def.account.localStorageKeys) ? def.account.localStorageKeys.map(String) : [],
            required: !!def.account.required,
            managedAccount: !!def.account.managedAccount,
          }
        : null,
      feeds: pick(def.feeds || []),
      rankingOnly: def.rankingOnly === true,
      metadataOnly: def.metadataOnly === true,
      reverseSearchOnly: typeof def.reverseSearch === 'function' &&
        !(def.feeds && def.feeds.length) && typeof def.search !== 'function',
      rankings: pick(rankingDefs(def)),
      // The plugin's own translations, keyed by its Chinese source text: {locale: {text: translation}}.
      i18n: pick(def.i18n || {}),
      browseLayout: def.browseLayout || '',
      defaultFeed: def.defaultFeed || '',
      anonymousDefaultFeed: def.anonymousDefaultFeed || '',
      searchFilters: pick(def.searchFilters || []),
      searchCommonFilters: pick(def.searchCommonFilters || {}),
      searchHint: def.searchHint || '',
      capabilities: {
        previewContent: def.previewContent === true,
        metadataSearch: typeof def.metadataSearch === 'function',
        metadataDetail: typeof def.metadataDetail === 'function',
        metadataMagnets: typeof def.metadataMagnets === 'function',
        comments: typeof def.comments === 'function',
        resolveContentLink: typeof def.resolveContentLink === 'function',
        searchLink: typeof def.searchLink === 'function',
        liveChat: typeof def.liveChat === 'function' && typeof def.liveChatEvent === 'function',
        reverseSearch: typeof def.reverseSearch === 'function',
        interaction: typeof def.interaction === 'function',
        related: typeof def.related === 'function',
        searchSuggestions: typeof def.searchSuggestions === 'function',
        filterOptions: typeof def.filterOptions === 'function',
        rankings: Array.isArray(def.rankings) && def.rankings.length > 0,
        subscription: !!(def.subscription && typeof def.subscription.normalize === 'function' && typeof def.subscription.posts === 'function'),
        album: !!(def.subscription && typeof def.subscription.media === 'function'),
        subscriptionUpdates: !!(def.updateSubscriptions && typeof def.updateSubscriptions.check === 'function'),
        search: typeof def.search === 'function',
        detail: typeof def.detail === 'function',
        tavernAsset: typeof def.tavernAsset === 'function',
        resolveLink: typeof def.resolveLink === 'function',
        random: typeof def.random === 'function',
        chapter: typeof def.chapter === 'function',
        textChapter: typeof def.textChapter === 'function',
        resolveImage: typeof def.resolveImage === 'function',
        videos: typeof def.videos === 'function',
        voiceDirectory: typeof def.voiceDirectory === 'function',
        voiceResource: typeof def.voiceResource === 'function',
        webVideo: typeof def.webVideo === 'function',
        onlineGame: typeof def.onlineGame === 'function',
        gameResources: typeof def.gameResources === 'function',
        resolveGameResource: typeof def.resolveGameResource === 'function',
        thumbnails: typeof def.thumbnails === 'function',
        status: !!(def.account && typeof def.account.status === 'function'),
      },
    };
  }

  // 评论只转换成文本、链接与图片数据，绝不把原站 HTML 交给界面执行。
  const comments = {
    url(value, base) {
      if (!value || /[\x00-\x20\x7f\\]/.test(String(value))) return null;
      try {
        const u = new URL(String(value), base);
        return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password &&
          u.hostname.includes('.') && !/(?:^|\.)(?:localhost|local)$/.test(u.hostname) ? u.href : null;
      } catch (_) { return null; }
    },
    text(value) {
      const text = String(value || '').slice(0, 65536), out = [];
      let start = 0;
      for (const m of text.matchAll(/https?:\/\/[^\s<>"\u3000]+/gi)) {
        if (out.length >= 498) break;
        const raw = m[0].replace(/[.,;!?，。；！？、）】》]+$/, '');
        const link = comments.url(raw);
        if (!link) continue;
        if (m.index > start) out.push({type:'text',text:text.slice(start,m.index)});
        out.push({type:'link',text:raw,url:link});
        start = m.index + raw.length;
      }
      if (start < text.length) out.push({type:'text',text:text.slice(start)});
      return out;
    },
    html(value, base) {
      const root = html.parse('<!doctype html><html><body>' + String(value || '').slice(0, 524288) + '</body></html>');
      for (const node of root.querySelectorAll('script,style,iframe,object,embed,form,svg,template')) node.remove();
      const out = [];
      let left = 65536;
      function push(part) {
        if (out.length >= 500 || left <= 0) return;
        if (part.text != null) { part.text = part.text.slice(0,left); left -= part.text.length; }
        if (part.text || part.type === 'image') out.push(part);
      }
      function walk(node, quoted = false) {
        if (out.length >= 500 || left <= 0) return;
        if (node.nodeType === 3) { for (const p of comments.text(node.textContent)) push(quoted && p.type === 'text' ? {...p,type:'quote'} : p); return; }
        const tag = String(node.nodeName).toUpperCase();
        if (tag === 'BR') { push({type:'text',text:'\n'}); return; }
        if (tag === 'IMG') {
          const link = comments.url(node.getAttribute('src') || node.getAttribute('data-src'),base);
          if (link) push({type:'image',url:link,text:node.getAttribute('alt') || ''});
          return;
        }
        if (tag === 'A') {
          const link = comments.url(node.getAttribute('href'),base);
          if (link && !node.querySelector('img')) { push({type:'link',text:node.textContent || link,url:link}); return; }
        }
        if (tag === 'BLOCKQUOTE') {
          for (const child of node.childNodes || []) walk(child,true);
          return;
        }
        const block = /^(P|DIV|LI|PRE|SECTION|ARTICLE|H[1-6])$/.test(tag);
        if (block && out.length) push({type:'text',text:'\n'});
        for (const child of node.childNodes || []) walk(child,quoted);
        if (block) push({type:'text',text:'\n'});
      }
      walk(root.body || root);
      return out;
    },
  };

  // AList 的通用只读文件协议；根目录、语言分类和界面文案仍由各源声明。
  function createVoiceArchive(config) {
    const base = String(config.base || '');
    const paths = config.feeds || {};
    const languageRoots = config.languageRoots || {};
    const subtitleRoots = config.subtitleRoots || {};
    const supported = new Set(['audio', 'video', 'subtitle', 'image', 'script']);
    function path(value) {
      const p = String(value || '');
      if (!p.startsWith('/') || p.length > 4096 || /[\x00-\x1f\x7f\\]/.test(p) ||
          (p !== '/' &&
          p.split('/').some((part, i) => i > 0 && (!part || part === '.' || part === '..')))) {
        throw new ParkError(ErrorCode.CONFIG, '媒体数据无效');
      }
      return p;
    }
    function child(parent, name) {
      if (typeof name !== 'string' || !name || name.includes('/') || name.includes('\\') ||
          name === '.' || name === '..' || /[\x00-\x1f\x7f]/.test(name)) {
        throw new ParkError(ErrorCode.PARSE, '媒体数据无效');
      }
      return path((parent === '/' ? '' : path(parent)) + '/' + name);
    }
    function inside(root, value) {
      root = path(root); value = path(value);
      if (/\.(?:mp3|flac|wav|m4a|aac|ogg|opus|mp4|m4v|mkv|webm|m3u8|lrc|vtt|srt|jpg|jpeg|png|webp|gif|avif|txt|pdf)$/i.test(root)) {
        const parent = root.slice(0, root.lastIndexOf('/')) || '/';
        if (value === parent || (parent === '/' ? value.startsWith('/') : value.startsWith(parent + '/'))) return value;
        throw new ParkError(ErrorCode.CONFIG, '媒体数据无效');
      }
      if (root !== '/' && value !== root && !value.startsWith(root + '/')) throw new ParkError(ErrorCode.CONFIG, '媒体数据无效');
      return value;
    }
    function kind(entry) {
      if (entry.is_dir === true) return 'directory';
      const ext = String(entry.name || '').split('.').pop().toLowerCase();
      if (['mp3', 'flac', 'wav', 'm4a', 'aac', 'ogg', 'opus'].includes(ext)) return 'audio';
      if (['mp4', 'm4v', 'mkv', 'webm', 'm3u8'].includes(ext)) return 'video';
      if (['lrc', 'vtt', 'srt'].includes(ext)) return 'subtitle';
      if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'].includes(ext)) return 'image';
      if (ext === 'txt') return 'script';
      return 'other';
    }
    function node(parent, entry) {
      const id = child(parent, entry.name);
      const type = kind(entry);
      const subtitleLanguage = type === 'subtitle' && Object.entries(subtitleRoots)
        .find(([root]) => id === root || id.startsWith(root + '/'))?.[1];
      return {id, name: entry.name, type, ...(subtitleLanguage ? {subtitleLanguage} : {})};
    }
    async function call(source, endpoint, body) {
      const response = await source.http.post(base + '/api/fs/' + endpoint, {json: body, readOnly: true});
      if (!response.ok) throw new ParkError(ErrorCode.HTTP, 'HTTP {status}', {status: response.status, params: {status: response.status}});
      if (response.body.length > 4 * 1024 * 1024) throw new ParkError(ErrorCode.PARSE, '媒体数据无效');
      const result = response.json();
      if (result.code === 401 || result.code === 403) throw new ParkError(ErrorCode.LOGIN_REQUIRED, '目录需要登录或密码');
      if (result.code !== 200 || !result.data || typeof result.data !== 'object') throw new ParkError(ErrorCode.PARSE, '媒体数据无效');
      return result.data;
    }
    async function list(source, directory, page) {
      directory = path(directory);
      if (!Number.isSafeInteger(page) || page < 1 || page > 10000) throw new ParkError(ErrorCode.CONFIG, '分页参数无效');
      const data = await call(source, 'list', {path: directory, password: '', page, per_page: 100, refresh: false});
      if (data.content !== null && !Array.isArray(data.content)) throw new ParkError(ErrorCode.PARSE, '媒体数据无效');
      const entries = data.content || [];
      const items = entries.map(entry => node(directory, entry));
      const total = Number(data.total);
      return {items, page, ...(Number.isFinite(total) ? {total, totalPages: Math.max(1, Math.ceil(total / 100))} : {}),
        hasNext: Number.isFinite(total) ? page * 100 < total : data.has_more === true};
    }
    async function resource(source, root, id) {
      id = inside(root, id);
      const data = await call(source, 'get', {path: id, password: ''});
      const raw = String(data.raw_url || '');
      let parsed;
      try { parsed = new URL(raw); } catch (_) {}
      if (!parsed || parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port || parsed.hash ||
          !url.parse(parsed.href, base, [parsed.hostname])) throw new ParkError(ErrorCode.PARSE, '媒体数据无效');
      return parsed.href;
    }
    function item(entry) {
      const id = entry.id;
      const languageStatus = Object.entries(languageRoots).find(([root]) => id === root || id.startsWith(root + '/'))?.[1];
      return {id, title: entry.name, subtitle: id.slice(0, id.lastIndexOf('/')) || '/', cover: '', coverAspect: 1, mediaKind: 'voice', voiceNodeType: entry.type,
        ...(languageStatus ? {voiceLanguageStatus: languageStatus} : {}),
        ...(entry.type === 'audio' ? {voiceMediaForm: 'audioOnly'} : {}),
        ...(entry.type === 'video' ? {voiceMediaForm: 'videoOnly'} : {})};
    }
    return {
      async feed(key, request) {
        if (!Object.prototype.hasOwnProperty.call(paths, key)) throw new ParkError(ErrorCode.CONFIG, '未知列表');
        const page = Math.max(1, Math.floor(Number(request.page) || 1));
        const data = await list(this, paths[key], page);
        return {...data, ...(data.hasNext ? {cursor: String(page + 1)} : {}),
          items: data.items.filter(n => n.type === 'directory' || supported.has(n.type)).map(item)};
      },
      async search(request) {
        const keyword = String(request.keyword || '').trim();
        if (!keyword) return {items: [], page: 1, hasNext: false};
        const page = Math.max(1, Math.floor(Number(request.page) || 1));
        const section = String(request.filters?.section || 'all');
        const scope = String(request.filters?.scope || 'directory');
        if ((section !== 'all' && !Object.prototype.hasOwnProperty.call(paths, section)) || !['all', 'directory', 'file'].includes(scope)) {
          throw new ParkError(ErrorCode.CONFIG, '筛选参数无效');
        }
        const parent = section === 'all' ? '/' : paths[section];
        const data = await call(this, 'search', {parent, keywords: keyword,
          scope: {all: 0, directory: 1, file: 2}[scope], page, per_page: 100, password: ''});
        if (data.content !== null && !Array.isArray(data.content)) throw new ParkError(ErrorCode.PARSE, '媒体数据无效');
        const entries = data.content || [];
        const items = entries.map(entry => node(path(entry.parent), entry)).filter(n => n.type === 'directory' || supported.has(n.type));
        const hasNext = page * 100 < Number(data.total || 0);
        return {items: items.map(item), page, total: Number(data.total || 0),
          totalPages: Math.max(1, Math.ceil(Number(data.total || 0) / 100)), hasNext, ...(hasNext ? {cursor: String(page + 1)} : {})};
      },
      async detail(id, preview) {
        id = path(id);
        const data = await call(this, 'get', {path: id, password: ''});
        const entry = {id, name: String(data.name || id.split('/').pop()), type: kind(data)};
        if (preview?.id === id && ['audio', 'video', 'directory'].includes(preview.voiceNodeType)) entry.type = preview.voiceNodeType;
        return {...item(entry), url: base + '/' + id.slice(1).split('/').map(encodeURIComponent).join('/'), voiceRoot: entry};
      },
      async voiceDirectory(id, directory, options = {}) {
        return list(this, inside(id, directory), Math.max(1, Math.floor(Number(options.page) || 1)));
      },
      async voiceResource(id, nodeId) {
        const url = await resource(this, id, nodeId);
        return {url, format: String(nodeId).split('.').pop().toLowerCase()};
      },
      async videos(id, episodeId) {
        const selected = episodeId === '_' ? id : episodeId;
        const url = await resource(this, id, selected);
        const ext = String(selected).split('.').pop().toLowerCase();
        if (!['mp3', 'flac', 'wav', 'm4a', 'aac', 'ogg', 'opus', 'mp4', 'm4v', 'mkv', 'webm', 'm3u8'].includes(ext)) {
          throw new ParkError(ErrorCode.UNSUPPORTED, '媒体格式不支持');
        }
        return [{url, format: ext === 'm3u8' ? 'hls' : ext, label: '原画', preferred: true}];
      },
    };
  }

  const Park = {
    API_VERSION,
    ErrorCode,
    ParkError,
    html,
    comments,
    crypto,
    utils,
    url,
    createDomainResolver,
    createVoiceArchive,
    __native: global.Park && global.Park.__native,
    __pending: null,

    error(code, message, extra) {
      return new ParkError(code, message, extra);
    },

    /** 源显式选择维度，框架只负责规范化协议和稳定 ID。 */
    enableUpdateSubscriptions(def, rules) {
      const dimensions = rules.dimensions.filter(d => d.key === 'posts'
        ? typeof def.subscription?.posts === 'function'
        : d.key === 'work' ? typeof def.detail === 'function'
        : typeof def.search === 'function');
      if (!dimensions.length) return def;
      const bounded = value => {
        const text = String(value || '').trim();
        if (!text || text.length > 2048 || /[\u0000-\u001f]/.test(text)) throw Park.error('CONFIG','订阅目标无效');
        return text;
      };
      const code = value => bounded(value).toUpperCase().replace(/[_\s]/g,'-');
      def.updateSubscriptions = {
        dimensions,
        query(target) {
          const dimension=target.dimension;
          if (!dimensions.some(d=>d.key===dimension) || ['posts','work'].includes(dimension)) throw Park.error('UNSUPPORTED','不支持此订阅维度');
          let keyword=bounded(target.target),filters={...(rules.searchFilters||{})};
          if(dimension==='series'){filters.category=keyword;keyword='';}
          if(dimension==='filter'){
            let data;try{data=JSON.parse(keyword);}catch{throw Park.error('CONFIG','订阅筛选无效');}
            if(!data||typeof data.keyword!=='string'||!data.filters||typeof data.filters!=='object'||Array.isArray(data.filters))throw Park.error('CONFIG','订阅筛选无效');
            keyword=data.keyword;filters={...filters,...data.filters};
          }
          return {keyword,filters};
        },
        async normalize(dimension, input) {
          if (!dimensions.some(d => d.key === dimension)) throw Park.error('UNSUPPORTED','不支持此订阅维度');
          let id = bounded(input);
          if (dimension === 'posts') return this.subscription.normalize.call(this,id);
          if (dimension === 'work') {
            for (const pattern of this.linkPatterns || []) { const m = new RegExp(pattern).exec(id); if (m) {id=m[1];break;} }
            const detail = await this.detail(id);
            if (!detail || !Array.isArray(detail.chapters) || !detail.chapters.length) throw Park.error('UNSUPPORTED','此作品没有可订阅的连载章节');
            return {id: String(detail.id || id), label: String(detail.title || id)};
          }
          if (dimension === 'code') {
            id = code(id);
            if (!/^[A-Z0-9]{2,16}-\d{2,8}$/.test(id)) throw Park.error('CONFIG','请输入完整番号，例如 ABP-123');
          }
          if(dimension==='series' && /^https:\/\//.test(id)) {
            const url=new URL(id);
            if(!(this.domains||[]).some(domain=>url.hostname===domain || url.hostname.endsWith('.'+domain)) || url.username || url.password) throw Park.error('CONFIG','请使用详情页的系列链接');
            id=url.pathname;
          }
          if (dimension === 'series' && (!rules.seriesPattern || !new RegExp(rules.seriesPattern).test(id))) throw Park.error('CONFIG','请使用详情页的系列链接');
          if (dimension === 'filter') {
            let data; try {data=JSON.parse(id);} catch (_) {throw Park.error('CONFIG','订阅筛选无效');}
            if (!data || typeof data.keyword !== 'string' || !data.filters || typeof data.filters !== 'object' || Array.isArray(data.filters)) throw Park.error('CONFIG','订阅筛选无效');
            id=JSON.stringify({keyword:data.keyword,filters:data.filters});
          }
          return {id,label:id};
        },
        async check(target, options = {}) {
          const dimension=target.dimension;
          if (!dimensions.some(d=>d.key===dimension)) throw Park.error('UNSUPPORTED','不支持此订阅维度');
          const cursor=options.cursor;
          if (dimension === 'work') {
            const detail=await this.detail(target.target);
            if (!detail || !Array.isArray(detail.chapters) || !detail.chapters.length) throw Park.error('PARSE','章节目录暂不可用');
            if(detail.chapters.some(c=>!c || c.id==null || !String(c.id).trim())) throw Park.error('PARSE','章节编号无效');
            return {items:detail.chapters.map(c=>({id:target.target+'\u001f'+String(c.id),title:String(detail.title||'')+' · '+String(c.title||c.id),workId:target.target,chapterId:String(c.id),kind:'chapter'})),hasNext:false};
          }
          if (dimension === 'posts') {
            const page=await this.subscription.posts.call(this,target.target,{cursor});
            if(!page || !Array.isArray(page.items) || page.items.some(p=>!p || p.id==null || !String(p.id).trim())) throw Park.error('PARSE','动态编号无效');
            return {...page,windowed:true,items:page.items.map(p=>({id:String(p.id),title:String(p.title||p.text||'').slice(0,512),kind:'post'}))};
          }
          const position=cursor ? JSON.parse(cursor) : {page:1};
          const pageNumber=position.page;
          if (!Number.isInteger(pageNumber) || pageNumber<1 || pageNumber>10000) throw Park.error('CONFIG','分页参数无效');
          const {keyword,filters}=this.updateSubscriptions.query.call(this,target);
          const page=await this.search({keyword,page:pageNumber,cursor:position.sourceCursor,filters});
          if (!page || !Array.isArray(page.items)) throw Park.error('PARSE','订阅列表暂不可用');
          if(page.items.some(i=>!i || i.id==null || !String(i.id).trim())) throw Park.error('PARSE','作品编号无效');
          let items=page.items;
          if (dimension==='code') items=items.filter(i=>code(i.id)===target.target || (String(i.title||'').toUpperCase().match(/[A-Z0-9]{2,16}[-_ ]\d{2,8}/g)||[]).some(c=>code(c)===target.target));
          return {windowed:true,items:items.map(i=>({id:String(i.id),title:String(i.title||''),workId:String(i.id),kind:'work'})),hasNext:page.hasNext===true,cursor:page.hasNext===true?JSON.stringify({page:pageNumber+1,sourceCursor:page.cursor}):null};
        },
      };
      return def;
    },

    /** Called by source scripts. Only the last registered definition per key is kept. */
    register(def) {
      if (!def || !def.key) throw new ParkError(ErrorCode.CONFIG, 'source definition requires a key');
      Park.__pending = def;
      sources[def.key] = { def, ready: null };
      return def;
    },

    /** Host: attach settings/store and run `init`. Returns the manifest. */
    async setup(key, state, { waitForInit = false } = {}) {
      const entry = sources[key];
      if (!entry) throw new ParkError(ErrorCode.CONFIG, '站点未加载');
      const def = entry.def;
      def.settings_ = Object.assign(settingDefaults(def), (state && state.settings) || {});
      def.store = createStore(def, state && state.data);
      def.http = createHttp(def);
      def.chatHttp = createChatHttp(def);
      def.cookies = createCookies(def);
      def.log = (...args) => {
        try {
          native().log(def.key, 'info', args.length === 1 && args[0] && typeof args[0] === 'object' ? args[0] : null);
        } catch (e) {
          /* ignore */
        }
      };
      Object.defineProperty(def, 'config', { get: () => def.settings_, configurable: true });
      const initialized = Promise.resolve().then(() => typeof def.init === 'function' ? def.init() : undefined);
      entry.ready = waitForInit ? initialized : initialized.catch(() => {});
      if (waitForInit) {
        await entry.ready;
        // Installation may commit only after init and all its private-state writes succeed.
        await def.store.flush();
      }
      return manifestOf(def);
    },

    manifest(key) {
      const entry = sources[key];
      return entry ? manifestOf(entry.def) : null;
    },

    updateSettings(key, settings) {
      const entry = sources[key];
      if (!entry) return;
      entry.def.settings_ = Object.assign(settingDefaults(entry.def), settings || {});
      if (typeof entry.def.onSettingsChanged === 'function') {
        entry.ready = Promise.resolve(entry.def.onSettingsChanged()).catch(() => {});
      }
    },

    /**
     * Host entry point. `path` is a method name, optionally namespaced ("account.login").
     * Resolves to {ok: true, value} or {ok: false, error: {code, message}} so errors survive the bridge.
     */
    async invoke(key, path, args, invocation) {
      if (invocation === null) invocation = undefined;
      const entry = sources[key];
      if (!entry) return { ok: false, error: { code: ErrorCode.CONFIG, message: '站点未加载' } };
      try {
        await entry.ready;
        // Namespaced methods ("account.login") still run with the source as `this`.
        let target = entry.def;
        for (const part of String(path).split('.')) target = target ? target[part] : undefined;
        if (path === 'subscription.media') {
          const scope = args?.[0], options = args?.[1];
          const targetScope = typeof scope?.target === 'string' && !!scope.target;
          const feedScope = typeof scope?.feed === 'string' && !!scope.feed;
          const searchScope = scope?.search && typeof scope.search === 'object' && !Array.isArray(scope.search);
          if (!scope || typeof scope !== 'object' || Array.isArray(scope) ||
              Number(targetScope) + Number(feedScope) + Number(!!searchScope) !== 1 ||
              Object.keys(scope).some(key => !(
                targetScope ? key === 'target' : searchScope ? key === 'search' : ['feed', 'options', 'common'].includes(key)
              )) ||
              (searchScope && (typeof entry.def.search !== 'function' ||
                typeof scope.search.keyword !== 'string' || scope.search.keyword.length > 512 ||
                Object.keys(scope.search).some(key => !['keyword', 'filters', 'common'].includes(key)) ||
                !scope.search.filters || typeof scope.search.filters !== 'object' || Array.isArray(scope.search.filters))) ||
              (scope.options !== undefined && (!scope.options || typeof scope.options !== 'object' || Array.isArray(scope.options))) ||
              !options || !Number.isSafeInteger(options.page) || options.page < 1 ||
              (options.cursor != null && (typeof options.cursor !== 'string' || !options.cursor))) {
            throw new ParkError(ErrorCode.CONFIG, '相册参数无效');
          }
          if (scope.feed && !(entry.def.feeds || []).some(feed => feed.key === scope.feed)) {
            throw new ParkError(ErrorCode.CONFIG, '未知列表');
          }
          if (feedScope) {
            const feed = entry.def.feeds.find(item => item.key === scope.feed);
            args = [{...scope, common: normalizeCommonFilters(scope.common, feed.commonFilters || {})}, options];
          } else if (searchScope) {
            args = [{...scope, search: {
              ...scope.search,
              common: normalizeCommonFilters(scope.search.common, entry.def.searchCommonFilters || {}),
            }}, options];
          }
        }
        if (path === 'filterOptions') {
          const request = args?.[0];
          if (!request || !['feed', 'search'].includes(request.scope) ||
              typeof request.filter !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(request.filter) ||
              (request.scope === 'feed' && (typeof request.feed !== 'string' || !request.feed)) ||
              (request.scope === 'search' && request.feed !== undefined) ||
              (request.keyword !== undefined && (typeof request.keyword !== 'string' || request.keyword.length > 512)) ||
              !request.values || typeof request.values !== 'object' || Array.isArray(request.values)) {
            throw new ParkError(ErrorCode.CONFIG, '动态筛选请求无效');
          }
          const definitions = request.scope === 'search'
            ? (entry.def.searchFilters || [])
            : (entry.def.feeds || []).find(feed => feed.key === request.feed)?.options || [];
          const optionMap = new Map(definitions.map(item => [item.key, item]));
          const visiting = new Set(), visited = new Set();
          const visit = key => {
            if (visiting.has(key)) throw new ParkError(ErrorCode.CONFIG, '筛选项依赖存在循环');
            if (visited.has(key)) return;
            visiting.add(key);
            const item = optionMap.get(key);
            const parents = item?.dependsOn || [];
            if (!Array.isArray(parents) || new Set(parents).size !== parents.length ||
                parents.some(parent => typeof parent !== 'string' || !optionMap.has(parent))) {
              throw new ParkError(ErrorCode.CONFIG, '筛选项依赖无效');
            }
            parents.forEach(visit);
            visiting.delete(key);
            visited.add(key);
          };
          definitions.forEach(item => visit(item.key));
          const option = definitions.find(value => value.key === request.filter && value.dynamic === true);
          if (!option || typeof entry.def.filterOptions !== 'function') {
            throw new ParkError(ErrorCode.CONFIG, '未知动态筛选');
          }
          const allowedParents = new Set(option.dependsOn || []);
          for (const key of Object.keys(request.values)) {
            if (!allowedParents.has(key)) throw new ParkError(ErrorCode.CONFIG, '筛选条件无效');
            const parent = definitions.find(value => value.key === key);
            const value = request.values[key];
            if (!parent || !['string', 'number', 'boolean'].includes(typeof value) ||
                (parent.values?.length && !parent.values.some(choice => choice.value === value))) {
              throw new ParkError(ErrorCode.CONFIG, '筛选条件无效');
            }
          }
          if ([...allowedParents].some(key => request.values[key] === undefined || request.values[key] === '')) {
            throw new ParkError(ErrorCode.CONFIG, '缺少上级筛选条件');
          }
          const loadFilterOptions = target;
          target = async function (input) {
            const rows = await loadFilterOptions.call(this, input);
            if (!Array.isArray(rows) || rows.length > 500) throw new ParkError(ErrorCode.PARSE, '动态筛选选项无效');
            const seen = new Set();
            return rows.map(row => {
              if (!row || typeof row !== 'object' || Array.isArray(row) ||
                  !['string', 'number'].includes(typeof row.value) ||
                  (typeof row.value === 'number' && !Number.isFinite(row.value)) ||
                  typeof row.label !== 'string' || !row.label.trim() || row.label.length > 256 ||
                  /[\x00-\x1f\x7f]/.test(row.label) || seen.has(JSON.stringify([typeof row.value, row.value])) ||
                  (row.color !== undefined && (typeof row.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(row.color)))) {
                throw new ParkError(ErrorCode.PARSE, '动态筛选选项无效');
              }
              seen.add(JSON.stringify([typeof row.value, row.value]));
              return {value: row.value, label: row.label, ...(row.color ? {color: row.color} : {})};
            });
          };
        }
        if (path === 'ranking' || path === 'rankingOptions') {
          const board = rankingDefs(entry.def).find(b => b.key === args?.[0]);
          if (!board) throw new ParkError(ErrorCode.CONFIG, '未知列表');
          const loadOptions = async function () {
            const declared = board.options || [];
            if (!declared.some(o => o.dynamic)) return declared;
            const dynamic = typeof this.rankingOptions === 'function'
              ? await this.rankingOptions(board.key)
              : board.feed && typeof this.filterOptions === 'function'
                ? await Promise.all(declared.filter(o => o.dynamic).map(async option => ({
                  key: option.key,
                  values: await this.filterOptions({scope: 'feed', feed: board.feed, filter: option.key, values: {}}),
                })))
                : null;
            return declared.map(option => {
              if (!option.dynamic) return option;
              const resolved = dynamic?.find(o => o.key === option.key);
              if (!resolved?.values?.length) throw new ParkError(ErrorCode.PARSE, '排行榜解析失败');
              return {...option, ...resolved};
            });
          };
          const ranking = target;
          target = path === 'rankingOptions' ? loadOptions : async function (_, request = {}) {
            const options = await loadOptions.call(this);
            const selected = {...request.options};
            for (const option of options) {
              const value = selected[option.key] ?? option.default;
              if (option.type === 'multi') {
                if (!Array.isArray(value) || (option.values && value.some(v => !option.values.some(choice => choice.value === v)))) {
                  throw new ParkError(ErrorCode.CONFIG, '未知列表');
                }
              } else if (option.values && !option.values.some(choice => choice.value === value)) {
                throw new ParkError(ErrorCode.CONFIG, '未知列表');
              }
              selected[option.key] = value;
            }
            const req = {...request, options: selected};
            const fromFeed = typeof ranking !== 'function' && board.feed && typeof this.feed === 'function';
            if (!fromFeed && typeof ranking !== 'function') throw new ParkError(ErrorCode.CONFIG, '未知列表');
            const page = fromFeed ? await this.feed(board.feed, req) : await ranking.call(this, board.key, req);
            return {...page, items: (page.items || []).map((item, index) => ({
              ...item,
              kind: board.kind === 'actress' || board.kind === 'seller' ? board.kind : 'work',
              ...(fromFeed ? {rank: item.rank ?? (Number(req.offset) || 0) + index + 1, workId: item.id} : {}),
            }))};
          };
        }
        if (path === 'feed') {
          const feed = (entry.def.feeds || []).find(item => item.key === args?.[0]);
          if (!feed) throw new ParkError(ErrorCode.CONFIG, '未知列表');
          const request = args?.[1] || {};
          args = [args[0], {...request, common: normalizeCommonFilters(request.common, feed.commonFilters || {})}];
        } else if (path === 'search') {
          const request = args?.[0] || {};
          args = [{...request, common: normalizeCommonFilters(request.common, entry.def.searchCommonFilters || {})}];
        }
        if (typeof target !== 'function') {
          throw new ParkError(ErrorCode.UNSUPPORTED, '{site}不支持{action}', { params: { site: entry.def.name, action: path } });
        }
        // Keep the source state shared, but bind HTTP to this invocation even
        // across awaits and nested source methods. Never use a global active ID.
        const http = invocation === undefined ? entry.def.http : createHttp(entry.def, invocation);
        const chatHttp = invocation === undefined ? entry.def.chatHttp : createChatHttp(entry.def, invocation);
        const receiver = invocation === undefined ? entry.def : new Proxy(entry.def, {
          get: (def, property, receiver) => property === 'http' ? http : property === 'chatHttp' ? chatHttp : Reflect.get(def, property, receiver),
          set: (def, property, value) => Reflect.set(def, property, value),
        });
        const value = await target.apply(receiver, args || []);
        if (path === 'metadataDetail' && value && typeof value.description === 'string') {
          const description = html.unescape(value.description);
          if (/<(?:br|p|div|section|article|ul|li|script|style)\b/i.test(description)) {
            value.description = html.paragraphs(html.parse('<html><body>' + description + '</body></html>').body).join('\n');
          }
        }
        return { ok: true, value: value === undefined ? null : JSON.parse(JSON.stringify(value)) };
      } catch (err) {
        const code = (err && err.code) || ErrorCode.PARSE;
        const message = (err && err.message) || String(err);
        // The host logs the failure with the method name and the plugin's copy.
        const diagnostics = networkDiagnostics(err);
        // Messages are templates; their values travel separately so the app can translate them.
        const params = err && err.params && typeof err.params === 'object'
          ? Object.fromEntries(Object.entries(err.params).map(([k, v]) => [k, v == null ? '' : String(v)]))
          : undefined;
        return { ok: false, error: { code, message, params, status: err && err.status, url: err && err.url, diagnostics } };
      }
    },

  };

  global.Park = Park;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* 聚合索引与已验证上游的原生媒体；不执行外站脚本。 */
Park.register({
  previewContent: true,
  i18n: {
    "zh-Hant": {"站点年龄确认未自动完成，请重试":"網站年齡確認未自動完成，請重試","演员":"演員","综合成人视频搜索，常见来源优先原生播放，其他来源使用网页播放":"綜合成人影片搜尋，常見來源優先原生播放，其他來源使用網頁播放","站点搜索表单无效":"站點搜尋表單無效","高清":"高清","标清":"標清"},
    "ja": {"站点年龄确认未自动完成，请重试":"サイトの年齢確認が自動で完了しませんでした。再試行してください。","演员":"出演者","综合成人视频搜索，常见来源优先原生播放，其他来源使用网页播放":"成人動画検索。対応する主な配信元はネイティブ再生を優先し、その他はウェブ再生","站点搜索表单无效":"サイトの検索フォームが無効です","高清":"高画質","标清":"標準画質"},
    "ko": {"站点年龄确认未自动完成，请重试":"사이트 연령 확인이 자동으로 완료되지 않았습니다. 다시 시도하세요.","演员":"출연자","综合成人视频搜索，常见来源优先原生播放，其他来源使用网页播放":"성인 동영상 검색. 지원되는 주요 출처는 네이티브 재생을 우선하고 나머지는 웹 재생","站点搜索表单无效":"사이트 검색 양식이 잘못되었습니다","高清":"고화질","标清":"표준 화질"},
    "en": {"站点年龄确认未自动完成，请重试":"Automatic age confirmation did not complete. Please try again.","演员":"Performers","综合成人视频搜索，常见来源优先原生播放，其他来源使用网页播放":"Adult video search; native playback for supported popular providers, web playback for others","站点搜索表单无效":"The site's search form is invalid","高清":"High quality","标清":"Standard quality"},
    "es": {"站点年龄确认未自动完成，请重试":"La confirmación automática de edad no se completó. Inténtalo de nuevo.","演员":"Intérpretes","综合成人视频搜索，常见来源优先原生播放，其他来源使用网页播放":"Búsqueda de vídeos para adultos; reproducción nativa de proveedores populares compatibles y web para los demás","站点搜索表单无效":"El formulario de búsqueda del sitio no es válido","高清":"Alta calidad","标清":"Calidad estándar"},
    "ru": {"站点年龄确认未自动完成，请重试":"Автоматическое подтверждение возраста не завершено. Повторите попытку.","演员":"Исполнители","综合成人视频搜索，常见来源优先原生播放，其他来源使用网页播放":"Поиск видео для взрослых: нативное воспроизведение популярных поддерживаемых источников, веб-плеер для остальных","站点搜索表单无效":"Форма поиска на сайте недействительна","高清":"Высокое качество","标清":"Стандартное качество"},
    "ar": {"站点年龄确认未自动完成，请重试":"لم يكتمل تأكيد العمر تلقائيًا. يرجى إعادة المحاولة.","演员":"المؤدون","综合成人视频搜索，常见来源优先原生播放，其他来源使用网页播放":"بحث فيديوهات للبالغين؛ تشغيل أصلي للمصادر الشائعة المدعومة وتشغيل ويب للمصادر الأخرى","站点搜索表单无效":"نموذج البحث في الموقع غير صالح","高清":"جودة عالية","标清":"جودة قياسية"},
  },
  key: 'ixxx', name: 'iXXX', version: '0.0.20', minAppVersion: '0.13.6', type: 'video', category: 'adult', color: '#F97316',
  description: '综合成人视频搜索，常见来源优先原生播放，其他来源使用网页播放',
  homepage: 'https://www.ixxx.com', domains: ['ixxx.com'], language: 'en',
  media: {mode: 'native', scope: 'session', origin: 'https://www.ixxx.com', referrerDomains: ['abxxx.com', 'xmilf.com', 'txxx.me', 'pornl.com', 'porntop.com', 'xozilla.xxx', 'pornid.xxx', 'theyarehuge.com', 'inxxx.com', 'dafreeporn.com', 'xhand.net', 'amateur8.com', 'maturetubehere.com', 'sortporn.com', 'lesbian8.com', 'ok.xxx']},
  network: {mode: 'browser', origin: 'https://www.ixxx.com', vpnHint: true, confirmation: {
    selector: '#splash-page[open], #age-verification[open], #age-verification:not(dialog)', readySelector: 'a.item-link[href]',
    requiredCookies: ['splashPageAccepted'], auto: {clickSelector: '#splash-page .eighteen-plus-button'},
    message: '站点年龄确认未自动完成，请重试',
  }}, imageHeaders: {Referer: 'https://www.ixxx.com/'},
  defaultFeed: 'ranking', feeds: [{key: 'ranking', label: '排行榜'},
    {key: 'categories', label: '分类', options: [
      {key: 'range', label: '范围', type: 'select', default: '0', dynamic: true, values: []},
      {key: 'category', label: '分类', type: 'select', default: '', dynamic: true, dependsOn: ['range'], values: []}]}], searchHint: '搜索作品名或标签',
  // __CATALOG_START__：由 tools/build_catalog_sources.mjs 生成。
  async categoryDirectory() {
    if (this._categoryDirectory && Date.now() - this._categoryDirectory.time < 120000) return this._categoryDirectory.values;
    const config = {"home":"/rating","leaf":"^/c/[a-zA-Z0-9_%+-]+/?$","index":"^/a-z/?$","pageMethod":"request","absolute":true,"listMethod":"categoryListing","ranges":true}, leaf = new RegExp(config.leaf), index = config.index ? new RegExp(config.index) : null;
    const values = new Map(), indexes = new Set(), origin = new URL(this.BASE).origin;
    const page = path => this[config.pageMethod || 'getPage']((config.absolute ? this.BASE : '') + path);
    const collect = doc => {
      for (const a of doc.querySelectorAll(config.selector || 'a[href]')) {
        let u;
        try { u = new URL(a.getAttribute('href'), this.BASE); } catch (_) { continue; }
        if (u.origin !== origin || u.username || u.password || u.search || u.hash ||
            /%2f|%5c|%2e|%00/i.test(u.pathname)) continue;
        try { if (/[\x00-\x1f\x7f\\]/.test(decodeURIComponent(u.pathname))) continue; } catch (_) { continue; }
        const label = Park.html.text(a).replace(/\s+/g, ' ').trim();
        if (leaf.test(u.pathname) && label && label.length <= 256 && !values.has(u.pathname)) values.set(u.pathname, label);
        else if (index?.test(u.pathname)) indexes.add(u.pathname);
      }
    };
    collect((await page(config.home)).doc);
    for (const path of [...indexes].slice(0, 1)) collect((await page(path)).doc);
    if (!values.size || values.size > (config.ranges ? 10000 : 499)) throw Park.error('PARSE', '分类列表解析失败');
    const rows = [...values].map(([value, label]) => ({value, label}));
    this._categoryDirectory = {time: Date.now(), values: rows};
    return rows;
  },
  async filterOptions(request) {
    const config = {"home":"/rating","leaf":"^/c/[a-zA-Z0-9_%+-]+/?$","index":"^/a-z/?$","pageMethod":"request","absolute":true,"listMethod":"categoryListing","ranges":true};
    const rows = await this.categoryDirectory();
    if (config.ranges && request.filter === 'range') {
      return Array.from({length: Math.ceil(rows.length / 200)}, (_, i) => ({
        value: String(i), label: (i * 200 + 1) + '–' + Math.min((i + 1) * 200, rows.length),
      }));
    }
    if (request.filter !== 'category') throw Park.error('CONFIG', '筛选参数无效');
    let choices = rows;
    if (config.ranges) {
      const range = String(request.values?.range ?? '0');
      if (!/^(?:0|[1-9]\d{0,2})$/.test(range) || Number(range) * 200 >= rows.length) throw Park.error('CONFIG', '筛选参数无效');
      choices = rows.slice(Number(range) * 200, (Number(range) + 1) * 200);
    }
    return [{value: '', label: '全部'}, ...choices];
  },
  async categoryFeed(request) {
    const category = String(request.options?.category || '');
    if (!category) return this.feed(this.defaultFeed, request);
    const choices = await this.filterOptions({filter: 'category', values: request.options || {}});
    if (!choices.some(option => option.value === category)) {
      throw Park.error('CONFIG', '筛选参数无效');
    }
    const config = {"home":"/rating","leaf":"^/c/[a-zA-Z0-9_%+-]+/?$","index":"^/a-z/?$","pageMethod":"request","absolute":true,"listMethod":"categoryListing","ranges":true};
    return this[config.listMethod || 'listing'](category, request);
  },
  // __CATALOG_END__
  BASE: 'https://www.ixxx.com',
  linkPatterns: ['((?:https?://)?(?:www\\.)?ixxx\\.com/out/\\?[^\\s#]+)'],
  resolveLink(id) {
    const value = /^https?:\/\//i.test(id) ? id : 'https://' + id;
    const url = this.target(value);
    if (!url) throw Park.error('NOT_FOUND', '影片编号无效');
    return url;
  },
  externalUrl(value) {
    if (typeof value !== 'string' || value.length > 4096 || /[\x00-\x20\\]/.test(value)) return null;
    try {
      const u = new URL(value);
      if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password || u.port ||
          !/^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/.test(u.hostname) ||
          /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(u.hostname)) return null;
      u.hash = '';
      for (const key of Array.from(u.searchParams.keys())) {
        if (/^(?:utm_.+|trx|ref|referrer|aff_id|affiliate_id)$/i.test(key)) u.searchParams.delete(key);
      }
      return u.href;
    } catch (_) { return null; }
  },
  target(href) {
    try {
      const u = Park.url.site(this, href);
      if (!u || u.pathname !== '/out/') return null;
      const value = u.searchParams.get('l');
      if (!value || value.length > 16384 || !/^[a-zA-Z0-9+/]*={0,2}$/.test(value)) return null;
      const raw = atob(value), match = /https?:\/\/[\x21-\x7e]+/.exec(raw);
      return match ? this.externalUrl(match[0]) : null;
    } catch (_) { return null; }
  },
  pageUrl(value, kind) {
    try {
      const u = Park.url.site(this, value);
      if (!u) throw Park.error('CONFIG', '视频列表地址无效');
      return u.href;
    } catch (_) {}
    throw Park.error('CONFIG', '视频列表地址无效');
  },
  async request(url, form) {
    const r = form ? await this.http.post(url, {form, readOnly: true, timeout: 30000}) : await this.http.get(url, {timeout: 30000});
    if (!r.ok) throw Park.error('HTTP', '成人视频请求失败');
    const finalUrl = Park.url.response(this, r, url);
    if (r.body.length > 4 * 1024 * 1024) throw Park.error('PARSE', '影片页面过大');
    const doc = Park.html.parse(r.body);
    if (doc.querySelector(this.network.confirmation.selector)) {
      const cookies = await this.cookies.get(this.BASE + '/');
      if (!cookies.splashPageAccepted || doc.querySelector('#age-verification[open], #age-verification:not(dialog)')) {
        throw Park.error('CONFIRM_REQUIRED', '站点年龄确认未自动完成，请重试', {url: r.url || url});
      }
    }
    return {doc, url: finalUrl.href};
  },
  cards(doc) {
    const items = [], seen = new Set();
    for (const a of doc.querySelectorAll('a.item-link[href]')) {
      const id = this.target(a.getAttribute('href'));
      const img = a.querySelector('img'), title = a.getAttribute('title') || img?.getAttribute('alt');
      const cover = img?.getAttribute('data-src') || img?.getAttribute('src');
      if (!id || !title || seen.has(id)) continue;
      seen.add(id);
      const card = a.closest('.card');
      const authors = [...new Set(Array.from(card?.querySelectorAll('a.pornstar-label[href]') || [])
        .map(a => Park.html.text(a).trim()).filter(name => name && name.length <= 240))];
      items.push({id, title: Park.html.unescape(title).trim(), cover: this.coverUrl(cover), coverAspect: 16/9,
        duration: Park.html.text(a.querySelector('.badge')),
        previewOnly: Array.from(card?.querySelectorAll('.badge') || []).some(b =>
          /^(?:preview|trailer|sample|预览|預覽)$/i.test(Park.html.text(b).trim())),
        uploader: Park.html.text(card?.querySelector('.item-source')), authors, url: id});
    }
    return items;
  },
  coverUrl(value) { return this.mediaLink(value, this.BASE) || ''; },
  result({doc, url}, page, kind) {
    let cursor;
    for (const a of doc.querySelectorAll('a[href]')) {
      if (Park.html.text(a) !== String(page + 1)) continue;
      try {
        const next = this.pageUrl(new URL(a.getAttribute('href'), url).href, kind);
        if (Number(new URL(next).searchParams.get('page')) === page + 1) { cursor = next; break; }
      } catch (_) {}
    }
    return {items: this.cards(doc), page, hasNext: !!cursor, cursor};
  },
  async feed(key, req) {
    if (key === 'categories') return this.categoryFeed(req);
    if (key !== 'ranking') throw Park.error('CONFIG', '未知视频列表');
    const page = Math.max(1, Math.floor(Number(req.page) || 1));
    if (page > 1 && !req.cursor) throw Park.error('CONFIG', '请按顺序加载视频列表');
    return this.result(await this.request(this.pageUrl(req.cursor || this.BASE + '/rating', 'feed')), page, 'feed');
  },
  async categoryListing(category, req) {
    const page = Math.max(1, Math.floor(Number(req.page) || 1));
    if (page > 1 && !req.cursor) throw Park.error('CONFIG', '请按顺序加载视频列表');
    const url = new URL(this.pageUrl(req.cursor || this.BASE + category, 'search'));
    const result = this.result(await this.request(url.href), page, 'search');
    return result;
  },
  async search(req) {
    const keyword = String(req.keyword || '').trim(), page = Math.max(1, Math.floor(Number(req.page) || 1));
    if (!keyword) return {items: [], page, hasNext: false};
    if (page > 1 && !req.cursor) throw Park.error('CONFIG', '请按顺序加载视频列表');
    let result;
    if (page === 1) {
      const home = await this.request(this.BASE + '/');
      const form = home.doc.querySelector('form input[name="search_query[query]"]')?.closest('form');
      let action;
      try { action = new URL(form?.getAttribute('action'), home.url); } catch (_) {}
      if (!form || !action) throw Park.error('PARSE', '站点搜索表单无效');
      result = await this.request(action.href, {'search_query[query]': keyword});
    } else {
      result = await this.request(this.pageUrl(req.cursor, 'search'));
    }
    return this.result(result, page, 'search');
  },
  async detail(id, preview) {
    const url = this.externalUrl(id);
    if (!url || url !== id) throw Park.error('NOT_FOUND', '影片编号无效');
    const item = preview && preview.id === id ? preview : {};
    const authors = Array.isArray(item.authors) ? [...new Set(item.authors.filter(name =>
      typeof name === 'string' && name.trim() && name.length <= 240).map(name => name.trim()))] : [];
    return {id, url, title: typeof item.title === 'string' && item.title ? item.title : new URL(url).hostname,
      cover: this.coverUrl(item.cover) ? item.cover : '', coverAspect: 16/9,
      duration: typeof item.duration === 'string' ? item.duration : '',
      previewOnly: item.previewOnly === true,
      uploader: typeof item.uploader === 'string' ? item.uploader : '', authors,
      tags: authors.length ? [{namespace: 'actor', label: '演员', tags: authors.map(name => ({name, keyword: name}))}] : []};
  },
  mediaLink(value, base) {
    // 上游站点的视频与图片 CDN 会更换主机，只要求是公网 HTTPS 地址，播放按会话授权。
    if (typeof value !== 'string' || value.length > 16384) return null;
    try { const u = new URL(value.trim(), base); return Park.url.parse(u.href, base, [u.hostname])?.href || null; } catch (_) { return null; }
  },
  upstreamUrl(value, domains, base, upgrade = false) {
    if (typeof value !== 'string' || value.length > 16384 || /[\x00-\x20\x7f\\]/.test(value)) return null;
    try {
      const u = new URL(value, base);
      if (upgrade && u.protocol === 'http:') u.protocol = 'https:';
      if (u.protocol !== 'https:' || u.username || u.password || u.port || u.hash ||
          domains && !domains.some(d => u.hostname === d || u.hostname.endsWith('.' + d))) return null;
      return u.href;
    } catch (_) { return null; }
  },
  responseHeader(response, name) {
    return Object.entries(response.headers || {}).find(([key]) => key.toLowerCase() === name)?.[1] || '';
  },
  async upstreamPage(url, domains) {
    const seen = new Set();
    for (let hop = 0; hop < 5; hop++) {
      url = this.upstreamUrl(url, domains);
      if (!url || seen.has(url)) throw Park.error('BLOCKED', '播放器地址无效');
      seen.add(url);
      const r = await this.http.get(url, {mode: 'native', followRedirects: false, timeout: 30000});
      if ([301, 302, 303, 307, 308].includes(r.status)) {
        url = this.upstreamUrl(this.responseHeader(r, 'location'), null, url);
        continue;
      }
      if (r.status === 404 || r.status === 410) throw Park.error('NOT_FOUND', '影片不存在');
      if (!r.ok) throw Park.error('HTTP', '成人视频请求失败', {status: r.status});
      if (r.body.length > 4 * 1024 * 1024) throw Park.error('PARSE', '影片页面过大');
      return {body: r.body, url};
    }
    throw Park.error('BLOCKED', '播放器地址无效');
  },
  // 仅 HEAD 解析媒体跳转，避免把整部影片读进插件；每一跳都重新校验。
  async resolveUpstreamMedia(value, headers) {
    let url = this.upstreamUrl(value, null), seen = new Set();
    if (!url) return null;
    for (let hop = 0; hop < 5; hop++) {
      if (seen.has(url)) throw Park.error('BLOCKED', '播放器地址无效');
      seen.add(url);
      const r = await this.http.request({url, method: 'HEAD', headers, mode: 'native', followRedirects: false, timeout: 20000});
      if ([301, 302, 303, 307, 308].includes(r.status)) {
        // 已验证的 CDN 可能返回 HTTP Location；只访问其 HTTPS 端点。
        url = this.upstreamUrl(this.responseHeader(r, 'location'), null, url, true);
        if (!url) throw Park.error('BLOCKED', '播放器地址无效');
        continue;
      }
      if (!r.ok) throw Park.error('HTTP', '成人视频请求失败', {status: r.status});
      const type = this.responseHeader(r, 'content-type').split(';')[0].trim().toLowerCase();
      if (['application/vnd.apple.mpegurl', 'application/x-mpegurl', 'audio/mpegurl', 'audio/x-mpegurl'].includes(type)) return {url, format: 'hls'};
      if (type === 'video/mp4') return {url, format: 'mp4'};
      // 登录页、广告页、预览图片不能作为正片媒体。
      return null;
    }
    throw Park.error('BLOCKED', '播放器地址无效');
  },
  async upstreamVariants(candidates, headers) {
    const out = [], seen = new Set();
    let failure;
    // 不同清晰度可能跳到同一个 HLS 主清单，按最终地址去重。
    for (const entry of candidates.slice(0, 8)) {
      if (seen.has(entry.url)) continue;
      seen.add(entry.url);
      try {
        const media = await this.resolveUpstreamMedia(entry.url, headers);
        if (media && !out.some(x => x.url === media.url)) {
          const master = media.format === 'hls' && entry.format !== 'hls';
          out.push({...entry, ...media, ...(master ? {quality: 0, label: 'HLS'} : {}), headers});
        }
      } catch (e) {
        if (!['HTTP', 'NETWORK', 'TIMEOUT', 'NOT_FOUND'].includes(e.code)) throw e;
        failure ||= e;
      }
    }
    if (!out.length && failure) throw failure;
    return out;
  },
  scriptObject(html, pattern) {
    const match = pattern.exec(html);
    if (!match) return '';
    const start = match.index + match[0].length;
    let depth = 0, quote = '', escaped = false;
    for (let i = start; i < html.length; i++) {
      const c = html[i];
      if (quote) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === quote) quote = ''; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) return html.slice(start, i + 1);
    }
    return '';
  },
  jsonObject(html, pattern) {
    try { return JSON.parse(this.scriptObject(html, pattern)); } catch (_) { return null; }
  },
  decodeVideoFile(value) {
    if (typeof value !== 'string' || value.length > 65536) return '';
    const map = {'Ѕ':'S', 'І':'I', 'Ј':'J', 'А':'A', 'В':'B', 'Е':'E', 'К':'K', 'М':'M', 'Н':'H', 'О':'O', 'Р':'P', 'С':'C', 'Х':'X', ',':'/', '.':'+', '~':'='};
    try { return atob(value.replace(/[ЅІЈАВЕКМНОРСХ,.~]/g, c => map[c])); } catch (_) { return ''; }
  },
  async videoFileVariants(base, id, encoded) {
    let data;
    if (encoded) {
      try { data = JSON.parse(this.decodeVideoFile(encoded)); } catch (_) { throw Park.error('PARSE', '成人视频详情解析失败'); }
    } else {
      const r = await this.upstreamPage(base + '/api/videofile.php?video_id=' + encodeURIComponent(id) + '&lifetime=8640000', [new URL(base).hostname]);
      try { data = JSON.parse(r.body); } catch (_) { throw Park.error('PARSE', '成人视频详情解析失败'); }
    }
    if (!Array.isArray(data)) throw Park.error('PARSE', '成人视频详情解析失败');
    const candidates = [];
    for (const entry of data.slice(0, 16)) {
      const url = this.mediaLink(this.decodeVideoFile(entry?.video_url), base);
      const format = Array.isArray(entry?.format) ? entry.format[0] : entry?.format;
      if (!url || !['.mp4', '_hq.mp4', '_sd.mp4', '_lq.mp4'].includes(format)) continue;
      // 接口的 hq/sd/lq 是档位名，不代表经过验证的像素高度。
      const rank = format === '_hq.mp4' ? 3 : format === '.mp4' ? 2 : 1;
      candidates.push({url, quality: 0, rank, label: format === '_hq.mp4' ? '高清' : format === '.mp4' ? 'MP4' : '标清'});
    }
    candidates.sort((a, b) => b.rank - a.rank);
    return this.upstreamVariants(candidates.map(({rank, ...entry}) => entry), {Referer: base + '/'});
  },
  decipherXh(value) {
    if (typeof value !== 'string' || value.length > 16384) return '';
    const decode = hex => {
      if (!/^[a-f0-9]{12,}$/i.test(hex) || hex.length % 2) return '';
      const bytes = hex.match(/../g).map(x => parseInt(x, 16));
      const algorithm = bytes[0];
      let state = bytes[1] | bytes[2] << 8 | bytes[3] << 16 | bytes[4] << 24, out = '';
      for (const byte of bytes.slice(5)) {
        let n;
        switch (algorithm) {
          case 1: state = (Math.imul(state, 1664525) + 1013904223) | 0; n = state; break;
          case 2: state ^= state << 13; state ^= state >>> 17; state ^= state << 5; n = state; break;
          case 3:
            state = (state + 0x9e3779b9) | 0; n = state; n ^= n >>> 16;
            n = Math.imul(n, 0x85ebca77); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae3d); n ^= n >>> 16; break;
          case 4:
            state = (state + 0x6d2b79f5) | 0; n = state << 7 | state >>> 25;
            n = (n + 0x9e3779b9) | 0; n ^= n >>> 11; n = Math.imul(n, 0x27d4eb2d); break;
          case 5: state ^= state << 7; state ^= state >>> 9; state ^= state << 8; state = (state + 0xa5a5a5a5) | 0; n = state; break;
          case 6: state = (Math.imul(state, 0x2c9277b5) + 0xac564b05) | 0; n = (state ^ state >>> 18) >>> (state >>> 27 & 31); break;
          case 7: state = (state + 0x9e3779b9) | 0; n = Math.imul(state ^ state << 5, 0x7feb352d); n ^= n >>> 15; n = Math.imul(n, 0x846ca68b); break;
          default: return '';
        }
        out += String.fromCharCode(byte ^ (n & 255));
      }
      return out;
    };
    if (/^[a-f0-9]+$/i.test(value)) return decode(value);
    // 部分播放器将密文放在 URL 的首个路径段。
    try {
      const u = new URL(value), parts = u.pathname.split('/');
      if (/^[a-f0-9]{12,}$/i.test(parts[1])) {
        const path = decode(parts[1]);
        if (!path) return '';
        parts[1] = path; u.pathname = parts.join('/');
      }
      return u.href;
    } catch (_) { return ''; }
  },
  async xhVariants(page, pageDomains) {
    let data = this.jsonObject(page.body, /window\.initials\s*=\s*(?=\{)/);
    if (!data?.xplayerSettings?.sources) {
      // Embed 页面可能只声明规范详情页；只允许同家族详情路径，最多补一次。
      const canonical = this.upstreamUrl(data?.sharingComponent?.shareLink, pageDomains);
      if (canonical && /^\/videos\/[^/]+$/.test(new URL(canonical).pathname)) {
        page = await this.upstreamPage(canonical, pageDomains);
        data = this.jsonObject(page.body, /window\.initials\s*=\s*(?=\{)/);
      }
    }
    const sources = data?.xplayerSettings?.sources, out = [];
    const add = (value, quality, format) => {
      const url = this.mediaLink(this.decipherXh(value));
      if (url && !out.some(x => x.url === url)) out.push({url, quality, format, label: quality ? quality + 'P' : format.toUpperCase()});
    };
    // 优先通用 H.264，避免设备不支持 AV1 时无法播放。
    for (const entry of Array.isArray(sources?.standard?.h264) ? sources.standard.h264 : []) {
      const quality = parseInt(entry.quality, 10) || 0;
      add(entry.url, quality, /\.m3u8(?:[/?]|$)/.test(this.decipherXh(entry.url)) ? 'hls' : 'mp4');
      add(entry.fallback, quality, /\.m3u8(?:[/?]|$)/.test(this.decipherXh(entry.fallback)) ? 'hls' : 'mp4');
    }
    if (sources?.hls?.url) add(sources.hls.url, 0, 'hls');
    const hls = out.filter(x => x.format === 'hls');
    return this.upstreamVariants(hls.length ? hls : out, {});
  },
  upstreamProfile(url) {
    const host = new URL(url).hostname;
    const profiles = [
      {kind: 'xh', pages: ['xh.partners', 'xh.video', 'xhamster.com', 'xhsocial.com']},
      {kind: 'file', pages: ['abxxx.tube', 'abxxx.com'], base: 'https://abxxx.com'},
      {kind: 'file', pages: ['vid-xm.com', 'xmilf.com'], base: 'https://xmilf.com'},
      {kind: 'file', pages: ['videotxxx.com', 'txxx.me'], base: 'https://txxx.me'},
      {kind: 'file', pages: ['videopornl.com', 'pornl.com'], base: 'https://pornl.com'},
      {kind: 'porntop', pages: ['vid-pt.com', 'porntop.com'], base: 'https://porntop.com'},
      ...[
        ['xozilla.xxx'], ['pornid.xxx', 'avideos.xxx'], ['theyarehuge.com'], ['inxxx.com'],
        ['dafreeporn.com'], ['xhand.net'], ['amateur8.com'], ['maturetubehere.com'], ['sortporn.com'], ['lesbian8.com'],
      ].map(pages => ({kind: 'kvs', pages})),
      {kind: 'html', pages: ['pornone.com']},
      {kind: 'html', pages: ['ok.xxx']},
    ];
    return profiles.find(p => p.pages.some(d => host === d || host.endsWith('.' + d)));
  },
  // 只读取对象顶层的字符串属性；不 eval、不执行函数或外站脚本。
  literalFields(block) {
    const fields = {};
    let depth = 0;
    const readString = (start, quote) => {
      let text = '', i = start;
      for (; i < block.length; i++) {
        const c = block[i];
        if (c === quote) return {text, end: i};
        if (c !== '\\') { text += c; continue; }
        const next = block[++i];
        if (next === 'u' && /^[a-f0-9]{4}$/i.test(block.slice(i + 1, i + 5))) { text += String.fromCharCode(parseInt(block.slice(i + 1, i + 5), 16)); i += 4; }
        else if (next === 'x' && /^[a-f0-9]{2}$/i.test(block.slice(i + 1, i + 3))) { text += String.fromCharCode(parseInt(block.slice(i + 1, i + 3), 16)); i += 2; }
        else text += ({n: '\n', r: '\r', t: '\t'}[next] || next || '');
      }
      return {text: '', end: i};
    };
    for (let i = 0; i < block.length; i++) {
      const c = block[i];
      if (c === '{') { depth++; continue; }
      if (c === '}') { depth--; continue; }
      if (depth === 1) {
        const m = /^\s*(?:([A-Za-z_]\w*)|["']([A-Za-z_]\w*)["'])\s*:\s*(["'])/.exec(block.slice(i));
        if (m) {
          const value = readString(i + m[0].length, m[3]);
          fields[m[1] || m[2]] = value.text; i = value.end; continue;
        }
      }
      if (c === '"' || c === "'") i = readString(i + 1, c).end;
    }
    return fields;
  },
  async indexedVariants(url, profile) {
    if (profile.kind === 'file') {
      const id = /^\/(?:videos?|embed)\/(\d+)(?:\/|$)/.exec(new URL(url).pathname)?.[1];
      if (!id) throw Park.error('UNSUPPORTED', '此影片暂无可用播放地址');
      return this.videoFileVariants(profile.base, id);
    }
    const page = await this.upstreamPage(url, profile.pages);
    if (profile.kind === 'xh') return this.xhVariants(page, profile.pages);
    if (profile.kind === 'porntop') {
      const encoded = /window\.initPlayer\([\s\S]*?\}\}\},\s*'([^']+)'/.exec(page.body)?.[1];
      if (!encoded) throw Park.error('PARSE', '成人视频详情解析失败');
      return this.videoFileVariants(profile.base, '', encoded);
    }
    const candidates = [];
    if (profile.kind === 'kvs') {
      const pattern = /\bvar\s+flashvars(?:_\d+)?\s*=\s*(?=\{)/g;
      let match;
      while ((match = pattern.exec(page.body))) {
        const fields = this.literalFields(this.scriptObject(page.body.slice(match.index), /\bvar\s+flashvars(?:_\d+)?\s*=\s*(?=\{)/));
        for (const key of Object.keys(fields).filter(k => /^video_(?:alt_)?url\d*$/.test(k))) {
          if (fields[key + '_redirect'] === '1') continue;
          const media = this.upstreamUrl(fields[key], profile.pages, page.url);
          if (!media || !new URL(media).pathname.startsWith('/get_file/')) continue;
          const quality = parseInt(fields[key + '_text'], 10) || 0;
          // 后出现的播放器配置可修正相同地址的清晰度标签。
          const old = candidates.find(x => x.url === media);
          if (old) { old.quality = quality || old.quality; old.label = old.quality ? old.quality + 'P' : 'MP4'; }
          else candidates.push({url: media, quality, label: quality ? quality + 'P' : 'MP4'});
        }
      }
    } else {
      for (const entry of Park.html.parse(page.body).querySelectorAll('video source[src]')) {
        const media = this.mediaLink(entry.getAttribute('src'), page.url);
        if (!media || /preview/i.test(new URL(media).pathname)) continue;
        const quality = parseInt(entry.getAttribute('label'), 10) || 0;
        candidates.push({url: media, quality, label: quality ? quality + 'P' : 'MP4'});
      }
    }
    const headers = {Referer: profile.kind === 'kvs' || new URL(page.url).hostname === 'ok.xxx' ? new URL(page.url).origin + '/' : this.BASE + '/'};
    return this.upstreamVariants(candidates, headers);
  },
  async videos(id) {
    const target = await this.webVideo(id), u = new URL(target.url);
    if (/^(?:www\.)?eporner\.com$/.test(u.hostname)) return this.epornerVariants(id);
    const profile = this.upstreamProfile(u.href);
    if (!profile) throw Park.error('UNSUPPORTED', '此影片暂无可用播放地址');
    const out = await this.indexedVariants(u.href, profile);
    if (!out.length) throw Park.error('PARSE', '此影片暂无可用播放地址');
    out.sort((a, b) => b.quality - a.quality);
    out[0].preferred = true;
    return out;
  },
  async epornerVariants(id) {
    const target = await this.webVideo(id), u = new URL(target.url);
    const match = /^(?:www\.)?eporner\.com$/.test(u.hostname) && /^\/video-([A-Za-z0-9]{1,32})(?:\/|$)/.exec(u.pathname);
    if (!match) throw Park.error('UNSUPPORTED', '此影片暂无可用播放地址');
    const videoId = match[1], base = 'https://www.eporner.com';
    const get = async (url, params) => {
      const r = await this.http.get(url, {params, mode: 'native', followRedirects: false, timeout: 30000});
      if (r.status === 404) throw Park.error('NOT_FOUND', '影片不存在');
      if (!r.ok) throw Park.error('HTTP', '成人视频请求失败', {status: r.status});
      if (r.body.length > 4 * 1024 * 1024) throw Park.error('PARSE', '影片页面过大');
      return r;
    };
    const data = (await get(base + '/api/v2/video/id/', {id: videoId, format: 'json'})).json();
    const video = data?.video || data;
    let hash = String(video?.hash || '');
    if (!/^[a-f0-9]{32}$/i.test(hash)) {
      // API 返回的规范详情地址包含标题；无标题路径会 301，不能放开外站重定向。
      let pageUrl = u.href;
      try {
        const canonical = new URL(video?.url);
        if (canonical.origin === base && !canonical.username && !canonical.password &&
            !canonical.search && !canonical.hash && canonical.pathname.startsWith('/video-' + videoId + '/')) {
          pageUrl = canonical.href;
        }
      } catch (_) {}
      const page = await get(pageUrl);
      hash = /EP\.video\.player\.hash\s*=\s*['"]([a-f0-9]{32})['"]/i.exec(page.body)?.[1] || '';
    }
    if (!hash) throw Park.error('UNSUPPORTED', '此影片暂无可用播放地址');
    let transformed = '';
    for (let i = 0; i < 32; i += 8) transformed += parseInt(hash.slice(i, i + 8), 16).toString(36);
    const media = (await get(base + '/xhr/video/' + videoId, {hash: transformed, device: 'generic', domain: 'www.eporner.com', fallback: 'false'})).json();
    const out = [];
    for (const [label, entry] of Object.entries(media?.sources?.mp4 || {})) {
      let url;
      try { url = new URL(typeof entry === 'string' ? entry : entry?.src); } catch (_) { continue; }
      if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash ||
          !(url.hostname === 'eporner.com' || url.hostname.endsWith('.eporner.com')) || out.some(x => x.url === url.href)) continue;
      const quality = Number(label.replace(/\D/g, '')) || 0;
      out.push({url: url.href, format: 'mp4', quality, label: quality ? quality + 'P' : 'MP4'});
    }
    out.sort((a, b) => b.quality - a.quality);
    if (!out.length) throw Park.error('UNSUPPORTED', '此影片暂无可用播放地址');
    out[0].preferred = true;
    return out;
  },
  async webVideo(id) {
    let url = this.externalUrl(id);
    if (!url || url !== id) throw Park.error('NOT_FOUND', '影片编号无效');
    // 索引中的历史 HTTP 链接仍保持作品 ID；播放器只使用 HTTPS。
    const target = new URL(url);
    target.protocol = 'https:';
    url = target.href;
    const profile = this.upstreamProfile(url);
    return {url, navigationDomains: profile ? profile.pages : [new URL(url).hostname]};
  },
});

// 更新订阅维度由本站插件声明，保留原有浏览入口。
Park.enableUpdateSubscriptions(Park.__pending, {"dimensions":[{"key":"search","label":"搜索关键词","hint":"输入作品、作者或话题关键词"},{"key":"filter","label":"标签或作者筛选","hint":"从详情页标签菜单添加"}]});

// Maps the registered Park v2 source (Park.__pending) onto iDuanJu idj1 exports.
const __PARK_DEF = Park.__pending;
const __PARK_KEY = __PARK_DEF.key;
const __IDJ_TYPE = (__PARK_DEF.type === 'comic')
  ? 'comic'
  : ((__PARK_DEF.category === 'aiDrama' || __PARK_DEF.category === 'shortvideo') ? 'shortdrama' : 'video');
const __IS_PORTRAIT = (__IDJ_TYPE === 'shortdrama' || __IDJ_TYPE === 'comic');

let __PARK_READY = null;
const __SEARCH_CURSORS = {};
const __CAT_CURSORS = {};

function __ensureSetup() {
  if (!__PARK_READY) {
    let saved = null;
    try { saved = host.storage.get('park.store'); } catch (e) {}
    __PARK_READY = Park.setup(__PARK_KEY, { data: saved && typeof saved === 'object' ? saved : {} }, { waitForInit: true });
  }
  return __PARK_READY;
}

function __rethrowPark(res) {
  const err = (res && res.error) || {};
  const map = {
    CLOUDFLARE: 'E_CF_REQUIRED',
    LOGIN_REQUIRED: 'E_AUTH',
    NOT_FOUND: 'E_NOT_FOUND',
    TIMEOUT: 'E_TIMEOUT',
    NETWORK: 'E_NETWORK',
    HTTP: 'E_HTTP',
    PARSE: 'E_PARSE',
    UNSUPPORTED: 'E_UNSUPPORTED',
  };
  throw host.error(map[err.code] || 'E_UPSTREAM', String(err.message || err.code || '请求失败'));
}

async function __invoke(path, args) {
  await __ensureSetup();
  const res = await Park.invoke(__PARK_KEY, path, args || []);
  if (!res || !res.ok) __rethrowPark(res);
  return res.value;
}

function __coverTransform() {
  const d = __PARK_DEF.imageDecrypt;
  if (!d || !d.type) return null;
  if (d.type === 'aes-cbc' && d.key && d.iv) {
    return { type: 'aes', mode: 'cbc', key: String(d.key), iv: String(d.iv), keyEncoding: 'utf8', padding: 'pkcs7' };
  }
  return null;
}

function __flatTags(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i];
    if (typeof t === 'string') { if (t.trim()) out.push(t.trim()); }
    else if (t && typeof t === 'object') {
      if (Array.isArray(t.tags)) {
        for (let k = 0; k < t.tags.length; k++) {
          const n = t.tags[k] && (t.tags[k].name || t.tags[k].label);
          if (n) out.push(String(n));
        }
      } else if (t.name || t.label) {
        out.push(String(t.name || t.label));
      }
    }
  }
  return out.slice(0, 20);
}

function __mapItem(x) {
  if (!x || x.id == null) return null;
  const title = String(x.title || '').trim();
  if (!title) return null;
  const cover = String(x.cover || (Array.isArray(x.coverImages) && x.coverImages[0]) || '').trim();
  const remarks = String(x.subtitle || x.badge || (x.pages ? x.pages + 'P' : '') || '').trim();
  const it = {
    id: String(x.id),
    title: title,
    cover: cover,
    remarks: remarks,
    orientation: __IS_PORTRAIT ? 'portrait' : 'landscape',
  };
  if (Array.isArray(x.authors) && x.authors.length) it.author = x.authors.map(String).join(', ');
  const tags = __flatTags(x.tags);
  if (tags.length) it.tags = tags;
  if (__PARK_DEF.imageHeaders && Object.keys(__PARK_DEF.imageHeaders).length) it.coverHeaders = __PARK_DEF.imageHeaders;
  const tf = __coverTransform();
  if (tf && cover) it.coverTransform = tf;
  if (typeof x.rank === 'number' && x.rank > 0) it.rank = x.rank;
  return it;
}

function __flattenPage(res) {
  let raw = [];
  if (res && Array.isArray(res.items)) raw = res.items;
  else if (res && Array.isArray(res.sections)) {
    for (let i = 0; i < res.sections.length; i++) {
      if (Array.isArray(res.sections[i].items)) raw = raw.concat(res.sections[i].items);
    }
  }
  const items = [];
  const seen = {};
  for (let i = 0; i < raw.length; i++) {
    const it = __mapItem(raw[i]);
    if (!it || seen[it.id]) continue;
    seen[it.id] = 1;
    items.push(it);
  }
  return items;
}

function __buildCategories() {
  const feeds = Array.isArray(__PARK_DEF.feeds) ? __PARK_DEF.feeds : [];
  const rankFeeds = {};
  if (Array.isArray(__PARK_DEF.rankings)) {
    for (let i = 0; i < __PARK_DEF.rankings.length; i++) {
      if (__PARK_DEF.rankings[i] && __PARK_DEF.rankings[i].feed) rankFeeds[__PARK_DEF.rankings[i].feed] = true;
    }
  }
  const cats = [];
  const hasGrouped = feeds.some(f => Array.isArray(f.options) && f.options.some(o => Array.isArray(o.values) && o.values.length > 1));
  for (let i = 0; i < feeds.length; i++) {
    const f = feeds[i];
    if (!f || !f.key) continue;
    const isRank = Boolean(rankFeeds[f.key] || /rank|top|popular/i.test(f.key) || /榜/.test(String(f.label || '')));
    const opt = Array.isArray(f.options) ? f.options.find(o => Array.isArray(o.values) && o.values.length > 1) : null;
    if (opt) {
      for (let k = 0; k < opt.values.length && k < 16; k++) {
        const v = opt.values[k];
        if (!v || v.value == null) continue;
        const c = {
          id: f.key + '|' + opt.key + '=' + String(v.value),
          name: String(v.label || v.value),
        };
        if (hasGrouped && __IDJ_TYPE !== 'comic') c.group = String(f.label || f.key);
        if (isRank) c.isRank = true;
        cats.push(c);
      }
    } else {
      const c = { id: String(f.key), name: String(f.label || f.key) };
      if (hasGrouped && __IDJ_TYPE !== 'comic') c.group = String(f.label || f.key);
      if (isRank) c.isRank = true;
      cats.push(c);
    }
  }
  return cats;
}

function __parseCatId(rawId) {
  const s = String(rawId || '');
  const sep = s.indexOf('|');
  if (sep < 0) return { feedKey: s, options: {} };
  const feedKey = s.slice(0, sep);
  const kv = s.slice(sep + 1);
  const eq = kv.indexOf('=');
  const options = {};
  if (eq > 0) options[kv.slice(0, eq)] = kv.slice(eq + 1);
  return { feedKey, options };
}

function __defaultFeedKey(cats) {
  if (__PARK_DEF.anonymousDefaultFeed) return __PARK_DEF.anonymousDefaultFeed;
  if (__PARK_DEF.defaultFeed) return __PARK_DEF.defaultFeed;
  return cats.length ? __parseCatId(cats[0].id).feedKey : '';
}

async function home() {
  await __ensureSetup();
  const cats = __buildCategories();
  const defKey = __defaultFeedKey(cats);
  if (!defKey) return { categories: cats, items: [] };
  const defFeed = (Array.isArray(__PARK_DEF.feeds) ? __PARK_DEF.feeds : []).find(f => f.key === defKey);
  const options = {};
  if (defFeed && Array.isArray(defFeed.options)) {
    for (let i = 0; i < defFeed.options.length; i++) {
      const o = defFeed.options[i];
      if (o && o.key && o.default !== undefined) options[o.key] = o.default;
    }
  }
  const res = await __invoke('feed', [defKey, { page: 1, options }]);
  const items = __flattenPage(res);
  return { categories: cats, items: items };
}

async function category(arg) {
  const id = String((arg && arg.id) || '');
  const page = Math.max(1, parseInt(arg && arg.page, 10) || 1);
  const parsed = __parseCatId(id);
  const feedDef = (Array.isArray(__PARK_DEF.feeds) ? __PARK_DEF.feeds : []).find(f => f.key === parsed.feedKey);
  const options = Object.assign({}, parsed.options);
  if (feedDef && Array.isArray(feedDef.options)) {
    for (let i = 0; i < feedDef.options.length; i++) {
      const o = feedDef.options[i];
      if (o && o.key && options[o.key] === undefined && o.default !== undefined) options[o.key] = o.default;
    }
  }
  const cursor = (arg && arg.cursor) || (page > 1 ? __CAT_CURSORS[id + '|' + page] : undefined);
  const res = await __invoke('feed', [parsed.feedKey, { page, cursor, options }]);
  const items = __flattenPage(res);
  const hasMore = Boolean(res && res.hasNext) && items.length > 0;
  const nextCursor = res && res.cursor ? String(res.cursor) : '';
  if (nextCursor) __CAT_CURSORS[id + '|' + (page + 1)] = nextCursor;
  return { items, page, hasMore, ...(nextCursor ? { nextCursor } : {}) };
}

async function search(arg) {
  const keyword = String((arg && arg.keyword) || '').trim();
  const page = Math.max(1, parseInt(arg && arg.page, 10) || 1);
  if (!keyword) return { items: [], page, hasMore: false };
  if (typeof __PARK_DEF.search !== 'function') return { items: [], page, hasMore: false };
  const cursor = (arg && arg.cursor) || (page > 1 ? __SEARCH_CURSORS[keyword + '|' + page] : undefined);
  const res = await __invoke('search', [{ keyword, page, cursor, filters: {} }]);
  const items = __flattenPage(res);
  const hasMore = Boolean(res && res.hasNext) && items.length > 0;
  const nextCursor = res && res.cursor ? String(res.cursor) : '';
  if (nextCursor) __SEARCH_CURSORS[keyword + '|' + (page + 1)] = nextCursor;
  return { items, page, hasMore, ...(nextCursor ? { nextCursor } : {}) };
}

async function detail(arg) {
  const id = String((arg && arg.id) || '');
  let d = null;
  if (typeof __PARK_DEF.detail === 'function') {
    d = await __invoke('detail', [id]);
  }
  const cover = String((d && d.cover) || '').trim();
  const tags = __flatTags(d && d.tags);
  const authors = Array.isArray(d && d.authors) ? d.authors.map(String) : [];
  const tf = __coverTransform();

  if (__IDJ_TYPE === 'comic') {
    const rawCh = (d && Array.isArray(d.chapters) && d.chapters.length)
      ? d.chapters
      : [{ id: String((d && d.singleChapterId) || '_'), title: '全一话' }];
    const out = {
      title: String((d && d.title) || id),
      cover: cover,
      desc: String((d && d.description) || ''),
      author: authors.join(', '),
      tags: tags,
      chapters: rawCh.map((c, idx) => ({ id: String(c.id), name: String(c.title || ('第' + (idx + 1) + '话')) })),
    };
    if (__PARK_DEF.imageHeaders && Object.keys(__PARK_DEF.imageHeaders).length) out.coverHeaders = __PARK_DEF.imageHeaders;
    return out;
  }

  const rawEps = (d && Array.isArray(d.chapters) && d.chapters.length)
    ? d.chapters
    : [{ id: String((d && d.singleChapterId) || '_'), title: '正片' }];
  const out = {
    title: String((d && d.title) || id),
    cover: cover,
    desc: String((d && d.description) || ''),
    tags: tags,
    actors: authors,
    lines: [{
      name: String(__PARK_DEF.name || '默认'),
      episodes: rawEps.map((c, idx) => ({ id: String(c.id), name: String(c.title || ('第' + (idx + 1) + '集')), duration: 0 })),
    }],
  };
  if (__PARK_DEF.imageHeaders && Object.keys(__PARK_DEF.imageHeaders).length) out.coverHeaders = __PARK_DEF.imageHeaders;
  if (tf && cover) out.coverTransform = tf;
  return out;
}

async function play(arg) {
  const id = String((arg && arg.id) || '');
  const ep = String((arg && arg.episodeId) || '_');
  const list = await __invoke('videos', [id, ep]);
  const arr = Array.isArray(list) ? list : [];
  const streams = [];
  for (let i = 0; i < arr.length; i++) {
    const s = arr[i];
    if (!s || !s.url) continue;
    const u = String(s.url);
    const fmt = s.format === 'hls' || /\.m3u8(?:[?#]|$)/i.test(u) ? 'hls' : 'mp4';
    const name = String(s.label || (s.quality ? s.quality + 'P' : '原画'));
    const entry = {
      url: u,
      format: fmt,
      name: name,
      headers: Object.assign({}, s.headers || {}),
    };
    if (s.hls && typeof s.hls === 'object') {
      if (typeof s.hls.manifest === 'string' && s.hls.manifest) entry.hlsManifest = s.hls.manifest;
      if (s.hls.keys && typeof s.hls.keys === 'object') entry.hls = s.hls;
    }
    streams.push(entry);
  }
  if (!streams.length) throw host.error('E_NOT_FOUND', '未获取到可播放地址');
  return { streams };
}

async function pages(arg) {
  const mangaId = String((arg && arg.mangaId) || '');
  const chapterId = String((arg && arg.chapterId) || '_');
  const res = await __invoke('chapter', [mangaId, chapterId]);
  const rawPages = (res && Array.isArray(res.pages)) ? res.pages : (Array.isArray(res) ? res : []);
  const commonHeaders = Object.assign({}, __PARK_DEF.imageHeaders || {});
  const defTf = __coverTransform();
  const images = [];
  const limit = Math.min(rawPages.length, 300);
  for (let i = 0; i < limit; i++) {
    let p = rawPages[i];
    if (!p) continue;
    if (typeof p === 'string') p = { url: p };
    if (!p.url && p.token && typeof __PARK_DEF.resolveImage === 'function') {
      if (i < 40) {
        try {
          const resolved = await __invoke('resolveImage', [{ id: mangaId, chapterId, index: i, token: p.token, retry: 0 }]);
          if (resolved && resolved.url) p = Object.assign({}, p, resolved);
        } catch (e) {}
      }
    }
    if (!p.url) continue;
    const item = { url: String(p.url) };
    if (p.headers && Object.keys(p.headers).length) item.headers = p.headers;
    if (p.transform && p.transform.type === 'unscramble-strips' && p.transform.segments > 1) {
      item.transform = { type: 'stripes', segments: Number(p.transform.segments) };
    } else if (defTf) {
      item.transform = defTf;
    }
    images.push(item);
  }
  if (!images.length) throw host.error('E_NOT_FOUND', '未获取到漫画图片');
  return { headers: commonHeaders, images };
}

export default __IDJ_TYPE === 'comic'
  ? { home, category, search, detail, pages }
  : { home, category, search, detail, play };
