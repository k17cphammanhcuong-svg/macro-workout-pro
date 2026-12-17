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
  const buildCfg = require('./build-assets');

  if (!html.includes('./assets/css/app.css')) {
    throw new Error('index.html must load source stylesheet ./assets/css/app.css');
  }
  if (html.includes('./assets/dist/')) {
    throw new Error('index.html must NOT reference ./assets/dist/* (runs directly from source files)');
  }
  const scriptSrcs = [...html.matchAll(/<script[^>]*\bsrc="([^"]+)"[^>]*>/gi)].map((m) => m[1]);
  const expectedCoreScripts = buildCfg.JS_MODULE_FILES.map((rel) => `./${rel}`);
  const actualCoreScripts = scriptSrcs.filter((s) => s.startsWith('./js/'));
  if (JSON.stringify(actualCoreScripts) !== JSON.stringify(expectedCoreScripts)) {
    throw new Error(`index.html <script> order mismatch.\nExpected: ${JSON.stringify(expectedCoreScripts)}\nActual:   ${JSON.stringify(actualCoreScripts)}`);
  }
  if (/<script[^>]*\bsrc="\.\/js\/modules\/pt-analytics\.js"/i.test(html)) {
    throw new Error('index.html must NOT synchronously load ./js/modules/pt-analytics.js (must be lazy-loaded via ensurePtAdminBundleLoaded)');
  }
  if (/<script[^>]*\bsrc="\.\/js\/data\/workout-programs\.js"/i.test(html)) {
    throw new Error('index.html must NOT synchronously load ./js/data/workout-programs.js (must be lazy-loaded via ensureWorkoutProgramsLoaded)');
  }
  if (/<script[^>]*\bsrc="\.\/assets\/vendor\/chart\.umd\.min\.js"/i.test(html)) {
    throw new Error('index.html must NOT synchronously load ./assets/vendor/chart.umd.min.js (must be lazy-loaded via ensureChartJsLoaded)');
  }
  if (/<script[^>]*\bsrc="\.\/assets\/vendor\/html2canvas\.min\.js"/i.test(html)) {
    throw new Error('index.html must NOT synchronously load ./assets/vendor/html2canvas.min.js (must be lazy-loaded)');
  }

  for (const srcRel of buildCfg.ALL_SOURCE_MODULE_FILES) {
    assertExists(srcRel, 'scripts/build-assets.js');
  }

  const bundleFilesToExecute = [...buildCfg.ALL_SOURCE_MODULE_FILES];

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
    appendChild(c) { this.children.push(c); return c; },
    removeChild(c) { const idx = this.children.indexOf(c); if (idx >= 0) this.children.splice(idx, 1); return c; },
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

  for (const relSrc of bundleFilesToExecute) {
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

async function verifyAccountPasswordSafety(ctx) {
  // 1A. Default safe mode (Firebase RTDB without Web API Key & no explicit legacy opt-in):
  // sanitizeUserAccountsForCloud MUST block pushing plaintext passwords to Firebase RTDB
  const sanitizedBlocked = vm.runInContext(`(() => {
    cloudEndpointUrl = 'https://example-rtdb.firebasedatabase.app/';
    firebaseWebApiKey = '';
    setLegacyPlaintextCloudSyncConfirmed(false);
    return sanitizeUserAccountsForCloud([
      { username: 'pt_nam', password: 'ptSecret99', role: 'pt' },
      { username: 'hv_an', password: 'hvSecret88', role: 'member' }
    ]);
  })()`, ctx);
  if (sanitizedBlocked[0]?.password !== undefined || sanitizedBlocked[1]?.password !== undefined || !sanitizedBlocked[0]?.plaintextCloudBlocked) {
    throw new Error('sanitizeUserAccountsForCloud() leaked plaintext password to Firebase RTDB without explicit confirmation');
  }

  // 1B. Explicit legacy opt-in mode: preserves passwords when Admin explicitly confirmed legacy compatibility
  const sanitizedLegacyConfirmed = vm.runInContext(`(() => {
    setLegacyPlaintextCloudSyncConfirmed(true);
    return sanitizeUserAccountsForCloud([
      { username: 'pt_nam', password: 'ptSecret99', role: 'pt' },
      { username: 'hv_an', password: 'hvSecret88', role: 'member' }
    ]);
  })()`, ctx);
  if (sanitizedLegacyConfirmed[0]?.password !== 'ptSecret99' || sanitizedLegacyConfirmed[1]?.password !== 'hvSecret88') {
    throw new Error('sanitizeUserAccountsForCloud() failed to keep passwords when legacy compatibility was explicitly confirmed');
  }

  // 2. mergeAccountRecordPreservingPassword keeps old password when incoming omits it
  const mergedKeep = vm.runInContext(`mergeAccountRecordPreservingPassword(
    { username: 'hv_an', password: 'hvSecret88', displayName: 'An', role: 'member' },
    { username: 'hv_an', displayName: 'An Updated', assignedProfile: 'An Pro', role: 'member' },
    { preferIncoming: true }
  )`, ctx);
  if (mergedKeep.password !== 'hvSecret88' || mergedKeep.assignedProfile !== 'An Pro') {
    throw new Error('mergeAccountRecordPreservingPassword() failed to preserve password during profile/account update');
  }

  // 3. saveUserAccountsSafe preserves existing localStorage password if incoming object lacks password
  vm.runInContext(`
    localStorage.setItem('macro_accounts_v11', JSON.stringify([
      { username: 'pt_nam', password: 'ptSecret99', role: 'pt' }
    ]));
    saveUserAccountsSafe([{ username: 'pt_nam', displayName: 'PT Nam Pro', role: 'pt' }]);
  `, ctx);
  const storedAfterSave = JSON.parse(ctx.localStorage.getItem('macro_accounts_v11'));
  if (!storedAfterSave[0] || storedAfterSave[0].password !== 'ptSecret99') {
    throw new Error('saveUserAccountsSafe() lost existing password from localStorage');
  }

  // 4. ensureDefaultAccountsIntegrity must NOT seed sample hocvien01 before initial Cloud fetch completes
  vm.runInContext(`
    cloudEndpointUrl = 'https://example-rtdb.firebasedatabase.app/';
    resetInitialCloudFetchState();
    localStorage.removeItem('macro_accounts_v11');
    userAccounts = [];
    ensureDefaultAccountsIntegrity();
  `, ctx);
  const hasSampleBeforeFetch = vm.runInContext(`userAccounts.some(a => a.username === 'hocvien01')`, ctx);
  if (hasSampleBeforeFetch) {
    throw new Error('ensureDefaultAccountsIntegrity() seeded sample account hocvien01 before initial Cloud fetch');
  }

  // 5. pushAllDataToCloud MUST block writing to Firebase if initial fetch fails
  let writeAttempted = false;
  const origFetch = ctx.fetch;
  ctx.fetch = async (_url, opts) => {
    if (opts && opts.method && opts.method !== 'GET') {
      writeAttempted = true;
    }
    throw new Error('Simulated offline network error');
  };
  const pushedWhenOffline = await vm.runInContext(`pushAllDataToCloud(false, { onlyAccounts: true })`, ctx);
  if (pushedWhenOffline !== false || writeAttempted) {
    throw new Error('pushAllDataToCloud() attempted to write to Firebase before initial Cloud fetch succeeded');
  }

  // 6A. In default safe mode (legacy opt-in OFF), pushAllDataToCloud strips plaintext password in Cloud PATCH
  // while STILL preserving local password in localStorage for Local/Offline login
  let capturedMethod = '';
  let capturedBody = null;
  let mockRemoteAccounts = [
    { username: 'cuong8000', role: 'admin', plaintextCloudBlocked: true },
    { username: 'pt_nam', displayName: 'PT Nam Cloud', role: 'pt', plaintextCloudBlocked: true }
  ];
  ctx.fetch = async (_url, opts) => {
    const method = (opts && opts.method) || 'GET';
    if (method === 'GET') {
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          userAccounts: mockRemoteAccounts
        })
      };
    }
    capturedMethod = method;
    capturedBody = JSON.parse(opts.body);
    return { ok: true, status: 200, text: async () => '{}' };
  };
  vm.runInContext(`
    setLegacyPlaintextCloudSyncConfirmed(false);
    resetInitialCloudFetchState();
    currentUser = { username: 'cuong8000', role: 'admin', actualRole: 'admin' };
    saveUserAccountsSafe([{ username: 'pt_nam', password: 'ptLocalPassword123', displayName: 'PT Nam Edited', role: 'pt' }]);
  `, ctx);
  const pushedSafeOk = await vm.runInContext(`pushAllDataToCloud(false, { onlyAccounts: true })`, ctx);
  const pushedPtSafe = (capturedBody?.userAccounts || []).find((a) => a.username === 'pt_nam');
  const localPtAfterSafePush = JSON.parse(ctx.localStorage.getItem('macro_accounts_v11') || '[]').find((a) => a.username === 'pt_nam');
  if (!pushedSafeOk || capturedMethod !== 'PATCH' || pushedPtSafe?.password !== undefined) {
    ctx.fetch = origFetch;
    throw new Error('pushAllDataToCloud() must NOT silently push plaintext passwords when Firebase Auth is inactive and legacy opt-in is OFF');
  }
  if (!localPtAfterSafePush || localPtAfterSafePush.password !== 'ptLocalPassword123') {
    ctx.fetch = origFetch;
    throw new Error(`pushAllDataToCloud() erased local password while blocking plaintext cloud push: ${JSON.stringify(localPtAfterSafePush)}`);
  }

  // 6B. When legacy opt-in is explicitly confirmed, pushAllDataToCloud merges remote passwords & uses PATCH (never PUT)
  capturedMethod = '';
  capturedBody = null;
  mockRemoteAccounts = [
    { username: 'cuong8000', password: 'adminRealPwd', role: 'admin' },
    { username: 'pt_nam', password: 'ptCloudPwd77', role: 'pt' }
  ];
  vm.runInContext(`
    setLegacyPlaintextCloudSyncConfirmed(true);
    resetInitialCloudFetchState();
    localStorage.removeItem('macro_accounts_v11');
    userAccounts = [{ username: 'pt_nam', displayName: 'PT Nam Edited', role: 'pt' }];
  `, ctx);
  const pushedOk = await vm.runInContext(`pushAllDataToCloud(false, { onlyAccounts: true })`, ctx);
  ctx.fetch = origFetch;
  vm.runInContext(`setLegacyPlaintextCloudSyncConfirmed(false);`, ctx);

  if (!pushedOk || capturedMethod !== 'PATCH') {
    throw new Error(`Expected PATCH after initial fetch, got pushedOk=${pushedOk}, method=${capturedMethod}`);
  }
  const pushedPt = (capturedBody?.userAccounts || []).find((a) => a.username === 'pt_nam');
  if (!pushedPt || pushedPt.password !== 'ptCloudPwd77') {
    throw new Error('pushAllDataToCloud() failed to preserve remote password during explicit legacy PATCH merge');
  }
  if (!capturedBody?.userAccountsById || capturedBody.userAccountsById.pt_nam?.password !== 'ptCloudPwd77') {
    throw new Error('pushAllDataToCloud() did not include map-keyed userAccountsById for concurrency-safe account sync');
  }
}

