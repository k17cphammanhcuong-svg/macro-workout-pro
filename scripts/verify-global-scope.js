'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');

function readFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function assertExists(relPath, sourceLabel) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing asset "${relPath}" referenced by ${sourceLabel}`);
  }
}

function verifyStaticAssets() {
  const html = readFile('index.html');
  for (const m of html.matchAll(/(?:src|href)="(\.\/[^"?#]+)"/g)) {
    assertExists(m[1].replace(/^\.\//, ''), 'index.html');
  }

  const sw = readFile('sw.js');
  for (const m of sw.matchAll(/['"](\.\/[^'"]+)['"]/g)) {
    if (m[1] !== './') {
      assertExists(m[1].replace(/^\.\//, ''), 'sw.js');
    }
  }

  const manifest = JSON.parse(readFile('manifest.json'));
  for (const icon of manifest.icons || []) {
    assertExists(String(icon.src || '').replace(/^\.\//, ''), 'manifest.json');
  }
}

function verifySharedGlobalScope() {
  const html = readFile('index.html');
  const scriptSrcs = [...html.matchAll(/<script[^>]*\bsrc="(\.\/js\/[^"]+)"[^>]*><\/script>/gi)]
    .map((m) => m[1].replace(/^\.\//, ''));

  if (scriptSrcs.length === 0) {
    throw new Error('No ./js/*.js script tags found in index.html');
  }

  const makeEl = (id) => ({
    id: id || '',
    value: '',
    checked: false,
    innerHTML: '',
    innerText: '',
    textContent: '',
    style: { setProperty() {} },
    dataset: {},
    children: [],
    options: [],
    className: '',
    classList: {
      _set: new Set(),
      add(...c) { c.forEach((x) => this._set.add(x)); },
      remove(...c) { c.forEach((x) => this._set.delete(x)); },
      toggle(c, f) {
        if (f === undefined) {
          if (this._set.has(c)) this._set.delete(c);
          else this._set.add(c);
        } else if (f) {
          this._set.add(c);
        } else {
          this._set.delete(c);
        }
      },
      contains(c) { return this._set.has(c); }
    },
    addEventListener() {},
    removeEventListener() {},
    setAttribute() {},
    getAttribute() { return null; },
    removeAttribute() {},
    appendChild(c) { return c; },
    removeChild(c) { return c; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    closest() { return null; },
    focus() {},
    blur() {},
    click() {},
    scrollIntoView() {},
    getContext() { return null; }
  });

  const storage = () => {
    const map = new Map();
    return {
      getItem(k) { return map.has(k) ? map.get(k) : null; },
      setItem(k, v) { map.set(k, String(v)); },
      removeItem(k) { map.delete(k); },
      clear() { map.clear(); }
    };
  };

  const elMap = new Map();
  const ctx = {
    console,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    URL,
    URLSearchParams,
    Blob,
    Response,
    Headers,
    AbortController,
    HTMLElement: { prototype: { focus() {}, scrollIntoView() {} } },
    MutationObserver: function() { this.observe = () => {}; this.disconnect = () => {}; },
    ResizeObserver: function() { this.observe = () => {}; this.disconnect = () => {}; },
    IntersectionObserver: function() { this.observe = () => {}; this.disconnect = () => {}; },
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1', getPropertyValue() { return ''; } }),
    fetch: async () => ({ ok: true, status: 200, text: async () => '{}', json: async () => ({}) }),
    localStorage: storage(),
    sessionStorage: storage(),
    navigator: { userAgent: 'verify-global-scope', onLine: true, clipboard: { writeText: async () => {} } },
    location: { href: 'http://127.0.0.1:3000/', protocol: 'http:', hostname: '127.0.0.1', pathname: '/', search: '', hash: '', reload() {} },
    history: { replaceState() {}, pushState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    innerWidth: 1280,
    innerHeight: 800,
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    CustomEvent: function(name, init) { this.type = name; this.detail = init && init.detail; },
    document: {
      documentElement: makeEl('html'),
      head: makeEl('head'),
      body: makeEl('body'),
      readyState: 'complete',
      title: '',
      getElementById(id) {
        if (!elMap.has(id)) elMap.set(id, makeEl(id));
        return elMap.get(id);
      },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      createElement(tag) { return makeEl(tag); },
      addEventListener() {},
      removeEventListener() {}
    },
    Chart: function() { this.destroy = () => {}; this.update = () => {}; }
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;

  vm.createContext(ctx);

  for (const relSrc of scriptSrcs) {
    const code = readFile(relSrc);
    vm.runInContext(code, ctx, { filename: relSrc });
  }

  const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  inlineScripts.forEach((m, idx) => {
    vm.runInContext(m[1], ctx, { filename: `index.html#inline-${idx}` });
  });

  const requiredGlobals = ['window.onload', 'handleLoginSubmit', 'calculateAll', 'safeJsonParse', 'getFoodDbItemSafe', 'syncAppVersionBadges', 'getAppVersionInfo'];
  for (const sym of requiredGlobals) {
    const t = vm.runInContext(`typeof ${sym}`, ctx);
    if (t !== 'function') {
      throw new Error(`Expected global function "${sym}" after loading scripts, got ${t}`);
    }
  }

  return ctx;
}

