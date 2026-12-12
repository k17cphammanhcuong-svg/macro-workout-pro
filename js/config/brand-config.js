// =========================================================================
// MODULE: CENTRALIZED BRAND & WHITE-LABEL STUDIO CONFIGURATION (v13.12.1)
// Hỗ trợ vừa đổi nhanh trực tiếp trên giao diện Admin (lưu tức thì),
// vừa đóng gói cố định 1 lệnh bằng `npm run brand:configure`.
// =========================================================================

const APP_BRAND_CONFIG = {
    appName: 'Macro & Workout Pro',
    headerTitle: 'Macro & Workout',
    shortName: 'MacroPro',
    tagline: 'Lịch tập, dinh dưỡng Macro & theo dõi tiến độ',
    coachSignature: 'Macro & Workout Pro',
    logoEmoji: '🏋️',
    logoUrl: '', // Tùy chọn: đường dẫn ảnh logo PT (VD: './assets/icons/icon-192.png')
    accentColor: '#ea580c',
    defaultRootAdmin: 'cuong8000',
    defaultCloudUrl: 'https://macro-workout-pro-default-rtdb.asia-southeast1.firebasedatabase.app/',
    backupFilePrefix: 'Backup_HeThong_MacroPro',
    features: {
        // Các công cụ phụ ẩn mặc định để giao diện tinh gọn (không xóa code — bật true nếu cần)
        enableGoogleTranslate: false,
        enableVoiceInput: false,
        enableFamilyMealPrep: false,
        // Khi đã cấu hình sẵn defaultCloudUrl, ẩn khung nhập Firebase API Key khỏi form Login học viên
        showCloudConfigOnLogin: false
    },
    security: {
        // Không âm thầm đẩy mật khẩu plaintext lên Firebase RTDB khi chưa bật Firebase Auth (trừ khi Admin xác nhận rõ)
        requireExplicitPlaintextCloudConfirm: true
    }
};

const BRAND_OVERRIDE_STORAGE_KEY = 'macro_brand_override_v1';

const BRAND_ACCENT_PRESETS = [
    { hex: '#ea580c', name: 'Cam Studio' },
    { hex: '#0f766e', name: 'Xanh Ngọc' },
    { hex: '#2563eb', name: 'Xanh Dương' },
    { hex: '#7c3aed', name: 'Tím Pro' },
    { hex: '#dc2626', name: 'Đỏ Gym' },
    { hex: '#18181b', name: 'Đen Tối Giản' }
];

if (typeof window !== 'undefined') {
    window.APP_BRAND_CONFIG = APP_BRAND_CONFIG;
}