async function verifyGroup1LogicAndSyncFixes(ctx) {
  // 1. Default-deny RBAC when logged out
  const loggedOutAccess = vm.runInContext(`
    currentUser = null;
    canCurrentUserAccessProfile({ ownerPt: 'cuong8000' }, 'HV Test');
  `, ctx);
  if (loggedOutAccess !== false) {
    throw new Error('canCurrentUserAccessProfile() must deny access when currentUser is null');
  }

  // 2. High-rep Epley 1RM guard (continuous at 12 reps, damped above 12)
  const rm12 = vm.runInContext(`calculateEpley1RM(100, 12)`, ctx);
  const rm30 = vm.runInContext(`calculateEpley1RM(100, 30)`, ctx);
  if (rm12 !== 140 || rm30 >= 170) {
    throw new Error(`calculateEpley1RM() unexpected high-rep output: rm12=${rm12}, rm30=${rm30}`);
  }

  // 3. computeRealClientMetrics reads canonical workoutPlan (not only legacy weeklyWorkoutPlan) & skips warmup sets
  const tonnageFromCanonical = vm.runInContext(`
    computeRealClientMetrics('HV A', {
      workoutPlan: {
        mon: {
          title: 'Push',
          items: [{
            name: 'Bench',
            setLogs: [
              { weight: 40, reps: 10, done: true, setType: 'W' },
              { weight: 60, reps: 10, done: true, setType: 'S' },
              { weight: 60, reps: 10, done: false, setType: 'S' }
            ]
          }]
        }
      },
      ptPackage: { totalSessions: 12, usedSessions: 2 }
    }).weeklyTonnage;
  `, ctx);
  if (tonnageFromCanonical !== 600) {
    throw new Error(`computeRealClientMetrics() expected weeklyTonnage=600 from workoutPlan completed working sets, got ${tonnageFromCanonical}`);
  }

  // 4. Role-scoped storage pruning removes Admin/other PT credentials from Member localStorage
  const memberPrunedCount = vm.runInContext(`
    currentUser = { username: 'hv_an', role: 'member', actualRole: 'member', assignedProfile: 'HV An' };
    userAccounts = [
      { username: 'cuong8000', password: 'adminPassword', role: 'admin' },
      { username: 'pt_nam', password: 'ptPassword', role: 'pt' },
      { username: 'hv_an', password: 'memberPassword', role: 'member', assignedProfile: 'HV An' }
    ];
    localStorage.setItem('macro_accounts_v11', JSON.stringify(userAccounts));
    saveProfilesSafe({
      'HV An': { clientName: 'HV An', ownerPt: 'pt_nam' },
      'HV Khac': { clientName: 'HV Khac', ownerPt: 'cuong8000' }
    });
    pruneClientStorageByCurrentUserRole();
    const accs = JSON.parse(localStorage.getItem('macro_accounts_v11') || '[]');
    const profs = Object.keys(getProfiles());
    JSON.stringify({ accUsers: accs.map(a => a.username), profs });
  `, ctx);
  const parsedPrune = JSON.parse(memberPrunedCount);
  if (parsedPrune.accUsers.length !== 1 || parsedPrune.accUsers[0] !== 'hv_an' || parsedPrune.profs.length !== 1 || parsedPrune.profs[0] !== 'HV An') {
    throw new Error(`pruneClientStorageByCurrentUserRole() failed to isolate member storage: ${memberPrunedCount}`);
  }

  // 5. restoreSavedLoginSession refuses forged localStorage actualRole='admin' when not in verified userAccounts
  const forgedRole = await vm.runInContext(`(async () => {
    currentUser = null;
    firebaseWebApiKey = 'dummy-key';
    sessionStorage.setItem('macro_fb_id_token', 'fake-token');
    userAccounts = [{ username: 'cuong8000', password: 'x', role: 'admin' }];
    localStorage.setItem('macro_current_user_v11', JSON.stringify({ username: 'hacker01', actualRole: 'admin', role: 'admin' }));
    await restoreSavedLoginSession();
    return currentUser ? currentUser.actualRole : null;
  })()`, ctx);
  if (forgedRole !== 'member') {
    throw new Error(`restoreSavedLoginSession() trusted forged localStorage role: ${forgedRole}`);
  }

  // 6. PT activity feed does not leak other PT's client audit logs
  const leakedFeedCount = vm.runInContext(`
    currentUser = { username: 'pt_nam', role: 'pt', actualRole: 'pt' };
    saveProfilesSafe({ 'HV Nam': { clientName: 'HV Nam', ownerPt: 'pt_nam' } });
    localStorage.setItem('macro_student_audit_logs_v11', JSON.stringify([
      { profile: 'HV Nam', actor: 'hv_nam', action: 'Cập nhật', detail: 'OK' },
      { profile: 'HV BiMat', actor: 'hv_bimat', action: 'Cập nhật', detail: 'LEAK' }
    ]));
    getRealActivityFeedEvents().filter(e => String(e.student).includes('BiMat')).length;
  `, ctx);
  if (leakedFeedCount !== 0) {
    throw new Error('getRealActivityFeedEvents() leaked audit logs belonging to another PT');
  }
}

async function verifyGroup2MobileUxFixes(ctx) {
  // 1. quickCheckinClientSession increments usedSessions, logs attendance, and respects RBAC
  const checkinRes = vm.runInContext(`
    currentUser = { username: 'pt_nam', role: 'pt', actualRole: 'pt' };
    saveProfilesSafe({
      'HV An': {
        clientName: 'HV An',
        ownerPt: 'pt_nam',
        ptPackage: { totalSessions: 12, usedSessions: 3, pricePerSession: 400000, attendanceLog: [] }
      },
      'HV Khac': {
        clientName: 'HV Khac',
        ownerPt: 'cuong8000',
        ptPackage: { totalSessions: 12, usedSessions: 1, attendanceLog: [] }
      }
    });
    renderPtRosterTableUI();
    const mobileCardsHtml = document.getElementById('ptRosterMobileCards').innerHTML;
    quickCheckinClientSession('HV An');
    quickCheckinClientSession('HV Khac');
    const updated = getProfiles()['HV An'];
    const other = getProfiles()['HV Khac'];
    JSON.stringify({
      hasMobileCards: mobileCardsHtml.includes('quickCheckinClientSession') && mobileCardsHtml.includes('HV An'),
      usedSessions: updated.ptPackage.usedSessions,
      attendanceCount: (updated.ptPackage.attendanceLog || []).length,
      otherUsedSessions: other.ptPackage.usedSessions
    });
  `, ctx);
  const parsed = JSON.parse(checkinRes);
  if (!parsed.hasMobileCards) {
    throw new Error('renderPtRosterTableUI() did not populate #ptRosterMobileCards with 1-tap quick-checkin cards');
  }
  if (parsed.usedSessions !== 4 || parsed.attendanceCount !== 1 || parsed.otherUsedSessions !== 1) {
    throw new Error(`quickCheckinClientSession() unexpected state: ${checkinRes}`);
  }
}

async function verifyGroup3PwaAndIdbFixes(ctx) {
  // 1. sw.js has network timeout fallback and reload precache
  const sw = readFile('sw.js');
  if (!sw.includes('NETWORK_TIMEOUT_MS') || !sw.includes("cache: 'reload'") || !sw.includes('fetchWithTimeout')) {
    throw new Error('sw.js is missing reload precache or network timeout fallback');
  }

  // 2. manifest.json has id and clean icon purposes (no combined "any maskable")
  const manifest = JSON.parse(readFile('manifest.json'));
  if (!manifest.id) {
    throw new Error('manifest.json must declare an explicit "id" field');
  }
  for (const icon of manifest.icons || []) {
    if (String(icon.purpose || '').includes('any maskable')) {
      throw new Error('manifest.json should not combine "any maskable" on unpadded icons');
    }
  }

  // 3. IndexedDB photo storage stats, empty-delete, and orphan cleanup work cleanly
  const mockStore = new Map();
  ctx.idbSetItem = async (k, v) => { mockStore.set(k, v); return true; };
  ctx.idbGetItem = async (k) => mockStore.get(k);
  ctx.idbDeleteItem = async (k) => mockStore.delete(k);
  ctx.idbGetAllKeys = async () => Array.from(mockStore.keys());

  const gcRes = await vm.runInContext(`(async () => {
    await saveClientPhotosToIdb('HV ConTonTai', { before: 'data:image/jpeg;base64,AAAA', after: null });
    await saveClientPhotosToIdb('HV DaXoa', { before: 'data:image/jpeg;base64,BBBBBBBB', after: 'data:image/jpeg;base64,CCCCCCCC' });
    await saveClientPhotosToIdb('HV Rong', { before: null, after: null });
    const beforeStats = await getIndexedDbPhotoStats();
    const cleaned = await cleanupOrphanClientPhotosInIdb(['HV ConTonTai']);
    const afterStats = await getIndexedDbPhotoStats();
    return JSON.stringify({ beforeStats, cleaned, afterStats });
  })()`, ctx);

  const parsedGc = JSON.parse(gcRes);
  if (parsedGc.beforeStats.totalPhotos !== 3 || parsedGc.cleaned.removedKeys !== 1 || parsedGc.afterStats.totalPhotos !== 1) {
    throw new Error(`IndexedDB photo stats/orphan GC unexpected result: ${gcRes}`);
  }
}

async function verifyGroup4CoachingUpgrades(ctx) {
  // 1. PT Attention Queue & 1-tap Weekly Summary
  const ptRes = vm.runInContext(`
    currentUser = { username: 'pt_nam', role: 'pt', actualRole: 'pt' };
    saveProfilesSafe({
      'HV SapHet': {
        clientName: 'HV SapHet',
        ownerPt: 'pt_nam',
        weight: 68.5,
        targetWeight: 65,
        weightLogs: [{ date: '2026-12-01', weight: 69.2 }, { date: '2026-12-06', weight: 68.5 }],
        ptPackage: { totalSessions: 12, usedSessions: 10, paymentStatus: 'paid', attendanceLog: ['2026-11-20'] }
      }
    });
    renderPtAttentionQueueUI();
    const queueHtml = document.getElementById('ptAttentionQueueList').innerHTML;
    const weeklyText = buildPtWeeklySummaryText('HV SapHet');
    JSON.stringify({ queueHtml, weeklyText });
  `, ctx);
  const parsedPt = JSON.parse(ptRes);
  if (!parsedPt.queueHtml.includes('HV SapHet') || !parsedPt.queueHtml.includes('copyPtNudgeMessageToZalo')) {
    throw new Error('renderPtAttentionQueueUI() did not surface urgent low-session/inactive client with Zalo nudge');
  }
  if (!parsedPt.weeklyText.includes('TÓM TẮT TIẾN ĐỘ TUẦN') || !parsedPt.weeklyText.includes('69.2kg ➔ 68.5kg')) {
    throw new Error(`buildPtWeeklySummaryText() missing expected 7-day progress content: ${parsedPt.weeklyText}`);
  }

  // 2. Water intake persistence fix (waterCupsConsumed round-trip)
  const waterVal = vm.runInContext(`
    waterCupsConsumed = 7;
    const state = collectCurrentScreenState();
    state.waterCupsConsumed;
  `, ctx);
  if (waterVal !== 7) {
    throw new Error(`collectCurrentScreenState() failed to persist waterCupsConsumed (got ${waterVal})`);
  }

  // 3. Focus Mode Progressive Overload Readiness evaluator
  const overloadRes = vm.runInContext(`
    const compoundReady = evaluateExerciseOverloadReadiness(
      { name: 'Barbell Bench Press', reps: '8-10' },
      [
        { setType: 'W', weight: 40, reps: 10, done: true },
        { setType: 'S', weight: 60, reps: 9, done: true },
        { setType: 'S', weight: 60, reps: 8, done: true }
      ]
    );
    const isoReady = evaluateExerciseOverloadReadiness(
      { name: 'Lateral Raise', reps: '12-15' },
      [
        { setType: 'S', weight: 8, reps: 14, done: true },
        { setType: 'S', weight: 8, reps: 12, done: true }
      ]
    );
    const notReady = evaluateExerciseOverloadReadiness(
      { name: 'Squat', reps: '8-10' },
      [
        { setType: 'S', weight: 100, reps: 8, done: true },
        { setType: 'S', weight: 100, reps: 6, done: true }
      ]
    );
    JSON.stringify({ compoundReady, isoReady, notReady });
  `, ctx);
  const parsedOv = JSON.parse(overloadRes);
  if (!parsedOv.compoundReady.ready || parsedOv.compoundReady.recommendedNextWeight !== 62.5) {
    throw new Error(`evaluateExerciseOverloadReadiness() compound check failed: ${overloadRes}`);
  }
  if (!parsedOv.isoReady.ready || parsedOv.isoReady.recommendedNextWeight !== 9) {
    throw new Error(`evaluateExerciseOverloadReadiness() isolation check failed: ${overloadRes}`);
  }
  if (parsedOv.notReady.ready) {
    throw new Error(`evaluateExerciseOverloadReadiness() falsely marked under-rep exercise as ready: ${overloadRes}`);
  }
}

