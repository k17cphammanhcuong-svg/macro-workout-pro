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

(async () => {
  verifyStaticAssets();
  const vmCtx = verifySharedGlobalScope();
  verifyVersionConsistency(vmCtx);
  await verifyAccountPasswordSafety(vmCtx);
  await verifyGroup1LogicAndSyncFixes(vmCtx);
  await verifyGroup2MobileUxFixes(vmCtx);
  await verifyGroup3PwaAndIdbFixes(vmCtx);
  await verifyGroup4CoachingUpgrades(vmCtx);
  await verifyUxPolishRefinements(vmCtx);
  console.log('Global-scope, static asset, version, password safety, Groups 1-4 & 5 UX refinements verification passed.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