function loadBrandOverridesSafe() {
    if (typeof localStorage === 'undefined') return {};
    try {
        const raw = localStorage.getItem(BRAND_OVERRIDE_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_e) {
        return {};
    }
}

function getBrandConfig() {
    const base = (typeof window !== 'undefined' && window.APP_BRAND_CONFIG && typeof window.APP_BRAND_CONFIG === 'object')
        ? window.APP_BRAND_CONFIG
        : APP_BRAND_CONFIG;
    const overrides = loadBrandOverridesSafe();
    return {
        ...base,
        ...overrides,
        features: {
            ...(base.features || {}),
            ...(overrides.features || {})
        },
        security: {
            ...(base.security || {}),
            ...(overrides.security || {})
        }
    };
}

function isExplicitPlaintextCloudConfirmRequired() {
    const sec = getBrandConfig().security || {};
    return sec.requireExplicitPlaintextCloudConfirm !== false;
}

function getDefaultRootAdminUsername() {
    const raw = String(getBrandConfig().defaultRootAdmin || 'admin').trim().toLowerCase();
    return raw || 'admin';
}

function getBrandAppName() {
    return String(getBrandConfig().appName || 'Macro & Workout Pro').trim() || 'Macro & Workout Pro';
}

function getBrandHeaderTitle() {
    const cfg = getBrandConfig();
    return String(cfg.headerTitle || cfg.appName || 'Macro & Workout').trim() || 'Macro & Workout';
}

function getBrandShortName() {
    return String(getBrandConfig().shortName || 'MacroPro').trim() || 'MacroPro';
}

function getBrandCoachSignature() {
    const cfg = getBrandConfig();
    return String(cfg.coachSignature || cfg.appName || 'Macro & Workout Pro').trim();
}

function getDefaultCloudEndpointUrl() {
    return String(getBrandConfig().defaultCloudUrl || '').trim();
}

function getBrandBackupFilePrefix() {
    const cfg = getBrandConfig();
    const raw = String(cfg.backupFilePrefix || `Backup_${getBrandShortName()}`).trim();
    return raw.replace(/[^a-zA-Z0-9_-]/g, '_') || 'Backup_MacroPro';
}

function isBrandFeatureEnabled(featureKey) {
    const features = getBrandConfig().features || {};
    return features[featureKey] === true;
}

function isValidHexColor(val) {
    return /^#[0-9a-fA-F]{6}$/.test(String(val || '').trim());
}

function darkenHexColor(hex, factor = 0.85) {
    if (!isValidHexColor(hex)) return '#c2410c';
    const r = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(1, 3), 16) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(3, 5), 16) * factor)));
    const b = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(5, 7), 16) * factor)));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function applyDynamicBrandAccentTheme(hex) {
    if (typeof document === 'undefined') return;
    const cleanHex = isValidHexColor(hex) ? hex.toLowerCase() : '#ea580c';
    const darkerHex = darkenHexColor(cleanHex, 0.86);
    try {
        document.documentElement.style.setProperty('--accent-primary', cleanHex);
        document.documentElement.style.setProperty('--brand-accent', cleanHex);
        document.documentElement.style.setProperty('--brand-accent-hover', darkerHex);
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) themeMeta.setAttribute('content', cleanHex);

        let styleEl = document.getElementById('dynamicBrandAccentStyle');
        if (cleanHex === '#ea580c') {
            if (styleEl && styleEl.parentElement) styleEl.parentElement.removeChild(styleEl);
            return;
        }
        if (!styleEl && document.head) {
            styleEl = document.createElement('style');
            styleEl.id = 'dynamicBrandAccentStyle';
            document.head.appendChild(styleEl);
        }
        if (styleEl) {
            styleEl.textContent = `
                .tab-active, .day-active, .subtab-active, .bg-orange-600 {
                    background-color: ${cleanHex} !important;
                    border-color: ${cleanHex} !important;
                }
                .hover\\:bg-orange-700:hover {
                    background-color: ${darkerHex} !important;
                }
                .text-orange-600, .text-orange-700 {
                    color: ${cleanHex} !important;
                }
                .border-orange-600, .border-orange-500 {
                    border-color: ${cleanHex} !important;
                }
                .accent-orange-600 {
                    accent-color: ${cleanHex} !important;
                }
            `;
        }
    } catch (_e) {}
}

