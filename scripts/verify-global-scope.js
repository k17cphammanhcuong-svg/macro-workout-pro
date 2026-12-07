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

const { JS_MODULE_FILES, ALL_SOURCE_MODULE_FILES } = require('./build-assets');

function verifySharedGlobalScope(mode = 'bundle') {
  const html = readFile('index.html');
  const htmlScripts = [...html.matchAll(/<script[^>]*\bsrc="(\.\/(?:js|assets\/dist)\/[^"?#]+)(?:[?#][^"]*)?"[^>]*><\/script>/gi)]
    .map((m) => m[1].replace(/^\.\//, ''));
  const scriptSrcs = mode === 'sources'
    ? ALL_SOURCE_MODULE_FILES
    : (mode === 'core'
        ? htmlScripts
        : [...htmlScripts, 'assets/dist/workout-programs.min.js', 'assets/dist/pt-admin.min.js']);

  if (scriptSrcs.length === 0) {
    throw new Error(`No app script tags found for mode=${mode}`);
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

async function verifyAccountPasswordSafety(ctx) {
  // 1. sanitizeUserAccountsForCloud must NEVER strip passwords
  const sanitized = vm.runInContext(`sanitizeUserAccountsForCloud([
    { username: 'pt_nam', password: 'ptSecret99', role: 'pt' },
    { username: 'hv_an', password: 'hvSecret88', role: 'member' }
  ])`, ctx);
  if (sanitized[0]?.password !== 'ptSecret99' || sanitized[1]?.password !== 'hvSecret88') {
    throw new Error('sanitizeUserAccountsForCloud() stripped or mutated account passwords');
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

  // 6. After initial Cloud fetch succeeds, pushAllDataToCloud merges remote passwords & uses PATCH (never PUT)
  let capturedMethod = '';
  let capturedBody = null;
  ctx.fetch = async (_url, opts) => {
    const method = (opts && opts.method) || 'GET';
    if (method === 'GET') {
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({
          userAccounts: [
            { username: 'cuong8000', password: 'adminRealPwd', role: 'admin' },
            { username: 'pt_nam', password: 'ptCloudPwd77', role: 'pt' }
          ]
        })
      };
    }
    capturedMethod = method;
    capturedBody = JSON.parse(opts.body);
    return { ok: true, status: 200, text: async () => '{}' };
  };
  vm.runInContext(`
    resetInitialCloudFetchState();
    userAccounts = [{ username: 'pt_nam', displayName: 'PT Nam Edited', role: 'pt' }];
  `, ctx);
  const pushedOk = await vm.runInContext(`pushAllDataToCloud(false, { onlyAccounts: true })`, ctx);
  ctx.fetch = origFetch;

  if (!pushedOk || capturedMethod !== 'PATCH') {
    throw new Error(`Expected PATCH after initial fetch, got pushedOk=${pushedOk}, method=${capturedMethod}`);
  }
  const pushedPt = (capturedBody?.userAccounts || []).find((a) => a.username === 'pt_nam');
  if (!pushedPt || pushedPt.password !== 'ptCloudPwd77') {
    throw new Error('pushAllDataToCloud() failed to preserve remote password during PATCH merge');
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
  // 1. Verify modular source files exist on disk and compiled dist bundles are wired in index.html & sw.js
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
  }
  for (const distAsset of ['assets/dist/app.min.js', 'assets/dist/app.min.css']) {
    assertExists(distAsset, 'verifyV1390Features');
    if (!indexHtml.includes(`./${distAsset}`)) {
      throw new Error(`index.html missing compiled bundle "./${distAsset}"`);
    }
    if (!swJs.includes(`./${distAsset}`)) {
      throw new Error(`sw.js PRECACHE_ASSETS missing compiled bundle "./${distAsset}"`);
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

async function verifyP0SecurityHardening() {
  // 1. Ensure zero hardcoded default passwords/sample credentials remain in client source
  const authSrc = readFile('js/modules/auth-accounts.js');
  if (authSrc.includes('cuong8001a') || authSrc.includes('hocvien01')) {
    throw new Error('Hardcoded default credentials (cuong8001a / hocvien01) must not exist in js/modules/auth-accounts.js');
  }

  // 2. Verify server.js sets baseline HTTP security headers
  const serverSrc = readFile('server.js');
  for (const hdr of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy']) {
    if (!serverSrc.includes(hdr)) {
      throw new Error(`server.js is missing security header "${hdr}"`);
    }
  }

  // 3. Fresh VM checks: strict Firebase Auth defaults to ON, no seeded default passwords, first-run admin setup
  const freshVm = verifySharedGlobalScope();
  const authChecks = await vm.runInContext(`(async () => {
    // Default strict mode must be ON when localStorage has no explicit override
    const defaultStrictFlag = firebaseAuthStrictMode;

    // ensureDefaultAccountsIntegrity must NOT inject any hardcoded password
    userAccounts = [];
    firebaseWebApiKey = '';
    cloudEndpointUrl = '';
    ensureDefaultAccountsIntegrity();
    const accountsAfterEmptyIntegrity = userAccounts.length;
    const needsSetupWhenEmpty = needsFirstRunAdminSetup();

    // When Firebase Web API Key is configured, Strict No-Plaintext Auth activates automatically
    firebaseWebApiKey = 'AIzaSyFakeTestKey12345';
    const strictActiveWithKey = isStrictFirebaseAuthActive();
    const sanitizedStrict = sanitizeUserAccountsForCloud([
      { username: 'pt_nam', password: 'plaintextShouldBeStripped', role: 'pt' }
    ]);

    // First-run setup rejects weak (<8 char) password and accepts strong (>=8 char) password
    firebaseWebApiKey = '';
    document.getElementById('setupAdminUsername').value = 'coach_owner';
    document.getElementById('setupAdminDisplayName').value = 'Coach Owner';
    document.getElementById('setupAdminPassword').value = 'short7';
    document.getElementById('setupAdminPasswordConfirm').value = 'short7';
    const weakRejected = await handleFirstRunAdminSetup();

    document.getElementById('setupAdminPassword').value = 'StrongPass!2026';
    document.getElementById('setupAdminPasswordConfirm').value = 'StrongPass!2026';
    const strongAccepted = await handleFirstRunAdminSetup();
    const needsSetupAfter = needsFirstRunAdminSetup();

    // Turning off rememberMe removes Firebase tokens from localStorage while keeping sessionStorage
    localStorage.setItem('macro_fb_id_token', 'tok-123');
    localStorage.setItem('macro_fb_refresh_token', 'ref-123');
    persistCurrentUserSession({ username: 'coach_owner', role: 'admin', actualRole: 'admin' }, false);
    const localTokenAfterNoRemember = localStorage.getItem('macro_fb_id_token');
    const localRefreshAfterNoRemember = localStorage.getItem('macro_fb_refresh_token');

    return {
      defaultStrictFlag,
      accountsAfterEmptyIntegrity,
      needsSetupWhenEmpty,
      strictActiveWithKey,
      strictStrippedPwd: !('password' in (sanitizedStrict[0] || {})) && sanitizedStrict[0]?.authManagedByFirebase === true,
      weakRejected,
      strongAccepted,
      needsSetupAfter,
      localTokenAfterNoRemember,
      localRefreshAfterNoRemember
    };
  })()`, freshVm);

  if (!authChecks.defaultStrictFlag || !authChecks.strictActiveWithKey || !authChecks.strictStrippedPwd) {
    throw new Error(`Strict Firebase Auth default-on check failed: ${JSON.stringify(authChecks)}`);
  }
  if (authChecks.accountsAfterEmptyIntegrity !== 0 || !authChecks.needsSetupWhenEmpty) {
    throw new Error(`ensureDefaultAccountsIntegrity() unexpectedly seeded accounts: ${JSON.stringify(authChecks)}`);
  }
  if (authChecks.weakRejected !== false || authChecks.strongAccepted !== true || authChecks.needsSetupAfter !== false) {
    throw new Error(`First-run local admin setup check failed: ${JSON.stringify(authChecks)}`);
  }
  if (authChecks.localTokenAfterNoRemember !== null || authChecks.localRefreshAfterNoRemember !== null) {
    throw new Error(`persistCurrentUserSession(..., false) leaked Firebase tokens in localStorage: ${JSON.stringify(authChecks)}`);
  }

  // 4. XSS & inline onclick attribute breakout neutralization checks
  const xssRes = vm.runInContext(`(() => {
    const payload = 'HV" onmouseover="alert(1)\\'<img src=x onerror=alert(2)>';
    const escHtml = escapeHtml(payload);
    const escJsAttr = escapeJsAttrArg(payload);

    currentUser = { username: 'coach_owner', role: 'admin', actualRole: 'admin' };
    saveProfilesSafe({
      [payload]: {
        clientName: payload,
        ownerPt: 'coach_owner',
        coachReviewNote: payload,
        ptPackage: { totalSessions: 12, usedSessions: 10, attendanceLog: [] }
      }
    });

    // PT Roster (table + mobile cards)
    renderPtRosterTableUI();
    const rosterHtml = document.getElementById('ptRosterTableBody').innerHTML + document.getElementById('ptRosterMobileCards').innerHTML;

    // Quick Student Picker
    document.getElementById('quickStudentSearchInput').value = '';
    renderQuickStudentPickerList();
    const pickerHtml = document.getElementById('quickStudentPickerList').innerHTML;

    // Audit Logs
    studentAuditLogs = [{
      studentName: payload,
      actionType: 'save_profile',
      timeDisplay: payload,
      summary: payload,
      actorName: payload,
      actorRole: payload,
      details: { changes: [payload] }
    }];
    renderAuditLogsUI();
    const auditHtml = document.getElementById('auditLogsListContainer').innerHTML;

    // Pain History
    painHistoryLogs = [{ date: payload, vas: 7, area: payload, note: payload }];
    renderPainHistoryLogsUI();
    const painHtml = document.getElementById('painHistoryLogList').innerHTML;

    // Current Day Workout (exercise name, muscle, note, RPE chip)
    currentSelectedDay = 'mon';
    weeklyWorkoutPlan = {
      mon: {
        title: payload,
        items: [{
          id: 'bench_press',
          name: payload,
          muscle: payload,
          sets: 3,
          reps: payload,
          note: 'RPE 8 ' + payload,
          rest: 60,
          setLogs: [{ weight: payload, reps: payload, done: false }]
        }]
      }
    };
    document.getElementById('workoutDayTableBody').children = [];
    document.getElementById('workoutDayCardsContainer').children = [];
    renderCurrentDayWorkout();
    const wkHtml = (document.getElementById('workoutDayTableBody').children[0]?.innerHTML || '') +
      (document.getElementById('workoutDayCardsContainer').children[0]?.innerHTML || '');

    const combined = [rosterHtml, pickerHtml, auditHtml, painHtml, wkHtml].join('\\n');
    return {
      escHtmlClean: !escHtml.includes('<') && !escHtml.includes('"') && !escHtml.includes("'"),
      escJsAttrClean: !escJsAttr.includes('<') && !escJsAttr.includes('"') && !escJsAttr.includes("'"),
      hasRawImgTag: combined.includes('<img'),
      hasAttrBreakout: combined.includes('" onmouseover="')
    };
  })()`, freshVm);

  if (!xssRes.escHtmlClean || !xssRes.escJsAttrClean || xssRes.hasRawImgTag || xssRes.hasAttrBreakout) {
    throw new Error(`P0 XSS neutralization failed: ${JSON.stringify(xssRes)}`);
  }
}

async function verifyP1StabilityAndPerfFixes(vmCtx) {
  // 1. SW install handler must NOT call self.skipWaiting() unconditionally (must wait for SKIP_WAITING message)
  const swSrc = readFile('sw.js');
  const installMatch = swSrc.match(/self\.addEventListener\('install'[\s\S]*?\n\}\);/);
  if (!installMatch || installMatch[0].includes('skipWaiting')) {
    throw new Error('sw.js install handler must not call self.skipWaiting() unconditionally (wait for SKIP_WAITING message)');
  }
  if (!swSrc.includes("event.data.type === 'SKIP_WAITING'") || !swSrc.includes('self.skipWaiting()')) {
    throw new Error('sw.js must still honor explicit SKIP_WAITING message');
  }

  // 2. index.html guards controllerchange against unsaved changes, has no stale v13.6.6 badges, and lazy-loads html2canvas
  const htmlSrc = readFile('index.html');
  if (!htmlSrc.includes('hasUnsavedProfileChangesNow') || !htmlSrc.includes('userRequestedSwUpdate')) {
    throw new Error('index.html SW controllerchange handler must guard against reloading with unsaved changes');
  }
  if (htmlSrc.includes('v13.6.6')) {
    throw new Error('index.html still contains stale v13.6.6 fallback badges');
  }
  if (htmlSrc.includes('<script src="./assets/vendor/html2canvas.min.js">')) {
    throw new Error('index.html should lazy-load html2canvas.min.js instead of blocking startup with a synchronous script tag');
  }
  if (!swSrc.includes('./assets/vendor/html2canvas.min.js')) {
    throw new Error('sw.js PRECACHE_ASSETS must still precache ./assets/vendor/html2canvas.min.js for offline exports');
  }
  if (vm.runInContext('typeof ensureHtml2CanvasLoaded', vmCtx) !== 'function') {
    throw new Error('ensureHtml2CanvasLoaded() must be defined in global scope');
  }

  // 3. Static exercise catalog has zero duplicate IDs and zero 1RM ratio conflicts with EXERCISE_1RM_LOOKUP
  const staticSrc = readFile('js/data/static-data.js');
  const libMatch = staticSrc.match(/const EXERCISE_LIBRARY = \[([\s\S]*?)\];/);
  const addMatch = staticSrc.match(/const EXCEL_ADDITIONAL_EXERCISES = \[([\s\S]*?)\];/);
  const libIds = [...libMatch[1].matchAll(/id:\s*'([^']+)'/g)].map(m => m[1]);
  const addIds = [...addMatch[1].matchAll(/id:\s*'([^']+)'/g)].map(m => m[1]);
  const overlap = addIds.filter(id => libIds.includes(id));
  if (overlap.length > 0) {
    throw new Error(`EXCEL_ADDITIONAL_EXERCISES contains duplicate IDs already in EXERCISE_LIBRARY: ${overlap.join(', ')}`);
  }

  const ratioConflicts = vm.runInContext(`(() => {
    const out = [];
    for (const ex of EXERCISE_LIBRARY) {
      const lk = EXERCISE_1RM_LOOKUP[ex.id];
      if (lk && ex.rmRatio !== undefined && (ex.rmRatio !== lk.ratio || (ex.rmRef && ex.rmRef !== lk.ref))) {
        out.push(ex.id);
      }
    }
    return out;
  })()`, vmCtx);
  if (ratioConflicts.length > 0) {
    throw new Error(`EXERCISE_LIBRARY has 1RM ratio/ref conflicts with EXERCISE_1RM_LOOKUP: ${ratioConflicts.join(', ')}`);
  }
}

async function verifyP2ArchitectureAndBuild() {
  // 1. Verify no HTMLElement.prototype monkey-patching or global function overwrite hacks remain in js/app.js
  const appSrc = readFile('js/app.js');
  if (appSrc.includes('HTMLElement.prototype[')) {
    throw new Error('js/app.js must not monkey-patch HTMLElement.prototype');
  }
  if (appSrc.includes('switchMainTab = function') || appSrc.includes('applyMemberSimpleModeUI = function')) {
    throw new Error('js/app.js must not overwrite switchMainTab or applyMemberSimpleModeUI at runtime');
  }

  // 2. Verify tailwind.config.js includes Plus Jakarta Sans and tailwind.input.css exists
  assertExists('assets/css/tailwind.input.css', 'verifyP2ArchitectureAndBuild');
  const twCfg = readFile('tailwind.config.js');
  if (!twCfg.includes('Plus Jakarta Sans')) {
    throw new Error('tailwind.config.js fontFamily.sans must include "Plus Jakarta Sans"');
  }

  // 3. Verify compiled dist bundles are smaller than raw sources and load cleanly in both source and bundle modes
  const rawJsBytes = JS_MODULE_FILES.reduce((sum, rel) => sum + fs.statSync(path.join(ROOT, rel)).size, 0);
  const minJsBytes = fs.statSync(path.join(ROOT, 'assets/dist/app.min.js')).size;
  if (minJsBytes >= rawJsBytes) {
    throw new Error(`assets/dist/app.min.js (${minJsBytes}B) is not smaller than raw JS sources (${rawJsBytes}B)`);
  }
  const rawCssBytes = fs.statSync(path.join(ROOT, 'assets/css/app.css')).size;
  const minCssBytes = fs.statSync(path.join(ROOT, 'assets/dist/app.min.css')).size;
  if (minCssBytes >= rawCssBytes) {
    throw new Error(`assets/dist/app.min.css (${minCssBytes}B) is not smaller than raw app.css (${rawCssBytes}B)`);
  }

  // Verify raw modular sources also boot cleanly in shared global scope
  verifySharedGlobalScope('sources');
}

async function verifyMealCheckoffCloudSyncFix() {
  const freshVm = verifySharedGlobalScope('bundle');
  const res = await vm.runInContext(`(async () => {
    currentUser = { username: 'coach_owner', role: 'admin', actualRole: 'admin' };
    cloudEndpointUrl = 'https://mock-rtdb.firebasedatabase.app/';
    firebaseWebApiKey = '';
    hasCompletedInitialCloudFetch = true;

    const todayIso = getTodayLocalISODate();
    let remoteProfile = {
      clientName: 'HV BuaAn',
      ownerPt: 'coach_owner',
      weight: 70,
      mealsCount: 4,
      todayCheckedMeals: [],
      todayCheckedMealsDate: todayIso,
      nutritionUpdatedAt: Date.now() - 5000,
      updatedAt: new Date(Date.now() - 5000).toISOString()
    };

    // Mock Firebase GET/PATCH
    fetch = async (url, opts) => {
      const method = (opts && opts.method) || 'GET';
      if (method === 'GET') {
        return { ok: true, status: 200, text: async () => JSON.stringify(remoteProfile) };
      }
      const patch = JSON.parse(opts.body || '{}');
      remoteProfile = { ...remoteProfile, ...patch };
      return { ok: true, status: 200, text: async () => JSON.stringify(patch) };
    };

    document.getElementById('clientName').value = 'HV BuaAn';
    document.getElementById('profileList').value = 'HV BuaAn';
    document.getElementById('mealsCount').value = '4';
    saveProfilesSafe({ 'HV BuaAn': JSON.parse(JSON.stringify(remoteProfile)) });
    setTodayCheckedMeals([]);

    // Sequentially check Meal 1 -> Cloud sync -> Meal 2 -> Cloud sync -> Meal 3 -> Cloud sync -> Meal 4 -> Cloud sync
    const progression = [];
    for (let idx = 0; idx < 4; idx++) {
      toggleMealChecked(idx);
      await pushAllDataToCloud(false, {
        onlyCurrentProfile: true,
        clientName: 'HV BuaAn',
        changedSections: ['nutrition', 'workout']
      });
      progression.push({
        idx,
        local: getTodayCheckedMeals(),
        remote: remoteProfile.todayCheckedMeals,
        remoteSection: remoteProfile.sections?.nutrition?.todayCheckedMeals
      });
    }

    // Verify collectCurrentScreenState returns stamped nutritionUpdatedAt + synchronized sections
    const screenState = collectCurrentScreenState();
    const screenHasStampedSection = Number(screenState.nutritionUpdatedAt) > 0
      && Array.isArray(screenState.sections?.nutrition?.todayCheckedMeals)
      && screenState.sections.nutrition.todayCheckedMeals.length === 4;

    // Verify Firebase object-array normalization & yesterday date isolation
    const normObjMeals = normalizeCheckedMealsList({ '0': 0, '1': '2', '2': 2, '3': 'bad' });
    applyStateToScreen({
      clientName: 'HV BuaAn',
      todayCheckedMeals: [0, 1],
      todayCheckedMealsDate: '2020-01-01'
    });
    const afterYesterdayProfile = getTodayCheckedMeals();

    return { progression, screenHasStampedSection, normObjMeals, afterYesterdayProfile };
  })()`, freshVm);

  const expectedSteps = [[0], [0, 1], [0, 1, 2], [0, 1, 2, 3]];
  res.progression.forEach((step, i) => {
    const exp = JSON.stringify(expectedSteps[i]);
    if (JSON.stringify(step.local) !== exp || JSON.stringify(step.remote) !== exp || JSON.stringify(step.remoteSection) !== exp) {
      throw new Error(`Meal check-off Cloud sync failed at step ${i + 1}: ${JSON.stringify(step)}`);
    }
  });
  if (!res.screenHasStampedSection) {
    throw new Error(`collectCurrentScreenState() did not return stamped sections: ${JSON.stringify(res)}`);
  }
  if (JSON.stringify(res.normObjMeals) !== '[0,2]' || res.afterYesterdayProfile.length !== 0) {
    throw new Error(`normalizeCheckedMealsList or yesterday date guard failed: ${JSON.stringify(res)}`);
  }
}

async function verifyPhase1WhiteLabelAndStreamlining() {
  // 1. Ensure no executable hardcoded 'cuong8000' remains outside js/config/brand-config.js
  const moduleFilesToScan = [
    'js/core/storage-sync.js',
    'js/modules/auth-accounts.js',
    'js/modules/pt-analytics.js',
    'js/modules/charts-photos.js',
    'js/modules/gym-companion.js',
    'js/modules/workout-engine.js',
    'js/modules/nutrition-macros.js',
    'js/modules/focus-workout.js',
    'js/app.js'
  ];
  for (const rel of moduleFilesToScan) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const codeLines = code.split(/\r?\n/).filter((line) => !/^\s*\/\//.test(line));
    if (codeLines.some((line) => line.includes("'cuong8000'") || line.includes('"cuong8000"'))) {
      throw new Error(`Hardcoded 'cuong8000' literal found outside brand-config.js in ${rel}`);
    }
  }

  // 2. Verify centralized brand config, consolidated SUB_TAB_CONFIG (13 content + 3 settings = 16), legacy aliases & Quick Onboard
  const freshVm = verifySharedGlobalScope('bundle');
  const res = await vm.runInContext(`(async () => {
    const brandSnap = {
      appName: getBrandAppName(),
      rootAdmin: getDefaultRootAdminUsername(),
      signature: getBrandCoachSignature(),
      cloudUrl: getDefaultCloudEndpointUrl(),
      translateDefault: isBrandFeatureEnabled('enableGoogleTranslate'),
      voiceDefault: isBrandFeatureEnabled('enableVoiceInput'),
      familyDefault: isBrandFeatureEnabled('enableFamilyMealPrep'),
      loginCloudDefault: isBrandFeatureEnabled('showCloudConfigOnLogin')
    };

    applyBrandConfigToDom();
    const hiddenByDefault = {
      langBtn: document.getElementById('btnLangToggle').classList.contains('hidden'),
      menuLangBtn: document.getElementById('btnMenuLangToggle').classList.contains('hidden'),
      voiceBtn: document.getElementById('btnVoiceLogNextSet').classList.contains('hidden'),
      familyBar: document.getElementById('familyMealPrepControlBar').classList.contains('hidden')
    };

    const subTabCounts = {};
    let contentSubTabsTotal = 0;
    Object.keys(SUB_TAB_CONFIG).forEach((t) => {
      const len = SUB_TAB_CONFIG[t].items.length;
      subTabCounts[t] = len;
      if (t !== 'settings') contentSubTabsTotal += len;
    });

    const aliasChecks = {
      n1: resolveSubTabKey('nutrition', 'n1'),
      w3: resolveSubTabKey('workout', 'w3'),
      c3: resolveSubTabKey('cost', 'c3'),
      a7: resolveSubTabKey('analytics', 'a7'),
      a5: resolveSubTabKey('analytics', 'a5'),
      s2: resolveSubTabKey('settings', 's2')
    };

    // Quick Onboard Client workflow test
    currentUser = { username: 'admin_pt', role: 'admin', actualRole: 'admin' };
    cloudEndpointUrl = '';
    firebaseApiKey = '';
    openQuickOnboardClientModal();
    document.getElementById('qoClientName').value = 'Anh Tuấn Test';
    onQuickOnboardNameInput();
    const autoSlugUser = document.getElementById('qoUsername').value;
    document.getElementById('qoPassword').value = 'TestPass99';
    document.getElementById('qoGoal').value = '-300';
    document.getElementById('qoWorkoutTpl').value = 'ul';
    document.getElementById('qoPackageSessions').value = '18';
    await submitQuickOnboardClient({ preventDefault() {} });

    const profs = getProfiles();
    const createdProf = profs['Anh Tuấn Test'];
    const createdAcc = userAccounts.find((a) => a.username === autoSlugUser);
    const zaloWelcome = document.getElementById('quickOnboardZaloMessage').value || '';

    return {
      brandSnap,
      hiddenByDefault,
      subTabCounts,
      contentSubTabsTotal,
      aliasChecks,
      autoSlugUser,
      hasCreatedProfile: !!createdProf,
      createdPkgTotal: createdProf?.ptPackage?.totalSessions,
      hasCreatedAcc: !!createdAcc && createdAcc.role === 'member' && createdAcc.assignedProfile === 'Anh Tuấn Test',
      zaloHasClient: zaloWelcome.includes('Anh Tuấn Test'),
      zaloHasUser: zaloWelcome.includes(autoSlugUser),
      zaloNoApiKeyLeak: !zaloWelcome.includes('AIza')
    };
  })()`, freshVm);

  if (!res.brandSnap.appName || !res.brandSnap.rootAdmin || res.brandSnap.translateDefault || res.brandSnap.voiceDefault || res.brandSnap.familyDefault) {
    throw new Error(`Phase 1 brand-config defaults invalid: ${JSON.stringify(res.brandSnap)}`);
  }
  if (!res.hiddenByDefault.langBtn || !res.hiddenByDefault.menuLangBtn || !res.hiddenByDefault.voiceBtn || !res.hiddenByDefault.familyBar) {
    throw new Error(`Phase 1 applyBrandConfigToDom failed to hide secondary controls: ${JSON.stringify(res.hiddenByDefault)}`);
  }
  if (res.contentSubTabsTotal !== 13 || res.subTabCounts.settings !== 3) {
    throw new Error(`Phase 1 SUB_TAB_CONFIG expected 13 content + 3 settings sub-tabs, got: ${JSON.stringify(res.subTabCounts)}`);
  }
  if (
    res.aliasChecks.n1 !== 'n_setup' ||
    res.aliasChecks.w3 !== 'w_tools' ||
    res.aliasChecks.c3 !== 'c1' ||
    res.aliasChecks.a7 !== 'a1' ||
    res.aliasChecks.a5 !== 'a4' ||
    res.aliasChecks.s2 !== 's3'
  ) {
    throw new Error(`Phase 1 SUB_TAB_LEGACY_ALIASES mismatch: ${JSON.stringify(res.aliasChecks)}`);
  }
  if (!res.hasCreatedProfile || res.createdPkgTotal !== 18 || !res.hasCreatedAcc || !res.zaloHasClient || !res.zaloHasUser || !res.zaloNoApiKeyLeak) {
    throw new Error(`Phase 1 Quick Onboard Client workflow failed: ${JSON.stringify(res)}`);
  }
}

async function verifyPack2CodeSplittingAndLazyLoading() {
  const html = readFile('index.html');
  if (/<script[^>]+chart\.umd\.min\.js/i.test(html)) {
    throw new Error('chart.umd.min.js must be lazy-loaded, not included synchronously in index.html');
  }
  if (/<script[^>]+pt-admin\.min\.js/i.test(html) || /<script[^>]+workout-programs\.min\.js/i.test(html)) {
    throw new Error('pt-admin.min.js and workout-programs.min.js must be lazy-loaded, not included synchronously in index.html');
  }

  assertExists('assets/dist/app.min.js', 'Pack 2 core bundle');
  assertExists('assets/dist/pt-admin.min.js', 'Pack 2 lazy PT/Admin bundle');
  assertExists('assets/dist/workout-programs.min.js', 'Pack 2 lazy workout programs bundle');

  const coreBytes = fs.statSync(path.join(ROOT, 'assets/dist/app.min.js')).size;
  const ptBytes = fs.statSync(path.join(ROOT, 'assets/dist/pt-admin.min.js')).size;
  const progBytes = fs.statSync(path.join(ROOT, 'assets/dist/workout-programs.min.js')).size;
  if (ptBytes < 30 * 1024 || progBytes < 50 * 1024) {
    throw new Error(`Expected substantial lazy chunks, got pt=${ptBytes}B, prog=${progBytes}B`);
  }

  // Verify Student core bundle boots cleanly WITHOUT pt-admin.min.js, workout-programs.min.js, or Chart.js
  const coreVm = verifySharedGlobalScope('core');
  const coreCheck = vm.runInContext(`
    const hasPtAnalytics = typeof renderPtCommandCenterUI === 'function';
    const hasMemberLock = typeof isProfileLockedForMember === 'function' && typeof enforceMemberAccountLockOverlay === 'function';
    const hasActivityPush = typeof pushRealtimeActivityFeedEvent === 'function';
    const hasLazyLoaders = typeof ensureChartJsLoaded === 'function'
      && typeof ensureWorkoutProgramsLoaded === 'function'
      && typeof ensurePtAdminBundleLoaded === 'function';
    const initialProgKeys = Object.keys(EXCEL_WORKOUT_PROGRAMS || {}).length;
    JSON.stringify({ hasPtAnalytics, hasMemberLock, hasActivityPush, hasLazyLoaders, initialProgKeys });
  `, coreVm);
  const parsed = JSON.parse(coreCheck);
  if (parsed.hasPtAnalytics || !parsed.hasMemberLock || !parsed.hasActivityPush || !parsed.hasLazyLoaders || parsed.initialProgKeys !== 0) {
    throw new Error(`Pack 2 core-only isolation check failed: ${coreCheck}`);
  }
  console.log(
    `Pack 2 code-split verified: core=${(coreBytes / 1024).toFixed(1)}KB, lazy pt-admin=${(ptBytes / 1024).toFixed(1)}KB, lazy workout-programs=${(progBytes / 1024).toFixed(1)}KB, lazy Chart.js=202KB.`
  );
}

async function verifyPtAccountPermissionHardening() {
  const html = readFile('index.html');
  if (!html.includes('"pts": {') || !html.includes("root.child('pts/' + auth.uid).exists()")) {
    throw new Error('index.html Firebase RTDB Security Rules must include /pts/{uid} authorization branch');
  }

  const freshVm = verifySharedGlobalScope('bundle');
  const res = await vm.runInContext(`(async () => {
    // 1. PT role UI hides #newAccRole completely and shows fixed member badge + correct Today shortcut
    currentUser = { username: 'pt_nam', displayName: 'PT Nam', role: 'pt', actualRole: 'pt' };
    applyRolePermissionsUI();
    renderAccountsTableUI();
    const roleSelectHiddenForPt = document.getElementById('newAccRole').classList.contains('hidden');
    const fixedBadgeVisibleForPt = !document.getElementById('newAccRoleFixedMemberBadge').classList.contains('hidden');
    const ptShortcutLabel = document.getElementById('btnTodayPtSettingsShortcut').innerText;

    // 2. Cloud merge protection: PT cannot overwrite or delete Admin or another PT's account, and cannot smuggle admin/pt role
    const remoteList = [
      { username: 'cuong8000', role: 'admin', displayName: 'Root Admin' },
      { username: 'pt_other', role: 'pt', displayName: 'PT Other' },
      { username: 'hv_minh', role: 'member', ownerPt: 'pt_other', displayName: 'HV của PT khác' },
      { username: 'pt_nam', role: 'pt', displayName: 'PT Nam' }
    ];
    const maliciousLocal = [
      { username: 'hv_minh', role: 'member', ownerPt: 'pt_nam', displayName: 'HIJACKED' },
      { username: 'rogue_admin', role: 'admin', displayName: 'Fake Admin' }
    ];
    const merged = mergeAccountsListsPreservingPasswords(maliciousLocal, remoteList, {
      preferRemote: false,
      allowDeletions: true,
      deletedUsernames: ['cuong8000', 'pt_other', 'hv_minh']
    });
    const adminPreserved = merged.some(a => a.username === 'cuong8000' && a.role === 'admin');
    const otherPtPreserved = merged.some(a => a.username === 'pt_other' && a.role === 'pt');
    const otherClientUnchanged = merged.some(a => a.username === 'hv_minh' && a.ownerPt === 'pt_other' && a.displayName === 'HV của PT khác');
    const rogueClamped = merged.some(a => a.username === 'rogue_admin' && a.role === 'member' && a.ownerPt === 'pt_nam');

    // 3. Remote duplicate check blocks PT from reusing another PT's student username even when local userAccounts is filtered
    userAccounts = [{ username: 'pt_nam', role: 'pt' }];
    cloudEndpointUrl = 'https://mock-test-default-rtdb.asia-southeast1.firebasedatabase.app/';
    fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(remoteList)
    });
    const remoteDupErr = await checkCloudAccountDuplicateForCoach('hv_minh', '');
    const remoteUniqueErr = await checkCloudAccountDuplicateForCoach('hv_brand_new_99', '');

    // 4. Member calling submitQuickOnboardClient must be blocked by assertPermission
    currentUser = { username: 'hv_test', role: 'member', actualRole: 'member' };
    let memberBlocked = false;
    try {
      await submitQuickOnboardClient({ preventDefault() {} });
    } catch (e) {
      memberBlocked = String(e.message || '').includes('Forbidden');
    }

    return {
      roleSelectHiddenForPt,
      fixedBadgeVisibleForPt,
      ptShortcutLabel,
      adminPreserved,
      otherPtPreserved,
      otherClientUnchanged,
      rogueClamped,
      hasRemoteDupErr: Boolean(remoteDupErr),
      remoteUniqueOk: remoteUniqueErr === null,
      memberBlocked
    };
  })()`, freshVm);

  if (!res.roleSelectHiddenForPt || !res.fixedBadgeVisibleForPt || res.ptShortcutLabel !== '👤 Tài khoản HV') {
    throw new Error(`PT role UI isolation check failed: ${JSON.stringify(res)}`);
  }
  if (!res.adminPreserved || !res.otherPtPreserved || !res.otherClientUnchanged || !res.rogueClamped) {
    throw new Error(`PT Cloud merge ownership protection failed: ${JSON.stringify(res)}`);
  }
  if (!res.hasRemoteDupErr || !res.remoteUniqueOk || !res.memberBlocked) {
    throw new Error(`PT duplicate check or member permission block failed: ${JSON.stringify(res)}`);
  }
}

(async () => {
  verifyStaticAssets();
  verifyTypographySystem();
  const vmCtx = verifySharedGlobalScope('bundle');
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
  await verifyP0SecurityHardening();
  await verifyP1StabilityAndPerfFixes(vmCtx);
  await verifyP2ArchitectureAndBuild();
  await verifyMealCheckoffCloudSyncFix();
  await verifyPhase1WhiteLabelAndStreamlining();
  await verifyPack2CodeSplittingAndLazyLoading();
  await verifyPtAccountPermissionHardening();
  console.log('Global-scope (core + bundle + sources), static assets, typography, version, password safety, Groups 1-4, 5 UX refinements, 1RM auto-fill, real-data schedule, v13.9.0, P0 security, P1 stability/perf, P2 architecture/build, meal check-off Cloud sync, Phase 1 white-label, Pack 2 code-splitting & PT account permission hardening verification passed.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
