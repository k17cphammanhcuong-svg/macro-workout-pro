'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const { chromium } = require('playwright-core');

const ROOT = path.resolve(__dirname, '..');
const TEST_PORT = Number(process.env.E2E_PORT) || 3456;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return '';
}

function waitForServer(url, timeoutMs = 10000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      http.get(url, (res) => {
        res.resume();
        resolve(res.headers);
      }).on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Server did not respond at ${url} within ${timeoutMs}ms`));
        } else {
          setTimeout(attempt, 150);
        }
      });
    };
    attempt();
  });
}

async function runE2E() {
  const chromePath = findChromeExecutable();
  if (!chromePath) {
    throw new Error('No Chromium/Chrome executable found. Set CHROME_PATH to run E2E tests.');
  }

  const serverProc = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(TEST_PORT) },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let browser;
  try {
    // 1. Wait for server & verify HTTP security headers
    const headers = await waitForServer(BASE_URL);
    const expectedHeaders = {
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'strict-origin-when-cross-origin'
    };
    for (const [k, v] of Object.entries(expectedHeaders)) {
      if (String(headers[k] || '') !== v) {
        throw new Error(`Expected header ${k}="${v}", got "${headers[k]}"`);
      }
    }

    browser = await chromium.launch({
      executablePath: chromePath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });

    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    // Keep E2E 100% deterministic & offline by aborting external Cloud/Firebase requests
    await page.route('**/*', (route) => {
      const reqUrl = route.request().url();
      if (reqUrl.startsWith(BASE_URL) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
        return route.continue();
      }
      return route.abort();
    });

    // Clear Cloud URL before boot so E2E exercises clean local/offline first-run setup
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('__e2e_initialized')) {
        localStorage.clear();
        localStorage.setItem('macro_cloud_url_v11', '');
        sessionStorage.setItem('__e2e_initialized', '1');
      }
    });

    // 2. Boot page and verify Login Gate + First-Run Admin Setup box
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#loginGateOverlay:not(.hidden)', { timeout: 8000 });
    await page.waitForSelector('#loginFirstRunSetupBox:not(.hidden)', { timeout: 8000 });

    // Confirm html2canvas, Chart.js, pt-admin & workout-programs were NOT synchronously loaded at startup (Pack 2)
    const bootLazyState = await page.evaluate(() => ({
      html2canvas: typeof window.html2canvas,
      chart: typeof window.Chart,
      ptAdmin: typeof window.renderPtCommandCenterUI,
      excelProgramKeys: Object.keys(window.EXCEL_WORKOUT_PROGRAMS || {}).length
    }));
    if (
      bootLazyState.html2canvas !== 'undefined' ||
      bootLazyState.chart !== 'undefined' ||
      bootLazyState.ptAdmin !== 'undefined' ||
      bootLazyState.excelProgramKeys !== 0
    ) {
      throw new Error(`Expected heavy chunks to be lazy-loaded at boot, got: ${JSON.stringify(bootLazyState)}`);
    }

    // 3. Complete First-Run Admin Setup
    await page.fill('#setupAdminUsername', 'e2e_admin');
    await page.fill('#setupAdminDisplayName', 'Coach E2E');
    await page.fill('#setupAdminPassword', 'StrongE2E!2026');
    await page.fill('#setupAdminPasswordConfirm', 'StrongE2E!2026');
    await page.click('#loginFirstRunSetupBox button[type="submit"]');

    await page.waitForSelector('#mainAppContainer:not(.hidden)', { timeout: 8000 });
    // Admin login automatically lazy-loads pt-admin.min.js in background
    await page.waitForFunction(() => typeof window.renderPtCommandCenterUI === 'function', { timeout: 8000 });
    const loginHidden = await page.evaluate(() => document.getElementById('loginGateOverlay').classList.contains('hidden'));
    if (!loginHidden) {
      throw new Error('Login gate did not hide after first-run admin setup');
    }

    // Verify lazy-loading of workout-programs.min.js and Chart.js on real browser demand
    const onDemandChunks = await page.evaluate(async () => {
      const progOk = await ensureWorkoutProgramsLoaded();
      const chartOk = await ensureChartJsLoaded();
      return {
        progOk,
        progCount: Object.keys(window.EXCEL_WORKOUT_PROGRAMS || {}).length,
        chartOk,
        hasChartFn: typeof window.Chart === 'function'
      };
    });
    if (!onDemandChunks.progOk || onDemandChunks.progCount < 15 || !onDemandChunks.chartOk || !onDemandChunks.hasChartFn) {
      throw new Error(`On-demand lazy chunk loading failed: ${JSON.stringify(onDemandChunks)}`);
    }

    // 4. Create & save a client profile with an XSS payload name and verify real DOM safety
    const xssClientName = 'HV "E2E" <img src=x onerror=window.__e2eXss=1>';
    await page.evaluate((clientName) => {
      switchMainTab('nutrition');
      const nameEl = document.getElementById('clientName');
      if (nameEl) nameEl.value = clientName;
      const weightEl = document.getElementById('weight');
      if (weightEl) weightEl.value = '74';
      calculateAll();
      saveProfile();
      switchMainTab('analytics');
      if (typeof renderPtRosterTableUI === 'function') renderPtRosterTableUI();
    }, xssClientName);

    const xssCheck = await page.evaluate(() => ({
      triggered: Boolean(window.__e2eXss),
      injectedImgs: document.querySelectorAll('#ptRosterTableBody img, #ptRosterMobileCards img, #activeStudentContextBar img').length,
      rosterText: document.getElementById('ptRosterTableBody')?.innerText || ''
    }));
    if (xssCheck.triggered || xssCheck.injectedImgs > 0 || !xssCheck.rosterText.includes('HV "E2E"')) {
      throw new Error(`Real-DOM XSS or profile save check failed: ${JSON.stringify(xssCheck)}`);
    }

    // 5. Switch to Workout tab, apply PPL template, open Focus Mode, toggle Set 1 done
    await page.evaluate(() => {
      switchMainTab('workout');
      applyWorkoutTemplate('ppl');
      openGymFocusMode(0);
    });
    await page.waitForSelector('#gymFocusModeOverlay:not(.hidden)', { timeout: 5000 });

    const focusCheck = await page.evaluate(() => {
      toggleFocusSetDone(0);
      const plan = weeklyWorkoutPlan[currentSelectedDay];
      const set0Done = Boolean(plan?.items?.[0]?.setLogs?.[0]?.done);
      closeGymFocusMode();
      return { set0Done, overlayClosed: document.getElementById('gymFocusModeOverlay').classList.contains('hidden') };
    });
    if (!focusCheck.set0Done || !focusCheck.overlayClosed) {
      throw new Error(`Focus Mode set toggle/close failed: ${JSON.stringify(focusCheck)}`);
    }

    // 5.5 Phase 1: Verify streamlined sub-tabs, hidden secondary clutter, and Quick Onboard 3-step modal
    const phase1Check = await page.evaluate(async () => {
      const langHidden = document.getElementById('btnLangToggle')?.classList.contains('hidden');
      const voiceHidden = document.getElementById('btnVoiceLogNextSet')?.classList.contains('hidden');
      const familyHidden = document.getElementById('familyMealPrepControlBar')?.classList.contains('hidden');
      const analyticsSubTabs = document.querySelectorAll('#subTabBar_analytics [role="tab"]').length;
      const nutritionSubTabs = document.querySelectorAll('#subTabBar_nutrition [role="tab"]').length;

      openQuickOnboardClientModal();
      document.getElementById('qoClientName').value = 'HV Nhanh E2E';
      onQuickOnboardNameInput();
      const genUser = document.getElementById('qoUsername').value;
      document.getElementById('qoPassword').value = 'QuickPass88';
      await submitQuickOnboardClient({ preventDefault() {} });
      const msgText = document.getElementById('quickOnboardZaloMessage')?.value || '';
      const resultVisible = !document.getElementById('quickOnboardResultSection')?.classList.contains('hidden');
      closeQuickOnboardClientModal();

      // Test live White-Label Brand Studio update + reset
      switchMainTab('settings', 's1');
      document.getElementById('brandStudioAppName').value = 'Coach Studio E2E';
      document.getElementById('brandStudioHeaderTitle').value = 'Coach Studio';
      selectBrandAccentPreset('#0f766e');
      saveBrandWhiteLabelFromUI();
      const liveHeaderAfterBrand = document.getElementById('headerBrandTitle')?.textContent || '';
      const liveAccentStyle = document.getElementById('dynamicBrandAccentStyle')?.textContent || '';
      resetBrandWhiteLabelDefaults();

      return {
        langHidden,
        voiceHidden,
        familyHidden,
        analyticsSubTabs,
        nutritionSubTabs,
        genUser,
        resultVisible,
        msgHasClient: msgText.includes('HV Nhanh E2E') && msgText.includes(genUser),
        liveHeaderAfterBrand,
        liveAccentApplied: liveAccentStyle.includes('#0f766e')
      };
    });
    if (
      !phase1Check.langHidden ||
      !phase1Check.voiceHidden ||
      !phase1Check.familyHidden ||
      phase1Check.analyticsSubTabs !== 3 ||
      phase1Check.nutritionSubTabs !== 2 ||
      !phase1Check.resultVisible ||
      !phase1Check.msgHasClient ||
      phase1Check.liveHeaderAfterBrand !== 'Coach Studio' ||
      !phase1Check.liveAccentApplied
    ) {
      throw new Error(`Phase 1 E2E check failed: ${JSON.stringify(phase1Check)}`);
    }

    // 6. Reload page & verify Admin session + saved profile persist cleanly
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#mainAppContainer:not(.hidden)', { timeout: 8000 });
    const persisted = await page.evaluate((expectedName) => {
      const profs = getProfiles();
      return {
        username: currentUser?.username || '',
        role: currentUser?.actualRole || '',
        hasProfile: Boolean(profs && profs[expectedName]),
        hasQuickOnboardProfile: Boolean(profs && profs['HV Nhanh E2E'])
      };
    }, xssClientName);

    if (persisted.username !== 'e2e_admin' || persisted.role !== 'admin' || !persisted.hasProfile || !persisted.hasQuickOnboardProfile) {
      throw new Error(`Persistence check after reload failed: ${JSON.stringify(persisted)}`);
    }

    if (pageErrors.length > 0) {
      throw new Error(`Uncaught browser page errors during E2E:\n${pageErrors.join('\n')}`);
    }

    console.log('E2E smoke suite passed (security headers, first-run admin setup, XSS real-DOM check, workout Focus Mode, Phase 1 streamlined UI + Quick Onboard & reload persistence).');
  } finally {
    if (browser) await browser.close().catch(() => {});
    serverProc.kill('SIGTERM');
  }
}

runE2E().catch((err) => {
  console.error('[e2e-smoke] FAILED:', err);
  process.exit(1);
});
