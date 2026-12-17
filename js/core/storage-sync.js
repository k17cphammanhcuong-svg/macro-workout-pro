// =========================================================================
// MACRO & WORKOUT PRO v12.0 — TẦNG LƯU TRỮ & ĐỒNG BỘ CLOUD (STORAGE & SYNC)
// (IndexedDB, normalizeProfileSchema, Section-Level Merge, Offline Queue, Firebase Auth Auto-Refresh, Reconciliation)
// =========================================================================

        const DEFAULT_FIXED_FIREBASE_URL = (typeof getDefaultCloudEndpointUrl === 'function' && getDefaultCloudEndpointUrl())
            ? getDefaultCloudEndpointUrl()
            : 'https://macro-workout-pro-default-rtdb.asia-southeast1.firebasedatabase.app/';
        let cloudEndpointUrl = DEFAULT_FIXED_FIREBASE_URL;

        function safeJsonParse(raw, fallback) {
            if (raw === null || raw === undefined || raw === '') return fallback;
            try {
                const parsed = JSON.parse(raw);
                return (parsed !== null && parsed !== undefined) ? parsed : fallback;
            } catch (_err) {
                return fallback;
            }
        }

        function escapeHtml(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function escapeHtmlVi(str) {
            return escapeHtml(str);
        }

        function escapeJsAttrArg(str) {
            const jsSafe = String(str ?? '')
                .replace(/\\/g, '\\\\')
                .replace(/'/g, "\\'")
                .replace(/"/g, '\\"')
                .replace(/\r/g, '\\r')
                .replace(/\n/g, '\\n')
                .replace(/\u2028/g, '\\u2028')
                .replace(/\u2029/g, '\\u2029')
                .replace(/</g, '\\u003c')
                .replace(/>/g, '\\u003e');
            return escapeHtml(jsSafe);
        }

        // =========================================================================
        // LAZY SCRIPT LOADERS (GÓI 2 — TỐI ƯU TỐC ĐỘ MỞ APP 4G CHO HỌC VIÊN & PT)
        // =========================================================================
        const _lazyScriptLoadPromises = {};

        function _loadLazyScriptOnce(key, srcUrl, isReadyFn) {
            try {
                if (typeof isReadyFn === 'function' && isReadyFn()) {
                    return Promise.resolve(true);
                }
            } catch (_e) {}
            if (_lazyScriptLoadPromises[key]) return _lazyScriptLoadPromises[key];
            if (typeof document === 'undefined' || !document.head) {
                return Promise.resolve(false);
            }
            const p = new Promise((resolve) => {
                const s = document.createElement('script');
                s.src = srcUrl;
                s.async = true;
                s.dataset.lazyChunk = key;
                s.onload = () => resolve(true);
                s.onerror = () => {
                    delete _lazyScriptLoadPromises[key];
                    resolve(false);
                };
                document.head.appendChild(s);
            });
            _lazyScriptLoadPromises[key] = p;
            return p;
        }

        function _getAssetVersionQuery() {
            const ver = (typeof APP_VERSION !== 'undefined' && APP_VERSION) ? APP_VERSION : '13.13.1';
            return `?v=${encodeURIComponent(ver)}`;
        }

        function ensureChartJsLoaded() {
            return _loadLazyScriptOnce(
                'chartjs',
                './assets/vendor/chart.umd.min.js',
                () => typeof Chart !== 'undefined'
            );
        }

        function ensureWorkoutProgramsLoaded() {
            return _loadLazyScriptOnce(
                'workout-programs',
                `./js/data/workout-programs.js${_getAssetVersionQuery()}`,
                () => typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined' && Object.keys(EXCEL_WORKOUT_PROGRAMS || {}).length > 0
            ).then((ok) => {
                if (ok && typeof window !== 'undefined' && window.EXCEL_WORKOUT_PROGRAMS) {
                    if (typeof EXCEL_WORKOUT_PROGRAMS === 'object' && EXCEL_WORKOUT_PROGRAMS) {
                        Object.assign(EXCEL_WORKOUT_PROGRAMS, window.EXCEL_WORKOUT_PROGRAMS);
                    } else {
                        try { EXCEL_WORKOUT_PROGRAMS = window.EXCEL_WORKOUT_PROGRAMS; } catch (_e) {}
                    }
                }
                return ok;
            });
        }

        function ensurePtAdminBundleLoaded() {
            return _loadLazyScriptOnce(
                'pt-admin',
                `./js/modules/pt-analytics.js${_getAssetVersionQuery()}`,
                () => typeof renderPtCommandCenterUI === 'function' && typeof renderPtAnalyticsBiDashboard === 'function'
            );
        }

        async function fetchWithSafeTimeout(url, fetchOptions = {}, timeoutMs = 12000) {
            if (typeof AbortController === 'undefined') {
                return await fetch(url, fetchOptions);
            }
            const controller = new AbortController();
            const timeoutId = setTimeout(() => {
                try { controller.abort(); } catch (_e) {}
            }, timeoutMs);
            try {
                return await fetch(url, { ...fetchOptions, signal: controller.signal });
            } finally {
                clearTimeout(timeoutId);
            }
        }

        function normalizeWorkoutPlanSchema(rawPlan) {
            if (!rawPlan || typeof rawPlan !== 'object' || Array.isArray(rawPlan)) return {};
            const existingKeys = Object.keys(rawPlan);
            if (existingKeys.length === 0) return {};
            const isRolling = existingKeys.some(k => k.startsWith('day_'));
            const dayKeys = (typeof DAYS_OF_WEEK !== 'undefined' && Array.isArray(DAYS_OF_WEEK))
                ? DAYS_OF_WEEK.map(d => d.key)
                : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
            const allKeys = isRolling ? existingKeys : Array.from(new Set([...dayKeys, ...existingKeys]));
            const normalized = {};
            allKeys.forEach(k => {
                const rawDay = rawPlan[k];
                if (rawDay && typeof rawDay === 'object' && !Array.isArray(rawDay)) {
                    let items = [];
                    if (Array.isArray(rawDay.items)) {
                        items = rawDay.items.filter(Boolean);
                    } else if (rawDay.items && typeof rawDay.items === 'object') {
                        items = Object.values(rawDay.items).filter(Boolean);
                    }
                    normalized[k] = {
                        ...rawDay,
                        title: rawDay.title || 'Nghỉ ngơi',
                        items
                    };
                } else {
                    normalized[k] = { title: 'Nghỉ ngơi', items: [] };
                }
            });
            return normalized;
        }

        function normalizeCheckedMealsList(raw) {
            let arr = [];
            if (Array.isArray(raw)) {
                arr = raw;
            } else if (raw && typeof raw === 'object') {
                arr = Object.values(raw);
            }
            const seen = new Set();
            arr.forEach(v => {
                const n = Number(v);
                if (Number.isInteger(n) && n >= 0 && n < 20) seen.add(n);
            });
            return Array.from(seen).sort((a, b) => a - b);
        }

        function hydrateLegacySectionsIntoRoot(profileObj) {
            if (!profileObj || typeof profileObj !== 'object') return profileObj;
            const sections = profileObj.sections;
            if (!sections || typeof sections !== 'object' || Array.isArray(sections)) {
                delete profileObj.sections;
                return profileObj;
            }
            if (typeof PROFILE_SECTION_KEYS !== 'undefined' && typeof SECTION_TS_FIELD !== 'undefined') {
                Object.keys(PROFILE_SECTION_KEYS).forEach(sec => {
                    const nested = sections[sec];
                    if (!nested || typeof nested !== 'object' || Array.isArray(nested)) return;
                    const tsField = SECTION_TS_FIELD[sec];
                    const keys = PROFILE_SECTION_KEYS[sec];
                    const topTs = Number(profileObj[tsField]) || 0;
                    const nestedTs = Number(nested[tsField]) || 0;
                    const nestedNewer = nestedTs > topTs;
                    keys.forEach(k => {
                        if (k === 'beforeAfterPhotoData') return;
                        if (nested[k] !== undefined && (nestedNewer || profileObj[k] === undefined)) {
                            profileObj[k] = nested[k];
                        }
                    });
                    if (nestedTs > topTs) {
                        profileObj[tsField] = nestedTs;
                    }
                });
            }
            // Loại bỏ bản sao lồng nhau để không nhân đôi dung lượng lưu trữ
            delete profileObj.sections;
            return profileObj;
        }

        const MAX_CUSTOM_MEAL_PRESETS = 8;
        const CUSTOM_MEAL_PRESET_CONFIG_KEYS = [
            'dayType', 'mealsCount',
            'customWholeEggs', 'customEggWhites', 'customWhey', 'subProteinFixed',
            'meatSource1', 'meatSource2', 'meatSplitRatio',
            'carbSource1', 'carbSource2',
            'veggieTotalSelect', 'vegSource1', 'vegSource2',
            'fatSourceSelect'
        ];

        function normalizeCustomMealPresets(rawList) {
            let list = [];
            if (Array.isArray(rawList)) {
                list = rawList;
            } else if (rawList && typeof rawList === 'object') {
                list = Object.values(rawList);
            }
            const seenIds = new Set();
            const out = [];
            for (let i = 0; i < list.length && out.length < MAX_CUSTOM_MEAL_PRESETS; i++) {
                const item = list[i];
                if (!item || typeof item !== 'object') continue;
                const name = String(item.name || '').trim().slice(0, 40);
                if (!name) continue;
                const rawCfg = (item.config && typeof item.config === 'object' && !Array.isArray(item.config)) ? item.config : null;
                if (!rawCfg) continue;
                const idRaw = String(item.id || `preset_${Date.now()}_${i}`).trim().slice(0, 64);
                const id = idRaw || `preset_${Date.now()}_${i}`;
                if (seenIds.has(id)) continue;
                seenIds.add(id);

                const cleanConfig = {};
                CUSTOM_MEAL_PRESET_CONFIG_KEYS.forEach((k) => {
                    if (rawCfg[k] !== undefined && rawCfg[k] !== null) {
                        cleanConfig[k] = String(rawCfg[k]);
                    }
                });
                const iconStr = String(item.icon || '🍽️').trim();
                const icon = iconStr ? Array.from(iconStr).slice(0, 4).join('') : '🍽️';
                const updatedAt = Number(item.updatedAt);
                out.push({
                    id,
                    name,
                    icon,
                    updatedAt: Number.isFinite(updatedAt) && updatedAt > 0 ? updatedAt : Date.now(),
                    config: cleanConfig
                });
            }
            return out;
        }

        function normalizeProfileSchema(rawProfile, fallbackName = '') {
            const p = (rawProfile && typeof rawProfile === 'object') ? { ...rawProfile } : {};
            const nowTs = Date.now();

            // Tương thích ngược: hợp nhất dữ liệu cũ từng nằm trong p.sections vào tầng gốc duy nhất
            hydrateLegacySectionsIntoRoot(p);

            if (!p.clientName && fallbackName) p.clientName = fallbackName;
            const defaultRootAdmin = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
            p.ownerPt = String(p.ownerPt || defaultRootAdmin).trim() || defaultRootAdmin;
            p.weightLogs = Array.isArray(p.weightLogs) ? p.weightLogs : [];
            p.bodyMeasurementLogs = Array.isArray(p.bodyMeasurementLogs) ? p.bodyMeasurementLogs : [];
            p.workoutHistory = Array.isArray(p.workoutHistory) ? p.workoutHistory : [];
            p.workoutSessionHistory = Array.isArray(p.workoutSessionHistory) ? p.workoutSessionHistory : [];
            p.selectedInjuries = Array.isArray(p.selectedInjuries) ? p.selectedInjuries : [];
            p.injuryAssessments = (p.injuryAssessments && typeof p.injuryAssessments === 'object' && !Array.isArray(p.injuryAssessments)) ? p.injuryAssessments : {};
            p.painHistoryLogs = Array.isArray(p.painHistoryLogs) ? p.painHistoryLogs : [];
            p.disciplineStreakLog = Array.isArray(p.disciplineStreakLog) ? p.disciplineStreakLog : [];
            p.customMealPresets = normalizeCustomMealPresets(p.customMealPresets);
            if (p.todayCheckedMeals !== undefined) {
                p.todayCheckedMeals = normalizeCheckedMealsList(p.todayCheckedMeals);
            }

            p.workoutPlan = normalizeWorkoutPlanSchema(p.workoutPlan);

            p.ptPackage = (typeof normalizePtPackage === 'function')
                ? normalizePtPackage(p.ptPackage)
                : {
                    totalSessions: Math.max(1, parseInt(p.ptPackage?.totalSessions) || 24),
                    usedSessions: Math.max(0, parseInt(p.ptPackage?.usedSessions) || 0),
                    startDate: p.ptPackage?.startDate || '',
                    expiryDate: p.ptPackage?.expiryDate || '',
                    paymentStatus: p.ptPackage?.paymentStatus || 'paid',
                    pricePerSession: Math.max(0, parseInt(p.ptPackage?.pricePerSession) || 0),
                    attendanceLog: Array.isArray(p.ptPackage?.attendanceLog) ? p.ptPackage.attendanceLog : []
                };

            const bio = (p.dailyBioReadiness && typeof p.dailyBioReadiness === 'object') ? p.dailyBioReadiness : {};
            p.dailyBioReadiness = {
                doms: bio.doms || 'good',
                sleep: bio.sleep || 'good',
                energy: bio.energy || 'good',
                autoRegApplied: !!bio.autoRegApplied
            };

            delete p.beforeAfterPhotoData;
            delete p.sections;
            if (p.beforePhotoLabel === undefined) p.beforePhotoLabel = 'Tuần 1';
            if (p.afterPhotoLabel === undefined) p.afterPhotoLabel = 'Hiện tại';

            if (!p.updatedAt) p.updatedAt = new Date(nowTs).toISOString();
            return p;
        }

        let firebaseWebApiKey = '';

        function usernameToFirebaseEmail(usernameOrEmail) {
            const raw = String(usernameOrEmail || '').trim().toLowerCase();
            if (!raw) return '';
            if (raw.includes('@')) return raw;
            const safe = raw.replace(/[^a-z0-9._-]/g, '_') || 'user';
            return `${safe}@macropro.app`;
        }

        function getActiveFirebaseIdToken() {
            return sessionStorage.getItem('macro_fb_id_token') || localStorage.getItem('macro_fb_id_token') || '';
        }

        function saveFirebaseAuthSessionTokens({ idToken, localId, refreshToken, expiresIn }) {
            const expiresAt = Date.now() + (Number(expiresIn || 3600) - 300) * 1000;
            try {
                if (idToken) {
                    sessionStorage.setItem('macro_fb_id_token', idToken);
                    localStorage.setItem('macro_fb_id_token', idToken);
                }
                if (localId) {
                    sessionStorage.setItem('macro_fb_uid', localId);
                    localStorage.setItem('macro_fb_uid', localId);
                }
                if (refreshToken) {
                    sessionStorage.setItem('macro_fb_refresh_token', refreshToken);
                    localStorage.setItem('macro_fb_refresh_token', refreshToken);
                }
                sessionStorage.setItem('macro_fb_token_expires_at', String(expiresAt));
                localStorage.setItem('macro_fb_token_expires_at', String(expiresAt));
            } catch (e) {}
            return expiresAt;
        }

        let _fbTokenRefreshPromise = null;

        async function ensureValidFirebaseIdToken(forceRefresh = false) {
            const currentToken = getActiveFirebaseIdToken();
            const apiKey = (firebaseWebApiKey || localStorage.getItem('macro_fb_api_key_v11') || document.getElementById('firebaseApiKeyInput')?.value || '').trim();
            const savedRefreshToken = sessionStorage.getItem('macro_fb_refresh_token') || localStorage.getItem('macro_fb_refresh_token') || '';
            const expiresAt = Number(sessionStorage.getItem('macro_fb_token_expires_at') || localStorage.getItem('macro_fb_token_expires_at') || 0);

            if (!apiKey || !savedRefreshToken) {
                return currentToken;
            }

            // Token vẫn còn hạn trên 5 phút (expiresAt đã trừ sẵn 300 giây)
            if (!forceRefresh && currentToken && expiresAt > Date.now()) {
                return currentToken;
            }

            if (_fbTokenRefreshPromise) {
                return _fbTokenRefreshPromise;
            }

            _fbTokenRefreshPromise = (async () => {
                try {
                    const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(apiKey)}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            grant_type: 'refresh_token',
                            refresh_token: savedRefreshToken
                        })
                    });
                    const data = await res.json();
                    if (!res.ok || data.error) {
                        console.warn('[Firebase Auth] Không thể làm mới idToken:', data?.error?.message || res.status);
                        return forceRefresh ? '' : currentToken;
                    }
                    const newIdToken = data.id_token || data.idToken || '';
                    const newRefreshToken = data.refresh_token || data.refreshToken || savedRefreshToken;
                    const newUid = data.user_id || data.localId || sessionStorage.getItem('macro_fb_uid') || localStorage.getItem('macro_fb_uid') || '';
                    const newExpiresIn = Number(data.expires_in || data.expiresIn || 3600);
                    if (newIdToken) {
                        saveFirebaseAuthSessionTokens({
                            idToken: newIdToken,
                            localId: newUid,
                            refreshToken: newRefreshToken,
                            expiresIn: newExpiresIn
                        });
                        if (typeof updateFirebaseAuthModeUI === 'function') updateFirebaseAuthModeUI();
                        return newIdToken;
                    }
                    return forceRefresh ? '' : currentToken;
                } catch (err) {
                    console.warn('[Firebase Auth] Lỗi mạng khi làm mới token:', err);
                    return forceRefresh ? '' : currentToken;
                } finally {
                    _fbTokenRefreshPromise = null;
                }
            })();

            return _fbTokenRefreshPromise;
        }

        function appendFirebaseAuthParam(url) {
            if (!url) return '';
            const token = getActiveFirebaseIdToken();
            if (!token) return url;
            if (!url.includes('firebaseio.com') && !url.includes('firebasedatabase.app')) return url;
            if (url.includes('auth=')) return url;
            const sep = url.includes('?') ? '&' : '?';
            return `${url}${sep}auth=${encodeURIComponent(token)}`;
        }

        // Mặc định BẬT chế độ Bảo mật cao (Strict No-Plaintext) ngay khi có Firebase Web API Key
        let firebaseAuthStrictMode = (typeof localStorage === 'undefined' || localStorage.getItem('macro_fb_strict_auth_v12') !== 'false');
        let firebaseStorageBucket = (typeof localStorage !== 'undefined' && localStorage.getItem('macro_fb_storage_bucket_v12')) || '';
        const ALLOW_LEGACY_PLAINTEXT_CLOUD_KEY = 'macro_allow_legacy_plaintext_cloud_v12';
        let _hasWarnedPlaintextCloudBlockThisSession = false;

        function isFirebaseCloudUrl(rawUrl = '') {
            const url = String(rawUrl || cloudEndpointUrl || '').trim().toLowerCase();
            return url.includes('firebaseio.com') || url.includes('firebasedatabase.app');
        }

        function isStrictFirebaseAuthActive() {
            return !!(firebaseWebApiKey && String(firebaseWebApiKey).trim() && firebaseAuthStrictMode);
        }

        function isLegacyPlaintextCloudSyncConfirmed() {
            if (typeof localStorage === 'undefined') return false;
            try {
                return localStorage.getItem(ALLOW_LEGACY_PLAINTEXT_CLOUD_KEY) === 'true';
            } catch (_e) {
                return false;
            }
        }

        function setLegacyPlaintextCloudSyncConfirmed(enabled) {
            const nextVal = !!enabled;
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem(ALLOW_LEGACY_PLAINTEXT_CLOUD_KEY, nextVal ? 'true' : 'false');
                }
            } catch (e) {
                console.warn('[AuthSecurity] Không thể lưu cấu hình đồng bộ tương thích cũ:', e);
            }
            _hasWarnedPlaintextCloudBlockThisSession = false;
            if (typeof updateFirebaseAuthModeUI === 'function') updateFirebaseAuthModeUI();
            return nextVal;
        }

        function onToggleLegacyPlaintextCloudOptIn(checked) {
            setLegacyPlaintextCloudSyncConfirmed(!!checked);
            if (typeof showToastNotification === 'function') {
                if (checked) {
                    showToastNotification('⚠️ Đã bật chế độ tương thích cũ: mật khẩu tài khoản sẽ được phép đồng bộ lên Firebase RTDB. Khuyến nghị sớm nhập Firebase Web API Key.', '⚠️');
                } else {
                    showToastNotification('🛡️ Đã tắt đồng bộ mật khẩu plaintext lên Firebase RTDB — tài khoản chỉ giữ mật khẩu cục bộ cho đến khi bật Firebase Auth.', '🛡️');
                }
            }
        }

        function shouldStripPlaintextPasswordsForCloudSync(options = {}) {
            if (isStrictFirebaseAuthActive()) return true;
            if (options && options.allowPlaintextOverride === true) return false;
            const requireConfirm = (typeof isExplicitPlaintextCloudConfirmRequired === 'function')
                ? isExplicitPlaintextCloudConfirmRequired()
                : true;
            if (!requireConfirm) return false;
            const targetIsFirebase = options && typeof options.isFirebaseTarget === 'boolean'
                ? options.isFirebaseTarget
                : isFirebaseCloudUrl(cloudEndpointUrl);
            if (!targetIsFirebase) return false;
            return !isLegacyPlaintextCloudSyncConfirmed();
        }

        function deriveDefaultFirebaseStorageBucket(rtdbUrl = '') {
            const raw = String(rtdbUrl || cloudEndpointUrl || '').trim();
            if (!raw) return '';
            try {
                const host = new URL(raw).hostname || '';
                let projectId = '';
                const rtdbMatch = host.match(/^([a-z0-9-]+?)(?:-default-rtdb)?\.[a-z0-9-]+\.firebasedatabase\.app$/i);
                const legacyMatch = host.match(/^([a-z0-9-]+)\.firebaseio\.com$/i);
                if (rtdbMatch && rtdbMatch[1]) projectId = rtdbMatch[1];
                else if (legacyMatch && legacyMatch[1]) projectId = legacyMatch[1];
                return projectId ? `${projectId}.firebasestorage.app` : '';
            } catch (_e) {
                return '';
            }
        }

        function getActiveFirebaseStorageBucket() {
            const explicit = String(
                firebaseStorageBucket
                || document.getElementById('firebaseStorageBucketInput')?.value
                || (typeof localStorage !== 'undefined' ? localStorage.getItem('macro_fb_storage_bucket_v12') : '')
                || ''
            ).trim().replace(/^gs:\/\//i, '').replace(/\/+$/, '');
            return explicit || deriveDefaultFirebaseStorageBucket(cloudEndpointUrl);
        }

        function updateFirebaseAuthModeUI() {
            const badge = document.getElementById('fbAuthModeBadge');
            const uidInput = document.getElementById('currentAdminUidDisplay');
            const keyInput = document.getElementById('firebaseApiKeyInput');
            const loginKeyInput = document.getElementById('loginFirebaseApiKeyInput');
            const strictChk = document.getElementById('firebaseAuthStrictToggle');
            const bucketInput = document.getElementById('firebaseStorageBucketInput');
            const cloudWarnBox = document.getElementById('cloudPlaintextSecurityWarningBox');
            const legacyOptInChk = document.getElementById('legacyPlaintextCloudOptInToggle');
            const ptAdminWarnBanner = document.getElementById('ptAdminSecurityWarningBanner');
            const ptAdminWarnText = document.getElementById('ptAdminSecurityWarningText');

            if (keyInput && keyInput.value.trim() !== firebaseWebApiKey) {
                keyInput.value = firebaseWebApiKey;
            }
            if (loginKeyInput && loginKeyInput.value.trim() !== firebaseWebApiKey) {
                loginKeyInput.value = firebaseWebApiKey;
            }
            if (strictChk) {
                strictChk.checked = !!firebaseAuthStrictMode;
            }
            if (legacyOptInChk) {
                legacyOptInChk.checked = isLegacyPlaintextCloudSyncConfirmed();
            }
            if (bucketInput) {
                if (firebaseStorageBucket && bucketInput.value.trim() !== firebaseStorageBucket) {
                    bucketInput.value = firebaseStorageBucket;
                }
                const derived = deriveDefaultFirebaseStorageBucket(cloudEndpointUrl);
                if (derived) {
                    bucketInput.placeholder = `Tự nhận: ${derived} (hoặc nhập bucket riêng)`;
                }
            }
            const activeUid = currentUser?.uid || sessionStorage.getItem('macro_fb_uid') || localStorage.getItem('macro_fb_uid') || '';
            if (uidInput) {
                uidInput.value = activeUid || (firebaseWebApiKey ? 'Chưa đăng nhập Auth' : 'Local Mode');
            }
            const needsInsecureCloudWarning = isFirebaseCloudUrl(cloudEndpointUrl) && !isStrictFirebaseAuthActive();
            const isCoachOrAdminRole = !currentUser || currentUser.actualRole === 'admin' || currentUser.actualRole === 'pt';
            if (cloudWarnBox) {
                cloudWarnBox.classList.toggle('hidden', !needsInsecureCloudWarning);
            }
            if (ptAdminWarnBanner) {
                ptAdminWarnBanner.classList.toggle('hidden', !(needsInsecureCloudWarning && isCoachOrAdminRole));
                if (ptAdminWarnText && needsInsecureCloudWarning) {
                    ptAdminWarnText.innerText = isLegacyPlaintextCloudSyncConfirmed()
                        ? 'Cảnh báo: Chế độ tương thích cũ đang BẬT (cho phép đồng bộ mật khẩu dạng chữ lên Firebase RTDB). Khuyến nghị Admin sớm nhập Firebase Web API Key để chuyển sang Firebase Auth an toàn.'
                        : 'Mật khẩu tài khoản được giữ an toàn trên máy và sẽ KHÔNG âm thầm đẩy dạng chữ lên Firebase RTDB khi chưa có Firebase Web API Key. Admin hãy cấu hình Web API Key trong mục Cài đặt Cloud để bật xác thực chuẩn.';
                }
            }
            if (badge) {
                if (firebaseWebApiKey) {
                    const hasToken = !!getActiveFirebaseIdToken();
                    const strictLabel = firebaseAuthStrictMode ? ' · Strict No-Plaintext' : '';
                    badge.className = hasToken
                        ? 'text-[10px] bg-zinc-900 text-white px-2.5 py-0.5 rounded-full font-extrabold'
                        : 'text-[10px] bg-zinc-100 text-black border border-zinc-300 px-2.5 py-0.5 rounded-full font-bold';
                    badge.innerText = hasToken
                        ? `🔐 Firebase Auth Active${strictLabel}`
                        : `🔑 Đã lưu API Key${strictLabel} (Chờ đăng nhập)`;
                } else if (cloudEndpointUrl) {
                    badge.className = 'text-[10px] bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full font-extrabold';
                    badge.innerText = isLegacyPlaintextCloudSyncConfirmed()
                        ? '⚠️ Chế độ tương thích cũ (Đã xác nhận đồng bộ MK)'
                        : '🛡️ Chưa bật Firebase Auth (Đang chặn đẩy MK plaintext)';
                } else {
                    badge.className = 'text-[10px] bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full font-bold';
                    badge.innerText = '⚡ Chế độ Cục bộ (Offline)';
                }
            }
        }

        async function firebaseAuthRestCall(endpointAction, email, password, persistSession = true) {
            const apiKey = (firebaseWebApiKey || document.getElementById('firebaseApiKeyInput')?.value || '').trim();
            if (!apiKey) throw new Error('NO_API_KEY');
            const url = `https://identitytoolkit.googleapis.com/v1/accounts:${endpointAction}?key=${encodeURIComponent(apiKey)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: usernameToFirebaseEmail(email),
                    password: String(password),
                    returnSecureToken: true
                })
            });
            const data = await res.json();
            if (!res.ok || data.error) {
                const errMsg = data?.error?.message || `HTTP_${res.status}`;
                const err = new Error(errMsg);
                err.code = errMsg;
                throw err;
            }
            const expiresAt = persistSession
                ? saveFirebaseAuthSessionTokens({
                    idToken: data.idToken,
                    localId: data.localId,
                    refreshToken: data.refreshToken || '',
                    expiresIn: data.expiresIn
                })
                : Date.now() + (Number(data.expiresIn || 3600) - 300) * 1000;

            return {
                idToken: data.idToken,
                localId: data.localId,
                email: data.email,
                refreshToken: data.refreshToken || '',
                expiresIn: Number(data.expiresIn || 3600),
                expiresAt
            };
        }

        function isValidEmailAddress(email) {
            const raw = String(email || '').trim().toLowerCase();
            return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw);
        }

        function getAccountRealEmail(acc) {
            if (!acc || typeof acc !== 'object') return '';
            const primary = String(acc.email || '').trim().toLowerCase();
            if (isValidEmailAddress(primary) && !primary.endsWith('@macropro.app')) return primary;
            const fbEmail = String(acc.firebaseEmail || '').trim().toLowerCase();
            if (isValidEmailAddress(fbEmail) && !fbEmail.endsWith('@macropro.app')) return fbEmail;
            return '';
        }

        function resolveAccountFirebaseEmail(accOrUsername) {
            if (accOrUsername && typeof accOrUsername === 'object') {
                const real = getAccountRealEmail(accOrUsername);
                if (real) return real;
                if (isValidEmailAddress(accOrUsername.firebaseEmail)) return String(accOrUsername.firebaseEmail).trim().toLowerCase();
                return usernameToFirebaseEmail(accOrUsername.username || '');
            }
            return usernameToFirebaseEmail(accOrUsername);
        }

        async function sendFirebasePasswordResetEmail(emailRaw) {
            const apiKey = (firebaseWebApiKey || localStorage.getItem('macro_fb_api_key_v11') || document.getElementById('firebaseApiKeyInput')?.value || '').trim();
            if (!apiKey) {
                const err = new Error('NO_API_KEY');
                err.code = 'NO_API_KEY';
                throw err;
            }
            const normalizedEmail = String(emailRaw || '').trim().toLowerCase();
            if (!isValidEmailAddress(normalizedEmail) || normalizedEmail.endsWith('@macropro.app')) {
                const err = new Error('INVALID_EMAIL');
                err.code = 'INVALID_EMAIL';
                throw err;
            }
            const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(apiKey)}`;
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    requestType: 'PASSWORD_RESET',
                    email: normalizedEmail
                })
            });
            const data = await res.json();
            if (!res.ok || data.error) {
                const errMsg = data?.error?.message || `HTTP_${res.status}`;
                const err = new Error(errMsg);
                err.code = errMsg;
                throw err;
            }
            return {
                email: data.email || normalizedEmail,
                sentAt: Date.now()
            };
        }

        let hasCompletedInitialCloudFetch = false;
        let _initialCloudFetchPromise = null;

        function resetInitialCloudFetchState() {
            hasCompletedInitialCloudFetch = false;
            _initialCloudFetchPromise = null;
        }

        function normalizeAccountUsernameKey(acc) {
            return String(acc && acc.username ? acc.username : '').trim().toLowerCase();
        }

        function hasNonEmptyCredential(val) {
            return typeof val === 'string' && val.trim().length > 0;
        }

        function mergeAccountRecordPreservingPassword(baseAcc, incomingAcc, options = {}) {
            if (!baseAcc && !incomingAcc) return null;
            if (!baseAcc) return { ...incomingAcc };
            if (!incomingAcc) return { ...baseAcc };

            const preferIncoming = options.preferIncoming !== false;
            const merged = preferIncoming
                ? { ...baseAcc, ...incomingAcc }
                : { ...incomingAcc, ...baseAcc };

            const baseTs = Number(baseAcc.passwordUpdatedAt) || 0;
            const incTs = Number(incomingAcc.passwordUpdatedAt) || 0;
            const baseHasPwd = hasNonEmptyCredential(baseAcc.password);
            const incHasPwd = hasNonEmptyCredential(incomingAcc.password);
            const baseCleared = baseAcc.passwordCleared === true;
            const incCleared = incomingAcc.passwordCleared === true;

            if (incCleared && incTs >= baseTs && !incHasPwd) {
                merged.password = '';
                merged.passwordCleared = true;
                merged.passwordUpdatedAt = incTs || Date.now();
            } else if (baseCleared && baseTs > incTs && !baseHasPwd) {
                merged.password = '';
                merged.passwordCleared = true;
                merged.passwordUpdatedAt = baseTs;
            } else if (baseHasPwd && incHasPwd) {
                if (incTs > baseTs) {
                    merged.password = incomingAcc.password;
                    merged.passwordUpdatedAt = incTs;
                } else if (baseTs > incTs) {
                    merged.password = baseAcc.password;
                    merged.passwordUpdatedAt = baseTs;
                } else {
                    merged.password = preferIncoming ? incomingAcc.password : baseAcc.password;
                    merged.passwordUpdatedAt = Math.max(baseTs, incTs);
                }
                merged.passwordCleared = false;
            } else if (incHasPwd) {
                merged.password = incomingAcc.password;
                merged.passwordCleared = false;
                if (incTs) merged.passwordUpdatedAt = incTs;
            } else if (baseHasPwd) {
                // Luôn bảo toàn mật khẩu hiện có nếu bản ghi cập nhật bị thiếu/trống trường password
                merged.password = baseAcc.password;
                merged.passwordCleared = false;
                if (baseTs) merged.passwordUpdatedAt = baseTs;
            } else {
                merged.password = '';
            }

            // Bảo toàn trường pin (nếu có sử dụng)
            if (!hasNonEmptyCredential(merged.pin)) {
                if (hasNonEmptyCredential(incomingAcc.pin)) merged.pin = incomingAcc.pin;
                else if (hasNonEmptyCredential(baseAcc.pin)) merged.pin = baseAcc.pin;
            }

            if (!merged.uid && (incomingAcc.uid || baseAcc.uid)) {
                merged.uid = incomingAcc.uid || baseAcc.uid;
            }
            if (!hasNonEmptyCredential(merged.email)) {
                if (hasNonEmptyCredential(incomingAcc.email)) merged.email = incomingAcc.email;
                else if (hasNonEmptyCredential(baseAcc.email)) merged.email = baseAcc.email;
            }
            if (!hasNonEmptyCredential(merged.firebaseEmail)) {
                if (hasNonEmptyCredential(incomingAcc.firebaseEmail)) merged.firebaseEmail = incomingAcc.firebaseEmail;
                else if (hasNonEmptyCredential(baseAcc.firebaseEmail)) merged.firebaseEmail = baseAcc.firebaseEmail;
            }
            return merged;
        }

        function mergeAccountsListsPreservingPasswords(localList, remoteList, options = {}) {
            const safeLocal = Array.isArray(localList) ? localList.filter(a => a && a.username) : [];
            const safeRemote = Array.isArray(remoteList) ? remoteList.filter(a => a && a.username) : [];
            const deletedSet = new Set(
                (Array.isArray(options.deletedUsernames) ? options.deletedUsernames : [])
                    .map(u => String(u || '').trim().toLowerCase())
                    .filter(Boolean)
            );
            const allowDeletions = !!options.allowDeletions;
            const preferRemote = !!options.preferRemote;

            const activePtUsername = (typeof currentUser !== 'undefined' && currentUser && currentUser.actualRole === 'pt')
                ? String(currentUser.username || '').trim().toLowerCase()
                : '';
            const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';

            const remoteByKey = new Map();
            safeRemote.forEach(a => {
                const k = normalizeAccountUsernameKey(a);
                if (k) remoteByKey.set(k, a);
            });

            const isProtectedFromCurrentPt = (remoteAcc) => {
                if (!activePtUsername || !remoteAcc) return false;
                const rKey = normalizeAccountUsernameKey(remoteAcc);
                if (rKey === activePtUsername) return false;
                if (remoteAcc.role === 'admin' || remoteAcc.role === 'pt') return true;
                const owner = String(remoteAcc.ownerPt || defaultRoot).trim().toLowerCase();
                return owner !== activePtUsername;
            };

            const sanitizeLocalRecordForPt = (acc) => {
                if (!activePtUsername || !acc) return acc;
                const k = normalizeAccountUsernameKey(acc);
                if (k === activePtUsername) return acc;
                // PT tuyệt đối không bao giờ được đẩy tài khoản role 'admin' hoặc 'pt' lên Cloud
                return {
                    ...acc,
                    role: 'member',
                    ownerPt: activePtUsername
                };
            };

            const mergedByKey = new Map();
            const order = [];

            const upsert = (acc, isRemote) => {
                const key = normalizeAccountUsernameKey(acc);
                if (!key) return;
                const remoteRef = remoteByKey.get(key);
                const protectedRemote = isProtectedFromCurrentPt(remoteRef);

                // Bảo vệ cứng: PT không được xóa hoặc ghi đè tài khoản của Admin hoặc PT khác trên Cloud
                if (protectedRemote) {
                    if (!isRemote) return;
                    if (!mergedByKey.has(key)) {
                        order.push(key);
                    }
                    mergedByKey.set(key, { ...remoteRef });
                    return;
                }

                if (deletedSet.has(key)) return;
                const safeAcc = isRemote ? acc : sanitizeLocalRecordForPt(acc);
                if (!mergedByKey.has(key)) {
                    order.push(key);
                    mergedByKey.set(key, { ...safeAcc });
                } else {
                    const existing = mergedByKey.get(key);
                    const updated = isRemote
                        ? mergeAccountRecordPreservingPassword(existing, safeAcc, { preferIncoming: preferRemote })
                        : mergeAccountRecordPreservingPassword(existing, safeAcc, { preferIncoming: !preferRemote });
                    mergedByKey.set(key, updated);
                }
            };

            if (preferRemote) {
                safeRemote.forEach(a => upsert(a, true));
                safeLocal.forEach(a => {
                    const key = normalizeAccountUsernameKey(a);
                    if (allowDeletions && !mergedByKey.has(key)) return;
                    upsert(a, false);
                });
            } else {
                safeLocal.forEach(a => upsert(a, false));
                safeRemote.forEach(a => {
                    const key = normalizeAccountUsernameKey(a);
                    if (allowDeletions && deletedSet.has(key) && !isProtectedFromCurrentPt(a)) return;
                    upsert(a, true);
                });
            }

            return order.map(k => mergedByKey.get(k)).filter(Boolean);
        }

        function sanitizeUserAccountsForCloud(accountsList, remoteAccountsList = null, options = {}) {
            const merged = Array.isArray(remoteAccountsList)
                ? mergeAccountsListsPreservingPasswords(accountsList, remoteAccountsList, options)
                : (Array.isArray(accountsList) ? accountsList.filter(a => a && a.username) : []);

            const strictAuthActive = typeof isStrictFirebaseAuthActive === 'function' && isStrictFirebaseAuthActive();
            const stripPlaintext = strictAuthActive || shouldStripPlaintextPasswordsForCloudSync(options);

            return merged.map(acc => {
                const copy = { ...acc };
                if (strictAuthActive) {
                    // Chế độ Bảo mật cao (Firebase Auth Only): tuyệt đối không đẩy mật khẩu dạng chữ lên RTDB
                    delete copy.password;
                    copy.authProtected = true;
                    copy.authManagedByFirebase = true;
                    delete copy.plaintextCloudBlocked;
                } else if (stripPlaintext) {
                    // Chưa cấu hình Firebase Web API Key và Admin chưa xác nhận chế độ tương thích cũ -> chặn đẩy mật khẩu plaintext lên Cloud
                    delete copy.password;
                    copy.plaintextCloudBlocked = true;
                    if (copy.uid) copy.authProtected = true;
                } else {
                    // Đã xác nhận rõ chế độ tương thích cũ (hoặc chạy cục bộ không đẩy lên Firebase RTDB)
                    delete copy.plaintextCloudBlocked;
                    if (copy.uid) copy.authProtected = true;
                }
                return copy;
            });
        }

        function buildUserAccountsByIdMap(accountsList, deletedUsernames = []) {
            const map = {};
            if (Array.isArray(accountsList)) {
                accountsList.forEach(acc => {
                    const key = normalizeAccountUsernameKey(acc);
                    if (!key) return;
                    const safeKey = (typeof sanitizeFirebaseKey === 'function')
                        ? (sanitizeFirebaseKey(key) || key)
                        : key.replace(/[.#$\[\]\/]+/g, '_');
                    map[safeKey] = { ...acc };
                });
            }
            if (Array.isArray(deletedUsernames)) {
                deletedUsernames.forEach(u => {
                    const key = String(u || '').trim().toLowerCase();
                    if (!key) return;
                    const safeKey = (typeof sanitizeFirebaseKey === 'function')
                        ? (sanitizeFirebaseKey(key) || key)
                        : key.replace(/[.#$\[\]\/]+/g, '_');
                    map[safeKey] = null;
                });
            }
            return map;
        }

        function filterAccountsForActiveUserRole(accountsList) {
            const list = Array.isArray(accountsList) ? accountsList.filter(a => a && a.username) : [];
            if (!currentUser) return list;
            const role = currentUser.actualRole || currentUser.role;
            if (role === 'admin') return list;
            const me = String(currentUser.username || '').trim().toLowerCase();
            if (role === 'member') {
                return list.filter(a => String(a.username || '').trim().toLowerCase() === me);
            }
            if (role === 'pt') {
                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                return list.filter(a => {
                    const uname = String(a.username || '').trim().toLowerCase();
                    if (uname === me) return true;
                    if (a.role === 'admin' || a.role === 'pt') return false;
                    return String(a.ownerPt || defaultRoot).trim().toLowerCase() === me;
                });
            }
            return list;
        }

        function filterProfilesForActiveUserRole(profilesMap) {
            if (!profilesMap || typeof profilesMap !== 'object') return {};
            if (!currentUser) return profilesMap;
            const role = currentUser.actualRole || currentUser.role;
            if (role === 'admin') return profilesMap;
            const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
            const scoped = {};
            Object.keys(profilesMap).forEach(k => {
                const prof = profilesMap[k];
                if (!prof || typeof prof !== 'object') return;
                if (typeof canCurrentUserAccessProfile === 'function') {
                    if (canCurrentUserAccessProfile(prof, k)) scoped[k] = prof;
                } else if (role === 'member') {
                    if (currentUser.assignedProfile && currentUser.assignedProfile === k) scoped[k] = prof;
                } else if (role === 'pt') {
                    const owner = String(prof.ownerPt || defaultRoot).trim().toLowerCase();
                    if (owner === String(currentUser.username || '').trim().toLowerCase()) scoped[k] = prof;
                }
            });
            return scoped;
        }

        function pruneClientStorageByCurrentUserRole() {
            if (!currentUser) return;
            const role = currentUser.actualRole || currentUser.role;
            if (role !== 'member' && role !== 'pt') return;

            const currentProfiles = typeof getProfiles === 'function' ? getProfiles() : {};
            const scopedProfiles = filterProfilesForActiveUserRole(currentProfiles);
            if (Object.keys(scopedProfiles).length !== Object.keys(currentProfiles).length) {
                if (typeof saveProfilesSafe === 'function') saveProfilesSafe(scopedProfiles, { skipTombstoneTracking: true });
            }

            if (Array.isArray(userAccounts)) {
                const scopedAccounts = filterAccountsForActiveUserRole(userAccounts);
                if (scopedAccounts.length !== userAccounts.length) {
                    userAccounts = scopedAccounts;
                    try { localStorage.setItem('macro_accounts_v11', JSON.stringify(scopedAccounts)); } catch (_e) {}
                }
            }
        }

        async function fetchRemoteAccountsOnlyFromFirebase() {
            if (!cloudEndpointUrl) return null;
            const cleanRoot = getFirebaseBaseRootUrl(cloudEndpointUrl);
            if (!cleanRoot || (!cleanRoot.includes('firebaseio.com') && !cleanRoot.includes('firebasedatabase.app'))) {
                return null;
            }
            try {
                const accountsUrl = appendFirebaseAuthParam(`${cleanRoot}/macro_pro_v11/userAccounts.json`);
                const accountsByIdUrl = appendFirebaseAuthParam(`${cleanRoot}/macro_pro_v11/userAccountsById.json`);
                const [arrRes, mapRes] = await Promise.allSettled([
                    fetchWithSafeTimeout(accountsUrl, {}, 8000),
                    fetchWithSafeTimeout(accountsByIdUrl, {}, 8000)
                ]);
                const rawArr = (arrRes.status === 'fulfilled' && arrRes.value && arrRes.value.ok)
                    ? await safeParseJsonResponse(arrRes.value)
                    : null;
                const rawMap = (mapRes.status === 'fulfilled' && mapRes.value && mapRes.value.ok)
                    ? await safeParseJsonResponse(mapRes.value)
                    : null;
                return normalizeCloudAccountsList(rawArr, rawMap);
            } catch (_err) {
                return null;
            }
        }

        async function syncPtAgendaToCloudSafe(ownerKey, slots) {
            if (!cloudEndpointUrl || !ownerKey) return false;
            const cleanRoot = getFirebaseBaseRootUrl(cloudEndpointUrl);
            if (!cleanRoot || (!cleanRoot.includes('firebaseio.com') && !cleanRoot.includes('firebasedatabase.app'))) {
                return false;
            }
            if (!hasCompletedInitialCloudFetch) return false;
            try {
                await ensureValidFirebaseIdToken();
                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                const safeOwner = sanitizeFirebaseKey(String(ownerKey).trim().toLowerCase()) || defaultRoot;
                const agendaUrl = appendFirebaseAuthParam(`${cleanRoot}/macro_pro_v11/ptAgendaByOwner/${encodeURIComponent(safeOwner)}.json`);
                const res = await fetchWithSafeTimeout(agendaUrl, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json;charset=utf-8' },
                    body: JSON.stringify({
                        slots: Array.isArray(slots) ? slots : [],
                        updatedAt: Date.now()
                    })
                }, 8000);
                return !!(res && res.ok);
            } catch (_e) {
                return false;
            }
        }

        function hydrateAccountsPasswordsFromCloudData(cloudData) {
            if (!cloudData || typeof cloudData !== 'object') return false;
            const parsedCloudAccs = normalizeCloudAccountsList(cloudData.userAccounts, cloudData.userAccountsById);
            if (!parsedCloudAccs || parsedCloudAccs.length === 0) return false;
            const merged = mergeAccountsListsPreservingPasswords(userAccounts, parsedCloudAccs, { preferRemote: true });
            const scoped = filterAccountsForActiveUserRole(merged);
            if (scoped.length > 0) {
                userAccounts = scoped;
                if (typeof saveUserAccountsSafe === 'function') {
                    saveUserAccountsSafe(userAccounts);
                }
                return true;
            }
            return false;
        }

        async function ensureInitialCloudFetchCompleted(options = {}) {
            if (!cloudEndpointUrl) {
                hasCompletedInitialCloudFetch = true;
                return true;
            }
            if (hasCompletedInitialCloudFetch) return true;
            if (_initialCloudFetchPromise) return _initialCloudFetchPromise;

            _initialCloudFetchPromise = (async () => {
                try {
                    await ensureValidFirebaseIdToken();
                    const isMemberRole = currentUser && (currentUser.role === 'member' || currentUser.actualRole === 'member');
                    const activeUid = currentUser?.uid || sessionStorage.getItem('macro_fb_uid') || localStorage.getItem('macro_fb_uid') || '';

                    // Học viên đã bật Firebase Auth: tải nhánh /users/{uid} để xác nhận fetch ban đầu
                    if (isMemberRole && activeUid && firebaseWebApiKey && getActiveFirebaseIdToken()) {
                        const userBranchUrl = formatCloudUserUidBranchUrl(cloudEndpointUrl, activeUid);
                        const uRes = await fetchWithSafeTimeout(userBranchUrl, {}, 8000);
                        if (uRes.ok) {
                            const uData = await safeParseJsonResponse(uRes);
                            if (uData && typeof uData === 'object') {
                                const pName = String(uData.clientName || currentUser.assignedProfile || currentUser.displayName || currentUser.username || '').trim();
                                if (pName) {
                                    const localProfiles = getProfiles();
                                    localProfiles[pName] = normalizeProfileSchema(
                                        mergeProfileBySectionTimestamps(localProfiles[pName], normalizeProfileSchema(uData, pName)),
                                        pName
                                    );
                                    saveProfilesSafe(localProfiles);
                                }
                            }
                            hasCompletedInitialCloudFetch = true;
                            return true;
                        }
                    }

                    const targetUrl = formatCloudFetchUrl(cloudEndpointUrl);
                    const res = await fetchWithSafeTimeout(targetUrl, {}, 8000);
                    if (res.status === 401 && !options._retriedAfterAuthRefresh) {
                        const refreshedToken = await ensureValidFirebaseIdToken(true);
                        if (refreshedToken) {
                            _initialCloudFetchPromise = null;
                            return await ensureInitialCloudFetchCompleted({ ...options, _retriedAfterAuthRefresh: true });
                        }
                    }
                    if (!res.ok) return false;

                    const cloudData = await safeParseJsonResponse(res);
                    if (cloudData && typeof cloudData === 'object') {
                        if (cloudData.deletedProfiles && typeof cloudData.deletedProfiles === 'object') {
                            const mergedTombstones = mergeDeletedProfilesTombstones(getDeletedProfilesTombstones(), cloudData.deletedProfiles);
                            saveDeletedProfilesTombstones(mergedTombstones, { immediateIdb: false });
                        }
                        const activeTombstones = getDeletedProfilesTombstones();
                        hydrateAccountsPasswordsFromCloudData(cloudData);
                        if (cloudData.profiles && typeof cloudData.profiles === 'object') {
                            const localProfiles = getProfiles();
                            Object.keys(cloudData.profiles).forEach(pKey => {
                                const rawP = cloudData.profiles[pKey];
                                if (!rawP || typeof rawP !== 'object') return;
                                const displayKey = String(rawP.clientName || pKey).trim();
                                if (!displayKey) return;
                                const normalizedRemote = normalizeProfileSchema(rawP, displayKey);
                                if (isProfileTombstoned(displayKey, normalizedRemote, activeTombstones)) return;
                                if (currentUser && typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(normalizedRemote, displayKey)) {
                                    return;
                                }
                                localProfiles[displayKey] = normalizeProfileSchema(
                                    mergeProfileBySectionTimestamps(localProfiles[displayKey], normalizedRemote),
                                    displayKey
                                );
                            });
                            Object.keys(localProfiles).forEach(k => {
                                if (isProfileTombstoned(k, localProfiles[k], activeTombstones)) delete localProfiles[k];
                            });
                            saveProfilesSafe(filterProfilesForActiveUserRole(localProfiles), { skipTombstoneTracking: true });
                        }
                    }
                    hasCompletedInitialCloudFetch = true;
                    return true;
                } catch (_err) {
                    return false;
                } finally {
                    _initialCloudFetchPromise = null;
                }
            })();

            return _initialCloudFetchPromise;
        }

        function isValidCloudEndpointUrl(rawUrl) {
            if (!rawUrl || typeof rawUrl !== 'string') return false;
            try {
                const parsed = new URL(rawUrl.trim());
                if (parsed.protocol === 'https:') return true;
                if (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')) return true;
                return false;
            } catch (e) {
                return false;
            }
        }

        function isTrustedCloudQueryOverride(rawUrl) {
            if (!isValidCloudEndpointUrl(rawUrl)) return false;
            try {
                const parsed = new URL(rawUrl.trim());
                if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return true;
                if (typeof window !== 'undefined' && window.location && parsed.origin === window.location.origin) return true;
                if (DEFAULT_FIXED_FIREBASE_URL) {
                    const defaultOrigin = new URL(DEFAULT_FIXED_FIREBASE_URL).origin;
                    if (parsed.origin === defaultOrigin) return true;
                }
                const savedLocal = (typeof localStorage !== 'undefined') ? (localStorage.getItem('macro_cloud_url_v11') || '').trim() : '';
                if (savedLocal && isValidCloudEndpointUrl(savedLocal)) {
                    if (parsed.origin === new URL(savedLocal).origin) return true;
                }
                return false;
            } catch (_e) {
                return false;
            }
        }

        function initCloudSyncConfig() {
            const urlParams = new URLSearchParams(window.location.search);
            const cloudFromUrl = urlParams.get('cloud');
            const savedLocalCloud = localStorage.getItem('macro_cloud_url_v11');
            const savedApiKey = localStorage.getItem('macro_fb_api_key_v11') || '';

            const decodedCloudFromUrl = cloudFromUrl ? decodeURIComponent(cloudFromUrl).trim() : '';
            if (decodedCloudFromUrl && isTrustedCloudQueryOverride(decodedCloudFromUrl)) {
                cloudEndpointUrl = decodedCloudFromUrl;
                localStorage.setItem('macro_cloud_url_v11', cloudEndpointUrl);
            } else {
                if (decodedCloudFromUrl) {
                    console.warn('[Security] Blocked untrusted ?cloud= URL override:', decodedCloudFromUrl);
                }
                if (savedLocalCloud !== null && savedLocalCloud !== undefined && savedLocalCloud.trim() !== '') {
                    const trimmedSaved = savedLocalCloud.trim();
                    cloudEndpointUrl = isValidCloudEndpointUrl(trimmedSaved) ? trimmedSaved : DEFAULT_FIXED_FIREBASE_URL;
                } else {
                    cloudEndpointUrl = DEFAULT_FIXED_FIREBASE_URL;
                    localStorage.setItem('macro_cloud_url_v11', cloudEndpointUrl);
                }
            }

            // Bảo mật: Không đọc API Key từ tham số URL công khai, chỉ đọc từ bộ nhớ cục bộ an toàn
            firebaseWebApiKey = savedApiKey.trim();
            if (firebaseWebApiKey && Array.isArray(userAccounts) && userAccounts.length > 0 && typeof saveUserAccountsSafe === 'function') {
                saveUserAccountsSafe();
            }

            const cloudEl = document.getElementById('cloudEndpointInput');
            const loginCloudEl = document.getElementById('loginCloudUrlInput');
            const apiKeyEl = document.getElementById('firebaseApiKeyInput');
            const loginApiKeyEl = document.getElementById('loginFirebaseApiKeyInput');
            if (cloudEl) cloudEl.value = cloudEndpointUrl;
            if (loginCloudEl) loginCloudEl.value = cloudEndpointUrl;
            if (apiKeyEl) apiKeyEl.value = firebaseWebApiKey;
            if (loginApiKeyEl) loginApiKeyEl.value = firebaseWebApiKey;
            updateCloudStatusBadges();
            updateFirebaseAuthModeUI();
        }

        function resetToFixedDefaultCloud() {
            cloudEndpointUrl = DEFAULT_FIXED_FIREBASE_URL;
            localStorage.setItem('macro_cloud_url_v11', cloudEndpointUrl);
            const cloudEl = document.getElementById('cloudEndpointInput');
            const loginCloudEl = document.getElementById('loginCloudUrlInput');
            if (cloudEl) cloudEl.value = cloudEndpointUrl;
            if (loginCloudEl) loginCloudEl.value = cloudEndpointUrl;
            updateCloudStatusBadges();
            showToastNotification('Đã đặt lại Endpoint về Database cố định mặc định!', '🔒');
        }

        // =========================================================================
        // ENGINE LƯU TRỮ DUNG LƯỢNG LỚN INDEXEDDB + SECTION-LEVEL MERGE + OFFLINE QUEUE
        // =========================================================================
        const IDB_DB_NAME = 'MacroWorkoutProDB_v11';
        const IDB_STORE_NAME = 'kv_store';
        const IDB_PENDING_QUEUE_KEY = 'macro_pending_changes_v12';
        let _idbInstancePromise = null;
        let _inMemoryProfilesCache = null;
        let pendingOfflineCloudSync = false;
        let pendingSectionChangesQueue = {};

        // 4 Nhánh dữ liệu độc lập chống xung đột (Section-Level Merge) khi PT & Học viên dùng song song
        const PROFILE_SECTION_KEYS = {
            nutrition: [
                'gender', 'age', 'height', 'bodyFat', 'navyNeck', 'navyWaist', 'navyHip',
                'activity', 'goal', 'dayType', 'proPerKg', 'fatPerKg', 'mealsCount',
                'customWholeEggs', 'customEggWhites', 'customWhey', 'subProteinFixed',
                'meatSource1', 'meatSource2', 'meatSplitRatio', 'carbSource1', 'carbSource2',
                'veggieTotalSelect', 'vegSource1', 'vegSource2', 'fatSourceSelect',
                'mealTimingMode', 'isHouseholdPortionMode', 'socialMeal1', 'socialMeal2',
                'socialMealTargetSlot', 'waterCupsConsumed', 'plateauCalorieAdjustment',
                'isFemaleLutealPhaseActive', 'isFamilyMealPrepMode', 'familyMemberCount',
                'isFriendlyMealMode', 'mealStylePreset', 'selectedSupplements', 'customMealPresets',
                'todayCheckedMeals', 'todayCheckedMealsDate', 'selectedInjuries', 'injuryAssessments', 'painHistoryLogs', 'clinicalNotes'
            ],
            workout: [
                'isDeloadWeek', 'isExpressWorkoutMode', 'exerciseSetupNotes', 'athleteTier', 'mesocycleWeek', 'rmBench', 'rmSquat', 'rmDeadlift', 'workoutPlan',
                'selectedWorkoutProgramKey', 'workoutLockedByAdmin',
                'workoutSessionHistory', 'exercisePrRecords', 'isTravelWorkoutMode',
                'workoutSplitMode', 'dailyBioReadiness', 'disciplineStreakLog', 'weeklyAdherenceFlags'
            ],
            weightLogs: [
                'weight', 'targetWeight', 'weightLogs', 'bodyMeasurementLogs',
                'beforePhotoLabel', 'afterPhotoLabel', 'photoUpdatedAt', 'photoCloudUrls', 'weeklyCheckinNote', 'coachReviewNote'
            ],
            package: [
                'ownerPt', 'ptPackage', 'packageFeeVnd', 'packageFeePaidVnd', 'sessionUnitPriceVnd', 'packageLifecycleState', 'isAccountLocked'
            ]
        };

        const SECTION_TS_FIELD = {
            nutrition: 'nutritionUpdatedAt',
            workout: 'workoutUpdatedAt',
            weightLogs: 'weightLogsUpdatedAt',
            package: 'packageUpdatedAt'
        };

        function extractProfileSectionPayload(profileObj, sectionName) {
            const p = profileObj || {};
            const keys = PROFILE_SECTION_KEYS[sectionName] || [];
            const tsField = SECTION_TS_FIELD[sectionName];
            const out = {};
            keys.forEach(k => {
                if (p[k] !== undefined) out[k] = p[k];
            });
            out[tsField] = Number(p[tsField]) || Date.now();
            return out;
        }

        function normalizeComparableSectionValue(val) {
            if (val === undefined || val === null) return null;
            if (Array.isArray(val)) return val.map(normalizeComparableSectionValue);
            if (typeof val === 'object') {
                const sorted = {};
                Object.keys(val).sort().forEach(k => {
                    if (val[k] !== undefined) sorted[k] = normalizeComparableSectionValue(val[k]);
                });
                return sorted;
            }
            return val;
        }

        function areSectionFieldValuesEqual(a, b) {
            return JSON.stringify(normalizeComparableSectionValue(a)) === JSON.stringify(normalizeComparableSectionValue(b));
        }

        function stampChangedProfileSections(prevProfile, nextProfile, forcedSections = null) {
            const nowTs = Date.now();
            const prev = prevProfile ? hydrateLegacySectionsIntoRoot({ ...prevProfile }) : {};
            const next = hydrateLegacySectionsIntoRoot({ ...(nextProfile || {}) });
            let anySectionChanged = !prevProfile;

            Object.keys(PROFILE_SECTION_KEYS).forEach(sec => {
                const tsField = SECTION_TS_FIELD[sec];
                const keys = PROFILE_SECTION_KEYS[sec];
                const prevTs = Math.max(Number(prev[tsField]) || 0, Number(prevProfile?.sections?.[sec]?.[tsField]) || 0);
                const nextTs = Number(next[tsField]) || 0;

                if (Array.isArray(forcedSections) && forcedSections.includes(sec)) {
                    next[tsField] = Math.max(nowTs, prevTs + 1);
                    anySectionChanged = true;
                    return;
                }
                if (!prevProfile) {
                    next[tsField] = nextTs || nowTs;
                    return;
                }
                const hasDiff = keys.some(k => !areSectionFieldValuesEqual(prev[k], next[k]));
                if (hasDiff) {
                    next[tsField] = Math.max(nowTs, prevTs + 1);
                    anySectionChanged = true;
                } else {
                    next[tsField] = Math.max(prevTs, nextTs) || nowTs;
                }
            });

            if (anySectionChanged || !next.updatedAt) {
                next.updatedAt = new Date(nowTs).toISOString();
            } else if (prev.updatedAt && !next.updatedAt) {
                next.updatedAt = prev.updatedAt;
            }

            // Chỉ giữ cấu trúc phẳng chuẩn hóa duy nhất ở tầng gốc, loại bỏ bản sao next.sections
            delete next.sections;
            return next;
        }

        function resolveFreshSectionSource(prof, sec, tsField, baseTs) {
            const nested = (prof && prof.sections && prof.sections[sec] && typeof prof.sections[sec] === 'object')
                ? prof.sections[sec]
                : null;
            const topTs = Number(prof?.[tsField]) || 0;
            const nestedTs = nested ? (Number(nested[tsField]) || 0) : 0;
            if (nested && nestedTs > topTs) {
                return { obj: nested, fallback: prof, ts: nestedTs };
            }
            return { obj: prof, fallback: nested || prof, ts: Math.max(topTs, nestedTs) || baseTs || 0 };
        }

        function mergeProfileBySectionTimestamps(localProf, cloudProf) {
            if (!localProf) return hydrateLegacySectionsIntoRoot({ ...cloudProf });
            if (!cloudProf) return hydrateLegacySectionsIntoRoot({ ...localProf });

            const localBaseTs = localProf.updatedAt ? (new Date(localProf.updatedAt).getTime() || 0) : 0;
            const cloudBaseTs = cloudProf.updatedAt ? (new Date(cloudProf.updatedAt).getTime() || 0) : 0;
            const merged = (cloudBaseTs > localBaseTs)
                ? { ...localProf, ...cloudProf }
                : { ...cloudProf, ...localProf };

            // So sánh độc lập từng nhánh (nutrition, workout, weightLogs, package) và đọc tương thích ngược cả dữ liệu legacy trong sections[sec]
            Object.keys(PROFILE_SECTION_KEYS).forEach(sec => {
                const tsField = SECTION_TS_FIELD[sec];
                const keys = PROFILE_SECTION_KEYS[sec];

                const localSrc = resolveFreshSectionSource(localProf, sec, tsField, localBaseTs);
                const cloudSrc = resolveFreshSectionSource(cloudProf, sec, tsField, cloudBaseTs);

                const cloudWins = cloudSrc.ts > localSrc.ts;
                const winner = cloudWins ? cloudSrc.obj : localSrc.obj;
                const winnerFallback = cloudWins ? cloudSrc.fallback : localSrc.fallback;
                const winningTs = Math.max(cloudSrc.ts, localSrc.ts) || Date.now();

                keys.forEach(k => {
                    if (winner && winner[k] !== undefined) {
                        merged[k] = winner[k];
                    } else if (winnerFallback && winnerFallback[k] !== undefined) {
                        merged[k] = winnerFallback[k];
                    }
                });
                merged[tsField] = winningTs;
            });

            // Không nhân đôi dữ liệu 4 nhánh vào merged.sections — chỉ giữ 1 cấu trúc phẳng gọn nhất
            delete merged.sections;
            return merged;
        }

        function detectChangedSectionsBetween(prevProf, nextProf, fallbackAllWhenEmpty = false) {
            if (!prevProf || !nextProf) return ['nutrition', 'workout', 'weightLogs', 'package'];
            const normPrev = normalizeProfileSchema(prevProf, prevProf.clientName || '');
            const normNext = normalizeProfileSchema(nextProf, nextProf.clientName || '');
            const changed = [];
            Object.keys(PROFILE_SECTION_KEYS).forEach(sec => {
                const keys = PROFILE_SECTION_KEYS[sec];
                const isDiff = keys.some(k => !areSectionFieldValuesEqual(normPrev[k], normNext[k]));
                if (isDiff) changed.push(sec);
            });
            if (changed.length === 0 && fallbackAllWhenEmpty) {
                return ['nutrition', 'workout', 'weightLogs', 'package'];
            }
            return changed;
        }

        let _lastIdbQuotaError = false;
        let _idbProfilesWriteTimer = null;
        let _idbProfilesPendingPayload = null;

        function openMacroIndexedDB() {
            if (_idbInstancePromise) return _idbInstancePromise;
            _idbInstancePromise = new Promise((resolve) => {
                if (!('indexedDB' in window)) return resolve(null);
                try {
                    const req = indexedDB.open(IDB_DB_NAME, 1);
                    req.onupgradeneeded = (e) => {
                        const db = e.target.result;
                        if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
                            db.createObjectStore(IDB_STORE_NAME);
                        }
                    };
                    req.onsuccess = (e) => resolve(e.target.result);
                    req.onerror = () => resolve(null);
                } catch (err) {
                    resolve(null);
                }
            });
            return _idbInstancePromise;
        }

        async function idbSetItem(key, value) {
            _lastIdbQuotaError = false;
            const db = await openMacroIndexedDB();
            if (!db) return false;
            return new Promise((resolve) => {
                try {
                    const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
                    tx.objectStore(IDB_STORE_NAME).put(value, key);
                    tx.oncomplete = () => resolve(true);
                    const handleErr = (ev) => {
                        const err = ev?.target?.error || tx.error;
                        if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
                            _lastIdbQuotaError = true;
                        }
                        resolve(false);
                    };
                    tx.onerror = handleErr;
                    tx.onabort = handleErr;
                } catch (err) {
                    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
                        _lastIdbQuotaError = true;
                    }
                    resolve(false);
                }
            });
        }

        async function idbGetItem(key) {
            const db = await openMacroIndexedDB();
            if (!db) return undefined;
            return new Promise((resolve) => {
                try {
                    const tx = db.transaction(IDB_STORE_NAME, 'readonly');
                    const req = tx.objectStore(IDB_STORE_NAME).get(key);
                    req.onsuccess = () => resolve(req.result);
                    req.onerror = () => resolve(undefined);
                } catch (err) {
                    resolve(undefined);
                }
            });
        }

        async function idbDeleteItem(key) {
            const db = await openMacroIndexedDB();
            if (!db) return false;
            return new Promise((resolve) => {
                try {
                    const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
                    tx.objectStore(IDB_STORE_NAME).delete(key);
                    tx.oncomplete = () => resolve(true);
                    tx.onerror = () => resolve(false);
                } catch (err) {
                    resolve(false);
                }
            });
        }

        async function idbGetAllKeys() {
            const db = await openMacroIndexedDB();
            if (!db) return [];
            return new Promise((resolve) => {
                try {
                    const tx = db.transaction(IDB_STORE_NAME, 'readonly');
                    const store = tx.objectStore(IDB_STORE_NAME);
                    if (typeof store.getAllKeys === 'function') {
                        const req = store.getAllKeys();
                        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
                        req.onerror = () => resolve([]);
                    } else {
                        const keys = [];
                        const cursorReq = store.openCursor();
                        cursorReq.onsuccess = (e) => {
                            const cursor = e.target.result;
                            if (cursor) {
                                keys.push(cursor.key);
                                cursor.continue();
                            } else {
                                resolve(keys);
                            }
                        };
                        cursorReq.onerror = () => resolve(keys);
                    }
                } catch (err) {
                    resolve([]);
                }
            });
        }

        async function enqueueOfflineSectionChange(clientName, sectionsList, uid = '') {
            if (!clientName) return;
            const secs = Array.isArray(sectionsList) && sectionsList.length > 0
                ? sectionsList
                : ['nutrition', 'workout', 'weightLogs', 'package'];
            const existing = pendingSectionChangesQueue[clientName] || { sections: {}, uid: uid || '', queuedAt: 0 };
            const nowTs = Date.now();
            secs.forEach(s => {
                existing.sections[s] = nowTs;
            });
            if (uid) existing.uid = uid;
            existing.queuedAt = nowTs;
            pendingSectionChangesQueue[clientName] = existing;
            pendingOfflineCloudSync = true;
            try {
                localStorage.setItem(IDB_PENDING_QUEUE_KEY, JSON.stringify(pendingSectionChangesQueue));
            } catch (e) {}
            await idbSetItem(IDB_PENDING_QUEUE_KEY, pendingSectionChangesQueue);
        }

        async function clearOfflineSectionChange(clientName, sectionsCleared = null) {
            if (!clientName) {
                pendingSectionChangesQueue = {};
            } else if (pendingSectionChangesQueue[clientName]) {
                if (Array.isArray(sectionsCleared)) {
                    sectionsCleared.forEach(s => delete pendingSectionChangesQueue[clientName].sections[s]);
                    if (Object.keys(pendingSectionChangesQueue[clientName].sections || {}).length === 0) {
                        delete pendingSectionChangesQueue[clientName];
                    }
                } else {
                    delete pendingSectionChangesQueue[clientName];
                }
            }
            pendingOfflineCloudSync = Object.keys(pendingSectionChangesQueue).length > 0;
            try {
                localStorage.setItem(IDB_PENDING_QUEUE_KEY, JSON.stringify(pendingSectionChangesQueue));
            } catch (e) {}
            await idbSetItem(IDB_PENDING_QUEUE_KEY, pendingSectionChangesQueue);
        }

        async function flushOfflinePendingQueue() {
            if (!cloudEndpointUrl) return false;
            const savedQueue = (await idbGetItem(IDB_PENDING_QUEUE_KEY)) || (() => {
                try { return JSON.parse(localStorage.getItem(IDB_PENDING_QUEUE_KEY) || '{}'); } catch (e) { return {}; }
            })();
            if (savedQueue && typeof savedQueue === 'object') {
                pendingSectionChangesQueue = { ...savedQueue, ...pendingSectionChangesQueue };
            }
            const clientNames = Object.keys(pendingSectionChangesQueue);
            if (clientNames.length === 0) return false;

            let anyFlushed = false;
            for (const cName of clientNames) {
                const entry = pendingSectionChangesQueue[cName];
                const secs = Object.keys(entry?.sections || {});
                if (secs.length === 0) {
                    await clearOfflineSectionChange(cName);
                    continue;
                }
                const ok = await pushAllDataToCloud(false, {
                    onlyCurrentProfile: true,
                    clientName: cName,
                    changedSections: secs,
                    targetUid: entry.uid || ''
                });
                if (ok) {
                    anyFlushed = true;
                }
            }
            if (anyFlushed) {
                showToastNotification('☁️ Đã tự động đồng bộ các nhánh thay đổi trong hàng đợi Offline lên Cloud!', '✅');
            }
            return anyFlushed;
        }

        function stripPhotosFromProfile(rawProfile) {
            if (!rawProfile || typeof rawProfile !== 'object') return rawProfile;
            const clone = { ...rawProfile };
            delete clone.beforeAfterPhotoData;
            if (clone.sections && typeof clone.sections === 'object') {
                const cleanSections = { ...clone.sections };
                if (cleanSections.weightLogs && typeof cleanSections.weightLogs === 'object') {
                    const cleanWl = { ...cleanSections.weightLogs };
                    delete cleanWl.beforeAfterPhotoData;
                    cleanSections.weightLogs = cleanWl;
                }
                clone.sections = cleanSections;
            }
            return clone;
        }

        function stripPhotosFromProfilesMap(profilesObj) {
            const clean = {};
            if (profilesObj && typeof profilesObj === 'object') {
                Object.keys(profilesObj).forEach(k => {
                    clean[k] = stripPhotosFromProfile(profilesObj[k]);
                });
            }
            return clean;
        }

        function hashStringShortHex(input) {
            let h = 2166136261;
            const s = String(input || '');
            for (let i = 0; i < s.length; i++) {
                h ^= s.charCodeAt(i);
                h = Math.imul(h, 16777619);
            }
            return (h >>> 0).toString(16).padStart(8, '0');
        }

        function getLegacyPhotoClientKey(clientName) {
            const raw = String(clientName || document.getElementById('clientName')?.value || localStorage.getItem('macro_active_profile_v11') || 'default').trim().toLowerCase();
            const safe = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'default';
            return `macro_photos_v12_${safe}`;
        }

        function getSafePhotoClientKey(clientName) {
            const raw = String(clientName || document.getElementById('clientName')?.value || localStorage.getItem('macro_active_profile_v11') || 'default').trim().normalize('NFC').toLowerCase();
            const safe = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'default';
            const hash = hashStringShortHex(raw);
            return `macro_photos_v12_${safe}_${hash}`;
        }

        function hasLegacyPhotoKeyCollision(clientName) {
            const targetLegacy = getLegacyPhotoClientKey(clientName);
            const names = Object.keys(typeof getProfiles === 'function' ? getProfiles() : {});
            let matches = 0;
            for (const n of names) {
                if (getLegacyPhotoClientKey(n) === targetLegacy) {
                    matches++;
                    if (matches > 1) return true;
                }
            }
            return false;
        }

        function estimateBase64SizeKB(dataUrl) {
            if (!dataUrl || typeof dataUrl !== 'string') return 0;
            return Math.max(1, Math.round((dataUrl.length * 3) / 4096));
        }

        async function saveClientPhotosToIdb(clientName, photoState) {
            const key = getSafePhotoClientKey(clientName);
            const before = photoState?.before || null;
            const after = photoState?.after || null;
            const record = {
                before,
                after,
                beforeSizeKB: before ? estimateBase64SizeKB(before) : 0,
                afterSizeKB: after ? estimateBase64SizeKB(after) : 0,
                updatedAt: (before || after) ? Date.now() : null
            };
            if (typeof beforeAfterPhotoData !== 'undefined') {
                beforeAfterPhotoData = { ...record };
            }
            let savedToIdb = true;
            let quotaExceeded = false;
            if (!before && !after) {
                if (typeof idbDeleteItem === 'function') {
                    await idbDeleteItem(key);
                }
            } else if (typeof idbSetItem === 'function') {
                savedToIdb = await idbSetItem(key, record);
                quotaExceeded = Boolean(_lastIdbQuotaError);
            }
            if (typeof renderPhotoStorageStatsUI === 'function') {
                renderPhotoStorageStatsUI().catch(() => {});
            }
            return { ...record, savedToIdb, quotaExceeded };
        }

        async function deleteClientPhotosFromIdb(clientName) {
            if (!clientName) return false;
            const key = getSafePhotoClientKey(clientName);
            let deleted = (typeof idbDeleteItem === 'function') ? await idbDeleteItem(key) : false;
            if (typeof idbDeleteItem === 'function' && !hasLegacyPhotoKeyCollision(clientName)) {
                const legacyKey = getLegacyPhotoClientKey(clientName);
                if (legacyKey !== key) {
                    const legacyDel = await idbDeleteItem(legacyKey);
                    deleted = deleted || legacyDel;
                }
            }
            if (typeof renderPhotoStorageStatsUI === 'function') {
                renderPhotoStorageStatsUI().catch(() => {});
            }
            return deleted;
        }

        async function clearAllClientPhotosFromIdb() {
            const keys = await idbGetAllKeys();
            const photoKeys = keys.filter((k) => typeof k === 'string' && (k.startsWith('macro_photos_v12_') || k === 'macro_before_after_photos_v11'));
            let removed = 0;
            for (const k of photoKeys) {
                const ok = await idbDeleteItem(k);
                if (ok) removed++;
            }
            if (typeof beforeAfterPhotoData !== 'undefined') {
                beforeAfterPhotoData = { before: null, after: null, beforeSizeKB: 0, afterSizeKB: 0, updatedAt: null };
            }
            if (typeof renderPhotoStorageStatsUI === 'function') {
                renderPhotoStorageStatsUI().catch(() => {});
            }
            return removed;
        }

        async function getIndexedDbPhotoStats() {
            const keys = await idbGetAllKeys();
            const photoKeys = keys.filter((k) => typeof k === 'string' && k.startsWith('macro_photos_v12_'));
            let totalPhotos = 0;
            let totalKB = 0;
            let clientCount = 0;
            for (const k of photoKeys) {
                const rec = await idbGetItem(k);
                if (!rec || typeof rec !== 'object') continue;
                const bKb = rec.before ? (rec.beforeSizeKB || estimateBase64SizeKB(rec.before)) : 0;
                const aKb = rec.after ? (rec.afterSizeKB || estimateBase64SizeKB(rec.after)) : 0;
                const count = (rec.before ? 1 : 0) + (rec.after ? 1 : 0);
                if (count > 0) {
                    clientCount++;
                    totalPhotos += count;
                    totalKB += bKb + aKb;
                }
            }
            let browserUsageMB = null;
            let browserQuotaMB = null;
            try {
                if (navigator.storage && typeof navigator.storage.estimate === 'function') {
                    const est = await navigator.storage.estimate();
                    if (est && typeof est.usage === 'number') browserUsageMB = +(est.usage / (1024 * 1024)).toFixed(1);
                    if (est && typeof est.quota === 'number') browserQuotaMB = +(est.quota / (1024 * 1024)).toFixed(0);
                }
            } catch (_e) {}
            return { totalKeys: photoKeys.length, clientCount, totalPhotos, totalKB, browserUsageMB, browserQuotaMB };
        }

        async function cleanupOrphanClientPhotosInIdb(validProfileNames = null) {
            const names = Array.isArray(validProfileNames)
                ? validProfileNames
                : Object.keys(typeof getProfiles === 'function' ? getProfiles() : {});
            const validKeys = new Set();
            names.forEach((n) => {
                validKeys.add(getSafePhotoClientKey(n));
                validKeys.add(getLegacyPhotoClientKey(n));
            });
            const activeName = (document.getElementById('clientName')?.value || '').trim();
            if (activeName) {
                validKeys.add(getSafePhotoClientKey(activeName));
                validKeys.add(getLegacyPhotoClientKey(activeName));
            }

            const keys = await idbGetAllKeys();
            const photoKeys = keys.filter((k) => typeof k === 'string' && (k.startsWith('macro_photos_v12_') || k === 'macro_before_after_photos_v11'));
            let removedKeys = 0;
            let freedKB = 0;
            for (const k of photoKeys) {
                const rec = await idbGetItem(k);
                const isEmpty = !rec || typeof rec !== 'object' || (!rec.before && !rec.after);
                const isLegacy = (k === 'macro_before_after_photos_v11');
                const isOrphan = !isLegacy && !validKeys.has(k);
                if (isEmpty || isOrphan || isLegacy) {
                    if (rec && typeof rec === 'object') {
                        freedKB += (rec.before ? (rec.beforeSizeKB || estimateBase64SizeKB(rec.before)) : 0);
                        freedKB += (rec.after ? (rec.afterSizeKB || estimateBase64SizeKB(rec.after)) : 0);
                    }
                    const ok = await idbDeleteItem(k);
                    if (ok) removedKeys++;
                }
            }
            if (typeof renderPhotoStorageStatsUI === 'function') {
                renderPhotoStorageStatsUI().catch(() => {});
            }
            return { removedKeys, freedKB };
        }

        async function loadClientPhotosFromIdb(clientName) {
            const key = getSafePhotoClientKey(clientName);
            let record = null;
            if (typeof idbGetItem === 'function') {
                record = await idbGetItem(key);
                // Di trú an toàn từ khóa slug cũ không dấu (chỉ khi không trùng với học viên khác)
                if (!record && clientName && !hasLegacyPhotoKeyCollision(clientName)) {
                    const legacySlugKey = getLegacyPhotoClientKey(clientName);
                    if (legacySlugKey !== key) {
                        const legacySlugRec = await idbGetItem(legacySlugKey);
                        if (legacySlugRec && typeof legacySlugRec === 'object' && (legacySlugRec.before || legacySlugRec.after)) {
                            record = legacySlugRec;
                            await idbSetItem(key, record);
                            await idbDeleteItem(legacySlugKey);
                        }
                    }
                }
                // Di trú mềm 1 lần từ khóa cũ (v11) rồi xóa khóa cũ để tránh tự dán ảnh sang các học viên khác
                if (!record && clientName) {
                    const legacy = await idbGetItem('macro_before_after_photos_v11');
                    if (legacy && typeof legacy === 'object' && (legacy.before || legacy.after)) {
                        record = {
                            before: legacy.before || null,
                            after: legacy.after || null,
                            beforeSizeKB: legacy.before ? estimateBase64SizeKB(legacy.before) : 0,
                            afterSizeKB: legacy.after ? estimateBase64SizeKB(legacy.after) : 0,
                            updatedAt: Date.now()
                        };
                        await idbSetItem(key, record);
                        await idbDeleteItem('macro_before_after_photos_v11');
                    }
                }
            }
            if (typeof beforeAfterPhotoData !== 'undefined') {
                const profRec = (clientName && typeof getProfiles === 'function') ? getProfiles()[clientName] : null;
                const cloudUrls = (profRec && profRec.photoCloudUrls && typeof profRec.photoCloudUrls === 'object') ? profRec.photoCloudUrls : {};
                const localBefore = (record && typeof record === 'object') ? (record.before || null) : null;
                const localAfter = (record && typeof record === 'object') ? (record.after || null) : null;
                const cloudBefore = (typeof cloudUrls.before === 'string' && /^https:\/\//i.test(cloudUrls.before)) ? cloudUrls.before : null;
                const cloudAfter = (typeof cloudUrls.after === 'string' && /^https:\/\//i.test(cloudUrls.after)) ? cloudUrls.after : null;
                beforeAfterPhotoData = {
                    before: localBefore || cloudBefore,
                    after: localAfter || cloudAfter,
                    beforeCloudUrl: cloudBefore,
                    afterCloudUrl: cloudAfter,
                    beforeSource: localBefore ? 'local' : (cloudBefore ? 'cloud' : null),
                    afterSource: localAfter ? 'local' : (cloudAfter ? 'cloud' : null),
                    beforeSizeKB: localBefore ? ((record && record.beforeSizeKB) || estimateBase64SizeKB(localBefore)) : 0,
                    afterSizeKB: localAfter ? ((record && record.afterSizeKB) || estimateBase64SizeKB(localAfter)) : 0,
                    updatedAt: (record && record.updatedAt) || profRec?.photoUpdatedAt || null
                };
            }
            if (typeof renderBeforeAfterPhotoPreviews === 'function') {
                renderBeforeAfterPhotoPreviews();
            }
            if (typeof renderPhotoStorageStatsUI === 'function') {
                renderPhotoStorageStatsUI().catch(() => {});
            }
            return beforeAfterPhotoData;
        }

        const DELETED_PROFILES_STORAGE_KEY = 'macro_deleted_profiles_v11';
        const IDB_DELETED_PROFILES_KEY = 'macro_deleted_profiles_v11';
        let _deletedProfilesTombstonesCache = null;

        function normalizeDeletedProfilesMap(rawMap) {
            const out = {};
            if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return out;
            Object.keys(rawMap).forEach(rawName => {
                const name = String(rawName || '').trim();
                const ts = Number(rawMap[rawName]) || 0;
                if (name && ts > 0) {
                    out[name] = ts;
                }
            });
            return out;
        }

        function mergeDeletedProfilesTombstones(mapA, mapB) {
            const a = normalizeDeletedProfilesMap(mapA);
            const b = normalizeDeletedProfilesMap(mapB);
            const merged = { ...a };
            Object.keys(b).forEach(name => {
                merged[name] = Math.max(Number(merged[name]) || 0, b[name]);
            });
            return merged;
        }

        function getDeletedProfilesTombstones() {
            const fromLs = (typeof localStorage !== 'undefined')
                ? normalizeDeletedProfilesMap(safeJsonParse(localStorage.getItem(DELETED_PROFILES_STORAGE_KEY), {}))
                : {};
            const merged = mergeDeletedProfilesTombstones(_deletedProfilesTombstonesCache || {}, fromLs);
            _deletedProfilesTombstonesCache = merged;
            return { ...merged };
        }

        function saveDeletedProfilesTombstones(map, { immediateIdb = true } = {}) {
            const clean = normalizeDeletedProfilesMap(map);
            _deletedProfilesTombstonesCache = clean;
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem(DELETED_PROFILES_STORAGE_KEY, JSON.stringify(clean));
                }
            } catch (quotaErr) {
                console.warn('[Storage] localStorage quota warning while saving deletedProfiles tombstones:', quotaErr);
            }
            if (immediateIdb && typeof idbSetItem === 'function') {
                idbSetItem(IDB_DELETED_PROFILES_KEY, clean).catch((err) => {
                    console.warn('[Storage] Không thể lưu deletedProfiles tombstones vào IndexedDB:', err);
                });
            }
            return clean;
        }

        function markProfileDeletedTombstone(clientName, deletedAtTs = Date.now()) {
            const cleanName = String(clientName || '').trim();
            if (!cleanName) return getDeletedProfilesTombstones();
            const map = getDeletedProfilesTombstones();
            const ts = Math.max(Number(map[cleanName]) || 0, Number(deletedAtTs) || Date.now());
            map[cleanName] = ts;
            return saveDeletedProfilesTombstones(map, { immediateIdb: true });
        }

        function clearProfileDeletedTombstone(clientName) {
            const cleanName = String(clientName || '').trim();
            if (!cleanName) return getDeletedProfilesTombstones();
            const map = getDeletedProfilesTombstones();
            if (map[cleanName] !== undefined) {
                delete map[cleanName];
                return saveDeletedProfilesTombstones(map, { immediateIdb: true });
            }
            return map;
        }

        function getProfileLatestTimestampMs(prof) {
            if (!prof || typeof prof !== 'object') return 0;
            let maxTs = prof.updatedAt ? (new Date(prof.updatedAt).getTime() || 0) : 0;
            if (typeof SECTION_TS_FIELD !== 'undefined') {
                Object.keys(SECTION_TS_FIELD).forEach(sec => {
                    const tsField = SECTION_TS_FIELD[sec];
                    const topTs = Number(prof[tsField]) || 0;
                    const nestedTs = Number(prof?.sections?.[sec]?.[tsField]) || 0;
                    if (topTs > maxTs) maxTs = topTs;
                    if (nestedTs > maxTs) maxTs = nestedTs;
                });
            }
            return maxTs;
        }

        function isProfileTombstoned(clientName, prof = null, tombstonesMap = null) {
            const cleanName = String(clientName || prof?.clientName || '').trim();
            if (!cleanName) return false;
            const map = tombstonesMap || getDeletedProfilesTombstones();
            const deletedAt = Number(map[cleanName]) || 0;
            if (!deletedAt) return false;
            if (!prof) return true;
            const profTs = getProfileLatestTimestampMs(prof);
            return deletedAt >= profTs;
        }

        function flushPendingIdbProfilesWrite() {
            if (_idbProfilesWriteTimer) {
                clearTimeout(_idbProfilesWriteTimer);
                _idbProfilesWriteTimer = null;
            }
            if (_idbProfilesPendingPayload !== null) {
                const payload = _idbProfilesPendingPayload;
                _idbProfilesPendingPayload = null;
                idbSetItem('macro_profiles_v11', payload);
            }
        }

        function saveProfilesSafe(profilesObj, { immediateIdb = false, skipTombstoneTracking = false } = {}) {
            // Luôn loại bỏ hoàn toàn Base64 ảnh khỏi bộ nhớ hồ sơ, IndexedDB macro_profiles_v11 và localStorage
            const prevProfiles = _inMemoryProfilesCache
                ? _inMemoryProfilesCache
                : safeJsonParse(typeof localStorage !== 'undefined' ? localStorage.getItem('macro_profiles_v11') : null, {});
            const cleanProfiles = stripPhotosFromProfilesMap(profilesObj || {});
            Object.keys(cleanProfiles).forEach(k => {
                if (cleanProfiles[k] && typeof cleanProfiles[k] === 'object') {
                    hydrateLegacySectionsIntoRoot(cleanProfiles[k]);
                }
            });

            if (!skipTombstoneTracking) {
                const nowTs = Date.now();
                const tombstones = getDeletedProfilesTombstones();
                let tombstoneChanged = false;

                // Ghi nhận tombstone cho mọi hồ sơ vừa bị xóa khỏi danh sách để IndexedDB/Cloud không hồi sinh lại
                Object.keys(prevProfiles || {}).forEach(prevName => {
                    const cleanName = String(prevName || '').trim();
                    if (!cleanName) return;
                    if (!Object.prototype.hasOwnProperty.call(cleanProfiles, prevName)) {
                        const prevTs = getProfileLatestTimestampMs(prevProfiles[prevName]);
                        const delTs = Math.max(nowTs, prevTs + 1, Number(tombstones[cleanName]) || 0);
                        if (tombstones[cleanName] !== delTs) {
                            tombstones[cleanName] = delTs;
                            tombstoneChanged = true;
                        }
                    }
                });

                // Nếu hồ sơ được tạo lại / lưu mới chủ động thì gỡ tombstone cũ của tên hồ sơ đó
                Object.keys(cleanProfiles).forEach(activeName => {
                    const cleanName = String(activeName || '').trim();
                    if (!cleanName || tombstones[cleanName] === undefined) return;
                    const profTs = getProfileLatestTimestampMs(cleanProfiles[activeName]);
                    if (!Object.prototype.hasOwnProperty.call(prevProfiles || {}, activeName) || profTs > tombstones[cleanName]) {
                        delete tombstones[cleanName];
                        tombstoneChanged = true;
                    }
                });

                if (tombstoneChanged) {
                    saveDeletedProfilesTombstones(tombstones, { immediateIdb: true });
                }
            }

            _inMemoryProfilesCache = cleanProfiles;
            if (immediateIdb) {
                _idbProfilesPendingPayload = cleanProfiles;
                flushPendingIdbProfilesWrite();
            } else {
                _idbProfilesPendingPayload = cleanProfiles;
                if (!_idbProfilesWriteTimer) {
                    _idbProfilesWriteTimer = setTimeout(() => {
                        flushPendingIdbProfilesWrite();
                    }, 220);
                }
            }
            try {
                localStorage.setItem('macro_profiles_v11', JSON.stringify(cleanProfiles));
            } catch (quotaErr) {
                console.warn('localStorage quota warning while saving profiles:', quotaErr);
            }
        }

        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('pagehide', flushPendingIdbProfilesWrite);
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'hidden') flushPendingIdbProfilesWrite();
            });
        }

        async function hydrateFromIndexedDBOnStartup() {
            try {
                const idbDeleted = await idbGetItem(IDB_DELETED_PROFILES_KEY);
                const mergedTombstones = mergeDeletedProfilesTombstones(getDeletedProfilesTombstones(), idbDeleted);
                saveDeletedProfilesTombstones(mergedTombstones, { immediateIdb: Object.keys(mergedTombstones).length > 0 });

                const idbProfiles = await idbGetItem('macro_profiles_v11');
                if (idbProfiles && typeof idbProfiles === 'object' && Object.keys(idbProfiles).length > 0) {
                    const lsRaw = localStorage.getItem('macro_profiles_v11');
                    const lsProfiles = safeJsonParse(lsRaw, {});
                    const combined = {};
                    let prunedDeletedFromIdb = false;

                    Object.keys(lsProfiles).forEach(k => {
                        const normalized = normalizeProfileSchema(lsProfiles[k], k);
                        if (!isProfileTombstoned(k, normalized, mergedTombstones)) {
                            combined[k] = normalized;
                        }
                    });
                    Object.keys(idbProfiles).forEach(k => {
                        const rawIdb = idbProfiles[k];
                        if (!rawIdb || typeof rawIdb !== 'object') return;
                        if (isProfileTombstoned(k, rawIdb, mergedTombstones)) {
                            prunedDeletedFromIdb = true;
                            return;
                        }
                        const mergedProf = normalizeProfileSchema(mergeProfileBySectionTimestamps(combined[k], rawIdb), k);
                        if (!isProfileTombstoned(k, mergedProf, mergedTombstones)) {
                            combined[k] = mergedProf;
                        } else {
                            prunedDeletedFromIdb = true;
                        }
                    });
                    _inMemoryProfilesCache = stripPhotosFromProfilesMap(combined);
                    if (prunedDeletedFromIdb) {
                        await idbSetItem('macro_profiles_v11', _inMemoryProfilesCache);
                    }
                } else {
                    const lsRaw = localStorage.getItem('macro_profiles_v11');
                    const parsed = safeJsonParse(lsRaw, {});
                    const normalized = {};
                    Object.keys(parsed).forEach(k => {
                        const norm = normalizeProfileSchema(parsed[k], k);
                        if (!isProfileTombstoned(k, norm, mergedTombstones)) {
                            normalized[k] = norm;
                        }
                    });
                    _inMemoryProfilesCache = stripPhotosFromProfilesMap(normalized);
                    if (Object.keys(_inMemoryProfilesCache).length > 0) {
                        await idbSetItem('macro_profiles_v11', _inMemoryProfilesCache);
                    }
                }
                const idbQueue = await idbGetItem(IDB_PENDING_QUEUE_KEY);
                if (idbQueue && typeof idbQueue === 'object') {
                    pendingSectionChangesQueue = idbQueue;
                    pendingOfflineCloudSync = Object.keys(pendingSectionChangesQueue).length > 0;
                }
                // Chỉ tự động nạp trước ảnh học viên khi có phiên không phải Admin (Admin luôn bắt đầu với hồ sơ rỗng)
                const rawSavedUser = sessionStorage.getItem('macro_current_user_v11') || localStorage.getItem('macro_current_user_v11');
                const savedUserObj = safeJsonParse(rawSavedUser, null);
                const savedRole = savedUserObj ? (savedUserObj.actualRole || savedUserObj.role || '') : '';
                if (savedUserObj && savedRole !== 'admin') {
                    const activeName = document.getElementById('clientName')?.value?.trim()
                        || localStorage.getItem('macro_active_profile_v11')
                        || localStorage.getItem('macro_last_active_profile_v11')
                        || '';
                    if (activeName) {
                        await loadClientPhotosFromIdb(activeName);
                    }
                }
            } catch (e) {
                console.warn('[Storage] Hydrate từ IndexedDB thất bại, chuyển sang fallback localStorage an toàn:', e);
                try {
                    const tombstones = getDeletedProfilesTombstones();
                    const lsRaw = (typeof localStorage !== 'undefined') ? localStorage.getItem('macro_profiles_v11') : null;
                    const parsed = safeJsonParse(lsRaw, {});
                    const fallbackProfiles = {};
                    Object.keys(parsed || {}).forEach(k => {
                        if (parsed[k] && typeof parsed[k] === 'object') {
                            const norm = normalizeProfileSchema(parsed[k], k);
                            if (!isProfileTombstoned(k, norm, tombstones)) {
                                fallbackProfiles[k] = norm;
                            }
                        }
                    });
                    _inMemoryProfilesCache = stripPhotosFromProfilesMap(fallbackProfiles);
                } catch (fallbackErr) {
                    console.warn('[Storage] Fallback đọc hồ sơ từ localStorage cũng thất bại:', fallbackErr);
                    _inMemoryProfilesCache = _inMemoryProfilesCache || {};
                }
            }
        }

        function getFirebaseBaseRootUrl(rawUrl) {
            if (!rawUrl) return '';
            let clean = rawUrl.trim().replace(/\/+$/, '');
            if (clean.endsWith('.json')) {
                clean = clean.replace(/\/[^\/]+\.json$/i, '');
            }
            return clean;
        }

        function formatCloudFetchUrl(rawUrl) {
            if (!rawUrl) return '';
            let clean = rawUrl.trim().replace(/\/+$/, '');
            if (clean.includes('firebaseio.com') || clean.includes('firebasedatabase.app')) {
                if (!clean.endsWith('.json')) clean += '/macro_pro_v11.json';
            }
            return appendFirebaseAuthParam(clean);
        }

        function sanitizeFirebaseKey(rawKey) {
            return String(rawKey || '')
                .trim()
                .replace(/[.#$\[\]\/]+/g, '_')
                .replace(/^_+|_+$/g, '');
        }

        function formatCloudProfileBranchUrl(rawUrl, clientName, sectionName = '') {
            if (!rawUrl || !clientName) return '';
            const clean = getFirebaseBaseRootUrl(rawUrl);
            const safeNodeKey = sanitizeFirebaseKey(clientName);
            const secSuffix = sectionName ? `/sections/${encodeURIComponent(sectionName)}` : '';
            return appendFirebaseAuthParam(`${clean}/macro_pro_v11/profiles/${encodeURIComponent(safeNodeKey)}${secSuffix}.json`);
        }

        function formatCloudUserUidBranchUrl(rawUrl, uid, sectionName = '') {
            if (!rawUrl || !uid) return '';
            const clean = getFirebaseBaseRootUrl(rawUrl);
            const safeUid = sanitizeFirebaseKey(uid);
            const secSuffix = sectionName ? `/sections/${encodeURIComponent(sectionName)}` : '';
            return appendFirebaseAuthParam(`${clean}/users/${encodeURIComponent(safeUid)}${secSuffix}.json`);
        }

        function resolveUidForClientProfile(clientName) {
            if (currentUser && (currentUser.role === 'member' || currentUser.actualRole === 'member') && currentUser.uid) {
                return currentUser.uid;
            }
            const targetNorm = String(clientName || '').trim().toLowerCase();
            const matchedAcc = Array.isArray(userAccounts)
                ? userAccounts.find(a => {
                    const ap = String(a.assignedProfile || '').trim().toLowerCase();
                    const dn = String(a.displayName || '').trim().toLowerCase();
                    const un = String(a.username || '').trim().toLowerCase();
                    return (ap && ap === targetNorm) || (dn && dn === targetNorm) || (un && un === targetNorm);
                })
                : null;
            if (matchedAcc && matchedAcc.uid) return matchedAcc.uid;
            const prof = getProfiles()[clientName];
            if (prof && prof.uid) return prof.uid;
            return '';
        }

        function normalizeCloudAccountsList(rawAccounts, rawAccountsById = null) {
            const fromPrimary = Array.isArray(rawAccounts)
                ? rawAccounts.filter(Boolean)
                : ((rawAccounts && typeof rawAccounts === 'object') ? Object.values(rawAccounts).filter(Boolean) : null);
            const fromById = (rawAccountsById && typeof rawAccountsById === 'object')
                ? Object.values(rawAccountsById).filter(Boolean)
                : null;
            if (fromPrimary && fromById) {
                return mergeAccountsListsPreservingPasswords(fromPrimary, fromById, { preferRemote: true });
            }
            return fromById || fromPrimary || null;
        }

        function updateCloudStatusBadges(statusText) {
            const loginBadge = document.getElementById('loginCloudStatusBadge');
            const headerBadge = document.getElementById('headerCloudStatus');
            if (!cloudEndpointUrl) {
                if (loginBadge) {
                    loginBadge.className = 'bg-slate-100 text-slate-600 text-[11px] font-semibold px-2.5 py-1 rounded-full';
                    loginBadge.innerText = '⚡ Local + IndexedDB';
                }
                if (headerBadge) {
                    headerBadge.className = 'text-[11px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md font-semibold';
                    headerBadge.innerText = '☁️ Chưa gắn Cloud';
                }
            } else {
                const msg = statusText || '☁️ Đã kết nối Cloud';
                if (loginBadge) {
                    loginBadge.className = 'bg-zinc-100 text-black text-[11px] font-bold px-2.5 py-1 rounded-full';
                    loginBadge.innerText = msg;
                }
                if (headerBadge) {
                    headerBadge.className = 'text-[11px] bg-zinc-100 text-black border border-zinc-300 px-2.5 py-1 rounded-md font-bold';
                    headerBadge.innerText = msg;
                }
            }
        }

        async function saveCloudEndpointConfig() {
            assertPermission('saveCloudEndpointConfig');
            try {
                const rawUrl = (document.getElementById('cloudEndpointInput')?.value || '').trim();
                if (rawUrl && !isValidCloudEndpointUrl(rawUrl)) {
                    showToastNotification('Đường dẫn Cloud không hợp lệ! Vui lòng dùng đường dẫn https://... (Firebase hoặc Google Apps Script).', '⚠️');
                    return;
                }
                cloudEndpointUrl = rawUrl;
                firebaseWebApiKey = (document.getElementById('firebaseApiKeyInput')?.value || '').trim();
                const strictChk = document.getElementById('firebaseAuthStrictToggle');
                if (strictChk) {
                    firebaseAuthStrictMode = !!strictChk.checked && !!firebaseWebApiKey;
                } else if (!firebaseWebApiKey) {
                    firebaseAuthStrictMode = false;
                }
                firebaseStorageBucket = (document.getElementById('firebaseStorageBucketInput')?.value || '').trim().replace(/^gs:\/\//i, '').replace(/\/+$/, '');
                resetInitialCloudFetchState();
                localStorage.setItem('macro_cloud_url_v11', cloudEndpointUrl);
                localStorage.setItem('macro_fb_api_key_v11', firebaseWebApiKey);
                localStorage.setItem('macro_fb_strict_auth_v12', firebaseAuthStrictMode ? 'true' : 'false');
                localStorage.setItem('macro_fb_storage_bucket_v12', firebaseStorageBucket);
                const loginCloudEl = document.getElementById('loginCloudUrlInput');
                if (loginCloudEl) loginCloudEl.value = cloudEndpointUrl;
                const loginApiKeyEl = document.getElementById('loginFirebaseApiKeyInput');
                if (loginApiKeyEl) loginApiKeyEl.value = firebaseWebApiKey;
                updateCloudStatusBadges();
                updateFirebaseAuthModeUI();
                if (cloudEndpointUrl) {
                    const hydrated = await ensureInitialCloudFetchCompleted();
                    if (hydrated) {
                        await pushAllDataToCloud(true, { mergeRemote: true });
                    } else {
                        showToastNotification('Đã lưu URL Cloud nhưng chưa tải được dữ liệu gốc từ Firebase — tạm chặn ghi đè để bảo vệ mật khẩu & dữ liệu Cloud!', '⚠️');
                    }
                } else {
                    showToastNotification('Đã xóa kết nối Cloud và chuyển về chế độ lưu cục bộ (IndexedDB + Local).', '⚡');
                }
            } catch (err) {
                console.error('Lỗi khi lưu cấu hình Cloud:', err);
                showToastNotification('Có lỗi khi lưu kết nối Cloud!', '⚠️');
            }
        }

        async function saveAndPullCloudFromLogin() {
            const val = (document.getElementById('loginCloudUrlInput')?.value || '').trim();
            const loginApiKey = (document.getElementById('loginFirebaseApiKeyInput')?.value || '').trim();
            if (!val) return showToastNotification('Vui lòng dán đường dẫn Firebase hoặc Google Script!', '⚠️');
            if (!isValidCloudEndpointUrl(val)) {
                return showToastNotification('Đường dẫn Cloud không hợp lệ! Vui lòng dán URL bắt đầu bằng https://', '⚠️');
            }
            cloudEndpointUrl = val;
            firebaseWebApiKey = loginApiKey;
            if (firebaseWebApiKey && localStorage.getItem('macro_fb_strict_auth_v12') !== 'false') {
                firebaseAuthStrictMode = true;
                localStorage.setItem('macro_fb_strict_auth_v12', 'true');
            }
            localStorage.setItem('macro_cloud_url_v11', cloudEndpointUrl);
            localStorage.setItem('macro_fb_api_key_v11', firebaseWebApiKey);
            const cloudEl = document.getElementById('cloudEndpointInput');
            if (cloudEl) cloudEl.value = cloudEndpointUrl;
            const apiKeyEl = document.getElementById('firebaseApiKeyInput');
            if (apiKeyEl) apiKeyEl.value = firebaseWebApiKey;
            updateCloudStatusBadges();
            updateFirebaseAuthModeUI();
            const pulled = await pullAllDataFromCloud(true, { fromLoginScreen: true });
            if (typeof updateLoginGateSetupModeUI === 'function') updateLoginGateSetupModeUI();
            if (!pulled && firebaseWebApiKey) {
                showToastNotification('Đã lưu cấu hình Cloud & Firebase API Key (Chế độ Bảo mật cao). Hãy nhập ID/Email và Mật khẩu để đăng nhập!', '🔑');
            }
        }

        async function safeParseJsonResponse(res) {
            const text = await res.text().catch(() => '');
            if (!text || !text.trim()) return null;
            try {
                return JSON.parse(text);
            } catch (e) {
                return null;
            }
        }

        // =========================================================================
        // MUTEX / HÀNG ĐỢI TUẦN TỰ CHỐNG ĐỒNG BỘ SONG SONG (PUSH / PULL QUEUE)
        // =========================================================================
        let _cloudSyncMutexActive = false;
        const _cloudSyncPendingQueue = [];

        function getCloudSyncQueueState() {
            return {
                active: _cloudSyncMutexActive,
                pendingCount: _cloudSyncPendingQueue.length
            };
        }

        function _normalizePushScopeKey(opts = {}) {
            if (opts.onlyAccounts) return 'onlyAccounts';
            if (opts.onlyProfilesReplace) return 'onlyProfilesReplace';
            if (opts.onlyCurrentProfile) {
                const name = String(opts.clientName || '').trim().toLowerCase();
                return `profile:${name}`;
            }
            return 'full';
        }

        function _canCoalesceCloudSyncTask(tailTask, nextTask) {
            if (!tailTask || !nextTask || tailTask.type !== nextTask.type) return false;
            if (tailTask.type === 'pull') {
                return Boolean(tailTask.options.isCleanReplace) === Boolean(nextTask.options.isCleanReplace)
                    && Boolean(tailTask.options.fromLoginScreen) === Boolean(nextTask.options.fromLoginScreen);
            }
            if (tailTask.type === 'push') {
                return _normalizePushScopeKey(tailTask.options) === _normalizePushScopeKey(nextTask.options);
            }
            return false;
        }

        function _mergeCoalescedCloudSyncTask(tailTask, nextTask) {
            tailTask.showAlert = Boolean(tailTask.showAlert || nextTask.showAlert);
            if (tailTask.type === 'push') {
                const prevSecs = Array.isArray(tailTask.options.changedSections) ? tailTask.options.changedSections : [];
                const nextSecs = Array.isArray(nextTask.options.changedSections) ? nextTask.options.changedSections : [];
                const mergedSecs = Array.from(new Set([...prevSecs, ...nextSecs]));
                const prevDelUsers = Array.isArray(tailTask.options.deletedUsernames) ? tailTask.options.deletedUsernames : [];
                const nextDelUsers = Array.isArray(nextTask.options.deletedUsernames) ? nextTask.options.deletedUsernames : [];
                const mergedDelUsers = Array.from(new Set([...prevDelUsers, ...nextDelUsers]));
                tailTask.options = {
                    ...tailTask.options,
                    ...nextTask.options,
                    ...(mergedSecs.length > 0 ? { changedSections: mergedSecs } : {}),
                    ...(mergedDelUsers.length > 0 ? { deletedUsernames: mergedDelUsers } : {}),
                    allowAccountDeletion: Boolean(tailTask.options.allowAccountDeletion || nextTask.options.allowAccountDeletion),
                    mergeRemote: Boolean(tailTask.options.mergeRemote || nextTask.options.mergeRemote),
                    skipUserAccounts: Boolean(tailTask.options.skipUserAccounts && nextTask.options.skipUserAccounts)
                };
            } else {
                tailTask.options = { ...tailTask.options, ...nextTask.options };
            }
        }

        async function _drainCloudSyncQueue() {
            if (_cloudSyncMutexActive) return;
            _cloudSyncMutexActive = true;
            try {
                while (_cloudSyncPendingQueue.length > 0) {
                    const task = _cloudSyncPendingQueue.shift();
                    let result = false;
                    try {
                        if (task.type === 'push') {
                            result = await _pushAllDataToCloudImpl(task.showAlert, { ...task.options, _insideCloudSyncMutex: true });
                        } else {
                            result = await _pullAllDataFromCloudImpl(task.showAlert, { ...task.options, _insideCloudSyncMutex: true });
                        }
                    } catch (err) {
                        console.warn(`[CloudSyncQueue] Lỗi thực thi tác vụ ${task.type}:`, err);
                        result = false;
                    }
                    task.resolvers.forEach((resolveFn) => {
                        try { resolveFn(result); } catch (_e) {}
                    });
                }
            } finally {
                _cloudSyncMutexActive = false;
                if (_cloudSyncPendingQueue.length > 0) {
                    _drainCloudSyncQueue();
                }
            }
        }

        function _enqueueCloudSyncTask(type, showAlert = false, options = {}) {
            const safeOptions = (options && typeof options === 'object') ? { ...options } : {};
            if (safeOptions._insideCloudSyncMutex) {
                return type === 'push'
                    ? _pushAllDataToCloudImpl(showAlert, safeOptions)
                    : _pullAllDataFromCloudImpl(showAlert, safeOptions);
            }
            return new Promise((resolve) => {
                const incomingTask = {
                    type,
                    showAlert: !!showAlert,
                    options: safeOptions,
                    resolvers: [resolve]
                };
                if (_cloudSyncMutexActive && _cloudSyncPendingQueue.length > 0) {
                    const tail = _cloudSyncPendingQueue[_cloudSyncPendingQueue.length - 1];
                    if (_canCoalesceCloudSyncTask(tail, incomingTask)) {
                        _mergeCoalescedCloudSyncTask(tail, incomingTask);
                        tail.resolvers.push(resolve);
                        return;
                    }
                }
                _cloudSyncPendingQueue.push(incomingTask);
                if (!_cloudSyncMutexActive) {
                    _drainCloudSyncQueue();
                }
            });
        }

        function pushAllDataToCloud(showAlert = false, options = {}) {
            return _enqueueCloudSyncTask('push', showAlert, options);
        }

        function pullAllDataFromCloud(showAlert = false, options = {}) {
            return _enqueueCloudSyncTask('pull', showAlert, options);
        }

        function notifyPlaintextCloudBlockedWarning(forceToast = false) {
            if (typeof updateFirebaseAuthModeUI === 'function') updateFirebaseAuthModeUI();
            if ((forceToast || !_hasWarnedPlaintextCloudBlockThisSession) && typeof showToastNotification === 'function') {
                _hasWarnedPlaintextCloudBlockThisSession = true;
                showToastNotification('🛡️ Đã chặn đẩy mật khẩu dạng chữ (plaintext) lên Firebase RTDB vì chưa cấu hình Firebase Web API Key. Hãy nhập Web API Key hoặc xác nhận rõ trong Cài đặt Cloud.', '🛡️');
            }
        }

        async function _pushAllDataToCloudImpl(showAlert = false, options = {}) {
            if (!cloudEndpointUrl) {
                if (showAlert) showToastNotification('Vui lòng nhập đường dẫn Firebase hoặc Google Apps Script ở mục Cài đặt Cloud trước!', '⚠️');
                return false;
            }

            await ensureValidFirebaseIdToken();

            const targetUrl = formatCloudFetchUrl(cloudEndpointUrl);
            const isFirebase = targetUrl.includes('firebaseio.com') || targetUrl.includes('firebasedatabase.app');
            const isMemberRole = currentUser && (currentUser.role === 'member' || currentUser.actualRole === 'member');
            const clientName = (options.clientName || document.getElementById('clientName')?.value || '').trim();
            const targetUid = options.targetUid || resolveUidForClientProfile(clientName);

            // CHẶN GHI ĐÈ NGƯỢC LÊN FIREBASE TRƯỚC KHI INITIAL FETCH HOÀN TẤT THÀNH CÔNG
            if (isFirebase && !hasCompletedInitialCloudFetch && !options._bypassInitialFetchGate) {
                const initialReady = await ensureInitialCloudFetchCompleted({ silent: true });
                if (!initialReady) {
                    const fallbackName = clientName || document.getElementById('clientName')?.value?.trim() || 'Học viên';
                    if (options.onlyCurrentProfile && fallbackName) {
                        await enqueueOfflineSectionChange(fallbackName, options.changedSections, targetUid);
                    }
                    updateCloudStatusBadges('⏳ Chờ tải Cloud trước khi ghi');
                    if (showAlert) {
                        showToastNotification('Chưa hoàn tất tải dữ liệu ban đầu từ Firebase nên hệ thống tạm hoãn ghi lên Cloud để tránh ghi đè dữ liệu & mật khẩu!', '🛡️');
                    }
                    return false;
                }
            }

            try {
                updateCloudStatusBadges('⏳ Đang đồng bộ...');
                if (typeof setCloudSyncSkeletonLoading === 'function') setCloudSyncSkeletonLoading(true);

                // 1. ĐỒNG BỘ NHÁNH ĐƠN LẺ (HỌC VIÊN HOẶC PT CẬP NHẬT 1 HỒ SƠ)
                if (isFirebase && (isMemberRole || options.onlyCurrentProfile) && clientName) {
                    const profiles = getProfiles();
                    const prevProf = profiles[clientName] || null;
                    const isActiveOnScreen = document.getElementById('clientName')?.value?.trim() === clientName;
                    const screenState = (isActiveOnScreen && typeof collectCurrentScreenState === 'function')
                        ? collectCurrentScreenState()
                        : (prevProf || {});
                    const changedSecs = Array.isArray(options.changedSections) && options.changedSections.length > 0
                        ? options.changedSections
                        : detectChangedSectionsBetween(prevProf, screenState, true);

                    let localProfile = stampChangedProfileSections(prevProf, {
                        ...(prevProf || {}),
                        ...screenState,
                        clientName,
                        uid: targetUid || prevProf?.uid || ''
                    }, changedSecs);

                    const hasAuthToken = !!(firebaseWebApiKey && getActiveFirebaseIdToken());
                    const primaryGetUrl = (hasAuthToken && targetUid)
                        ? formatCloudUserUidBranchUrl(cloudEndpointUrl, targetUid)
                        : formatCloudProfileBranchUrl(cloudEndpointUrl, clientName);

                    const syncStartMealRev = (typeof window !== 'undefined' && Number(window._mealCheckRevision)) || 0;
                    let mergedFromRemote = false;
                    try {
                        const checkRes = await fetchWithSafeTimeout(primaryGetUrl, {}, 10000);
                        if (checkRes.ok) {
                            const remoteProf = await safeParseJsonResponse(checkRes);
                            if (remoteProf && typeof remoteProf === 'object') {
                                const beforeMergeJson = JSON.stringify(localProfile);
                                localProfile = mergeProfileBySectionTimestamps(localProfile, remoteProf);
                                mergedFromRemote = JSON.stringify(localProfile) !== beforeMergeJson;
                            }
                        }
                    } catch (e) {}

                    const mealToggledInFlight = isActiveOnScreen && ((typeof window !== 'undefined' && Number(window._mealCheckRevision)) || 0) !== syncStartMealRev;
                    if (mealToggledInFlight && typeof getTodayCheckedMeals === 'function') {
                        const liveMeals = getTodayCheckedMeals();
                        const todayIso = typeof getTodayLocalISODate === 'function' ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
                        localProfile = stampChangedProfileSections(localProfile, {
                            ...localProfile,
                            todayCheckedMeals: liveMeals,
                            todayCheckedMealsDate: todayIso
                        }, ['nutrition']);
                    }

                    profiles[clientName] = normalizeProfileSchema(localProfile, clientName);
                    saveProfilesSafe(profiles);

                    if (mergedFromRemote && !mealToggledInFlight && isActiveOnScreen && typeof applyStateToScreen === 'function') {
                        applyStateToScreen(profiles[clientName]);
                        if (typeof calculateAll === 'function') calculateAll();
                        if (typeof renderDaySelector === 'function') renderDaySelector();
                        if (typeof renderCurrentDayWorkout === 'function') renderCurrentDayWorkout();
                    }

                    const cleanLocalProf = stripPhotosFromProfile(profiles[clientName]);
                    const sectionPatchPayload = {
                        clientName,
                        uid: cleanLocalProf.uid || targetUid || '',
                        updatedAt: cleanLocalProf.updatedAt
                    };
                    changedSecs.forEach(sec => {
                        const tsField = SECTION_TS_FIELD[sec];
                        sectionPatchPayload[tsField] = cleanLocalProf[tsField];
                        (PROFILE_SECTION_KEYS[sec] || []).forEach(k => {
                            if (k !== 'beforeAfterPhotoData' && cleanLocalProf[k] !== undefined) {
                                sectionPatchPayload[k] = cleanLocalProf[k];
                            }
                        });
                    });
                    const cleanSectionPatch = JSON.parse(JSON.stringify(stripPhotosFromProfile(sectionPatchPayload)));

                    const res = await fetchWithSafeTimeout(primaryGetUrl, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json;charset=utf-8' },
                        body: JSON.stringify(cleanSectionPatch)
                    }, 12000);
                    if (res.status === 401 && !options._retriedAfterAuthRefresh) {
                        const refreshedToken = await ensureValidFirebaseIdToken(true);
                        if (refreshedToken) {
                            return await _pushAllDataToCloudImpl(showAlert, { ...options, _retriedAfterAuthRefresh: true, _insideCloudSyncMutex: true });
                        }
                    }
                    if (!res.ok) {
                        const errDetail = await res.text().catch(() => '');
                        throw new Error(`HTTP ${res.status} (${errDetail || res.statusText || 'Lỗi Firebase'})`);
                    }

                    if (targetUid && primaryGetUrl.includes('/users/')) {
                        try {
                            await fetchWithSafeTimeout(formatCloudProfileBranchUrl(cloudEndpointUrl, clientName), {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json;charset=utf-8' },
                                body: JSON.stringify(cleanSectionPatch)
                            }, 10000);
                        } catch (e2) {}
                    }

                    await clearOfflineSectionChange(clientName, changedSecs);
                    updateCloudStatusBadges(`✅ Đã đồng bộ (${changedSecs.join(', ')})`);
                    if (showAlert) showToastNotification(`☁️ Đã đồng bộ nhánh [${changedSecs.join(', ')}] của "${clientName}" lên Cloud!`, '☁️');
                    return true;
                }

                // 1B. ĐỒNG BỘ CHỈ DANH SÁCH TÀI KHOẢN (KHÔNG GHI ĐÈ HỒ SƠ, HỢP NHẤT MAP userAccountsById CHỐNG XUNG ĐỘT ĐỒNG THỜI & BẢO TOÀN MẬT KHẨU)
                if (isFirebase && options.onlyAccounts) {
                    const remoteAccounts = await fetchRemoteAccountsOnlyFromFirebase();
                    const plaintextBlockedBySecurity = !isStrictFirebaseAuthActive() && shouldStripPlaintextPasswordsForCloudSync({
                        ...options,
                        isFirebaseTarget: true
                    });
                    const safeAccountsForCloud = sanitizeUserAccountsForCloud(userAccounts, remoteAccounts, {
                        allowDeletions: !!options.allowAccountDeletion,
                        deletedUsernames: options.deletedUsernames || [],
                        preferRemote: false,
                        isFirebaseTarget: true
                    });
                    const accountsByIdMap = buildUserAccountsByIdMap(
                        safeAccountsForCloud,
                        options.allowAccountDeletion ? (options.deletedUsernames || []) : []
                    );

                    const accountsPatchPayload = JSON.parse(JSON.stringify({
                        updatedAt: new Date().toISOString(),
                        userAccounts: safeAccountsForCloud,
                        userAccountsById: accountsByIdMap
                    }));
                    const accRes = await fetchWithSafeTimeout(targetUrl, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json;charset=utf-8' },
                        body: JSON.stringify(accountsPatchPayload)
                    }, 12000);
                    if (accRes.status === 401 && !options._retriedAfterAuthRefresh) {
                        const refreshedToken = await ensureValidFirebaseIdToken(true);
                        if (refreshedToken) {
                            return await _pushAllDataToCloudImpl(showAlert, { ...options, _retriedAfterAuthRefresh: true, _insideCloudSyncMutex: true });
                        }
                    }
                    if (!accRes.ok) {
                        const errDetail = await accRes.text().catch(() => '');
                        throw new Error(`HTTP ${accRes.status} (${errDetail || accRes.statusText || 'Lỗi Firebase'})`);
                    }
                    // Giữ lại mật khẩu cục bộ trên máy khi Cloud bị chặn đẩy plaintext để không làm hỏng đăng nhập Local/Offline
                    const localPreservedAccounts = mergeAccountsListsPreservingPasswords(userAccounts, safeAccountsForCloud, {
                        allowDeletions: !!options.allowAccountDeletion,
                        deletedUsernames: options.deletedUsernames || [],
                        preferRemote: false
                    });
                    userAccounts = filterAccountsForActiveUserRole(localPreservedAccounts);
                    if (typeof saveUserAccountsSafe === 'function') saveUserAccountsSafe(userAccounts);
                    updateCloudStatusBadges(plaintextBlockedBySecurity ? '🛡️ Đã đồng bộ TK (chặn MK plaintext)' : '✅ Đã đồng bộ tài khoản');
                    if (plaintextBlockedBySecurity) {
                        notifyPlaintextCloudBlockedWarning(showAlert);
                    } else if (showAlert) {
                        showToastNotification('☁️ Đã đồng bộ danh sách tài khoản & bảo toàn mật khẩu lên Cloud!', '☁️');
                    }
                    return true;
                }

                const isSuperAdminRole = !!(currentUser && currentUser.actualRole === 'admin');

                // 1C. CHỈ CẬP NHẬT NHÁNH PROFILES KHI XÓA TOÀN BỘ HỒ SƠ (CHỈ ADMIN ĐƯỢC PHÉP, KHÔNG CHẠM VÀO userAccounts)
                if (isFirebase && options.onlyProfilesReplace) {
                    if (!isSuperAdminRole) {
                        updateCloudStatusBadges('🔒 Chỉ Admin được ghi đè toàn bộ hồ sơ');
                        if (showAlert) showToastNotification('Chỉ tài khoản Admin mới được ghi đè toàn bộ danh sách hồ sơ trên Cloud.', '🔒');
                        return false;
                    }
                    const cleanProfilesPayload = JSON.parse(JSON.stringify({
                        updatedAt: new Date().toISOString(),
                        profiles: options.profilesPayload || {}
                    }));
                    const profRes = await fetchWithSafeTimeout(targetUrl, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json;charset=utf-8' },
                        body: JSON.stringify(cleanProfilesPayload)
                    }, 12000);
                    if (!profRes.ok) {
                        const errDetail = await profRes.text().catch(() => '');
                        throw new Error(`HTTP ${profRes.status} (${errDetail || profRes.statusText || 'Lỗi Firebase'})`);
                    }
                    updateCloudStatusBadges('✅ Đã cập nhật hồ sơ Cloud');
                    return true;
                }

                // CHẶN TUYỆT ĐỐI: Tài khoản không phải Admin (PT / Học viên) không được rơi vào nhánh đồng bộ toàn hệ thống khi chưa chọn học viên
                if (isFirebase && !isSuperAdminRole) {
                    updateCloudStatusBadges('ℹ️ Chọn hồ sơ HV để đồng bộ');
                    if (showAlert) {
                        showToastNotification('Hãy chọn một hồ sơ học viên trước khi đẩy lên Cloud — tài khoản PT/Học viên chỉ đồng bộ theo từng hồ sơ để tránh ghi đè dữ liệu hệ thống.', '🛡️');
                    }
                    return false;
                }

                // 2. KHI ADMIN ĐỒNG BỘ TOÀN HỆ THỐNG (LUÔN DÙNG PATCH + TRỘN BẢO TOÀN MẬT KHẨU TỪ CLOUD)
                const rawLocalProfiles = stripPhotosFromProfilesMap(getProfiles());
                const canonicalLocalProfiles = {};
                Object.keys(rawLocalProfiles).forEach(origName => {
                    const cleanName = String(rawLocalProfiles[origName]?.clientName || origName).trim();
                    if (!cleanName) return;
                    canonicalLocalProfiles[cleanName] = normalizeProfileSchema({
                        ...rawLocalProfiles[origName],
                        clientName: cleanName
                    }, cleanName);
                });

                let fetchedRemoteAccounts = null;
                let activeTombstones = getDeletedProfilesTombstones();
                if (isFirebase && (!options.skipUserAccounts || (options.mergeRemote && !options.isCleanReplace))) {
                    try {
                        const remoteRes = await fetchWithSafeTimeout(targetUrl, {}, 8000);
                        if (remoteRes.ok) {
                            const remoteData = await safeParseJsonResponse(remoteRes);
                            if (remoteData && typeof remoteData === 'object') {
                                if (remoteData.deletedProfiles && typeof remoteData.deletedProfiles === 'object') {
                                    activeTombstones = mergeDeletedProfilesTombstones(activeTombstones, remoteData.deletedProfiles);
                                    saveDeletedProfilesTombstones(activeTombstones, { immediateIdb: false });
                                }
                                fetchedRemoteAccounts = normalizeCloudAccountsList(remoteData.userAccounts, remoteData.userAccountsById);
                                if (options.mergeRemote && !options.isCleanReplace && remoteData.profiles && typeof remoteData.profiles === 'object') {
                                    Object.keys(remoteData.profiles).forEach(pKey => {
                                        const remoteProf = remoteData.profiles[pKey];
                                        if (!remoteProf || typeof remoteProf !== 'object') return;
                                        const displayKey = String(remoteProf.clientName || pKey).trim();
                                        if (!displayKey) return;
                                        if (isProfileTombstoned(displayKey, remoteProf, activeTombstones)) return;
                                        if (canonicalLocalProfiles[displayKey]) {
                                            canonicalLocalProfiles[displayKey] = normalizeProfileSchema(
                                                stripPhotosFromProfile(mergeProfileBySectionTimestamps(canonicalLocalProfiles[displayKey], remoteProf)),
                                                displayKey
                                            );
                                        } else {
                                            canonicalLocalProfiles[displayKey] = normalizeProfileSchema(stripPhotosFromProfile(remoteProf), displayKey);
                                        }
                                    });
                                }
                            }
                        }
                    } catch (e) {}
                }

                // Lưu bộ nhớ máy bằng khóa hiển thị gốc (không làm méo tên bằng sanitizeFirebaseKey)
                saveProfilesSafe(canonicalLocalProfiles, { skipTombstoneTracking: true });

                // Tạo payload khóa an toàn cho Firebase Realtime DB nhưng giữ nguyên clientName bên trong
                const cloudProfilesPayload = {};
                Object.keys(canonicalLocalProfiles).forEach(displayName => {
                    const safeKey = sanitizeFirebaseKey(displayName) || displayName;
                    cloudProfilesPayload[safeKey] = stripPhotosFromProfile({
                        ...canonicalLocalProfiles[displayName],
                        clientName: displayName
                    });
                });

                const rawPayload = {
                    updatedAt: new Date().toISOString(),
                    profiles: cloudProfilesPayload,
                    deletedProfiles: activeTombstones,
                    customPrices: customPrices || {},
                    customFoodBank: typeof customFoodBank !== 'undefined' ? customFoodBank : {},
                    ptCustomPrograms: typeof getPtCustomWorkoutTemplates === 'function' ? getPtCustomWorkoutTemplates() : {},
                    memberPermissions: memberPermissions || {}
                };

                let plaintextBlockedBySecurity = false;
                if (!options.skipUserAccounts) {
                    plaintextBlockedBySecurity = isFirebase && !isStrictFirebaseAuthActive() && shouldStripPlaintextPasswordsForCloudSync({
                        ...options,
                        isFirebaseTarget: isFirebase
                    });
                    const safeAccountsForCloud = sanitizeUserAccountsForCloud(userAccounts, fetchedRemoteAccounts, {
                        allowDeletions: !!options.allowAccountDeletion,
                        deletedUsernames: options.deletedUsernames || [],
                        preferRemote: false,
                        isFirebaseTarget: isFirebase
                    });
                    const localPreservedAccounts = mergeAccountsListsPreservingPasswords(userAccounts, safeAccountsForCloud, {
                        allowDeletions: !!options.allowAccountDeletion,
                        deletedUsernames: options.deletedUsernames || [],
                        preferRemote: false
                    });
                    userAccounts = filterAccountsForActiveUserRole(localPreservedAccounts);
                    if (typeof saveUserAccountsSafe === 'function') saveUserAccountsSafe(userAccounts);
                    rawPayload.userAccounts = safeAccountsForCloud;
                    rawPayload.userAccountsById = buildUserAccountsByIdMap(
                        safeAccountsForCloud,
                        options.allowAccountDeletion ? (options.deletedUsernames || []) : []
                    );
                }

                const payload = JSON.parse(JSON.stringify(rawPayload));

                // Luôn dùng PATCH (tương đương update() trên Firebase) thay vì PUT (set() ghi đè toàn bộ node)
                const res = await fetchWithSafeTimeout(targetUrl, {
                    method: isFirebase ? 'PATCH' : 'POST',
                    headers: { 'Content-Type': isFirebase ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8' },
                    body: JSON.stringify(payload)
                }, 12000);
                if (res.status === 401 && !options._retriedAfterAuthRefresh) {
                    const refreshedToken = await ensureValidFirebaseIdToken(true);
                    if (refreshedToken) {
                        return await _pushAllDataToCloudImpl(showAlert, { ...options, _retriedAfterAuthRefresh: true, _insideCloudSyncMutex: true });
                    }
                }
                if (!res.ok) {
                    const errDetail = await res.text().catch(() => '');
                    throw new Error(`HTTP ${res.status} (${errDetail || res.statusText || 'Lỗi Firebase'})`);
                }

                // Đồng bộ từng hồ sơ học viên có gắn uid sang nhánh chuẩn /users/{uid}
                if (isFirebase && Array.isArray(userAccounts)) {
                    const syncTasks = [];
                    for (const acc of userAccounts) {
                        const rawProfName = String(acc.assignedProfile || acc.displayName || acc.username || '').trim();
                        const safeProfKey = sanitizeFirebaseKey(rawProfName);
                        const matchedProf = canonicalLocalProfiles[rawProfName] || cloudProfilesPayload[safeProfKey];
                        if (acc.uid && matchedProf) {
                            syncTasks.push(async () => {
                                try {
                                    const userUrl = formatCloudUserUidBranchUrl(cloudEndpointUrl, acc.uid);
                                    const userBranchPayload = JSON.stringify({
                                        ...stripPhotosFromProfile(matchedProf),
                                        uid: acc.uid,
                                        clientName: matchedProf.clientName || rawProfName
                                    });
                                    await fetch(userUrl, {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json;charset=utf-8' },
                                        body: userBranchPayload
                                    });
                                } catch (e3) {
                                    console.warn(`Lỗi đồng bộ nhánh /users/${acc.uid}:`, e3);
                                }
                            });
                        }
                    }

                    const BATCH_SIZE = 5;
                    for (let i = 0; i < syncTasks.length; i += BATCH_SIZE) {
                        const batch = syncTasks.slice(i, i + BATCH_SIZE).map(fn => fn());
                        await Promise.allSettled(batch);
                    }
                }

                await clearOfflineSectionChange(null);
                updateCloudStatusBadges(plaintextBlockedBySecurity ? '🛡️ Đã đồng bộ Cloud (chặn MK plaintext)' : '✅ Đã đồng bộ Cloud');
                if (plaintextBlockedBySecurity) {
                    notifyPlaintextCloudBlockedWarning(showAlert);
                } else if (showAlert) {
                    showToastNotification('Đã đẩy thành công Hồ sơ Học viên & Phân quyền lên Cloud!', '☁️');
                }
                return true;
            } catch (err) {
                console.error('Push cloud error:', err);
                const fallbackName = clientName || document.getElementById('clientName')?.value?.trim() || 'Học viên';
                await enqueueOfflineSectionChange(fallbackName, options.changedSections, targetUid);
                const isAuthErr = String(err.message || '').includes('401') || String(err.message || '').includes('403') || String(err.message || '').includes('Permission');
                updateCloudStatusBadges(isAuthErr ? '🔒 Lỗi quyền/Auth (401/403)' : ('⚠️ Hàng đợi Offline: ' + (err.message || 'Mất kết nối')));
                if (showAlert) {
                    const detail = isAuthErr
                        ? 'Bị từ chối quyền ghi trên Firebase (401/403). Hãy kiểm tra đăng nhập Auth hoặc Firebase Rules!'
                        : (err.name === 'AbortError' ? 'Hết thời gian chờ kết nối (Timeout 12s)' : (err.message || 'Lỗi mạng'));
                    showToastNotification(`Chưa thể đẩy lên Cloud (${detail})! Đã lưu tạm vào hàng đợi Offline.`, '⏳');
                }
                return false;
            } finally {
                if (typeof setCloudSyncSkeletonLoading === 'function') setCloudSyncSkeletonLoading(false);
            }
        }

        async function _pullAllDataFromCloudImpl(showAlert = false, options = {}) {
            if (!cloudEndpointUrl) {
                if (showAlert) showToastNotification('Chưa có đường dẫn kết nối Cloud!', '⚠️');
                return false;
            }
            await ensureValidFirebaseIdToken();

            const isMemberRole = currentUser && (currentUser.role === 'member' || currentUser.actualRole === 'member');
            const activeUid = currentUser?.uid || sessionStorage.getItem('macro_fb_uid') || localStorage.getItem('macro_fb_uid') || '';

            try {
                updateCloudStatusBadges('⏳ Đang tải Cloud...');
                if (typeof setCloudSyncSkeletonLoading === 'function') setCloudSyncSkeletonLoading(true);

                // 1. Nếu Học viên đã đăng nhập Firebase Auth (/users/{uid})
                if (isMemberRole && activeUid && firebaseWebApiKey && getActiveFirebaseIdToken()) {
                    const userBranchUrl = formatCloudUserUidBranchUrl(cloudEndpointUrl, activeUid);
                    const uRes = await fetchWithSafeTimeout(userBranchUrl, {}, 12000);
                    if (uRes.status === 401 && !options._retriedAfterAuthRefresh) {
                        const refreshedToken = await ensureValidFirebaseIdToken(true);
                        if (refreshedToken) {
                            return await _pullAllDataFromCloudImpl(showAlert, { ...options, _retriedAfterAuthRefresh: true, _insideCloudSyncMutex: true });
                        }
                    }
                    if (uRes.ok) {
                        const uData = await safeParseJsonResponse(uRes);
                        if (uData && typeof uData === 'object') {
                            const pName = String(uData.clientName || currentUser.assignedProfile || currentUser.displayName || currentUser.username || '').trim();
                            const localProfiles = getProfiles();
                            const mergedProf = normalizeProfileSchema(
                                mergeProfileBySectionTimestamps(localProfiles[pName], normalizeProfileSchema(uData, pName)),
                                pName
                            );
                            localProfiles[pName] = mergedProf;
                            saveProfilesSafe(localProfiles, { skipTombstoneTracking: true });
                            if (typeof updateProfileDropdown === 'function') updateProfileDropdown();
                            if (!options.fromLoginScreen) {
                                if (typeof applyStateToScreen === 'function') applyStateToScreen(mergedProf);
                                if (typeof calculateAll === 'function') calculateAll();
                                if (typeof renderDaySelector === 'function') renderDaySelector();
                                if (typeof renderCurrentDayWorkout === 'function') renderCurrentDayWorkout();
                                if (typeof renderTodayTab === 'function') renderTodayTab();
                            }
                            hasCompletedInitialCloudFetch = true;
                            updateCloudStatusBadges('✅ Đã đồng bộ /users/' + activeUid.slice(0, 6));
                            if (showAlert) showToastNotification(`Đã đồng bộ nhánh hồ sơ bảo mật /users/${activeUid.slice(0, 6)}...!`, '✅');
                            return true;
                        }
                    }
                }

                // 2. Tải toàn bộ dữ liệu từ /macro_pro_v11.json
                const targetUrl = formatCloudFetchUrl(cloudEndpointUrl);
                const res = await fetchWithSafeTimeout(targetUrl, {}, 15000);
                if (res.status === 401 && !options._retriedAfterAuthRefresh) {
                    const refreshedToken = await ensureValidFirebaseIdToken(true);
                    if (refreshedToken) {
                        return await _pullAllDataFromCloudImpl(showAlert, { ...options, _retriedAfterAuthRefresh: true, _insideCloudSyncMutex: true });
                    }
                }
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await safeParseJsonResponse(res);
                if (data && typeof data === 'object') {
                    let activeTombstones = getDeletedProfilesTombstones();
                    if (data.deletedProfiles && typeof data.deletedProfiles === 'object') {
                        activeTombstones = mergeDeletedProfilesTombstones(activeTombstones, data.deletedProfiles);
                        saveDeletedProfilesTombstones(activeTombstones, { immediateIdb: true });
                    }
                    let localProfiles = getProfiles();
                    if (data.profiles && typeof data.profiles === 'object') {
                        const shouldScopeByRole = !options.fromLoginScreen && !!currentUser && (currentUser.actualRole === 'member' || currentUser.actualRole === 'pt');
                        if (options && options.isCleanReplace) {
                            const replaced = {};
                            Object.keys(data.profiles).forEach(pKey => {
                                const rawP = data.profiles[pKey];
                                if (!rawP || typeof rawP !== 'object') return;
                                const displayKey = String(rawP.clientName || pKey).trim();
                                if (!displayKey) return;
                                const normalizedRemote = normalizeProfileSchema(rawP, displayKey);
                                if (shouldScopeByRole && typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(normalizedRemote, displayKey)) {
                                    return;
                                }
                                replaced[displayKey] = normalizedRemote;
                            });
                            localProfiles = replaced;
                        } else {
                            Object.keys(data.profiles).forEach(pKey => {
                                const rawP = data.profiles[pKey];
                                if (!rawP || typeof rawP !== 'object') return;
                                const displayKey = String(rawP.clientName || pKey).trim();
                                if (!displayKey) return;
                                const normalizedRemote = normalizeProfileSchema(rawP, displayKey);
                                if (isProfileTombstoned(displayKey, normalizedRemote, activeTombstones)) {
                                    return;
                                }
                                if (shouldScopeByRole && typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(normalizedRemote, displayKey)) {
                                    return;
                                }
                                // Gộp cả khóa đã sanitize nếu máy cũ từng lưu lệch khóa
                                const altSafeKey = sanitizeFirebaseKey(displayKey);
                                const existingLocal = localProfiles[displayKey] || (altSafeKey !== displayKey ? localProfiles[altSafeKey] : null);
                                if (altSafeKey && altSafeKey !== displayKey && localProfiles[altSafeKey]) {
                                    delete localProfiles[altSafeKey];
                                }
                                localProfiles[displayKey] = normalizeProfileSchema(
                                    mergeProfileBySectionTimestamps(existingLocal, normalizedRemote),
                                    displayKey
                                );
                            });
                            Object.keys(localProfiles).forEach(k => {
                                if (isProfileTombstoned(k, localProfiles[k], activeTombstones)) delete localProfiles[k];
                            });
                        }
                        if (shouldScopeByRole) {
                            localProfiles = filterProfilesForActiveUserRole(localProfiles);
                        }
                        saveProfilesSafe(localProfiles, { skipTombstoneTracking: true });
                        if (!options.fromLoginScreen) {
                            const curActive = document.getElementById('clientName')?.value?.trim();
                            if (curActive && localProfiles[curActive] && typeof applyStateToScreen === 'function') {
                                applyStateToScreen(localProfiles[curActive]);
                                if (typeof calculateAll === 'function') calculateAll();
                            }
                        }
                    }

                    // Hợp nhất thêm dữ liệu mới nhất từ nhánh /users/{uid} nếu Admin/PT đang đăng nhập
                    const uidByEmailOrName = {};
                    if (!isMemberRole && currentUser && firebaseWebApiKey && getActiveFirebaseIdToken()) {
                        try {
                            const usersRootUrl = appendFirebaseAuthParam(`${getFirebaseBaseRootUrl(cloudEndpointUrl)}/users.json`);
                            const uAllRes = await fetchWithSafeTimeout(usersRootUrl, {}, 10000);
                            if (uAllRes.ok) {
                                const uAllData = await safeParseJsonResponse(uAllRes);
                                if (uAllData && typeof uAllData === 'object') {
                                    Object.entries(uAllData).forEach(([nodeUid, uProf]) => {
                                        if (uProf && typeof uProf === 'object' && uProf.clientName) {
                                            const cleanName = String(uProf.clientName).trim();
                                            const resolvedUid = uProf.uid || nodeUid;
                                            uidByEmailOrName[cleanName.toLowerCase()] = resolvedUid;
                                            if (isProfileTombstoned(cleanName, uProf, activeTombstones)) return;
                                            localProfiles[cleanName] = normalizeProfileSchema(
                                                mergeProfileBySectionTimestamps(localProfiles[cleanName], normalizeProfileSchema({ ...uProf, uid: resolvedUid }, cleanName)),
                                                cleanName
                                            );
                                        }
                                    });
                                    saveProfilesSafe(localProfiles, { skipTombstoneTracking: true });
                                }
                            }
                        } catch (eUsers) {}
                    }

                    if (data.customFoodBank && typeof mergeCustomFoodsFromCloud === 'function') {
                        mergeCustomFoodsFromCloud(data.customFoodBank);
                    }
                    if (data.ptCustomPrograms && typeof data.ptCustomPrograms === 'object' && typeof savePtCustomWorkoutTemplates === 'function') {
                        const localTpls = typeof getPtCustomWorkoutTemplates === 'function' ? getPtCustomWorkoutTemplates() : {};
                        const mergedTpls = { ...data.ptCustomPrograms, ...localTpls };
                        Object.keys(data.ptCustomPrograms).forEach(k => {
                            const cItem = data.ptCustomPrograms[k];
                            const lItem = localTpls[k];
                            if (!lItem || (cItem?.savedAt && (!lItem.savedAt || cItem.savedAt > lItem.savedAt))) {
                                mergedTpls[k] = cItem;
                            }
                        });
                        savePtCustomWorkoutTemplates(mergedTpls);
                        if (typeof populateCustomTemplatesOptgroup === 'function') populateCustomTemplatesOptgroup();
                    }
                    if (data.customPrices) {
                        customPrices = { ...customPrices, ...data.customPrices };
                        localStorage.setItem('macro_prices_v11', JSON.stringify(customPrices));
                        if (typeof renderPriceInputs === 'function') renderPriceInputs();
                    }

                    // VÁ LỖI: Xử lý cả Array (userAccounts) lẫn Map theo username (userAccountsById)
                    // Trộn bảo toàn mật khẩu hiện có từ cả Cloud lẫn Local, đồng thời lọc theo vai trò để tránh lộ mật khẩu chéo trên máy Học viên/PT
                    const parsedCloudAccounts = normalizeCloudAccountsList(data.userAccounts, data.userAccountsById);
                    if (parsedCloudAccounts) {
                        const enrichedCloudAccounts = parsedCloudAccounts.map(cloudAcc => {
                            const profLookup = String(cloudAcc.assignedProfile || cloudAcc.displayName || '').trim().toLowerCase();
                            const recoveredUid = cloudAcc.uid || uidByEmailOrName[profLookup] || '';
                            return recoveredUid ? { ...cloudAcc, uid: recoveredUid } : { ...cloudAcc };
                        });
                        const mergedAccounts = mergeAccountsListsPreservingPasswords(userAccounts, enrichedCloudAccounts, {
                            preferRemote: true,
                            allowDeletions: !!(options && options.isCleanReplace)
                        });
                        const isScopedNonAdmin = !options.fromLoginScreen && !!currentUser && (currentUser.actualRole === 'member' || currentUser.actualRole === 'pt');
                        userAccounts = isScopedNonAdmin ? filterAccountsForActiveUserRole(mergedAccounts) : mergedAccounts;

                        if (!isScopedNonAdmin && typeof ensureDefaultAccountsIntegrity === 'function') {
                            ensureDefaultAccountsIntegrity({ allowSeedSample: false });
                        } else if (typeof saveUserAccountsSafe === 'function') {
                            saveUserAccountsSafe(userAccounts);
                        }
                    }

                    // Đồng bộ lịch dạy PT theo từng tài khoản sở hữu (ptAgendaByOwner)
                    if (!options.fromLoginScreen && !isMemberRole && data.ptAgendaByOwner && typeof data.ptAgendaByOwner === 'object' && typeof getPtAgendaOwnerKey === 'function') {
                        const ownerKey = getPtAgendaOwnerKey();
                        const safeOwnerKey = sanitizeFirebaseKey(ownerKey) || ownerKey;
                        const remoteAgendaNode = data.ptAgendaByOwner[safeOwnerKey] || data.ptAgendaByOwner[ownerKey];
                        if (remoteAgendaNode && Array.isArray(remoteAgendaNode.slots) && typeof savePtAgendaSlotsSafe === 'function') {
                            savePtAgendaSlotsSafe(remoteAgendaNode.slots, { skipCloudSync: true });
                        }
                    }

                    hasCompletedInitialCloudFetch = true;

                    if (data.memberPermissions) {
                        memberPermissions = { ...memberPermissions, ...data.memberPermissions };
                        localStorage.setItem('macro_perms_v11', JSON.stringify(memberPermissions));
                        if (memberPermissions.autoLockExpiredPackages !== undefined && typeof globalAutoLockExpiredPackages !== 'undefined') {
                            globalAutoLockExpiredPackages = !!memberPermissions.autoLockExpiredPackages;
                            try { localStorage.setItem('macro_auto_lock_expired_v12', globalAutoLockExpiredPackages ? 'true' : 'false'); } catch (_e) {}
                        }
                    }
                    if (!options.fromLoginScreen) {
                        if (typeof enforceMemberAccountLockOverlay === 'function') enforceMemberAccountLockOverlay();
                        if (typeof updateProfileDropdown === 'function') updateProfileDropdown();
                        if (typeof renderAccountsTableUI === 'function') renderAccountsTableUI();
                        if (typeof renderPermissionsSettingsUI === 'function') renderPermissionsSettingsUI();
                        if (typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
                        if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();
                        const isAdminUser = !!(currentUser && currentUser.actualRole === 'admin');
                        if (!isAdminUser || window.currentActiveProfileName) {
                            if (typeof restoreActiveProfileAndWorkoutPlan === 'function') restoreActiveProfileAndWorkoutPlan();
                        } else {
                            const pList = document.getElementById('profileList');
                            if (pList) pList.value = '';
                        }
                    }
                    updateCloudStatusBadges('✅ Đã đồng bộ Cloud');
                    if (showAlert) showToastNotification('Đã tải & hợp nhất dữ liệu từ Đám mây thành công!', '✅');
                    return true;
                } else {
                    // Node Cloud hiện đang rỗng nhưng kết nối Firebase đã phản hồi thành công
                    hasCompletedInitialCloudFetch = true;
                }
            } catch (err) {
                updateCloudStatusBadges('⚠️ Lỗi tải Cloud');
                if (showAlert) showToastNotification('Không thể tải dữ liệu từ Cloud: ' + (err.message || 'Lỗi kết nối'), '❌');
            } finally {
                if (typeof setCloudSyncSkeletonLoading === 'function') setCloudSyncSkeletonLoading(false);
            }
            return false;
        }

        async function syncWithCloudNow() {
            try {
                if (!cloudEndpointUrl) {
                    if (currentUser && currentUser.actualRole === 'admin') {
                        switchMainTab('settings');
                        document.getElementById('cloudEndpointInput')?.focus();
                    } else {
                        showToastNotification('Huấn luyện viên chưa thiết lập đường dẫn đồng bộ Cloud!', '⚠️');
                    }
                    return false;
                }
                const currentName = (document.getElementById('clientName')?.value || '').trim();
                const isPtOnly = !!(currentUser && currentUser.actualRole === 'pt');
                const isMemberRole = !!(currentUser && (currentUser.role === 'member' || currentUser.actualRole === 'member'));
                let changedSections = [];
                if (currentName) {
                    const profiles = getProfiles();
                    const prevProf = profiles[currentName] || null;
                    if (!prevProf || typeof canCurrentUserAccessProfile !== 'function' || canCurrentUserAccessProfile(prevProf, currentName)) {
                        const nextState = collectCurrentScreenState();
                        changedSections = detectChangedSectionsBetween(prevProf, nextState, false);
                        if (changedSections.length > 0 || !prevProf) {
                            profiles[currentName] = stampChangedProfileSections(prevProf, nextState, changedSections.length > 0 ? changedSections : null);
                            saveProfilesSafe(profiles);
                        }
                    }
                }
                // PT hoặc Học viên khi chưa chọn hồ sơ cụ thể -> chỉ kéo dữ liệu mới nhất từ Cloud, tuyệt đối không đẩy đè toàn hệ thống
                if ((isMemberRole || isPtOnly) && !currentName) {
                    return await pullAllDataFromCloud(true);
                }
                // Học viên nếu chưa chỉnh sửa gì trên máy -> ưu tiên kéo bản mới nhất từ PT/Cloud trước
                if (isMemberRole && changedSections.length === 0) {
                    const pulled = await pullAllDataFromCloud(true);
                    if (pulled) return true;
                }
                const pushSections = changedSections.length > 0 ? changedSections : ['nutrition', 'workout', 'weightLogs', 'package'];
                return await pushAllDataToCloud(true, {
                    onlyCurrentProfile: isMemberRole || isPtOnly,
                    mergeRemote: !isMemberRole && !isPtOnly,
                    clientName: currentName,
                    changedSections: pushSections
                });
            } catch (err) {
                console.error('Lỗi trong syncWithCloudNow:', err);
                showToastNotification('Có lỗi khi đồng bộ Cloud!', '⚠️');
                return false;
            }
        }

        function updateOfflineConnectivityIndicator() {
            const el = document.getElementById('offlineModeIndicator');
            const textEl = document.getElementById('offlineModeIndicatorText');
            if (!el) return;
            const isOffline = (typeof navigator !== 'undefined' && navigator.onLine === false);
            el.classList.toggle('hidden', !isOffline);
            if (isOffline && textEl) {
                const pendingCount = Object.keys(pendingSectionChangesQueue || {}).length;
                textEl.innerText = pendingCount > 0
                    ? `Offline • Đang giữ ${pendingCount} hồ sơ chờ đồng bộ khi có mạng`
                    : 'Đang dùng Offline — Dữ liệu vẫn lưu an toàn trên máy';
            }
        }

        window.addEventListener('offline', () => {
            updateOfflineConnectivityIndicator();
        });

        // TỰ ĐỘNG ĐẨY HÀNG ĐỢI OFFLINE SYNC QUEUE NGAY KHI THIẾT BỊ CÓ MẠNG TRỞ LẠI ('online')
        window.addEventListener('online', async () => {
            updateOfflineConnectivityIndicator();
            if (cloudEndpointUrl && currentUser) {
                const initialReady = await ensureInitialCloudFetchCompleted({ silent: true });
                if (!initialReady) return;
                const flushed = await flushOfflinePendingQueue();
                if (!flushed) {
                    pullAllDataFromCloud(false);
                }
            }
        });

        if (typeof document !== 'undefined') {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', updateOfflineConnectivityIndicator);
            } else {
                updateOfflineConnectivityIndicator();
            }
        }

        function copyTextSafe(text, successMsg) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(() => {
                    showToastNotification(successMsg, '📋');
                }).catch(() => fallbackCopyText(text, successMsg));
            } else {
                fallbackCopyText(text, successMsg);
            }
        }

        function fallbackCopyText(text, successMsg) {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToastNotification(successMsg, '📋');
        }

        function copyStudentInviteLink() {
            if (!cloudEndpointUrl) return showToastNotification('Hãy nhập và lưu đường dẫn Cloud Endpoint trước khi tạo Link gửi học viên!', '⚠️');
            const baseUrl = window.location.href.split('?')[0];
            // Bảo mật: Không đính kèm API Key lên đường dẫn chia sẻ cho học viên
            const fullInviteUrl = `${baseUrl}?cloud=${encodeURIComponent(cloudEndpointUrl)}`;
            copyTextSafe(fullInviteUrl, 'Đã sao chép đường link Web kèm cấu hình Cloud (Đã bảo mật và loại bỏ API Key)!');
        }

        // =========================================================================
        // 3. XÁC THỰC ĐĂNG NHẬP (FIREBASE AUTH REST API + FALLBACK LOCAL MODE)
        // =========================================================================
        
        // =========================================================================
        // KIỂM TRA PHÂN QUYỀN THỰC THI (ASSERT PERMISSION) & BẢO MẬT TÀI KHOẢN
        // =========================================================================
        function assertPermission(permissionKey) {
            const activeUser = currentUser || (typeof window !== 'undefined' ? window.currentUser : null);
            if (!activeUser) {
                if (typeof showToastNotification === 'function') {
                    showToastNotification('Yêu cầu đăng nhập để thực hiện thao tác này!', '🔒');
                }
                throw new Error('Unauthorized: No active user session');
            }

            // Chống gian lận qua DevTools: Kiểm tra vai trò thực tế (actualRole)
            const isTrueSuperAdmin = (activeUser.actualRole === 'admin');
            const isTrueCoachOrAdmin = (activeUser.actualRole === 'admin' || activeUser.actualRole === 'pt');

            const superAdminOnlyActions = [
                'super_admin',
                'saveCloudEndpointConfig',
                'clearStudentAuditLogs',
                'exportFullBackupJSON',
                'importFullBackupJSON',
                'manage_cloud',
                'manage_pt_accounts',
                'delete_all_profiles',
                'factory_reset'
            ];

            if (superAdminOnlyActions.includes(permissionKey)) {
                if (!isTrueSuperAdmin) {
                    if (typeof showToastNotification === 'function') {
                        showToastNotification('⛔ Quyền bị từ chối: Thao tác hệ thống này chỉ dành riêng cho Quản trị viên tổng (Admin)!', '⛔');
                    }
                    throw new Error(`Forbidden: Action "${permissionKey}" requires super-admin privileges`);
                }
                return true;
            }

            const coachAllowedActions = [
                'admin',
                'saveProfile',
                'deleteProfile',
                'createNewUserAccount',
                'deleteUserAccount',
                'manage_accounts',
                'manage_profiles'
            ];

            if (coachAllowedActions.includes(permissionKey)) {
                if (!isTrueCoachOrAdmin) {
                    if (typeof showToastNotification === 'function') {
                        showToastNotification('⛔ Quyền bị từ chối: Thao tác này chỉ dành riêng cho Huấn luyện viên (Admin / PT)!', '⛔');
                    }
                    throw new Error(`Forbidden: Action "${permissionKey}" requires coach or administrator privileges`);
                }
                return true;
            }

            // Kiểm tra các cờ phân quyền tùy chỉnh của học viên
            if (typeof memberPermissions === 'object' && memberPermissions[permissionKey] !== undefined) {
                if (isTrueCoachOrAdmin) return true;
                if (!memberPermissions[permissionKey]) {
                    if (typeof showToastNotification === 'function') {
                        showToastNotification(`⛔ Tính năng này đã bị Huấn luyện viên khóa cho tài khoản học viên!`, '🔒');
                    }
                    throw new Error(`Forbidden: Permission "${permissionKey}" is disabled for members`);
                }
                return true;
            }

            if (!isTrueCoachOrAdmin) {
                if (typeof showToastNotification === 'function') {
                    showToastNotification('⛔ Bạn không có quyền thực hiện thao tác này!', '⛔');
                }
                throw new Error(`Forbidden: Unauthorized operation "${permissionKey}"`);
            }

            return true;
        }

        function saveUserAccountsSafe(accs = null) {
            const incomingList = Array.isArray(accs)
                ? accs
                : (Array.isArray(userAccounts) ? userAccounts : []);

            // Đọc dữ liệu tài khoản đang lưu trong localStorage để bảo toàn mật khẩu cũ nếu bản ghi truyền vào thiếu trường password
            const storedRaw = localStorage.getItem('macro_accounts_v11');
            const storedList = safeJsonParse(storedRaw, []);
            const storedByKey = {};
            if (Array.isArray(storedList)) {
                storedList.forEach(a => {
                    const key = normalizeAccountUsernameKey(a);
                    if (key) storedByKey[key] = a;
                });
            }

            const preservedList = incomingList
                .filter(a => a && a.username)
                .map(acc => {
                    const key = normalizeAccountUsernameKey(acc);
                    const prev = storedByKey[key] || null;
                    return prev
                        ? mergeAccountRecordPreservingPassword(prev, acc, { preferIncoming: true })
                        : { ...acc };
                });

            userAccounts = preservedList;
            try {
                localStorage.setItem('macro_accounts_v11', JSON.stringify(preservedList));
            } catch (e) {
                console.warn('localStorage warning while saving userAccounts:', e);
            }
        }


        let lastDiscrepancyReport = null;
        let lastDetectedCloudData = null;

        function buildCanonicalProfilesMap(rawMap) {
            const out = {};
            if (!rawMap || typeof rawMap !== 'object') return out;
            Object.keys(rawMap).forEach(k => {
                const prof = rawMap[k];
                if (!prof || typeof prof !== 'object') return;
                const displayKey = String(prof.clientName || k).trim();
                if (!displayKey) return;
                out[displayKey] = normalizeProfileSchema(prof, displayKey);
            });
            return out;
        }

        function analyzeCloudVsLocalDiff(localProfiles, cloudProfiles, localAccounts, cloudAccounts, cloudData) {
            const canonLocal = buildCanonicalProfilesMap(localProfiles);
            const canonCloud = buildCanonicalProfilesMap(cloudProfiles);
            const localNames = Object.keys(canonLocal);
            const cloudNames = Object.keys(canonCloud);
            const allNames = Array.from(new Set([...localNames, ...cloudNames]));

            const profileDiffs = [];
            let modifiedCount = 0;
            let onlyLocalCount = 0;
            let onlyCloudCount = 0;

            allNames.forEach(name => {
                const localProf = canonLocal[name];
                const cloudProf = canonCloud[name];

                if (localProf && !cloudProf) {
                    onlyLocalCount++;
                    profileDiffs.push({
                        name,
                        type: 'only_local',
                        label: 'Chỉ có trên Máy',
                        labelEn: 'Local Only (Not on Cloud)',
                        severity: 'amber',
                        localInfo: `Mới cập nhật: ${localProf.updatedAt ? new Date(localProf.updatedAt).toLocaleString('vi-VN') : 'Gần đây'}`,
                        cloudInfo: 'Chưa có trên Cloud',
                        diffDetail: 'Hồ sơ mới tạo hoặc chỉ lưu cục bộ'
                    });
                } else if (!localProf && cloudProf) {
                    onlyCloudCount++;
                    profileDiffs.push({
                        name,
                        type: 'only_cloud',
                        label: 'Chỉ có trên Cloud',
                        labelEn: 'Cloud Only (Not on Device)',
                        severity: 'sky',
                        localInfo: 'Chưa nạp vào máy',
                        cloudInfo: `Cập nhật: ${cloudProf.updatedAt ? new Date(cloudProf.updatedAt).toLocaleString('vi-VN') : 'Trên Đám Mây'}`,
                        diffDetail: 'Hồ sơ đã tạo từ thiết bị khác hoặc Cloud'
                    });
                } else if (localProf && cloudProf) {
                    const lTs = localProf.updatedAt ? new Date(localProf.updatedAt).getTime() : 0;
                    const cTs = cloudProf.updatedAt ? new Date(cloudProf.updatedAt).getTime() : 0;

                    const changedSecs = detectChangedSectionsBetween(localProf, cloudProf, false);
                    const isDiff = changedSecs.length > 0;

                    if (isDiff) {
                        modifiedCount++;
                        const newerSide = (lTs > cTs) ? 'local' : (cTs > lTs ? 'cloud' : 'equal');
                        const diffSecLabels = changedSecs.map(s => {
                            if (s === 'nutrition') return '🥗 Dinh dưỡng';
                            if (s === 'workout') return '🏋️ Lịch tập';
                            if (s === 'weightLogs') return '📈 Cân nặng';
                            if (s === 'package') return '🎟️ Gói tập';
                            return s;
                        }).join(', ') || 'Nội dung hồ sơ';

                        profileDiffs.push({
                            name,
                            type: 'modified',
                            label: (newerSide === 'local') ? 'Máy mới hơn Cloud' : (newerSide === 'cloud' ? 'Cloud mới hơn Máy' : 'Lệch nội dung'),
                            labelEn: (newerSide === 'local') ? 'Local Newer' : (newerSide === 'cloud' ? 'Cloud Newer' : 'Content Diverged'),
                            severity: (newerSide === 'local') ? 'emerald' : 'orange',
                            localInfo: localProf.updatedAt ? new Date(localProf.updatedAt).toLocaleTimeString('vi-VN') + ' (' + new Date(localProf.updatedAt).toLocaleDateString('vi-VN') + ')' : '--',
                            cloudInfo: cloudProf.updatedAt ? new Date(cloudProf.updatedAt).toLocaleTimeString('vi-VN') + ' (' + new Date(cloudProf.updatedAt).toLocaleDateString('vi-VN') + ')' : '--',
                            diffDetail: `Khác biệt: [${diffSecLabels}] • ${newerSide === 'local' ? 'Bản trên máy có sửa đổi mới hơn' : (newerSide === 'cloud' ? 'Bản Cloud có sửa đổi mới hơn' : 'Hai bên có chỉnh sửa khác nhau')}`
                        });
                    }
                }
            });

            const localAccSet = new Set((localAccounts || []).filter(a => a && a.username).map(a => String(a.username).trim().toLowerCase()));
            const cloudAccSet = new Set((cloudAccounts || []).filter(a => a && a.username).map(a => String(a.username).trim().toLowerCase()));
            const localAccCount = localAccSet.size;
            const cloudAccCount = cloudAccSet.size;
            const accountsDiff = localAccCount !== cloudAccCount || [...localAccSet].some(u => !cloudAccSet.has(u));

            const totalDiscrepancies = profileDiffs.length + (accountsDiff ? 1 : 0);
            return {
                hasDiscrepancy: totalDiscrepancies > 0,
                discrepancyCount: totalDiscrepancies,
                profileDiffs,
                modifiedCount,
                onlyLocalCount,
                onlyCloudCount,
                accountsDiff,
                localAccCount,
                cloudAccCount,
                localProfilesCount: localNames.length,
                cloudProfilesCount: cloudNames.length,
                cloudUpdatedAt: cloudData.updatedAt || '',
                localUpdatedAt: new Date().toISOString()
            };
        }

        async function checkCloudVsLocalDiscrepancy(onStartup = false, showAlertIfSynced = true, _retriedAfterAuthRefresh = false) {
            if (!cloudEndpointUrl) return null;

            const isSuperAdmin = !!(currentUser && (currentUser.actualRole === 'admin' || (!currentUser.actualRole && currentUser.role === 'admin')));
            if (!isSuperAdmin) {
                // Học viên và PT chỉ đồng bộ đúng nhánh dữ liệu thuộc phạm vi quyền, không mở hộp thoại đối chiếu toàn hệ thống
                await pullAllDataFromCloud(false);
                return null;
            }

            try {
                await ensureValidFirebaseIdToken();
                updateCloudStatusBadges('⏳ Kiểm tra sai lệch...');
                const targetUrl = formatCloudFetchUrl(cloudEndpointUrl);
                const res = await fetchWithSafeTimeout(targetUrl, {}, 8000);

                if (res.status === 401 && !_retriedAfterAuthRefresh) {
                    const refreshedToken = await ensureValidFirebaseIdToken(true);
                    if (refreshedToken) {
                        return await checkCloudVsLocalDiscrepancy(onStartup, showAlertIfSynced, true);
                    }
                }

                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const cloudData = await safeParseJsonResponse(res);
                hasCompletedInitialCloudFetch = true;
                if (!cloudData || typeof cloudData !== 'object') {
                    updateCloudStatusBadges('☁️ Cloud trống');
                    if (showAlertIfSynced) showToastNotification('Cloud chưa có dữ liệu hệ thống!', 'ℹ️');
                    return null;
                }

                lastDetectedCloudData = cloudData;
                const localProfiles = getProfiles() || {};
                const cloudProfiles = cloudData.profiles || {};
                const cloudAccounts = normalizeCloudAccountsList(cloudData.userAccounts, cloudData.userAccountsById) || [];

                // Tự động khôi phục mật khẩu còn thiếu cho các tài khoản cục bộ trùng khớp ngay sau initial fetch
                if (cloudAccounts.length > 0 && Array.isArray(userAccounts)) {
                    const cloudByKey = {};
                    cloudAccounts.forEach(cA => {
                        const k = normalizeAccountUsernameKey(cA);
                        if (k) cloudByKey[k] = cA;
                    });
                    let healedAny = false;
                    userAccounts = userAccounts.map(lA => {
                        const k = normalizeAccountUsernameKey(lA);
                        const match = k ? cloudByKey[k] : null;
                        if (match && !hasNonEmptyCredential(lA.password) && lA.passwordCleared !== true && hasNonEmptyCredential(match.password)) {
                            healedAny = true;
                            return mergeAccountRecordPreservingPassword(match, lA, { preferIncoming: true });
                        }
                        return lA;
                    });
                    if (healedAny) {
                        saveUserAccountsSafe(userAccounts);
                        if (typeof renderAccountsTableUI === 'function') renderAccountsTableUI();
                    }
                }
                const localAccounts = userAccounts || [];

                const report = analyzeCloudVsLocalDiff(localProfiles, cloudProfiles, localAccounts, cloudAccounts, cloudData);
                lastDiscrepancyReport = report;

                if (report.hasDiscrepancy) {
                    updateCloudStatusBadges(`⚠️ Sai lệch: ${report.discrepancyCount} mục`);
                    openCloudReconciliationModal(report, cloudData);
                    return report;
                } else {
                    updateCloudStatusBadges('✅ Dữ liệu Cloud & Máy đã khớp');
                    if (showAlertIfSynced) {
                        showToastNotification('✅ Dữ liệu trên Cloud Database và trên máy hoàn toàn đồng nhất!', '✅');
                    }
                    return report;
                }
            } catch (err) {
                console.warn('Check cloud discrepancy failed:', err);
                const isAuthErr = String(err.message || '').includes('401') || String(err.message || '').includes('403');
                updateCloudStatusBadges(isAuthErr ? '🔒 Lỗi Auth Cloud (401/403)' : '⚠️ Ngoại tuyến (IndexedDB)');
                if (showAlertIfSynced) {
                    showToastNotification(
                        isAuthErr
                            ? 'Phiên xác thực Cloud hết hạn hoặc không đủ quyền (401/403). Vui lòng đăng nhập lại!'
                            : 'Không thể kết nối Cloud để kiểm tra sai lệch. Đang chạy chế độ ngoại tuyến.',
                        '⚠️'
                    );
                }
                return null;
            }
        }

        function openCloudReconciliationModal(report, cloudData) {
            const modal = document.getElementById('cloudReconciliationModal');
            if (!modal) return;

            const rep = report || lastDiscrepancyReport;
            const cData = cloudData || lastDetectedCloudData || {};
            if (!rep) return;

            const safeEsc = (str) => (typeof escapeHtmlVi === 'function')
                ? escapeHtmlVi(String(str ?? ''))
                : String(str ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

            const cloudBadge = document.getElementById('reconcileCloudCountBadge');
            if (cloudBadge) cloudBadge.innerText = `${rep.cloudProfilesCount} học viên`;

            const localBadge = document.getElementById('reconcileLocalCountBadge');
            if (localBadge) localBadge.innerText = `${rep.localProfilesCount} học viên`;

            const diffBadge = document.getElementById('reconcileDiffCountBadge');
            if (diffBadge) diffBadge.innerText = `${rep.discrepancyCount} điểm lệch`;

            const cloudUpEl = document.getElementById('reconcileCloudUpdatedAt');
            if (cloudUpEl) cloudUpEl.innerText = rep.cloudUpdatedAt ? new Date(rep.cloudUpdatedAt).toLocaleString('vi-VN') : 'Chưa có';

            const localUpEl = document.getElementById('reconcileLocalUpdatedAt');
            if (localUpEl) localUpEl.innerText = new Date().toLocaleTimeString('vi-VN') + ' (Hiện tại)';

            const cAccEl = document.getElementById('reconcileCloudAccountsCount');
            if (cAccEl) cAccEl.innerText = rep.cloudAccCount;

            const lAccEl = document.getElementById('reconcileLocalAccountsCount');
            if (lAccEl) lAccEl.innerText = rep.localAccCount;

            const urlDisp = document.getElementById('reconcileCloudUrlDisplay');
            if (urlDisp) urlDisp.innerText = cloudEndpointUrl || 'Firebase Realtime DB';

            const diffSummary = document.getElementById('reconcileDiffSummaryText');
            if (diffSummary) {
                const parts = [];
                if (rep.modifiedCount > 0) parts.push(`${rep.modifiedCount} hồ sơ có nội dung khác biệt`);
                if (rep.onlyLocalCount > 0) parts.push(`${rep.onlyLocalCount} hồ sơ mới chỉ có trên máy`);
                if (rep.onlyCloudCount > 0) parts.push(`${rep.onlyCloudCount} hồ sơ mới chỉ có trên Cloud`);
                if (rep.accountsDiff) parts.push('Danh sách tài khoản đăng nhập có chênh lệch');
                diffSummary.innerText = parts.join(' • ') || 'Phát hiện sự chênh lệch giữa hai nguồn dữ liệu.';
            }

            const tableBody = document.getElementById('reconcileTableBody');
            const rowCountEl = document.getElementById('reconcileTableRowsCount');
            if (tableBody) {
                if (rep.profileDiffs.length === 0 && !rep.accountsDiff) {
                    tableBody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-slate-400">Không có mục sai lệch nào. Dữ liệu đang khớp hoàn toàn!</td></tr>`;
                    if (rowCountEl) rowCountEl.innerText = '0 mục';
                } else {
                    if (rowCountEl) rowCountEl.innerText = `${rep.profileDiffs.length + (rep.accountsDiff ? 1 : 0)} mục`;
                    const rowsHtml = rep.profileDiffs.map(d => {
                        const tagColor = 'bg-zinc-100 text-black border-zinc-300 ';
                        return `
                            <tr class="hover:bg-zinc-50 :bg-slate-800/40 transition">
                                <td class="p-2.5 font-bold text-slate-900 ">
                                    <div class="flex items-center gap-1.5">
                                        <span>👤 ${safeEsc(d.name)}</span>
                                    </div>
                                </td>
                                <td class="p-2.5 text-slate-600 text-[11px]">
                                    ${safeEsc(d.localInfo)}
                                </td>
                                <td class="p-2.5 text-slate-600 text-[11px]">
                                    ${safeEsc(d.cloudInfo)}
                                </td>
                                <td class="p-2.5">
                                    <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${tagColor}">
                                        ${safeEsc(d.label)}
                                    </span>
                                    <div class="text-[10px] text-slate-500 mt-0.5">${safeEsc(d.diffDetail)}</div>
                                </td>
                            </tr>
                        `;
                    }).join('');

                    let accRowHtml = '';
                    if (rep.accountsDiff) {
                        accRowHtml = `
                            <tr class="hover:bg-zinc-50 :bg-slate-800/40 transition">
                                <td class="p-2.5 font-bold text-slate-900 ">
                                    <div class="flex items-center gap-1.5">
                                        <span>👥 Tài khoản Đăng nhập</span>
                                    </div>
                                </td>
                                <td class="p-2.5 text-slate-600 text-[11px]">
                                    ${rep.localAccCount} tài khoản trên máy
                                </td>
                                <td class="p-2.5 text-slate-600 text-[11px]">
                                    ${rep.cloudAccCount} tài khoản trên Cloud
                                </td>
                                <td class="p-2.5">
                                    <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold border bg-zinc-100 text-black border-zinc-300 ">
                                        Lệch số lượng tài khoản
                                    </span>
                                    <div class="text-[10px] text-slate-500 mt-0.5">Khuyên dùng Hợp nhất thông minh để giữ tài khoản trên cả 2 bên</div>
                                </td>
                            </tr>
                        `;
                    }
                    tableBody.innerHTML = rowsHtml + accRowHtml;
                }
            }

            modal.classList.remove('hidden');
        }

        function closeCloudReconciliationModal() {
            const modal = document.getElementById('cloudReconciliationModal');
            if (modal) modal.classList.add('hidden');
        }

        async function executeReconciliationAction(mode) {
            closeCloudReconciliationModal();
            try {
                if (mode === 'cloud_wins') {
                    showToastNotification('⏳ Đang đồng bộ toàn bộ dữ liệu từ Cloud về máy...', '☁️');
                    const ok = await pullAllDataFromCloud(true, { isCleanReplace: true });
                    if (ok) showToastNotification('✅ Đã nạp thành công dữ liệu từ Cloud về máy!', '✅');
                } else if (mode === 'local_wins') {
                    showToastNotification('⏳ Đang đẩy dữ liệu từ máy lên Cloud (Bảo toàn mật khẩu tài khoản)...', '💻');
                    const ok = await pushAllDataToCloud(true, { isCleanReplace: true });
                    if (ok) showToastNotification('🚀 Đã đẩy và cập nhật thành công dữ liệu trên máy lên Cloud!', '🚀');
                } else if (mode === 'smart_merge') {
                    showToastNotification('⏳ Đang hợp nhất thông minh dữ liệu 2 chiều...', '🔀');
                    const canonLocal = buildCanonicalProfilesMap(getProfiles() || {});
                    const cloudData = lastDetectedCloudData || {};
                    const canonCloud = buildCanonicalProfilesMap(cloudData.profiles || {});

                    const mergedProfiles = {};
                    const allNames = Array.from(new Set([...Object.keys(canonLocal), ...Object.keys(canonCloud)]));
                    allNames.forEach(pName => {
                        if (canonLocal[pName] && canonCloud[pName]) {
                            mergedProfiles[pName] = normalizeProfileSchema(
                                mergeProfileBySectionTimestamps(canonLocal[pName], canonCloud[pName]),
                                pName
                            );
                        } else if (canonCloud[pName]) {
                            mergedProfiles[pName] = normalizeProfileSchema(canonCloud[pName], pName);
                        } else if (canonLocal[pName]) {
                            mergedProfiles[pName] = normalizeProfileSchema(canonLocal[pName], pName);
                        }
                    });

                    saveProfilesSafe(mergedProfiles);
                    if (typeof updateProfileDropdown === 'function') updateProfileDropdown();

                    const parsedCloudAccs = normalizeCloudAccountsList(cloudData.userAccounts, cloudData.userAccountsById);
                    if (parsedCloudAccs && parsedCloudAccs.length > 0) {
                        userAccounts = mergeAccountsListsPreservingPasswords(userAccounts, parsedCloudAccs, { preferRemote: false });
                        if (typeof ensureDefaultAccountsIntegrity === 'function') {
                            ensureDefaultAccountsIntegrity({ allowSeedSample: false });
                        } else if (typeof saveUserAccountsSafe === 'function') {
                            saveUserAccountsSafe(userAccounts);
                        }
                        if (typeof renderAccountsTableUI === 'function') renderAccountsTableUI();
                    }

                    const pushed = await pushAllDataToCloud(false, { mergeRemote: true });
                    if (pushed) {
                        showToastNotification('🔀 Đã hợp nhất thông minh 2 chiều và đồng bộ thành công!', '🏆');
                    } else {
                        showToastNotification('⚠️ Đã hợp nhất dữ liệu trên máy nhưng chưa đẩy được lên Cloud (đã đưa vào hàng đợi Offline).', '⏳');
                    }
                }

                if (typeof restoreActiveProfileAndWorkoutPlan === 'function') {
                    restoreActiveProfileAndWorkoutPlan();
                }
                if (typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
                if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();
            } catch (err) {
                console.error('Lỗi khi thực thi đối chiếu Cloud:', err);
                showToastNotification('⚠️ Quá trình đối chiếu Cloud gặp sự cố: ' + (err.message || 'Lỗi mạng'), '❌');
            }
        }


