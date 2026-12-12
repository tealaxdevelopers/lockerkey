// ==UserScript==
// @name         Locker Toolkit
// @namespace    tealax.tools.locker
// @version      3.0.0
// @description  LootLabs ve benzeri kilit sayfaları: kapıyı kaldır, sayaçları hızlandır, ilerle, hedef URL'yi ağ/WS/storage/cache/global taramasıyla yakala.
// @author       Tealax
// @match        *://lootlabs.gg/*
// @match        *://*.lootlabs.gg/*
// @match        *://lootlabs.com/*
// @match        *://*.lootlabs.com/*
// @match        *://loot-link.com/*
// @match        *://*.loot-link.com/*
// @match        *://lootlinks.co/*
// @match        *://*.lootlinks.co/*
// @match        *://lootdest.org/*
// @match        *://*.lootdest.org/*
// @match        *://lootdest.com/*
// @match        *://*.lootdest.com/*
// @match        *://lootdest.info/*
// @match        *://*.lootdest.info/*
// @match        *://loot-labs.gg/*
// @match        *://*.loot-labs.gg/*
// @match        *://linkvertise.com/*
// @match        *://*.linkvertise.com/*
// @match        *://linkvertise.net/*
// @match        *://*.linkvertise.net/*
// @match        *://link-to.net/*
// @match        *://*.link-to.net/*
// @match        *://work.ink/*
// @match        *://*.work.ink/*
// @match        *://workink.net/*
// @match        *://*.workink.net/*
// @match        *://lockr.so/*
// @match        *://*.lockr.so/*
// @match        *://lockr.net/*
// @match        *://*.lockr.net/*
// @match        *://rekonise.com/*
// @match        *://*.rekonise.com/*
// @match        *://sub2unlock.com/*
// @match        *://*.sub2unlock.com/*
// @match        *://sub2unlock.net/*
// @match        *://*.sub2unlock.net/*
// @match        *://sub2get.com/*
// @match        *://*.sub2get.com/*
// @match        *://mboost.me/*
// @match        *://*.mboost.me/*
// @match        *://bst.gg/*
// @match        *://booo.st/*
// @match        *://boost.ink/*
// @match        *://social-unlock.com/*
// @match        *://*.social-unlock.com/*
// @match        *://socialwolvez.com/*
// @match        *://*.socialwolvez.com/*
// @match        *://adfoc.us/*
// @match        *://cuty.io/*
// @match        *://cety.app/*
// @match        *://cuttty.com/*
// @match        *://paster.so/*
// @match        *://paster.gg/*
// @match        *://bst.wtf/*
// @match        *://bstshrt.com/*
// @match        *://workink.click/*
// @match        *://lockr.to/*
// @match        *://lockr.link/*
// @match        *://rekonise.org/*
// @match        *://rkns.link/*
// @match        *://sub2unlock.io/*
// @match        *://sub2unlock.me/*
// @match        *://sub4unlock.com/*
// @match        *://sub4unlock.io/*
// @match        *://sub4unlock.me/*
// @match        *://sub4unlock.pro/*
// @match        *://link-unlock.com/*
// @match        *://*.link-unlock.com/*
// @match        *://loot-reward.com/*
// @match        *://*.loot-reward.com/*
// @match        http://localhost:8123/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const TOP = (() => { try { return window.top === window.self; } catch { return false; } })();

  // ---------------------------------------------------------------------------
  // Site tanımı
  // ---------------------------------------------------------------------------
  const SITES = [
    { id: 'lootlabs',   re: /(^|\.)(lootlabs\.gg|lootlabs\.com|loot-link\.com|lootlinks\.co|lootdest\.(org|com|info)|loot-labs\.gg)$/i, hint: 'hedef /tc cevabında gelir' },
    { id: 'linkvertise', re: /(^|\.)(linkvertise\.com|linkvertise\.net|link-to\.net)$/i, hint: 'hedef API cevabında aranır' },
    { id: 'workink',    re: /(^|\.)(work\.ink|workink\.net|workink\.one|workink\.me|workink\.click)$/i, hint: 'WS hedefi + captcha adımı' },
    { id: 'lockr',      re: /(^|\.)(lockr\.so|lockr\.net|lockr\.to|lockr\.link)$/i, hint: 'view/unlock API hedefi' },
    { id: 'rekonise',   re: /(^|\.)(rekonise\.com|rekonise\.org|rkns\.link)$/i, hint: 'social-unlocks API hedefi' },
    { id: 'sub2',       re: /(^|\.)(sub2unlock\.(com|net|io|me|online|top)|sub2get\.com|sub4unlock\.(pro|com|io|me)|subfinal\.com|unlocknow\.net|ytsubme\.com)$/i, hint: 'DOM hedefi / fun2()' },
    { id: 'mboost',     re: /(^|\.)(mboost\.me|bst\.gg|booo\.st|bst\.wtf|bstshrt\.com)$/i, hint: 'hedef __NEXT_DATA__ içinde' },
    { id: 'boostink',   re: /(^|\.)boost\.ink$/i, hint: 'hedef HTML attribute içinde' },
    { id: 'social',     re: /(^|\.)(social-unlock\.com|socialwolvez\.com|link-unlock\.com)$/i, hint: 'sosyal adım akışı' },
    { id: 'paster',     re: /(^|\.)(paster\.so|paster\.gg)$/i, hint: 'hedef sayfa kaynağında' },
    { id: 'adfoc',      re: /(^|\.)adfoc\.us$/i, hint: 'reklam sayfası, hedef href' },
    { id: 'cuty',       re: /(^|\.)(cuty\.io|cety\.app|cuttty\.com)$/i, hint: 'sayaç + submit otomasyonu' },
  ];

  function currentSite() {
    const h = location.hostname;
    return SITES.find(s => s.re.test(h)) || null;
  }

  // ---------------------------------------------------------------------------
  // Ayar / durum
  // ---------------------------------------------------------------------------
  const CONFIG = {
    storageKey: 'lltk.state',
    maxBody: 512 * 1024,
    maxCandidates: 60,
  };

  const DEFAULTS = {
    turbo: true,
    autoClick: true,
    blockPopups: true,
    hideGate: true,
    autoRedirect: false,
    deepAuto: false,
  };

  const STATE = loadState();

  function loadState() {
    try {
      return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(CONFIG.storageKey) || '{}'));
    } catch {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveState() {
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(STATE)); } catch { /* sandbox */ }
  }

  // ---------------------------------------------------------------------------
  // Log
  // ---------------------------------------------------------------------------
  const LOG = [];

  function log(msg) {
    LOG.push(msg);
    if (LOG.length > 150) LOG.shift();
    try { console.log('[LLTK]', msg); } catch { /* yok */ }
    renderLog();
  }

  // ---------------------------------------------------------------------------
  // Kripto yardımcıları
  // ---------------------------------------------------------------------------
  function b64ToBin(token) {
    try {
      let b64 = String(token).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      return atob(b64);
    } catch {
      return null;
    }
  }

  // raw: base64 çözülmüş veri. İlk keyLen bayt anahtar, kalanı XOR ciphertext.
  function xorPrefix(raw, keyLen) {
    try {
      if (!raw || raw.length <= keyLen + 4) return null;
      const key = raw.slice(0, keyLen);
      let out = '';
      for (let i = keyLen; i < raw.length; i++) {
        out += String.fromCharCode(raw.charCodeAt(i) ^ key.charCodeAt(i % keyLen));
      }
      let decoded;
      try { decoded = decodeURIComponent(out); } catch { decoded = out; }
      // kontrol karakterlerini at
      if (/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(decoded)) return null;
      return /^https?:\/\//i.test(decoded) ? decoded : null;
    } catch {
      return null;
    }
  }

  function xorDecode(token, keyLen = 5) {
    const raw = b64ToBin(token);
    return raw ? xorPrefix(raw, keyLen) : null;
  }

  // Anahtar uzunluğunu bilmeden dene (3..32).
  function xorAuto(token) {
    const raw = b64ToBin(token);
    if (!raw) return null;
    for (let k = 3; k <= Math.min(32, raw.length - 8); k++) {
      const out = xorPrefix(raw, k);
      if (out) return out;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // Aday havuzu
  // ---------------------------------------------------------------------------
  const SEEN = new Map(); // url -> { source, confidence, at }
  let bestTarget = null;

  // ---------------------------------------------------------------------------
  // Akış yakalama: /tc oturumu, görevler, CDN parametreleri, WS oturumu
  // ---------------------------------------------------------------------------
  const CAP = {
    session: null, tcUrl: null, tcBody: null, syncerBase: null, serverBase: null, tid: null,
    tasks: [], wsUrl: null, cdn: null,
  };

  function findTaskArray(node, depth = 0) {
    if (!node || depth > 5) return null;
    if (Array.isArray(node)) {
      if (node.some(x => x && typeof x === 'object' && ('urid' in x || 'task_id' in x))) return node;
      for (const v of node) {
        const r = findTaskArray(v, depth + 1);
        if (r) return r;
      }
      return null;
    }
    if (typeof node === 'object') {
      let vals;
      try { vals = Object.values(node); } catch { return null; }
      // {"1": {urid, task_id}, "2": {...}} şeklinde obje olarak gelen görev listesi
      if (vals.length && vals.every(v => v && typeof v === 'object' && ('urid' in v || 'task_id' in v))) return vals;
      for (const v of vals) {
        const r = findTaskArray(v, depth + 1);
        if (r) return r;
      }
    }
    return null;
  }

  function captureRequest(url, body) {
    try {
      const u = String(url);
      const abs = new URL(u, location.href);
      if (/\/(?:st|p|efc|cl|out)(?:[?#]|$)/.test(abs.pathname)) {
        CAP.serverBase = abs.origin;
        renderInfo();
      }
      if (/\/td(?:[?#]|$)/.test(abs.pathname)) log('/td istek: ' + abs.href.slice(0, 160));
      if (!/\/tc(?:[?#]|$)/.test(u)) return;
      CAP.tcUrl = abs.href;
      CAP.syncerBase = abs.origin;
      if (typeof body === 'string') CAP.tcBody = body;
      const json = typeof body === 'string' ? JSON.parse(body) : null;
      if (json) {
        if (json.session) CAP.session = String(json.session);
        if (json.tid) CAP.tid = json.tid;
      }
      renderInfo();
    } catch { /* yok */ }
  }

  function captureResponse(url, text) {
    try {
      const u = String(url);

      // CDN params: [9..11] WS alan adları, [29] syncer, [30] unlocker izni
      if (/params_only=1/.test(u)) {
        let arr = null;
        try { arr = JSON.parse(text); } catch {
          // Sayfa formatı: baştaki/sondaki fazlalık karakterleri kırparak ayrıştırır.
          try { arr = JSON.parse('[' + text.slice(1, -2) + ']'); } catch { /* yok */ }
        }
        if (Array.isArray(arr)) {
          CAP.cdn = {
            server: arr[9] || null,        // /st /p /efc /out /cl + ws host
            newWindow: arr[13] || null,
            closeBtn: arr[15] ?? null,
            redirect: arr[17] ?? null,
            syncer: arr[29] || null,       // /tc /td
            allowUnlocker: arr[30] ?? null,
          };
          log('CDN params: server=' + CAP.cdn.server + ' syncer=' + CAP.cdn.syncer + ' redirect=' + CAP.cdn.redirect);
        }
      }

      if (/\/tc(?:[?#]|$)/.test(u)) {
        const json = JSON.parse(text);
        const list = findTaskArray(json);
        if (list) {
          CAP.tasks = list.map(t => ({
            urid: t.urid || t.uid || null,
            task_id: t.task_id ?? t.cat ?? null,
            title: t.title || '',
            ad_url: t.ad_url || null,
            pixel: t.action_pixel_url || null,
          }));
          log('görev listesi yakalandı: ' + CAP.tasks.length);
        }
        if (json && json.session) CAP.session = String(json.session);
        if (json && json.tid) CAP.tid = json.tid;
        if (json && json.cur_url && /^https?:/i.test(json.cur_url)) report(json.cur_url, '/tc cur_url', 'low');
      }

      if (/\/td(?:[?#]|$)/.test(u)) log('/td cevabı: ' + String(text).slice(0, 140));
      renderInfo();
    } catch { /* yok */ }
  }

  function captureWs(url) {
    try {
      const u = new URL(url, location.href);
      if (!/\/c(?:[?#]|$)/.test(u.pathname)) return;
      CAP.wsUrl = u.href;
      CAP.serverBase = CAP.serverBase || ('https://' + u.hostname);
      const q = u.searchParams;
      if (q.get('tid')) CAP.tid = CAP.tid || q.get('tid');
      if (q.get('session_id')) CAP.session = CAP.session || q.get('session_id');
      log('WS oturumu yakalandı: ' + u.host + u.pathname);
      renderInfo();
    } catch { /* yok */ }
  }

  function processResponse(url, text) {
    if (text == null) return;
    const s = String(text).slice(0, CONFIG.maxBody);
    // Tamamlama/çıkış uçlarında düz "url" alanı da güvenilir sayılır.
    // /tc bilerek hariç: cevabındaki ad_url reklam adresidir, hedef değil.
    const trusted = /\/(out|unlock|redirect|verify|complete|reward|claim)(?:[?#/]|$)/i.test(String(url));
    tapBody(s, 'net ' + shortUrl(url), trusted);
    captureResponse(url, s);
  }

  // Response gövdesini sınırlı oku (bellek şişmesini önler).
  async function readCapped(res, max) {
    try {
      if (!res.body) return await res.text();
      const reader = res.body.getReader();
      const chunks = [];
      let total = 0;
      while (total < max) {
        const { value, done } = await reader.read();
        if (done) break;
        const take = value.byteLength > max - total ? value.subarray(0, max - total) : value;
        chunks.push(take);
        total += take.byteLength;
        if (take.byteLength < value.byteLength) break;
      }
      try { await reader.cancel(); } catch { /* yok */ }
      const all = new Uint8Array(total);
      let off = 0;
      for (const c of chunks) { all.set(c, off); off += c.byteLength; }
      return new TextDecoder().decode(all);
    } catch {
      return '';
    }
  }

  // Özel param şemaları: loot-reward ?cc=, work.ink ?duf=, linkvertise ?r=
  function expandSpecial(url) {
    try {
      const u = new URL(url);

      if (/(^|\.)loot-reward\.com$/i.test(u.hostname)) {
        const cc = u.searchParams.get('cc');
        if (cc) {
          let b = cc.replace(/-/g, '+').replace(/_/g, '/');
          while (b.length % 4) b += '=';
          const bin = atob(b);
          const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
          const json = JSON.parse(new TextDecoder().decode(bytes));
          const link = json.link || json.url || json.target;
          if (link) return link;
        }
      }

      // work.ink: duf = base64(tersten URL)
      const duf = u.searchParams.get('duf');
      if (duf) {
        const rev = [...atob(duf)].reverse().join('');
        if (/^https?:\/\//i.test(rev)) return rev;
      }

      // linkvertise / genel ?r=<base64 url>
      const r = u.searchParams.get('r');
      if (r) {
        const d = atob(r);
        if (/^https?:\/\//i.test(d)) return d;
      }
    } catch { /* yok */ }
    return null;
  }

  const OWN_HOSTS = [
    'lootlabs.gg', 'lootlabs.com', 'loot-link.com', 'lootlinks.co',
    'lootdest.org', 'lootdest.com', 'lootdest.info', 'loot-labs.gg',
    'linkvertise.com', 'linkvertise.net', 'link-to.net',
    'work.ink', 'workink.net', 'lockr.so', 'lockr.net', 'rekonise.com',
    'sub2unlock.com', 'sub2unlock.net', 'sub2get.com', 'mboost.me',
    'bst.gg', 'booo.st', 'boost.ink', 'social-unlock.com', 'socialwolvez.com',
    'adfoc.us', 'cuty.io', 'cety.app', 'unlockr.app', 'enaightdecipie.com',
  ];

  const AD_HOSTS = [
    'doubleclick.net', 'googlesyndication.com', 'googleadservices.com',
    'adservice.google.com', 'adsystem.com', 'taboola.com', 'outbrain.com',
    'propellerads.com', 'popads.net', 'onclickads.net', 'revcontent.com',
    'mgid.com', 'zedo.com', 'adnxs.com', 'criteo.com', 'hotjar.com',
    'scorecardresearch.com', 'quantserve.com', 'exoclick.com', 'juicyads.com',
    // sayfaya gömülü üçüncü parti kütüphaneler (hedef değil, gürültü)
    'stripe.com', 'stripe.network', 'klarna.com', 'openai.com', 'chatgpt.com',
    'paypal.com', 'w3.org', 'github.com', 'lottiefiles.com', 'mozilla.org',
    'nicepay.co.kr', 'capitalone.com', 'link.com', 'onelink.com', 'hcaptcha.com',
    'fonts.googleapis.com', 'fonts.gstatic.com', 'cloudflareinsights.com',
  ];

  const ASSET_RE = /\.(png|jpe?g|gif|webp|svg|ico|css|js|mjs|woff2?|ttf|otf|mp4|webm|mp3|map)([?#].*)?$/i;

  function hostOf(url) {
    try { return new URL(url, location.href).hostname.toLowerCase(); } catch { return ''; }
  }

  function hostIn(host, list) {
    return list.some(d => host === d || host.endsWith('.' + d));
  }

  function classify(url) {
    if (!/^https?:\/\//i.test(url)) return 'skip';
    const host = hostOf(url);
    if (!host) return 'skip';
    if (ASSET_RE.test(url)) return 'skip';
    if (hostIn(host, OWN_HOSTS)) return 'skip';
    if (hostIn(host, AD_HOSTS)) return 'skip';
    if (host === location.hostname) return 'skip';
    // altyapı uçları: /st /p /efc /cl /td /tc /captcha /out
    try {
      const path = new URL(url).pathname;
      if (/\/(st|p|efc|cl|td|tc|captcha|out)$/.test(path)) return 'skip';
    } catch { /* yok */ }
    return 'candidate';
  }

  function report(rawUrl, source, confidence) {
    let url = String(rawUrl || '').trim().replace(/&amp;/g, '&');
    if (!/^https?:\/\//i.test(url)) {
      const dec = xorAuto(url) || xorDecode(url);
      if (dec) url = dec;
    }
    const inner = expandSpecial(url);
    if (inner && inner !== url) report(inner, source + ' (iç bağlantı)', 'high');
    if (classify(url) !== 'candidate') return;
    if (SEEN.has(url)) return;
    if (SEEN.size >= CONFIG.maxCandidates) SEEN.delete(SEEN.keys().next().value);
    SEEN.set(url, { source, confidence, at: Date.now() });
    log(`aday [${confidence}] ${url}`);
    if (confidence === 'high' && !bestTarget) {
      bestTarget = url;
      renderTarget();
      if (STATE.autoRedirect) {
        setTimeout(() => {
          log('oto yönlendir: ' + url);
          location.href = url;
        }, 800);
      }
    } else {
      renderTarget();
    }
  }

  // ---------------------------------------------------------------------------
  // Metin tarama
  // ---------------------------------------------------------------------------
  const URL_RE = /https?:\/\/[^\s"'<>\\`]+/g;
  const B64_RE = /[A-Za-z0-9+/_-]{20,}={0,2}/g;

  const HIGH_KEY_RE = /^(target|targetUrl|target_url|destination|destinationUrl|destination_url|final|finalUrl|final_url|redirect|redirectUrl|redirect_url)$/i;

  function walkJson(node, source, depth, trusted = false) {
    if (!node || depth > 6) return;
    if (Array.isArray(node)) {
      for (const v of node) walkJson(v, source, depth + 1, trusted);
      return;
    }
    if (typeof node === 'object') {
      let entries;
      try { entries = Object.entries(node); } catch { return; }

      // {"type":"s_link_destination","url":...} gibi mesajlarda bağlamı güvenilir say.
      let objTrusted = trusted;
      try {
        const tag = node.type || node.event || node.op || node.action || node.name;
        if (typeof tag === 'string' && /destination|target|redirect|final|unlock|bypass/i.test(tag)) objTrusted = true;
      } catch { /* yok */ }

      for (const [k, v] of entries) {
        if (typeof v === 'string') {
          const confidence = (objTrusted || HIGH_KEY_RE.test(k)) ? 'high' : 'low';
          if (/^https?:\/\//i.test(v)) report(v, `${source} .${k}`, confidence);
          else {
            const dec = xorAuto(v);
            if (dec) report(dec, `${source} .${k} (xor)`, 'high');
          }
        } else {
          const childTrusted = objTrusted || /destination|target|redirect|final|unlock|bypass|result/i.test(k);
          walkJson(v, source, depth + 1, childTrusted);
        }
      }
    }
  }

  function scanText(text, source, trusted = false) {
    if (!text) return;
    const s = String(text);
    try { walkJson(JSON.parse(s), source, 0, trusted); } catch { /* JSON değil */ }

    // LootLabs WS mesajı: "r:<payload>"
    if (/^r:/.test(s)) {
      const dec = xorAuto(s.slice(2)) || xorDecode(s.slice(2));
      if (dec) report(dec, source + ' r:', 'high');
    }

    let m;
    URL_RE.lastIndex = 0;
    while ((m = URL_RE.exec(s))) report(m[0], source, 'low');

    B64_RE.lastIndex = 0;
    while ((m = B64_RE.exec(s))) {
      const dec = xorAuto(m[0]);
      if (dec) report(dec, source + ' (xor)', 'high');
    }
  }

  // ---------------------------------------------------------------------------
  // Ağ kancaları
  // ---------------------------------------------------------------------------
  function tapUrl(url) {
    const host = hostOf(url);
    if (!host) return false;
    return !hostIn(host, AD_HOSTS);
  }

  function shortUrl(u) {
    try {
      const x = new URL(u, location.href);
      return x.hostname + x.pathname;
    } catch { return String(u).slice(0, 80); }
  }

  function tapBody(body, source, trusted = false) {
    if (body == null) return;
    scanText(String(body).slice(0, CONFIG.maxBody), source, trusted);
  }

  function installNetworkTap() {
    const origFetch = window.fetch;
    if (typeof origFetch === 'function') {
      window.fetch = function (...args) {
        const reqUrl = (() => {
          try { return typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || ''; } catch { return ''; }
        })();
        try { if (args[1] && args[1].body) captureRequest(reqUrl, args[1].body); } catch { /* yok */ }
        const p = origFetch.apply(this, args);
        if (tapUrl(reqUrl)) {
          p.then(res => {
            try {
              const ct = res.headers.get('content-type') || '';
              if (!/json|text|javascript/i.test(ct)) return;
              readCapped(res.clone(), CONFIG.maxBody).then(t => processResponse(reqUrl, t)).catch(() => {});
            } catch { /* yok */ }
          }).catch(() => {});
        }
        return p;
      };
    }

    const XHR = window.XMLHttpRequest;
    if (XHR && XHR.prototype) {
      const origOpen = XHR.prototype.open;
      const origSend = XHR.prototype.send;
      XHR.prototype.open = function (method, url, ...rest) {
        try { this.__lltkUrl = String(url || ''); } catch { /* yok */ }
        return origOpen.call(this, method, url, ...rest);
      };
      XHR.prototype.send = function (...args) {
        try { captureRequest(this.__lltkUrl, args[0]); } catch { /* yok */ }
        try {
          this.addEventListener('load', () => {
            try {
              if (!tapUrl(this.__lltkUrl)) return;
              const rt = this.responseType;
              if (rt && rt !== 'text' && rt !== 'json') return;
              processResponse(this.__lltkUrl, rt === 'json' ? JSON.stringify(this.response) : this.responseText);
            } catch { /* yok */ }
          });
        } catch { /* yok */ }
        return origSend.apply(this, args);
      };
    }

    // WebSocket
    const NativeWS = window.WebSocket;
    if (typeof NativeWS === 'function') {
      function PatchedWS(url, protocols) {
        const ws = new NativeWS(url, protocols);
        try {
          captureWs(url);
          ws.addEventListener('message', ev => {
            if (typeof ev.data !== 'string') return;
            if (ev.data.length > 1) log('ws in: ' + ev.data.slice(0, 140));
            tapBody(ev.data, 'ws ' + shortUrl(url));
            try {
              const msg = JSON.parse(ev.data);
              // work.ink: captcha adımı istemci cevabını kabul ediyor (FastForward tekniği).
              if (STATE.autoClick && msg && msg.type === 's_start_recaptcha_check' && ws.readyState === 1) {
                ws.send(JSON.stringify({
                  type: 'c_recaptcha_response',
                  response: crypto.randomUUID ? crypto.randomUUID() : '00000000-0000-4000-8000-000000000000',
                }));
                log('work.ink captcha cevabı gönderildi');
              }
            } catch { /* JSON değil */ }
          });
        } catch { /* yok */ }
        return ws;
      }
      PatchedWS.prototype = NativeWS.prototype;
      for (const k of ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED']) PatchedWS[k] = NativeWS[k];
      window.WebSocket = PatchedWS;
    }

    // EventSource
    const NativeES = window.EventSource;
    if (typeof NativeES === 'function') {
      function PatchedES(url, opts) {
        const es = new NativeES(url, opts);
        try {
          es.addEventListener('message', ev => tapBody(ev.data, 'sse ' + shortUrl(url)));
        } catch { /* yok */ }
        return es;
      }
      PatchedES.prototype = NativeES.prototype;
      window.EventSource = PatchedES;
    }
  }

  function installNavigationTap() {
    for (const method of ['pushState', 'replaceState']) {
      const orig = history[method];
      history[method] = function (state, title, url) {
        try {
          if (url) report(new URL(url, location.href).href, 'history.' + method, 'low');
          if (state) scanText(JSON.stringify(state), 'history.state');
        } catch { /* yok */ }
        return orig.apply(this, arguments);
      };
    }

    document.addEventListener('click', e => {
      try {
        const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        const href = a.href;
        if (href) report(href, 'anchor click', 'low');
      } catch { /* yok */ }
    }, true);

    window.addEventListener('message', e => {
      try {
        if (typeof e.data === 'string') scanText(e.data, 'postMessage');
        else if (e.data && typeof e.data === 'object') scanText(JSON.stringify(e.data), 'postMessage');
      } catch { /* yok */ }
    }, true);

    // Navigation API: location.href = ... dahil commit öncesi hedefi görür.
    try {
      if (window.navigation && typeof navigation.addEventListener === 'function') {
        navigation.addEventListener('navigate', e => {
          try {
            const d = e.destination || {};
            if (d.url) report(d.url, 'navigation ' + (e.navigationType || ''), 'low');
          } catch { /* yok */ }
        });
      }
    } catch { /* yok */ }

    // Form submit + form.submit() (submit event yaymaz)
    window.addEventListener('submit', e => {
      try {
        const f = e.target;
        if (!(f instanceof HTMLFormElement)) return;
        report(new URL(f.action || location.href, location.href).href, 'form submit', 'low');
        for (const [k, v] of new FormData(f)) {
          if (typeof v === 'string' && v.length > 8) scanText(v, 'form ' + k);
        }
      } catch { /* yok */ }
    }, true);
    try {
      const origSubmit = HTMLFormElement.prototype.submit;
      HTMLFormElement.prototype.submit = function (...a) {
        try { report(new URL(this.action || location.href, location.href).href, 'form.submit()', 'low'); } catch { /* yok */ }
        return origSubmit.apply(this, a);
      };
    } catch { /* yok */ }

    // sendBeacon: bazen unlock/redirect bilgisi burada dışarı çıkar.
    try {
      const origBeacon = Navigator.prototype.sendBeacon;
      if (typeof origBeacon === 'function') {
        Navigator.prototype.sendBeacon = function (url, data) {
          try {
            report(new URL(url, location.href).href, 'sendBeacon', 'low');
            if (typeof data === 'string') scanText(data, 'beacon payload');
            else if (data instanceof Blob) data.text().then(t => scanText(t, 'beacon payload')).catch(() => {});
          } catch { /* yok */ }
          return origBeacon.call(this, url, data);
        };
      }
    } catch { /* yok */ }
  }

  // ---------------------------------------------------------------------------
  // Sayaç hızlandırma
  // ---------------------------------------------------------------------------
  function installTurbo() {
    const oST = window.setTimeout;
    const oSI = window.setInterval;
    window.setTimeout = function (fn, delay, ...args) {
      if (STATE.turbo && typeof delay === 'number' && delay > 1000) delay = 400;
      return oST.call(window, fn, delay, ...args);
    };
    window.setInterval = function (fn, delay, ...args) {
      if (STATE.turbo && typeof delay === 'number' && delay > 1000) delay = Math.max(1000, Math.floor(delay / 10));
      return oSI.call(window, fn, delay, ...args);
    };
  }

  // ---------------------------------------------------------------------------
  // Popup engeli
  // ---------------------------------------------------------------------------
  function installPopupGuard() {
    const realOpen = window.open;
    window.open = function (url, ...rest) {
      if (url) {
        const u = String(url);
        try { report(new URL(u, location.href).href, 'window.open', 'low'); } catch { /* yok */ }
        if (STATE.blockPopups) {
          const host = hostOf(u);
          // Görev penceresi ise (ad_url) engelleme: advertiser doğrulaması için açık kalmalı.
          const isTask = CAP.tasks.some(t => t.ad_url && (t.ad_url === u || hostOf(t.ad_url) === host));
          if (host && !hostIn(host, OWN_HOSTS) && !isTask) {
            log('popup engellendi: ' + shortUrl(u));
            return null;
          }
          if (isTask) log('görev penceresi açıldı: ' + shortUrl(u));
        }
      }
      return realOpen.call(window, url, ...rest);
    };
  }

  // ---------------------------------------------------------------------------
  // Giriş kapısı
  // ---------------------------------------------------------------------------
  const GATE_SELECTORS = ['#ll-auth-gate', '[id*="auth-gate"]', 'dialog[open]'];

  function killGate() {
    if (!STATE.hideGate) return;
    for (const sel of GATE_SELECTORS) {
      let nodes;
      try { nodes = document.querySelectorAll(sel); } catch { continue; }
      for (const n of nodes) {
        const id = (n.id || '') + ' ' + (n.className || '');
        if (sel === 'dialog[open]' && !/auth|login|sign/i.test(id)) continue;
        n.remove();
        log('kapı kaldırıldı: ' + (n.id || n.tagName));
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Otomatik tıklama
  // ---------------------------------------------------------------------------
  const ADVANCE_RE = /^(continue|next|skip|claim|done|i'?m done|verify|unlock|get link|get my link|proceed|close|dismiss|tap here|click here)$/i;

  function isVisible(el) {
    try {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.pointerEvents !== 'none';
    } catch { return false; }
  }

  function isOwnLink(href) {
    if (!href) return true;
    if (/^(javascript:|#)/i.test(href)) return true;
    const host = hostOf(href);
    if (!host) return true;
    return hostIn(host, OWN_HOSTS) || host === location.hostname;
  }

  function clickAdvance() {
    if (!STATE.autoClick) return;
    const nodes = document.querySelectorAll('button, a, [role="button"], .unlock, .unlock.go');
    for (const el of nodes) {
      try {
        if (el.__lltkClicked) continue;
        if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
        if (el.closest('.task, .llp-task, #taskList')) continue;
        const label = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ');
        if (!ADVANCE_RE.test(label)) continue;
        if (!isVisible(el)) continue;
        if (el.tagName === 'A' && !isOwnLink(el.getAttribute('href'))) continue;
        el.__lltkClicked = true;
        log('tıklandı: ' + label);
        el.click();
      } catch { /* yok */ }
    }
  }

  // ---------------------------------------------------------------------------
  // DOM taraması
  // ---------------------------------------------------------------------------
  function scanDom() {
    try {
      for (const a of document.querySelectorAll('a[href]')) {
        const href = a.getAttribute('href') || '';
        if (/^https?:\/\//i.test(href)) report(href, 'dom a[href]', 'low');
      }
      for (const el of document.querySelectorAll('[data-href], [data-url], [data-target]')) {
        for (const attr of ['data-href', 'data-url', 'data-target']) {
          const v = el.getAttribute(attr);
          if (v && /^https?:\/\//i.test(v)) report(v, 'dom ' + attr, 'low');
        }
      }
      for (const meta of document.querySelectorAll('meta[http-equiv="refresh" i]')) {
        const content = meta.getAttribute('content') || '';
        const m = content.match(/url\s*=\s*(.+)$/i);
        if (m) report(m[1].trim().replace(/^["']|["']$/g, ''), 'meta refresh', 'high');
      }
      const canon = document.querySelector('link[rel="canonical"]');
      if (canon && canon.href) report(canon.href, 'canonical', 'low');
    } catch { /* yok */ }
  }

  // ---------------------------------------------------------------------------
  // Site adaptörleri
  // ---------------------------------------------------------------------------
  const ONCE = new Set();

  function onceRun(id, fn) {
    if (ONCE.has(id)) return;
    ONCE.add(id);
    try { fn(); } catch (e) { log('adaptör ' + id + ' hata: ' + e); }
  }

  function adapterLootlabs() {
    try {
      if (document.session && !CAP.session) {
        CAP.session = String(document.session);
        renderInfo();
      }
    } catch { /* yok */ }

    // WS "r:" mesajı PUBLISHER_LINK'i ezer; claim anında XOR ile çözülür.
    // Değişkeni her turda okuyup çözersek nihai hedefi tıklamadan yakalarız.
    try {
      if (typeof PUBLISHER_LINK === 'string' && PUBLISHER_LINK) {
        const dec = /^https?:\/\//i.test(PUBLISHER_LINK) ? PUBLISHER_LINK : xorAuto(PUBLISHER_LINK);
        if (dec) report(dec, 'PUBLISHER_LINK', 'high');
      }
    } catch { /* yok */ }

    try {
      if (window.conf_rew && window.conf_rew.link) report(window.conf_rew.link, 'conf_rew', 'high');
    } catch { /* yok */ }
  }

  function adapterLinkvertise() {
    try {
      const r = new URLSearchParams(location.search).get('r');
      if (!r) return;
      const d = atob(r);
      if (/^https?:\/\//i.test(d)) report(d, 'linkvertise r=', 'high');
    } catch { /* yok */ }
  }

  function adapterMboost() {
    const nd = document.querySelector('#__NEXT_DATA__');
    if (nd) {
      try {
        const j = JSON.parse(nd.textContent);
        const t = j && j.props && j.props.pageProps && j.props.pageProps.data && j.props.pageProps.data.targeturl;
        if (t) report(t, 'mboost __NEXT_DATA__', 'high');
      } catch { /* yok */ }
    }
    const html = document.documentElement ? document.documentElement.innerHTML : '';
    const m = html.match(/"targeturl"\s*:\s*"([^"]+)"/i);
    if (m) report(m[1].replace(/\\\//g, '/'), 'mboost inline', 'high');
  }

  function adapterBoostInk() {
    const ATTR = 'bufpsvdhmjybvgfncqfa';
    const el = document.querySelector('[' + ATTR + ']');
    if (el) {
      try { report(atob(el.getAttribute(ATTR)), 'boost.ink attr', 'high'); } catch { /* yok */ }
    }
    if (document.body && document.body.hasAttribute('result')) {
      try { report(atob(document.body.getAttribute('result')), 'boost.ink body[result]', 'high'); } catch { /* yok */ }
    }
  }

  function adapterAdfoc() {
    const a = document.querySelector('a.skip[href], #skip[href], a#skip');
    if (a && a.href) report(a.href, 'adfoc skip', 'high');
  }

  function adapterSub2() {
    const a = document.querySelector('#link[href]');
    if (a) report(a.href, 'sub2unlock #link', 'high');
    const b = document.querySelector('#butunlock a[href]');
    if (b) report(b.href, 'sub2get #butunlock', 'high');

    // Sub4Unlock: fun2() hedefi window.open ile açar; çağrıyı yakala.
    onceRun('fun2', () => {
      if (typeof window.fun2 !== 'function') return;
      const saved = window.open;
      let captured = null;
      window.open = function (u) { captured = u; return null; };
      try { window.fun2(); } catch { /* yok */ }
      window.open = saved;
      if (captured) report(captured, 'sub4unlock fun2', 'high');
    });
  }

  function adapterPaster() {
    try {
      const link = new URLSearchParams(location.search).get('link');
      if (link) report(link, 'paster link param', 'high');
    } catch { /* yok */ }
    if (/paster\.so$/i.test(location.hostname)) {
      const html = document.documentElement ? document.documentElement.innerHTML : '';
      scanText(html.slice(0, CONFIG.maxBody), 'paster source');
    }
  }

  function adapterSocialUnlock() {
    try {
      const u = new URL(location.href);
      if (/^\/redirect\//.test(u.pathname)) return;
      if (u.pathname && u.pathname !== '/') {
        report(u.origin + '/redirect' + u.pathname, 'social-unlock redirect', 'high');
      }
    } catch { /* yok */ }
  }

  function adapterSocialwolvez() {
    onceRun('socialwolvez', () => {
      (async () => {
        const id = location.pathname.split('/').filter(Boolean).pop();
        if (!id) return;
        const u = 'https://us-central1-social-infra-prod.cloudfunctions.net/linksService/link/guid/' + encodeURIComponent(id);
        const res = await fetch(u, { credentials: 'omit' });
        const json = await res.json();
        const link = json && json.link && (json.link.url || json.link);
        if (typeof link === 'string') report(link, 'socialwolvez cf', 'high');
      })().catch(e => log('socialwolvez hata: ' + e));
    });
  }

  function adapterSocial() {
    if (/socialwolvez\.com$/i.test(location.hostname)) adapterSocialwolvez();
    else adapterSocialUnlock();
  }

  function adapterRekonise() {
    onceRun('rekonise', () => {
      (async () => {
        const p = location.pathname;
        for (const base of ['https://api.rekonise.com/social-unlocks', 'https://api.rekonise.com/unlocks']) {
          try {
            const res = await fetch(base + p);
            if (!res.ok) continue;
            const json = await res.json();
            if (json && json.url) { report(json.url, 'rekonise api', 'high'); return; }
          } catch { /* sıradaki */ }
        }
        log('rekonise: hedef alınamadı');
      })().catch(e => log('rekonise hata: ' + e));
    });
  }

  function adapterLockr() {
    onceRun('lockr', () => {
      (async () => {
        const m = location.pathname.match(/(?:lockers?|l)\/([A-Za-z0-9_-]{4,})/) ||
                  location.pathname.match(/\/([A-Za-z0-9_-]{6,})\/?$/);
        const id = m && m[1];
        if (!id) return log('lockr: locker id bulunamadı');
        const cap = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
        for (const base of [location.origin, 'https://lockr.net']) {
          try {
            const view = await fetch(`${base}/api/v1/lockers/${id}/view?lang=en-US&cap_client_id=${cap}`, { credentials: 'include' });
            if (!view.ok) continue;
            const vj = await view.json();
            const token = vj && vj.data && vj.data.token;
            if (!token) continue;
            for (let i = 0; i < 5; i++) {
              const un = await fetch(`${base}/api/v1/lockers/${id}/unlock?token=${encodeURIComponent(token)}`, { credentials: 'include' });
              const uj = await un.json();
              const target = uj && uj.data && uj.data.target;
              if (target) { report(target, 'lockr api', 'high'); return; }
              await new Promise(r => setTimeout(r, 1200));
            }
          } catch { /* sıradaki taban */ }
        }
        log('lockr: hedef alınamadı');
      })().catch(e => log('lockr hata: ' + e));
    });
  }

  const ADAPTERS = {
    lootlabs: adapterLootlabs,
    linkvertise: adapterLinkvertise,
    mboost: adapterMboost,
    boostink: adapterBoostInk,
    adfoc: adapterAdfoc,
    sub2: adapterSub2,
    paster: adapterPaster,
    social: adapterSocial,
    rekonise: adapterRekonise,
    lockr: adapterLockr,
  };

  function runAdapters() {
    const site = currentSite();
    if (!site) return;
    const fn = ADAPTERS[site.id];
    if (!fn) return;
    try { fn(); } catch (e) { log('adaptör hata: ' + e); }
  }

  // ---------------------------------------------------------------------------
  // Derin tarama: storage, cache, IndexedDB, script metinleri, global değişkenler
  // ---------------------------------------------------------------------------
  function scanStorage() {
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const store = window[name];
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i);
          scanText(store.getItem(k), `${name}:${k}`);
        }
      } catch { /* yok */ }
    }
  }

  async function scanCaches() {
    if (typeof caches === 'undefined') return;
    try {
      const names = await caches.keys();
      for (const name of names.slice(0, 10)) {
        const cache = await caches.open(name);
        const reqs = await cache.keys();
        for (const req of reqs.slice(0, 120)) {
          try {
            const res = await cache.match(req);
            if (!res) continue;
            const ct = res.headers.get('content-type') || '';
            if (!/json|text|javascript/i.test(ct)) continue;
            tapBody(await res.text(), 'cache ' + name + ' ' + shortUrl(req.url));
          } catch { /* yok */ }
        }
      }
    } catch { /* yok */ }
  }

  function scanIndexedDb() {
    if (typeof indexedDB === 'undefined' || typeof indexedDB.databases !== 'function') return Promise.resolve();
    return indexedDB.databases().then(dbs => {
      const work = dbs.slice(0, 8).map(info => new Promise(resolve => {
        let req;
        try { req = indexedDB.open(info.name); } catch { return resolve(); }
        const timer = setTimeout(() => resolve(), 3000);
        req.onerror = () => { clearTimeout(timer); resolve(); };
        req.onsuccess = () => {
          const db = req.result;
          const stores = Array.from(db.objectStoreNames).slice(0, 8);
          if (!stores.length) { db.close(); clearTimeout(timer); return resolve(); }
          const tx = db.transaction(stores, 'readonly');
          let pending = stores.length;
          for (const st of stores) {
            try {
              const cursorReq = tx.objectStore(st).openCursor();
              let n = 0;
              cursorReq.onsuccess = () => {
                const cur = cursorReq.result;
                if (!cur || n++ > 200) {
                  if (--pending === 0) { db.close(); clearTimeout(timer); resolve(); }
                  return;
                }
                try { scanText(JSON.stringify(cur.value), `idb ${info.name}.${st}`); } catch { /* yok */ }
                cur.continue();
              };
              cursorReq.onerror = () => { if (--pending === 0) { db.close(); clearTimeout(timer); resolve(); } };
            } catch {
              if (--pending === 0) { db.close(); clearTimeout(timer); resolve(); }
            }
          }
        };
      }));
      return Promise.all(work);
    }).catch(() => {});
  }

  async function scanScripts() {
    try {
      for (const s of document.querySelectorAll('script:not([src])')) {
        scanText(s.textContent, 'inline script');
      }
      // Sadece kendi alan adlarımızdaki script kaynakları (39.js, unlockr widget); Stripe/fonts değil.
      const srcs = [...document.scripts].map(s => s.src).filter(Boolean).filter(src => {
        const h = hostOf(src);
        return h === location.hostname || hostIn(h, OWN_HOSTS);
      }).slice(0, 30);
      let maps = 0;
      for (const src of srcs) {
        try {
          const res = await fetch(src);
          if (!res.ok) continue;
          const code = await res.text();
          tapBody(code, 'script ' + shortUrl(src));

          // source map: orijinal kaynak varsa tara
          if (maps < 5) {
            const m = code.match(/\/\/[#@]\s*sourceMappingURL=([^\s'"]+)/);
            if (m) {
              maps++;
              const mapUrl = new URL(m[1], src).href;
              const mapRes = await fetch(mapUrl);
              if (mapRes.ok) {
                const map = await mapRes.json();
                if (map && Array.isArray(map.sourcesContent)) {
                  map.sourcesContent.forEach((c, i) => {
                    if (c) scanText(c, 'sourcemap ' + (map.sources[i] || i));
                  });
                }
              }
            }
          }
        } catch { /* yok */ }
      }
      for (const s of document.querySelectorAll('script[type="application/json"], script[type="application/ld+json"]')) {
        scanText(s.textContent, 'json script');
      }
    } catch { /* yok */ }
  }

  function scanGlobals() {
    const seen = new WeakSet();
    let budget = 3000;
    const SKIP = /^(window|self|document|location|top|parent|frames|history|navigator|screen|performance|console|crypto|indexedDB|caches|localStorage|sessionStorage|webkitStorageInfo)$/;

    function walk(obj, path, depth) {
      if (budget-- <= 0 || depth > 3) return;
      if (typeof obj === 'string') {
        if (obj.length > 8 && obj.length < 200000) scanText(obj, 'global ' + path);
        return;
      }
      if (typeof obj !== 'object' || obj === null) return;
      try {
        if (obj === window || obj instanceof Node || obj instanceof Promise) return;
      } catch { return; }
      if (seen.has(obj)) return;
      seen.add(obj);
      let keys;
      try { keys = Object.keys(obj); } catch { return; }
      for (const k of keys.slice(0, 150)) {
        try { walk(obj[k], path + '.' + k, depth + 1); } catch { /* yok */ }
      }
    }

    // Sadece kilit/oturum/hedef çağrıştıran global'leri gez; kütüphane objeleri gürültü.
    const WANT = /loot|unlock|target|redirect|destination|final|state|config|data|session|task|reward|link|url|store|router|route/i;
    for (const k of Object.keys(window)) {
      if (SKIP.test(k) || !WANT.test(k)) continue;
      try { walk(window[k], k, 0); } catch { /* yok */ }
    }
  }

  // SSR / framework payload'ları
  function scanFramework() {
    try {
      const nd = document.getElementById('__NEXT_DATA__');
      if (nd) scanText(nd.textContent, 'next data');
    } catch { /* yok */ }
    try {
      if (Array.isArray(window.__next_f)) {
        for (const chunk of window.__next_f) {
          if (chunk && typeof chunk[1] === 'string') scanText(chunk[1], 'next flight');
        }
      }
    } catch { /* yok */ }
    try {
      const n = window.__NUXT__;
      if (n) scanText(JSON.stringify(typeof n === 'function' ? n() : n), 'nuxt');
    } catch { /* yok */ }
  }

  // React fiber: props ve hook state
  function findFiber(el) {
    try {
      for (const k of Object.keys(el)) {
        if (k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')) return el[k];
      }
    } catch { /* yok */ }
    return null;
  }

  function scanFiber() {
    const rootEl = document.querySelector('#root, #app, #__next') || document.body;
    let f = rootEl ? findFiber(rootEl) : null;
    while (f && f.return) f = f.return;
    if (!f) return;

    const seen = new WeakSet();
    const q = [f];
    let n = 0;
    while (q.length && n++ < 4000) {
      const fiber = q.shift();
      if (!fiber || seen.has(fiber)) continue;
      seen.add(fiber);
      try {
        const props = fiber.memoizedProps;
        if (props && typeof props === 'object') {
          for (const [k, v] of Object.entries(props)) {
            if (typeof v === 'string' && v.length > 8 &&
                (/^https?:\/\//i.test(v) || /destination|target|redirect|final|url|link/i.test(k))) {
              scanText(v, 'fiber prop ' + k);
            }
          }
        }
        let s = fiber.memoizedState;
        let i = 0;
        while (s && i++ < 40) {
          if (typeof s.memoizedState === 'string' && s.memoizedState.length > 8) {
            scanText(s.memoizedState, 'fiber hook');
          }
          s = s.next;
        }
      } catch { /* yok */ }
      if (fiber.child) q.push(fiber.child);
      if (fiber.sibling) q.push(fiber.sibling);
    }
  }

  async function deepScan() {
    log('derin tarama başladı');
    scanStorage();
    scanDom();
    scanGlobals();
    scanFramework();
    scanFiber();
    await scanScripts();
    await scanCaches();
    await scanIndexedDb();
    log(`derin tarama bitti: ${SEEN.size} aday`);
  }

  // ---------------------------------------------------------------------------
  // HUD
  // ---------------------------------------------------------------------------
  let hud = null;

  function mountHud() {
    if (!TOP || hud || !document.documentElement) return;

    const site = currentSite();
    const host = document.createElement('div');
    host.id = 'lltk-hud-host';
    host.style.cssText = 'position:fixed;z-index:2147483647;right:12px;bottom:12px;width:340px;max-width:calc(100vw - 24px);';

    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        :host { all: initial; }
        .panel {
          font: 12px/1.5 Inter, ui-sans-serif, system-ui, sans-serif;
          color: #e6ebf5; background: rgba(13, 18, 30, .97);
          border: 1px solid #26314a; border-radius: 12px;
          box-shadow: 0 18px 50px rgba(0,0,0,.6); overflow: hidden;
          backdrop-filter: blur(10px);
        }
        .head {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          padding: 9px 12px; cursor: pointer; user-select: none;
          background: #111827; border-bottom: 1px solid #26314a;
          font-weight: 600; font-size: 12px; letter-spacing: .2px;
        }
        .head .brand { display: flex; align-items: center; gap: 7px; }
        .head .dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; box-shadow: 0 0 8px #34d399; }
        .head .site { color: #8b96ad; font-weight: 500; font-size: 11px; padding: 1px 6px; border: 1px solid #26314a; border-radius: 999px; }
        .head .chev { color: #8b96ad; font-size: 11px; }
        .body { padding: 10px 12px 12px; display: block; }
        .body.collapsed { display: none; }
        .hint { color: #7c869c; font-size: 11px; margin-bottom: 5px; }
        .info { color: #9aa6bd; font-size: 10.5px; margin-bottom: 9px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .label { color: #6f7a92; font-size: 9.5px; text-transform: uppercase; letter-spacing: .9px; margin: 10px 0 5px; }
        .row { display: flex; flex-wrap: wrap; gap: 5px; }
        button.t {
          font: 500 11px/1 Inter, ui-sans-serif, system-ui, sans-serif; color: #c6cede;
          background: #1a2233; border: 1px solid #2b3650;
          border-radius: 999px; padding: 5px 9px; cursor: pointer;
          transition: background .12s ease, border-color .12s ease;
        }
        button.t:hover { background: #212c42; border-color: #3a4a6d; }
        button.t.on { color: #8df0bb; background: rgba(52,211,153,.12); border-color: rgba(52,211,153,.5); }
        button.t:active { transform: scale(.97); }
        .target { margin-top: 2px; }
        .target a { color: #9db8ff; word-break: break-all; text-decoration: none; font-size: 11.5px; }
        .target a:hover { text-decoration: underline; }
        .cands { max-height: 88px; overflow: auto; border-top: 1px solid #1e2739; margin-top: 6px; padding-top: 4px; }
        .cands div { font-size: 10.5px; color: #7c869c; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 1px 0; }
        .cands div b { color: #34d399; font-weight: 600; }
        .cands a { color: #93a7d8; text-decoration: none; }
        .cands a:hover { color: #b9c8ef; }
        .actions { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 8px; }
        .log {
          max-height: 118px; overflow: auto; margin-top: 9px; border-top: 1px solid #1e2739;
          padding-top: 6px; color: #8b96ad; font: 10.5px/1.5 ui-monospace, Consolas, monospace;
          white-space: pre-wrap; word-break: break-all;
        }
        .log div:first-child { color: #c6cede; }
        .empty { color: #5d677c; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: #2b3650; border-radius: 3px; }
      </style>
      <div class="panel">
        <div class="head">
          <span class="brand"><span class="dot"></span> Locker Toolkit <span class="site">${site ? site.id : location.hostname}</span></span>
          <span class="chev" id="chev">▾</span>
        </div>
        <div class="body" id="body">
          <div class="hint" id="hint">${site ? site.hint : 'jenerik mod'}</div>
          <div class="info" id="info">akış verisi bekleniyor</div>

          <div class="label">kontroller</div>
          <div class="row" id="toggles"></div>

          <div class="label">hedef</div>
          <div class="target" id="target"><span class="empty">bekleniyor…</span></div>
          <div class="cands" id="cands"></div>

          <div class="actions">
            <button class="t" id="deep">derin tarama</button>
            <button class="t" id="complete">görevleri tamamla</button>
            <button class="t" id="scan">sayfayı tara</button>
            <button class="t" id="copy">hedefi kopyala</button>
            <button class="t" id="clear">logu temizle</button>
          </div>

          <div class="log" id="log"></div>
        </div>
      </div>`;

    document.documentElement.appendChild(host);

    const $ = sel => root.querySelector(sel);
    const body = $('#body');

    $('.head').addEventListener('click', () => {
      body.classList.toggle('collapsed');
      $('#chev').textContent = body.classList.contains('collapsed') ? '▸' : '▾';
    });

    $('#deep').addEventListener('click', () => { deepScan(); });

    $('#complete').addEventListener('click', () => { autoComplete(); });

    $('#scan').addEventListener('click', () => {
      scanDom();
      scanText(document.documentElement ? document.documentElement.innerHTML.slice(0, CONFIG.maxBody) : '', 'dom html');
      log('sayfa tarandı');
    });

    $('#copy').addEventListener('click', async () => {
      if (!bestTarget) return log('kopyalanacak hedef yok');
      try { await navigator.clipboard.writeText(bestTarget); log('kopyalandı'); }
      catch { log('kopyalama başarısız'); }
    });

    $('#clear').addEventListener('click', () => { LOG.length = 0; renderLog(); });

    hud = { host, root };
    renderToggles();
    renderTarget();
    renderLog();
  }

  function renderToggles() {
    if (!hud) return;
    const box = hud.root.querySelector('#toggles');
    const defs = [
      ['turbo', 'sayaç hızlandır'],
      ['autoClick', 'oto tıkla'],
      ['blockPopups', 'popup engelle'],
      ['hideGate', 'kapıyı kaldır'],
      ['autoRedirect', 'oto yönlendir'],
      ['deepAuto', 'oto derin tarama'],
    ];
    box.textContent = '';
    for (const [key, label] of defs) {
      const b = document.createElement('button');
      b.className = 't' + (STATE[key] ? ' on' : '');
      b.textContent = label;
      b.addEventListener('click', () => {
        STATE[key] = !STATE[key];
        saveState();
        renderToggles();
        log(`${label}: ${STATE[key] ? 'açık' : 'kapalı'}`);
      });
      box.appendChild(b);
    }
  }

  function renderTarget() {
    if (!hud) return;
    const box = hud.root.querySelector('#target');
    box.textContent = '';
    if (!bestTarget) {
      const s = document.createElement('span');
      s.className = 'empty';
      s.textContent = 'bekleniyor…';
      box.appendChild(s);
    } else {
      const a = document.createElement('a');
      a.href = bestTarget;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = bestTarget;
      box.appendChild(a);
    }

    const list = hud.root.querySelector('#cands');
    list.textContent = '';
    for (const [url, meta] of [...SEEN.entries()].slice(-14).reverse()) {
      const d = document.createElement('div');
      const b = document.createElement('b');
      b.textContent = meta.confidence === 'high' ? 'H' : 'L';
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = ' ' + url;
      d.appendChild(b);
      d.appendChild(a);
      list.appendChild(d);
    }
  }

  function renderInfo() {
    if (!hud) return;
    const box = hud.root.querySelector('#info');
    if (!box) return;
    const bits = [];
    if (CAP.session) bits.push('session ' + String(CAP.session).slice(0, 12) + '…');
    if (CAP.tid) bits.push('tid ' + CAP.tid);
    if (CAP.syncerBase) bits.push('syncer ' + CAP.syncerBase.replace(/^https?:\/\//, ''));
    if (CAP.serverBase) bits.push('server ' + CAP.serverBase.replace(/^https?:\/\//, ''));
    if (CAP.tasks.length) bits.push(CAP.tasks.length + ' görev');
    if (CAP.wsUrl) bits.push('ws');
    box.textContent = bits.join(' · ') || 'akış verisi bekleniyor';
  }

  function renderLog() {
    if (!hud) return;
    const box = hud.root.querySelector('#log');
    if (!LOG.length) {
      box.innerHTML = '<div class="empty">henüz kayıt yok</div>';
      return;
    }
    box.textContent = '';
    for (const line of LOG.slice(-40).reverse()) {
      const d = document.createElement('div');
      d.textContent = line;
      box.appendChild(d);
    }
  }

  // ---------------------------------------------------------------------------
  // Görev tamamlama bildirimi (LootLabs /td?ac=auto_complete)
  // ---------------------------------------------------------------------------
  async function autoComplete() {
    if (!CAP.tasks.length) return log('görev listesi yakalanmadı (önce /tc cevabı gerekli)');
    const base = CAP.syncerBase || (CAP.tcUrl ? new URL(CAP.tcUrl).origin : location.origin);
    let ok = 0;
    for (const t of CAP.tasks) {
      if (!t.urid || t.task_id == null) continue;
      const u = `${base}/td?ac=auto_complete&urid=${encodeURIComponent(t.urid)}&cat=${encodeURIComponent(t.task_id)}&tid=${encodeURIComponent(CAP.tid || '')}`;
      try {
        const r = await fetch(u, { credentials: 'include' });
        log(`auto_complete ${t.task_id}: ${r.status}`);
        if (r.ok) ok++;
      } catch (e) {
        log('auto_complete hata: ' + e);
      }
    }

    // Timer'ı bitirme beacon'ı: sayfanın kendi /p çağrısıyla aynı şekil.
    if (CAP.serverBase) {
      for (const t of CAP.tasks) {
        if (!t.urid) continue;
        try {
          const r = await fetch(`${CAP.serverBase}/p?uid=${encodeURIComponent(t.urid)}`);
          log(`/p ${t.urid}: ${r.status}`);
        } catch (e) {
          log('/p hata: ' + e);
        }
      }
    }
    // Durumu yenile: aynı /tc gövdesini tekrar gönder, görev statülerini logla.
    if (CAP.tcUrl && CAP.tcBody) {
      try {
        const r = await fetch(CAP.tcUrl, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          credentials: 'include',
          body: CAP.tcBody,
        });
        const j = await r.json();
        const list = findTaskArray(j) || [];
        log('/tc yenilendi: ' + list.map(t => `${t.task_id ?? t.cat}:${t.status ?? '?'}`).join(' '));
      } catch (e) {
        log('/tc yenileme hatası: ' + e);
      }
    }

    log(`auto_complete bitti: ${ok}/${CAP.tasks.length}`);
  }

  // ---------------------------------------------------------------------------
  // Başlat
  // ---------------------------------------------------------------------------
  installTurbo();
  installPopupGuard();
  installNetworkTap();
  installNavigationTap();

  const boot = () => {
    mountHud();
    killGate();
    clickAdvance();
    scanDom();
    scanText(location.href, 'location');
    runAdapters();

    const obs = new MutationObserver(() => {
      killGate();
      clickAdvance();
      scanDom();
      runAdapters();
    });
    try { obs.observe(document.documentElement, { childList: true, subtree: true }); } catch { /* yok */ }

    setInterval(() => {
      killGate();
      clickAdvance();
      scanDom();
      runAdapters();
    }, 1500);

    if (STATE.deepAuto) setTimeout(() => deepScan(), 4000);

    log('hazır: ' + location.hostname);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