async function verifyUxPolishRefinements(ctx) {
  const res = vm.runInContext(`
    // 1. Login password toggle
    const pwdEl = document.getElementById('loginPassword');
    pwdEl.type = 'password';
    toggleLoginPasswordVisibility();
    const afterShowType = pwdEl.type;
    toggleLoginPasswordVisibility();
    const afterHideType = pwdEl.type;

    // 2. Active student context bar empty state + selected state
    currentUser = { username: 'cuong8000', role: 'admin', actualRole: 'admin' };
    window.currentActiveMainTab = 'nutrition';
    clearActiveProfileSelection({ clearStorage: false });
    const emptyBarHtml = document.getElementById('activeStudentContextBar').innerHTML;

    // 3. Quick student picker renders & filters scoped profiles
    saveProfilesSafe({
      'Anh Minh': { clientName: 'Anh Minh', ownerPt: 'cuong8000', weight: 75, ptPackage: { totalSessions: 12, usedSessions: 2 } },
      'Chi Lan': { clientName: 'Chi Lan', ownerPt: 'cuong8000', weight: 55, ptPackage: { totalSessions: 12, usedSessions: 10 } }
    });
    document.getElementById('quickStudentSearchInput').value = 'Lan';
    renderQuickStudentPickerList();
    const pickerHtml = document.getElementById('quickStudentPickerList').innerHTML;

    // 4. Unsaved changes floating bar shows with client name & stacks without overlap
    document.getElementById('profileList').value = 'Chi Lan';
    document.getElementById('clientName').value = 'Chi Lan';
    setUnsavedChangesFlag(true);
    const unsavedHidden = document.getElementById('unsavedChangesFloatingBar').classList.contains('hidden');
    const saveLabel = document.getElementById('btnSaveProfileLabel').innerText;

    // 5. Floating dock stacks multiple visible mobile widgets at distinct bottom offsets
    window.innerWidth = 390;
    document.getElementById('offlineModeIndicator').classList.remove('hidden');
    document.getElementById('gymRestTimerWidget').classList.remove('hidden');
    updateFloatingDockManager();
    const offBottom = document.getElementById('offlineModeIndicator').style.bottom;
    const unsavedBottom = document.getElementById('unsavedChangesFloatingBar').style.bottom;
    const restBottom = document.getElementById('gymRestTimerWidget').style.bottom;

    JSON.stringify({
      afterShowType, afterHideType,
      hasEmptyPrompt: emptyBarHtml.includes('Chưa chọn học viên'),
      pickerFiltered: pickerHtml.includes('Chi Lan') && !pickerHtml.includes('Anh Minh'),
      unsavedHidden, saveLabel,
      distinctBottoms: new Set([offBottom, unsavedBottom, restBottom]).size === 3
    });
  `, ctx);

  const parsed = JSON.parse(res);
  if (parsed.afterShowType !== 'text' || parsed.afterHideType !== 'password') {
    throw new Error(`toggleLoginPasswordVisibility() failed: ${res}`);
  }
  if (!parsed.hasEmptyPrompt || !parsed.pickerFiltered) {
    throw new Error(`Context bar or quick student picker failed: ${res}`);
  }
  if (parsed.unsavedHidden || parsed.saveLabel !== 'Lưu*' || !parsed.distinctBottoms) {
    throw new Error(`Unsaved bar or floating dock anti-overlap failed: ${res}`);
  }
}

async function verifyWorkoutScheduleAnd1RMAutoFill(ctx) {
  const wpCode = readFile('js/data/workout-programs.js');
  vm.runInContext(wpCode + '\nif (window.EXCEL_WORKOUT_PROGRAMS) Object.assign(EXCEL_WORKOUT_PROGRAMS, window.EXCEL_WORKOUT_PROGRAMS);', ctx, { filename: 'js/data/workout-programs.js' });
  const res = vm.runInContext(`
    currentUser = { username: 'cuong8000', role: 'admin', actualRole: 'admin' };
    selectedInjuries = [];
    document.getElementById('profileList').value = '';
    document.getElementById('clientName').value = '';

    // 1. Switch from Rolling Split (cbum_8day) -> Calendar quick template (ppl) must reset split mode & day cleanly
    document.getElementById('rmBench').value = '100';
    document.getElementById('rmSquat').value = '140';
    document.getElementById('rmDeadlift').value = '180';
    applyWorkoutTemplate('cbum_8day');
    const rollingModeAfterCbum = workoutSplitMode;
    applyWorkoutTemplate('ppl');
    const calendarModeAfterPpl = workoutSplitMode;
    const selectedDayAfterPpl = currentSelectedDay;

    // 2. Verify initial 1RM auto-fill accuracy (Barbell, DB, Bodyweight exclusion)
    const benchEx = weeklyWorkoutPlan.mon.items.find(i => i.id === 'bench_press');
    const benchInitialSetW = benchEx?.setLogs?.[0]?.weight;
    const dbRowRes = calculateExerciseWeightFrom1RM({ id: 'single_arm_db_row', name: 'Single-Arm Dumbbell Row' }, { bench: 100, squat: 140, deadlift: 180 });
    const hangingLegRes = calculateExerciseWeightFrom1RM({ id: 'hanging_leg_raise', name: 'Hanging Leg Raise' }, { bench: 100, squat: 140, deadlift: 180 });
    const cardioRes = calculateExerciseWeightFrom1RM({ id: 'cardio_treadmill', name: 'Cardio Treadmill' }, { bench: 100, squat: 140, deadlift: 180 });

    // 3. Mark Set 1 as done, then change Bench 1RM from 100 -> 80 via on1RMInputChange(true)
    // Done Set 1 MUST stay 80kg, while uncompleted Set 2..4 MUST update to 65kg (80 * 0.8 = 64 -> 65kg)
    benchEx.setLogs[0].done = true;
    document.getElementById('rmBench').value = '80';
    on1RMInputChange(true);
    const benchDoneSet1AfterChange = benchEx.setLogs[0].weight;
    const benchUndoneSet2AfterChange = benchEx.setLogs[1].weight;
    const benchNoteAfterChange = benchEx.note;

    // 4. Mid-typing empty 1RM input must NOT revert weights to default 110kg
    document.getElementById('rmBench').value = '';
    on1RMInputChange(true);
    const benchUndoneSet2AfterEmpty = benchEx.setLogs[1].weight;

    // 5. Restore Bench 1RM = 100, add exercise from library & swap busy machine -> auto-fills 1RM weight
    document.getElementById('rmBench').value = '100';
    addExerciseFromLibrary('overhead_press');
    const addedOhp = weeklyWorkoutPlan.mon.items[weeklyWorkoutPlan.mon.items.length - 1];
    const addedOhpWeight = addedOhp?.setLogs?.[0]?.weight;

    applyBusyMachineSwap('incline_db_press', weeklyWorkoutPlan.mon.items.length - 1, false);
    const swappedItem = weeklyWorkoutPlan.mon.items[weeklyWorkoutPlan.mon.items.length - 1];
    const swappedWeight = swappedItem?.setLogs?.[0]?.weight;

    // 6. selectWorkoutDay helper exists and switches day cleanly (used by Focus Mode on rest days)
    selectWorkoutDay('wed');
    const dayAfterSelectHelper = currentSelectedDay;

    // 7. Bodyweight placeholder returns empty string instead of hardcoded 52.5
    const bwPlaceholder = getAutoProgressionPlaceholderWeight({ id: 'plank_ab_wheel', name: 'Plank', note: 'Core' });

    JSON.stringify({
      rollingModeAfterCbum,
      calendarModeAfterPpl,
      selectedDayAfterPpl,
      benchInitialSetW,
      dbRowRef: dbRowRes?.ref,
      dbRowWeight: dbRowRes?.weightKg,
      hangingLegIsNull: hangingLegRes === null,
      cardioIsNull: cardioRes === null,
      benchDoneSet1AfterChange,
      benchUndoneSet2AfterChange,
      benchNoteNoDuplicateRpe: !/RPE 8.*RPE 8/i.test(benchNoteAfterChange || ''),
      benchNoteHas65: String(benchNoteAfterChange || '').includes('~65kg'),
      benchUndoneSet2AfterEmpty,
      addedOhpWeight,
      swappedWeight,
      dayAfterSelectHelper,
      bwPlaceholder
    });
  `, ctx);

  const p = JSON.parse(res);
  if (p.rollingModeAfterCbum !== 'rolling' || p.calendarModeAfterPpl !== 'calendar' || p.selectedDayAfterPpl !== 'mon') {
    throw new Error(`Template switch Rolling -> Calendar failed: ${res}`);
  }
  if (p.benchInitialSetW !== '80' || p.dbRowRef !== 'deadlift' || p.dbRowWeight !== 40) {
    throw new Error(`1RM calculation accuracy failed: ${res}`);
  }
  if (!p.hangingLegIsNull || !p.cardioIsNull || p.bwPlaceholder !== '') {
    throw new Error(`Bodyweight/Cardio 1RM exclusion failed: ${res}`);
  }
  if (p.benchDoneSet1AfterChange !== '80' || p.benchUndoneSet2AfterChange !== '65' || !p.benchNoteHas65 || !p.benchNoteNoDuplicateRpe) {
    throw new Error(`on1RMInputChange() failed to auto-fill uncompleted sets while preserving done sets: ${res}`);
  }
  if (p.benchUndoneSet2AfterEmpty !== '65') {
    throw new Error(`Empty 1RM input unexpectedly reverted weights: ${res}`);
  }
  if (p.addedOhpWeight !== '55' || p.swappedWeight !== '30') {
    throw new Error(`Add/Swap exercise 1RM auto-fill failed: ${res}`);
  }
  if (p.dayAfterSelectHelper !== 'wed') {
    throw new Error(`selectWorkoutDay() failed: ${res}`);
  }
}