function applyBrandConfigToDom() {
    if (typeof document === 'undefined') return;
    const cfg = getBrandConfig();
    const appName = getBrandAppName();
    const headerTitle = getBrandHeaderTitle();

    try {
        const ver = (typeof APP_VERSION_DISPLAY !== 'undefined' && APP_VERSION_DISPLAY) ? APP_VERSION_DISPLAY : 'v13.12.1';
        document.title = `${appName} ${ver} - Offline-First PWA`;

        const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
        if (appleTitle) appleTitle.setAttribute('content', appName);

        applyDynamicBrandAccentTheme(cfg.accentColor);

        const loginLogoEl = document.getElementById('loginBrandLogo');
        if (loginLogoEl) {
            if (cfg.logoUrl) {
                loginLogoEl.textContent = '';
                const img = document.createElement('img');
                img.src = cfg.logoUrl;
                img.alt = appName;
                img.className = 'w-12 h-12 rounded-xl object-contain';
                loginLogoEl.appendChild(img);
            } else if (cfg.logoEmoji) {
                loginLogoEl.textContent = cfg.logoEmoji;
            }
        }

        const loginSubtitleEl = document.getElementById('loginBrandSubtitle');
        if (loginSubtitleEl && cfg.tagline) loginSubtitleEl.textContent = cfg.tagline;

        const pwaBannerTitleEl = document.getElementById('pwaBannerBrandTitle');
        if (pwaBannerTitleEl) pwaBannerTitleEl.textContent = `Cài Đặt App ${headerTitle}`;

        const headerTitleEl = document.getElementById('headerBrandTitle');
        if (headerTitleEl) headerTitleEl.textContent = headerTitle;

        const menuBrandEl = document.getElementById('menuBrandName');
        if (menuBrandEl) menuBrandEl.textContent = appName;

        const footerBrandEl = document.getElementById('footerBrandName');
        if (footerBrandEl) footerBrandEl.textContent = appName;

        // Áp dụng cờ tính năng tinh gọn giao diện (không xóa code — bật lại qua Brand Studio hoặc brand-config.js)
        const showTranslate = isBrandFeatureEnabled('enableGoogleTranslate');
        document.getElementById('btnLangToggle')?.classList.toggle('hidden', !showTranslate);
        document.getElementById('btnMenuLangToggle')?.classList.toggle('hidden', !showTranslate);

        const showVoice = isBrandFeatureEnabled('enableVoiceInput');
        document.getElementById('btnVoiceLogNextSet')?.classList.toggle('hidden', !showVoice);

        const showFamilyMeal = isBrandFeatureEnabled('enableFamilyMealPrep');
        document.getElementById('familyMealPrepControlBar')?.classList.toggle('hidden', !showFamilyMeal);

        // Ẩn khung nhập Firebase URL/API Key khỏi form Login học viên khi đã cấu hình sẵn Cloud
        const showCloudLogin = isBrandFeatureEnabled('showCloudConfigOnLogin') || !getDefaultCloudEndpointUrl();
        const cloudLoginWrap = document.getElementById('loginCloudConfigToggleWrap');
        if (cloudLoginWrap) {
            cloudLoginWrap.classList.toggle('hidden', !showCloudLogin);
        }
        const adminServerLink = document.getElementById('loginAdminCloudToggleBtn');
        if (adminServerLink) {
            adminServerLink.classList.toggle('hidden', showCloudLogin);
        }
    } catch (_e) {}
}

function renderBrandWhiteLabelSettingsUI() {
    if (typeof document === 'undefined') return;
    const cfg = getBrandConfig();
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
    const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };

    setVal('brandStudioAppName', cfg.appName);
    setVal('brandStudioHeaderTitle', cfg.headerTitle);
    setVal('brandStudioTagline', cfg.tagline);
    setVal('brandStudioSignature', cfg.coachSignature);
    setVal('brandStudioLogoEmoji', cfg.logoEmoji);
    setVal('brandStudioLogoUrl', cfg.logoUrl);
    setVal('brandStudioAccentColor', isValidHexColor(cfg.accentColor) ? cfg.accentColor : '#ea580c');

    setChk('brandStudioFeatTranslate', isBrandFeatureEnabled('enableGoogleTranslate'));
    setChk('brandStudioFeatVoice', isBrandFeatureEnabled('enableVoiceInput'));
    setChk('brandStudioFeatFamily', isBrandFeatureEnabled('enableFamilyMealPrep'));
    setChk('brandStudioFeatLoginCloud', isBrandFeatureEnabled('showCloudConfigOnLogin'));

    const activeHex = (cfg.accentColor || '#ea580c').toLowerCase();
    document.querySelectorAll('[data-brand-accent-swatch]').forEach((btn) => {
        const swatchHex = String(btn.getAttribute('data-brand-accent-swatch') || '').toLowerCase();
        const isSel = swatchHex === activeHex;
        btn.classList.toggle('ring-2', isSel);
        btn.classList.toggle('ring-offset-2', isSel);
        btn.classList.toggle('ring-slate-900', isSel);
    });
}

function selectBrandAccentPreset(hex) {
    if (!isValidHexColor(hex)) return;
    const input = document.getElementById('brandStudioAccentColor');
    if (input) input.value = hex;
    applyDynamicBrandAccentTheme(hex);
    document.querySelectorAll('[data-brand-accent-swatch]').forEach((btn) => {
        const swatchHex = String(btn.getAttribute('data-brand-accent-swatch') || '').toLowerCase();
        const isSel = swatchHex === hex.toLowerCase();
        btn.classList.toggle('ring-2', isSel);
        btn.classList.toggle('ring-offset-2', isSel);
        btn.classList.toggle('ring-slate-900', isSel);
    });
}

