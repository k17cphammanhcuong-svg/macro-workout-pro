#!/usr/bin/env node
'use strict';

/**
 * White-Label Brand Packaging CLI (Phase 1)
 * Usage example:
 *   npm run brand:configure -- \
 *     --name "Coach Minh Fitness" \
 *     --header "Coach Minh" \
 *     --short "CoachMinh" \
 *     --admin "minh_pt" \
 *     --cloud "https://coach-minh-default-rtdb.asia-southeast1.firebasedatabase.app/" \
 *     --signature "Coach Minh Fitness • Zalo 09xx.xxx.xxx" \
 *     --accent "#ea580c"
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const BRAND_FILE = path.join(ROOT, 'js', 'config', 'brand-config.js');
const MANIFEST_FILE = path.join(ROOT, 'manifest.json');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[key] = true;
    } else {
      args[key] = next;
      i++;
    }
  }
  return args;
}

function escapeSingleQuotedJs(val) {
  return String(val)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, ' ');
}

function replaceConfigStringField(src, fieldName, newValue) {
  const re = new RegExp(`(${fieldName}:\\s*')([^']*)(')`);
  if (!re.test(src)) {
    throw new Error(`Không tìm thấy trường "${fieldName}" trong js/config/brand-config.js`);
  }
  return src.replace(re, `$1${escapeSingleQuotedJs(newValue)}$3`);
}

function replaceConfigBoolField(src, fieldName, boolVal) {
  const re = new RegExp(`(${fieldName}:\\s*)(true|false)`);
  if (!re.test(src)) {
    throw new Error(`Không tìm thấy cờ tính năng "${fieldName}" trong js/config/brand-config.js`);
  }
  return src.replace(re, `$1${boolVal ? 'true' : 'false'}`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || Object.keys(args).length === 0) {
    console.log(`
White-Label Packaging Tool (Macro & Workout Pro)
Cú pháp:
  npm run brand:configure -- --name "Tên App" --short "TenNgan" --admin "pt_admin" --cloud "https://..."

Tùy chọn:
  --name <string>         Tên đầy đủ của app (VD: "Coach Minh Pro")
  --header <string>       Tên gọn trên thanh Header (VD: "Coach Minh")
  --short <string>        Tên ngắn PWA icon (VD: "CoachMinh")
  --tagline <string>      Mô tả dưới màn hình Đăng nhập
  --signature <string>    Chữ ký PT trên Zalo, PDF A4, ảnh Check-in
  --admin <string>        Username Admin gốc mặc định (VD: "minh_pt")
  --cloud <url>           Firebase Realtime DB URL mặc định của PT
  --accent <hex>          Màu chủ đạo theme_color (VD: "#ea580c")
  --emoji <string>        Biểu tượng mặc định màn hình Login (VD: "🏋️")
  --logo <path>           Đường dẫn ảnh logo tùy chọn
  --translate <true|false> Bật/tắt nút Google Translate
  --voice <true|false>    Bật/tắt nút nhập tạ giọng nói
  --family <true|false>   Bật/tắt thanh Nấu ăn gia đình
  --no-build              Chỉ cập nhật cấu hình, không chạy npm run build
  --dry-run               Xem trước thay đổi, không ghi file
`);
    process.exit(0);
  }

  let brandSrc = fs.readFileSync(BRAND_FILE, 'utf8');
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));

  const updates = [];
  const applyStr = (argKey, fieldName, onManifest) => {
    if (typeof args[argKey] === 'string') {
      brandSrc = replaceConfigStringField(brandSrc, fieldName, args[argKey]);
      updates.push(`${fieldName} = "${args[argKey]}"`);
      if (typeof onManifest === 'function') onManifest(args[argKey]);
    }
  };

  applyStr('name', 'appName', (v) => { manifest.name = v; });
  applyStr('header', 'headerTitle');
  if (typeof args.name === 'string' && typeof args.header !== 'string') {
    brandSrc = replaceConfigStringField(brandSrc, 'headerTitle', args.name);
    updates.push(`headerTitle = "${args.name}"`);
  }
  applyStr('short', 'shortName', (v) => { manifest.short_name = v; });
  applyStr('tagline', 'tagline');
  applyStr('signature', 'coachSignature');
  if (typeof args.name === 'string' && typeof args.signature !== 'string') {
    brandSrc = replaceConfigStringField(brandSrc, 'coachSignature', args.name);
    updates.push(`coachSignature = "${args.name}"`);
  }
  if (typeof args.admin === 'string') {
    const cleanAdmin = args.admin.trim().toLowerCase();
    brandSrc = replaceConfigStringField(brandSrc, 'defaultRootAdmin', cleanAdmin);
    updates.push(`defaultRootAdmin = "${cleanAdmin}"`);
  }
  applyStr('cloud', 'defaultCloudUrl');
  applyStr('accent', 'accentColor', (v) => { manifest.theme_color = v; });
  applyStr('emoji', 'logoEmoji');
  applyStr('logo', 'logoUrl');

  if (typeof args.short === 'string') {
    const prefix = `Backup_${args.short.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
    brandSrc = replaceConfigStringField(brandSrc, 'backupFilePrefix', prefix);
    updates.push(`backupFilePrefix = "${prefix}"`);
  }

  const applyBool = (argKey, fieldName) => {
    if (args[argKey] !== undefined) {
      const val = String(args[argKey]).toLowerCase() === 'true';
      brandSrc = replaceConfigBoolField(brandSrc, fieldName, val);
      updates.push(`features.${fieldName} = ${val}`);
    }
  };
  applyBool('translate', 'enableGoogleTranslate');
  applyBool('voice', 'enableVoiceInput');
  applyBool('family', 'enableFamilyMealPrep');

  if (updates.length === 0) {
    console.log('Không có trường nào được chỉ định để cập nhật.');
    process.exit(0);
  }

  console.log('Cập nhật cấu hình White-Label:');
  updates.forEach((u) => console.log(`  • ${u}`));

  if (args['dry-run']) {
    console.log('[dry-run] Không ghi file.');
    process.exit(0);
  }

  fs.writeFileSync(BRAND_FILE, brandSrc, 'utf8');
  fs.writeFileSync(MANIFEST_FILE, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log('✅ Đã cập nhật js/config/brand-config.js và manifest.json.');

  if (!args['no-build']) {
    console.log('🔄 Đang chạy npm run build để đóng gói lại assets/dist/...');
    execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
    console.log('✅ Đóng gói White-Label hoàn tất!');
  }
}

if (require.main === module) {
  main();
}
