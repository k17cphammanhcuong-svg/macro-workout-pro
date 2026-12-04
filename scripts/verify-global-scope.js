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

  const requiredGlobals = ['window.onload', 'handleLoginSubmit', 'calculateAll', 'safeJsonParse', 'getFoodDbItemSafe'];
  for (const sym of requiredGlobals) {
    const t = vm.runInContext(`typeof ${sym}`, ctx);
    if (t !== 'function') {
      throw new Error(`Expected global function "${sym}" after loading scripts, got ${t}`);
    }
  }
}

verifyStaticAssets();
verifySharedGlobalScope();
console.log('Global-scope & static asset verification passed.');
