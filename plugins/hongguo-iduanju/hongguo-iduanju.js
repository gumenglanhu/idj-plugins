'use strict';

const BASE = 'https://hongguoduanju.com';
const WEB_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const PC_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const PURE_UA = 'com.phoenix.read/73932 (Linux; U; Android 14; zh_CN; 23127PN0CC; Build/UKQ1.230804.001; Cronet/TTNetVersion:8d40f833 2026-03-03 QuicVersion:21ac1950 2025-11-18)';
const LIST_UA = 'com.phoenix.read/72133 (Linux; U; Android 10; zh_CN_#Hans; EML-AL00; Build/HUAWEIEML-AL00; Cronet/TTNetVersion:04657795 2026-01-23 QuicVersion:c67e9834 2025-09-08)';
const TAB_UA = 'com.phoenix.read/74732 (Linux; U; Android 16; zh_CN; 25053RT47C; Build/BP2A.250605.031.A3; Cronet/TTNetVersion:8d40f833 2026-03-03 QuicVersion:21ac1950 2025-11-18)';
const V5_REG_UA = 'com.phoenix.read/74332 (Linux; U; Android 16; zh_CN; 25053RT47C; Build/BP2A.250605.031.A3; Cronet/TTNetVersion:04657795 2026-01-23 QuicVersion:c67e9834 2025-09-08)';
const CLOCK_URL = 'https://api5-normal-sinfonlinea.fqnovel.com/novel/player/video_model/v1/';
const PRELOAD_HOSTS = ['api5-normal-sinfonlinea.fqnovel.com', 'api5-normal-sinfonlineb.fqnovel.com', 'reading.snssdk.com'];
const PRELOAD_PATH = '/novel/player/multi_video_model/preload/v1';
const SINGLE_V5_HOSTS = ['reading.snssdk.com', 'api5-normal-sinfonlinea.fqnovel.com', 'api5-normal-sinfonlineb.fqnovel.com', 'api5-normal-hl.fqnovel.com', 'api5-normal-lf.fqnovel.com'];
const SINGLE_V5_PATH = '/novel/player/video_model/v1/';
const TAB_HOSTS = ['api5-normal-sinfonlineb.fqnovel.com', 'api5-normal-hl.fqnovel.com', 'api5-normal-lf.fqnovel.com'];
const TAB_PATH = '/reading/bookapi/video_tab/multi_video_model/v1/';
const V5_REG_URLS = [
  'https://log5-applog-lf.fqnovel.com/service/2/device_register/?tt_data=a&cronet_version=8d40f833_2026-03-03&ttnet_version=4.2.243.31-douyin&use_store_region_cookie=1',
  'https://log5-applog-hl.fqnovel.com/service/2/device_register/?tt_data=a&cronet_version=8d40f833_2026-03-03&ttnet_version=4.2.243.31-douyin&use_store_region_cookie=1',
];
const HOST_A = 'https://api5-normal-sinfonlinea.fqnovel.com';
const HOST_B = 'https://api5-normal-sinfonlineb.fqnovel.com';
const HOST_C = 'https://api5-normal-sinfonlinec.fqnovel.com';
const HOST_R = 'https://reading.snssdk.com';
const HOST_HL = 'https://api5-normal-hl.fqnovel.com';
const HOST_LF = 'https://api5-normal-lf.fqnovel.com';

const APP_QUERY = [
  ['aid', '8662'], ['app_name', 'novelread'], ['version_code', '74732'], ['version_name', '7.4.7.32'],
  ['update_version_code', '74732'], ['manifest_version_code', '74732'], ['os', 'android'], ['ssmix', 'a'],
  ['channel', 'update_64'], ['device_platform', 'android'], ['device_type', '25053RT47C'], ['device_brand', 'Redmi'],
  ['os_version', '16'], ['os_api', '36'], ['ac', 'wifi'], ['language', 'zh'], ['host_abi', 'arm64-v8a'],
];
const PLAYER_PROFILE_EXTRA = [
  ['resolution', '1280*2772'], ['dpi', '520'], ['dragon_device_type', 'phone'],
  ['pv_player', '74732'], ['compliance_status', '0'], ['need_personal_recommend', '1'],
  ['player_so_load', '1'], ['is_android_pad_screen', '0'], ['rom_version', 'W528JS+release-keys'],
];
const DEVICE_ID = '1624456208323876';
const IID = '1624456208327972';
const CDID = '91d56f7e-c027-4ce9-9a3c-229d59a13c3b';
const OPENUDID = '56a962410c494bba';
const FALLBACK_PLAYER_ID = { device_id: DEVICE_ID, iid: IID, cdid: CDID, openudid: OPENUDID, registeredAt: 0 };
const BASE_PAIRS = APP_QUERY.concat([['iid', IID], ['cdid', CDID], ['device_id', DEVICE_ID]]);

const RANK_SELECTED = { all: 'all', human: 'human', comic: 'comic_series_rank', ai: 'ai_playlet' };
const RANK_SUB_IDS = {
  all: {
    hot: 'ranklist_hot_play_sc', recommend: 'ranklist_hot_sc', new: 'ranklist_new_rank_sc',
    hot_search: 'ranklist_hot_search_sc', must_watch: 'ranklist_must_watch',
    followed: 'ranklist_followed', zhenguo: 'ranklist_prestige', subscribe: 'ranklist_subscribe',
  },
  human: {
    hot: 'human_hot_play', recommend: 'human_hot_sc', new: 'human_new_rank',
    hot_search: 'human_hot_search', must_watch: 'human_must_watch', followed: 'human_followed',
  },
  comic: {
    hot: 'comic_series_hot_play', recommend: 'comic_series_hot_rank',
    new: 'comic_series_new_rank', hot_search: 'comic_series_hot_search',
  },
  ai: {
    hot: 'ai_playlet_hot_play', recommend: 'ai_playlet_hot_sc', new: 'ai_playlet_new_rank',
    must_watch: 'ai_playlet_must_watch', followed: 'ai_playlet_followed', hot_search: 'ai_playlet_hot_search',
  },
};

const CATEGORIES = [
  { id: 'rank:all:hot', name: '全部·热播', isRank: true },
  { id: 'rank:all:recommend', name: '全部·推荐', isRank: true },
  { id: 'rank:all:new', name: '全部·新剧', isRank: true },
  { id: 'rank:all:hot_search', name: '全部·热搜', isRank: true },
  { id: 'rank:all:must_watch', name: '全部·必看', isRank: true },
  { id: 'rank:all:followed', name: '全部·收藏', isRank: true },
  { id: 'rank:all:zhenguo', name: '全部·臻果', isRank: true },
  { id: 'rank:all:subscribe', name: '全部·预约', isRank: true },
  { id: 'rank:human:hot', name: '真人剧·热播', isRank: true },
  { id: 'rank:human:recommend', name: '真人剧·推荐', isRank: true },
  { id: 'rank:human:new', name: '真人剧·新剧', isRank: true },
  { id: 'rank:human:hot_search', name: '真人剧·热搜', isRank: true },
  { id: 'rank:human:must_watch', name: '真人剧·必看', isRank: true },
  { id: 'rank:human:followed', name: '真人剧·收藏', isRank: true },
  { id: 'rank:comic:hot', name: '漫剧·热播', isRank: true },
  { id: 'rank:comic:recommend', name: '漫剧·推荐', isRank: true },
  { id: 'rank:comic:new', name: '漫剧·新剧', isRank: true },
  { id: 'rank:comic:hot_search', name: '漫剧·热搜', isRank: true },
  { id: 'rank:ai:hot', name: 'AI剧·热播', isRank: true },
  { id: 'rank:ai:recommend', name: 'AI剧·推荐', isRank: true },
  { id: 'rank:ai:new', name: 'AI剧·新剧', isRank: true },
  { id: 'rank:ai:must_watch', name: 'AI剧·必看', isRank: true },
  { id: 'rank:ai:followed', name: 'AI剧·收藏', isRank: true },
  { id: 'rank:ai:hot_search', name: 'AI剧·热搜', isRank: true },
];

const PROFILE_B64 = 'sjwqRwog0QXcP4xEOPgnLtRtbIn/3N7dUQhpjSbpSJ0tS0/KSXUNQz+1riwibcxWUykP6eUfMW+Q90p+A002d4SrSSN80BNc3GMsMi/Tvg4mJKQX7NkVGn/2T2BzCof5RF7GraL4ZdIraWxBiPJMDfN7dVELk59rwv5og+aLyMciGBugvbCMmHG1DJoWtG7qju0gukuKFOD88UaNu+8FqT5anX3PBomGNcH9mfXeKHqAxZTaqrGbYnn711Bwy1LrJVXEVuOeeDmFOHTi8AE6wLZHQtjKEOS3nJVd6LhDzk7UZKanLtUICRyS57Pu3R4d0Sr6wyFhj6PWX5FnyYL0PWalPGoZl1hbNG2/lnL/N828BzstrhFFMwTfAIFUdrKhP8zbMLlXqKyv4SdAAkhZEjiSJWPjZAbTeiQQC3kCoCgETiGEU8KjmRmcnRPcQMVbpn5QInOFDr3BouIYi48tnjy5CbjEaiqfSm3ZMAfq+mW3s6iBqpCMx08K12u7tYYXw3ASygWkaf1E5i7s8eQnLOhgwK5erfmbINjwI0F0AG8/EQ12V9AWRdTv+PcUccv+HLL1Jkhye/PJ3lUVPgMbTWF1fbY9v3eC7q/pAYqIkTYvsUdZrDK6sDs0mutaN3xRVr5MjfvhOmhL2jnPg2aXyJRUX+DySRrOqfxiUvT/Hg/nK9Lfbmen9jXlvMbRpd2VHYmWCIehjrQMeFzbH4DtQimTM6uYzdZ/MWzVQ0ZYXczXWftyJ4mwiAfMD9opP35eGBm7A1NRcCCzHT0AN0lSvqLEIehiBAqeyJKgWyZreg0Mwxb0g7ga85cVZX/+Mq2N4MEwd2RgNSNu5TY+X5AOmnz4UKgc2ZYLbfczFyJvmeqm//Fc7DSsuYJGY5uRirKFFGanzfxK0bUsKulaWNNzTkfd1bdWAZP2RO+cQIt97jm01qq/Tedh4yUtTHujhDGHdF1V5qXbBdQrRcrtQ8DF0LZL+p2UpKnY8vDhoQjc/SiP0rwfx71nVBITgWnLCSSYdbo7aM+xEYCvrhBPyXiVccbfzgJBOIZ5auIePEiMwhufQjoGbC6r+Y4v3utXduT10JpRW6WMu6s+N7Cf1PbZJE34BRLoTNeVa+MBz2TxQp1YV3zCQfOixlUUT4Gq+VpOEI2olLOJcFYa6QAmGfu6yR+pIu0gK/xiywjg3ip/NjFDX4tHyKPFY7TbQHHOdMRtpvppap4oLR6CXWY7k7/VbEjc4YhLsQ/M6gY5KfdGRD/YMKQjLlPaIaHy0b3+vDoCwQobitMdBP1hZZDScqxzfpjrM69gUocWvueOwO6GmQMRdyd9nP8yVCxnyvX0RZFoEzWuDhePNAmngD24OJLd5bm38MdQ4krvB3ut1nigm4ULhOwVl+SWPLXmdd8cDW+2GEluzXbDXHmDJVkML7J6XnLetbtbjWPUO/elksmh+IkAAAAAAAAAAHmJNTDIcNh68hJrYJDhsPWLm15QWJFoj4+2QZhz5TjA9j90qLuV4Lp9pCr44wSINQQtH8grdFBPdf4UaLTsKKsMdyFYfJzw0YfsfwgkDZhe/mVKOOx9QCT6SFXwxwkQa4PBYMAPecgRCFo+kFfooJ5x0wugn5h45IFvvog7/wh9+OaLuPOP0AdzfdXoqx64iAr04NhjbmDyDtn/EEgaML13UMoggGrox/zLlHDY+4BIhUKhQBCLWDL0kargjxMg1o0Yn9BHY/isBoPBgB/ykCN/CvSw14JIWXsn63j89hgWAq7eSDSGwGyJNYAYbBeo4/C8tSikZ3CZAt98EXf+Efp7Vkkhv47JgPDNF3HnH6EPiUQiQS9veXWNaT2JBBspOvTgCLnMa/FAf3tW6ZT6mc8G8mPZXIpBtXchaHnDEjlRDqhdSQti4SuFMwMZU/OJpPy6Nimbg1He+Jcp4bD3AZGBHhzReIfZ6wqFQoEgFrFkcwx3sehmaR6DsMKZTAEZh/o596mEccH9caKp+dzgqXIIK5zJFJBxCAwGgwE/5CFHdY+2MfeU+T3+FOhhrwWRsoed3VFndUnI9k7W8fjtMSyPx+PBMJ3pVgRcvZFoDIHZfdWIoaB8WaN5+JdpiwgJ7ABxollDeNGWi+r8CRvpuRnyY8k505lhY28tbnq92nrfFqRbSnWqoqWdPwUaLTvKKuS2MCrlSxJQ4Jsv4s4/Qh+ZEhrSBk+aZRKJRIJe3vLqawBxspauKpAa03oSCTZSdGNaTyLBRooO6MERcpnX4oGRSCRCUac6+5VlO4p602q07OwOurKjss5nd1Dq6jLaQR7+ZdoiQgI77kLQ8oYlcqKXy+XCTlWq2BxQu5IWxMJXZdmOot60Gi1h9JFq9cBKYhh9pFo9sJIYk+b6CmUh+pfqb886rVEi7Zu8xJoyyVoJ4jXxqvq5gnNprq/6oijq/BAnmspqWDKGFAqFAkEsYsltg7AyiVy6s+YY7mLRzdI8n5HbUhm9CkZt8hJryiRrJRR7J1sCVLNfn+B5C1rF29DmaUw7krUDquJEU/O5wVPlm81mw3Gxi58QVjiTKSDjEGnfDaPhUDtqGAwGA37IQ45hhTMztrib9OoebWPuKfN7k5dYUyZZKwGXukebDS17Tu4zcqvFXaM0Zags+53My7scIRnLVbwTweydrOPx22NYlRSZ0zmruyIej8eDYTrTrWcG8rOpSgvXYyvte4I+W5gaothLSk6D4pE5hhsS3+tt6LCzK9qvMxeZY7iLRTdL8+DqjbuNR5OJa3HT69XW+wYS+ObbHaYjfBbV+RM20nMzb1zMI/6iq0nkx5JzpjPDxp1Op0NuQxu8tclLrCmTrJXMQH6c4eN070fbIMy5chxgPlIV/HECxBo6fwo0WnaUVUP2PwSSBkwvyG1hVMqXJKCx5FRkAuf82sA3X8Sdf4Q+ub5q9FUPXEQyJTSkDZ40y0usAZTF7uyxT4EeXO6avP42CCtsJupkhL2TdTx+ewwLxBpADLYL1HE0pvUkEmyk6E0vwBTaHHySxrSeRIKNFB2/Pat0Sv3MZ7sQtLxhiZwowpmBjKn5RFJJAt/c8Wgs3TCL6uw5GPSnQVjhTKaAjEM40dR8bvBUObNKiiw2YTy2ysO/HP4R5MzO7qDU1WW0g7dnleQdFWz5PPzLtEWEBHZFdf6EjfTcDLcWN71ebb1vzp8CjZYdZRVFBFzdzowNmjyNae0G/NXgOKB2JS2Iha9BKUMV5fhd1cqyHUW9aTVaszsodXUZ7SDC6CPV6oGVxLthFuUi8U2+MPpItXpgJTFJc32FshD9S01eYk2ZZK0ENNdXfVEUdX6/TAktCYUd8cbFPB3B9cWLNnmJNWWStRJP8LwFreJtaMRr4lX1cwXnveLXZT0D3Z25z8itFneN0sBG/Z3eB1WoS92jzYaWPScyVJb9TublXUOHnV3Rfp25Og6obRkORcOxlfY9QZ8tTMgcww2J7/U2zDHcxaKbpXm1uOn1aut9Az4jt6UyehWMR6qClfoKzfba5CXWlEnWSqNtEOZcOQ4wKPZOtgSoZr9Rf3uGzNi+xVVSZE7nrO6KLNtRfi/cNvCnQA8ud01ef97JOh6/PYYFrxoxviCl/uHWkwSO6NUmm10IWt6wRE4UJIFv7ng0lm4grHAmU0DGIVklRRabMB5b0r4bRsOhdtSrNy52C9GurluLm16vtt43IgKubmfGBk2pmfA+P1duwtAQxQ73J7a41D3axtxT5vettO/2FCM+jSYvsaZMslYCX6aEloTCjngudY82G1r2nFf8ugbTKi7m3GfkVou7Rmml7tFmQ8ueE6HDzq5ov85c2Er7nqDPFiZT0aXO+F5+qSpYkP4wLqbT2DtZx+O3x7Chsmz3K8cfyiopMqdzVndFU6AHl7smrz9XjRhfkFL/cC4ELW9YIicKpZ9zPwCzT4XcFkYPyMOX/63FTa9XW+8b1Ex4n58rN2Ff1ybPx7pf7iZeE/8PyoeUInMMNyS+19tb+jkH7M4PodBhZ1e0X2cuqehSZ3wvv1RZVOdP2EjPzSDd0n8QOBe3q0aML0ipfzjSz7kfgNmnQtbipterrfcNr2uT52PdL3ck8M23O0xH+F15+IfzPJ+CLKrzJ2yk52ZVI8YXpNQ/HN64mEf8RVeTpzGtdzQ1j+mjHLK/H0HfptqVh4/XMQfcUQ7Z34+gb1Moh+zvR9C3KchPunoHZRZnAPoDZC9RDzQQTas6OmQds+2rT6tQOEuAr0+268Lcqge/hzHP/zgR4P/8C22+ozBaONYatLgOGDRv6zPyzISlsccNw8xR29FH3lNW1aFPqHASPEdXiAJv9wp/ByzQyg3abG+4+wDPxP0NAopopsZ25osz1owOjTwaa7DozAvt0GoXJ1Kgg6xx3HHbhSKm3bTVUIZvc2wwYGWm4nxhfkEj5EPhQAoyQE5UKvvfiOAabHGIekZMszuyBWa40OG43KO603QzrlAaOMNb9wIXaKNt/kjPtPC4+w9ODdGqcj06xSb24LzygXVVtN1/JUqigjGMhjsLqxT7XT00NhBP11J70xb/TkTRMwrrbm+obKdLKAD6fDgIhnWzX/pFYdc=';

const EMPTY = new Uint8Array(0);
const M64 = 0xffffffffffffffffn;

function u32(x) { return x >>> 0; }
function le32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
function be32(b, o) { return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0; }
function leBytes(v) { v = v >>> 0; const o = new Uint8Array(4); o[0] = v & 255; o[1] = (v >>> 8) & 255; o[2] = (v >>> 16) & 255; o[3] = (v >>> 24) & 255; return o; }
function beBytes(v) { v = v >>> 0; const o = new Uint8Array(4); o[0] = (v >>> 24) & 255; o[1] = (v >>> 16) & 255; o[2] = (v >>> 8) & 255; o[3] = v & 255; return o; }
function concat() {
  let n = 0;
  for (let i = 0; i < arguments.length; i++) n += arguments[i].length;
  const out = new Uint8Array(n);
  let at = 0;
  for (let i = 0; i < arguments.length; i++) { out.set(arguments[i], at); at += arguments[i].length; }
  return out;
}
function reverseBytes(b) {
  const o = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) o[i] = b[b.length - 1 - i];
  return o;
}
function hexToBytes(h) {
  const n = h.length >> 1, o = new Uint8Array(n);
  for (let i = 0; i < n; i++) o[i] = parseInt(h.slice(i * 2, i * 2 + 2), 16);
  return o;
}
function bytesToHex(b) {
  let s = '';
  for (let i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16);
  return s;
}
function asciiBytes(s) {
  const o = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i) & 255;
  return o;
}
function asciiString(b) {
  let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return s;
}
function md5Hex(b) { return host.crypto.md5(bytesToHex(b), { in: 'hex', out: 'hex' }); }
function md5Bytes(b) { return hexToBytes(md5Hex(b)); }
function sha512Bytes(b) { return hexToBytes(host.crypto.sha512(bytesToHex(b), { in: 'hex', out: 'hex' })); }
function b64(b) { return host.codec.convert(bytesToHex(b), 'hex', 'base64'); }
function b64ToBytes(s) {
  let t = String(s || '').replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
  if (!t) return null;
  while (t.length % 4 !== 0) t += '=';
  try { return hexToBytes(host.codec.convert(t, 'base64', 'hex')); } catch (e) { return null; }
}
function rol32(v, n) { n &= 31; v >>>= 0; return n === 0 ? v : ((v << n) | (v >>> (32 - n))) >>> 0; }
function ror32(v, n) { n &= 31; v >>>= 0; return n === 0 ? v : ((v >>> n) | (v << (32 - n))) >>> 0; }
function ror64(v, n) { n = BigInt(n & 63); v &= M64; return n === 0n ? v : ((v >> n) | (v << (64n - n))) & M64; }
function rdLE64(b, o) { return BigInt(le32(b, o)) | (BigInt(le32(b, o + 4)) << 32n); }
function wrLE64(v) { v &= M64; return concat(leBytes(Number(v & 0xffffffffn)), leBytes(Number((v >> 32n) & 0xffffffffn))); }
function getIV(iv, data) {
  let v = iv >>> 0;
  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    if ((i & 1) === 0) v = ((v >>> 4) ^ v ^ (v << 6) ^ b) >>> 0;
    else v = ~((v >>> 7) ^ v ^ (b | (v << 12))) >>> 0;
  }
  return v;
}
function sumMD5(data) {
  let check = 0x20220420 >>> 0;
  for (let i = 0; i < 12; i++) {
    let temp;
    if ((i & 1) === 0) { temp = ((check >>> 3) ^ check) >>> 0; check = (data[i] ^ (check << 7)) >>> 0; }
    else { temp = ((check >>> 5) ^ check) >>> 0; check = ~(data[i] | (check << 11)) >>> 0; }
    check = (check ^ temp) >>> 0;
  }
  return ((check | 4) ^ 0x01000000) >>> 0;
}