async function verifyScheduleRedesignAndRealData(ctx) {
  // Verify initial default weight logs & PT package have zero fake data
  const freshVm = verifySharedGlobalScope();
  const initRealCheck = vm.runInContext(`
    const defPkg = getDefaultPtPackage();
    JSON.stringify({
      initWeightLogsLen: Array.isArray(currentWeightLogs) ? currentWeightLogs.length : -1,
      defPkgUsed: defPkg.usedSessions,
      defPkgAttLen: (defPkg.attendanceLog || []).length,
      defPkgStart: defPkg.startDate,
      hasSimLeg: typeof simulateYesterdayHeavyLegDay !== 'undefined',
      hasResetSimLeg: typeof resetSimulatedMuscleFatigue !== 'undefined',
      hasSimRealtime: typeof simulateRealtimeStudentEvent !== 'undefined'
    });
  `, freshVm);
  const initParsed = JSON.parse(initRealCheck);
  if (initParsed.initWeightLogsLen !== 0) {
    throw new Error(`currentWeightLogs should initialize empty [], got len=${initParsed.initWeightLogsLen}`);
  }
  if (initParsed.defPkgUsed !== 0 || initParsed.defPkgAttLen !== 0 || initParsed.defPkgStart !== '') {
    throw new Error(`getDefaultPtPackage() contains fake defaults: ${initRealCheck}`);
  }
  if (initParsed.hasSimLeg || initParsed.hasResetSimLeg || initParsed.hasSimRealtime) {
    throw new Error(`Simulator functions must be removed: ${initRealCheck}`);
  }

  // Verify workout schedule horizontal strip, weekly summary, exercise tools menu, and real-data trackers
  const res = vm.runInContext(`
    currentUser = { username: 'cuong8000', role: 'admin', actualRole: 'admin' };
    applyWorkoutTemplate('ppl');
    applyWorkoutSplitModeUI();
    document.getElementById('daySelectorBar').children = [];
    document.getElementById('workoutDayTableBody').children = [];
    document.getElementById('workoutDayCardsContainer').children = [];
    renderDaySelector();
    renderCurrentDayWorkout();

    const dayBarEl = document.getElementById('daySelectorBar');
    const dayBarClass = dayBarEl.className;
    const dayBarChildren = dayBarEl.children || [];
    const weeklyStripHtml = document.getElementById('workoutWeeklySummaryStrip').innerHTML;
    const tbodyChildren = document.getElementById('workoutDayTableBody').children || [];
    const firstRowHtml = tbodyChildren[0]?.innerHTML || '';
    const cardsChildren = document.getElementById('workoutDayCardsContainer').children || [];
    const firstCardHtml = cardsChildren[0]?.innerHTML || '';

    // Open & close per-exercise tools dropdown
    const menuEl = document.getElementById('exToolsMenu_desk_0');
    menuEl.classList.add('hidden', 'ex-tools-menu-panel');
    const origQsa = document.querySelectorAll;
    document.querySelectorAll = (sel) => (sel === '.ex-tools-menu-panel' ? [menuEl] : []);
    const initiallyHidden = menuEl.classList.contains('hidden');
    toggleExerciseRowToolsMenu('exToolsMenu_desk_0');
    const afterOpenHidden = menuEl.classList.contains('hidden');
    closeAllExerciseRowToolsMenus();
    const afterCloseHidden = menuEl.classList.contains('hidden');
    document.querySelectorAll = origQsa;

    // Weight chart empty state
    currentWeightLogs = [];
    renderWeightChart();
    const weightEmptyHidden = document.getElementById('weightChartEmptyState').classList.contains('hidden');
    const weightWrapHidden = document.getElementById('weightChartCanvasWrap').classList.contains('hidden');

    // Body measurements: entering only waist must NOT fabricate hip=94/chest=96/arm=34/thigh=55
    bodyMeasurementLogs = [];
    document.getElementById('measWaistInput').value = '74';
    document.getElementById('measHipInput').value = '';
    document.getElementById('measChestInput').value = '';
    document.getElementById('measArmInput').value = '';
    document.getElementById('measThighInput').value = '';
    addBodyMeasurementLog();
    const firstMeas = bodyMeasurementLogs[0] || {};

    // 48h Muscle Recovery Heatmap: empty -> 100%; real recent session -> fatigued; old >48h session ignored
    workoutSessionHistory = [];
    weeklyWorkoutPlan.mon.items.forEach(ex => (ex.setLogs || []).forEach(s => { s.done = false; }));
    const emptyRec = computeMuscleRecovery48hScores();

    workoutSessionHistory = [
      {
        id: 'sess_recent',
        timestampMs: Date.now() - 3 * 3600 * 1000,
        exerciseMetrics: {
          barbell_squat: { key: 'barbell_squat', name: 'Barbell Back Squat', muscle: 'Đùi trước, Mông', setsCount: 6, tonnageKg: 3600, e1RM: 120, bestWeight: 100, bestReps: 6 }
        }
      },
      {
        id: 'sess_old',
        timestampMs: Date.now() - 72 * 3600 * 1000,
        exerciseMetrics: {
          bench_press: { key: 'bench_press', name: 'Barbell Bench Press', muscle: 'Ngực', setsCount: 8, tonnageKg: 4000, e1RM: 100, bestWeight: 80, bestReps: 8 }
        }
      }
    ];
    const realRec = computeMuscleRecovery48hScores();

    // Progression Series: 0 real sessions -> 0 points (no fake 60kg), 1 real session -> 1 point (no fake past points)
    workoutSessionHistory = [];
    exercisePrRecords = {};
    const zeroProg = getExerciseProgressionSeries('bench_press');

    workoutSessionHistory = [
      {
        id: 'sess_1',
        timestampMs: Date.now() - 1000,
        dateIso: '2026-12-06',
        exerciseMetrics: {
          bench_press: { key: 'bench_press', name: 'Barbell Bench Press', muscle: 'Ngực', setsCount: 4, tonnageKg: 2400, e1RM: 100, bestWeight: 80, bestReps: 8 }
        }
      }
    ];
    const oneProg = getExerciseProgressionSeries('bench_press');

    // PT Analytics BI: no fake 500k fee, reads pricePerSession, no fake PR from default Big 3, no fake green on future days
    const noFeeMetrics = computeRealClientMetrics('HV Chưa Nhập Phí', {
      rmBench: 110, rmSquat: 120, rmDeadlift: 165,
      ptPackage: { totalSessions: 12, usedSessions: 0, attendanceLog: [] }
    });
    const withFeeMetrics = computeRealClientMetrics('HV Có Phí', {
      ptPackage: { totalSessions: 12, usedSessions: 2, pricePerSession: 400000, attendanceLog: [] }
    });

    JSON.stringify({
      hasHorizontalScroll: dayBarClass.includes('overflow-x-auto') && !dayBarClass.includes('grid-cols-'),
      hasDayStripTabs: dayBarChildren.length === 7 && dayBarChildren.every(c => String(c.className).includes('day-strip-tab')),
      hasWeeklySummary: weeklyStripHtml.includes('buổi tập') && weeklyStripHtml.includes('hiệp'),
      hasExerciseToolsMenu: firstRowHtml.includes('exToolsMenu_desk_0') && firstCardHtml.includes('exToolsMenu_mob_0'),
      initiallyHidden,
      afterOpenHidden,
      afterCloseHidden,
      weightEmptyHidden,
      weightWrapHidden,
      firstMeas,
      emptyQuadsStatus: emptyRec.quads.status,
      emptyQuadsSets: emptyRec.quads.sets48h,
      realQuadsStatus: realRec.quads.status,
      realQuadsSets: realRec.quads.sets48h,
      oldChestSets: realRec.chest.sets48h,
      zeroProgLen: zeroProg.points.length,
      oneProgLen: oneProg.points.length,
      noFeeTotal: noFeeMetrics.feeTotal,
      noFeeConfigured: noFeeMetrics.hasFeeConfigured,
      noFeePrCount: noFeeMetrics.prCount,
      noFeeAdherenceValid: noFeeMetrics.adherence7d.every(st => st === 'none' || st === 'future'),
      withFeeTotal: withFeeMetrics.feeTotal
    });
  `, ctx);

  const p = JSON.parse(res);
  if (!p.hasHorizontalScroll || !p.hasDayStripTabs || !p.hasWeeklySummary || !p.hasExerciseToolsMenu) {
    throw new Error(`Redesigned workout schedule strip/menu failed: ${res}`);
  }
  if (p.initiallyHidden !== true || p.afterOpenHidden !== false || p.afterCloseHidden !== true) {
    throw new Error(`Exercise tools dropdown toggle failed: ${res}`);
  }
  if (p.weightEmptyHidden !== false || p.weightWrapHidden !== true) {
    throw new Error(`Weight chart empty state failed: ${res}`);
  }
  if (p.firstMeas.waist !== 74 || p.firstMeas.hip !== null || p.firstMeas.chest !== null || p.firstMeas.arm !== null || p.firstMeas.thigh !== null) {
    throw new Error(`addBodyMeasurementLog() fabricated unentered measurements: ${JSON.stringify(p.firstMeas)}`);
  }
  if (p.emptyQuadsStatus !== 'green' || p.emptyQuadsSets !== 0 || p.realQuadsStatus !== 'red' || p.realQuadsSets !== 6 || p.oldChestSets !== 0) {
    throw new Error(`48h Muscle Recovery real-data calculation failed: ${res}`);
  }
  if (p.zeroProgLen !== 0 || p.oneProgLen !== 1) {
    throw new Error(`Exercise progression series fabricated synthetic points: ${res}`);
  }
  if (p.noFeeTotal !== 0 || p.noFeeConfigured !== false || p.noFeePrCount !== 0 || !p.noFeeAdherenceValid || p.withFeeTotal !== 4800000) {
    throw new Error(`PT Analytics real-data metrics check failed: ${res}`);
  }
}

function verifyTypographySystem() {
  const fontFiles = [
    'assets/fonts/plus-jakarta-sans-400-vietnamese.woff2',
    'assets/fonts/plus-jakarta-sans-400-latin-ext.woff2',
    'assets/fonts/plus-jakarta-sans-400-latin.woff2'
  ];
  for (const f of fontFiles) {
    assertExists(f, 'verifyTypographySystem');
  }
  const sw = readFile('sw.js');
  for (const f of fontFiles) {
    if (!sw.includes(`./${f}`)) {
      throw new Error(`sw.js PRECACHE_ASSETS is missing offline font "${f}"`);
    }
  }
  const css = readFile('assets/css/app.css');
  if (!css.includes("@font-face") || !css.includes("font-family: 'Plus Jakarta Sans'") || !css.includes('font-weight: 200 800')) {
    throw new Error('assets/css/app.css is missing Plus Jakarta Sans variable @font-face declarations');
  }
  const requiredCssSnippets = [
    "font-family: var(--font-sans)",
    ".text-\\[9px\\]",
    "font-size: 11px",
    "font-size: 11.5px",
    "font-size: 12.5px",
    "font-size: 13px",
    ".font-black {\n            font-weight: 800;",
    "text-transform: none",
    "font-variant-numeric: tabular-nums"
  ];
  for (const snippet of requiredCssSnippets) {
    if (!css.includes(snippet)) {
      throw new Error(`assets/css/app.css missing required typography standardization rule: ${snippet}`);
    }
  }
}

async function verifyV1390Features(vmCtx) {
  // 1. Verify modular split source files exist in build-assets.js and dist bundles are wired in index.html & sw.js
  const buildCfg = require('./build-assets');
  const moduleFiles = [
    'js/modules/auth-accounts.js',
    'js/modules/workout-engine.js',
    'js/modules/nutrition-macros.js',
    'js/modules/charts-photos.js',
    'js/modules/gym-companion.js',
    'js/app.js'
  ];
  const indexHtml = readFile('index.html');
  const swJs = readFile('sw.js');
  for (const mod of moduleFiles) {
    assertExists(mod, 'verifyV1390Features');
    if (!buildCfg.JS_MODULE_FILES.includes(mod)) {
      throw new Error(`scripts/build-assets.js missing modular source "${mod}"`);
    }
  }
  if (!indexHtml.includes('./assets/css/app.css') || indexHtml.includes('./assets/dist/')) {
    throw new Error('index.html must load ./assets/css/app.css and must NOT reference ./assets/dist/');
  }
  if (swJs.includes('./assets/dist/')) {
    throw new Error('sw.js PRECACHE_ASSETS must NOT reference ./assets/dist/');
  }
  for (const sourceAsset of [
    './assets/css/app.css',
    ...buildCfg.ALL_SOURCE_MODULE_FILES.map((rel) => `./${rel}`)
  ]) {
    if (!swJs.includes(sourceAsset)) {
      throw new Error(`sw.js PRECACHE_ASSETS missing source asset "${sourceAsset}"`);
    }
  }

  // 2. Verify real email helpers, cloud sync email preservation & Firebase password reset function
  if (typeof vmCtx.sendFirebasePasswordResetEmail !== 'function') {
    throw new Error('sendFirebasePasswordResetEmail is not defined in global scope');
  }
  if (typeof vmCtx.sendAccountFirebaseResetLink !== 'function') {
    throw new Error('sendAccountFirebaseResetLink is not defined in global scope');
  }
  const emailCheck = vm.runInContext(`(() => {
    const accReal = { username: 'hv_minh', email: 'Minh.Fitness@gmail.com' };
    const accLegacy = { username: 'hv_cu', firebaseEmail: 'hv_cu@macropro.app' };
    const merged = mergeAccountRecordPreservingPassword(
      { username: 'hv_minh', password: 'secret123', email: 'minh@gmail.com', firebaseEmail: 'minh@gmail.com' },
      { username: 'hv_minh', password: 'secret123', displayName: 'Minh Updated' }
    );
    return {
      realResolved: resolveAccountFirebaseEmail(accReal),
      realOnly: getAccountRealEmail(accReal),
      legacyReal: getAccountRealEmail(accLegacy),
      legacyResolved: resolveAccountFirebaseEmail(accLegacy),
      mergedEmail: merged.email
    };
  })()`, vmCtx);

  if (emailCheck.realResolved !== 'minh.fitness@gmail.com' || emailCheck.realOnly !== 'minh.fitness@gmail.com') {
    throw new Error(`Real email resolution failed: ${JSON.stringify(emailCheck)}`);
  }
  if (emailCheck.legacyReal !== '' || emailCheck.legacyResolved !== 'hv_cu@macropro.app') {
    throw new Error(`Legacy email fallback failed: ${JSON.stringify(emailCheck)}`);
  }
  if (emailCheck.mergedEmail !== 'minh@gmail.com') {
    throw new Error(`mergeAccountRecordPreservingPassword dropped real email: ${JSON.stringify(emailCheck)}`);
  }

  // 3. Verify Male < 1500 kcal non-blocking safety warning
  const maleWarnCheck = vm.runInContext(`(() => ({
    maleLow: evaluateMaleCalorieSafetyWarning({ gender: 'male', targetCal: 1380 }),
    maleExact: evaluateMaleCalorieSafetyWarning({ gender: 'male', targetCal: 1500 }),
    femaleLow: evaluateMaleCalorieSafetyWarning({ gender: 'female', targetCal: 1300 })
  }))()`, vmCtx);
  if (!maleWarnCheck.maleLow.showWarning || maleWarnCheck.maleLow.currentKcal !== 1380) {
    throw new Error(`Male < 1500 kcal warning should trigger while preserving 1380: ${JSON.stringify(maleWarnCheck.maleLow)}`);
  }
  if (maleWarnCheck.maleExact.showWarning || maleWarnCheck.femaleLow.showWarning) {
    throw new Error(`Male >= 1500 kcal or Female should not trigger male floor warning: ${JSON.stringify(maleWarnCheck)}`);
  }

  // 4. Verify 5-metric body measurement series toggle logic
  const measCheck = vm.runInContext(`(() => {
    window.bodyMeasVisibleSeries = ['waist', 'hip'];
    toggleBodyMeasSeries('chest');
    toggleBodyMeasSeries('arm');
    toggleBodyMeasSeries('thigh');
    const allFive = [...getVisibleBodyMeasSeries()];
    // Turn off 4 leaving 1, then try turning off the last 1 (must stay at 1)
    toggleBodyMeasSeries('hip');
    toggleBodyMeasSeries('chest');
    toggleBodyMeasSeries('arm');
    toggleBodyMeasSeries('thigh');
    toggleBodyMeasSeries('waist');
    const keptOne = [...getVisibleBodyMeasSeries()];
    return { configCount: BODY_MEASUREMENT_SERIES_CONFIG.length, allFive, keptOne };
  })()`, vmCtx);
  if (measCheck.configCount !== 5 || measCheck.allFive.length !== 5 || measCheck.keptOne.length !== 1) {
    throw new Error(`5-metric body measurement series toggle failed: ${JSON.stringify(measCheck)}`);
  }

  // 5. Verify .ics weekly calendar export (PT Agenda matched time vs 18:00 default fallback)
  const icsCheck = vm.runInContext(`(() => {
    const plan = {
      mon: { title: 'Ngực & Vai', items: [{ name: 'Bench Press', sets: 4, reps: '8-10', weight: 60 }] },
      wed: { title: 'Chân & Mông', items: [{ name: 'Back Squat', sets: 4, reps: '6-8', weight: 80 }] },
      fri: { title: 'Nghỉ ngơi', items: [] }
    };
    const withPt = buildWeeklyWorkoutIcsContent({
      clientName: 'Nguyễn Văn A',
      workoutPlan: plan,
      splitMode: 'calendar',
      agendaSlots: [{ id: 's1', time: '07:30 - 08:30', clientName: 'Nguyễn Văn A', focusTopic: 'Thứ 2 Ngực', note: 'Khởi động kỹ vai' }],
      referenceDate: new Date(2026, 11, 7, 10, 0, 0)
    });
    const noPt = buildWeeklyWorkoutIcsContent({
      clientName: 'Trần Minh B',
      workoutPlan: { mon: plan.mon },
      splitMode: 'calendar',
      agendaSlots: [],
      referenceDate: new Date(2026, 11, 7, 10, 0, 0)
    });
    return { withPt, noPt };
  })()`, vmCtx);

  if (icsCheck.withPt.eventCount !== 2 || icsCheck.withPt.ptMatchedCount !== 2 || !icsCheck.withPt.icsContent.includes('T073000') || !icsCheck.withPt.icsContent.includes('T083000')) {
    throw new Error(`.ics export failed PT Agenda time matching: ${JSON.stringify({ eventCount: icsCheck.withPt.eventCount, ptMatchedCount: icsCheck.withPt.ptMatchedCount, usedTimes: icsCheck.withPt.usedTimes })}`);
  }
  if (icsCheck.noPt.eventCount !== 1 || icsCheck.noPt.defaultTimeCount !== 1 || !icsCheck.noPt.icsContent.includes('T180000') || !icsCheck.noPt.icsContent.includes('T190000')) {
    throw new Error(`.ics export failed 18:00 default fallback: ${JSON.stringify({ eventCount: icsCheck.noPt.eventCount, defaultTimeCount: icsCheck.noPt.defaultTimeCount, usedTimes: icsCheck.noPt.usedTimes })}`);
  }
  if (!icsCheck.noPt.icsContent.includes('BEGIN:VCALENDAR') || !icsCheck.noPt.icsContent.includes('RRULE:FREQ=WEEKLY;BYDAY=MO') || !icsCheck.noPt.icsContent.includes('TRIGGER:-PT30M')) {
    throw new Error('.ics export missing required RFC 5545 VCALENDAR / RRULE / VALARM tags');
  }
}

