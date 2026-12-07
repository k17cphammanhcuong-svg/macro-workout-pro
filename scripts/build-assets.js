'use strict';

const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'assets', 'dist');

// Authoritative load order for the modular source files (shared global scope)
const JS_MODULE_FILES = [
  'js/config/brand-config.js',
  'js/data/static-data.js',
  'js/core/storage-sync.js',
  'js/modules/pt-analytics.js',
  'js/modules/auth-accounts.js',
  'js/modules/workout-engine.js',
  'js/modules/nutrition-macros.js',
  'js/modules/charts-photos.js',
  'js/modules/gym-companion.js',
  'js/app.js',
  'js/modules/focus-workout.js'
];

async function buildAssets() {
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // 1. Concatenate & minify all modular JS files into assets/dist/app.min.js
  let rawJsTotal = 0;
  const parts = JS_MODULE_FILES.map((relPath) => {
    const absPath = path.join(ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing JS module: ${relPath}`);
    }
    const content = fs.readFileSync(absPath, 'utf8');
    rawJsTotal += Buffer.byteLength(content, 'utf8');
    return `/* === ${relPath} === */\n${content}\n;`;
  });

  const combinedJs = parts.join('\n');
  const jsResult = await esbuild.transform(combinedJs, {
    loader: 'js',
    minify: true,
    target: 'es2020',
    charset: 'utf8'
  });

  const outJsPath = path.join(DIST_DIR, 'app.min.js');
  fs.writeFileSync(outJsPath, jsResult.code, 'utf8');
  const minJsBytes = Buffer.byteLength(jsResult.code, 'utf8');

  // 2. Minify assets/css/app.css -> assets/dist/app.min.css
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
    `Built assets/dist/app.min.js: ${kb(rawJsTotal)} -> ${kb(minJsBytes)} (-${pct(rawJsTotal, minJsBytes)}, ${JS_MODULE_FILES.length} files -> 1 bundle)`
  );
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

module.exports = { JS_MODULE_FILES, buildAssets };
