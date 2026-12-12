'use strict';

const fs = require('fs');
const path = require('path');

function getEsbuild() {
  return require('esbuild');
}

const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'assets', 'dist');

// 1. Core bundle loaded on startup for ALL users (Students + PT + Admin)
const JS_MODULE_FILES = [
  'js/config/brand-config.js',
  'js/data/static-data.js',
  'js/core/storage-sync.js',
  'js/modules/auth-accounts.js',
  'js/modules/workout-engine.js',
  'js/modules/nutrition-macros.js',
  'js/modules/charts-photos.js',
  'js/modules/gym-companion.js',
  'js/app.js',
  'js/modules/focus-workout.js'
];

// 2. Lazy PT/Admin analytics & BI chunk (NEVER downloaded by Students)
const PT_ADMIN_MODULE_FILES = [
  'js/modules/pt-analytics.js'
];

// 3. Lazy Excel workout programs chunk (loaded only when selecting/viewing built-in Excel programs)
const WORKOUT_PROGRAMS_FILES = [
  'js/data/workout-programs.js'
];

const DIST_ASSET_PATHS = [
  './assets/dist/app.min.css',
  './assets/dist/app.min.js',
  './assets/dist/pt-admin.min.js',
  './assets/dist/workout-programs.min.js'
];

const ALL_SOURCE_MODULE_FILES = [
  ...JS_MODULE_FILES,
  ...WORKOUT_PROGRAMS_FILES,
  ...PT_ADMIN_MODULE_FILES
];

async function buildJsChunk(relFiles, outFileName, { wrapInIife = false } = {}) {
  let rawTotal = 0;
  const parts = relFiles.map((relPath) => {
    const absPath = path.join(ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing JS module: ${relPath}`);
    }
    const content = fs.readFileSync(absPath, 'utf8');
    rawTotal += Buffer.byteLength(content, 'utf8');
    return `/* === ${relPath} === */\n${content}\n;`;
  });

  const esbuild = getEsbuild();
  const combinedRaw = parts.join('\n');
  const combined = wrapInIife ? `(function(){\n${combinedRaw}\n})();` : combinedRaw;
  const result = await esbuild.transform(combined, {
    loader: 'js',
    minify: true,
    target: 'es2020',
    charset: 'utf8'
  });

  const outPath = path.join(DIST_DIR, outFileName);
  fs.writeFileSync(outPath, result.code, 'utf8');
  const minBytes = Buffer.byteLength(result.code, 'utf8');
  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  const pct = (raw, min) => `${(((raw - min) / raw) * 100).toFixed(1)}%`;
  console.log(
    `Built assets/dist/${outFileName}: ${kb(rawTotal)} -> ${kb(minBytes)} (-${pct(rawTotal, minBytes)}, ${relFiles.length} file${relFiles.length > 1 ? 's' : ''})`
  );
  return { rawTotal, minBytes };
}

async function buildAssets() {
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // 1. Build split JS bundles (Core + Lazy PT/Admin + Lazy Excel Workout Programs)
  await buildJsChunk(JS_MODULE_FILES, 'app.min.js');
  await buildJsChunk(PT_ADMIN_MODULE_FILES, 'pt-admin.min.js');
  await buildJsChunk(WORKOUT_PROGRAMS_FILES, 'workout-programs.min.js', { wrapInIife: true });

  // 2. Minify assets/css/app.css -> assets/dist/app.min.css
  const esbuild = getEsbuild();
  const rawCssPath = path.join(ROOT, 'assets', 'css', 'app.css');
  const rawCss = fs.readFileSync(rawCssPath, 'utf8');
  const rawCssBytes = Buffer.byteLength(rawCss, 'utf8');
  const cssResult = await esbuild.transform(rawCss, {
    loader: 'css',
    minify: true,
    charset: 'utf8'
  });

  const outCssPath = path.join(DIST_DIR, 'app.min.css');
  fs.writeFileSync(outCssPath, cssResult.code, 'utf8');
  const minCssBytes = Buffer.byteLength(cssResult.code, 'utf8');

  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  const pct = (raw, min) => `${(((raw - min) / raw) * 100).toFixed(1)}%`;

  console.log(
    `Built assets/dist/app.min.css: ${kb(rawCssBytes)} -> ${kb(minCssBytes)} (-${pct(rawCssBytes, minCssBytes)})`
  );
}

if (require.main === module) {
  buildAssets().catch((err) => {
    console.error('[build-assets] Build failed:', err);
    process.exit(1);
  });
}

module.exports = {
  JS_MODULE_FILES,
  PT_ADMIN_MODULE_FILES,
  WORKOUT_PROGRAMS_FILES,
  DIST_ASSET_PATHS,
  ALL_SOURCE_MODULE_FILES,
  buildAssets
};