function verifyVersionConsistency(ctx) {
  const appVersion = vm.runInContext(`typeof APP_VERSION === 'string' ? APP_VERSION : ''`, ctx).replace(/^v/i, '');
  if (!appVersion) {
    throw new Error('APP_VERSION is missing or empty in js/data/static-data.js');
  }

  const pkg = JSON.parse(readFile('package.json'));
  if (pkg.version !== appVersion) {
    throw new Error(`package.json version (${pkg.version}) does not match APP_VERSION (${appVersion})`);
  }

  const sw = readFile('sw.js');
  const swVerMatch = sw.match(/const\s+SW_APP_VERSION\s*=\s*['"]([^'"]+)['"]/);
  if (!swVerMatch || swVerMatch[1] !== appVersion) {
    throw new Error(`sw.js SW_APP_VERSION (${swVerMatch ? swVerMatch[1] : 'missing'}) does not match APP_VERSION (${appVersion})`);
  }
  if (!sw.includes('self.skipWaiting()') || !sw.includes('self.clients.claim()')) {
    throw new Error('sw.js must call self.skipWaiting() and self.clients.claim() to activate updates and purge stale caches');
  }

  const html = readFile('index.html');
  const expectedTitle = `<title>Macro &amp; Workout Pro v${appVersion} - Offline-First PWA</title>`;
  if (!html.includes(expectedTitle)) {
    throw new Error(`index.html <title> does not match expected version v${appVersion}`);
  }

  // Test dynamic DOM binding via syncAppVersionBadges()
  const mockBadges = ['cloud', 'pro', 'safety', 'label', 'plain'].map((mode) => ({
    mode,
    innerText: '',
    getAttribute(attr) { return attr === 'data-app-version' ? mode : null; }
  }));
  const origQueryAll = ctx.document.querySelectorAll;
  ctx.document.querySelectorAll = (sel) => (sel === '[data-app-version]' ? mockBadges : origQueryAll(sel));
  vm.runInContext('syncAppVersionBadges()', ctx);
  ctx.document.querySelectorAll = origQueryAll;

  if (ctx.document.title !== `Macro & Workout Pro v${appVersion} - Offline-First PWA`) {
    throw new Error(`syncAppVersionBadges() produced unexpected document.title: ${ctx.document.title}`);
  }
  const byMode = Object.fromEntries(mockBadges.map((b) => [b.mode, b.innerText]));
  const expectedMap = {
    cloud: `PRO v${appVersion} CLOUD`,
    pro: `PRO v${appVersion}`,
    safety: `Chuẩn cá nhân hóa v${appVersion}`,
    label: `Phiên bản v${appVersion}`,
    plain: appVersion
  };
  for (const [mode, expectedText] of Object.entries(expectedMap)) {
    if (byMode[mode] !== expectedText) {
      throw new Error(`syncAppVersionBadges() mode "${mode}" produced "${byMode[mode]}", expected "${expectedText}"`);
    }
  }
}

verifyStaticAssets();
const vmCtx = verifySharedGlobalScope();
verifyVersionConsistency(vmCtx);
console.log('Global-scope, static asset & version consistency verification passed.');