async function verifyCbumPbFst7AndRestAudit(vmCtx) {
  const indexHtml = readFile('index.html');
  if (!indexHtml.includes('value="cbum_pb_fst7_4d"')) {
    throw new Error('index.html missing cbum_pb_fst7_4d option in #excelWorkoutTemplateSelect');
  }

  const wpCode = readFile('js/data/workout-programs.js');
  vm.runInContext(wpCode + '\nif (window.EXCEL_WORKOUT_PROGRAMS) Object.assign(EXCEL_WORKOUT_PROGRAMS, window.EXCEL_WORKOUT_PROGRAMS);', vmCtx, { filename: 'js/data/workout-programs.js' });

  const res = vm.runInContext(`(() => {
    currentUser = { username: 'cuong8000', role: 'admin', actualRole: 'admin' };
    selectedInjuries = [];
    document.getElementById('rmBench').value = '100';
    document.getElementById('rmSquat').value = '140';
    document.getElementById('rmDeadlift').value = '180';

    const tpl = EXCEL_WORKOUT_PROGRAMS.cbum_pb_fst7_4d;
    applyWorkoutTemplate('cbum_pb_fst7_4d');

    const trainingDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
      .filter(k => (weeklyWorkoutPlan[k]?.items || []).length > 0);
    const allItems = trainingDays.flatMap(k => weeklyWorkoutPlan[k].items || []);

    const bench = weeklyWorkoutPlan.mon.items[0];
    const fst7Cable = weeklyWorkoutPlan.mon.items.find(i => i.id === 'pec_deck_fly');
    const ssCurl = weeklyWorkoutPlan.thu.items.find(i => i.id === 'barbell_curl');
    const ssPushdown = weeklyWorkoutPlan.thu.items.find(i => i.id === 'tricep_pushdown');
    const deadlift = weeklyWorkoutPlan.fri.items[0];

    const anyPrefilledWeight = allItems.some(ex =>
      (ex.setLogs || []).some(s => String(s.weight || '').trim() !== '')
    );

    const prevExpress = isExpressWorkoutMode;
    isExpressWorkoutMode = false;
    const restZeroNormal = getEffectiveRestSeconds(0, false);
    const rest35Normal = getEffectiveRestSeconds(35, false);
    const rest35SupersetA1 = getEffectiveRestSeconds(35, true);
    isExpressWorkoutMode = true;
    const restZeroExpress = getEffectiveRestSeconds(0, false);
    const rest35Express = getEffectiveRestSeconds(35, false);
    const rest90Express = getEffectiveRestSeconds(90, false);
    isExpressWorkoutMode = prevExpress;

    const estMonMins = estimateWorkoutDurationMinutes(weeklyWorkoutPlan.mon.items);

    // Ensure no phantom 52.5 or 1RM-fabricated placeholder when skipAuto1RM is active and no history exists
    workoutSessionHistory = [];
    exercisePrRecords = {};
    const cleanPlaceholder = getAutoProgressionPlaceholderWeight(fst7Cable);
    const cleanBenchPlaceholder = getAutoProgressionPlaceholderWeight(bench);

    return {
      hasTpl: !!tpl,
      tplTitle: tpl?.title || '',
      skipAuto1RM: !!tpl?.skipAuto1RM,
      splitMode: workoutSplitMode,
      trainingDays,
      totalExercises: allItems.length,
      anyPrefilledWeight,
      benchNote: bench?.note || '',
      fst7Sets: fst7Cable?.sets,
      fst7Reps: fst7Cable?.reps,
      fst7Rest: fst7Cable?.rest,
      ssCurlRest: ssCurl?.rest,
      ssCurlLinked: !!ssCurl?.linkedWithNext,
      ssPushdownRest: ssPushdown?.rest,
      deadliftReps: deadlift?.reps,
      deadliftRest: deadlift?.rest,
      restZeroNormal,
      restZeroExpress,
      rest35Normal,
      rest35SupersetA1,
      rest35Express,
      rest90Express,
      estMonMins,
      cleanPlaceholder,
      cleanBenchPlaceholder
    };
  })()`, vmCtx);

  if (!res.hasTpl || !res.skipAuto1RM || res.tplTitle !== 'CBum Powerbuilding x FST-7 (4 Buổi/Tuần)') {
    throw new Error(`CBum Powerbuilding x FST-7 template metadata invalid: ${JSON.stringify(res)}`);
  }
  if (res.splitMode !== 'calendar' || res.trainingDays.join(',') !== 'mon,tue,thu,fri' || res.totalExercises !== 21) {
    throw new Error(`CBum Powerbuilding x FST-7 schedule mismatch: ${JSON.stringify(res)}`);
  }
  if (res.anyPrefilledWeight) {
    throw new Error(`CBum Powerbuilding x FST-7 must NOT prefill unrealistic weights: ${JSON.stringify(res)}`);
  }
  if (!res.benchNote.includes('85% 1RM') || res.benchNote.includes('~80kg')) {
    throw new Error(`CBum Powerbuilding x FST-7 bench note was unexpectedly modified: ${res.benchNote}`);
  }
  if (res.fst7Sets !== 7 || res.fst7Reps !== '10-12' || res.fst7Rest !== 35) {
    throw new Error(`FST-7 Cable Crossover config mismatch: ${JSON.stringify(res)}`);
  }
  if (res.ssCurlRest !== 0 || !res.ssCurlLinked || res.ssPushdownRest !== 60) {
    throw new Error(`Superset A1/A2 config mismatch: ${JSON.stringify(res)}`);
  }
  if (
    res.restZeroNormal !== 0 ||
    res.restZeroExpress !== 0 ||
    res.rest35Normal !== 35 ||
    res.rest35SupersetA1 !== 0 ||
    res.rest35Express !== 35 ||
    res.rest90Express !== 60
  ) {
    throw new Error(`getEffectiveRestSeconds coerced rest incorrectly: ${JSON.stringify(res)}`);
  }
  if (res.estMonMins < 25 || res.estMonMins > 65) {
    throw new Error(`Estimated Upper A duration out of expected range: ${res.estMonMins}`);
  }
  if (res.cleanPlaceholder !== '' || res.cleanBenchPlaceholder !== '') {
    throw new Error(`Focus Mode placeholder still fabricates weight on skipAuto1RM template: ${JSON.stringify(res)}`);
  }
}