function saveBrandWhiteLabelFromUI() {
    if (typeof isCurrentUserSuperAdmin === 'function' && !isCurrentUserSuperAdmin()) {
        if (typeof showToastNotification === 'function') {
            showToastNotification('🔒 Chỉ Quản trị viên (Admin) mới được đổi cấu hình thương hiệu!', '🔒');
        }
        return;
    }
    const getVal = (id) => (document.getElementById(id)?.value || '').trim();
    const getChk = (id) => !!document.getElementById(id)?.checked;

    const appName = getVal('brandStudioAppName') || APP_BRAND_CONFIG.appName;
    const headerTitle = getVal('brandStudioHeaderTitle') || appName;
    const tagline = getVal('brandStudioTagline') || APP_BRAND_CONFIG.tagline;
    const coachSignature = getVal('brandStudioSignature') || appName;
    const logoEmoji = getVal('brandStudioLogoEmoji') || '🏋️';
    const logoUrl = getVal('brandStudioLogoUrl');
    const accentRaw = getVal('brandStudioAccentColor');
    const accentColor = isValidHexColor(accentRaw) ? accentRaw.toLowerCase() : APP_BRAND_CONFIG.accentColor;

    const overrideObj = {
        appName,
        headerTitle,
        tagline,
        coachSignature,
        logoEmoji,
        logoUrl,
        accentColor,
        features: {
            enableGoogleTranslate: getChk('brandStudioFeatTranslate'),
            enableVoiceInput: getChk('brandStudioFeatVoice'),
            enableFamilyMealPrep: getChk('brandStudioFeatFamily'),
            showCloudConfigOnLogin: getChk('brandStudioFeatLoginCloud')
        }
    };

    try {
        localStorage.setItem(BRAND_OVERRIDE_STORAGE_KEY, JSON.stringify(overrideObj));
    } catch (_e) {}

    applyBrandConfigToDom();
    renderBrandWhiteLabelSettingsUI();
    if (typeof showToastNotification === 'function') {
        showToastNotification(`🎨 Đã áp dụng thương hiệu "${appName}" ngay lập tức!`, '✅');
    }
}

function resetBrandWhiteLabelDefaults() {
    if (typeof isCurrentUserSuperAdmin === 'function' && !isCurrentUserSuperAdmin()) return;
    try {
        localStorage.removeItem(BRAND_OVERRIDE_STORAGE_KEY);
    } catch (_e) {}
    applyBrandConfigToDom();
    renderBrandWhiteLabelSettingsUI();
    if (typeof showToastNotification === 'function') {
        showToastNotification('↺ Đã khôi phục thương hiệu mặc định!', '✅');
    }
}

function copyBrandConfigureCliCommand() {
    const cfg = getBrandConfig();
    const q = (s) => `"${String(s || '').replace(/"/g, '\\"')}"`;
    const shortGuess = String(cfg.headerTitle || cfg.appName || 'MacroPro').replace(/[^a-zA-Z0-9]/g, '').slice(0, 14) || 'MacroPro';
    const cmd = [
        'npm run brand:configure --',
        `--name ${q(cfg.appName)}`,
        `--header ${q(cfg.headerTitle)}`,
        `--short ${q(shortGuess)}`,
        `--signature ${q(cfg.coachSignature)}`,
        `--accent ${q(cfg.accentColor)}`,
        `--emoji ${q(cfg.logoEmoji)}`,
        ...(cfg.logoUrl ? [`--logo ${q(cfg.logoUrl)}`] : []),
        `--translate ${cfg.features?.enableGoogleTranslate ? 'true' : 'false'}`,
        `--voice ${cfg.features?.enableVoiceInput ? 'true' : 'false'}`,
        `--family ${cfg.features?.enableFamilyMealPrep ? 'true' : 'false'}`
    ].join(' ');
    if (typeof copyTextSafe === 'function') {
        copyTextSafe(cmd, '📋 Đã copy lệnh đóng gói White-Label! Chạy lệnh này để build bản cố định giao cho PT.');
    }
}
