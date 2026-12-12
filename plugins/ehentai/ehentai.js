// Converted from Hentai-Park (ehentai.js) for iDuanJu idj1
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

/*
 * E-Hentai / ExHentai.
 * - Lists (search / popular / toplist) are HTML; only (gid, token) pairs are scraped from them and all
 *   metadata comes from the JSON gdata API, which keeps us independent of list layouts.
 * - Search pagination is cursor based (next=<gid>); the cursor is handed back to the host.
 * - Images: gallery thumbnail pages (?p=N) give per-page links /s/{key}/{gid}-{n}; the first single page
 *   gives the image plus a `showkey`, later pages use the faster `showpage` API. Retries pass the `nl`
 *   token so the server hands out a different H@H node. 509.gif means the image quota is exhausted.
 * - All requests are rate limited to avoid temporary IP bans.
 */
(function () {
const browseFilters = [
    {
      key: 'categories',
      label: '分类',
      type: 'multi',
      default: [],
      values: [
        { value: 'Doujinshi', label: '同人志', color: '#9E2720' },
        { value: 'Manga', label: '漫画', color: '#DB6C24' },
        { value: 'Artist CG', label: '画师CG', color: '#D38F1D' },
        { value: 'Game CG', label: '游戏CG', color: '#617C63' },
        { value: 'Western', label: '西方', color: '#AB9F60' },
        { value: 'Non-H', label: '非H', color: '#5FA9CF' },
        { value: 'Image Set', label: '图集', color: '#325CA2' },
        { value: 'Cosplay', label: 'Cosplay', color: '#6A32A2' },
        { value: 'Asian Porn', label: '亚洲', color: '#A23282' },
        { value: 'Misc', label: '杂项', color: '#777777' },
      ],
    },
    {
      key: 'language',
      label: '语言',
      default: '',
      values: [
        { value: '', label: '不限' },
        { value: 'chinese', label: '中文' },
        { value: 'japanese', label: '日文' },
        { value: 'english', label: '英文' },
      ],
    },
    { key: 'minRating', label: '最低评分', type: 'number', min: 0, max: 5, step: 0.01, default: 0 },
    { key: 'uploader', label: '上传者', type: 'text', default: '' },
    { key: 'torrent', label: '仅显示有种子的画廊', type: 'switch', default: false },
    { key: 'expunged', label: '搜索已删除的画廊', type: 'switch', default: false },
    { key: 'disableLanguage', label: '忽略原站语言排除规则', type: 'switch', default: false },
    { key: 'disableUploader', label: '忽略原站上传者排除规则', type: 'switch', default: false },
    { key: 'disableTags', label: '忽略原站标签排除规则', type: 'switch', default: false },
  ];
  const rankingPeriod = {
    key: 'period',
    label: '周期',
    default: '15',
    values: [
      { value: '15', label: '昨日' },
      { value: '13', label: '近一月' },
      { value: '12', label: '近一年' },
      { value: '11', label: '总榜' },
    ],
  };
  // 热门和榜单只能筛选原栏目已返回的作品；搜索专用排除开关不冒充栏目能力。
  const columnFilters = browseFilters.filter(f => !['expunged', 'disableLanguage', 'disableUploader', 'disableTags'].includes(f.key));
  function minimumRating(filters) {
    const rating = Number(filters?.minRating || 0);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) throw Park.error('CONFIG', '筛选参数无效');
    return rating;
  }
  function matchesColumn(meta, filters = {}, common = {}) {
    const categories = Array.isArray(filters.categories) ? filters.categories : [];
    if (categories.length && !categories.includes(meta.category)) return false;
    if (filters.language && !(meta.tags || []).includes('language:' + filters.language)) return false;
    if (Number(meta.rating || 0) < minimumRating(filters)) return false;
    const uploader = String(filters.uploader || '').trim().toLowerCase();
    if (uploader && String(meta.uploader || '').toLowerCase() !== uploader) return false;
    if (filters.torrent === true && Number(meta.torrentcount || 0) < 1) return false;
    const pages = Number(meta.filecount || 0);
    if (common.pages?.min != null && pages < Number(common.pages.min)) return false;
    if (common.pages?.max != null && pages > Number(common.pages.max)) return false;
    return true;
  }
Park.register({
  i18n: {
    "zh-Hant": {"0.2 秒（激进）": "0.2 秒（激進）", "0.4 秒（推荐）": "0.4 秒（推薦）", "0.8 秒（保守）": "0.8 秒（保守）", "2 星": "2 星", "3 星": "3 星", "32 位十六进制字符": "32 位十六進位制字元", "4 星": "4 星", "5 星": "5 星", "E-Hentai 只能按顺序翻页": "E-Hentai 只能按順序翻頁", "E-Hentai 图片配额已用尽（509），请稍后再试或登录后重置配额": "E-Hentai 圖片配額已用盡（509），請稍後再試或登入後重置配額", "E-Hentai 账号": "E-Hentai 賬號", "E-Hentai（表站）": "E-Hentai（表站）", "ExHentai 返回空页面：请先登录，或该账号没有里站权限": "ExHentai 返回空頁面：請先登入，或該賬號沒有裡站許可權", "ExHentai（里站）": "ExHentai（裡站）", "IP 被 E-Hentai 临时封禁，请稍后再试或更换网络": "IP 被 E-Hentai 臨時封禁，請稍後再試或更換網路", "临时": "臨時", "亚洲": "亞洲", "会员 ID，一串数字": "會員 ID，一串數字", "会员 {value0}": "會員 {value0}", "历史最悠久的画廊站，标签体系完善；登录后可切换里站 ExHentai": "歷史最悠久的畫廊站，標籤體系完善；登入後可切換裡站 ExHentai", "女性": "女性", "当前热门": "當前熱門", "找不到第 {value0} 页": "找不到第 {value0} 頁", "支持标签语法：female:\"big breasts\"$、artist:xxx、language:chinese": "支援標籤語法：female:\"big breasts\"$、artist:xxx、language:chinese", "无效的画廊 ID：{value0}": "無效的畫廊 ID：{value0}", "昨日": "昨日", "最低评分": "最低評分", "杂项": "雜項", "没有符合条件的画廊": "沒有符合條件的畫廊", "混合": "混合", "游戏CG": "遊戲CG", "男性": "男性", "画师CG": "畫師CG", "画廊不存在或已被删除": "畫廊不存在或已被刪除", "画廊没有图片": "畫廊沒有圖片", "登录后可以访问里站 ExHentai，并解除部分画廊的访问限制。": "登入後可以訪問裡站 ExHentai，並解除部分畫廊的訪問限制。", "私有": "私有", "第 {value0} 页没有图片": "第 {value0} 頁沒有圖片", "缺少 ipb_member_id 或 ipb_pass_hash": "缺少 ipb_member_id 或 ipb_pass_hash", "西方": "西方", "访问里站时需要": "訪問裡站時需要", "请求间隔": "請求間隔", "近一年": "近一年", "近一月": "近一月", "里站 ExHentai 需要登录且账号有访问权限": "裡站 ExHentai 需要登入且賬號有訪問許可權", "重分类": "重分類", "间隔过短容易被临时封禁 IP": "間隔過短容易被臨時封禁 IP", "非H": "非H", "韩文": "韓文"},
    "ja": {"0.2 秒（激进）": "0.2 秒 (アグレッシブ)", "0.4 秒（推荐）": "0.4秒（推奨）", "0.8 秒（保守）": "0.8 秒 (保守的)", "2 星": "2つ星", "3 星": "3つ星", "32 位十六进制字符": "32ビットの16進文字", "4 星": "星4つ", "5 星": "5つ星", "E-Hentai 只能按顺序翻页": "E-Hentai のページは順番に読み込む必要があります", "E-Hentai 图片配额已用尽（509），请稍后再试或登录后重置配额": "E-Hentai 画像の割り当て量がなくなりました (509)。後でもう一度試すか、ログイン後に割り当て量をリセットしてください。", "E-Hentai 账号": "E-Hentai アカウント", "E-Hentai（表站）": "E-Hentai（公開サイト）", "ExHentai 返回空页面：请先登录，或该账号没有里站权限": "ExHentai が空のページを返しました。ログインしていないか、アカウントにアクセス権がありません", "ExHentai（里站）": "ExHentai（アクセス制限あり）", "IP 被 E-Hentai 临时封禁，请稍后再试或更换网络": "IP は E-Hentai によって一時的にブロックされています。後でもう一度試すか、ネットワークを変更してください。", "临时": "一時的な", "亚洲": "アジア", "会员 ID，一串数字": "会員ID、数字の列", "会员 {value0}": "会員 {value0}", "历史最悠久的画廊站，标签体系完善；登录后可切换里站 ExHentai": "長い歴史と豊富なタグを持つギャラリーサイト。アクセス権のあるアカウントでログインすると ExHentai に切り替えられます", "女性": "女性", "当前热门": "現在のホットトピック", "找不到第 {value0} 页": "ページ {value0} が見つかりません", "支持标签语法：female:\"big breasts\"$、artist:xxx、language:chinese": "タグ構文：female:\"big breasts\"$、artist:xxx、language:chinese", "无效的画廊 ID：{value0}": "無効なギャラリー ID: {value0}", "昨日": "昨日", "最低评分": "最低スコア", "杂项": "その他", "没有符合条件的画廊": "一致するギャラリーがありません", "混合": "ミックス", "游戏CG": "ゲームCG", "男性": "男性", "画师CG": "ペインターCG", "画廊不存在或已被删除": "ギャラリーが存在しないか、削除されています", "画廊没有图片": "ギャラリーには写真がありません", "登录后可以访问里站 ExHentai，并解除部分画廊的访问限制。": "ログイン後、ExHentai サイトにアクセスし、一部のギャラリーへのアクセス制限を解除できます。", "私有": "プライベート", "第 {value0} 页没有图片": "ページ {value0} には画像がありません", "缺少 ipb_member_id 或 ipb_pass_hash": "ipb_member_id または ipb_pass_hash がありません", "西方": "ウェスト", "访问里站时需要": "サイト訪問時に必要", "请求间隔": "リクエスト間隔", "近一年": "ほぼ１年", "近一月": "ほぼ一ヶ月", "里站 ExHentai 需要登录且账号有访问权限": "ExHentai の利用には、アクセス権のあるアカウントでのログインが必要です", "重分类": "再分類", "间隔过短容易被临时封禁 IP": "間隔が短すぎる場合、IP が一時的に禁止される可能性があります。", "非H": "Hではない", "韩文": "韓国人"},
    "ko": {"0.2 秒（激进）": "0.2초(공격적)", "0.4 秒（推荐）": "0.4초(권장)", "0.8 秒（保守）": "0.8초(보수적)", "2 星": "별 2개", "3 星": "별 3개", "32 位十六进制字符": "16진수 문자 32개", "4 星": "별 4개", "5 星": "별 5개", "E-Hentai 只能按顺序翻页": "E-Hentai 페이지는 순서대로만 불러올 수 있습니다", "E-Hentai 图片配额已用尽（509），请稍后再试或登录后重置配额": "E-Hentai 사진 할당량이 소진되었습니다(509). 나중에 다시 시도하거나 로그인 후 할당량을 재설정하십시오.", "E-Hentai 账号": "E-Hentai 계정", "E-Hentai（表站）": "E-Hentai (공개 사이트)", "ExHentai 返回空页面：请先登录，或该账号没有里站权限": "ExHentai가 빈 페이지를 반환했습니다. 로그인하지 않았거나 계정에 접근 권한이 없습니다", "ExHentai（里站）": "ExHentai (접근 제한 사이트)", "IP 被 E-Hentai 临时封禁，请稍后再试或更换网络": "IP가 E-Hentai에 의해 일시적으로 차단되었습니다. 나중에 다시 시도하거나 네트워크를 변경하세요.", "临时": "일시적인", "亚洲": "아시아", "会员 ID，一串数字": "회원 ID, 일련의 숫자", "会员 {value0}": "회원 {value0}", "历史最悠久的画廊站，标签体系完善；登录后可切换里站 ExHentai": "오랜 역사를 가진 갤러리 사이트로 태그가 풍부합니다. 접근 권한이 있는 계정으로 로그인하면 ExHentai로 전환할 수 있습니다", "女性": "여성", "当前热门": "현재 인기 있는", "找不到第 {value0} 页": "페이지 {value0}를 찾을 수 없습니다", "支持标签语法：female:\"big breasts\"$、artist:xxx、language:chinese": "태그 구문: female:\"big breasts\"$, artist:xxx, language:chinese", "无效的画廊 ID：{value0}": "잘못된 갤러리 ID: {value0}", "昨日": "어제", "最低评分": "최저 등급", "杂项": "여러 가지 잡다한", "没有符合条件的画廊": "일치하는 갤러리가 없습니다.", "混合": "혼합", "游戏CG": "게임 CG", "男性": "남성", "画师CG": "화가 CG", "画廊不存在或已被删除": "갤러리가 존재하지 않거나 삭제되었습니다.", "画廊没有图片": "갤러리에 사진이 없습니다", "登录后可以访问里站 ExHentai，并解除部分画廊的访问限制。": "로그인한 후 ExHentai 사이트에 액세스하고 일부 갤러리에 대한 액세스 제한을 제거할 수 있습니다.", "私有": "사적인", "第 {value0} 页没有图片": "페이지 {value0}에 이미지가 없습니다.", "缺少 ipb_member_id 或 ipb_pass_hash": "ipb_member_id 또는 ipb_pass_hash 누락", "西方": "서쪽", "访问里站时需要": "사이트 접속 시 필수", "请求间隔": "요청 간격", "近一年": "거의 1년", "近一月": "거의 한 달", "里站 ExHentai 需要登录且账号有访问权限": "ExHentai를 이용하려면 접근 권한이 있는 계정으로 로그인해야 합니다", "重分类": "재분류", "间隔过短容易被临时封禁 IP": "간격이 너무 짧을 경우 해당 IP가 일시적으로 차단될 수 있습니다.", "非H": "H 아님", "韩文": "한국인"},
    "en": {"0.2 秒（激进）": "0.2 seconds (aggressive)", "0.4 秒（推荐）": "0.4 seconds (recommended)", "0.8 秒（保守）": "0.8 seconds (conservative)", "2 星": "2 stars", "3 星": "3 stars", "32 位十六进制字符": "32-bit hexadecimal characters", "4 星": "4 stars", "5 星": "5 stars", "E-Hentai 只能按顺序翻页": "E-Hentai pages can only be loaded sequentially", "E-Hentai 图片配额已用尽（509），请稍后再试或登录后重置配额": "E-Hentai picture quota has been exhausted (509), please try again later or reset the quota after logging in", "E-Hentai 账号": "E-Hentai account", "E-Hentai（表站）": "E-Hentai (public site)", "ExHentai 返回空页面：请先登录，或该账号没有里站权限": "ExHentai returned an empty page: sign in first, or check that your account has access", "ExHentai（里站）": "ExHentai (restricted site)", "IP 被 E-Hentai 临时封禁，请稍后再试或更换网络": "The IP is temporarily blocked by E-Hentai, please try again later or change the network", "临时": "Temporary", "亚洲": "Asia", "会员 ID，一串数字": "Member ID, a string of numbers", "会员 {value0}": "Member {value0}", "历史最悠久的画廊站，标签体系完善；登录后可切换里站 ExHentai": "A long-established gallery site with extensive tags; sign in to switch to ExHentai if your account has access", "女性": "Female", "当前热门": "Current hot topics", "找不到第 {value0} 页": "Page {value0} not found", "支持标签语法：female:\"big breasts\"$、artist:xxx、language:chinese": "Tag syntax: female:\"big breasts\"$, artist:xxx, language:chinese", "无效的画廊 ID：{value0}": "Invalid gallery ID: {value0}", "昨日": "Yesterday", "最低评分": "lowest score", "杂项": "Miscellaneous", "没有符合条件的画廊": "No matching galleries", "混合": "Mix", "游戏CG": "Game CG", "男性": "Male", "画师CG": "Painter CG", "画廊不存在或已被删除": "The gallery does not exist or has been deleted", "画廊没有图片": "There are no pictures in the gallery", "登录后可以访问里站 ExHentai，并解除部分画廊的访问限制。": "After logging in, you can access ExHentai, and lift access restrictions on some galleries.", "私有": "Private", "第 {value0} 页没有图片": "Page {value0} has no picture", "缺少 ipb_member_id 或 ipb_pass_hash": "Missing ipb_member_id or ipb_pass_hash", "西方": "West", "访问里站时需要": "Needed when visiting the site", "请求间隔": "Request interval", "近一年": "Nearly one year", "近一月": "Nearly one month", "里站 ExHentai 需要登录且账号有访问权限": "ExHentai requires sign-in with an account that has access permission", "重分类": "Reclassification", "间隔过短容易被临时封禁 IP": "If the interval is too short, the IP will be temporarily blocked.", "非H": "Not H", "韩文": "Korean"},
    "es": {"0.2 秒（激进）": "0,2 segundos (agresivo)", "0.4 秒（推荐）": "0,4 segundos (recomendado)", "0.8 秒（保守）": "0,8 segundos (conservador)", "2 星": "2 estrellas", "3 星": "3 estrellas", "32 位十六进制字符": "Caracteres hexadecimales de 32 bits", "4 星": "4 estrellas", "5 星": "5 estrellas", "E-Hentai 只能按顺序翻页": "Las páginas de E-Hentai solo se pueden cargar en orden", "E-Hentai 图片配额已用尽（509），请稍后再试或登录后重置配额": "La cuota de imágenes E-Hentai se ha agotado (509), inténtelo de nuevo más tarde o restablezca la cuota después de iniciar sesión", "E-Hentai 账号": "Cuenta de E-Hentai", "E-Hentai（表站）": "E-Hentai (sitio público)", "ExHentai 返回空页面：请先登录，或该账号没有里站权限": "ExHentai devolvió una página vacía: inicia sesión o comprueba los permisos de tu cuenta", "ExHentai（里站）": "ExHentai (acceso restringido)", "IP 被 E-Hentai 临时封禁，请稍后再试或更换网络": "La IP está bloqueada temporalmente por E-Hentai, inténtelo nuevamente más tarde o cambie la red", "临时": "Temporal", "亚洲": "Asia", "会员 ID，一串数字": "ID de miembro, una cadena de números", "会员 {value0}": "Miembro {value0}", "历史最悠久的画廊站，标签体系完善；登录后可切换里站 ExHentai": "Sitio de galerías de larga trayectoria con etiquetas detalladas; inicia sesión para cambiar a ExHentai si tu cuenta tiene acceso", "女性": "Mujer", "当前热门": "Temas candentes actuales", "找不到第 {value0} 页": "Página {value0} no encontrada", "支持标签语法：female:\"big breasts\"$、artist:xxx、language:chinese": "Sintaxis de etiquetas: female:\"big breasts\"$, artist:xxx, language:chinese", "无效的画廊 ID：{value0}": "ID de galería no válida: {value0}", "昨日": "Ayer", "最低评分": "puntuación más baja", "杂项": "Varios", "没有符合条件的画廊": "No hay galerías coincidentes", "混合": "Mezclar", "游戏CG": "Juego CG", "男性": "Masculino", "画师CG": "Pintor CG", "画廊不存在或已被删除": "La galería no existe o ha sido eliminada", "画廊没有图片": "No hay imágenes en la galería.", "登录后可以访问里站 ExHentai，并解除部分画廊的访问限制。": "Después de iniciar sesión, puede acceder a ExHentai y eliminar las restricciones de acceso en algunas galerías.", "私有": "Privado", "第 {value0} 页没有图片": "La página {value0} no tiene imagen", "缺少 ipb_member_id 或 ipb_pass_hash": "Falta ipb_member_id o ipb_pass_hash", "西方": "Oeste", "访问里站时需要": "Necesario al visitar el sitio", "请求间隔": "Intervalo de solicitud", "近一年": "Casi un año", "近一月": "Casi un mes", "里站 ExHentai 需要登录且账号有访问权限": "ExHentai requiere iniciar sesión con una cuenta que tenga permiso de acceso", "重分类": "Reclasificación", "间隔过短容易被临时封禁 IP": "Si el intervalo es demasiado corto, la IP se bloqueará temporalmente.", "非H": "No H", "韩文": "coreano"},
    "ru": {"0.2 秒（激进）": "0,2 секунды (агрессивный)", "0.4 秒（推荐）": "0,4 секунды (рекомендуется)", "0.8 秒（保守）": "0,8 секунды (консервативный)", "2 星": "2 звезды", "3 星": "3 звезды", "32 位十六进制字符": "32-битные шестнадцатеричные символы", "4 星": "4 звезды", "5 星": "5 звезд", "E-Hentai 只能按顺序翻页": "Страницы E-Hentai можно загружать только последовательно", "E-Hentai 图片配额已用尽（509），请稍后再试或登录后重置配额": "Квота изображений E-Hentai исчерпана (509), повторите попытку позже или сбросьте квоту после входа в систему.", "E-Hentai 账号": "Аккаунт E-Hentai", "E-Hentai（表站）": "E-Hentai (открытый сайт)", "ExHentai 返回空页面：请先登录，或该账号没有里站权限": "ExHentai вернул пустую страницу: войдите в аккаунт или проверьте разрешение на доступ", "ExHentai（里站）": "ExHentai (ограниченный доступ)", "IP 被 E-Hentai 临时封禁，请稍后再试或更换网络": "IP-адрес временно заблокирован E-Hentai, повторите попытку позже или измените сеть.", "临时": "Временный", "亚洲": "Азия", "会员 ID，一串数字": "Идентификатор участника, строка цифр.", "会员 {value0}": "Участник {value0}", "历史最悠久的画廊站，标签体系完善；登录后可切换里站 ExHentai": "Галерея с долгой историей и развитой системой тегов; после входа можно перейти на ExHentai при наличии доступа", "女性": "Женский", "当前热门": "Текущая популярность", "找不到第 {value0} 页": "Страница {value0} не найдена", "支持标签语法：female:\"big breasts\"$、artist:xxx、language:chinese": "Синтаксис тегов: female:\"big breasts\"$, artist:xxx, language:chinese", "无效的画廊 ID：{value0}": "Неверный идентификатор галереи: {value0}.", "昨日": "Вчера", "最低评分": "самый низкий балл", "杂项": "Разное", "没有符合条件的画廊": "Нет подходящих галерей.", "混合": "Микс", "游戏CG": "Игровая компьютерная графика", "男性": "Мужчина", "画师CG": "Художник компьютерной графики", "画廊不存在或已被删除": "Галерея не существует или была удалена", "画廊没有图片": "В галерее нет фотографий", "登录后可以访问里站 ExHentai，并解除部分画廊的访问限制。": "После входа в систему вы можете получить доступ к ExHentai и снять ограничения доступа к некоторым галереям.", "私有": "Частное", "第 {value0} 页没有图片": "Страница {value0} не имеет изображения", "缺少 ipb_member_id 或 ipb_pass_hash": "Отсутствует ipb_member_id или ipb_pass_hash.", "西方": "Запад", "访问里站时需要": "Требуется при посещении сайта", "请求间隔": "Интервал запроса", "近一年": "Почти год", "近一月": "Почти месяц", "里站 ExHentai 需要登录且账号有访问权限": "Для ExHentai необходимо войти в аккаунт с разрешением на доступ", "重分类": "Реклассификация", "间隔过短容易被临时封禁 IP": "Если интервал слишком короткий, IP будет временно заблокирован.", "非H": "Не Н", "韩文": "Корейский"},
    "ar": {"0.2 秒（激进）": "0.2 ثانية (عدوانية)", "0.4 秒（推荐）": "0.4 ثانية (مستحسن)", "0.8 秒（保守）": "0.8 ثانية (محافظ)", "2 星": "نجمتان", "3 星": "3 نجوم", "32 位十六进制字符": "أحرف سداسية عشرية 32 بت", "4 星": "4 نجوم", "5 星": "5 نجوم", "E-Hentai 只能按顺序翻页": "يمكن تحميل صفحات E-Hentai بالترتيب فقط", "E-Hentai 图片配额已用尽（509），请稍后再试或登录后重置配额": "تم استنفاد حصة صور E-Hentai (509)، يرجى المحاولة مرة أخرى لاحقًا أو إعادة ضبط الحصة بعد تسجيل الدخول", "E-Hentai 账号": "حساب E-Hentai", "E-Hentai（表站）": "E-Hentai (الموقع العام)", "ExHentai 返回空页面：请先登录，或该账号没有里站权限": "أعاد ExHentai صفحة فارغة: سجّل الدخول أولًا أو تحقق من صلاحية وصول حسابك", "ExHentai（里站）": "ExHentai (وصول مقيّد)", "IP 被 E-Hentai 临时封禁，请稍后再试或更换网络": "تم حظر عنوان IP مؤقتًا بواسطة E-Hentai، يرجى المحاولة مرة أخرى لاحقًا أو تغيير الشبكة", "临时": "مؤقت", "亚洲": "آسيا", "会员 ID，一串数字": "معرف العضو، سلسلة من الأرقام", "会员 {value0}": "عضو {value0}", "历史最悠久的画廊站，标签体系完善；登录后可切换里站 ExHentai": "موقع معارض عريق بنظام وسوم شامل؛ سجّل الدخول للتبديل إلى ExHentai إذا كان حسابك يملك صلاحية الوصول", "女性": "أنثى", "当前热门": "الشعبية الحالية", "找不到第 {value0} 页": "الصفحة {value0} غير موجودة", "支持标签语法：female:\"big breasts\"$、artist:xxx、language:chinese": "صيغة الوسوم: female:\"big breasts\"$, artist:xxx, language:chinese", "无效的画廊 ID：{value0}": "معرف المعرض غير صالح: {value0}", "昨日": "أمس", "最低评分": "أدنى درجة", "杂项": "متنوعة", "没有符合条件的画廊": "لا توجد معارض مؤهلة", "混合": "ميكس", "游戏CG": "لعبة CG", "男性": "ذكر", "画师CG": "الرسام سي جي", "画廊不存在或已被删除": "المعرض غير موجود أو تم حذفه", "画廊没有图片": "لا توجد صور في المعرض", "登录后可以访问里站 ExHentai，并解除部分画廊的访问限制。": "بعد تسجيل الدخول، يمكنك الوصول إلى ExHentai، ورفع قيود الوصول عن بعض المعارض.", "私有": "خاص", "第 {value0} 页没有图片": "الصفحة {value0} لا تحتوي على صور", "缺少 ipb_member_id 或 ipb_pass_hash": "ipb_member_id أو ipb_pass_hash مفقود", "西方": "الغرب", "访问里站时需要": "مطلوب عند زيارة الموقع", "请求间隔": "الفاصل الزمني للطلب", "近一年": "سنة واحدة تقريبًا", "近一月": "ما يقرب من شهر واحد", "里站 ExHentai 需要登录且账号有访问权限": "يتطلب ExHentai تسجيل الدخول بحساب لديه إذن الوصول", "重分类": "إعادة التصنيف", "间隔过短容易被临时封禁 IP": "إذا كان الفاصل الزمني قصيرًا جدًا، فسيتم حظر IP مؤقتًا.", "非H": "ليس ح", "韩文": "الكورية"},
  },
  key: 'ehentai',
  name: 'E-Hentai',
  version: '0.0.23', minAppVersion: '0.13.6',
  type: 'comic',
  category: 'doujin',
  color: '#9C2A2A',
  icon: 'https://e-hentai.org/favicon.ico',
  description: '历史最悠久的画廊站，标签体系完善；登录后可切换里站 ExHentai',
  homepage: 'https://e-hentai.org',
  domains: ['e-hentai.org', 'exhentai.org'],
  language: 'multi',
  linkPatterns: ['(?:e-hentai|exhentai)\\.org/g/(\\d+/[0-9a-f]{10})'],
  idPattern: '^(\\d+)[_/ ]([0-9a-f]{10})/?$',
  idExample: '2345678/abcdef1234',
  imageHeaders: { Referer: 'https://e-hentai.org/' },
  network: { vpnHint: true },

  settings: [
    {
      key: 'site',
      type: 'select',
      label: '站点',
      description: '里站 ExHentai 需要登录且账号有访问权限',
      default: 'e-hentai',
      options: [
        { value: 'e-hentai', label: 'E-Hentai（表站）' },
        { value: 'exhentai', label: 'ExHentai（里站）' },
      ],
    },
    {
      key: 'interval',
      type: 'select',
      label: '请求间隔',
      description: '间隔过短容易被临时封禁 IP',
      default: '400',
      options: [
        { value: '200', label: '0.2 秒（激进）' },
        { value: '400', label: '0.4 秒（推荐）' },
        { value: '800', label: '0.8 秒（保守）' },
      ],
    },
  ],

  async interaction(id, req = {}) {
    if (req.value !== undefined && !['rating', 'favorite'].includes(req.type)) throw Park.error('CONFIG', '原站互动数据无效');
    const [gid, token] = this.splitId(id);
    let html = await this.page(`${this.base}/g/${gid}/${token}/`);
    const uid = /\bapiuid\s*=\s*(-?\d+)/.exec(html);
    const key = /\bapikey\s*=\s*["']([^"']+)["']/.exec(html);
    if (!uid || Number(uid[1]) < 0 || !key) throw Park.error('LOGIN_REQUIRED', '请先登录');
    let personalRating = null;
    const states = () => {
      const link = Park.html.parse(html).querySelector('#favoritelink');
      const label = link && Park.html.text(link);
      return [...(label ? [{type: 'favorite', value: !/^Add to Favorites$/i.test(label)}] : []), {type: 'rating', value: personalRating}];
    };
    // display_rating 也可能是平均分，不能把它显示为用户的评分。
    if (req.value === undefined) return states();
    if (req.type === 'favorite') {
      if (typeof req.value !== 'boolean') throw Park.error('CONFIG', '原站互动数据无效');
      const current = states().find(state => state.type === 'favorite');
      if (!current) throw Park.error('PARSE', '原站互动数据无效');
      if (current.value === req.value) return states();
      const popbase = /\bpopbase\s*=\s*["']([^"']+)["']/.exec(html);
      if (!popbase) throw Park.error('PARSE', '原站互动数据无效');
      const url = new URL(popbase[1] + 'addfav', this.base);
      const doc = Park.html.parse(await this.page(url.href));
      const form = doc.querySelector('form:has(select[name="favcat"])');
      if (!form) throw Park.error('LOGIN_REQUIRED', '请先登录');
      const action = new URL(form.getAttribute('action') || url.href, url);
      const choices = [...form.querySelectorAll('select[name="favcat"] option')].map(option => option.getAttribute('value'));
      const category = req.value ? choices.find(value => /^[0-9]$/.test(value)) : 'favdel';
      if (!category || !choices.includes(category)) throw Park.error('PARSE', '原站互动数据无效');
      const fields = {};
      for (const input of form.querySelectorAll('input[name], textarea[name]')) {
        const type = input.getAttribute('type');
        if (['radio', 'checkbox'].includes(type) && !input.hasAttribute('checked')) continue;
        fields[input.getAttribute('name')] = input.tagName.toLowerCase() === 'textarea' ? input.textContent : input.getAttribute('value') || '';
      }
      fields.favcat = category;
      await this.wait();
      const response = await this.http.post(action.href, {form: fields, headers: {Referer: url.href}});
      if (!response.ok) throw Park.error('AUTH', '原站操作未成功，请重试');
      html = await this.page(`${this.base}/g/${gid}/${token}/`);
      if (states().find(state => state.type === 'favorite')?.value !== req.value) throw Park.error('AUTH', '原站操作未成功，请重试');
      return states();
    }
    const value = req.value;
    if (typeof value !== 'number' || value < 0.5 || value > 5 || !Number.isInteger(value * 2)) {
      throw Park.error('CONFIG', '原站互动数据无效');
    }
    await this.wait();
    const res = await this.http.json(this.apiUrl, {method: 'POST', json: {
      method: 'rategallery', apiuid: Number(uid[1]), apikey: key[1], gid, token, rating: value * 2,
    }});
    if (res.login !== undefined) throw Park.error('LOGIN_REQUIRED', '请先登录');
    if (res.error || typeof res.rating_usr !== 'number' || res.rating_usr !== value) {
      throw Park.error('AUTH', '原站操作未成功，请重试');
    }
    personalRating = res.rating_usr;
    return states();
  },

  account: {
    type: 'cookies',
    title: 'E-Hentai 账号',
    hint: '登录后可以访问里站 ExHentai，并解除部分画廊的访问限制。',
    loginUrl: 'https://forums.e-hentai.org/index.php?act=Login&CODE=00',
    cookieUrl: 'https://e-hentai.org',
    requiredCookies: ['ipb_member_id', 'ipb_pass_hash'],
    fields: [
      { key: 'ipb_member_id', label: 'ipb_member_id', hint: '会员 ID，一串数字' },
      { key: 'ipb_pass_hash', label: 'ipb_pass_hash', hint: '32 位十六进制字符', secret: true },
      { key: 'igneous', label: 'igneous', hint: '访问里站时需要', secret: true, optional: true },
    ],
    async login(values) {
      const cookies = {};
      for (const k of ['ipb_member_id', 'ipb_pass_hash', 'igneous']) if (values[k]) cookies[k] = String(values[k]).trim();
      if (!cookies.ipb_member_id || !cookies.ipb_pass_hash) throw Park.error('LOGIN_REQUIRED', '缺少 ipb_member_id 或 ipb_pass_hash');
      for (const host of ['https://e-hentai.org', 'https://exhentai.org', 'https://forums.e-hentai.org']) {
        await this.cookies.set(host, cookies);
      }
      this.store.set('account', { id: cookies.ipb_member_id, igneous: !!cookies.igneous });
      return { name: `会员 ${cookies.ipb_member_id}` };
    },
    async logout() {
      for (const host of ['https://e-hentai.org', 'https://exhentai.org', 'https://forums.e-hentai.org']) {
        await this.cookies.clear(host);
      }
      this.store.set('account', null);
    },
    async status() {
      const acc = this.store.get('account');
      return acc ? { loggedIn: true, name: `会员 ${acc.id}` } : { loggedIn: false };
    },
  },

  rankings: [{ key: 'toplist', label: '排行榜', category: 'doujin', metric: '站内热度', feed: 'toplist' }],
  defaultFeed: 'toplist',
  feeds: [
    {key: 'category', label: '全部', options: browseFilters, commonFilters: {pages: {range: true}}},
    { key: 'latest', label: '最新', options: browseFilters, commonFilters: {pages: {range: true}} },
    { key: 'popular', label: '当前热门', options: columnFilters, commonFilters: {pages: {range: true}} },
    {
      key: 'toplist',
      label: '排行榜',
      options: [...columnFilters, rankingPeriod],
      commonFilters: {pages: {range: true}},
    },
  ],

  searchHint: '支持标签语法：female:"big breasts"$、artist:xxx、language:chinese',
  searchFilters: browseFilters,
  searchCommonFilters: {pages: {range: true}},
  CATEGORY_BITS: {
    Misc: 1,
    Doujinshi: 2,
    Manga: 4,
    'Artist CG': 8,
    'Game CG': 16,
    'Image Set': 32,
    Cosplay: 64,
    'Asian Porn': 128,
    'Non-H': 256,
    Western: 512,
  },
  CATEGORY_LABELS: {
    Doujinshi: ['同人志', '#9E2720'],
    Manga: ['漫画', '#DB6C24'],
    'Artist CG': ['画师CG', '#D38F1D'],
    'Game CG': ['游戏CG', '#617C63'],
    Western: ['西方', '#AB9F60'],
    'Non-H': ['非H', '#5FA9CF'],
    'Image Set': ['图集', '#325CA2'],
    Cosplay: ['Cosplay', '#6A32A2'],
    'Asian Porn': ['亚洲', '#A23282'],
    Misc: ['杂项', '#777777'],
    'Private': ['私有', '#777777'],
  },
  LANGUAGE_LABELS: { chinese: '中文', japanese: '日文', english: '英文', korean: '韩文' },
  NAMESPACES: [
    ['language', '语言'],
    ['parody', '原作'],
    ['character', '角色'],
    ['artist', '作者'],
    ['group', '社团'],
    ['cosplayer', 'Coser'],
    ['female', '女性'],
    ['male', '男性'],
    ['mixed', '混合'],
    ['other', '其他'],
    ['reclass', '重分类'],
    ['temp', '临时'],
  ],

  init() {
    this.wait = Park.utils.rateLimiter(Number(this.config.interval) || 400);
    this.galleries = Park.utils.lruMap(30); // origin/gid/token → thumbnail state
    this.showkeys = Park.utils.lruMap(30);
    this.showkeyRequests = new Map();
    this.nls = Park.utils.lruMap(500);
  },

  onSettingsChanged() {
    this.init();
  },

  get base() {
    return this.config.site === 'exhentai' ? 'https://exhentai.org' : 'https://e-hentai.org';
  },

  get apiUrl() {
    return this.config.site === 'exhentai' ? 'https://exhentai.org/api.php' : 'https://api.e-hentai.org/api.php';
  },

  checkResponse(res) {
    const body = String(res.body || '');
    if (body.includes('Your IP address has been temporarily banned')) {
      throw Park.error('BLOCKED', 'IP 被 E-Hentai 临时封禁，请稍后再试或更换网络');
    }
    if (res.status === 404 || /Key missing, or incorrect key provided|This gallery has been removed/.test(body)) {
      throw Park.error('NOT_FOUND', '画廊不存在或已被删除');
    }
    if (!res.ok) throw Park.error('HTTP', 'HTTP {status}', { params: {status: res.status}, status: res.status });
    if (!body.trim()) {
      throw Park.error('LOGIN_REQUIRED', 'ExHentai 返回空页面：请先登录，或该账号没有里站权限');
    }
    return body;
  },

  async page(url, params, headers) {
    await this.wait();
    return this.checkResponse(await this.http.get(url, { params, headers }));
  },

  async ensureNoWarning(base = this.base) {
    if (!(this.nwSet instanceof Set)) this.nwSet = new Set();
    if (this.nwSet.has(base)) return;
    await this.cookies.set(base, { nw: '1' });
    this.nwSet.add(base);
  },

  parseListing(html) {
    const seen = new Set();
    const pairs = [];
    const re = /\/g\/(\d+)\/([0-9a-f]{10})/g;
    let m;
    while ((m = re.exec(html))) {
      if (!seen.has(m[1])) {
        seen.add(m[1]);
        pairs.push([Number(m[1]), m[2]]);
      }
    }
    const next = /id="unext"\s+href="[^"]*?(?:[?&]|&amp;)next=(\d+)/.exec(html);
    const found = /Found(?: about)? ([\d,]+) results?/.exec(html);
    return {
      pairs,
      next: next ? next[1] : null,
      total: found ? Park.utils.toInt(found[1]) : null,
    };
  },

  async gdata(pairs, base = this.base) {
    const out = [];
    for (let i = 0; i < pairs.length; i += 25) {
      await this.wait();
      const res = await this.http.post(base === 'https://exhentai.org' ? base + '/api.php' : 'https://api.e-hentai.org/api.php', {
        method: 'POST',
        readOnly: true,
        json: { method: 'gdata', gidlist: pairs.slice(i, i + 25), namespace: 1 },
      });
      this.checkResponse(res);
      const data = res.json();
      for (const meta of data.gmetadata || []) if (!meta.error) out.push(meta);
    }
    const order = new Map(pairs.map(([gid], i) => [gid, i]));
    return out.sort((a, b) => order.get(a.gid) - order.get(b.gid));
  },

  thumb(url) {
    return String(url || '').replace('s.exhentai.org', 'ehgt.org');
  },

  tagGroups(tags) {
    const groups = {};
    for (const raw of tags || []) {
      const t = String(raw);
      const idx = t.indexOf(':');
      const ns = idx > 0 ? t.slice(0, idx) : 'misc';
      const name = idx > 0 ? t.slice(idx + 1) : t;
      (groups[ns] = groups[ns] || []).push(name);
    }
    return groups;
  },

  toItem(meta) {
    const groups = this.tagGroups(meta.tags);
    const lang = (groups.language || []).find((l) => l !== 'translated' && l !== 'rewrite') || '';
    const cat = this.CATEGORY_LABELS[meta.category] || [meta.category, '#777777'];
    return {
      id: `${meta.gid}/${meta.token}`,
      title: Park.html.unescape(meta.title),
      subtitle: Park.html.unescape(meta.title_jpn || ''),
      authors: (groups.artist || []).concat(groups.group || []),
      uploader: Park.html.unescape(meta.uploader || ''),
      cover: this.thumb(meta.thumb),
      pages: Number(meta.filecount) || 0,
      rating: Park.utils.toFloat(meta.rating),
      language: this.LANGUAGE_LABELS[lang] || lang,
      category: cat[0],
      badgeColor: cat[1],
      uploaded: Park.utils.formatDate(meta.posted),
      tags: (meta.tags || []).map(String),
    };
  },

  async listPage(url, params, page, filters, common) {
    await this.ensureNoWarning();
    const listing = this.parseListing(await this.page(url, params));
    const metas = await this.gdata(listing.pairs);
    return {
      items: metas.filter(m => !filters || matchesColumn(m, filters, common)).map((m) => this.toItem(m)),
      page,
      totalPages: !filters && listing.total ? Math.ceil(listing.total / 25) : null,
      total: filters ? null : listing.total,
      hasNext: !!listing.next || (url.includes('/toplist.php') && listing.pairs.length > 0 && page < 200),
      cursor: listing.next,
    };
  },

  async feed(key, req) {
    if (key === 'category') return this.search({keyword: '', page: req.page, cursor: req.cursor, filters: req.options || {}, common: req.common});
    const page = Math.max(1, req.page || 1);
    if (key === 'popular') {
      const res = await this.listPage(`${this.base}/popular`, null, 1, req.options || {}, req.common);
      return Object.assign(res, { hasNext: false, cursor: null, totalPages: 1 });
    }
    if (key === 'toplist') {
      const tl = (req.options && req.options.period) || '15';
      const params = { tl };
      if (page > 1) params.p = String(page - 1);
      const res = await this.listPage('https://e-hentai.org/toplist.php', params, page, req.options || {}, req.common);
      return Object.assign(res, { hasNext: res.hasNext && page < 200, cursor: null, totalPages: 200 });
    }
    return this.search({ keyword: '', page, cursor: req.cursor, filters: req.options || {}, common: req.common });
  },

  searchParams(req) {
    const f = req.filters || {};
    const common = req.common || {};
    const params = {};
    const words = [String(req.keyword || '').trim()];
    if (f.language && !/language:/i.test(words[0])) words.push(`language:${f.language}`);
    const uploader = String(f.uploader || '').trim().replace(/["\\]/g, '');
    if (uploader) words.push(`uploader:"${uploader}"`);
    const search = words.filter(Boolean).join(' ');
    if (search) params.f_search = search;
    const cats = Array.isArray(f.categories) ? f.categories : f.categories ? [f.categories] : [];
    if (cats.length) {
      let mask = 1023;
      for (const c of cats) mask &= ~(this.CATEGORY_BITS[c] || 0);
      params.f_cats = String(mask);
    }
    const rating = minimumRating(f);
    if (rating >= 2) Object.assign(params, { advsearch: '1', f_srdd: String(Math.floor(Math.min(rating, 5))) });
    for (const [bound, param] of [['min', 'f_spf'], ['max', 'f_spt']]) {
      if (common.pages?.[bound] !== undefined) {
        params.advsearch = '1';
        params[param] = String(common.pages[bound]);
      }
    }
    for (const [key, param] of [['torrent', 'f_sto'], ['expunged', 'f_sh'],
      ['disableLanguage', 'f_sfl'], ['disableUploader', 'f_sfu'], ['disableTags', 'f_sft']]) {
      if (f[key] === true) { params.advsearch = '1'; params[param] = 'on'; }
    }
    return params;
  },

  async searchSuggestions(keyword, context = {}) {
    keyword = String(keyword || '').trim();
    if (!keyword) return [];
    const token = /(?:^|\s)(-?(?:[a-z]+:)?(?:"[^"]*"?\$?|[^\s"]*))$/i.exec(keyword);
    if (!token || !token[1]) return [];
    const start = keyword.length - token[1].length;
    const negative = token[1].startsWith('-');
    const text = token[1].replace(/^-/, '').replace(/["$]/g, '');
    const dictionary = Array.isArray(context.dictionary) ? context.dictionary : [];
    const local = dictionary.map(t => ({appendable: true, keyword: keyword.slice(0, start) + (negative ? '-' : '') + (t.namespace ? t.namespace + ':' : '') + '"' + t.name + '"$', label: (t.namespace ? t.namespace + ':' : '') + t.name, subtitle: t.translation || ''}));
    // 原站联想不检索本地译名；本地命中无需等待网络或登录验证。
    if (local.length) return local;
    await this.wait();
    const response = await this.http.post(this.apiUrl, {
      readOnly: true,
      json: { method: 'tagsuggest', text },
    });
    if (!response.ok) throw Park.error('HTTP', 'HTTP {status}', { params: { status: response.status }, status: response.status });
    let data;
    try { data = JSON.parse(response.body); } catch (_) { throw Park.error('PARSE', '媒体数据无效'); }
    if (!data?.tags || typeof data.tags !== 'object') throw Park.error('PARSE', '媒体数据无效');
    return Object.values(data.tags).filter(t => typeof t.ns === 'string' && typeof t.tn === 'string').slice(0, 10)
      .map(t => ({ appendable: true, keyword: keyword.slice(0, start) + (negative ? '-' : '') + t.ns + ':"' + t.tn + '"$', label: t.ns + ':' + t.tn, subtitle: '' }));
  },

  async search(req) {
    const page = Math.max(1, req.page || 1);
    const params = this.searchParams(req);
    if (page > 1 && !req.cursor) {
      throw Park.error('UNSUPPORTED', 'E-Hentai 只能按顺序翻页');
    }
    if (req.cursor) params.next = String(req.cursor);
    const minimum = minimumRating(req.filters);
    const localRating = minimum > 0 && (minimum < 2 || !Number.isInteger(minimum));
    return this.listPage(`${this.base}/`, params, page, localRating ? {minRating: minimum} : null);
  },

  contentUrl(value) {
    try {
      const url = new URL(String(value));
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port ||
          !['e-hentai.org', 'exhentai.org'].includes(url.hostname)) return null;
      url.protocol = 'https:';
      return url;
    } catch (_) { return null; }
  },

  resolveContentLink(value) {
    const url = this.contentUrl(value);
    if (!url) return null;
    if (/^\/g\/\d+\/[0-9a-f]{10}\/?$/.test(url.pathname))
      return {type: 'work', id: url.origin + url.pathname.replace(/\/?$/, '/')};
    if (url.pathname === '/' || /^\/tag\/[^/]+(?:\/\d+)?\/?$/.test(url.pathname)) {
      // Read-only listing paths; reject query parameters used by account/write routes.
      const allowed = /^(?:f_[a-z_]+|advsearch|next|prev|seek|range|page)$/;
      if ([...url.searchParams.keys()].some(key => !allowed.test(key))) return {type: 'external', url: url.href};
      url.hash = '';
      return {type: 'search', url: url.href};
    }
    return {type: 'external', url: url.href};
  },

  async searchLink(value, req = {}) {
    const target = this.resolveContentLink(value);
    if (target?.type !== 'search') throw Park.error('CONFIG', '站点链接无效');
    const url = new URL(target.url), page = Math.max(1, Math.floor(Number(req.page) || 1));
    if (page > 1 && !req.cursor) throw Park.error('UNSUPPORTED', 'E-Hentai 只能按顺序翻页');
    if (req.cursor) {
      if (!/^\d+$/.test(String(req.cursor))) throw Park.error('CONFIG', '分页链接无效');
      url.searchParams.delete('prev'); url.searchParams.delete('page');
      url.searchParams.set('next', String(req.cursor));
    }
    await this.ensureNoWarning(url.origin);
    const listing = this.parseListing(await this.page(url.href));
    const metas = await this.gdata(listing.pairs, url.origin);
    return {items: metas.map(meta => ({...this.toItem(meta), id: `${url.origin}/g/${meta.gid}/${meta.token}/`,
      url: `${url.origin}/g/${meta.gid}/${meta.token}/`})), page, total: listing.total,
      hasNext: !!listing.next, cursor: listing.next};
  },

  async comments(id, req = {}) {
    if (req.parentId || Number(req.page) > 1) return {items: [], hasNext: false};
    const [gid, token, base] = this.splitId(id), url = `${base}/g/${gid}/${token}/`;
    await this.ensureNoWarning(base);
    const doc = Park.html.parse(await this.page(url, {hc: '1'}));
    if (!doc.querySelector('#cdiv')) throw Park.error('PARSE', '评论数据无效');
    const items = [...doc.querySelectorAll('#cdiv .c1')].map(row => {
      const content = row.querySelector('.c6'), author = row.querySelector('.c3 a'),
        commentId = (content?.getAttribute('id') || row.getAttribute('id') || '').match(/\d+/)?.[0];
      if (!commentId || !content) throw Park.error('PARSE', '评论数据无效');
      const score = Park.html.text(row.querySelector('.c5'));
      return {id: commentId, author: {name: Park.html.text(author), url: author?.getAttribute('href')},
        body: Park.comments.html(content.innerHTML, url),
        date: Park.html.text(row.querySelector('.c3')).replace(/Posted on\s*/i, '').split(' by:')[0].trim(),
        likes: Number(score.match(/-?\d+/)?.[0]) || 0};
    }).filter(c => c.body.length);
    return {items, hasNext: false};
  },

  async random(req) {
    // gid grows over time: jump to a random cursor between the newest and oldest galleries.
    const params = this.searchParams(req || {});
    await this.ensureNoWarning();
    const newest = this.parseListing(await this.page(`${this.base}/`, params));
    if (!newest.pairs.length) throw Park.error('NOT_FOUND', '没有符合条件的画廊');
    let pairs = newest.pairs;
    if (newest.next) {
      const oldest = this.parseListing(await this.page(`${this.base}/`, Object.assign({}, params, { prev: '1' })));
      const low = Math.min(...(oldest.pairs.length ? oldest.pairs : pairs).map((p) => p[0]));
      const high = Math.max(...pairs.map((p) => p[0]));
      if (high > low) {
        const cursor = low + 1 + Math.floor(Math.random() * (high - low));
        const jumped = this.parseListing(await this.page(`${this.base}/`, Object.assign({}, params, { next: String(cursor) })));
        if (jumped.pairs.length) pairs = jumped.pairs;
      }
    }
    const pick = pairs[Math.floor(Math.random() * pairs.length)];
    return `${pick[0]}/${pick[1]}`;
  },

  splitId(id) {
    const url = this.contentUrl(id);
    const m = url ? /^\/g\/(\d+)\/([0-9a-f]{10})\/?$/.exec(url.pathname) : /^(\d+)[_/ ]([0-9a-f]{10})\/?$/.exec(String(id));
    if (!m) throw Park.error('NOT_FOUND', '无效的画廊 ID：{value0}', { params: {value0: id} });
    return [Number(m[1]), m[2], url ? url.origin : this.base];
  },

  /** Parses one gallery thumbnail page: page links and (sprite) thumbnails keyed by 0-based index. */
  parseGalleryPage(html, gid) {
    const doc = Park.html.parse(html);
    const entries = [];
    for (const a of doc.querySelectorAll('#gdt a')) {
      const href = a.getAttribute('href') || '';
      const m = new RegExp(`/s/[0-9a-f]{10}/${gid}-(\\d+)`).exec(href);
      if (!m) continue;
      const div = a.querySelector('div[style]');
      const img = a.querySelector('img');
      let thumb = null;
      if (div) {
        const style = div.getAttribute('style') || '';
        const url = /url\(([^)]+)\)/.exec(style);
        const w = /width:\s*(\d+)px/.exec(style);
        const h = /height:\s*(\d+)px/.exec(style);
        const pos = /\)\s*(-?\d+)(?:px)?\s+(-?\d+)(?:px)?/.exec(style);
        if (url) {
          thumb = {
            url: url[1],
            width: w ? Number(w[1]) : null,
            height: h ? Number(h[1]) : null,
            offsetX: pos ? -Number(pos[1]) : 0,
            offsetY: pos ? -Number(pos[2]) : 0,
          };
        }
      } else if (img) {
        thumb = { url: img.getAttribute('src') || '' };
      }
      entries.push({ index: Number(m[1]) - 1, link: href, thumb });
    }
    const pageNums = [...doc.querySelectorAll('table.ptt td a')].map((a) => Number(a.textContent)).filter((n) => n > 0);
    return { entries, thumbPages: pageNums.length ? Math.max(...pageNums) : 1, doc };
  },

  async galleryPage(gid, token, p, base = this.base) {
    const key = `${base}/${gid}/${token}`;
    let state = this.galleries.get(key);
    if (!state) {
      state = { links: new Map(), thumbs: new Map(), loaded: new Set(), pending: new Map(), perPage: 0, thumbPages: 1 };
      this.galleries.set(key, state);
    }
    if (state.loaded.has(p)) return state;
    if (!state.pending.has(p)) {
      state.pending.set(p, (async () => {
        await this.ensureNoWarning(base);
        const html = await this.page(`${base}/g/${gid}/${token}/`, p ? { p: String(p) } : null);
        const parsed = this.parseGalleryPage(html, gid);
        // HTTP 成功不代表画廊有效；不能把拦截页缓存为已完成，导致继续下载永远复用坏状态。
        if (!parsed.entries.length) throw Park.error('PARSE', '媒体数据无效');
        for (const e of parsed.entries) {
          state.links.set(e.index, e.link);
          if (e.thumb) state.thumbs.set(e.index, e.thumb);
        }
        if (p === 0) {
          state.perPage = parsed.entries.length || 20;
          state.thumbPages = parsed.thumbPages;
          state.doc = parsed.doc;
        }
        state.loaded.add(p);
        return state;
      })().finally(() => state.pending.delete(p)));
    }
    return state.pending.get(p);
  },

  async detail(id) {
    const [gid, token, base] = this.splitId(id);
    const [metas, state] = await Promise.all([this.gdata([[gid, token]], base), this.galleryPage(gid, token, 0, base)]);
    const meta = metas[0];
    if (!meta) throw Park.error('NOT_FOUND', '画廊不存在或已被删除');
    const item = this.toItem(meta);
    const groups = this.tagGroups(meta.tags);
    const known = new Set(this.NAMESPACES.map(([ns]) => ns));
    const tags = this.NAMESPACES.filter(([ns]) => groups[ns])
      .concat(Object.keys(groups).filter((ns) => !known.has(ns)).map((ns) => [ns, ns]))
      .map(([ns, label]) => ({
        namespace: ns,
        label,
        tags: groups[ns].map((name) => {
          const keyword = `${ns}:"${name}$"`;
          const searchTerm = /^[a-z]+$/.test(ns) && !/["\\$*%]/.test(name) ? keyword : undefined;
          return { name, keyword, searchTerm };
        }),
      }));
    const thumbs = [];
    for (let i = 0; i < state.perPage && i < item.pages; i++) thumbs.push(state.thumbs.get(i) || null);
    return Object.assign(item, {
      id: this.contentUrl(id) ? `${base}/g/${gid}/${token}/` : item.id,
      url: `${base}/g/${gid}/${token}/`,
      authors: (groups.artist || []).concat(groups.group || []),
      uploader: Park.html.unescape(meta.uploader || ''),
      size: meta.filesize ? `${(meta.filesize / 1048576).toFixed(1)} MB` : '',
      expunged: !!meta.expunged,
      tagSearchMaxTerms: 5, tagSearchMaxLength: 200,
      tags,
      chapters: null,
      thumbnails: thumbs.filter(Boolean),
      thumbnailsTotal: item.pages,
    });
  },

  /** Thumbnails for the preview grid, one gallery thumbnail page at a time. */
  async thumbnails(id, page) {
    const [gid, token, base] = this.splitId(id);
    const first = await this.galleryPage(gid, token, 0, base);
    const p = Math.max(0, Number(page) || 0);
    const state = p === 0 ? first : await this.galleryPage(gid, token, p, base);
    const start = p * state.perPage;
    const list = [];
    for (let i = start; i < start + state.perPage; i++) {
      if (state.thumbs.has(i)) list.push(Object.assign({ index: i }, state.thumbs.get(i)));
    }
    return { thumbnails: list, page: p, hasNext: p + 1 < state.thumbPages };
  },

  async chapter(id) {
    const [gid, token, base] = this.splitId(id);
    const state = await this.galleryPage(gid, token, 0, base);
    // 下载只需要画廊页数，不再依赖额外的元数据 API；恢复时同样复用缩略图状态。
    const lengthRow = [...state.doc.querySelectorAll('#gdd tr')].find(row =>
      /^Length:\s*$/.test(row.querySelector('.gdt1')?.textContent.trim() || ''));
    if (!lengthRow) throw Park.error('PARSE', '媒体数据无效');
    const count = Number((lengthRow?.querySelector('.gdt2')?.textContent || '').replace(/,/g, '').match(/(\d+)\s+pages?\b/)?.[1]);
    if (!count) throw Park.error('NOT_FOUND', '画廊没有图片');
    // Images are resolved lazily one page at a time by resolveImage.
    return { pages: Array.from({ length: count }, (_, i) => ({ token: String(i) })) };
  },

  async pageLink(gid, token, index, base = this.base) {
    const first = await this.galleryPage(gid, token, 0, base);
    if (!first.links.has(index)) await this.galleryPage(gid, token, Math.floor(index / (first.perPage || 20)), base);
    const link = first.links.get(index);
    if (!link) throw Park.error('NOT_FOUND', '找不到第 {value0} 页', { params: {value0: index + 1} });
    return link;
  },

  parseSinglePage(html) {
    const img = /<img id="img" src="([^"]+)"[^>]*?(?:style="width:(\d+)px;height:(\d+)px")?/.exec(html);
    const nl = /nl\('([^']+)'\)/.exec(html);
    const showkey = /showkey\s*=\s*"([^"]+)"/.exec(html);
    return {
      url: img ? Park.html.unescape(img[1]) : '',
      width: img && img[2] ? Number(img[2]) : null,
      height: img && img[3] ? Number(img[3]) : null,
      nl: nl ? nl[1] : null,
      showkey: showkey ? showkey[1] : null,
    };
  },

  async resolveImage(req) {
    const [gid, token, base] = this.splitId(req.id);
    const index = Number(req.token !== undefined ? req.token : req.index);
    const link = await this.pageLink(gid, token, index, base);
    const galleryKey = `${base}/${gid}/${token}`, nlKey = `${galleryKey}-${index}`;
    const pageHeaders = { Referer: `${base}/g/${gid}/${token}/` };
    let result;
    // 首批并发页共享一次 showkey 初始化，后续直接使用 showpage API。
    if (!this.showkeys.has(galleryKey) && !(req.retry > 0)) {
      if (!this.showkeyRequests.has(galleryKey)) {
        this.showkeyRequests.set(galleryKey, (async () => {
          const parsed = this.parseSinglePage(await this.page(link, null, pageHeaders));
          if (parsed.showkey) this.showkeys.set(galleryKey, parsed.showkey);
          return { index, parsed };
        })().finally(() => this.showkeyRequests.delete(galleryKey)));
      }
      const initial = await this.showkeyRequests.get(galleryKey);
      if (initial.index === index) result = initial.parsed;
    }
    const showkey = this.showkeys.get(galleryKey);
    if (req.retry > 0 && this.nls.get(nlKey)) {
      result = this.parseSinglePage(await this.page(link, { nl: this.nls.get(nlKey) }, pageHeaders));
    } else if (!result && showkey) {
      await this.wait();
      const imgkey = /\/s\/([0-9a-f]{10})\//.exec(link)[1];
      const previous = index > 0 ? await this.pageLink(gid, token, index - 1, base) : link;
      const res = await this.http.post(base === 'https://exhentai.org' ? base + '/api.php' : 'https://api.e-hentai.org/api.php', {
        readOnly: true,
        json: { method: 'showpage', gid, page: index + 1, imgkey, showkey },
        headers: { Origin: base, Referer: previous },
      });
      this.checkResponse(res);
      let data;
      try {
        data = res.json();
      } catch (error) {
        if (error.code !== 'PARSE') throw error;
      }
      if (data && typeof data === 'object') {
        const parsed = this.parseSinglePage(`${data.i3 || ''}${data.i6 || ''}`);
        if (parsed.url) result = Object.assign(parsed, { width: Number(data.x) || null, height: Number(data.y) || null });
      }
      if (!result) {
        // showkey 随会话失效；重新读取原图片页并更新 key，避免继续下载反复复用旧 key。
        this.showkeys.delete(galleryKey);
        result = this.parseSinglePage(await this.page(link, null, pageHeaders));
      }
    } else if (!result) {
      result = this.parseSinglePage(await this.page(link, null, pageHeaders));
    }
    if (result.showkey) this.showkeys.set(galleryKey, result.showkey);
    if (result.nl) this.nls.set(nlKey, result.nl);
    if (!result.url) throw Park.error('PARSE', '第 {value0} 页没有图片', { params: {value0: index + 1} });
    if (/\/509s?\.gif$/.test(result.url)) {
      throw Park.error('BLOCKED', 'E-Hentai 图片配额已用尽（509），请稍后再试或登录后重置配额');
    }
    return {
      url: result.url,
      width: result.width,
      height: result.height,
      headers: { Referer: `${base}/` },
      cacheKey: `eh-${gid}-${index}`,
    };
  },
});

})();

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