async function verifyHtmlHandlersAndUiIntegrity(vmCtx) {
  const html = readFile('index.html');
  const sw = readFile('sw.js');
  const wpJs = readFile('js/data/workout-programs.js');

  // 1. Verify brand-config.js is loaded in index.html & precached in sw.js, and key UI containers exist in index.html
  const buildCfg = require('./build-assets');
  if (!buildCfg.JS_MODULE_FILES.includes('js/config/brand-config.js') || !html.includes('./js/config/brand-config.js') || !sw.includes('./js/config/brand-config.js')) {
    throw new Error('js/config/brand-config.js must be loaded in index.html and precached in sw.js');
  }
  const requiredIds = [
    'loginFirstRunSetupBox',
    'setupAdminUsername',
    'setupAdminPassword',
    'setupAdminPasswordConfirm',
    'cardBrandWhiteLabel',
    'brandStudioAppName',
    'todayPtQuickActionsBar',
    'modalQuickOnboardClient',
    'qoClientName',
    'quickOnboardZaloMessage',
    'cloudPlaintextSecurityWarningBox',
    'legacyPlaintextCloudOptInToggle',
    'ptAdminSecurityWarningBanner'
  ];
  for (const id of requiredIds) {
    if (!html.includes(`id="${id}"`)) {
      throw new Error(`index.html missing required UI element id="${id}"`);
    }
  }
  if (!wpJs.includes('cbum_pb_fst7_4d:')) {
    throw new Error('js/data/workout-programs.js is missing cbum_pb_fst7_4d template');
  }

  // 2. Verify EVERY inline event handler function call in index.html exists in global scope
  const builtins = new Set([
    'if', 'for', 'while', 'switch', 'return', 'const', 'let', 'var',
    'document', 'window', 'console', 'event', 'this', 'Number', 'String',
    'Boolean', 'parseInt', 'parseFloat', 'Math', 'Date', 'JSON', 'Object',
    'Array', 'setTimeout', 'clearTimeout', 'confirm', 'alert', 'prompt',
    'history', 'location', 'navigator', 'localStorage', 'sessionStorage'
  ]);
  const missingHandlers = new Set();
  for (const m of html.matchAll(/\bon(?:click|change|input|submit|keydown|keyup)="([^"]+)"/g)) {
    const code = m[1];
    for (const call of code.matchAll(/(?<![.\w])([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g)) {
      const fn = call[1];
      if (builtins.has(fn)) continue;
      const fnType = vm.runInContext(`typeof ${fn}`, vmCtx);
      if (fnType !== 'function') {
        missingHandlers.add(fn);
      }
    }
  }
  if (missingHandlers.size > 0) {
    throw new Error(`index.html references undefined inline handler function(s): ${[...missingHandlers].join(', ')}`);
  }

  // 3. Verify First-Run Admin Setup flow works when userAccounts is empty
  const setupRes = vm.runInContext(`(async () => {
    const prevAcc = [...userAccounts];
    const prevKey = firebaseWebApiKey;
    firebaseWebApiKey = '';
    userAccounts = [];
    const needsBefore = needsFirstRunAdminSetup();
    updateLoginGateSetupModeUI();
    const boxHiddenBefore = document.getElementById('loginFirstRunSetupBox').classList.contains('hidden');

    document.getElementById('setupAdminUsername').value = 'qa_admin';
    document.getElementById('setupAdminDisplayName').value = 'QA Coach';
    document.getElementById('setupAdminPassword').value = 'StrongPass!2026';
    document.getElementById('setupAdminPasswordConfirm').value = 'StrongPass!2026';
    const created = await handleFirstRunAdminSetup({ preventDefault() {} });
    const needsAfter = needsFirstRunAdminSetup();
    const hasQaAdmin = userAccounts.some(a => a.username === 'qa_admin' && a.role === 'admin');

    userAccounts = prevAcc;
    firebaseWebApiKey = prevKey;
    return { needsBefore, boxHiddenBefore, created, needsAfter, hasQaAdmin };
  })()`, vmCtx);
  const resolvedSetup = await setupRes;
  if (!resolvedSetup.needsBefore || resolvedSetup.boxHiddenBefore || !resolvedSetup.created || resolvedSetup.needsAfter || !resolvedSetup.hasQaAdmin) {
    throw new Error(`First-run Admin Setup flow failed: ${JSON.stringify(resolvedSetup)}`);
  }
}

async function verifyPwaBuildStorageQueueAndSecurity(vmCtx) {
  const sw = readFile('sw.js');
  const html = readFile('index.html');
  const pkg = JSON.parse(readFile('package.json'));

  // 1. Service Worker: NO skipWaiting() inside install; ONLY on SKIP_WAITING message; NO forced auto-reload in index.html
  const installMatch = sw.match(/self\.addEventListener\('install'[\s\S]*?\n\}\);/);
  if (!installMatch) {
    throw new Error('sw.js missing install event listener');
  }
  if (installMatch[0].includes('skipWaiting')) {
    throw new Error('sw.js install handler MUST NOT call self.skipWaiting()');
  }
  if (!sw.includes("event.data.type === 'SKIP_WAITING'") || !sw.includes('self.skipWaiting()')) {
    throw new Error('sw.js message handler must call self.skipWaiting() on SKIP_WAITING');
  }
  if (!html.includes('userRequestedSwUpdate')) {
    throw new Error('index.html SW controllerchange handler must guard reload behind explicit userRequestedSwUpdate click');
  }

  // 2. Unified build pipeline in package.json
  if (!pkg.devDependencies || !pkg.devDependencies.esbuild) {
    throw new Error('package.json must list esbuild in devDependencies');
  }
  const buildScript = String(pkg.scripts?.build || '');
  if (!buildScript.startsWith('node scripts/build-assets.js')) {
    throw new Error(`package.json build script must run node scripts/build-assets.js first, got: "${buildScript}"`);
  }

  // 3A. Lean profile merge (no duplicated merged.sections) + backward compatibility reading legacy sections
  const mergeCheck = vm.runInContext(`(() => {
    const localLegacy = {
      clientName: 'HV Lean',
      updatedAt: '2026-12-01T10:00:00.000Z',
      weight: 70,
      weightLogsUpdatedAt: 1000,
      sections: {
        nutrition: { goal: 'cut', proPerKg: 2.2, mealsCount: 4, nutritionUpdatedAt: 5000 }
      }
    };
    const cloudFresh = {
      clientName: 'HV Lean',
      updatedAt: '2026-12-02T10:00:00.000Z',
      weight: 68.5,
      weightLogsUpdatedAt: 6000,
      goal: 'bulk',
      proPerKg: 1.8,
      mealsCount: 3,
      nutritionUpdatedAt: 2000
    };
    const merged = mergeProfileBySectionTimestamps(localLegacy, cloudFresh);
    return {
      hasSectionsProp: Object.prototype.hasOwnProperty.call(merged, 'sections'),
      goal: merged.goal,
      proPerKg: merged.proPerKg,
      mealsCount: merged.mealsCount,
      weight: merged.weight,
      nutritionUpdatedAt: merged.nutritionUpdatedAt,
      weightLogsUpdatedAt: merged.weightLogsUpdatedAt
    };
  })()`, vmCtx);
  if (mergeCheck.hasSectionsProp || mergeCheck.goal !== 'cut' || mergeCheck.proPerKg !== 2.2 || mergeCheck.mealsCount !== 4 || mergeCheck.weight !== 68.5) {
    throw new Error(`Lean mergeProfileBySectionTimestamps check failed: ${JSON.stringify(mergeCheck)}`);
  }

  // 3B. Deleted profile tombstone prevents resurrection during hydrateFromIndexedDBOnStartup()
  const tombstoneCheck = await vm.runInContext(`(async () => {
    const origIdbGet = idbGetItem;
    const origIdbSet = idbSetItem;
    const mockIdbStore = {};
    idbGetItem = async (k) => mockIdbStore[k];
    idbSetItem = async (k, v) => { mockIdbStore[k] = JSON.parse(JSON.stringify(v)); return true; };

    saveDeletedProfilesTombstones({}, { immediateIdb: true });
    saveProfilesSafe({
      'HV Keep': { clientName: 'HV Keep', updatedAt: '2026-12-10T08:00:00.000Z' },
      'HV Deleted': { clientName: 'HV Deleted', updatedAt: '2026-12-10T08:00:00.000Z' }
    }, { immediateIdb: true, skipTombstoneTracking: true });

    // Simulate user deleting HV Deleted while IndexedDB still holds stale copy
    const staleIdbSnapshot = JSON.parse(JSON.stringify(mockIdbStore['macro_profiles_v11']));
    saveProfilesSafe({
      'HV Keep': { clientName: 'HV Keep', updatedAt: '2026-12-10T08:00:00.000Z' }
    }, { immediateIdb: false });
    mockIdbStore['macro_profiles_v11'] = staleIdbSnapshot;

    await hydrateFromIndexedDBOnStartup();
    const afterHydrate = getProfiles();
    const tombstones = getDeletedProfilesTombstones();

    // Verify error path warns loudly instead of silent catch and falls back to localStorage
    const warnings = [];
    const origWarn = console.warn;
    console.warn = (...args) => warnings.push(args.join(' '));
    idbGetItem = async () => { throw new Error('Simulated IDB failure'); };
    await hydrateFromIndexedDBOnStartup();
    const afterErrorFallback = getProfiles();
    console.warn = origWarn;

    idbGetItem = origIdbGet;
    idbSetItem = origIdbSet;
    return {
      keptPresent: !!afterHydrate['HV Keep'],
      deletedResurrected: !!afterHydrate['HV Deleted'],
      hasTombstone: Number(tombstones['HV Deleted']) > 0,
      warnCount: warnings.length,
      fallbackKeptPresent: !!afterErrorFallback['HV Keep']
    };
  })()`, vmCtx);
  if (!tombstoneCheck.keptPresent || tombstoneCheck.deletedResurrected || !tombstoneCheck.hasTombstone || tombstoneCheck.warnCount === 0 || !tombstoneCheck.fallbackKeptPresent) {
    throw new Error(`Tombstone / IDB hydrate safety check failed: ${JSON.stringify(tombstoneCheck)}`);
  }

  // 4. Sync concurrency mutex/queue serializes concurrent push/pull calls without overlap
  const origSetTimeout = vmCtx.setTimeout;
  const origClearTimeout = vmCtx.clearTimeout;
  vmCtx.setTimeout = setTimeout;
  vmCtx.clearTimeout = clearTimeout;
  const mutexCheck = await vm.runInContext(`(async () => {
    const origFetch = fetch;
    const origPushImpl = _pushAllDataToCloudImpl;
    const origPullImpl = _pullAllDataFromCloudImpl;
    let activeSyncRuns = 0;
    let maxSyncRunsInFlight = 0;
    let patchInFlight = 0;
    let maxPatchInFlight = 0;
    let patchCount = 0;
    const orderTrace = [];

    _pushAllDataToCloudImpl = async (...args) => {
      activeSyncRuns++;
      if (activeSyncRuns > maxSyncRunsInFlight) maxSyncRunsInFlight = activeSyncRuns;
      orderTrace.push('push:start');
      try {
        return await origPushImpl(...args);
      } finally {
        orderTrace.push('push:end');
        activeSyncRuns--;
      }
    };
    _pullAllDataFromCloudImpl = async (...args) => {
      activeSyncRuns++;
      if (activeSyncRuns > maxSyncRunsInFlight) maxSyncRunsInFlight = activeSyncRuns;
      orderTrace.push('pull:start');
      try {
        return await origPullImpl(...args);
      } finally {
        orderTrace.push('pull:end');
        activeSyncRuns--;
      }
    };

    fetch = async (_url, opts) => {
      const method = (opts && opts.method) || 'GET';
      if (method === 'PATCH') {
        patchInFlight++;
        if (patchInFlight > maxPatchInFlight) maxPatchInFlight = patchInFlight;
        await new Promise(r => setTimeout(r, 15));
        patchInFlight--;
        patchCount++;
        return { ok: true, status: 200, text: async () => '{}' };
      }
      await new Promise(r => setTimeout(r, 10));
      return { ok: true, status: 200, text: async () => JSON.stringify({ profiles: {}, userAccounts: [] }) };
    };

    cloudEndpointUrl = 'https://example-rtdb.firebasedatabase.app/';
    currentUser = { username: 'cuong8000', role: 'admin', actualRole: 'admin' };
    hasCompletedInitialCloudFetch = true;

    const p1 = pushAllDataToCloud(false, { onlyAccounts: true });
    const p2 = pushAllDataToCloud(false, { onlyAccounts: true });
    const p3 = pushAllDataToCloud(false, { onlyAccounts: true });
    const p4 = pullAllDataFromCloud(false, { fromLoginScreen: true });
    const results = await Promise.all([p1, p2, p3, p4]);

    fetch = origFetch;
    _pushAllDataToCloudImpl = origPushImpl;
    _pullAllDataFromCloudImpl = origPullImpl;
    return { maxSyncRunsInFlight, maxPatchInFlight, patchCount, orderTrace, results, queueState: getCloudSyncQueueState() };
  })()`, vmCtx);
  vmCtx.setTimeout = origSetTimeout;
  vmCtx.clearTimeout = origClearTimeout;
  const expectedOrder = ['push:start', 'push:end', 'push:start', 'push:end', 'pull:start', 'pull:end'];
  if (
    mutexCheck.maxSyncRunsInFlight !== 1 ||
    mutexCheck.maxPatchInFlight !== 1 ||
    mutexCheck.patchCount !== 2 ||
    JSON.stringify(mutexCheck.orderTrace) !== JSON.stringify(expectedOrder) ||
    !mutexCheck.results.every(Boolean) ||
    mutexCheck.queueState.active ||
    mutexCheck.queueState.pendingCount !== 0
  ) {
    throw new Error(`Sync mutex/coalescing queue check failed: ${JSON.stringify(mutexCheck)}`);
  }

  // 5. Security warning UI toggles cleanly when Cloud RTDB lacks Firebase Web API Key
  const secUiCheck = vm.runInContext(`(() => {
    cloudEndpointUrl = 'https://example-rtdb.firebasedatabase.app/';
    firebaseWebApiKey = '';
    currentUser = { username: 'cuong8000', role: 'admin', actualRole: 'admin' };
    updateFirebaseAuthModeUI();
    const warnVisibleNoKey = !document.getElementById('cloudPlaintextSecurityWarningBox').classList.contains('hidden');
    const ptWarnVisibleNoKey = !document.getElementById('ptAdminSecurityWarningBanner').classList.contains('hidden');

    firebaseWebApiKey = 'AIzaSyMockKey123456';
    firebaseAuthStrictMode = true;
    updateFirebaseAuthModeUI();
    const warnHiddenWithKey = document.getElementById('cloudPlaintextSecurityWarningBox').classList.contains('hidden');
    const ptWarnHiddenWithKey = document.getElementById('ptAdminSecurityWarningBanner').classList.contains('hidden');
    firebaseWebApiKey = '';
    return { warnVisibleNoKey, ptWarnVisibleNoKey, warnHiddenWithKey, ptWarnHiddenWithKey };
  })()`, vmCtx);
  if (!secUiCheck.warnVisibleNoKey || !secUiCheck.ptWarnVisibleNoKey || !secUiCheck.warnHiddenWithKey || !secUiCheck.ptWarnHiddenWithKey) {
    throw new Error(`Plaintext Cloud security warning UI check failed: ${JSON.stringify(secUiCheck)}`);
  }
}