const SM3_IV = [0x7380166F, 0x4914B2B9, 0x172442D7, 0xDA8A0600, 0xA96F30BC, 0x163138AA, 0xE38DEE4D, 0xB0FB0E4E];
function sm3(data) {
  const v = SM3_IV.slice();
  const len = data.length;
  const total = ((len + 1 + 8 + 63) >> 6) << 6;
  const padded = new Uint8Array(total);
  padded.set(data, 0);
  padded[len] = 0x80;
  const bits = BigInt(len) * 8n;
  padded.set(beBytes(Number((bits >> 32n) & 0xffffffffn)), total - 8);
  padded.set(beBytes(Number(bits & 0xffffffffn)), total - 4);
  const w = new Array(68);
  const w1 = new Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = be32(padded, off + i * 4);
    for (let j = 16; j < 68; j++) w[j] = (p1((w[j - 16] ^ w[j - 9] ^ rol32(w[j - 3], 15)) >>> 0) ^ rol32(w[j - 13], 7) ^ w[j - 6]) >>> 0;
    for (let j = 0; j < 64; j++) w1[j] = (w[j] ^ w[j + 4]) >>> 0;
    let a = v[0], b = v[1], c = v[2], d = v[3], e = v[4], f = v[5], g = v[6], h = v[7];
    for (let j = 0; j < 64; j++) {
      const tj = j < 16 ? 0x79CC4519 : 0x7A879D8A;
      const ss1 = rol32((rol32(a, 12) + e + rol32(tj, j)) >>> 0, 7);
      const ss2 = (ss1 ^ rol32(a, 12)) >>> 0;
      const ff = j < 16 ? (a ^ b ^ c) >>> 0 : ((a & b) | (a & c) | (b & c)) >>> 0;
      const gg = j < 16 ? (e ^ f ^ g) >>> 0 : ((e & f) | (~e & g)) >>> 0;
      const tt1 = (ff + d + ss2 + w1[j]) >>> 0;
      const tt2 = (gg + h + ss1 + w[j]) >>> 0;
      d = c; c = rol32(b, 9); b = a; a = tt1;
      h = g; g = rol32(f, 19); f = e; e = p0(tt2);
    }
    v[0] = (v[0] ^ a) >>> 0; v[1] = (v[1] ^ b) >>> 0; v[2] = (v[2] ^ c) >>> 0; v[3] = (v[3] ^ d) >>> 0;
    v[4] = (v[4] ^ e) >>> 0; v[5] = (v[5] ^ f) >>> 0; v[6] = (v[6] ^ g) >>> 0; v[7] = (v[7] ^ h) >>> 0;
  }
  return concat(beBytes(v[0]), beBytes(v[1]), beBytes(v[2]), beBytes(v[3]),
    beBytes(v[4]), beBytes(v[5]), beBytes(v[6]), beBytes(v[7]));
}
function p0(x) { return (x ^ rol32(x, 9) ^ rol32(x, 17)) >>> 0; }
function p1(x) { return (x ^ rol32(x, 15) ^ rol32(x, 23)) >>> 0; }

function varint(value) {
  let v = BigInt(value);
  if (v < 0n) v &= M64;
  const out = [];
  while (v > 0x7fn) { out.push(Number(v & 0x7fn) | 0x80); v >>= 7n; }
  out.push(Number(v));
  return Uint8Array.from(out);
}
function pKey(tag, wire) { return varint((BigInt(tag) << 3n) | BigInt(wire)); }
function pBytes(tag, b) { return b.length === 0 ? EMPTY : concat(pKey(tag, 2), varint(b.length), b); }
function pStr(tag, s) { return pBytes(tag, asciiBytes(String(s))); }
function pSInt(tag, value) {
  let v = BigInt(value);
  const zz = ((v << 1n) ^ (v >> 63n)) & M64;
  return concat(pKey(tag, 0), varint(zz));
}
function pFloat0(tag) { return concat(pKey(tag, 5), Uint8Array.from([0, 0, 0, 0])); }

function xmxor(data, key) {
  const n = data.length;
  const e = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const at = (i * 4) & 28;
    const d0 = key[at], d1 = key[at + 1];
    const sw = ((data[i] << 4) | (data[i] >> 4)) & 0xff;
    let d2 = (sw + d0) & 0xff;
    d2 = ((~d2 & 0xff) ^ d1) & 0xff;
    d2 = ((d2 << 3) | (d2 >> 5)) & 0xff;
    d2 = (d2 + d1) & 0xff;
    d2 = (d2 ^ d0) & 0xff;
    e[n - 1 - i] = (~d2) & 0xff;
  }
  const last = e[n - 1] ^ e[n - 2];
  const first = e[0];
  e[0] = ((~last & 0xff) + first) & 0xff;
  e[1] = ((e[0] ^ e[n - 1] ^ 254) + e[1]) & 0xff;
  const shifted = ((e[1] << 3) | (e[1] >> 5)) & 0xff;
  const fix2 = (((last - first) & 0xff) ^ (shifted ^ 2)) & 0xff;
  e[2] = (e[2] + fix2) & 0xff;
  for (let i = 0; i < n - 4; i++) {
    const sh = ((e[i + 2] << 3) | (e[i + 2] >> 5)) & 0xff;
    const temp = (sh ^ e[i + 1] ^ ((i + 3) & 0xff)) & 0xff;
    e[i + 3] = ((~temp & 0xff) + e[i + 3]) & 0xff;
  }
  e[n - 1] = (e[n - 1] ^ e[n - 2]) & 0xff;
  let sum = 0;
  for (let i = 1; i < n; i++) sum = (sum + e[i]) & 0xffffffff;
  e[0] = ((e[0] ^ e[1]) + (sum & 0xff)) & 0xff;
  return e;
}

function keyHash(signKey, random) {
  const hash = sm3(concat(signKey, leBytes(random), signKey));
  const d1 = (random >>> 16) & 255;
  let d2 = (d1 << 11) | (random >>> 24);
  d2 = (d2 ^ (d1 >>> 5)) >>> 0;
  d2 = (d2 ^ d1) >>> 0;
  d2 = ~d2 >>> 0;
  return [hash, leBytes(d2)];
}

const CON = [[2, 0, 3, 1], [1, 3, 2, 0], [3, 2, 1, 0], [2, 3, 1, 0]];
const ORDER = [
  [0, 9, 14, 15, 4, 13, 2, 7, 8, 1, 6, 3, 12, 5, 10, 11],
  [0, 9, 14, 11, 4, 13, 2, 3, 8, 1, 6, 15, 12, 5, 10, 7],
  [0, 9, 14, 3, 4, 13, 2, 15, 8, 1, 6, 11, 12, 5, 10, 7],
  [0, 9, 14, 15, 4, 13, 2, 3, 8, 1, 6, 11, 12, 5, 10, 7],
];
function transform(plain, key, iv, branch) {
  const hg = profile();
  const box = hg.boxes[branch];
  const ini = le32(hg.initial[branch], 0);
  const expanded = new Uint8Array(48);
  for (let i = 0; i < 16; i++) expanded[i] = key[i] ^ hg.initial[branch][i % 4];
  let rounds = 8;
  for (let i = 4; i < 12; i++) {
    const at = 4 * (i - 1);
    let a = expanded[at], b = expanded[at + 1], c = expanded[at + 2], d = expanded[at + 3];
    if ((i & 3) === 0) {
      const old = a;
      a = ((ini >>> (rounds & 24)) ^ box[b]) & 0xff;
      b = box[c]; c = box[d]; d = box[old];
    }
    rounds += 2;
    const vals = [a, b, c, d];
    for (let j = 0; j < 4; j++) expanded[at + 4 + j] = vals[j] ^ expanded[at - 12 + j];
  }
  const pad = 16 - (plain.length % 16);
  const source = concat(plain, new Uint8Array(pad).fill(pad));
  let previous = new Uint8Array(iv);
  const out = [];
  const co = CON[branch];
  for (let at = 0; at < source.length; at += 16) {
    let state = new Uint8Array(16);
    for (let i = 0; i < 16; i++) {
      const keyIndex = 4 * Math.floor(i / 4) + co[i % 4];
      state[i] = source[at + i] ^ previous[i] ^ expanded[keyIndex];
    }
    for (let round = 1; round <= 2; round++) {
      let old = new Uint8Array(state);
      for (let i = 0; i < 16; i++) {
        const index = co[Math.floor(i / 4)] * 4 + (i % 4);
        state[i] = box[old[index]];
      }
      old = new Uint8Array(state);
      for (let i = 0; i < 16; i++) state[i] = old[ORDER[branch][i]];
      if (round === 1) {
        old = new Uint8Array(state);
        for (let i = 0; i < 16; i++) {
          const index = 4 * Math.floor(i / 4) + co[i % 4];
          state[i] = old[index];
        }
        for (let j = 0; j < 4; j++) {
          const total = state[j] ^ state[4 + j] ^ state[8 + j] ^ state[12 + j];
          const first = state[j];
          for (let i = 0; i < 4; i++) {
            const next = i < 3 ? state[(i + 1) * 4 + j] : first;
            const x = state[i * 4 + j] ^ next;
            const xt = ((x << 1) ^ ((x & 128) !== 0 ? 0x1b : 0)) & 0xff;
            state[i * 4 + j] = (state[i * 4 + j] ^ total ^ xt) & 0xff;
          }
        }
      }
      for (let i = 0; i < 16; i++) state[i] = (state[i] ^ expanded[16 * round + 4 * Math.floor(i / 4) + co[i % 4]]) & 0xff;
    }
    previous = new Uint8Array(16);
    for (let i = 0; i < 16; i++) previous[i] = state[i] ^ expanded[16 + i];
    out.push(previous);
  }
  return concat.apply(null, out);
}

function expandWords(data) {
  const di = [];
  for (let off = 0; off + 4 <= data.length; off += 4) di.push(be32(data, off));
  const di0 = di[0];
  for (let i = 0; i < 112; i++) {
    const di1 = di[i + 1], di14 = di[i + 14];
    const r1 = (rol32(di1, 14) ^ rol32(di1, 25) ^ (di1 >>> 3)) >>> 0;
    const r2 = (rol32(di14, 13) ^ rol32(di14, 15) ^ (di14 >>> 10)) >>> 0;
    di.push(((i === 0 ? di0 : di[i]) + di[i + 9] + r1 + r2) >>> 0);
  }
  return di;
}

function mixRounds(st, r, di, tt, ivV1) {
  let s = st.slice();
  const x = function (k) { return r[k] | 0; };
  for (let i = 0; i < (r[0] >>> 0); i++) {
    const base = (ivV1 + i) >>> 0;
    const w = di[base & 127];
    const n1 = (((s[x(3)] ^ s[x(4)]) & s[x(1)]) ^ s[x(3)]) >>> 0;
    const n2 = (rol32(s[x(1)], 26) ^ rol32(s[x(1)], 21) ^ rol32(s[x(1)], 7)) >>> 0;
    const n4 = (w + n1 + n2 + tt[base & 63] + s[x(5)]) >>> 0;
    const n5 = (rol32(s[x(2)], 30) ^ rol32(s[x(2)], 19) ^ rol32(s[x(2)], 10)) >>> 0;
    const n6 = ((s[x(2)] & s[x(6)]) | ((s[x(2)] | s[x(6)]) & s[x(7)])) >>> 0;
    const n7 = (n5 + n6) >>> 0;
    const old = s[x(9)];
    s = [s[s.length - 1]].concat(s.slice(0, s.length - 1));
    s[x(10)] = (n7 + n4) >>> 0;
    s[x(8)] = (old + n4) >>> 0;
  }
  return s;
}

function hashF13V5(qhash, digest, ts) {
  const hg = profile();
  const tsBytes = leBytes(ts);
  const iv = getIV(getIV(getIV(0x20230928, qhash), digest), tsBytes);
  const ivV1 = 0x9d4a97c2 >>> 0;
  const count = (ivV1 + ts) >>> 0;
  const tt = hg.factorTable.map(function (v) { return ror32(v, (count + 1) & 31); });
  const shift = (count + 2) & 7;
  const pad = Array.from(hg.padding).map(function (v) { return ((v | (v << 8)) >>> shift) & 255; });
  const data = concat(qhash, digest, tsBytes, Uint8Array.from(pad), Uint8Array.from([0, 0, 0, 0, 0, 0, 1, 0xa0]));
  const di = expandWords(data);
  const ini = hg.factorIV.map(function (v) { return ror32(v, count & 31); });
  const chosen = [96, 1, 3, 4, 0, 6, 5, 2, 0, 7, 7];
  const d = mixRounds(ini, chosen, di, tt, ivV1);
  const ret = concat.apply(null, d.slice(0, 8).map(function (v, i) { return beBytes((v + ini[i]) >>> 0); }));
  const folded = new Uint8Array(16);
  for (let i = 0; i < 16; i++) folded[i] = ret[i] ^ ret[i + 16];
  const check = (sumMD5(folded) | 0x20) >>> 0;
  return concat(folded, leBytes(check));
}

function helios(t, license, aid, random) {
  const key = asciiBytes(md5Hex(concat(leBytes(random), asciiBytes(aid))));
  const keys = new Array(35);
  keys[0] = rdLE64(key, 0);
  let a = keys[0], b = rdLE64(key, 8);
  const queue = [rdLE64(key, 16), rdLE64(key, 24)];
  for (let i = 0; i < 34; i++) {
    let x = (ror64(b, 8) + a) & M64;
    x ^= BigInt(i);
    queue.push(x);
    x = (x ^ ror64(a, 61)) & M64;
    keys[i + 1] = x; a = x; b = queue.shift();
  }
  const raw = asciiBytes(String(t) + '-' + license + '-' + aid);
  const n = 16 - (raw.length % 16);
  const plain = concat(raw, new Uint8Array(n).fill(n));
  const out = [leBytes(random)];
  for (let at = 0; at < plain.length; at += 16) {
    let l = rdLE64(plain, at), r = rdLE64(plain, at + 8);
    for (let i = 0; i < 34; i++) {
      r = keys[i] ^ ((l + ror64(r, 8)) & M64);
      l = (r ^ ror64(l, 61)) & M64;
    }
    out.push(wrLE64(l), wrLE64(r));
  }
  return b64(concat.apply(null, out));
}

let PROCESS_NONCE = '';
let PROCESS_STARTED = 0;
let PROCESS_ENV_LAUNCH = 108;
let PROCESS_ENV_PID = 10432;

function secDeviceToken(nonce) {
  const s = String(nonce || '');
  if (s.length === 25 && s.charAt(0) === 'A') return s;
  let body = s.length > 24 ? s.slice(0, 24) : s;
  while (body.length < 24) body += 'A';
  return 'A' + body;
}

function medusaV5(qhash, digest, ts, values, msgRand, nonce, packedRand, pNonce, pStarted, field21) {
  const hg = profile();
  const f13 = hashF13V5(qhash, digest, ts);
  const flags = new Uint8Array(8);
  const version = values['version_name'] || '7.4.5.32';
  const did = values['device_id'] || '';
  const osVer = values['os_version'] || '16';
  const osApi = intOf(values['os_api'], 36);
  const devType = values['device_type'] || '25053RT47C';
  const brand = values['device_brand'] || 'Redmi';
  const channel = values['channel'] || 'update_64';
  const secToken = secDeviceToken(pNonce);
  const n = function (tag, v) { return pSInt(tag, v); };
  const s = function (tag, v) { return pStr(tag, v); };
  let deviceInfo = concat(
    n(1, 1), n(2, 2), s(3, '8662'), s(4, did), s(5, secToken), s(6, '!noperm!'),
    n(7, -888888), n(8, -888888), n(9, 3), n(10, -888888),
    s(11, '!notset!'), s(12, 'Asia/Shanghai,8'), s(13, 'zh_CN'), n(14, 4)
  );
  deviceInfo = concat(
    deviceInfo,
    pFloat0(16), pFloat0(17), pFloat0(18), pFloat0(19), pFloat0(20), pFloat0(21),
    s(22, osVer), n(23, 41), n(24, 36),
    n(25, pStarted), n(26, pStarted), n(27, pStarted), n(28, ts * 1000), n(29, -1),
    s(30, devType), s(31, brand), s(32, devType), s(33, devType),
    s(34, brand), s(35, brand), s(36, brand), n(38, osApi)
  );
  const envSub = concat(n(1, ts), n(2, -2), n(4, 200));
  const env = concat(
    n(1, PROCESS_ENV_LAUNCH), n(2, 247235599), n(3, 247235596), n(5, 7),
    s(6, 'v04.10.03.04-bugfix'), n(7, PROCESS_ENV_PID), s(8, channel),
    pBytes(12, deviceInfo), pBytes(13, envSub), s(14, version)
  );
  const nested = concat(n(1, 305), n(2, 4), n(3, 694367), n(5, 1621072674));
  let msg = concat(pBytes(1, hg.header), n(2, 5), n(3, msgRand), s(4, '8662'));
  msg = concat(msg, s(5, did), s(6, '646637794'), s(7, version), s(8, 'v04.10.03-ml-android'));
  msg = concat(msg, n(9, 0x040a0300), pBytes(10, flags), n(12, ts), pBytes(13, f13));
  msg = concat(msg, pBytes(14, qhash.subarray(0, 6)), pBytes(15, nested), s(16, secToken));
  msg = concat(msg, n(17, ts), s(20, 'none'));
  if (field21 !== null && field21 !== undefined) msg = concat(msg, n(21, field21));
  msg = concat(msg, pBytes(23, env));
  msg = concat(msg, s(24, '{"cmr":16777216,"cmr2":16777216,"un_h":11,"vpn":0,"kd":0,"dyn":"","do":1,"tk":true}'));
  const pair = keyHash(hg.material, nonce);
  let tr = reverseBytes(concat(flags, xmxor(msg, pair[0])));
  const seed = pair[1];
  for (let i = 0; i < tr.length; i++) tr[i] ^= seed[(~i) & 3];
  const check = (0x18000001 | ((qhash[0] & 63) << 14) | ((f13[0] & 63) << 8)) >>> 0;
  let packed = concat(Uint8Array.from([0xca]), leBytes(packedRand), leBytes(check), tr,
    Uint8Array.from([(nonce >>> 16) & 255, (nonce >>> 24) & 255]));
  if (packed.length < 248) throw host.error('E_INTERNAL', 'medusa 长度异常');
  const lane = [6, 5, 3, 4, 2, 7, 1, 0];
  const bits = [1, 7, 3, 6, 2, 0, 4, 5];
  const plain = new Uint8Array(31);
  for (let i = 0; i < 248; i++) {
    plain[Math.floor(i / 8)] |= ((packed[i] >>> lane[i % 8]) & 1) << bits[i % 8];
  }
  const channelBytes = transform(plain, md5Bytes(hg.material.subarray(0, 16)), md5Bytes(hg.material.subarray(16, 32)), ts & 3);
  const bodyOut = new Uint8Array(packed);
  for (let i = 0; i < 248; i++) {
    const clearMask = ~(1 << lane[i % 8]) & 0xff;
    const bit = ((channelBytes[Math.floor(i / 8)] >>> bits[i % 8]) & 1) << lane[i % 8];
    bodyOut[i] = (bodyOut[i] & clearMask) | bit;
  }
  const hdr = concat(leBytes(5), hg.header);
  const mask = leBytes(ts);
  for (let i = 0; i < hdr.length; i++) hdr[i] ^= mask[i & 3];
  return b64(concat(hdr, Uint8Array.from([nonce & 255, (nonce >>> 8) & 255, 0, 1, channelBytes[31]]), bodyOut));
}

function utf8Bytes(s) {
  const str = String(s == null ? '' : s);
  if (!str) return EMPTY;
  return hexToBytes(host.codec.convert(str, 'utf8', 'hex'));
}
function encV5(str) {
  const b = utf8Bytes(str);
  let out = '';
  for (let i = 0; i < b.length; i++) {
    const c = b[i];
    const keep = (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) ||
      c === 45 || c === 95 || c === 46 || c === 126 || c === 42;
    out += keep ? String.fromCharCode(c) : '%' + (c < 16 ? '0' : '') + c.toString(16).toUpperCase();
  }
  return out;
}
function encodeV5Query(pairs) {
  const out = [];
  for (let i = 0; i < pairs.length; i++) out.push(encV5(pairs[i][0]) + '=' + encV5(pairs[i][1]));
  return out.join('&');
}

function signV5(pairs, nowMillis, body, withBody, entropy) {
  const hg = profile();
  const now = Math.round(nowMillis);
  const ent = entropy;
  const digest = md5Bytes(body);
  const ts = Math.floor(now / 1000) >>> 0;
  const tsBytes = leBytes(ts);
  const base = [];
  for (let i = 0; i < pairs.length; i++) if (pairs[i][0] !== '_rticket') base.push(pairs[i]);
  const baseQuery = encodeV5Query(base);
  for (let offset = 0; offset < 1024; offset++) {
    const ticket = now + offset;
    const query = baseQuery + '&_rticket=' + ticket;
    const qhash = sm3(asciiBytes(query));
    const low = getIV(getIV(getIV(0x20230928, qhash), digest), tsBytes) & 15;
    if (low !== 12) continue;
    const values = {};
    for (let i = 0; i < base.length; i++) values[base[i][0]] = base[i][1];
    values['_rticket'] = String(ticket);
    const headers = {
      'x-khronos': String(ts),
      'x-helios': helios(BigInt(ts), '646637794', '8662', le32(ent, 4)),
      'x-medusa': medusaV5(qhash, digest, ts, values, le32(ent, 0), le32(ent, 8), le32(ent, 12),
        PROCESS_NONCE, PROCESS_STARTED, 369),
    };
    if (withBody) {
      headers['Content-Type'] = 'application/json; charset=utf-8';
      headers['x-ss-stub'] = bytesToHex(digest).toUpperCase();
    }
    return { query: query, headers: headers };
  }
  throw host.error('E_INTERNAL', '签名档位搜索失败');
}

function profile() {
  if (!PROFILE_CACHE) {
    const b = hexToBytes(host.codec.convert(PROFILE_B64, 'base64', 'hex'));
    const boxes = [], initial = [], factorIV = [], factorTable = [];
    for (let i = 0; i < 4; i++) boxes.push(b.subarray(48 + i * 256, 48 + (i + 1) * 256));
    for (let i = 0; i < 4; i++) initial.push(b.subarray(1072 + i * 4, 1076 + i * 4));
    for (let i = 0; i < 8; i++) factorIV.push(le32(b, 3136 + i * 4));
    for (let i = 0; i < 64; i++) factorTable.push(le32(b, 3168 + i * 4));
    PROFILE_CACHE = {
      material: b.subarray(0, 32), header: b.subarray(32, 48), boxes: boxes, initial: initial,
      factorIV: factorIV, factorTable: factorTable, padding: b.subarray(3424, 3428),
    };
  }
  return PROFILE_CACHE;
}
let PROFILE_CACHE = null;

function ensureProcess() {
  if (!PROCESS_NONCE) {
    const raw = host.codec.convert(host.crypto.randomHex(18), 'hex', 'base64')
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    PROCESS_NONCE = secDeviceToken(raw);
    PROCESS_STARTED = Date.now();
    PROCESS_ENV_LAUNCH = 100 + Math.floor(Math.random() * 21);
    PROCESS_ENV_PID = 10001 + Math.floor(Math.random() * 2000);
  }
}

let clockAt = 0, clockOffset = 0;
function parseHTTPDate(s) {
  const m = /^[A-Za-z]{3}, (\d{2}) ([A-Za-z]{3}) (\d{4}) (\d{2}):(\d{2}):(\d{2}) GMT$/.exec(String(s || '').trim());
  if (!m) return NaN;
  const mon = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 }[m[2]];
  if (mon === undefined) return NaN;
  return Date.UTC(Number(m[3]), mon, Number(m[1]), Number(m[4]), Number(m[5]), Number(m[6]));
}
async function signingOffset() {
  const now = Date.now();
  if (clockAt && now - clockAt < 60000) return clockOffset;
  const t0 = Date.now();
  let offset = 0;
  try {
    const r = await host.http.request({
      url: CLOCK_URL, method: 'HEAD', direct: true,
      headers: { 'Cache-Control': 'no-cache', 'User-Agent': PURE_UA }, timeout: 5000,
    });
    const t1 = Date.now();
    const age = r.headers ? r.headers['age'] : null;
    const server = parseHTTPDate(r.headers ? r.headers['date'] : '');
    if (!isNaN(server) && (!age || age === '0') && t1 - t0 <= 10000) {
      offset = server + 500 - (t0 + t1) / 2;
    }
  } catch (e) {
    host.log('时钟校准失败：' + (e && e.message ? e.message : e));
  }
  clockAt = now;
  clockOffset = offset;
  return offset;
}

