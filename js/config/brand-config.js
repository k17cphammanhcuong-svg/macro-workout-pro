// =========================================================================
// MODULE: CENTRALIZED BRAND & WHITE-LABEL CONFIGURATION (PHASE 1)
// Đổi 1 file duy nhất (hoặc chạy `npm run brand:configure`) để đóng gói
// bản White-Label cho PT khác mà không phải sửa code lõi.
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
    }
};

if (typeof window !== 'undefined') {
    window.APP_BRAND_CONFIG = APP_BRAND_CONFIG;
}

function getBrandConfig() {
    if (typeof window !== 'undefined' && window.APP_BRAND_CONFIG && typeof window.APP_BRAND_CONFIG === 'object') {
        return window.APP_BRAND_CONFIG;
    }
    return APP_BRAND_CONFIG;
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

function applyBrandConfigToDom() {
    if (typeof document === 'undefined') return;
    const cfg = getBrandConfig();
    const appName = getBrandAppName();
    const headerTitle = getBrandHeaderTitle();

    try {
        const ver = (typeof APP_VERSION_DISPLAY !== 'undefined' && APP_VERSION_DISPLAY) ? APP_VERSION_DISPLAY : 'v13.9.0';
        document.title = `${appName} ${ver} - Offline-First PWA`;

        const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
        if (appleTitle) appleTitle.setAttribute('content', appName);

        if (cfg.accentColor) {
            const themeMeta = document.querySelector('meta[name="theme-color"]');
            if (themeMeta) themeMeta.setAttribute('content', cfg.accentColor);
            document.documentElement.style.setProperty('--brand-accent', cfg.accentColor);
        }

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

        // Áp dụng cờ tính năng tinh gọn giao diện (không xóa code — bật lại qua brand-config.js)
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