async function verifyNutritionAndWorkoutEngineLogic(vmCtx) {
  // 1. FOOD_DB carb sources have hidden pro & fat, and calculateAll() deducts carbHiddenPro & adds carbHiddenFat
  const hiddenMacroCheck = vm.runInContext(`(() => {
    const carbKeys = ['white_rice', 'brown_rice', 'noodles', 'pho_banh', 'sweet_potato', 'oats', 'banana', 'whole_bread', 'corn', 'potato'];
    const allHaveProFat = carbKeys.every(k => FOOD_DB[k] && typeof FOOD_DB[k].pro === 'number' && typeof FOOD_DB[k].fat === 'number');

    document.getElementById('gender').value = 'male';
    document.getElementById('age').value = '28';
    document.getElementById('weight').value = '75';
    document.getElementById('targetWeight').value = '78';
    document.getElementById('height').value = '175';
    document.getElementById('bodyFat').value = '';
    document.getElementById('activity').value = '1.55';
    document.getElementById('goal').value = '300';
    document.getElementById('dayType').value = 'normal';
    document.getElementById('proPerKg').value = '2.0';
    document.getElementById('fatPerKg').value = '0.8';
    document.getElementById('mealsCount').value = '4';
    document.getElementById('customWholeEggs').value = '2';
    document.getElementById('customEggWhites').value = '0';
    document.getElementById('customWhey').value = '0';
    document.getElementById('subProteinFixed').value = 'none';
    document.getElementById('meatSource1').value = 'chicken_breast';
    document.getElementById('meatSource2').value = 'none';
    document.getElementById('meatSplitRatio').value = '100';
    document.getElementById('carbSource1').value = 'oats';
    document.getElementById('carbSource2').value = 'whole_bread';
    document.getElementById('veggieTotalSelect').value = '0';
    document.getElementById('fatSourceSelect').value = 'good_fat';
    plateauCalorieAdjustment = 0;

    calculateAll();
    const withOats = Object.assign({}, window._lastCalculatedPlanSnapshot);

    // Compare against same target with no carbs (carb sources = none)
    document.getElementById('carbSource1').value = 'none';
    document.getElementById('carbSource2').value = 'none';
    calculateAll();
    const withoutCarbs = Object.assign({}, window._lastCalculatedPlanSnapshot);

    // Restore common defaults
    document.getElementById('carbSource1').value = 'white_rice';
    document.getElementById('carbSource2').value = 'sweet_potato';

    // Total menu calories with oats + whole_bread should stay close to targetCal (not +150-300 kcal surplus)
    const menuPro = (withOats.wholeEggs * FOOD_DB.whole_egg.pro)
      + (withOats.meat1Grams / 100) * FOOD_DB.chicken_breast.pro
      + (withOats.carb1Grams / 100) * FOOD_DB.oats.pro
      + (withOats.carb2Grams / 100) * FOOD_DB.whole_bread.pro;
    const menuCarb = (withOats.carb1Grams / 100) * FOOD_DB.oats.carb
      + (withOats.carb2Grams / 100) * FOOD_DB.whole_bread.carb;
    const menuFat = (withOats.wholeEggs * FOOD_DB.whole_egg.fat)
      + (withOats.meat1Grams / 100) * FOOD_DB.chicken_breast.fat
      + (withOats.carb1Grams / 100) * FOOD_DB.oats.fat
      + (withOats.carb2Grams / 100) * FOOD_DB.whole_bread.fat
      + withOats.addedFat;
    const approxMenuCal = Math.round(menuPro * 4 + menuCarb * 4 + menuFat * 9);
    const calDiff = Math.abs(approxMenuCal - withOats.targetCal);

    return {
      allHaveProFat,
      carbHiddenPro: withOats.carbHiddenPro,
      carbHiddenFat: withOats.carbHiddenFat,
      meatReduced: withOats.meat1Grams < withoutCarbs.meat1Grams,
      naturalFatIncreased: withOats.naturalFat > withoutCarbs.naturalFat,
      addedFatNonNegative: withOats.addedFat >= 0,
      remainProNonNegative: withOats.remainProForMeat >= 0,
      calDiff,
      targetCal: withOats.targetCal,
      approxMenuCal
    };
  })()`, vmCtx);
  if (
    !hiddenMacroCheck.allHaveProFat ||
    hiddenMacroCheck.carbHiddenPro <= 0 ||
    hiddenMacroCheck.carbHiddenFat <= 0 ||
    !hiddenMacroCheck.meatReduced ||
    !hiddenMacroCheck.naturalFatIncreased ||
    !hiddenMacroCheck.addedFatNonNegative ||
    !hiddenMacroCheck.remainProNonNegative ||
    hiddenMacroCheck.calDiff > 60
  ) {
    throw new Error(`Hidden carb protein/fat deduction check failed: ${JSON.stringify(hiddenMacroCheck)}`);
  }

  // 2a. carbPct === 0 and proPct + fatPct === 100 on macro overflow (carbGrams === 0)
  const overflowPctCheck = vm.runInContext(`(() => {
    const direct1 = calculateMacroPercentages(804, 594, 0);
    const direct2 = calculateMacroPercentages(701, 701, 0);
    const direct3 = calculateMacroPercentages(600, 300, 150);

    // Full calculateAll() overflow check (low targetCal with high proPerKg + fatPerKg)
    document.getElementById('gender').value = 'female';
    document.getElementById('age').value = '30';
    document.getElementById('weight').value = '60';
    document.getElementById('targetWeight').value = '55';
    document.getElementById('height').value = '158';
    document.getElementById('bodyFat').value = '';
    document.getElementById('activity').value = '1.2';
    document.getElementById('goal').value = '-500';
    document.getElementById('dayType').value = 'normal';
    document.getElementById('proPerKg').value = '2.8';
    document.getElementById('fatPerKg').value = '1.2';
    plateauCalorieAdjustment = 0;
    calculateAll();
    const snap = Object.assign({}, window._lastCalculatedPlanSnapshot);
    const uiCarbPct = document.getElementById('carbPercent').innerText;
    const summaryHtml = document.getElementById('weightGoalSummary').innerHTML;

    return {
      direct1,
      direct2,
      direct3,
      snapCarbGrams: snap.carbGrams,
      snapCarbPct: snap.carbPct,
      snapProFatSum: snap.proPct + snap.fatPct,
      uiCarbPct,
      hitCalorieFloor: snap.hitCalorieFloor,
      actualDailyDelta: snap.actualDailyDelta,
      estWeeks: snap.estWeeks,
      hasFloorNote: summaryHtml.includes('1.200 kcal')
    };
  })()`, vmCtx);
  if (
    overflowPctCheck.direct1.carbPct !== 0 ||
    (overflowPctCheck.direct1.proPct + overflowPctCheck.direct1.fatPct) !== 100 ||
    overflowPctCheck.direct2.carbPct !== 0 ||
    (overflowPctCheck.direct2.proPct + overflowPctCheck.direct2.fatPct) !== 100 ||
    (overflowPctCheck.direct3.proPct + overflowPctCheck.direct3.fatPct + overflowPctCheck.direct3.carbPct) !== 100 ||
    overflowPctCheck.snapCarbGrams !== 0 ||
    overflowPctCheck.snapCarbPct !== 0 ||
    overflowPctCheck.snapProFatSum !== 100 ||
    overflowPctCheck.uiCarbPct !== '0%' ||
    !overflowPctCheck.hitCalorieFloor ||
    !(overflowPctCheck.actualDailyDelta > -500) ||
    !overflowPctCheck.hasFloorNote
  ) {
    throw new Error(`Macro overflow carbPct & 1200 kcal floor estWeeks check failed: ${JSON.stringify(overflowPctCheck)}`);
  }

  // 2b. estWeeks accounts for plateauAdj and 1200 kcal floor directly
  const goalProjCheck = vm.runInContext(`(() => {
    const clamped = calculateWeightGoalProjection({ weight: 55, targetWeight: 50, tdee: 1450, goal: -500, plateauAdj: 0 });
    const withPlateau = calculateWeightGoalProjection({ weight: 75, targetWeight: 70, tdee: 2300, goal: -300, plateauAdj: -150 });
    return { clamped, withPlateau };
  })()`, vmCtx);
  if (
    goalProjCheck.clamped.actualDailyDelta !== -250 ||
    goalProjCheck.clamped.estWeeks !== 22 ||
    !goalProjCheck.clamped.floorSlowedDeficit ||
    goalProjCheck.withPlateau.actualDailyDelta !== -450 ||
    goalProjCheck.withPlateau.estWeeks !== 12
  ) {
    throw new Error(`calculateWeightGoalProjection() check failed: ${JSON.stringify(goalProjCheck)}`);
  }

  // 3. Warmup sets (type: 'warmup' & setType: 'W') excluded from PR/Tonnage & zero-done sets do NOT fake completion
  const workoutPrCheck = vm.runInContext(`(() => {
    const origPlan = JSON.parse(JSON.stringify(weeklyWorkoutPlan || {}));
    const origHistory = JSON.parse(JSON.stringify(workoutSessionHistory || []));
    const origPrs = JSON.parse(JSON.stringify(exercisePrRecords || {}));
    const origDay = currentSelectedDay;

    currentSelectedDay = 'mon';
    exercisePrRecords = {};
    workoutSessionHistory = [];
    weeklyWorkoutPlan.mon = {
      title: 'Test Warmup & Guard',
      items: [
        {
          id: 'bench_press',
          name: 'Barbell Bench Press',
          muscle: 'Ngực',
          sets: 3,
          reps: '8',
          note: '🏋️ ~100kg',
          setLogs: [
            { done: false, weight: '100', reps: '8', setType: 'S' },
            { done: false, weight: '100', reps: '8', setType: 'S' },
            { done: false, weight: '100', reps: '8', setType: 'S' }
          ]
        }
      ]
    };

    // 3A. Zero completed sets must NOT silently fake completion or write PR/history
    const savedEmptyBlocked = completeAndSaveCurrentWorkoutSession();
    const confirmModalOpened = !document.getElementById('customConfirmModal').classList.contains('hidden');
    const historyCountAfterEmpty = workoutSessionHistory.length;
    const prKeysAfterEmpty = Object.keys(exercisePrRecords).length;
    if (typeof closeConfirmModal === 'function') closeConfirmModal();

    // 3B. Warmup sets (both type:'warmup' and setType:'W') excluded from Tonnage, completedSetsCount, bestW, bestR, est1RM
    weeklyWorkoutPlan.mon = {
      title: 'Test Warmup Exclusion',
      items: [
        {
          id: 'bench_press',
          name: 'Barbell Bench Press',
          muscle: 'Ngực',
          sets: 4,
          reps: '8',
          setLogs: [
            { done: true, weight: '120', reps: '10', type: 'warmup' },
            { done: true, weight: '110', reps: '10', setType: 'W' },
            { done: true, weight: '80', reps: '8', setType: 'S' },
            { done: true, weight: '70', reps: '10', setType: 'D' }
          ]
        }
      ]
    };
    const savedWorking = completeAndSaveCurrentWorkoutSession();
    const latestSess = workoutSessionHistory[0];
    const benchPr = exercisePrRecords.bench_press;

    // Restore state
    weeklyWorkoutPlan = origPlan;
    workoutSessionHistory = origHistory;
    exercisePrRecords = origPrs;
    currentSelectedDay = origDay;

    return {
      savedEmptyBlocked,
      confirmModalOpened,
      historyCountAfterEmpty,
      prKeysAfterEmpty,
      savedWorking,
      setsDone: latestSess ? latestSess.setsDone : null,
      tonnageKg: latestSess ? latestSess.tonnageKg : null,
      bestWeight: benchPr ? benchPr.bestWeight : null,
      lastWeight: benchPr ? benchPr.lastWeight : null,
      lastReps: benchPr ? benchPr.lastReps : null,
      best1RM: benchPr ? benchPr.best1RM : null
    };
  })()`, vmCtx);
  // Expected working tonnage: (80*8) + (70*10) = 640 + 700 = 1340 kg; bestWeight = 80 (NOT 120 warmup!); setsDone = "2/2"
  if (
    workoutPrCheck.savedEmptyBlocked !== false ||
    !workoutPrCheck.confirmModalOpened ||
    workoutPrCheck.historyCountAfterEmpty !== 0 ||
    workoutPrCheck.prKeysAfterEmpty !== 0 ||
    workoutPrCheck.savedWorking !== true ||
    workoutPrCheck.setsDone !== '2/2' ||
    workoutPrCheck.tonnageKg !== 1340 ||
    workoutPrCheck.bestWeight !== 80 ||
    workoutPrCheck.lastWeight !== 80 ||
    workoutPrCheck.lastReps !== 8
  ) {
    throw new Error(`Warmup exclusion / zero-sets guard check failed: ${JSON.stringify(workoutPrCheck)}`);
  }

  // 4. Smart Progressive Overload tiers in getExerciseOverloadHint() (plus Deload -15% & Injury 0.85 preservation)
  const smartOverloadCheck = vm.runInContext(`(() => {
    const origPrs = JSON.parse(JSON.stringify(exercisePrRecords || {}));
    const origDeload = isDeloadWeek;
    const origInj = Array.isArray(selectedInjuries) ? [...selectedInjuries] : [];

    isDeloadWeek = false;
    selectedInjuries = [];
    exercisePrRecords = {
      lateral_raise: { name: 'Dumbbell Lateral Raise', lastWeight: 8, lastReps: 12, bestWeight: 8, best1RM: 11 },
      incline_db_press: { name: 'Incline Dumbbell Press', lastWeight: 24, lastReps: 10, bestWeight: 24, best1RM: 32 },
      bench_press: { name: 'Barbell Bench Press', lastWeight: 80, lastReps: 8, bestWeight: 80, best1RM: 101 }
    };

    const lightHint = getExerciseOverloadHint({ id: 'lateral_raise', name: 'Dumbbell Lateral Raise', reps: '12-15' });
    const mediumHint = getExerciseOverloadHint({ id: 'incline_db_press', name: 'Incline Dumbbell Press', reps: '8-10' });
    const heavyHint = getExerciseOverloadHint({ id: 'bench_press', name: 'Barbell Bench Press', reps: '6-8' });

    // Deload (-15%) preserved
    isDeloadWeek = true;
    const deloadHint = getExerciseOverloadHint({ id: 'bench_press', name: 'Barbell Bench Press', reps: '6-8' });
    isDeloadWeek = false;

    // Injury safety factor (0.85) preserved
    selectedInjuries = ['shoulder_pain'];
    const injuryHint = getExerciseOverloadHint({ id: 'bench_press', name: 'Barbell Bench Press', reps: '6-8' });

    exercisePrRecords = origPrs;
    isDeloadWeek = origDeload;
    selectedInjuries = origInj;
    return { lightHint, mediumHint, heavyHint, deloadHint, injuryHint };
  })()`, vmCtx);
  if (
    smartOverloadCheck.lightHint.nextWeight !== 9 ||
    smartOverloadCheck.lightHint.incrementKg !== 1 ||
    smartOverloadCheck.lightHint.repBonus !== 2 ||
    smartOverloadCheck.mediumHint.nextWeight !== 26 ||
    smartOverloadCheck.mediumHint.incrementKg !== 2 ||
    !smartOverloadCheck.mediumHint.preferRepsFirst ||
    smartOverloadCheck.heavyHint.nextWeight !== 82.5 ||
    smartOverloadCheck.heavyHint.incrementKg !== 2.5 ||
    smartOverloadCheck.deloadHint.nextWeight !== 68 ||
    smartOverloadCheck.injuryHint.nextWeight !== 68 ||
    !smartOverloadCheck.injuryHint.injuryCapped
  ) {
    throw new Error(`Smart progressive overload hint check failed: ${JSON.stringify(smartOverloadCheck)}`);
  }
}