function webGet(url) {
  return host.http.request({
    url: url,
    headers: {
      'User-Agent': WEB_UA,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9',
    },
    timeout: 20000,
  }).then(function (r) {
    if (r.status !== 200) throw host.error(r.status === 404 ? 'E_NOT_FOUND' : 'E_HTTP', '网页返回 HTTP ' + r.status);
    return String(r.body == null ? '' : r.body);
  });
}

function parseJSONSafe(text) {
  const raw = String(text == null ? '' : text);
  const safe = raw.replace(
    /"(?:\\.|[^"\\])*"|([:\[,]\s*)(\d{16,25})(?=\s*[,}\]])/g,
    function (m, pfx, num) { return num ? (pfx + '"' + num + '"') : m; }
  );
  return JSON.parse(safe);
}

function routerData(html) {
  const at = html.indexOf('_ROUTER_DATA');
  if (at < 0) return null;
  const start = html.indexOf('{', at);
  if (start < 0) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < html.length; i++) {
    const c = html.charCodeAt(i);
    if (inStr) {
      if (esc) esc = false;
      else if (c === 92) esc = true;
      else if (c === 34) inStr = false;
    } else if (c === 34) inStr = true;
    else if (c === 123) depth++;
    else if (c === 125) {
      depth--;
      if (depth === 0) {
        try { return parseJSONSafe(html.slice(start, i + 1)); } catch (e) { return null; }
      }
    }
  }
  return null;
}