function verifyZIndexCssBuildAndReleaseParity() {
  const html = readFile('index.html');
  const twCss = readFile('assets/css/tailwind.min.css');
  const appCss = readFile('assets/css/app.css');
  const combinedCss = `${twCss}\n${appCss}`;

  // 1. Z-index layering in index.html
  const expectedZ = [
    ['appToastNotification', 'z-[140]'],
    ['workoutCompleteSummaryModal', 'z-[70]'],
    ['dataManagerModal', 'z-[70]'],
    ['customConfirmModal', 'z-[70]'],
    ['appInputPromptModal', 'z-[110]'],
    ['cloudReconciliationModal', 'z-[150]'],
    ['swUpdateToastBanner', 'z-[160]']
  ];
  for (const [id, zCls] of expectedZ) {
    const tagMatch = html.match(new RegExp(`<div[^>]*\\bid="${id}"[^>]*>`));
    if (!tagMatch || !tagMatch[0].includes(zCls)) {
      throw new Error(`Expected #${id} in index.html to include "${zCls}", got: ${tagMatch ? tagMatch[0] : 'missing'}`);
    }
  }

  // 2. Real CSS definitions exist for z-[70], z-[140], and the 6 Tailwind utility classes
  const requiredCssSelectors = [
    ['z-[70]', '.z-\\[70\\]'],
    ['z-[140]', '.z-\\[140\\]'],
    ['text-amber-900/90', '.text-amber-900\\/90'],
    ['text-orange-800/90', '.text-orange-800\\/90'],
    ['md:!block', '.md\\:\\!block'],
    ['md:text-2xl', '.md\\:text-2xl'],
    ['pt-4', '.pt-4'],
    ['py-0.2', '.py-0\\.2']
  ];
  for (const [label, needle] of requiredCssSelectors) {
    if (!combinedCss.includes(needle)) {
      throw new Error(`Missing CSS definition for "${label}" (${needle}) in tailwind.min.css / assets/css/app.css`);
    }
  }

  // 3. scripts/build-assets.js must NOT eagerly require('esbuild') at top level
  const buildScript = readFile('scripts/build-assets.js');
  if (/^\s*const\s+esbuild\s*=\s*require\(['"]esbuild['"]\)/m.test(buildScript)) {
    throw new Error('scripts/build-assets.js must lazy-load esbuild inside build functions so npm run lint works without esbuild');
  }

  // 4. Lazy loaders in storage-sync.js load source JS directly (no assets/dist)
  const storageSyncJs = readFile('js/core/storage-sync.js');
  if (!storageSyncJs.includes('./js/data/workout-programs.js') || !storageSyncJs.includes('./js/modules/pt-analytics.js') || storageSyncJs.includes('./assets/dist/')) {
    throw new Error('js/core/storage-sync.js must lazy-load ./js/data/workout-programs.js and ./js/modules/pt-analytics.js directly without assets/dist');
  }

  // 5. Core source modules contain the latest feature symbols
  const buildCfg = require('./build-assets');
  const combinedSourceJs = buildCfg.JS_MODULE_FILES.map((rel) => readFile(rel)).join('\n');
  for (const sym of ['onToggleLegacyPlaintextCloudOptIn', 'carbHiddenPro', 'deletedProfiles', 'isWarmupSetLog', 'saveCurrentConfigAsCustomMealPreset', 'applyCustomMealPresetById']) {
    if (!combinedSourceJs.includes(sym)) {
      throw new Error(`Core source JS is missing symbol "${sym}"`);
    }
  }
}

function verifyCustomMealPresetsFeature(vmCtx) {
  const html = readFile('index.html');
  for (const id of ['customMealPresetsCard', 'btnSaveCustomMealPreset', 'customMealPresetsGrid', 'customMealPresetsCountBadge', 'todayQuickMealPresetsStrip']) {
    if (!html.includes(`id="${id}"`)) {
      throw new Error(`index.html missing 1-Tap Meal Presets element #${id}`);
    }
  }

  const check = vm.runInContext(`(() => {
    const hasNutritionKey = Array.isArray(PROFILE_SECTION_KEYS.nutrition) && PROFILE_SECTION_KEYS.nutrition.includes('customMealPresets');

    // 1. Legacy profile without customMealPresets -> defaults cleanly to []
    const legacyNorm = normalizeProfileSchema({ clientName: 'Legacy HV', weight: 70 });

    // 2. Object-serialized Firebase list + >8 items + >40-char name normalization
    const oversizedObj = {};
    for (let i = 0; i < 10; i++) {
      oversizedObj['k' + i] = {
        id: 'preset_test_' + i,
        name: 'Combo siêu dài vượt quá bốn mươi ký tự để kiểm tra cắt chuỗi ' + i,
        icon: '🍗',
        updatedAt: 1000 + i,
        config: { dayType: 'training', mealsCount: '4', meatSource1: 'chicken_breast', carbSource1: 'white_rice' }
      };
    }
    const cappedNorm = normalizeCustomMealPresets(oversizedObj);

    // 3. Save, enforce 8-preset limit, 1-tap apply all 15 fields, overwrite, delete
    const setEl = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
    setCurrentCustomMealPresets([], { render: false });
    setEl('dayType', 'training');
    setEl('mealsCount', '5');
    setEl('customWholeEggs', '3');
    setEl('customEggWhites', '6');
    setEl('customWhey', '1');
    setEl('subProteinFixed', 'tofu_150');
    setEl('meatSource1', 'beef_lean');
    setEl('meatSource2', 'salmon');
    setEl('meatSplitRatio', '60');
    setEl('carbSource1', 'oats');
    setEl('carbSource2', 'sweet_potato');
    setEl('veggieTotalSelect', '500');
    setEl('vegSource1', 'broccoli');
    setEl('vegSource2', 'mushroom');
    setEl('fatSourceSelect', 'none');

    const saved1 = saveCurrentConfigAsCustomMealPreset('Ngày tập: Bò + Yến mạch');
    // Mutate form to different values
    setEl('dayType', 'rest');
    setEl('mealsCount', '3');
    setEl('meatSource1', 'pork_lean');
    setEl('carbSource1', 'white_rice');
    setEl('customWholeEggs', '0');
    setEl('fatSourceSelect', 'good_fat');

    const appliedOk = applyCustomMealPresetById(saved1.id);
    const restoredAfterApply = {
      dayType: document.getElementById('dayType').value,
      mealsCount: document.getElementById('mealsCount').value,
      meatSource1: document.getElementById('meatSource1').value,
      carbSource1: document.getElementById('carbSource1').value,
      customWholeEggs: document.getElementById('customWholeEggs').value,
      fatSourceSelect: document.getElementById('fatSourceSelect').value
    };

    // Fill up to 8 presets and verify 9th is blocked
    for (let i = 2; i <= 8; i++) {
      saveCurrentConfigAsCustomMealPreset('Combo ' + i);
    }
    const ninthBlocked = saveCurrentConfigAsCustomMealPreset('Combo 9 vượt giới hạn');
    const countAtCap = getCurrentCustomMealPresets().length;

    // Overwrite saved1 with rest-day config
    setEl('dayType', 'rest');
    setEl('meatSource1', 'pork_lean');
    const overwriteOk = overwriteCustomMealPresetById(saved1.id);
    const updatedSaved1 = getCurrentCustomMealPresets().find((p) => p.id === saved1.id);

    // Delete saved1
    const deleteOk = deleteCustomMealPresetById(saved1.id);
    const countAfterDelete = getCurrentCustomMealPresets().length;

    // 4. Section merge preserves newer nutrition customMealPresets
    const merged = mergeProfileBySectionTimestamps(
      { clientName: 'HV Merge', nutritionUpdatedAt: 9000, customMealPresets: [{ id: 'p_local', name: 'Local Combo', icon: '🍗', updatedAt: 9000, config: { meatSource1: 'chicken_breast' } }] },
      { clientName: 'HV Merge', nutritionUpdatedAt: 2000, customMealPresets: [{ id: 'p_old', name: 'Old Cloud', icon: '🥩', updatedAt: 2000, config: { meatSource1: 'beef_lean' } }] }
    );

    setCurrentCustomMealPresets([], { render: false });

    return {
      hasNutritionKey,
      legacyIsEmptyArray: Array.isArray(legacyNorm.customMealPresets) && legacyNorm.customMealPresets.length === 0,
      cappedCount: cappedNorm.length,
      cappedNameMaxLen: Math.max(...cappedNorm.map((p) => p.name.length)),
      saved1HasAllKeys: saved1 && Object.keys(saved1.config).length === 15,
      appliedOk,
      restoredAfterApply,
      ninthBlocked: ninthBlocked === null,
      countAtCap,
      overwriteOk,
      overwrittenDayType: updatedSaved1?.config?.dayType,
      overwrittenMeat1: updatedSaved1?.config?.meatSource1,
      deleteOk,
      countAfterDelete,
      mergedPresetId: merged.customMealPresets?.[0]?.id
    };
  })()`, vmCtx);

  if (
    !check.hasNutritionKey ||
    !check.legacyIsEmptyArray ||
    check.cappedCount !== 8 ||
    check.cappedNameMaxLen > 40 ||
    !check.saved1HasAllKeys ||
    !check.appliedOk ||
    check.restoredAfterApply.dayType !== 'training' ||
    check.restoredAfterApply.mealsCount !== '5' ||
    check.restoredAfterApply.meatSource1 !== 'beef_lean' ||
    check.restoredAfterApply.carbSource1 !== 'oats' ||
    check.restoredAfterApply.customWholeEggs !== '3' ||
    check.restoredAfterApply.fatSourceSelect !== 'none' ||
    !check.ninthBlocked ||
    check.countAtCap !== 8 ||
    !check.overwriteOk ||
    check.overwrittenDayType !== 'rest' ||
    check.overwrittenMeat1 !== 'pork_lean' ||
    !check.deleteOk ||
    check.countAfterDelete !== 7 ||
    check.mergedPresetId !== 'p_local'
  ) {
    throw new Error(`1-Tap Meal Presets verification failed: ${JSON.stringify(check)}`);
  }
}

(async () => {
  verifyStaticAssets();
  verifyTypographySystem();
  const vmCtx = verifySharedGlobalScope();
  verifyVersionConsistency(vmCtx);
  await verifyAccountPasswordSafety(vmCtx);
  await verifyGroup1LogicAndSyncFixes(vmCtx);
  await verifyGroup2MobileUxFixes(vmCtx);
  await verifyGroup3PwaAndIdbFixes(vmCtx);
  await verifyGroup4CoachingUpgrades(vmCtx);
  await verifyUxPolishRefinements(vmCtx);
  await verifyWorkoutScheduleAnd1RMAutoFill(vmCtx);
  await verifyScheduleRedesignAndRealData(vmCtx);
  await verifyV1390Features(vmCtx);
  await verifyCbumPbFst7AndRestAudit(vmCtx);
  await verifyHtmlHandlersAndUiIntegrity(vmCtx);
  await verifyPwaBuildStorageQueueAndSecurity(vmCtx);
  await verifyNutritionAndWorkoutEngineLogic(vmCtx);
  verifyZIndexCssBuildAndReleaseParity();
  verifyCustomMealPresetsFeature(vmCtx);
  console.log('Global-scope, static asset, typography, version, password safety, Groups 1-4, 5 UX refinements, 1RM auto-fill, real-data schedule, v13.9.0, CBum Powerbuilding x FST-7, HTML/UI integrity, PWA/Build/Storage/Mutex/Security, Sports Nutrition/Workout Engine, v13.12.x Release Parity & v13.13.0 1-Tap Meal Presets verification passed.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});