function rankItems(list) {
  const out = [];
  for (let i = 0; i < (list || []).length; i++) {
    const x = list[i] || {};
    const id = String(x.seriesId || x.id || '');
    const title = x.title || '';
    if (!id || !title) continue;
    const remarks = x.heatText || x.scoreText || (x.episodeCount ? '全' + x.episodeCount + '集' : '');
    out.push({
      id: id, title: title, cover: String(x.cover || '').replace(/^http:\/\//, 'https://'), remarks: remarks,
      tags: Array.isArray(x.tags) ? x.tags : [], badges: Array.isArray(x.statusTags) ? x.statusTags : [],
    });
  }
  return out;
}

function categoryItems(list) {
  const out = [];
  for (let i = 0; i < (list || []).length; i++) {
    const x = list[i] || {};
    const id = String(x.series_id || '');
    const title = x.series_name || '';
    if (!id || !title) continue;
    const actors = [];
    for (let j = 0; j < (x.celebrities || []).length; j++) {
      const c = x.celebrities[j];
      if (c && c.nickname) actors.push(c.nickname);
    }
    out.push({
      id: id, title: title, cover: String(x.series_cover || '').replace(/^http:\/\//, 'https://'),
      remarks: x.episode_right_text || (x.episode_cnt ? '全' + x.episode_cnt + '集' : ''),
      tags: Array.isArray(x.tags) ? x.tags : [], actors: actors,
    });
  }
  return out;
}

let CACHED_DEVICE = null;
function genUUID4() {
  const h = host.crypto.randomHex(16);
  return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-' +
    ((parseInt(h.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, '0') + h.slice(18, 20) + '-' + h.slice(20, 32);
}
function randomDigits19() {
  const rnd = BigInt('0x' + host.crypto.randomHex(8));
  return String(1000000000000000000n + (rnd % 8000000000000000000n));
}
async function ensureDevice(forceRefresh) {
  if (!forceRefresh && CACHED_DEVICE && /^\d{10,24}$/.test(CACHED_DEVICE.device_id)) return CACHED_DEVICE;
  if (!forceRefresh) {
    try {
      const saved = host.storage.get('hg.device.v1');
      if (saved && typeof saved === 'object' && /^\d{10,24}$/.test(String(saved.device_id || '')) && /^\d{10,24}$/.test(String(saved.iid || ''))) {
        CACHED_DEVICE = {
          device_id: String(saved.device_id),
          iid: String(saved.iid),
          cdid: String(saved.cdid || genUUID4()),
          openudid: String(saved.openudid || host.crypto.randomHex(8)),
          registeredAt: Number(saved.registeredAt || 0),
          bindingVersion: Number(saved.bindingVersion || 0),
          device_token: playerBindingValue(saved.device_token),
          klink_egdi: playerBindingValue(saved.klink_egdi),
        };
        return CACHED_DEVICE;
      }
    } catch (e) {}
  }
  const cdid = genUUID4();
  const openudid = host.crypto.randomHex(8);
  const draftDid = randomDigits19();
  const draftIid = randomDigits19();
  const query = 'aid=8662&app_name=novelread&version_code=73332&version_name=7.3.3.32' +
    '&device_platform=android&os=android&ssmix=a&language=zh&channel=ry_hongguo_offlinestore_04' +
    '&device_type=sdk_gphone64_arm64&device_brand=google&resolution=1080*2400&dpi=420&host_abi=arm64-v8a' +
    '&manifest_version_code=73332&update_version_code=73332&ac=wifi&app_type=normal&cpu_support64=true' +
    '&device_id=' + draftDid + '&iid=' + draftIid + '&cdid=' + cdid + '&openudid=' + openudid;
  const bodyObj = {
    magic_tag: 'ss_app_log',
    header: {
      display_name: '红果短剧', aid: 8662, channel: 'ry_hongguo_offlinestore_04', package: 'com.phoenix.read',
      app_version: '7.3.3.32', version_code: 73332, manifest_version_code: 73332, update_version_code: 73332,
      sdk_version: '3.9.5', sdk_target_version: 35, os: 'Android', os_version: '15', os_api: 35,
      device_model: 'sdk_gphone64_arm64', device_brand: 'google', device_manufacturer: 'Google',
      cpu_abi: 'arm64-v8a', release_build: 'AE3A.240806.043', density_dpi: 420, display_density: 'xhdpi',
      resolution: '1080x2400', language: 'zh', timezone: 8, region: 'CN', tz_name: 'Asia/Shanghai',
      cdid: cdid, openudid: openudid, clientudid: genUUID4(), google_aid: '', req_id: genUUID4(),
    },
    _gen_time: Math.floor(Date.now() / 1000),
  };
  try {
    const bodyStr = JSON.stringify(bodyObj);
    const stamp = Math.floor(Date.now() / 1000);
    const nonce = hexToBytes(host.crypto.randomHex(11));
    const hdrs = {
      'User-Agent': LIST_UA,
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': 'application/json',
      'sdk-version': '2',
      'X-Khronos': String(stamp),
      'X-Gorgon': dmXGorgon(query, stamp, nonce),
    };
    const r = await host.http.request({
      url: 'https://log.snssdk.com/service/2/device_register/?' + query,
      method: 'POST', direct: true, headers: hdrs, body: bodyStr, bodyType: 'text', timeout: 12000,
    });
    if (r.status === 200 && r.body) {
      const j = parseJSONSafe(String(r.body));
      const did = String(j.device_id_str || j.device_id || '');
      const iid = String(j.install_id_str || j.install_id || j.iid || '');
      if (/^\d{10,24}$/.test(did) && /^\d{10,24}$/.test(iid)) {
        CACHED_DEVICE = Object.assign({ device_id: did, iid: iid, cdid: cdid, openudid: openudid, registeredAt: Date.now(), bindingVersion: 1 }, playerBindingFields(j));
        try { host.storage.set('hg.device.v1', CACHED_DEVICE); } catch (e) {}
        return CACHED_DEVICE;
      }
    }
  } catch (e) {
    host.log('匿名设备注册失败，使用备用设备：' + (e && e.message ? e.message : e));
  }
  CACHED_DEVICE = { device_id: DEVICE_ID, iid: IID, cdid: CDID, openudid: '56a962410c494bba', registeredAt: 0 };
  return CACHED_DEVICE;
}

function listQueryStr(dev, rt) {
  return 'iid=' + dev.iid + '&device_id=' + dev.device_id + '&ac=wifi&channel=ry_hongguo_offlinestore_04&aid=8662&app_name=novelread' +
    '&version_code=73332&version_name=7.3.3.32&device_platform=android&os=android&ssmix=a' +
    '&device_type=sdk_gphone64_arm64&device_brand=google&language=zh&os_api=35&os_version=15' +
    '&manifest_version_code=73332&resolution=1080*2400&dpi=420&update_version_code=73332&_rticket=' + rt +
    '&host_abi=arm64-v8a&dragon_device_type=phone&pv_player=73332&compliance_status=0&need_personal_recommend=1&player_so_load=1' +
    '&is_android_pad_screen=0&rom_version=sdk_gphone64_arm64-userdebug+15+AE3A.240806.043+12960925+dev-keys&cdid=' + dev.cdid;
}

function devicePairs(dev) {
  return APP_QUERY.concat([['iid', dev.iid], ['cdid', dev.cdid], ['device_id', dev.device_id]]);
}

function looksSID(s) { return /^\d{15,25}$/.test(String(s || '').trim()); }
function cleanHtmlText(s) {
  return String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}
function firstNonEmpty() {
  for (let i = 0; i < arguments.length; i++) {
    const v = arguments[i];
    if (v != null && String(v).trim() !== '') return String(v).trim();
  }
  return '';
}
function firstSID(obj, keys) {
  if (!obj || typeof obj !== 'object') return '';
  for (let i = 0; i < keys.length; i++) {
    const v = String(obj[keys[i]] == null ? '' : obj[keys[i]]).trim();
    if (looksSID(v)) return v;
  }
  return '';
}
function firstPos() {
  for (let i = 0; i < arguments.length; i++) {
    const n = Number(arguments[i]);
    if (isFinite(n) && n > 0) return Math.floor(n);
  }
  return 0;
}
function isNewVideo(m) {
  if (!m || typeof m !== 'object') return false;
  const k1 = ['video_tag_info', 'tag_info'];
  for (let i = 0; i < k1.length; i++) {
    if (m[k1[i]] && String(m[k1[i]].text || '').indexOf('新剧') >= 0) return true;
  }
  const k2 = ['cover_tag_info_list', 'rec_tags', 'secondary_infos'];
  for (let i = 0; i < k2.length; i++) {
    const arr = m[k2[i]];
    if (!Array.isArray(arr)) continue;
    for (let j = 0; j < arr.length; j++) {
      const e = arr[j] || {};
      if (String(e.content || '').indexOf('新剧') >= 0 || String(e.text || '').indexOf('新剧') >= 0) return true;
    }
  }
  return String(m.rec_text || '').indexOf('新剧') >= 0;
}
function parseAppVideoData(vd, rankNum) {
  if (!vd || typeof vd !== 'object') return null;
  const det = vd.video_detail && typeof vd.video_detail === 'object' ? vd.video_detail : {};
  const al = vd.album_info && typeof vd.album_info === 'object' ? vd.album_info : {};
  let sid = firstSID(al, ['album_id_str', 'album_id']);
  if (!sid) sid = firstSID(vd, ['series_id_str', 'series_id', 'seriesId', 'book_id', 'recommend_group_id']);
  if (!sid) sid = firstSID(det, ['series_id_str', 'series_id', 'book_id']);
  const title = firstNonEmpty(vd.raw_book_name, det.series_title, vd.series_title, vd.title, al.title, vd.book_name);
  if (!sid || !title) return null;
  const cover = firstNonEmpty(vd.cover, det.series_cover, vd.series_cover, al.cover, vd.thumb_url).replace(/^http:\/\//, 'https://');
  const epCount = firstPos(al.episode_cnt, vd.episode_cnt, det.episode_cnt, vd.serial_count);
  const playCount = firstPos(vd.series_play_cnt, vd.play_cnt, vd.read_count, det.series_play_cnt, det.play_cnt);
  const followCount = firstPos(vd.followed_cnt, vd.follow_cnt, vd.collect_cnt, det.followed_cnt);
  const tags = [];
  if (typeof vd.category_schema === 'string' && vd.category_schema) {
    try {
      const arr = JSON.parse(vd.category_schema);
      if (Array.isArray(arr)) {
        for (let i = 0; i < arr.length; i++) {
          const tn = firstNonEmpty(arr[i] && arr[i].name, arr[i] && arr[i].category_name);
          if (tn) tags.push(tn);
        }
      }
    } catch (e) {}
  }
  const item = {
    id: sid, title: title, cover: cover,
    remarks: firstNonEmpty(vd.sub_title, epCount > 0 ? '全' + epCount + '集' : ''),
    author: firstNonEmpty(vd.copyright, vd.author),
    episodeCount: epCount,
    playCount: playCount,
    followCount: followCount,
    isNew: isNewVideo(vd) || isNewVideo(det),
    orientation: 'portrait',
    tags: tags,
  };
  if (rankNum > 0) item.rank = rankNum;
  return item;
}

async function appGetJSON(url, timeout) {
  const r = await host.http.request({
    url: url, method: 'GET', direct: true,
    headers: { 'User-Agent': LIST_UA, 'Accept': 'application/json', 'Accept-Language': 'zh-CN,zh;q=0.9' },
    timeout: timeout || 15000,
  });
  if (r.status !== 200) throw host.error('E_HTTP', 'App 接口 HTTP ' + r.status);
  const text = String(r.body == null ? '' : r.body);
  if (!text) throw host.error('E_NETWORK', 'App 接口返回空响应');
  const j = parseJSONSafe(text);
  const code = j.code != null ? String(j.code) : (j.status_code != null ? String(j.status_code) : '0');
  if (code !== '0') throw host.error('E_HTTP', 'App 接口 code=' + code + ' ' + (j.message || ''));
  return j;
}

async function signedAppRequest(origin, path, extraPairs, bodyObj, method, timeout) {
  ensureProcess();
  const dev = await ensureDevice(false);
  let offset = 0;
  try { offset = await signingOffset(); } catch (e) {}
  const now = Math.round(Date.now() + offset);
  const pairs = devicePairs(dev).concat(extraPairs || []);
  const bodyStr = bodyObj != null ? (typeof bodyObj === 'string' ? bodyObj : JSON.stringify(bodyObj)) : null;
  const bodyBytes = bodyStr != null ? utf8Bytes(bodyStr) : EMPTY;
  const signed = signV5(pairs, now, bodyBytes, bodyStr != null, hexToBytes(host.crypto.randomHex(16)));
  const stamp = Math.floor(now / 1000);
  const nonce = hexToBytes(host.crypto.randomHex(11));
  const dmSig = dmHeaders(signed.query, stamp, nonce);
  const headers = {
    'User-Agent': PURE_UA,
    'Accept': 'application/json; charset=utf-8',
    'Accept-Language': 'zh-CN,zh;q=0.9',
    'sdk-version': '2',
    'x-ss-dp': '8662',
    'lc': '101',
    'x-xs-from-web': '0',
    'x-ss-req-ticket': String(now),
  };
  for (const k in dmSig) headers[k] = dmSig[k];
  for (const k in signed.headers) headers[k] = signed.headers[k];
  const reqOpts = {
    url: origin + path + '?' + signed.query,
    method: method || (bodyStr != null ? 'POST' : 'GET'),
    direct: true,
    headers: headers,
    timeout: timeout || 15000,
  };
  if (bodyStr != null) {
    reqOpts.body = bodyStr;
    reqOpts.bodyType = 'text';
  }
  const r = await host.http.request(reqOpts);
  if (r.status !== 200) throw host.error('E_HTTP', path + ' HTTP ' + r.status);
  const text = String(r.body == null ? '' : r.body);
  if (!text) throw host.error('E_NETWORK', path + ' 空响应');
  return parseJSONSafe(text);
}

async function fetchAppRank(genre, sub, offset, seenIds) {
  const selected = RANK_SELECTED[genre];
  const subId = RANK_SUB_IDS[genre] && RANK_SUB_IDS[genre][sub];
  if (!selected || !subId) throw host.error('E_NOT_FOUND', '榜单不存在');
  const dev = await ensureDevice(false);
  const off = Math.max(0, intOf(offset, 0));
  const seen = Array.isArray(seenIds) ? seenIds.join(',') : '';
  const url = HOST_C + '/reading/bookapi/bookmall/cell/change/v:version/?' +
    'background_selected_items&celebrity_user_id&cell_id=7470092475068071998' +
    '&client_req_type=2&client_template=2&filter_ids=' + encodeURIComponent(seen) +
    '&offset=' + off + '&panel_selected_items&rank_version=' + Math.floor(Date.now() / 1000) +
    '&screen_width_px=1080&selected_items=' + selected + '&sub_selected_items=' + subId +
    '&tab_type=26&unlimited_selector_change_type=1&' + listQueryStr(dev, Date.now());
  const j = await appGetJSON(url, 15000);
  const data = j.data || {};
  const cells = (data.cell_view && data.cell_view.cell_data) || [];
  const items = [];
  let rank = off;
  for (let i = 0; i < cells.length; i++) {
    const vds = (cells[i] && cells[i].video_data) || [];
    for (let k = 0; k < vds.length; k++) {
      rank++;
      const it = parseAppVideoData(vds[k], rank);
      if (it) items.push(it);
    }
  }
  const nextOff = intOf(data.next_offset, off + items.length);
  return {
    items: items,
    hasMore: Boolean(data.has_more) && items.length > 0,
    nextOffset: nextOff,
    sessionId: String(data.session_id || ''),
  };
}

let PANEL_CACHE = {};
async function categoryLandpage(selection, offset, sessionId, seenIds, panelOnly) {
  let scene = 'default';
  if (selection && Array.isArray(selection.genre) && selection.genre.length === 1 && selection.genre[0] !== 'short_play') {
    scene = selection.genre[0];
  }
  const body = {
    filter_ids: Array.isArray(seenIds) ? seenIds.join(',') : '',
    req_scene: scene,
    offset: Math.max(0, intOf(offset, 0)),
    session_id: String(sessionId || ''),
    limit: 12,
    need_selector_panel: Boolean(panelOnly),
    select_items: selection || {},
    req_type: panelOnly ? 'only_panel' : 'only_content',
    client_req_type: 3,
  };
  const j = await signedAppRequest(HOST_A, '/reading/distribution/category/landpage/v:version/', [['ts', String(Math.floor(Date.now() / 1000))]], body, 'POST', 15000);
  if (String(j.code) !== '0' || !j.data) throw host.error('E_HTTP', '分类接口 code=' + j.code);
  return j.data;
}

async function filterPanel(arg) {
  const genre = String(arg && arg.genre ? arg.genre : '');
  const allowed = ['', 'short_play', 'comic_series', 'ai_series'];
  const g = allowed.indexOf(genre) >= 0 ? genre : '';
  const cached = PANEL_CACHE[g];
  if (cached && Date.now() - cached.at < 600000) return cached.panel;
  const data = await categoryLandpage(g ? { genre: [g] } : {}, 0, '', [], true);
  const rows = [];
  const rawRows = Array.isArray(data.selector_rows) ? data.selector_rows : [];
  for (let i = 0; i < rawRows.length; i++) {
    const r = rawRows[i] || {};
    const items = [];
    const rawItems = Array.isArray(r.items) ? r.items : [];
    for (let j = 0; j < rawItems.length; j++) {
      const it = rawItems[j] || {};
      const id = String(it.selector_item_id || '');
      const name = String(it.show_name || '');
      if (id && name) items.push({ id: id, name: name });
    }
    if (r.type && items.length) {
      rows.push({ type: String(r.type), name: String(r.row_name || r.type), selectType: intOf(r.selection_type, 2), items: items });
    }
  }
  const panel = { rows: rows };
  PANEL_CACHE[g] = { at: Date.now(), panel: panel };
  return panel;
}

async function home() {
  try {
    const res = await fetchAppRank('all', 'hot', 0, []);
    if (res.items.length) return { categories: CATEGORIES, items: res.items };
  } catch (e) {
    host.log('App 热播榜首页失败，切换网页兜底：' + (e && e.message ? e.message : e));
  }
  try {
    const rd = routerData(await webGet(BASE + '/rank/hot-drama'));
    const page = rd && rd.loaderData ? rd.loaderData['rank_hot-drama/page'] : null;
    const content = page && page.content ? page.content : page;
    const items = rankItems(content ? content.rankList : null);
    if (items.length) return { categories: CATEGORIES, items: items };
  } catch (e) {
    host.log('网页热播榜失败：' + (e && e.message ? e.message : e));
  }
  const rd = routerData(await webGet(BASE + '/category/real-drama/romance?page=1'));
  const v = rd && rd.loaderData ? rd.loaderData['category_$'] : null;
  if (!v) throw host.error('E_PARSE', '红果页面结构已变化');
  return { categories: CATEGORIES, items: categoryItems(v.recommendList) };
}

async function category(arg) {
  const id = String(arg && arg.id ? arg.id : '');
  const p = Math.max(1, parseInt(arg && arg.page, 10) || 1);
  if (id === '__filter') {
    const filterIds = Array.isArray(arg && arg.filters) ? arg.filters.map(String) : [];
    const genre = filterIds.find(function (x) { return x === 'short_play' || x === 'comic_series' || x === 'ai_series'; }) || '';
    const panel = await filterPanel({ genre: genre });
    const selection = {};
    const typeMap = {};
    for (let i = 0; i < panel.rows.length; i++) {
      const row = panel.rows[i];
      selection[row.type] = [];
      for (let j = 0; j < row.items.length; j++) typeMap[row.items[j].id] = row.type;
    }
    for (let i = 0; i < filterIds.length; i++) {
      const fid = filterIds[i];
      const kind = typeMap[fid];
      if (kind && selection[kind].indexOf(fid) < 0) selection[kind].push(fid);
    }
    const off = Math.max(0, intOf(arg && arg.offset, (p - 1) * 12));
    const sess = String(arg && arg.sessionId ? arg.sessionId : '');
    const seenIds = Array.isArray(arg && arg.seenIds) ? arg.seenIds : [];
    const data = await categoryLandpage(selection, off, sess, seenIds, false);
    const items = [];
    const raw = Array.isArray(data.video_data) ? data.video_data : [];
    for (let i = 0; i < raw.length; i++) {
      const it = parseAppVideoData(raw[i], 0);
      if (it) items.push(it);
    }
    const nextOff = intOf(data.next_offset, off + items.length);
    const nextSess = String(data.session_id || sess);
    return {
      items: items, page: p,
      hasMore: Boolean(data.has_more) && nextOff > off && nextSess.length > 0,
      nextOffset: nextOff, sessionId: nextSess,
    };
  }
  if (id.indexOf('rank:') === 0) {
    const parts = id.split(':');
    if (parts.length === 3 && RANK_SELECTED[parts[1]] && RANK_SUB_IDS[parts[1]][parts[2]]) {
      const off = intOf(arg && arg.offset, (p - 1) * 20);
      try {
        const res = await fetchAppRank(parts[1], parts[2], off, arg && arg.seenIds);
        return { items: res.items, page: p, hasMore: res.hasMore, nextOffset: res.nextOffset, sessionId: res.sessionId };
      } catch (e) {
        host.log('App 榜单失败：' + (e && e.message ? e.message : e));
        if (parts[2] === 'hot' || parts[2] === 'new') {
          const webName = parts[2] === 'new' ? 'new-drama' : 'hot-drama';
          const rd = routerData(await webGet(BASE + '/rank/' + webName + (p > 1 ? '?page=' + p : '')));
          const page = rd && rd.loaderData ? rd.loaderData['rank_' + webName + '/page'] : null;
          const content = page && page.content ? page.content : page;
          if (content) {
            const pg = content.pagination || (page && page.pagination) || {};
            const total = parseInt(pg.totalPages, 10) || 0;
            return { items: rankItems(content.rankList), page: p, hasMore: total > 0 && p < total };
          }
        }
        throw e;
      }
    }
    const name = id.slice(5);
    if (!/^(hot|new)-drama$/.test(name)) throw host.error('E_NOT_FOUND', '榜单项不存在');
    const url = BASE + '/rank/' + name + (p > 1 ? '?page=' + p : '');
    const rd = routerData(await webGet(url));
    const page = rd && rd.loaderData ? rd.loaderData['rank_' + name + '/page'] : null;
    const content = page && page.content ? page.content : page;
    if (!content) throw host.error('E_PARSE', '榜单结构已变化');
    const pg = content.pagination || (page && page.pagination) || {};
    const total = parseInt(pg.totalPages, 10) || 0;
    return { items: rankItems(content.rankList), page: p, hasMore: total > 0 && p < total };
  }
  const parts = id.split(':');
  if (parts.length !== 3 || parts[0] !== 'type') throw host.error('E_NOT_FOUND', '分类不存在');
  if (!/^[a-z-]+$/.test(parts[1]) || !/^[a-z-]+$/.test(parts[2])) throw host.error('E_NOT_FOUND', '分类不存在');
  const rd = routerData(await webGet(BASE + '/category/' + parts[1] + '/' + parts[2] + '?page=' + p));
  const v = rd && rd.loaderData ? rd.loaderData['category_$'] : null;
  if (!v) throw host.error('E_PARSE', '分类结构已变化');
  const pg = v.pagination || {};
  const total = parseInt(pg.totalPages, 10) || 0;
  return { items: categoryItems(v.recommendList), page: p, hasMore: total > 0 && p < total };
}

const SEARCH_CURSORS = {};

async function search(arg) {
  const q = String(arg && arg.keyword ? arg.keyword : '').trim();
  if (!q) return { items: [], page: 1, hasMore: false };
  const p = Math.max(1, intOf(arg && arg.page, 1));
  let offset = (p - 1) * 10;
  let passback = '';
  const rawCursor = String((arg && arg.cursor) || (p > 1 ? (SEARCH_CURSORS[q + '|' + p] || '') : '')).trim();
  if (rawCursor) {
    const sep = rawCursor.indexOf('|');
    if (sep >= 0) {
      offset = Math.max(0, intOf(rawCursor.slice(0, sep), offset));
      passback = rawCursor.slice(sep + 1);
    } else {
      offset = Math.max(0, intOf(rawCursor, offset));
    }
  }
  const hosts = [HOST_C, HOST_R];
  let lastErr = null;
  for (let hi = 0; hi < hosts.length; hi++) {
    try {
      const pairs = [
        ['query', q], ['count', '0'], ['offset', String(offset)],
        ['bookshelf_search_plan', '4'], ['live_room_id', '0'], ['user_is_login', '0'],
        ['bookstore_tab', '-1'], ['clicked_content', 'page_search_button'],
        ['use_lynx', 'false'], ['only_feed', 'false'], ['from_rs', 'false'],
        ['only_large_card', 'false'], ['search_source', '0'], ['use_correct', 'false'],
        ['is_first_enter_search', offset === 0 ? 'true' : 'false'],
      ];
      if (passback) pairs.push(['passback', passback]);
      const j = await signedAppRequest(hosts[hi], '/reading/bookapi/search/tab/v', pairs, null, 'GET', 15000);
      if (String(j.code) !== '0' || !Array.isArray(j.search_tabs)) {
        lastErr = host.error('E_HTTP', '搜索 code=' + j.code);
        continue;
      }
      const tabs = j.search_tabs;
      let tab = tabs.find(function (t) { return intOf(t.tab_type, 0) === 11 || t.title === '综合'; }) ||
        tabs.find(function (t) { return intOf(t.tab_type, 0) === 29; }) ||
        tabs[0];
      const items = [];
      const seen = {};
      const rows = (tab && Array.isArray(tab.data)) ? tab.data : [];
      for (let i = 0; i < rows.length; i++) {
        const cm = rows[i] || {};
        let vds = Array.isArray(cm.video_data) ? cm.video_data : (cm.video_data && typeof cm.video_data === 'object' ? [cm.video_data] : []);
        const fallbackSid = String(cm.book_id || cm.search_result_id || '').trim();
        for (let k = 0; k < vds.length; k++) {
          const vd = vds[k] || {};
          const it = parseAppVideoData(vd, 0);
          if (!it) continue;
          if (!it.id && fallbackSid) it.id = fallbackSid;
          if (!it.id || seen[it.id]) continue;
          seen[it.id] = 1;
          items.push(it);
        }
      }
      if (!items.length && tabs.length > 1) {
        for (let ti = 0; ti < tabs.length; ti++) {
          const rows2 = Array.isArray(tabs[ti].data) ? tabs[ti].data : [];
          for (let i = 0; i < rows2.length; i++) {
            const vds = Array.isArray(rows2[i].video_data) ? rows2[i].video_data : [];
            for (let k = 0; k < vds.length; k++) {
              const it = parseAppVideoData(vds[k], 0);
              if (!it || seen[it.id]) continue;
              seen[it.id] = 1;
              items.push(it);
            }
          }
        }
      }
      const nextOff = intOf(tab && tab.next_offset, offset + items.length);
      const nextPb = String((tab && tab.passback) || '');
      const nextCursor = nextOff + '|' + nextPb;
      if (nextPb || nextOff > offset) {
        SEARCH_CURSORS[q + '|' + (p + 1)] = nextCursor;
      }
      return {
        items: items, page: p,
        hasMore: Boolean(tab && tab.has_more) && items.length > 0,
        nextOffset: nextOff,
        nextCursor: nextCursor,
      };
    } catch (e) {
      lastErr = e;
    }
  }
  // Web suggestion fallback so search never completely fails even if search/tab rejects
  try {
    const sug = await suggestions({ keyword: q, limit: 20 });
    if (sug.items.length) return { items: sug.items, page: 1, hasMore: false };
  } catch (e) {}
  throw lastErr || host.error('E_HTTP', '搜索失败');
}

async function suggestions(arg) {
  const q = String(arg && arg.keyword ? arg.keyword : '').trim();
  if (!q) return { items: [] };
  const limit = Math.max(1, Math.min(20, intOf(arg && arg.limit, 10)));
  const r = await host.http.request({
    url: BASE + '/incent_resource/suggestion?app_id=8662&query=' + encodeURIComponent(q) + '&count=' + limit,
    method: 'GET',
    headers: { 'User-Agent': WEB_UA, 'Referer': BASE + '/', 'Accept': 'application/json', 'Accept-Language': 'zh-CN,zh;q=0.9' },
    timeout: 6000,
  });
  if (r.status !== 200 || !r.body) return { items: [] };
  let root;
  try { root = parseJSONSafe(String(r.body)); } catch (e) { return { items: [] }; }
  const records = (Array.isArray(root.suggest_list) ? root.suggest_list : null) ||
    (root.data && Array.isArray(root.data.suggest_list) ? root.data.suggest_list : []);
  const items = [];
  const seen = {};
  for (let i = 0; i < records.length && items.length < limit; i++) {
    const rec = records[i] || {};
    if (rec.word_type !== 'short_play_name') continue;
    const vd = Object.assign({}, rec.video_data || {});
    if (looksSID(rec.keyword)) vd.series_id_str = String(rec.keyword).trim();
    if (!vd.series_title && !vd.title && rec.name) vd.series_title = String(rec.name).trim();
    const it = parseAppVideoData(vd, 0);
    if (!it || seen[it.id]) continue;
    seen[it.id] = 1;
    items.push(it);
  }
  return { items: items };
}

function normalizeEpisodes(raw) {
  if (!raw.length) return raw;
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const localEp = i + 1;
    let name = String(raw[i].name || '').trim();
    if (!name || /^第?\s*0*\d{1,5}\s*[集话話回期章]?$/.test(name)) {
      name = '第' + localEp + '集';
    } else {
      const m = /^第\s*0*(\d{1,5})\s*集(?:\s*[·:\-\s]\s*(.+))?$/.exec(name);
      if (m && parseInt(m[1], 10) > raw.length) {
        name = m[2] && m[2].trim() ? ('第' + localEp + '集 · ' + m[2].trim()) : ('第' + localEp + '集');
      }
    }
    out.push({ id: raw[i].id, name: name, duration: raw[i].duration || 0 });
  }
  return out;
}

async function fetchSeriesLanding(sid) {
  try {
    const out = [];
    const seen = {};
    let offset = 0;
    let sessionId = '';
    for (let page = 0; page < 6; page++) {
      const pairs = [
        ['scene', '10'],
        ['from', 'same_ip_same_series_land_page'],
        ['stick_ids', sid],
        ['offset', String(offset)],
      ];
      if (sessionId) pairs.push(['session_id', sessionId]);
      const j = await signedAppRequest(HOST_B, '/reading/bookapi/plan/v', pairs, null, 'GET', 10000);
      if (String(j.code) !== '0') break;
      let data = j.data || j;
      if (Array.isArray(data) && data.length) data = data[0];
      else if (data && Array.isArray(data.data) && data.data.length) data = data.data[0];
      if (!data || typeof data !== 'object') break;
      if (data.session_id) sessionId = String(data.session_id);
      const cells = Array.isArray(data.cell_data) ? data.cell_data : [data];
      let added = 0;
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i] || {};
        const vds = Array.isArray(c.video_data) ? c.video_data : (c.video_data && typeof c.video_data === 'object' ? [c.video_data] : []);
        for (let k = 0; k < vds.length; k++) {
          const it = parseAppVideoData(vds[k], 0);
          if (it && !seen[it.id]) { seen[it.id] = 1; out.push(it); added++; }
        }
      }
      const nextOff = intOf(data.next_offset, offset + added);
      if (!data.has_more || added === 0 || nextOff <= offset) break;
      offset = nextOff;
    }
    return out;
  } catch (e) {
    return [];
  }
}

async function fetchWebDetail(sid) {
  const rd = routerData(await webGet(BASE + '/player/' + sid));
  const ld = rd && rd.loaderData ? rd.loaderData : null;
  let page = ld ? (ld['player_(series_id)/page'] || ld['player_(series_id)/(vid)/page'] || ld['detail_page']) : null;
  if (!page && ld) {
    const keys = Object.keys(ld);
    for (let i = 0; i < keys.length; i++) {
      if (keys[i].indexOf('player_') === 0 && ld[keys[i]] && ld[keys[i]].seriesDetail) { page = ld[keys[i]]; break; }
    }
  }
  const sd = page && page.seriesDetail ? page.seriesDetail : null;
  if (!sd) return null;
  const episodes = [];
  const vids = Array.isArray(sd.vid_list) ? sd.vid_list : [];
  for (let i = 0; i < vids.length; i++) {
    const vid = String(vids[i] || '');
    if (vid) episodes.push({ id: vid, name: '第' + (i + 1) + '集', duration: 0 });
  }
  const cast = [];
  const seenCast = {};
  for (let i = 0; i < (sd.celebrities || []).length; i++) {
    const c = sd.celebrities[i] || {};
    if (c.is_label) continue;
    const name = firstNonEmpty(c.nickname, c.name);
    const cid = firstNonEmpty(c.celebrity_id, c.actor_id);
    if (!name || seenCast[cid + '|' + name]) continue;
    seenCast[cid + '|' + name] = 1;
    cast.push({
      id: cid, name: name,
      avatar: String(c.avatar || '').replace(/^http:\/\//, 'https://'),
      role: firstNonEmpty(c.sub_title, c.role),
    });
  }
  const social = (page && page.seriesSocialInfo) || {};
  return {
    title: String(sd.series_name || ''),
    cover: String(sd.series_cover || '').replace(/^http:\/\//, 'https://'),
    desc: String(sd.series_intro || '').trim(),
    tags: Array.isArray(sd.tags) ? sd.tags.map(String).filter(Boolean) : [],
    cast: cast,
    episodes: episodes,
    totalEps: Math.max(intOf(sd.episode_cnt, 0), episodes.length),
    episodeLabel: String(sd.episode_right_text || '').trim(),
    favoriteCount: intOf(social.series_favorite_count, 0),
    rating: Number(social.rating) || 0,
    ratingCount: String(social.rating_count || ''),
    hotText: String((social.hot_score_data && social.hot_score_data.text) || ''),
    onlineTime: intOf(sd.first_visible_time, 0),
  };
}

async function fetchAppDirectory(sid) {
  const hosts = [HOST_A, HOST_B, HOST_C, HOST_R, HOST_HL, HOST_LF];
  for (let hi = 0; hi < hosts.length; hi++) {
    try {
      const j = await signedAppRequest(hosts[hi], '/reading/bookapi/directory/all_items/v', [['book_id', sid]], null, 'GET', 12000);
      const code = j.code != null ? String(j.code) : '0';
      if (code !== '0' && String(j.message || '').toUpperCase() !== 'SUCCESS') continue;
      const data = j.data || {};
      const info = data.book_info || {};
      const rawEps = Array.isArray(data.item_data_list) ? data.item_data_list : [];
      const episodes = [];
      for (let i = 0; i < rawEps.length; i++) {
        const m = rawEps[i] || {};
        const vid = firstNonEmpty(m.item_id, m.vid);
        if (!vid) continue;
        episodes.push({ id: vid, name: String(m.title || ('第' + (i + 1) + '集')), duration: 0 });
      }
      if (!episodes.length) continue;
      return {
        title: firstNonEmpty(info.book_name, info.original_book_name),
        cover: String(info.thumb_url || '').replace(/^http:\/\//, 'https://'),
        desc: String(info.abstract || ''),
        author: firstNonEmpty(info.author, info.source),
        totalEps: Math.max(intOf(info.serial_count, 0), episodes.length),
        onlineTime: intOf(info.create_time, 0),
        episodes: episodes,
      };
    } catch (e) {}
  }
  return null;
}

async function detail(arg) {
  const sid = String(arg && arg.id ? arg.id : '').trim();
  if (!/^\d{1,30}$/.test(sid)) throw host.error('E_NOT_FOUND', '剧集编号无效');
  const results = await Promise.allSettled([
    fetchWebDetail(sid),
    fetchAppDirectory(sid),
    fetchSeriesLanding(sid),
  ]);
  const w = results[0].status === 'fulfilled' ? results[0].value : null;
  const dir = results[1].status === 'fulfilled' ? results[1].value : null;
  const landed = results[2].status === 'fulfilled' ? (results[2].value || []) : [];

  const title = firstNonEmpty(w && w.title, dir && dir.title);
  const cover = firstNonEmpty(w && w.cover, dir && dir.cover);
  const rawEps = (dir && dir.episodes.length >= ((w && w.episodes.length) || 0)) ? dir.episodes : ((w && w.episodes) || []);
  if (!rawEps.length) throw host.error('E_PARSE', '该剧没有可播放分集');
  const episodes = normalizeEpisodes(rawEps);
  const cast = (w && w.cast) || [];
  const actors = cast.map(function (c) { return c.name; });
  const totalEps = Math.max((w && w.totalEps) || 0, (dir && dir.totalEps) || 0, episodes.length);

  let seasons = [];
  if (landed.length > 0) {
    const seenS = {};
    for (let i = 0; i < landed.length; i++) {
      if (!seenS[landed[i].id]) { seenS[landed[i].id] = 1; seasons.push(landed[i]); }
    }
    if (!seenS[sid]) {
      seasons.unshift({ id: sid, title: title, cover: cover, episodeCount: totalEps, orientation: 'portrait' });
    }
    if (seasons.length <= 1) seasons = [];
  }

  return {
    title: title,
    cover: cover,
    desc: firstNonEmpty(w && w.desc, dir && dir.desc),
    author: (dir && dir.author) || '',
    tags: (w && w.tags) || [],
    actors: actors,
    cast: cast,
    seasons: seasons,
    totalEps: totalEps,
    episodeLabel: (w && w.episodeLabel) || ('共' + totalEps + '集'),
    favoriteCount: (w && w.favoriteCount) || 0,
    rating: (w && w.rating) || 0,
    ratingCount: (w && w.ratingCount) || '',
    hotText: (w && w.hotText) || '',
    onlineTime: firstPos(w && w.onlineTime, dir && dir.onlineTime),
    lines: [{ name: '红果短剧', episodes: episodes }],
  };
}

async function peopleRank(arg) {
  const dev = await ensureDevice(false);
  const off = Math.max(0, intOf(arg && arg.offset, 0));
  const limit = Math.max(1, Math.min(50, intOf(arg && arg.limit, 20)));
  const sess = String(arg && arg.sessionId ? arg.sessionId : '');
  const startRank = Math.max(0, intOf(arg && arg.startRank, off));
  const first = off === 0;
  const url = HOST_C + '/reading/bookapi/bookmall/cell/change/v:version/?' +
    'background_selected_items=&category_id=0&cell_id=7470092475068071998&cell_sub_id=0' +
    '&client_req_type=2&client_template=2&filter_ids=&gender=2&limit=' + limit + '&offset=' + off +
    '&panel_selected_items=&selected_items=ranklist_celebrity&session_id=' + encodeURIComponent(first ? '' : sess) +
    '&sub_selected_items=ranklist_series_actor&tab_type=' + (first ? 26 : 18) +
    '&unlimited_selector_change_type=0&' + listQueryStr(dev, Date.now());
  const j = await appGetJSON(url, 15000);
  const data = j.data || {};
  const cv = data.cell_view || {};
  let rankDate = '';
  if (typeof cv.cell_data_json === 'string') {
    try { const parsed = JSON.parse(cv.cell_data_json); rankDate = String(parsed.rank_list_date || ''); } catch (e) {}
  }
  const items = [];
  let r = startRank;
  const cells = Array.isArray(cv.cell_data) ? cv.cell_data : [];
  for (let i = 0; i < cells.length; i++) {
    const users = Array.isArray(cells[i] && cells[i].ugc_user_data) ? cells[i].ugc_user_data : [];
    for (let k = 0; k < users.length; k++) {
      const m = users[k] || {};
      const base = (m.user_info && m.user_info.base_info) || {};
      const id = String(base.actor_id_str || '');
      const name = cleanHtmlText(base.user_name);
      if (!id || !name) continue;
      r++;
      const ch = m.rank_change_data || {};
      const subTitles = [];
      const rawSubs = Array.isArray(m.sub_title_list) ? m.sub_title_list : [];
      for (let s = 0; s < rawSubs.length; s++) {
        const txt = cleanHtmlText(rawSubs[s] && rawSubs[s].content);
        if (txt) subTitles.push(txt);
      }
      items.push({
        id: id, name: name,
        avatar: String(base.user_avatar || '').replace(/^http:\/\//, 'https://'),
        rank: r,
        score: String((m.rec_text_item && m.rec_text_item.RecommendText) || ''),
        intro: cleanHtmlText(m.intro),
        subTitles: subTitles,
        change: intOf(ch.rank_change_type, 3),
        changeNum: intOf(ch.ChangeNum, 0),
      });
    }
  }
  const nextOff = intOf(data.next_offset, 0) > 0 ? intOf(data.next_offset, 0) : off + items.length;
  return {
    items: items,
    rankDate: rankDate,
    hasMore: Boolean(data.has_more) && items.length > 0,
    nextOffset: nextOff,
    sessionId: String(data.session_id || sess),
  };
}

async function person(arg) {
  const id = String(arg && arg.id ? arg.id : '').trim();
  if (!/^\d{1,30}$/.test(id)) throw host.error('E_NOT_FOUND', '演员 ID 无效');
  const dev = await ensureDevice(false);
  const q = listQueryStr(dev, Date.now());
  const fetchHP = async () => {
    try { return await appGetJSON(HOST_B + '/reading/user/celebrity/homepage/v1/?encrypted_celebrity_id=' + id + '&' + q, 15000); }
    catch (e) { return await signedAppRequest(HOST_B, '/reading/user/celebrity/homepage/v1/', [['encrypted_celebrity_id', id]], null, 'GET', 15000); }
  };
  const fetchWK = async () => {
    try { return await appGetJSON(HOST_B + '/reading/user/celebrity/works/v1/?encrypted_celebrity_ids=' + id + '&offset=0&count=200&req_scene=0&' + q, 15000); }
    catch (e) { return await signedAppRequest(HOST_B, '/reading/user/celebrity/works/v1/', [['encrypted_celebrity_ids', id], ['offset', '0'], ['count', '200'], ['req_scene', '0']], null, 'GET', 15000); }
  };
  const results = await Promise.allSettled([fetchHP(), fetchWK()]);
  const hp = results[0].status === 'fulfilled' ? (results[0].value.data || {}) : {};
  const wk = results[1].status === 'fulfilled' ? (results[1].value.data || {}) : {};
  const info = hp.celebrity_info || {};
  const related = [];
  const rawRel = Array.isArray(info.related_celebrities) ? info.related_celebrities : [];
  for (let i = 0; i < rawRel.length; i++) {
    const m = rawRel[i] || {};
    const cid = String(m.celebrity_id || '');
    const cname = String(m.nickname || '');
    if (cid && cname) {
      related.push({
        id: cid, name: cname,
        avatar: String(m.avatar || '').replace(/^http:\/\//, 'https://'),
        intro: String(m.intro || ''),
      });
    }
  }
  const wBucket = (wk.works && wk.works[id]) || {};
  const works = [];
  const seen = {};
  const rawWorks = Array.isArray(wBucket.video_list) ? wBucket.video_list : [];
  for (let i = 0; i < rawWorks.length; i++) {
    const it = parseAppVideoData(rawWorks[i], 0);
    if (!it || seen[it.id]) continue;
    seen[it.id] = 1;
    works.push(it);
  }
  return {
    person: {
      id: id,
      name: String(info.nickname || ''),
      avatar: String(info.avatar || '').replace(/^http:\/\//, 'https://'),
      intro: String(info.intro || ''),
    },
    related: related,
    works: works,
    total: Math.max(intOf(wBucket.total_count, 0), works.length),
  };
}

function modelOf(entry) {
  if (!entry) return null;
  if (entry.video_model != null) {
    const v = entry.video_model;
    if (typeof v === 'string') {
      const t = v.trim();
      if (!t) return null;
      if (t.charAt(0) === '{') {
        try { return parseJSONSafe(t); } catch (e) { return null; }
      }
      const raw = b64ToBytes(t);
      if (raw && raw.length > 2) {
        try {
          const decoded = host.codec.convert(bytesToHex(raw), 'hex', 'utf8').trim();
          if (decoded.charAt(0) === '{') return parseJSONSafe(decoded);
        } catch (e) {}
      }
      return null;
    }
    return v && typeof v === 'object' ? v : null;
  }
  if (entry.video_list && typeof entry.video_list === 'object') return entry;
  return null;
}

function intOf(v, d) {
  const n = parseInt(v, 10);
  return isNaN(n) ? d : n;
}

const QUALITY_MAP = { 1: '1080p', 10: '720p', 20: '540p', 30: '480p', 40: '360p' };
const SPADE_URL_CONST = hexToBytes('4dd4c2e6b83162090e52b3c7a6733ba41cb2462b829ab58a196b39db57177524f49baf7f08e8d68d26a72e37c1a95a2f1f05a51892aef2949732b62a38aadd58');
const FALLBACK_API_DOMAINS = ['fqnovel.com', 'snssdk.com', 'bytedanceapi.com', 'byteimg.com', 'pstatp.com'];

let PLAYER_V5_IDENTITY = null;
const PLAYER_V5_REJECTED = {};
const PLAYER_V5_BINDING_REFRESHED = {};
const PLAYER_V5_REJECT_TTL_MS = 45000;
let REGISTER_V5_INFLIGHT = null;
let PREFERRED_PRELOAD_HOST = '';
let PREFERRED_SINGLE_HOST = '';

function isUsablePlayerId(id) {
  return Boolean(id && /^\d{10,24}$/.test(String(id.device_id || '')) && /^\d{10,24}$/.test(String(id.iid || '')) && id.cdid);
}

function playerBindingValue(value) {
  return typeof value === 'string' && value.length <= 4096 && !/[^\x21-\x7e]/.test(value) ? value : '';
}

function playerBindingFields(id) {
  return { device_token: playerBindingValue(id && id.device_token), klink_egdi: playerBindingValue(id && id.klink_egdi) };
}

function needsPlayerBindingMigration(id) {
  // A versioned snapshot has already processed the optional registration fields.
  return Boolean(isUsablePlayerId(id) && id.device_id !== FALLBACK_PLAYER_ID.device_id &&
    Number(id.bindingVersion || 0) < 1 && !playerBindingValue(id.device_token) && !playerBindingValue(id.klink_egdi));
}

function isPlayerRejected(did) {
  const key = String(did || '');
  const at = key ? Number(PLAYER_V5_REJECTED[key] || 0) : 0;
  if (!at) return false;
  if (Date.now() - at > PLAYER_V5_REJECT_TTL_MS) {
    delete PLAYER_V5_REJECTED[key];
    return false;
  }
  return true;
}

function markPlayerOk(did) {
  if (did) delete PLAYER_V5_REJECTED[String(did)];
}

function loadSavedPlayerV5() {
  try {
    const saved = host.storage.get('hg.player.v5.v1');
    if (isUsablePlayerId(saved)) {
      return {
        device_id: String(saved.device_id),
        iid: String(saved.iid),
        cdid: String(saved.cdid),
        openudid: String(saved.openudid || OPENUDID),
        registeredAt: Number(saved.registeredAt || 0),
        bindingVersion: Number(saved.bindingVersion || 0),
        device_token: playerBindingValue(saved.device_token),
        klink_egdi: playerBindingValue(saved.klink_egdi),
      };
    }
  } catch (e) {}
  return null;
}

function savePlayerV5(id) {
  PLAYER_V5_IDENTITY = id;
  if (id && id.device_id) markPlayerOk(id.device_id);
  try { host.storage.set('hg.player.v5.v1', id); } catch (e) {}
}

function removeSavedPlayerV5Storage(did) {
  try {
    const saved = host.storage.get('hg.player.v5.v1');
    if (saved && String(saved.device_id || '') === String(did || '')) host.storage.remove('hg.player.v5.v1');
  } catch (e) {}
}

function clearSavedPlayerV5(did, keepStorage) {
  const key = String(did || '');
  if (key) PLAYER_V5_REJECTED[key] = Date.now();
  if (PLAYER_V5_IDENTITY && PLAYER_V5_IDENTITY.device_id === key) PLAYER_V5_IDENTITY = null;
  if (!keepStorage && key) removeSavedPlayerV5Storage(key);
}

function primaryPlayerV5Identity() {
  if (isUsablePlayerId(PLAYER_V5_IDENTITY) && !isPlayerRejected(PLAYER_V5_IDENTITY.device_id)) return PLAYER_V5_IDENTITY;
  const saved = loadSavedPlayerV5();
  if (saved && !isPlayerRejected(saved.device_id)) {
    PLAYER_V5_IDENTITY = saved;
    return saved;
  }
  if (!isPlayerRejected(FALLBACK_PLAYER_ID.device_id)) return FALLBACK_PLAYER_ID;
  return null;
}

function ttEncrypt(jsonBytes) {
  const compressed = gzipStore(jsonBytes);
  const rand = hexToBytes(host.crypto.randomHex(32));
  const rHash = sha512Bytes(rand);
  const derived = sha512Bytes(concat(rHash, SPADE_URL_CONST));
  const key = derived.subarray(0, 16);
  const iv = derived.subarray(16, 32);
  const compHash = sha512Bytes(compressed);
  const plain = concat(compHash, compressed);
  const cipherHex = host.crypto.aes({
    op: 'encrypt', mode: 'cbc', padding: 'pkcs7',
    key: bytesToHex(key), keyEncoding: 'hex',
    iv: bytesToHex(iv), ivEncoding: 'hex',
    data: bytesToHex(plain), in: 'hex', out: 'hex',
  });
  return concat(Uint8Array.from([0x74, 0x63, 0x05, 0x10, 0x00, 0x00]), rand, hexToBytes(cipherHex));
}

async function registerPlayerV5Impl(useDirect) {
  const nowMs = Date.now();
  const cdid = genUUID4();
  const openudid = host.crypto.randomHex(8);
  const header = {
    display_name: '红果免费短剧', update_version_code: 74332, manifest_version_code: 74332,
    app_version_minor: '7.4.3.32', aid: 8662, channel: 'update_64', package: 'com.phoenix.read',
    app_version: '7.4.3.32', version_code: 74332, sdk_version: '3.7.0-rc.34-fanqie-xiaoshuo',
    sdk_target_version: 29, git_hash: '3a88f4e', os: 'Android', os_version: '16', os_api: 36,
    device_model: '25053RT47C', device_brand: 'Redmi', device_manufacturer: 'Redmi',
    cpu_abi: 'arm64-v8a', release_build: 'b5e187f', density_dpi: 520, display_density: 'mdpi',
    resolution: '1280x2772', language: 'zh', timezone: 8, access: 'wifi', not_request_sender: 0,
    carrier: 'CHINA MOBILE', mcc_mnc: '46000', rom: 'eng.root.20231116.160340',
    rom_version: 'W528JS release-keys', cdid: cdid,
    sig_hash: '56a962410c494bbaf0b58dba20cae56f', openudid: openudid,
    clientudid: genUUID4(), ipv6_list: [], region: 'CN', tz_name: 'Asia/Shanghai',
    tz_offset: 28800, sim_region: 'cn', sim_serial_number: [], oaid_may_support: false,
    req_id: genUUID4(), device_platform: 'android',
    custom: { account_region_src: 'fallback', account_region: 'cn', host_bit: 64, dragon_device_type: 'phone' },
    pre_installed_channel: '', apk_first_install_time: nowMs, is_system_app: 0, sdk_flavor: 'china', guest_mode: 0,
  };
  const payload = utf8Bytes(JSON.stringify({ _gen_time: nowMs, header: header, magic_tag: 'ss_app_log' }));
  try {
    const wire = ttEncrypt(payload);
    const stub = md5Hex(wire).toUpperCase();
    const wireB64 = b64(wire);
    for (let i = 0; i < V5_REG_URLS.length; i++) {
      const url = V5_REG_URLS[i];
      if (host.http && typeof host.http.allowed === 'function' && !host.http.allowed(url)) continue;
      try {
        const r = await host.http.request({
          url: url, method: 'POST', direct: useDirect,
          headers: {
            'User-Agent': V5_REG_UA,
            'Accept': 'application/json',
            'Content-Type': 'application/octet-stream;tt-data=a',
            'log-encode-type': 'gzip',
            'x-ss-dp': '8662',
            'x-ss-req-ticket': String(nowMs),
            'x-vc-bdturing-sdk-version': '4.0.3.cn',
            'lc': '101',
            'sdk-version': '2',
            'passport-sdk-version': '5051452',
            'x-neptune': '-8|50:51:59:30:40:47:49:39',
            'x-ss-stub': stub,
          },
          body: wireB64, bodyType: 'base64', timeout: 10000,
        });
        if (r.status !== 200 || !r.body) continue;
        const j = parseJSONSafe(String(r.body));
        const code = j.code != null ? intOf(j.code, 0) : intOf(j.Code, 0);
        if (code !== 0) continue;
        const did = firstNonEmpty(j.device_id_str, j.device_id);
        const iid = firstNonEmpty(j.install_id_str, j.install_id, j.iid);
        if (/^\d{10,24}$/.test(did) && /^\d{10,24}$/.test(iid)) {
          return Object.assign({ device_id: did, iid: iid, cdid: cdid, openudid: openudid, registeredAt: Date.now(), bindingVersion: 1 }, playerBindingFields(j));
        }
      } catch (e) {}
    }
  } catch (e) {
    host.log('V5 匿名播放设备注册失败：' + (e && e.message ? e.message : e));
  }
  try {
    const dev = await ensureDevice(true);
    if (isUsablePlayerId(dev) && dev.device_id !== FALLBACK_PLAYER_ID.device_id) {
      return Object.assign({ device_id: dev.device_id, iid: dev.iid, cdid: dev.cdid, openudid: dev.openudid || OPENUDID, registeredAt: Date.now(), bindingVersion: 1 }, playerBindingFields(dev));
    }
  } catch (e) {}
  return null;
}

async function registerPlayerV5(useDirect) {
  if (REGISTER_V5_INFLIGHT) return await REGISTER_V5_INFLIGHT;
  const task = registerPlayerV5Impl(useDirect);
  REGISTER_V5_INFLIGHT = task;
  try {
    return await task;
  } finally {
    if (REGISTER_V5_INFLIGHT === task) REGISTER_V5_INFLIGHT = null;
  }
}

function decryptSpadeURL(value, seedBytes) {
  if (!value || !seedBytes || !seedBytes.length) return '';
  const raw = b64ToBytes(value);
  if (!raw || raw.length < 20 || raw[0] !== 0xa8 || raw[2] !== 0x01 || raw[3] !== 0x00) return '';
  const n = Math.floor((raw.length - 4) / 16) * 16;
  if (n <= 0) return '';
  try {
    const h1 = sha512Bytes(seedBytes);
    const h2 = sha512Bytes(concat(h1, SPADE_URL_CONST));
    const key = h2.subarray(0, 16);
    const iv = h2.subarray(16, 32);
    const cipher = raw.subarray(4, 4 + n);
    const plainHex = host.crypto.aes({
      op: 'decrypt', mode: 'cbc', padding: 'none',
      key: bytesToHex(key), keyEncoding: 'hex',
      iv: bytesToHex(iv), ivEncoding: 'hex',
      data: bytesToHex(cipher), in: 'hex', out: 'hex',
    });
    const plain = hexToBytes(plainHex);
    let end = plain.length;
    if (end > 0) {
      const pad = plain[end - 1];
      if (pad >= 1 && pad <= 16 && pad <= end) end -= pad;
    }
    while (end > 0 && plain[end - 1] === 0) end--;
    if (end <= 0) return '';
    const out = host.codec.convert(bytesToHex(plain.subarray(0, end)), 'hex', 'utf8').trim();
    if (out.indexOf('https://') === 0 || out.indexOf('http://') === 0) return out.replace(/^http:\/\//, 'https://');
  } catch (e) {}
  return '';
}

function decodeMediaURL(value, seedBytes) {
  const s = String(value || '').trim();
  if (!s) return '';
  if (seedBytes) {
    const dec = decryptSpadeURL(s, seedBytes);
    if (dec) return dec;
  }
  if (s.indexOf('https://') === 0 || s.indexOf('http://') === 0) return s.replace(/^http:\/\//, 'https://');
  const raw = b64ToBytes(s);
  if (raw && raw.length > 8) {
    try {
      const text = host.codec.convert(bytesToHex(raw), 'hex', 'utf8').trim();
      if (text.indexOf('https://') === 0 || text.indexOf('http://') === 0) return text.replace(/^http:\/\//, 'https://');
    } catch (e) {}
  }
  return '';
}

function extractFallbackAPI(v) {
  if (!v) return '';
  if (typeof v === 'string') {
    const s = v.trim();
    if (s.charAt(0) === '{') {
      try {
        const o = JSON.parse(s);
        return String((o && o.fallback_api) || '').trim();
      } catch (e) {}
    }
    return s;
  }
  if (Array.isArray(v)) return String(v[0] || '').trim();
  if (typeof v === 'object') return String(v.fallback_api || '').trim();
  return '';
}

function isTrustedFallbackURL(rawUrl) {
  const m = /^https?:\/\/([a-zA-Z0-9.-]+)(?:\/|$)/.exec(String(rawUrl || ''));
  if (!m) return false;
  const h = m[1].toLowerCase();
  for (let i = 0; i < FALLBACK_API_DOMAINS.length; i++) {
    const suf = FALLBACK_API_DOMAINS[i];
    if (h === suf || h.endsWith('.' + suf)) return true;
  }
  return false;
}

function withQueryParam(rawUrl, key, val) {
  const qi = rawUrl.indexOf('?');
  const base = qi >= 0 ? rawUrl.slice(0, qi) : rawUrl;
  const qs = qi >= 0 ? rawUrl.slice(qi + 1) : '';
  const parts = qs ? qs.split('&').filter(function (p) { return p && p.split('=')[0] !== key; }) : [];
  parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(val));
  return base + '?' + parts.join('&');
}

function normalizeCodecFamily(codec) {
  const c = String(codec || '').toLowerCase();
  if (c === 'h264' || c === 'avc1' || c === 'avc') return 'h264';
  if (c === 'bytevc1' || c === 'h265' || c === 'hevc' || c === 'hvc1' || c === 'hev1') return 'hevc';
  return c;
}

function sortAndBuildStreams(choices) {
  const sorted = choices.slice().sort(function (a, b) {
    if (a.height !== b.height) return b.height - a.height;
    if (a.h264 !== b.h264) return a.h264 ? -1 : 1;
    const aClear = !a.key, bClear = !b.key;
    if (aClear !== bClear) return aClear ? -1 : 1;
    return b.bitrate - a.bitrate;
  });
  const seen = {};
  const streams = [];
  for (let i = 0; i < sorted.length && streams.length < 12; i++) {
    const c = sorted[i];
    const tag = c.name + '|' + normalizeCodecFamily(c.codec);
    if (seen[tag]) continue;
    seen[tag] = 1;
    streams.push({ url: c.url, format: 'mp4', key: c.key, name: c.name });
  }
  return {
    streams: streams,
    choices: sorted,
    maxHeight: sorted.length ? sorted[0].height : 0,
  };
}

function parseVideoModel(model, seedBytes) {
  const listRaw = model && model.video_list;
  const entries = [];
  if (Array.isArray(listRaw)) {
    for (let i = 0; i < listRaw.length; i++) entries.push(listRaw[i]);
  } else if (listRaw && typeof listRaw === 'object') {
    const ks = Object.keys(listRaw);
    for (let i = 0; i < ks.length; i++) entries.push(listRaw[ks[i]]);
  }
  const choices = [];
  let vc2 = 0;
  for (let i = 0; i < entries.length; i++) {
    const v = entries[i] || {};
    const meta = v.video_meta || {};
    const enc = v.encrypt_info || {};
    const codec = String(meta.codec_type || v.codec_type || '').toLowerCase();
    if (codec === 'bytevc2' || String(v.gear_des_key || '').toLowerCase().indexOf('bytevc2') >= 0) { vc2++; continue; }
    const urls = [];
    if (typeof v.main_url === 'string') urls.push(v.main_url);
    if (typeof v.backup_url === 'string') urls.push(v.backup_url);
    if (Array.isArray(v.backup_url_list)) {
      for (let j = 0; j < v.backup_url_list.length; j++) {
        if (typeof v.backup_url_list[j] === 'string') urls.push(v.backup_url_list[j]);
      }
    }
    let primary = '';
    for (let j = 0; j < urls.length; j++) {
      const dec = decodeMediaURL(urls[j], seedBytes);
      if (dec) { primary = dec; break; }
    }
    if (!primary) continue;
    let key = '';
    const spade = String(enc.spade_a || v.spade_a || '');
    if (spade || enc.encrypt === true || v.encrypt === true || enc.encryption_method === 'cenc-aes-ctr') {
      key = contentKey(spade);
      if (!key) continue;
    }
    const w = intOf(meta.vwidth, 0) || intOf(v.vwidth, 0);
    const h = intOf(meta.vheight, 0) || intOf(v.vheight, 0);
    const qMapDef = QUALITY_MAP[intOf(v.quality_type, 0)] || '';
    let height = parseInt(String(meta.definition || v.definition || qMapDef || '').toLowerCase().replace('p', ''), 10);
    if (!height || isNaN(height)) height = w > 0 && h > 0 ? Math.min(w, h) : 0;
    const definition = meta.definition || v.definition || qMapDef || (height ? height + 'p' : '');
    const bitrate = intOf(meta.bitrate, 0) || intOf(v.bitrate, 0);
    choices.push({
      url: primary, key: key, name: String(definition || '视频'), height: height,
      codec: codec, h264: normalizeCodecFamily(codec) === 'h264', bitrate: bitrate,
    });
  }
  const built = sortAndBuildStreams(choices);
  return {
    streams: built.streams,
    choices: built.choices,
    maxHeight: built.maxHeight,
    vc2: vc2,
    total: entries.length,
    expiresAt: intOf(model && model.url_expire, 0),
  };
}

async function fetchFallbackAPI(model, parentSeed, useDirect) {
  const fb = extractFallbackAPI(model && model.fallback_api);
  if (!fb || !isTrustedFallbackURL(fb)) return null;
  const cands = [withQueryParam(fb, 'codec_type', '1'), withQueryParam(fb, 'codec_type', '3'), fb];
  const tried = {};
  let best = null;
  for (let i = 0; i < cands.length; i++) {
    const target = cands[i];
    if (tried[target]) continue;
    tried[target] = 1;
    if (host.http && typeof host.http.allowed === 'function' && !host.http.allowed(target)) continue;
    try {
      const r = await host.http.request({
        url: target, method: 'GET', direct: useDirect,
        headers: { 'Accept': 'application/json', 'User-Agent': 'okhttp/4.12.0' },
        timeout: 15000,
      });
      if (r.status !== 200 || !r.body) continue;
      const outer = parseJSONSafe(String(r.body));
      const vi = outer.video_info || {};
      const c1 = outer.code != null ? outer.code : outer.Code;
      const c2 = vi.code != null ? vi.code : vi.Code;
      if ((c1 != null && intOf(c1, 0) !== 0) || (c2 != null && intOf(c2, 0) !== 0)) continue;
      const info = vi.data || outer.data;
      if (!info || typeof info !== 'object') continue;
      if (info.url_expire == null && model && model.url_expire != null) info.url_expire = model.url_expire;
      const infoSeed = info.key_seed ? b64ToBytes(info.key_seed) : parentSeed;
      const parsed = parseVideoModel(info, infoSeed);
      if (parsed.streams.length > 0) {
        if (!best || parsed.maxHeight > best.maxHeight || (parsed.maxHeight === best.maxHeight && parsed.streams.length > best.streams.length)) {
          best = parsed;
        }
        if (parsed.maxHeight >= 1080) break;
      }
    } catch (e) {}
  }
  return best;
}

async function materialize(model, useDirect) {
  const seed = model && model.key_seed ? b64ToBytes(model.key_seed) : null;
  const inlineRes = parseVideoModel(model, seed);
  let chosen = inlineRes;
  const needFallback = inlineRes.streams.length === 0 ||
    (inlineRes.vc2 > 0 && (inlineRes.maxHeight < 1080 || inlineRes.streams.length <= 1));
  if (needFallback) {
    const fbRes = await fetchFallbackAPI(model, seed, useDirect);
    if (fbRes && fbRes.streams.length > 0) {
      if (inlineRes.streams.length === 0) {
        host.log('通过 fallback_api 协商到 ' + fbRes.streams.map(function (s) { return s.name; }).join('/') + ' 兼容流');
        chosen = fbRes;
      } else {
        const merged = sortAndBuildStreams((inlineRes.choices || []).concat(fbRes.choices || []));
        if (merged.streams.length > inlineRes.streams.length || merged.maxHeight > inlineRes.maxHeight) {
          host.log('通过 fallback_api 补充兼容流：' + merged.streams.map(function (s) { return s.name; }).join('/'));
          chosen = {
            streams: merged.streams,
            maxHeight: merged.maxHeight,
            expiresAt: inlineRes.expiresAt || fbRes.expiresAt,
          };
        }
      }
    }
  }
  if (!chosen.streams.length) {
    if (inlineRes.vc2 > 0 && inlineRes.vc2 === inlineRes.total) {
      throw host.error('E_UNSUPPORTED', '该分集只有 VVC（bytevc2）编码，当前播放器不支持');
    }
    throw host.error('E_INTERNAL', '没有可用的媒体或解密密钥');
  }
  const out = { streams: chosen.streams };
  if (chosen.expiresAt > 0) out.expiresAt = chosen.expiresAt;
  return out;
}

function playerBasePairs(identity) {
  const id = identity || FALLBACK_PLAYER_ID;
  const pairs = APP_QUERY.concat(PLAYER_PROFILE_EXTRA, [['iid', id.iid], ['cdid', id.cdid], ['device_id', id.device_id]]);
  const klink = playerBindingValue(id.klink_egdi);
  if (klink) pairs.push(['klink_egdi', klink]);
  return pairs;
}

function playerBindingHeaders(headers, identity) {
  const token = playerBindingValue(identity && identity.device_token);
  if (token) headers['x-tt-dt'] = token;
  return headers;
}

function tabPairs(vid, identity) {
  return playerBasePairs(identity).concat([
    ['video_id', vid], ['video_id_type', '0'], ['device_level', '1'],
    ['need_all_video_definition', '1'], ['need_mp4_align', '0'], ['use_os_player', '0'],
    ['video_platform', '1024'], ['source', '0'], ['from_video_id', ''],
  ]);
}

function orderedPreloadHosts() {
  if (!PREFERRED_PRELOAD_HOST || PRELOAD_HOSTS.indexOf(PREFERRED_PRELOAD_HOST) < 0) return PRELOAD_HOSTS;
  return [PREFERRED_PRELOAD_HOST].concat(PRELOAD_HOSTS.filter(function (h) { return h !== PREFERRED_PRELOAD_HOST; }));
}

function orderedSingleHosts() {
  if (!PREFERRED_SINGLE_HOST || SINGLE_V5_HOSTS.indexOf(PREFERRED_SINGLE_HOST) < 0) return SINGLE_V5_HOSTS;
  return [PREFERRED_SINGLE_HOST].concat(SINGLE_V5_HOSTS.filter(function (h) { return h !== PREFERRED_SINGLE_HOST; }));
}

function maxStreamHeight(res) {
  if (!res || !Array.isArray(res.streams) || !res.streams.length) return 0;
  let maxH = 0;
  for (let i = 0; i < res.streams.length; i++) {
    const h = parseInt(String((res.streams[i] && res.streams[i].name) || '').toLowerCase().replace('p', ''), 10);
    if (h > maxH) maxH = h;
  }
  return maxH;
}

function pickBetterResult(a, b) {
  if (!a) return b;
  if (!b) return a;
  const ha = maxStreamHeight(a), hb = maxStreamHeight(b);
  if (hb !== ha) return hb > ha ? b : a;
  const la = Array.isArray(a.streams) ? a.streams.length : 0;
  const lb = Array.isArray(b.streams) ? b.streams.length : 0;
  return lb > la ? b : a;
}

async function tryTab(vid, offset, identity, useDirect, errors, stats) {
  ensureProcess();
  for (let i = 0; i < TAB_HOSTS.length; i++) {
    const h = TAB_HOSTS[i];
    const now = Math.round(Date.now() + offset);
    let signed;
    try {
      signed = signV5(tabPairs(vid, identity), now, EMPTY, false, hexToBytes(host.crypto.randomHex(16)));
    } catch (e) {
      errors.push('video_tab 签名失败：' + (e && e.message ? e.message : e));
      return null;
    }
    const headers = playerBindingHeaders({ 'User-Agent': TAB_UA, 'Accept': 'application/json; charset=utf-8', 'Accept-Language': 'zh-CN,zh;q=0.9' }, identity);
    for (const k in signed.headers) headers[k] = signed.headers[k];
    let r;
    try {
      r = await host.http.request({ url: 'https://' + h + TAB_PATH + '?' + signed.query, method: 'GET', direct: useDirect, headers: headers, timeout: 15000 });
    } catch (e) {
      stats.netErr++;
      errors.push('tab ' + h + ' 请求失败：' + (e && e.message ? e.message : e));
      continue;
    }
    stats.gotHttp++;
    if (r.status !== 200) { errors.push('tab ' + h + ' HTTP ' + r.status); continue; }
    const text = String(r.body == null ? '' : r.body);
    if (!text || text.length <= 2) { stats.sawEmpty = true; errors.push('tab ' + h + ' 空响应'); continue; }
    let j;
    try { j = parseJSONSafe(text); } catch (e) { errors.push('tab ' + h + ' 返回非 JSON'); continue; }
    const code = j.code != null ? String(j.code) : (j.BaseResp && j.BaseResp.StatusCode != null ? String(j.BaseResp.StatusCode) : '0');
    if (code !== '0') { errors.push('video_tab code=' + code + ' ' + (j.message || '')); continue; }
    const data = j.data || {};
    const bucket = data.video_model_data || data['1004'] || data;
    const entry = bucket ? bucket[vid] : null;
    const model = modelOf(entry);
    if (!model) { errors.push('video_tab 缺少该分集模型'); continue; }
    try {
      return await materialize(model, useDirect);
    } catch (e) {
      errors.push('video_tab 解包失败：' + (e && e.message ? e.message : e));
      continue;
    }
  }
  return null;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    let c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function gzipStore(buf) {
  const parts = [Uint8Array.from([0x1f, 0x8b, 0x08, 0, 0, 0, 0, 0, 0, 0xff])];
  let off = 0;
  if (buf.length === 0) parts.push(Uint8Array.from([0x01, 0, 0, 0xff, 0xff]));
  while (off < buf.length) {
    const n = Math.min(65535, buf.length - off);
    const final = off + n >= buf.length ? 1 : 0;
    parts.push(Uint8Array.from([final, n & 255, (n >>> 8) & 255, (~n) & 255, ((~n) >>> 8) & 255]));
    parts.push(buf.subarray(off, off + n));
    off += n;
  }
  const crc = crc32(buf);
  const size = buf.length >>> 0;
  parts.push(Uint8Array.from([crc & 255, (crc >>> 8) & 255, (crc >>> 16) & 255, (crc >>> 24) & 255,
    size & 255, (size >>> 8) & 255, (size >>> 16) & 255, (size >>> 24) & 255]));
  return concat.apply(null, parts);
}

async function tryPreload(vid, offset, identity, useDirect, errors, stats) {
  ensureProcess();
  const body = JSON.stringify({
    biz_param: {
      detail_page_version: 0, device_level: 4, disable_digg_stat: false, disable_video_relate_book: false,
      need_all_video_definition: true, need_mp4_align: false, use_os_player: false, use_server_dns: false, video_platform: 1024,
    },
    dr_scene: 'preload',
    mixed_video_id_map: { '1004': [vid] },
  });
  const gz = gzipStore(asciiBytes(body));
  const gzB64 = b64(gz);
  const hosts = orderedPreloadHosts();
  const pairs = playerBasePairs(identity);
  for (let i = 0; i < hosts.length; i++) {
    const h = hosts[i];
    const now = Math.round(Date.now() + offset);
    let signed;
    try {
      signed = signV5(pairs, now, gz, true, hexToBytes(host.crypto.randomHex(16)));
    } catch (e) {
      errors.push('preload 签名失败：' + (e && e.message ? e.message : e));
      return null;
    }
    const headers = playerBindingHeaders({ 'User-Agent': TAB_UA, 'Accept': 'application/json', 'Content-Encoding': 'gzip' }, identity);
    for (const k in signed.headers) headers[k] = signed.headers[k];
    let r;
    try {
      r = await host.http.request({
        url: 'https://' + h + PRELOAD_PATH + '?' + signed.query, method: 'POST', direct: useDirect, headers: headers,
        body: gzB64, bodyType: 'base64', timeout: 15000,
      });
    } catch (e) {
      stats.netErr++;
      errors.push('preload ' + h + ' 请求失败：' + (e && e.message ? e.message : e));
      continue;
    }
    stats.gotHttp++;
    if (r.status === 429 || r.status >= 500) { errors.push('preload ' + h + ' HTTP ' + r.status); continue; }
    if (r.status !== 200) { errors.push('preload ' + h + ' HTTP ' + r.status); continue; }
    const text = String(r.body == null ? '' : r.body);
    if (!text || text.length <= 2) { stats.sawEmpty = true; errors.push('preload ' + h + ' 空响应'); continue; }
    let j;
    try { j = parseJSONSafe(text); } catch (e) { errors.push('preload ' + h + ' 返回非 JSON'); continue; }
    const code = j.code != null ? String(j.code) : (j.BaseResp && j.BaseResp.StatusCode != null ? String(j.BaseResp.StatusCode) : '0');
    if (code !== '0') { errors.push('preload code=' + code + ' ' + (j.message || '')); continue; }
    const data = j.data || {};
    const entry = data[vid] || (data['1004'] ? data['1004'][vid] : null);
    const model = modelOf(entry);
    if (!model) { errors.push('preload 缺少该分集模型'); continue; }
    try {
      const res = await materialize(model, useDirect);
      PREFERRED_PRELOAD_HOST = h;
      return res;
    } catch (e) {
      errors.push('preload 解包失败：' + (e && e.message ? e.message : e));
      continue;
    }
  }
  return null;
}

async function trySingleV5(vid, offset, identity, useDirect, errors, stats) {
  ensureProcess();
  const body = JSON.stringify({
    biz_param: {
      detail_page_version: 0, device_level: 4, disable_digg_stat: false, disable_video_relate_book: false,
      need_all_video_definition: true, need_mp4_align: false, use_os_player: false, use_server_dns: false, video_platform: 1024,
    },
    video_id: vid,
  });
  const gz = gzipStore(asciiBytes(body));
  const gzB64 = b64(gz);
  const hosts = orderedSingleHosts();
  const pairs = playerBasePairs(identity);
  let best = null;
  for (let i = 0; i < hosts.length; i++) {
    const h = hosts[i];
    const now = Math.round(Date.now() + offset);
    let signed;
    try {
      signed = signV5(pairs, now, gz, true, hexToBytes(host.crypto.randomHex(16)));
    } catch (e) {
      errors.push('single_v5 签名失败：' + (e && e.message ? e.message : e));
      return best;
    }
    const headers = playerBindingHeaders({ 'User-Agent': TAB_UA, 'Accept': 'application/json', 'Content-Encoding': 'gzip' }, identity);
    for (const k in signed.headers) headers[k] = signed.headers[k];
    let r;
    try {
      r = await host.http.request({
        url: 'https://' + h + SINGLE_V5_PATH + '?' + signed.query, method: 'POST', direct: useDirect, headers: headers,
        body: gzB64, bodyType: 'base64', timeout: 15000,
      });
    } catch (e) {
      stats.netErr++;
      errors.push('single_v5 ' + h + ' 请求失败：' + (e && e.message ? e.message : e));
      continue;
    }
    stats.gotHttp++;
    if (r.status !== 200) { errors.push('single_v5 ' + h + ' HTTP ' + r.status); continue; }
    const text = String(r.body == null ? '' : r.body);
    if (!text || text.length <= 2) { stats.sawEmpty = true; errors.push('single_v5 ' + h + ' 空响应'); continue; }
    let j;
    try { j = parseJSONSafe(text); } catch (e) { errors.push('single_v5 ' + h + ' 返回非 JSON'); continue; }
    const code = j.code != null ? String(j.code) : (j.BaseResp && j.BaseResp.StatusCode != null ? String(j.BaseResp.StatusCode) : '0');
    if (code !== '0') { errors.push('single_v5 code=' + code + ' ' + (j.message || '')); continue; }
    const model = modelOf(j.data);
    if (!model) { errors.push('single_v5 缺少该分集模型'); continue; }
    try {
      const res = await materialize(model, useDirect);
      best = pickBetterResult(best, res);
      if (maxStreamHeight(best) >= 1080) {
        PREFERRED_SINGLE_HOST = h;
        return best;
      }
    } catch (e) {
      errors.push('single_v5 解包失败：' + (e && e.message ? e.message : e));
      continue;
    }
  }
  return best;
}

async function tryIdentityPlay(vid, offset, identity, useDirect, errors) {
  const stats = { sawEmpty: false, netErr: 0, gotHttp: 0 };
  let best = await trySingleV5(vid, offset, identity, useDirect, errors, stats);
  if (maxStreamHeight(best) >= 1080) return { result: best, stats: stats };
  const pre = await tryPreload(vid, offset, identity, useDirect, errors, stats);
  best = pickBetterResult(best, pre);
  if (maxStreamHeight(best) >= 1080) return { result: best, stats: stats };
  const tab = await tryTab(vid, offset, identity, useDirect, errors, stats);
  best = pickBetterResult(best, tab);
  return { result: best, stats: stats };
}

async function webFallback(vid, sid) {
  try {
    const r = await host.http.request({
      url: BASE + '/api/video/protected/fallback-play-info',
      method: 'POST',
      headers: {
        'User-Agent': WEB_UA, 'Content-Type': 'application/json; charset=utf-8', 'Accept': 'application/json',
        'Origin': BASE, 'Referer': BASE + '/',
      },
      body: { item_id: vid, force_refresh: false },
      bodyType: 'json',
      responseType: 'json',
      timeout: 10000,
    });
    if (r.status === 200 && r.body && typeof r.body === 'object') {
      const j = r.body;
      const d = j.data && typeof j.data === 'object' && Object.keys(j.data).length ? j.data : j;
      const url = d.play_url || d.main_url || d.url || '';
      if (typeof url === 'string' && (url.indexOf('https://') === 0 || url.indexOf('http://') === 0)) {
        const out = { streams: [{ url: url.replace(/^http:\/\//, 'https://'), format: 'mp4', name: d.definition || '360p' }] };
        const exp = intOf(d.expire_time, 0) || intOf(d.url_expire, 0);
        if (exp > 0) out.expiresAt = exp;
        return out;
      }
    }
  } catch (e) {}
  if (/^\d{1,30}$/.test(String(sid || '')) && /^\d{1,30}$/.test(vid)) {
    const html = await webGet(BASE + '/player/' + sid + '/' + vid);
    const prefix = BASE + '/video/public/' + vid + '/';
    const at = html.indexOf(prefix);
    if (at >= 0) {
      let end = html.indexOf('"', at);
      if (end < 0) end = html.length;
      const rawUrl = html.slice(at, end);
      if (/^https:\/\/hongguoduanju\.com\/video\/public\/[^"'\s]+\.mp4$/i.test(rawUrl)) {
        const m = /\/(\d{3,4})p\.mp4$/i.exec(rawUrl);
        return { streams: [{ url: rawUrl, format: 'mp4', name: m ? (m[1] + 'p') : '480p' }] };
      }
    }
  }
  throw host.error('E_HTTP', '网页备用播放接口不可用');
}

async function play(arg) {
  const vid = String(arg && arg.episodeId ? arg.episodeId : '').trim();
  const sid = String(arg && arg.id ? arg.id : '').trim();
  const isNumeric = /^\d{1,30}$/.test(vid);
  const isWebToken = /^v1_[A-Za-z0-9_-]{8,64}$/.test(vid);
  if (!isNumeric && !isWebToken) throw host.error('E_PARSE', '分集编号无效');
  ensureProcess();
  if (isWebToken) {
    host.log('分集为网页临时 ID（' + vid.slice(0, 12) + '…），走网页播放兜底');
    return await webFallback(vid, sid);
  }
  const errors = [];
  let offset = 0;
  try { offset = await signingOffset(); } catch (e) { host.log('跳过时钟校准'); }

  let primary = primaryPlayerV5Identity();
  let registeredFresh = false;
  let registrationAttempted = false;
  const migrateBinding = needsPlayerBindingMigration(primary) &&
    (!PLAYER_V5_BINDING_REFRESHED[primary.device_id] || REGISTER_V5_INFLIGHT);
  if (!primary || migrateBinding) {
    registrationAttempted = true;
    // Share an in-flight refresh; otherwise attempt old-cache migration once per runtime.
    if (migrateBinding) PLAYER_V5_BINDING_REFRESHED[primary.device_id] = true;
    const fresh = await registerPlayerV5(true);
    if (fresh) {
      primary = fresh;
      registeredFresh = true;
      PLAYER_V5_IDENTITY = fresh;
    }
  }
  const primaryWasSaved = Boolean(primary && !registeredFresh && primary.device_id !== FALLBACK_PLAYER_ID.device_id);
  let r = null;
  let sawEmpty = false;
  let allNetErr = false;
  let emptyIdentityCount = 0;
  let triedIdentityCount = 0;
  let hadHttpResponse = false;

  if (primary) {
    triedIdentityCount++;
    const p1 = await tryIdentityPlay(vid, offset, primary, true, errors);
    r = p1.result;
    sawEmpty = p1.stats.sawEmpty;
    allNetErr = p1.stats.gotHttp === 0 && p1.stats.netErr > 0;
    if (p1.stats.gotHttp > 0) hadHttpResponse = true;
    if (r) {
      markPlayerOk(primary.device_id);
      if (registeredFresh && primary.device_id !== FALLBACK_PLAYER_ID.device_id) savePlayerV5(primary);
    } else if (sawEmpty) {
      emptyIdentityCount++;
      clearSavedPlayerV5(primary.device_id, primaryWasSaved);
      host.log('播放设备 ' + primary.device_id.slice(0, 6) + '… 被空包软拒，切换备用设备重试');
    }
  }

  // If direct connection completely failed at transport layer (no HTTP response at all), retry via system proxy.
  if (!r && allNetErr && primary) {
    host.log('直连取流全部网络失败，尝试通过代理通道重试');
    const px = await tryIdentityPlay(vid, offset, primary, false, errors);
    r = px.result;
    if (px.stats.gotHttp > 0) hadHttpResponse = true;
    if (r) {
      markPlayerOk(primary.device_id);
      if (registeredFresh && primary.device_id !== FALLBACK_PLAYER_ID.device_id) savePlayerV5(primary);
    } else if (px.stats.sawEmpty) {
      sawEmpty = true;
      emptyIdentityCount++;
      clearSavedPlayerV5(primary.device_id, primaryWasSaved);
    }
  }

  // Secondary identity recovery: saved device -> baseline -> fresh tt-data=a registered device.
  if (!r) {
    const useDirect = !allNetErr;
    const triedIds = {};
    if (primary && primary.device_id) triedIds[primary.device_id] = 1;
    if (!triedIds[FALLBACK_PLAYER_ID.device_id] && !isPlayerRejected(FALLBACK_PLAYER_ID.device_id)) {
      triedIds[FALLBACK_PLAYER_ID.device_id] = 1;
      triedIdentityCount++;
      const pFb = await tryIdentityPlay(vid, offset, FALLBACK_PLAYER_ID, useDirect, errors);
      r = pFb.result;
      if (pFb.stats.gotHttp > 0) hadHttpResponse = true;
      if (r) {
        markPlayerOk(FALLBACK_PLAYER_ID.device_id);
        if (primaryWasSaved && primary) removeSavedPlayerV5Storage(primary.device_id);
      } else if (pFb.stats.sawEmpty) {
        sawEmpty = true;
        emptyIdentityCount++;
        clearSavedPlayerV5(FALLBACK_PLAYER_ID.device_id);
        host.log('基准设备 ' + FALLBACK_PLAYER_ID.device_id.slice(0, 6) + '… 被空包软拒，重新注册匿名设备重试');
      }
    }
    if (!r && !registeredFresh && !registrationAttempted) {
      const fresh = await registerPlayerV5(useDirect);
      if (fresh && !triedIds[fresh.device_id]) {
        triedIds[fresh.device_id] = 1;
        triedIdentityCount++;
        const pFresh = await tryIdentityPlay(vid, offset, fresh, useDirect, errors);
        r = pFresh.result;
        if (pFresh.stats.gotHttp > 0) hadHttpResponse = true;
        if (r) {
          markPlayerOk(fresh.device_id);
          if (fresh.device_id !== FALLBACK_PLAYER_ID.device_id) savePlayerV5(fresh);
        } else if (pFresh.stats.sawEmpty) {
          sawEmpty = true;
          emptyIdentityCount++;
          clearSavedPlayerV5(fresh.device_id);
        }
      }
    }
  }

  const allEmptySoftReject = Boolean(!r && sawEmpty && hadHttpResponse && triedIdentityCount > 0 && emptyIdentityCount >= triedIdentityCount);
  if (allEmptySoftReject) {
    // Every tried identity (including fallback / fresh registration) got HTTP 200 empty body:
    // usually caused by overseas/proxy exit IP rather than a burned device ID. Do not keep baseline
    // or a previously working saved device poisoned so turning off proxy recovers immediately.
    markPlayerOk(FALLBACK_PLAYER_ID.device_id);
    if (primaryWasSaved && primary) markPlayerOk(primary.device_id);
  } else if (!r && primaryWasSaved && primary && sawEmpty) {
    removeSavedPlayerV5Storage(primary.device_id);
  }

  if (!r) {
    if (allEmptySoftReject) {
      host.log('App 签名通道全部空包（疑似出口 IP/代理风控），回退网页 480p 兜底；建议直连 fqnovel.com / snssdk.com：' + errors.slice(-4).join(' | '));
    } else {
      host.log('App 签名通道全部失败，回退网页：' + errors.slice(-4).join(' | '));
    }
    try { r = await webFallback(vid, sid); } catch (e) {
      errors.push('网页备用：' + (e && e.message ? e.message : e));
    }
  }
  if (!r) {
    if (allEmptySoftReject) {
      throw host.error(
        'E_INTERNAL',
        '取流全部返回空包，可能触发了代理/海外节点风控；请关闭代理或将 fqnovel.com、snssdk.com 设为直连后重试（' +
          errors.slice(-3).join(' / ') + '）'
      );
    }
    throw host.error('E_INTERNAL', '取流失败：' + errors.slice(-4).join(' / '));
  }
  return r;
}

function popcountN(x) {
  let c = 0;
  while (x) { c += x & 1; x >>>= 1; }
  return c;
}

function transformNonmagic(a, mode) {
  let w11 = 0x55, w12 = 0xfa;
  const out = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    let x;
    if (i % 2 === 0) { x = w12; w12 = c; } else { x = w11; w11 = c; }
    const delta = mode !== 0 ? popcountN(i) + 0x15 : -0x15 - popcountN(i);
    out[i] = ((x ^ c) + delta) & 0xff;
  }
  return out;
}

function swapPairs(b) {
  const o = new Uint8Array(b);
  for (let i = 0; i + 1 < o.length; i += 2) { const t = o[i]; o[i] = o[i + 1]; o[i + 1] = t; }
  return o;
}

function transformMagic(a, mode) {
  const s = swapPairs(a);
  let w12 = 0x55, w13 = 0xfa;
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    let x, y;
    if (i % 2 === 0) { x = w13; y = w12; w13 = c; } else { x = w12; y = w13; w12 = c; }
    const delta = mode !== 0 ? popcountN(i) + 0x15 : -0x15 - popcountN(i);
    out[i] = ((x ^ c) - y + delta) & 0xff;
  }
  return swapPairs(out);
}

function hexval(ch) {
  if (ch >= 0x30 && ch <= 0x39) return ch - 0x30;
  if (ch >= 0x61 && ch <= 0x66) return ch - 0x57;
  return -1;
}

function unwrapSpade(spade, mode) {
  mode = mode || 0;
  const ln = spade.length;
  if (ln < 4) return null;
  const v = spade[0] ^ spade[1] ^ spade[2];
  const hdr = v - 0x30;
  if (hdr < 1) return null;
  const w22 = ln - v + 0x2f;
  if (w22 < 1 || 1 + w22 > ln) return null;
  const a = spade.subarray(1, 1 + w22);
  const si = ln - hdr - 2;
  if (si < 0 || si + 1 >= ln || ln - hdr < 0) return null;
  const seed = spade[si] ^ spade[si + 1];
  const buf = new Uint8Array(hdr);
  for (let i = 0; i < hdr; i++) buf[i] = seed ^ spade[ln - hdr + i];
  const magic = buf.length >= 6 && (asciiString(buf.subarray(0, 6)) === 'app_v2' || asciiString(buf.subarray(0, 6)) === 'web_v2');
  const a2 = magic ? transformMagic(a, mode) : transformNonmagic(a, mode);
  if (!a2.length) return null;
  const hv = hexval(a2[0]);
  if (hv < 0) return null;
  const remaining = w22 - hv;
  if (remaining < 2 || remaining > a2.length) return null;
  return asciiString(a2.subarray(1, remaining));
}

function contentKey(envelope) {
  const t = String(envelope || '').trim();
  if (!t) return null;
  const cands = [];
  let s = t.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4 !== 0) s += '=';
  try { cands.push(hexToBytes(host.codec.convert(s, 'base64', 'hex'))); } catch (e) {}
  if (/^[0-9a-fA-F]+$/.test(t) && t.length % 2 === 0) cands.push(hexToBytes(t));
  for (let i = 0; i < cands.length; i++) {
    const k = unwrapSpade(cands[i], 0);
    if (k && /^[0-9a-fA-F]{32}$/.test(k)) return k.toLowerCase();
  }
  return null;
}

// ── 官方弹幕：/novel/commentapi/comment/list/{vid}/v1/（X-Gorgon nonce 变体 / X-Ladon / X-Argus）──

const DM_HOST = 'https://api5-normal-sinfonlineb.fqnovel.com';
const DM_UA = 'com.phoenix.read/73532 (Linux; U; Android 16; zh_CN; 25053RT47C; Build/BP2A.250605.031.A3; Cronet/TTNetVersion:04657795 2026-01-23 QuicVersion:c67e9834 2025-09-08)';
const DM_PAGE = 90;
const DM_PAGES = 6;
const DM_ITEMS = 1200;
const DM_WINDOW = 3600000;
const DM_MAX_WINDOW = 86400000;
const DM_ARGUS_KEY = hexToBytes('ac1adaae95a7af94a5114ab3b3a97dd80050aa0a39314c40528caec95256c28c');

function dmRol64(v, n) {
  v &= M64; n = ((n % 64) + 64) % 64;
  return n === 0 ? v : ((v << BigInt(n)) | (v >> BigInt(64 - n))) & M64;
}
function dmRor64(v, n) { return dmRol64(v, -n); }
function dmRol8(x, n) { const s = n & 7; x &= 255; return s === 0 ? x : ((x << s) | (x >> (8 - s))) & 255; }
function dmRev8(x) {
  let v = x & 255;
  v = ((v & 0xF0) >> 4) | ((v & 0x0F) << 4);
  v = ((v & 0xCC) >> 2) | ((v & 0x33) << 2);
  v = ((v & 0xAA) >> 1) | ((v & 0x55) << 1);
  return v & 255;
}
function dmPad(d) {
  const p = 16 - (d.length % 16);
  const o = new Uint8Array(d.length + p);
  o.set(d); o.fill(p, d.length);
  return o;
}
function dmGoEnc(s) {
  const b = asciiBytes(String(s)); let o = '';
  for (let i = 0; i < b.length; i++) {
    const c = b[i];
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) || c === 45 || c === 95 || c === 46 || c === 126) o += String.fromCharCode(c);
    else if (c === 32) o += '+';
    else o += '%' + (c < 16 ? '0' : '') + c.toString(16).toUpperCase();
  }
  return o;
}
function dmBasePairs(did, iid) {
  return [
    ['ac', 'wifi'], ['aid', '8662'], ['app_name', 'novelread'], ['channel', 'update_64'], ['device_brand', 'Redmi'],
    ['device_id', did], ['device_platform', 'android'], ['device_type', '25053RT47C'], ['dpi', '520'], ['iid', iid],
    ['language', 'zh'], ['manifest_version_code', '73532'], ['os', 'android'], ['os_api', '36'], ['os_version', '16'],
    ['resolution', '1280*2772'], ['ssmix', 'a'], ['update_version_code', '73532'], ['version_code', '73532'], ['version_name', '7.3.5.32'],
  ];
}
function dmQuery(stampMs, did, iid) {
  const p = dmBasePairs(did, iid);
  p.push(['_rticket', String(stampMs)]);
  p.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
  const out = [];
  for (let i = 0; i < p.length; i++) out.push(dmGoEnc(p[i][0]) + '=' + dmGoEnc(p[i][1]));
  return out.join('&');
}
function dmNewDeviceId() {
  const rnd = BigInt('0x' + host.crypto.randomHex(8));
  return String(1000000000000000000n + (rnd % 8000000000000000000n));
}
function dmIdentity() {
  let did = '', iid = '';
  try {
    const a = host.storage.get('danmaku.did'), b = host.storage.get('danmaku.iid');
    did = a == null ? '' : String(a);
    iid = b == null ? '' : String(b);
  } catch (e) {}
  if (!/^\d{19}$/.test(did) || !/^\d{19}$/.test(iid)) {
    did = dmNewDeviceId(); iid = dmNewDeviceId();
    try { host.storage.set('danmaku.did', did); host.storage.set('danmaku.iid', iid); } catch (e) {}
  }
  return [did, iid];
}
function dmXGorgon(rawQuery, stamp, nonce) {
  const head2 = (((nonce[0] % 7) + 1) << 5) & 0xff;
  const head3 = 0xE0 | (nonce[1] & 0x0F);
  const seed = new Uint8Array(20);
  const digest = md5Bytes(asciiBytes(rawQuery));
  for (let i = 0; i < 4; i++) seed[i] = digest[i];
  seed[12] = 0; seed[13] = 1; seed[14] = 7; seed[15] = 4;
  const tb = beBytes(stamp >>> 0);
  for (let i = 0; i < 4; i++) seed[16 + i] = tb[i];
  const key = [0x4A, 0x00, 0x16, head3, 0x47, 0x6C, 0x00, head2];
  const box = new Uint8Array(256);
  for (let i = 0; i < 256; i++) box[i] = i;
  let j = 0;
  // key schedule 是赋值不是交换，故意保留
  for (let i = 0; i < 256; i++) { j = (j + box[i] + key[i & 7]) & 0xFF; box[i] = box[j]; }
  j = 0;
  for (let off = 0; off < 20; off++) {
    const i = (off + 1) & 0xFF;
    j = (j + box[i]) & 0xFF;
    box[i] = box[j];
    seed[off] ^= box[(box[i] + box[j]) & 0xFF];
  }
  for (let i = 0; i < 20; i++) seed[i] = dmRev8(dmRol8(seed[i], 4) ^ seed[(i + 1) % 20]) ^ 0xEB;
  return bytesToHex(concat(Uint8Array.from([0x84, 0x04, head2, head3, 0x00, 0x00]), seed));
}
function dmLadon(stamp, prefix) {
  const digest = asciiBytes(bytesToHex(md5Bytes(concat(prefix, asciiBytes('8662')))));
  let left = rdLE64(digest, 0), right = rdLE64(digest, 8);
  const queue = [rdLE64(digest, 16), rdLE64(digest, 24)];
  const keys = [];
  for (let i = 0; i < 34; i++) {
    keys.push(left);
    const mixed = ((dmRor64(right, 8) + left) & M64) ^ BigInt(i);
    queue.push(mixed);
    left = (mixed ^ dmRol64(left, 3)) & M64;
    right = queue.shift();
  }
  const data = dmPad(asciiBytes(String(stamp) + '-1611921764-3019'));
  for (let off = 0; off < data.length; off += 16) {
    let bl = rdLE64(data, off), br = rdLE64(data, off + 8);
    for (let k = 0; k < keys.length; k++) {
      br = keys[k] ^ ((bl + dmRor64(br, 8)) & M64);
      bl = br ^ dmRol64(bl, 3);
    }
    data.set(wrLE64(bl), off); data.set(wrLE64(br), off + 8);
  }
  return host.codec.convert(bytesToHex(concat(prefix, data)), 'hex', 'base64');
}
function dmAES(key, iv, data) {
  return hexToBytes(host.crypto.aes({
    op: 'encrypt', mode: 'cbc', padding: 'none',
    key: bytesToHex(key), keyEncoding: 'hex',
    iv: bytesToHex(iv), ivEncoding: 'hex',
    data: bytesToHex(data), in: 'hex', out: 'hex',
  }));
}
function dmArgus(rawQuery, stamp, nonce) {
  const key = DM_ARGUS_KEY;
  const parts = [];
  function vi(field, value) { parts.push(varint(field * 8)); parts.push(varint(value)); }
  function by(field, v) { parts.push(varint(field * 8 + 2)); parts.push(varint(v.length)); parts.push(v); }
  const n3 = (nonce[6] | (nonce[7] << 8) | (nonce[8] << 16) | (nonce[9] << 24)) >>> 0;
  vi(1, 0x20200929 * 2);
  vi(2, 2);
  vi(3, n3);
  by(4, asciiBytes('3019'));
  by(6, asciiBytes('1611921764'));
  by(7, asciiBytes('6.8.1.32'));
  by(8, asciiBytes('v04.07.01-ml-android'));
  vi(9, 135135744);
  by(10, new Uint8Array(8));
  vi(12, (BigInt(stamp) * 2n) & M64);
  const bodyHash = sm3(new Uint8Array(16));
  const queryHash = sm3(asciiBytes(rawQuery));
  by(13, bodyHash.subarray(0, 6));
  by(14, queryHash.subarray(0, 6));
  const nested = [0x08, (2 + (nonce[10] % 49) * 2) & 0xff];
  const fs = [2, 3, 4];
  for (let i = 0; i < 3; i++) { nested.push(varint(fs[i] * 8)); nested.push(varint(1388734)); }
  by(15, Uint8Array.from(nested));
  by(20, asciiBytes('none'));
  vi(21, 738);

  const data = dmPad(concat.apply(null, parts));
  const derived = sm3(concat(key, Uint8Array.from([0x3C, 0xCC, 0x56, 0x7B]), key));
  const rounds = [];
  for (let i = 0; i < 4; i++) rounds.push(rdLE64(derived, i * 8));
  const c = 0x3DC94C3A046D678Bn;
  for (let i = 4; i < 72; i++) {
    let mixed = dmRor64(rounds[i - 1], 3) ^ rounds[i - 3];
    mixed = (mixed ^ dmRor64(mixed, 1)) & M64;
    rounds.push((((~rounds[i - 4]) & M64) ^ mixed ^ ((c >> BigInt((i - 4) % 62)) & 1n) ^ 3n) & M64);
  }
  for (let off = 0; off < data.length; off += 16) {
    let l = rdLE64(data, off), r = rdLE64(data, off + 8);
    for (let i = 0; i < rounds.length; i++) {
      const k = rounds[i];
      const next = (l ^ ((dmRol64(r, 1) & dmRol64(r, 8)) ^ dmRol64(r, 2)) ^ k) & M64;
      l = r; r = next;
    }
    data.set(wrLE64(l), off); data.set(wrLE64(r), off + 8);
  }
  const xor = [0xD0, 0x4F, 0xFD, 0xFF, 0xD0, 0x4F, 0xFD, 0xFF];
  for (let i = 0; i < data.length; i++) data[i] ^= xor[i % 8];
  const rev = reverseBytes(concat(Uint8Array.from(xor), data));
  const container = dmPad(concat(Uint8Array.from([0xA6, 0xE7, 0x83, 0xEE, 0x70, 0x01, 0x10, 0x09, 0x18]), rev, Uint8Array.from([0x56, 0x7B])));
  const enc = dmAES(md5Bytes(key.subarray(0, 16)), md5Bytes(key.subarray(16)), container);
  return host.codec.convert(bytesToHex(concat(Uint8Array.from([0x3C, 0xCC]), enc)), 'hex', 'base64');
}
function dmHeaders(rawQuery, stamp, nonce) {
  const out = {
    'X-Gorgon': dmXGorgon(rawQuery, stamp, nonce),
    'X-Khronos': String(stamp),
    'X-SS-Req-Ticket': String(stamp * 1000),
    'X-Ladon': dmLadon(stamp, nonce.subarray(2, 6)),
  };
  try { out['X-Argus'] = dmArgus(rawQuery, stamp, nonce); } catch (e) { host.log('X-Argus 生成失败：' + (e && e.message ? e.message : e)); }
  return out;
}

async function dmRequest(vid, bookId, start, dur) {
  const stampMs = Date.now();
  const stamp = Math.floor(stampMs / 1000);
  const nonce = hexToBytes(host.crypto.randomHex(11));
  const ids = dmIdentity();
  const q = dmQuery(stampMs, ids[0], ids[1]);
  const headers = {
    'User-Agent': DM_UA, 'Accept': 'application/json', 'X-XS-From-Web': '0', 'Sdk-Version': '2',
    'Content-Type': 'application/json; charset=utf-8', 'Comment-Source': '601', 'Server-Channel': '1000', 'X-SS-STUB': '',
  };
  const sig = dmHeaders(q, stamp, nonce);
  for (const k in sig) headers[k] = sig[k];
  const r = await host.http.request({
    url: DM_HOST + '/novel/commentapi/comment/list/' + vid + '/v1/?' + q,
    method: 'POST', direct: true, headers: headers, timeout: 4000, bodyType: 'json',
    body: {
      comment_source: 601, server_channel: 1000, group_id: vid, group_type: 30, comment_type: 20,
      sort: 1, count: DM_PAGE, cursor: '', aid: 8662, compliance_status: 0,
      business_param: { book_id: bookId, start_offset_time: start, playlet_item_duration: dur, need_danmaku_guide_type: [1, 3, 4, 2] },
    },
  });
  if (r.status !== 200) throw host.error('E_HTTP', '弹幕接口 HTTP ' + r.status);
  const text = String(r.body == null ? '' : r.body);
  if (!text) throw host.error('E_NETWORK', '弹幕接口空响应');
  let j;
  try { j = parseJSONSafe(text); } catch (e) { throw host.error('E_PARSE', '弹幕接口返回非 JSON'); }
  const code = j.code != null ? String(j.code) : (j.Code != null ? String(j.Code) : '');
  if (code !== '0' || !j.data || !Array.isArray(j.data.data_list)) {
    throw host.error('E_INTERNAL', '弹幕接口 code=' + code + ' ' + (j.message || ''));
  }
  return j;
}
function dmInt(v) {
  const s = String(v == null ? '' : v).trim();
  if (!/^-?\d+$/.test(s)) return null;
  const n = parseInt(s, 10);
  return isNaN(n) ? null : n;
}
function dmPageInfo(data) {
  let next = null, hasMore = null;
  const extra = data.extra || {};
  const raw = extra.next_query_danmaku_list_time;
  if (raw != null && String(raw).trim() !== '') { const n = dmInt(raw); if (n != null) next = n; }
  const info = data.common_list_info || {};
  if (info.has_more != null) {
    if (typeof info.has_more === 'boolean') hasMore = info.has_more;
    else { const s = String(info.has_more).toLowerCase(); if (s) hasMore = s === '1' || s === 'true' || s === 'yes'; }
  }
  let cursor = info.cursor;
  if (typeof cursor === 'string' && cursor.trim().charAt(0) === '{') {
    try { cursor = JSON.parse(cursor); } catch (e) { cursor = null; }
  }
  if (cursor && typeof cursor === 'object') {
    const ks = ['end_offset_time', 'next_offset_time', 'offset'];
    for (let i = 0; i < ks.length; i++) {
      const v = cursor[ks[i]];
      if (v == null) continue;
      const n = dmInt(v);
      if (n == null || (n === 0 && String(v) !== '0')) continue;
      if (next == null || n > next) next = n;
      break;
    }
  }
  if (hasMore === false) next = null;
  if (next != null && next <= 0) next = null;
  return { next: next, hasMore: hasMore };
}
function dmColor(v) {
  if (typeof v === 'number' && isFinite(v)) {
    const i = Math.trunc(v);
    if (i < 0) return '#FFFFFF';
    return '#' + ('000000' + (i & 0xFFFFFF).toString(16).toUpperCase()).slice(-6);
  }
  let s = v == null ? '' : String(v).trim();
  if (!s) return '#FFFFFF';
  if (s.charAt(0) === '#') {
    s = s.slice(1);
    if (s.length === 3) s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
    return /^[0-9a-fA-F]{6}$/.test(s) ? '#' + s.toUpperCase() : '#FFFFFF';
  }
  if (/^0x[0-9a-fA-F]+$/.test(s)) return '#' + ('000000' + (parseInt(s.slice(2), 16) & 0xFFFFFF).toString(16).toUpperCase()).slice(-6);
  if (/^\d+$/.test(s)) return '#' + ('000000' + (parseInt(s, 10) & 0xFFFFFF).toString(16).toUpperCase()).slice(-6);
  return '#FFFFFF';
}
function dmMode(holders) {
  const ks = ['mode', 'danmaku_type', 'position', 'fix_type', 'danmaku_position'];
  for (let h = 0; h < holders.length; h++) {
    const o = holders[h];
    if (!o || typeof o !== 'object') continue;
    for (let i = 0; i < ks.length; i++) {
      if (o[ks[i]] == null) continue;
      const t = String(o[ks[i]]).toLowerCase();
      if (t === 'top' || t === '2' || t === 'fix_top' || t === '顶部') return 'top';
      if (t === 'bottom' || t === '3' || t === 'fix_bottom' || t === '底部') return 'bottom';
    }
  }
  return 'scroll';
}
function dmClean(s) {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    out += (c < 0x20 || c === 0x7F || c === 0x2028 || c === 0x2029) ? ' ' : s.charAt(i);
  }
  return out.trim();
}
function dmItems(data, vid) {
  const out = [];
  const rows = data.data_list || [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] || {};
    const comment = row.comment || {};
    if (!comment || typeof comment !== 'object') continue;
    const common = comment.common || {};
    const gid = common.group_id == null ? '' : String(common.group_id);
    if (gid && gid !== vid) continue;
    if (String(common.status == null ? '' : common.status) !== '1') continue;
    const content = common.content || {};
    const text = content.text == null ? '' : String(content.text);
    const expand = comment.expand || {};
    const raw = expand.offset_time != null ? expand.offset_time : comment.offset_time;
    if (raw == null || String(raw) === '') continue;
    const ms = Number(raw);
    if (!isFinite(ms) || ms < 0 || ms / 1000 > 604800) continue;
    let color = '#FFFFFF', found = false;
    const holders = [content, common, expand, comment];
    const keys = ['color', 'font_color', 'text_color', 'col'];
    for (let h = 0; h < holders.length && !found; h++) {
      const o = holders[h];
      if (!o || typeof o !== 'object') continue;
      for (let k = 0; k < keys.length; k++) {
        if (o[keys[k]] == null) continue;
        color = dmColor(o[keys[k]]); found = true; break;
      }
    }
    const stat = comment.stat || {};
    let likes = dmInt(stat.digg_count);
    if (likes == null || likes < 0) likes = 0;
    out.push({ time: ms / 1000, text: text, color: color, mode: dmMode([row, comment]), likes: likes });
  }
  return out;
}

async function danmaku(arg) {
  const ep = String(arg && arg.episodeKey ? arg.episodeKey : '').trim();
  const sid = String(arg && arg.seriesId ? arg.seriesId : '').trim();
  if (!/^\d{1,30}$/.test(ep) || !/^\d{1,30}$/.test(sid)) throw host.error('E_UNSUPPORTED', '该剧集没有弹幕');
  const items = [];
  const seen = {};
  let start = 0, dur = DM_WINDOW, empty = 0, truncated = false;
  for (let page = 0; page < DM_PAGES; page++) {
    let payload;
    try { payload = await dmRequest(ep, sid, start, dur); }
    catch (e) {
      if (page === 0) throw e;
      host.log('弹幕第 ' + (page + 1) + ' 页失败：' + (e && e.message ? e.message : e));
      truncated = true;
      break;
    }
    const data = payload.data || {};
    const rows = dmItems(data, ep);
    if (!rows.length) empty++; else empty = 0;
    for (let i = 0; i < rows.length; i++) {
      const it = rows[i];
      it.text = dmClean(it.text);
      if (!it.text || it.text.length > 200) continue;
      const key = it.time.toFixed(3) + '|' + it.text;
      if (seen[key]) continue;
      seen[key] = 1;
      items.push(it);
      if (items.length >= DM_ITEMS) break;
    }
    if (items.length >= DM_ITEMS) { truncated = true; break; }
    const p = dmPageInfo(data);
    if (p.next == null) { if (p.hasMore === true) truncated = true; break; }
    if (p.next <= start || p.next > 604800000 || empty >= 2 || page === DM_PAGES - 1) { truncated = true; break; }
    start = p.next;
    dur = Math.min(Math.max(dur, start + DM_WINDOW), DM_MAX_WINDOW);
  }
  items.sort(function (a, b) { return a.time - b.time; });
  return { items: items, truncated: truncated };
}

// ── 通用扫码登录与云端同步（Passport QR + App API via cookieShare + Web 兜底）──

const PASSPORT_AID = '513755';
const PASSPORT_JSSDK = '3.4.10';

async function authQrStart() {
  const url = BASE + '/passport/web/get_qrcode/?aid=' + PASSPORT_AID +
    '&passport_jssdk_version=' + PASSPORT_JSSDK +
    '&passport_jssdk_type=normal&account_sdk_source=web&is_from_ttaccountsdk=1&language=zh&next=' +
    encodeURIComponent(BASE + '/');
  const r = await host.http.request({
    url: url, method: 'GET',
    headers: { 'User-Agent': PC_UA, 'Referer': BASE + '/', 'Accept': 'application/json' },
    timeout: 15000,
  });
  if (r.status !== 200 || !r.body) throw host.error('E_HTTP', '获取登录二维码失败 HTTP ' + r.status);
  let j;
  try { j = JSON.parse(String(r.body)); } catch (e) { throw host.error('E_PARSE', '二维码响应解析失败'); }
  const d = j.data || {};
  if (!d.token || (!d.qrcode && !d.qrcode_index_url)) {
    throw host.error('E_PARSE', d.description || j.message || '未返回有效二维码');
  }
  return {
    token: String(d.token),
    qrImage: d.qrcode ? String(d.qrcode) : '',
    qrUrl: d.qrcode_index_url ? String(d.qrcode_index_url) : '',
    expiresIn: 180,
  };
}

async function authQrPoll(arg) {
  const token = String(arg && arg.token ? arg.token : '').trim();
  if (!token) return { status: 'failed', message: '缺少二维码 token' };
  const url = BASE + '/passport/web/check_qrconnect/?next=' + encodeURIComponent(BASE + '/') +
    '&token=' + encodeURIComponent(token) +
    '&passport_jssdk_version=' + PASSPORT_JSSDK +
    '&passport_jssdk_type=normal&is_from_ttaccountsdk=1&aid=' + PASSPORT_AID +
    '&language=zh&account_sdk_source=web';
  const r = await host.http.request({
    url: url, method: 'GET', redirect: 'manual',
    headers: { 'User-Agent': PC_UA, 'Referer': BASE + '/', 'Accept': 'application/json, text/javascript' },
    timeout: 12000,
  });
  if (r.status !== 200 || !r.body) return { status: 'failed', message: '检查扫码状态失败' };
  let j;
  try { j = JSON.parse(String(r.body)); } catch (e) { return { status: 'failed', message: '响应格式异常' }; }
  const d = j.data || {};
  const st = String(d.status == null ? '' : d.status).toLowerCase();
  if (st === 'new' || st === '1') return { status: 'waiting' };
  if (st === 'scanned' || st === '2') return { status: 'scanned' };
  if (st === 'confirmed' || st === '3') {
    const redir = String(d.redirect_url || '').trim();
    if (redir && redir.indexOf('https://') === 0 && host.http.allowed(redir)) {
      try {
        await host.http.request({
          url: redir, method: 'GET', redirect: 'follow',
          headers: { 'User-Agent': PC_UA, 'Referer': BASE + '/' },
          timeout: 12000,
        });
      } catch (e) {
        host.log('跟进登录回调跳转失败：' + (e && e.message ? e.message : e));
      }
    }
    return { status: 'confirmed' };
  }
  if (st === 'expired' || st === '5' || st === 'refuse' || st === 'refused' || st === 'cancel' || st === 'cancelled' || st === '4' || intOf(d.error_code, 0) !== 0) {
    return { status: 'expired' };
  }
  return { status: 'waiting' };
}

async function accountProfile() {
  // 1) App API (/reading/user/info/v1/) via cookieShare
  try {
    const j = await signedAppRequest(HOST_A, '/reading/user/info/v1/', [], null, 'GET', 12000);
    if (String(j.code) === '0' && j.data) {
      const data = j.data;
      const u = data.user_info || data.base_info || data.user_data || data.user || data.profile || data;
      const uid = firstNonEmpty(u.biz_user_id, data.biz_user_id, u.user_id, u.id, u.uid, data.user_id, data.id);
      const nick = firstNonEmpty(u.user_name, u.nickname, u.name, data.user_name, data.nickname);
      if (/^\d{1,30}$/.test(uid) && nick) {
        try { host.storage.set('hg.account.uid', uid); } catch (e) {}
        return {
          loggedIn: true,
          id: uid,
          nickname: nick.slice(0, 80),
          avatar: firstNonEmpty(u.avatar_url, u.avatar, data.avatar_url).replace(/^http:\/\//, 'https://'),
          subtitle: '已连接红果账号，支持历史与收藏双向同步',
        };
      }
    }
  } catch (e) {
    host.log('App 账号资料查询失败，切换网页接口：' + (e && e.message ? e.message : e));
  }
  // 2) Web /api/pc/profile fallback
  try {
    const r = await host.http.request({
      url: BASE + '/api/pc/profile?aid=8662', method: 'GET',
      headers: { 'User-Agent': PC_UA, 'Referer': BASE + '/', 'Accept': 'application/json', 'X-Xs-From-Web': '1' },
      timeout: 12000,
    });
    if (r.status === 200 && r.body) {
      const root = parseJSONSafe(String(r.body));
      const p = root.profile || (root.data && root.data.profile) || root.user || (root.data && root.data.user);
      const nick = p ? firstNonEmpty(p.nickname, p.name, p.screen_name, p.user_name) : '';
      if (nick) {
        const uid = p ? firstNonEmpty(p.user_id_str, p.user_id, p.uid, p.id) : '';
        if (/^\d{1,30}$/.test(uid)) { try { host.storage.set('hg.account.uid', uid); } catch (e) {} }
        return {
          loggedIn: true,
          id: uid,
          nickname: nick.slice(0, 80),
          avatar: p ? firstNonEmpty(p.avatarUrl, p.avatar_url, p.avatar).replace(/^http:\/\//, 'https://') : '',
          subtitle: '已连接红果网页账号',
        };
      }
    }
  } catch (e) {}
  // 3) Passport /passport/web/account/info/ fallback
  try {
    const r = await host.http.request({
      url: BASE + '/passport/web/account/info/?aid=' + PASSPORT_AID + '&account_sdk_source=web', method: 'GET',
      headers: { 'User-Agent': PC_UA, 'Referer': BASE + '/', 'Accept': 'application/json' },
      timeout: 12000,
    });
    if (r.status === 200 && r.body) {
      const root = parseJSONSafe(String(r.body));
      const d = root.data || {};
      const uid = firstNonEmpty(d.user_id_str, d.user_id, d.id);
      const nick = firstNonEmpty(d.screen_name, d.name, d.user_name);
      if (root.message === 'success' && (nick || /^\d{1,30}$/.test(uid))) {
        if (/^\d{1,30}$/.test(uid)) { try { host.storage.set('hg.account.uid', uid); } catch (e) {} }
        return {
          loggedIn: true,
          id: uid,
          nickname: (nick || '红果用户').slice(0, 80),
          avatar: firstNonEmpty(d.avatar_url, d.avatar).replace(/^http:\/\//, 'https://'),
          subtitle: '已连接红果账号',
        };
      }
    }
  } catch (e) {}
  return { loggedIn: false };
}

async function accountLogout() {
  try { host.storage.remove('hg.account.uid'); } catch (e) {}
  try {
    await host.http.request({
      url: BASE + '/passport/web/logout/?aid=' + PASSPORT_AID + '&account_sdk_source=web',
      method: 'GET',
      headers: { 'User-Agent': PC_UA, 'Referer': BASE + '/' },
      timeout: 8000,
    });
  } catch (e) {}
  return { ok: true };
}

function hgHistoryText() {
  function readOne(v) {
    if (v == null) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v).trim();
    if (Array.isArray(v)) {
      for (let i = 0; i < v.length; i++) {
        const s = readOne(v[i]);
        if (s) return s;
      }
      return '';
    }
    if (typeof v === 'object') {
      const keys = ['url', 'uri', 'src', 'url_list', 'origin_url', 'large_url', 'medium_url'];
      for (let i = 0; i < keys.length; i++) {
        if (v[keys[i]] != null) {
          const s = readOne(v[keys[i]]);
          if (s) return s;
        }
      }
    }
    return '';
  }
  for (let i = 0; i < arguments.length; i++) {
    const s = readOne(arguments[i]);
    if (s) return s;
  }
  return '';
}

function hgHistoryNumber() {
  for (let i = 0; i < arguments.length; i++) {
    const value = hgHistoryText(arguments[i]);
    if (!value) continue;
    const n = parseInt(value, 10);
    if (isFinite(n) && n > 0) return n;
  }
  return 0;
}

function hgHistoryOptionalNonNeg() {
  for (let i = 0; i < arguments.length; i++) {
    const value = hgHistoryText(arguments[i]);
    if (!value) continue;
    const n = parseInt(value, 10);
    if (isFinite(n) && n >= 0) return n;
  }
  return null;
}

function hgNormalizeCover(raw) {
  let cover = String(raw || '').trim();
  if (cover.indexOf('//') === 0) cover = 'https:' + cover;
  else if (/^http:\/\//i.test(cover)) cover = cover.replace(/^http:\/\//i, 'https://');
  return /^https:\/\//i.test(cover) ? cover : '';
}

function hgVidList(detail) {
  if (!detail || !Array.isArray(detail.vid_list)) return [];
  const out = [];
  for (let i = 0; i < detail.vid_list.length; i++) {
    const id = hgHistoryText(detail.vid_list[i]);
    if (id) out.push(id);
  }
  return out;
}

function hgEpisodeFromVidList(vidList, itemId) {
  if (!itemId || !Array.isArray(vidList) || !vidList.length) return 0;
  const idx = vidList.indexOf(itemId);
  return idx >= 0 ? (idx + 1) : 0;
}

async function accountHistory() {
  const appItems = [];
  const appBySeries = {};
  const appRawEpBySeries = {};
  const appExplicitEpBySeries = {};
  let appCount = 0;
  try {
    const app = await signedAppRequest(HOST_A, '/reading/bookapi/read_progress/list/v1/', [['book_types', '2'], ['limit', '50']], null, 'GET', 15000);
    if (app && String(app.code) === '0') {
      const rows = app.video_data || (app.data && (app.data.video_data || (app.data.data && app.data.data.video_data))) || [];
      if (Array.isArray(rows)) {
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i] || {};
          const v = row.video_data && typeof row.video_data === 'object' ? row.video_data : row;
          const detail = row.series_detail && typeof row.series_detail === 'object'
            ? row.series_detail
            : (v.series_detail && typeof v.series_detail === 'object' ? v.series_detail : {});
          const sid = hgHistoryText(
            row.book_id_str, row.book_id, row.series_id_str, row.series_id, row.bookId, row.seriesId,
            v.series_id_str, v.series_id, v.book_id_str, v.book_id, detail.series_id, detail.book_id
          );
          if (!/^\d{1,30}$/.test(sid) || appBySeries[sid]) continue;
          const rawTs = firstPos(
            row.read_timestamp_ms, row.read_timestamp, row.update_time_ms, row.read_time, row.last_watch_time_ms, row.last_watch_time,
            v.read_timestamp_ms, v.read_timestamp, v.update_time_ms, v.read_time, v.last_watch_time_ms, v.last_watch_time
          );
          const cover = hgNormalizeCover(hgHistoryText(
            detail.series_cover, detail.series_cover_url, detail.cover, detail.cover_url,
            row.series_cover, row.series_cover_url, row.cover_url, row.cover, row.thumb_url, row.poster, row.image_url,
            v.series_cover_url, v.series_cover, v.cover_url, v.cover, v.thumb_url
          ));
          const appTitle = hgHistoryText(
            detail.series_name, detail.series_title, detail.raw_book_name,
            row.series_name, row.series_title, row.raw_book_name, row.book_name, row.book_title, row.title, row.name,
            v.series_name, v.series_title, v.raw_book_name, v.book_name, v.title, v.name
          );
          const appVidList = hgVidList(detail);
          const appEpisodeId = hgHistoryText(row.item_id, row.vid, v.item_id, v.vid, detail.item_id, detail.vid);
          const appExplicitEp = hgHistoryNumber(
            row.vid_index, row.episode, row.episode_number, row.watched_episode,
            v.vid_index, v.episode, v.episode_number
          );
          const appRawEp = appExplicitEp || hgEpisodeFromVidList(appVidList, appEpisodeId);
          const item = {
            seriesId: sid,
            title: appTitle || sid,
            cover: cover,
            episodeId: appEpisodeId,
            episodeNumber: Math.max(1, appRawEp || 1),
            episodeCount: hgHistoryNumber(detail.episode_cnt, row.episode_count, row.episode_cnt, v.episode_cnt, v.episode_count) || appVidList.length,
            positionMs: firstPos(row.current_play_time, row.current_play_position, v.current_play_time, v.current_play_position),
            durationMs: firstPos(row.current_total_time, row.duration_ms, v.current_total_time, v.duration_ms, v.duration),
            updatedAtMs: rawTs > 0 && rawTs < 10000000000 ? rawTs * 1000 : rawTs
          };
          appBySeries[sid] = item;
          appRawEpBySeries[sid] = appRawEp;
          appExplicitEpBySeries[sid] = appExplicitEp;
          appItems.push(item);
          appCount++;
        }
      }
    }
  } catch (e) {
    host.log('App 历史读取失败：' + (e && e.message ? e.message : e));
  }

  let webList = [];
  let webAvailable = false;
  try {
    const r = await host.http.request({
      url: BASE + '/api/pc/watch-history?aid=8662', method: 'GET',
      headers: { 'User-Agent': PC_UA, 'Referer': BASE + '/', 'Accept': 'application/json', 'X-Xs-From-Web': '1' },
      timeout: 15000
    });
    if (r && r.status === 200 && r.body) {
      const root = parseJSONSafe(String(r.body));
      const hasBizError = Boolean(
        !root || typeof root !== 'object' ||
        root.isSuccess === false ||
        (root.code != null && String(root.code) !== '0' && String(root.code) !== '200') ||
        (root.err_no != null && String(root.err_no) !== '0') ||
        (root.status_code != null && String(root.status_code) !== '0')
      );
      if (!hasBizError) {
        const data = root.data && typeof root.data === 'object' ? root.data : {};
        const nested = data.data && typeof data.data === 'object' ? data.data : {};
        const candidates = [root.items, root.list, root.history, data.items, data.list, data.history, nested.items, nested.list, nested.history, data.watch_history, nested.watch_history];
        for (let i = 0; i < candidates.length; i++) {
          if (Array.isArray(candidates[i])) { webList = candidates[i]; webAvailable = true; break; }
        }
        if (!webAvailable && (root.code === 0 || root.code === '0' || root.isSuccess === true) && Array.isArray(root.data)) {
          webList = root.data;
          webAvailable = true;
        }
      }
      if (!webAvailable) {
        host.log('网页历史接口返回数据无效，回退 App 历史');
      }
    } else {
      host.log('网页历史接口请求失败，回退 App 历史（HTTP ' + (r && r.status ? r.status : '无响应') + '）');
    }
  } catch (e) {
    host.log('网页历史读取失败，回退 App 历史：' + (e && e.message ? e.message : e));
  }

  // The PC history is authoritative when the endpoint returns a valid list.
  // App-only rows are intentionally not appended in this case, because the App
  // endpoint can contain stale records that are absent from the visible PC list.
  // App data enriches matching PC rows and is used as a fallback only when the
  // PC endpoint is unavailable or returns an unusable response.
  if (!webAvailable) {
    let titleCount = 0, coverCount = 0;
    for (let i = 0; i < appItems.length; i++) {
      if (appItems[i].title && appItems[i].title !== appItems[i].seriesId && !/^\d+$/.test(appItems[i].title)) titleCount++;
      if (appItems[i].cover) coverCount++;
    }
    host.log('红果历史同步完成：App 记录 ' + appCount + ' 条，输出 ' + appItems.length + ' 条');
    return { items: appItems, hasMore: false };
  }

  const items = [];
  const seen = {};
  let matchedCount = 0, titleCount = 0, coverCount = 0;
  for (let i = 0; i < webList.length; i++) {
    const row = webList[i] && typeof webList[i] === 'object' ? webList[i] : {};
    const detail = row.series_detail && typeof row.series_detail === 'object' ? row.series_detail : {};
    const sid = hgHistoryText(row.series_id, row.seriesId, row.book_id, row.bookId, row.book_id_str, row.series_id_str, detail.series_id, detail.book_id);
    if (!/^\d{1,30}$/.test(sid) || seen[sid]) continue;
    seen[sid] = true;
    const appMeta = appBySeries[sid] || null;
    if (appMeta) matchedCount++;

    const webTitle = hgHistoryText(detail.series_name, detail.series_title, detail.raw_book_name, row.series_name, row.series_title, row.raw_book_name, row.book_name, row.book_title, row.title, row.name);
    const appTitle = appMeta && appMeta.title && appMeta.title !== sid && !/^\d+$/.test(appMeta.title) ? appMeta.title : '';
    let cover = hgNormalizeCover(hgHistoryText(detail.series_cover, detail.series_cover_url, detail.cover, detail.cover_url, row.series_cover, row.series_cover_url, row.cover_url, row.cover, row.thumb_url, row.poster, row.image_url));
    if (!cover && appMeta) cover = appMeta.cover || '';

    const vidList = hgVidList(detail);
    const webEpisodeId = hgHistoryText(row.item_id, row.vid, detail.item_id, detail.vid);
    const webEpisodeCount = hgHistoryNumber(detail.episode_cnt, row.episode_count, row.episode_cnt);
    const webAccessibleEpisodeCount = hgHistoryNumber(detail.accessible_episode_cnt);
    const clampedFlag = row.clamped_to_max_episode;
    const webVidListClamped = clampedFlag === true || clampedFlag === 1 ||
      String(clampedFlag).toLowerCase() === 'true' || String(clampedFlag) === '1' ||
      (webEpisodeCount > vidList.length && webAccessibleEpisodeCount > 0 &&
        webAccessibleEpisodeCount <= vidList.length);
    // A clamped/partial list cannot identify the watched episode by array index.
    const webEpFromList = webVidListClamped ? 0 : hgEpisodeFromVidList(vidList, webEpisodeId);
    const webEpExplicit = hgHistoryNumber(row.watched_episode, row.vid_index, row.episode, row.episode_number);
    // Resolve the Web record independently: never mix an older App episode
    // number into the Web tuple before comparing record timestamps.
    // Prefer explicit Web data, then infer from the Web detail list.
    const appEpExplicit = appExplicitEpBySeries[sid] || 0;
    const webEpisodeNumber = webEpExplicit || webEpFromList;
    const webPosOpt = hgHistoryOptionalNonNeg(row.current_play_position, row.current_play_time, row.play_position, row.positionMs);
    const webDurationMs = hgHistoryNumber(row.current_total_time, row.duration_ms, row.duration, row.durationMs);
    const rawTime = hgHistoryNumber(row.read_timestamp_ms, row.read_timestamp, row.update_time_ms, row.read_time, row.updatedAtMs);
    const webUpdatedAt = rawTime > 0 && rawTime < 10000000000 ? rawTime * 1000 : rawTime;

    let episodeId = webEpisodeId;
    let episodeNumber = Math.max(1, webEpisodeNumber || 1);
    // When Web has no explicit episode and its vid_list is clamped, retain
    // the App API's explicit vid_index instead of treating the partial list
    // (or its default fallback) as the watched episode.
    if (!webEpExplicit && webVidListClamped && appEpExplicit > 0) {
      episodeNumber = appEpExplicit;
    }
    let positionMs = webPosOpt != null ? webPosOpt : 0;
    let durationMs = webDurationMs;
    let updatedAtMs = webUpdatedAt;

    if (appMeta) {
      const appUpdatedAt = appMeta.updatedAtMs || 0;
      const appResolvedEp = (appRawEpBySeries[sid] || 0) || hgEpisodeFromVidList(vidList, appMeta.episodeId);
      const sameEpisodeById = Boolean(webEpisodeId && appMeta.episodeId && webEpisodeId === appMeta.episodeId);
      const diffEpisodeById = Boolean(webEpisodeId && appMeta.episodeId && webEpisodeId !== appMeta.episodeId);
      const diffEpisodeByNum = Boolean(webEpisodeNumber > 0 && appResolvedEp > 0 && webEpisodeNumber !== appResolvedEp);
      const sameEpisode = sameEpisodeById || (!diffEpisodeById && !diffEpisodeByNum);
      const appIsNewer = (appUpdatedAt > 0 && webUpdatedAt > 0)
        ? (appUpdatedAt > webUpdatedAt)
        : (!webEpisodeId && !webEpisodeNumber);

      if (sameEpisode) {
        episodeId = (appIsNewer ? (appMeta.episodeId || webEpisodeId) : (webEpisodeId || appMeta.episodeId)) || '';
        episodeNumber = Math.max(1, (appIsNewer ? (appResolvedEp || webEpisodeNumber) : (webEpisodeNumber || appResolvedEp)) || 1);
        if (appIsNewer) {
          positionMs = appMeta.positionMs || (webPosOpt != null ? webPosOpt : 0);
          durationMs = appMeta.durationMs || webDurationMs || 0;
        } else {
          positionMs = (webPosOpt != null && webPosOpt > 0)
            ? webPosOpt
            : (webPosOpt === 0 && webUpdatedAt > appUpdatedAt && appUpdatedAt > 0 ? 0 : (appMeta.positionMs || 0));
          durationMs = webDurationMs || appMeta.durationMs || 0;
        }
        updatedAtMs = Math.max(webUpdatedAt, appUpdatedAt);
      } else if (appIsNewer) {
        episodeId = appMeta.episodeId || webEpisodeId || '';
        episodeNumber = Math.max(1, appResolvedEp || webEpisodeNumber || 1);
        positionMs = appMeta.positionMs || 0;
        durationMs = appMeta.durationMs || 0;
        updatedAtMs = appUpdatedAt;
      }
    }

    const item = {
      seriesId: sid,
      title: (webTitle && webTitle !== sid && !/^\d+$/.test(webTitle) ? webTitle : appTitle) || sid,
      cover: cover,
      episodeId: episodeId,
      episodeNumber: episodeNumber,
      episodeCount: hgHistoryNumber(detail.episode_cnt, detail.accessible_episode_cnt, row.episode_count, row.episode_cnt) || vidList.length || (appMeta && appMeta.episodeCount) || 0,
      positionMs: positionMs,
      durationMs: durationMs,
      updatedAtMs: updatedAtMs
    };
    items.push(item);
    if (item.title && item.title !== sid && !/^\d+$/.test(item.title)) titleCount++;
    if (item.cover) coverCount++;
  }
  host.log('红果历史同步完成：网页记录 ' + webList.length + ' 条，匹配 App ' + matchedCount + ' 条，输出 ' + items.length + ' 条');
  return { items: items, hasMore: false };
}
async function accountReportProgress(arg) {
  const sid = String(arg && arg.seriesId ? arg.seriesId : '').trim();
  const vid = String(arg && arg.episodeId ? arg.episodeId : '').trim();
  const ep = Math.max(1, intOf(arg && arg.episodeNumber, 1));
  const posMs = Math.max(1, intOf(arg && arg.positionMs, 1000));
  const durMs = Math.max(posMs, intOf(arg && arg.durationMs, posMs + 1000));
  const accMs = Math.max(1000, intOf(arg && arg.accumulatedMs, posMs));
  if (!/^\d{1,30}$/.test(sid) || !/^\d{1,30}$/.test(vid)) return { ok: false, message: '剧集参数无效' };

  // 1) App API (/reading/bookapi/read_progress/upload/v1/)
  try {
    const body = {
      books: [{
        book_id: sid,
        item_id: vid,
        vid_index: ep,
        current_play_time: posMs,
        current_total_time: durMs,
        episode_count: 0,
        read_timestamp_ms: Date.now(),
        book_type: 2,
        progress_rate: String(Math.min(1, posMs / durMs)),
      }],
      write_mode: 1,
    };
    const j = await signedAppRequest(HOST_A, '/reading/bookapi/read_progress/upload/v1/', [], body, 'POST', 12000);
    if (String(j.code) === '0') {
      return { ok: true, message: '已同步第 ' + ep + ' 集到红果' };
    }
  } catch (e) {
    host.log('App 进度上报失败，切换网页接口：' + (e && e.message ? e.message : e));
  }

  // 2) Web API fallback with pcHistorySessionTag
  try {
    const htmlR = await host.http.request({
      url: BASE + '/player/' + sid + '/' + vid, method: 'GET',
      headers: { 'User-Agent': PC_UA, 'Referer': BASE + '/' }, timeout: 10000,
    });
    const html = String(htmlR.body || '');
    const m = /"pcHistorySessionTag"\s*:\s*"([^"]+)"/.exec(html) || /\\"pcHistorySessionTag\\"\s*:\s*\\"([^\\"]+)\\"/.exec(html);
    if (m && m[1]) {
      const r = await host.http.request({
        url: BASE + '/api/pc/watch-history?aid=8662',
        method: 'POST',
        headers: {
          'User-Agent': PC_UA, 'Origin': BASE, 'Referer': BASE + '/player/' + sid + '/' + vid,
          'Content-Type': 'application/json; charset=utf-8', 'Accept': 'application/json',
          'X-Xs-From-Web': '1', 'X-PC-History-Session': m[1],
        },
        body: {
          book_id: sid, book_type: 2, is_delete: false,
          read_timestamp_ms: String(Date.now()), vid: vid, vid_index: String(ep),
          current_play_position: String(posMs), player_accumulate_total_time: String(accMs),
        },
        bodyType: 'json',
        timeout: 12000,
      });
      const j = r.body ? JSON.parse(String(r.body)) : {};
      if (j.isSuccess === true) return { ok: true, message: '已同步第 ' + ep + ' 集到红果' };
      return { ok: false, message: String(j.reason || ('HTTP ' + r.status)) };
    }
  } catch (e) {}
  return { ok: false, message: '进度上报未生效，请检查登录状态' };
}

async function ensureAccountUid() {
  try {
    const saved = host.storage.get('hg.account.uid');
    if (saved && /^\d{1,30}$/.test(String(saved))) return String(saved);
  } catch (e) {}
  const prof = await accountProfile();
  return prof && prof.loggedIn && prof.id ? prof.id : '';
}

async function accountFavorites() {
  const uid = await ensureAccountUid();
  if (!uid) return { items: [], hasMore: false };
  const j = await signedAppRequest(HOST_A, '/reading/bookapi/bookshelf/video/list/v1/', [['target_user_id', uid]], null, 'GET', 15000);
  if (String(j.code) !== '0' || !j.data) return { items: [], hasMore: false };
  const rows = Array.isArray(j.data.video_shelf_info) ? j.data.video_shelf_info : [];
  const items = [];
  const seen = {};
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] || {};
    const v = row.video_data && typeof row.video_data === 'object' ? row.video_data : row;
    const sid = firstNonEmpty(row.book_id_str, row.book_id, v.series_id_str, v.series_id, v.book_id);
    const title = firstNonEmpty(row.series_title, v.series_title, v.title, row.book_name);
    if (!/^\d{1,30}$/.test(sid) || !title || seen[sid]) continue;
    seen[sid] = 1;
    const rawTs = firstPos(row.collect_time, row.modify_time);
    items.push({
      id: sid,
      title: title,
      cover: firstNonEmpty(row.series_cover_url, row.series_cover, v.series_cover, v.cover).replace(/^http:\/\//, 'https://'),
      episodeCount: firstPos(v.episode_cnt, row.episode_cnt, row.episode_count),
      updatedAtMs: rawTs > 0 && rawTs < 10000000000 ? rawTs * 1000 : rawTs,
    });
  }
  host.log('红果收藏读取完成：书架记录 ' + rows.length + ' 条，有效剧集 ' + items.length + ' 条');
  return { items: items, hasMore: false };
}

async function accountSetFavorite(arg) {
  const sid = String(arg && arg.seriesId ? arg.seriesId : '').trim();
  const favValue = arg && arg.favorite !== undefined ? arg.favorite : (arg && arg.favorited);
  const fav = Boolean(favValue);
  if (!/^\d{1,30}$/.test(sid)) return { ok: false, message: '剧集编号无效' };
  const row = { book_id: sid, book_type: 2, modify_time: Date.now(), video_shelf_operate_type: fav ? 0 : 1 };
  if (!fav) row.group_name = '';
  const j = await signedAppRequest(HOST_A, '/reading/bookapi/bookshelf/video/update/v1/', [], {
    is_cancelled: false,
    update_bookshelf_video_list: [row],
  }, 'POST', 12000);
  return { ok: String(j.code) === '0', message: String(j.code) === '0' ? (fav ? '已同步收藏' : '已取消云端收藏') : ('code=' + j.code) };
}

export default {
  home: home,
  category: category,
  search: search,
  suggestions: suggestions,
  detail: detail,
  play: play,
  danmaku: danmaku,
  filterPanel: filterPanel,
  peopleRank: peopleRank,
  person: person,
  authQrStart: authQrStart,
  authQrPoll: authQrPoll,
  accountProfile: accountProfile,
  accountLogout: accountLogout,
  accountHistory: accountHistory,
  accountReportProgress: accountReportProgress,
  accountFavorites: accountFavorites,
  accountSetFavorite: accountSetFavorite,
};
