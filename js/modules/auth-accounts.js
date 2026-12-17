// =========================================================================
// MODULE: AUTHENTICATION, RBAC, ONBOARDING & ACCOUNT MANAGEMENT
// Tách từ js/app.js (v13.9.0) — Chia sẻ global scope với các module cốt lõi
// =========================================================================
// =========================================================================
        // 1. KHỞI TẠO BIẾN TOÀN CỤC & TÀI KHOẢN MẶC ĐỊNH (cuong8000 / cuong8001)
        // =========================================================================

        // =========================================================================
        // TIỆN ÍCH HIỆU NĂNG: DEBOUNCE & ĐỒNG BỘ GIAO DIỆN KHI QUAY LẠI TAB
        // =========================================================================
        function debounce(fn, delay = 150) {
            let timerId = null;
            return function(...args) {
                if (timerId) clearTimeout(timerId);
                timerId = setTimeout(() => {
                    timerId = null;
                    fn.apply(this, args);
                }, delay);
            };
        }

        const debouncedCalculateAll = debounce(() => {
            if (typeof calculateAll === 'function') calculateAll();
        }, 150);

        const debouncedFilterPtRosterTable = debounce(() => {
            if (typeof filterPtRosterTable === 'function') filterPtRosterTable();
        }, 150);

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                if (typeof restTimerInterval !== 'undefined' && restTimerInterval && typeof restTimerPaused !== 'undefined' && !restTimerPaused) {
                    restTimerRemainingSeconds = Math.max(0, Math.ceil((restEndTime - Date.now()) / 1000));
                    if (typeof updateRestTimerUI === 'function') updateRestTimerUI();
                }
                if (typeof focusSessionElapsedInterval !== 'undefined' && focusSessionElapsedInterval && typeof focusSessionStartTime !== 'undefined' && focusSessionStartTime) {
                    const el = document.getElementById('focusSessionElapsedText');
                    if (el && typeof formatTimerMMSS === 'function') {
                        el.innerText = formatTimerMMSS(Math.floor((Date.now() - focusSessionStartTime) / 1000));
                    }
                }
            }
        });

        // =========================================================================
        // CHUẨN HÓA SCHEMA HỒ SƠ HỌC VIÊN (BẢO VỆ TƯƠNG THÍCH NGƯỢC PHIÊN BẢN CŨ)
        // =========================================================================

        let currentSelectedDay = 'mon';
        let currentExerciseFilter = 'all';
        let selectedInjuries = [];
        let injuryAssessments = {};
        let painHistoryLogs = [];
        let customPrices = {};
        let weeklyWorkoutPlan = {};
        let selectedWorkoutProgramKey = '';
        let _isLoadingProfile = false;
        function isCurrentUserSuperAdmin() {
            return !!(currentUser && currentUser.actualRole === 'admin' && currentUser.role === 'admin');
        }
        function isCurrentUserPtOnly() {
            return !!(currentUser && currentUser.actualRole === 'pt');
        }
        function isCurrentUserCoachOrAdmin() {
            return !!(currentUser && (currentUser.actualRole === 'admin' || currentUser.actualRole === 'pt') && currentUser.role !== 'member');
        }
        function isCurrentUserAdmin() {
            return isCurrentUserCoachOrAdmin();
        }
        function isRootAdminUsername(username) {
            const u = String(username || '').trim().toLowerCase();
            const root = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
            return !!u && u === root;
        }
        function canCurrentUserAccessProfile(profileObj, profileName = '') {
            if (!currentUser) return false;
            if (currentUser.actualRole === 'admin') return true;
            if (currentUser.actualRole === 'pt') {
                if (!profileObj || typeof profileObj !== 'object') return false;
                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                const owner = String(profileObj.ownerPt || defaultRoot).trim().toLowerCase();
                return owner === String(currentUser.username || '').trim().toLowerCase();
            }
            if (currentUser.actualRole === 'member' || currentUser.role === 'member') {
                return !!(currentUser.assignedProfile && currentUser.assignedProfile === profileName);
            }
            return false;
        }
        function getVisibleProfilesForCurrentUser() {
            const all = (typeof getProfiles === 'function') ? getProfiles() : {};
            if (!currentUser) return {};
            if (currentUser.actualRole === 'admin') return all;
            const visible = {};
            Object.keys(all).forEach(k => {
                if (canCurrentUserAccessProfile(all[k], k)) {
                    visible[k] = all[k];
                }
            });
            return visible;
        }
        function createEmptyWeeklyWorkoutPlan() {
            const plan = {};
            (typeof DAYS_OF_WEEK !== 'undefined' ? DAYS_OF_WEEK : [
                { key: 'mon' }, { key: 'tue' }, { key: 'wed' }, { key: 'thu' }, { key: 'fri' }, { key: 'sat' }, { key: 'sun' }
            ]).forEach(d => {
                plan[d.key] = { title: 'Nghỉ ngơi', items: [] };
            });
            return plan;
        }
        let weightChartInstance = null;
        let currentWeightLogs = [];

        let currentUser = null; 
        let userAccounts = [];

        let memberPermissions = {
            editBodyMetrics: false,
            editFoodSelection: true,
            editInjuries: false,
            editWorkoutPlan: false,
            logDailyWeight: true,
            editFoodPrices: false,
            switchClientProfiles: false
        };


        // =========================================================================
        // 2. ENGINE ĐỒNG BỘ ĐÁM MÂY & BẢO MẬT TÀI KHOẢN (KHÔNG HARDCODE MẬT KHẨU)
        // =========================================================================
        function ensureDefaultAccountsIntegrity(_options = {}) {
            if (!Array.isArray(userAccounts)) userAccounts = [];
            userAccounts = userAccounts.filter(a => a && typeof a === 'object' && a.username);

            // Giữ nguyên vai trò admin cho tài khoản gốc nếu đã tồn tại trong dữ liệu cục bộ/Cloud (tuyệt đối không nhúng mật khẩu cứng)
            const adminIdx = userAccounts.findIndex(a => isRootAdminUsername(a.username));
            if (adminIdx !== -1) {
                userAccounts[adminIdx].role = 'admin';
            }

            if (userAccounts.length > 0) {
                saveUserAccountsSafe();
            }
        }

        function needsFirstRunAdminSetup() {
            const hasApiKey = !!(typeof firebaseWebApiKey !== 'undefined' && firebaseWebApiKey && String(firebaseWebApiKey).trim());
            if (hasApiKey) return false;
            const list = Array.isArray(userAccounts) ? userAccounts : [];
            const hasConfiguredAdmin = list.some(a =>
                a && a.role === 'admin' && (
                    (a.password && String(a.password).trim().length > 0) ||
                    a.authManagedByFirebase === true ||
                    Boolean(a.uid)
                )
            );
            return !hasConfiguredAdmin;
        }

        function updateLoginGateSetupModeUI() {
            const box = document.getElementById('loginFirstRunSetupBox');
            if (!box) return;
            if (needsFirstRunAdminSetup()) {
                box.classList.remove('hidden');
            } else {
                box.classList.add('hidden');
            }
        }

        async function handleFirstRunAdminSetup(e) {
            if (e && typeof e.preventDefault === 'function') e.preventDefault();
            const errBox = document.getElementById('firstRunSetupErrorMsg');
            const showErr = (msg) => {
                if (errBox) {
                    errBox.innerText = msg;
                    errBox.classList.remove('hidden');
                }
            };
            if (!needsFirstRunAdminSetup()) {
                showErr('Hệ thống đã có tài khoản Quản trị viên. Vui lòng đăng nhập ở biểu mẫu phía trên.');
                return false;
            }
            const u = String(document.getElementById('setupAdminUsername')?.value || '').trim();
            const p = String(document.getElementById('setupAdminPassword')?.value || '').trim();
            const pConfirm = String(document.getElementById('setupAdminPasswordConfirm')?.value || '').trim();
            const displayName = String(document.getElementById('setupAdminDisplayName')?.value || '').trim() || 'Quản trị viên';

            if (!u || !/^[a-zA-Z0-9._@-]{3,64}$/.test(u)) {
                showErr('⚠️ Tên tài khoản Admin cần từ 3–64 ký tự (chữ, số, ., _, -, @).');
                return false;
            }
            if (p.length < 8) {
                showErr('⚠️ Mật khẩu Admin cần tối thiểu 8 ký tự để đảm bảo an toàn.');
                return false;
            }
            if (p !== pConfirm) {
                showErr('⚠️ Mật khẩu xác nhận không khớp!');
                return false;
            }
            if (errBox) errBox.classList.add('hidden');

            const newAdmin = {
                username: u,
                password: p,
                passwordUpdatedAt: Date.now(),
                passwordCleared: false,
                displayName,
                role: 'admin',
                assignedProfile: ''
            };
            const existingIdx = userAccounts.findIndex(a => a && String(a.username || '').trim().toLowerCase() === u.toLowerCase());
            if (existingIdx !== -1) {
                userAccounts[existingIdx] = { ...userAccounts[existingIdx], ...newAdmin };
            } else {
                userAccounts.unshift(newAdmin);
            }
            saveUserAccountsSafe();
            updateLoginGateSetupModeUI();

            const loginU = document.getElementById('loginUsername');
            const loginP = document.getElementById('loginPassword');
            if (loginU) loginU.value = u;
            if (loginP) loginP.value = p;
            if (typeof showToastNotification === 'function') {
                showToastNotification(`🛡️ Đã khởi tạo tài khoản Admin "${u}" thành công!`, '✅');
            }
            await handleLoginSubmit();
            return true;
        }

        function persistCurrentUserSession(userObj, rememberMe = true) {
            if (!userObj) return;
            const { password, ...safeSessionUser } = userObj;
            const serialized = JSON.stringify(safeSessionUser);
            try { sessionStorage.setItem('macro_current_user_v11', serialized); } catch (e) {}
            try {
                localStorage.setItem('macro_remember_login_v11', rememberMe ? 'true' : 'false');
                if (rememberMe) {
                    localStorage.setItem('macro_current_user_v11', serialized);
                } else {
                    localStorage.removeItem('macro_current_user_v11');
                    // Không lưu trữ token Firebase lâu dài trên máy dùng chung khi tắt "Ghi nhớ đăng nhập"
                    ['macro_fb_id_token', 'macro_fb_uid', 'macro_fb_refresh_token', 'macro_fb_token_expires_at'].forEach(k => {
                        try { localStorage.removeItem(k); } catch (_e2) {}
                    });
                }
            } catch (e) {}
        }

        function initAuthAndPermissions() {
            const savedAcc = localStorage.getItem('macro_accounts_v11') || localStorage.getItem('macro_accounts_v10');
            if (savedAcc) {
                try { userAccounts = JSON.parse(savedAcc); } catch (e) { userAccounts = []; }
            }
            ensureDefaultAccountsIntegrity();
            updateLoginGateSetupModeUI();

            const savedPerms = localStorage.getItem('macro_perms_v11') || localStorage.getItem('macro_perms_v10');
            if (savedPerms) {
                try { memberPermissions = { ...memberPermissions, ...JSON.parse(savedPerms) }; } catch (e) {}
            }
        }

        async function restoreSavedLoginSession() {
            const rememberPref = localStorage.getItem('macro_remember_login_v11') !== 'false';
            const rawSession = sessionStorage.getItem('macro_current_user_v11')
                || (rememberPref ? localStorage.getItem('macro_current_user_v11') : null);
            if (!rawSession) return false;

            let parsed = null;
            try {
                parsed = JSON.parse(rawSession);
            } catch (e) {
                try { localStorage.removeItem('macro_current_user_v11'); } catch (e2) {}
                try { sessionStorage.removeItem('macro_current_user_v11'); } catch (e2) {}
                return false;
            }
            if (!parsed || typeof parsed !== 'object' || !parsed.username) {
                try { localStorage.removeItem('macro_current_user_v11'); } catch (e) {}
                try { sessionStorage.removeItem('macro_current_user_v11'); } catch (e) {}
                return false;
            }

            const unameNorm = String(parsed.username).trim().toLowerCase();
            const matchedAcc = Array.isArray(userAccounts)
                ? userAccounts.find(a => a && String(a.username || '').trim().toLowerCase() === unameNorm)
                : null;

            const hasFbAuthSession = !!(firebaseWebApiKey && (
                sessionStorage.getItem('macro_fb_refresh_token') ||
                localStorage.getItem('macro_fb_refresh_token') ||
                getActiveFirebaseIdToken()
            ));

            if (!matchedAcc && !hasFbAuthSession) {
                // Tài khoản đã bị xóa hoặc phiên cục bộ không còn hợp lệ -> quay về màn hình đăng nhập
                try { localStorage.removeItem('macro_current_user_v11'); } catch (e) {}
                try { sessionStorage.removeItem('macro_current_user_v11'); } catch (e) {}
                currentUser = null;
                return false;
            }

            if (firebaseWebApiKey && typeof ensureValidFirebaseIdToken === 'function') {
                try { await ensureValidFirebaseIdToken(); } catch (eTok) {}
            }

            // Không bao giờ tin cậy actualRole nâng quyền tự ý ghi trong localStorage nếu không khớp tài khoản đã xác thực
            const authoritativeRole = matchedAcc
                ? (matchedAcc.role || 'member')
                : (isRootAdminUsername(unameNorm) && hasFbAuthSession ? 'admin' : 'member');
            currentUser = {
                ...(matchedAcc || {}),
                ...parsed,
                username: matchedAcc?.username || parsed.username,
                displayName: matchedAcc?.displayName || parsed.displayName || parsed.username,
                assignedProfile: matchedAcc?.assignedProfile ?? (authoritativeRole === 'member' ? (parsed.assignedProfile || '') : ''),
                uid: matchedAcc?.uid || parsed.uid || sessionStorage.getItem('macro_fb_uid') || localStorage.getItem('macro_fb_uid') || '',
                actualRole: authoritativeRole,
                role: authoritativeRole
            };

            persistCurrentUserSession(currentUser, rememberPref && !!localStorage.getItem('macro_current_user_v11'));
            return true;
        }

        let currentActiveProfileName = null;

        function isAdminAccountSession(user = currentUser) {
            return !!(user && user.actualRole === 'admin');
        }

        function clearActiveProfileSelection({ clearStorage = true } = {}) {
            currentActiveProfileName = null;
            window.currentActiveProfileName = null;

            const pList = document.getElementById('profileList');
            if (pList) {
                pList.value = '';
                if (isAdminAccountSession()) pList.disabled = false;
            }
            const nameEl = document.getElementById('clientName');
            if (nameEl) nameEl.value = '';

            if (typeof selectedInjuries !== 'undefined') selectedInjuries = [];
            if (typeof currentWeightLogs !== 'undefined') currentWeightLogs = [];
            if (typeof bodyMeasurementLogs !== 'undefined') bodyMeasurementLogs = [];
            if (typeof beforeAfterPhotoData !== 'undefined') beforeAfterPhotoData = { before: null, after: null };
            if (typeof createEmptyWeeklyWorkoutPlan === 'function') {
                weeklyWorkoutPlan = createEmptyWeeklyWorkoutPlan();
            }
            if (typeof renderBeforeAfterPhotoPreviews === 'function') {
                try { renderBeforeAfterPhotoPreviews(); } catch (_e) {}
            }

            if (clearStorage) {
                ['macro_active_profile_v11', 'macro_last_active_profile_v11'].forEach(k => {
                    try { localStorage.removeItem(k); } catch (_e) {}
                    try { sessionStorage.removeItem(k); } catch (_e) {}
                });
            }
            if (typeof setUnsavedChangesFlag === 'function') {
                setUnsavedChangesFlag(false);
            }
            if (typeof updateActiveStudentContextBar === 'function') {
                updateActiveStudentContextBar();
            }
        }

        function toggleLoginPasswordVisibility() {
            const input = document.getElementById('loginPassword');
            const btn = document.getElementById('btnToggleLoginPasswordVisibility');
            if (!input) return;
            const isHidden = input.type === 'password';
            input.type = isHidden ? 'text' : 'password';
            if (btn) {
                btn.innerText = isHidden ? '🙈' : '👁️';
                btn.title = isHidden ? 'Ẩn mật khẩu' : 'Hiện mật khẩu';
            }
        }

        function updateActiveStudentContextBar() {
            const bar = document.getElementById('activeStudentContextBar');
            if (!bar) return;
            const isCoachView = !!(currentUser && (currentUser.role === 'admin' || currentUser.role === 'pt'));
            const activeTab = window.currentActiveMainTab || 'today';
            const showOnTabs = ['today', 'nutrition', 'workout', 'injury', 'cost'];
            if (!isCoachView || !showOnTabs.includes(activeTab)) {
                bar.classList.add('hidden');
                return;
            }

            const selectedName = (document.getElementById('profileList')?.value || currentActiveProfileName || '').trim();
            const inputName = (document.getElementById('clientName')?.value || '').trim();
            const activeName = selectedName || inputName;
            bar.classList.remove('hidden');

            if (!activeName) {
                bar.className = 'sticky top-2 z-30 rounded-2xl px-3.5 py-2.5 shadow-sm border border-amber-300 bg-amber-50/95 backdrop-blur-md transition flex flex-wrap items-center justify-between gap-2 text-xs no-print';
                bar.innerHTML = `
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="text-base">👋</span>
                        <div class="min-w-0">
                            <div class="font-extrabold text-amber-900">Chưa chọn học viên nào</div>
                            <div class="text-[11px] text-amber-900/80">Chọn 1 học viên để xem/sửa đúng hồ sơ hoặc tạo mới.</div>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 flex-shrink-0">
                        <button type="button" onclick="openQuickStudentPickerModal()" class="min-h-[36px] px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl transition shadow-xs">
                            🔍 Chọn học viên
                        </button>
                        <button type="button" onclick="startCreateNewStudentFromPicker()" class="min-h-[36px] px-3 py-1.5 bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold rounded-xl transition">
                            ➕ Tạo mới
                        </button>
                    </div>
                `;
                return;
            }

            const prof = (typeof getProfiles === 'function') ? getProfiles()[activeName] : null;
            const pkg = prof && prof.ptPackage ? prof.ptPackage : null;
            const totalS = pkg ? (parseInt(pkg.totalSessions) || 24) : null;
            const usedS = pkg ? (parseInt(pkg.usedSessions) || 0) : null;
            const remS = totalS !== null ? Math.max(0, totalS - usedS) : null;
            const safeLabel = escapeHtml(activeName);
            const isDirty = Boolean(typeof _hasUnsavedProfileChanges !== 'undefined' && _hasUnsavedProfileChanges);

            bar.className = `sticky top-2 z-30 rounded-2xl px-3.5 py-2 shadow-sm border ${isDirty ? 'border-orange-300 bg-orange-50/95' : 'border-slate-200 bg-white/95'} backdrop-blur-md transition flex flex-wrap items-center justify-between gap-2 text-xs no-print`;
            bar.innerHTML = `
                <div class="flex flex-wrap items-center gap-2 min-w-0">
                    <span class="inline-flex items-center gap-1 font-extrabold text-slate-900 truncate">
                        <span>👤</span>
                        <span class="text-slate-500 font-semibold hidden sm:inline">Đang xem:</span>
                        <span class="truncate max-w-[180px] sm:max-w-[260px]">${safeLabel}</span>
                    </span>
                    ${remS !== null ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${remS <= 3 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'}">🎟️ Còn ${remS}/${totalS} buổi</span>` : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">Hồ sơ mới chưa lưu</span>'}
                    ${isDirty ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-orange-600 text-white">• Chưa lưu</span>' : ''}
                </div>
                <div class="flex items-center gap-1.5 flex-shrink-0">
                    <button type="button" onclick="openQuickStudentPickerModal()" class="min-h-[34px] px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition">
                        🔍 Đổi HV
                    </button>
                    ${isDirty ? `<button type="button" onclick="saveProfile()" class="min-h-[34px] px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl shadow-xs transition">💾 Lưu ngay</button>` : ''}
                </div>
            `;
        }

        function openQuickStudentPickerModal() {
            const modal = document.getElementById('modalQuickStudentPicker');
            const input = document.getElementById('quickStudentSearchInput');
            if (!modal) return;
            modal.classList.remove('hidden');
            if (input) {
                input.value = '';
                setTimeout(() => { try { input.focus(); } catch (_e) {} }, 60);
            }
            renderQuickStudentPickerList();
        }

        function closeQuickStudentPickerModal() {
            document.getElementById('modalQuickStudentPicker')?.classList.add('hidden');
        }

        function renderQuickStudentPickerList() {
            const listEl = document.getElementById('quickStudentPickerList');
            if (!listEl) return;
            const query = (document.getElementById('quickStudentSearchInput')?.value || '').trim().toLowerCase();
            const profiles = (typeof getProfiles === 'function') ? getProfiles() : {};
            const activeName = (document.getElementById('profileList')?.value || currentActiveProfileName || '').trim();
            const names = Object.keys(profiles).filter((name) => {
                const p = profiles[name];
                if (typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(p, name)) return false;
                if (!query) return true;
                const haystack = `${name} ${p?.goal || ''} ${p?.coachReviewNote || ''}`.toLowerCase();
                return haystack.includes(query);
            }).sort((a, b) => a.localeCompare(b, 'vi'));

            if (names.length === 0) {
                listEl.innerHTML = `<div class="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">${query ? 'Không tìm thấy học viên nào khớp từ khóa.' : 'Chưa có hồ sơ học viên nào.'}</div>`;
                return;
            }

            listEl.innerHTML = names.map((name) => {
                const p = profiles[name] || {};
                const pkg = p.ptPackage || {};
                const total = Math.max(1, parseInt(pkg.totalSessions) || 24);
                const used = Math.max(0, parseInt(pkg.usedSessions) || 0);
                const rem = Math.max(0, total - used);
                const isSelected = name === activeName;
                const safeHtml = escapeHtml(name);
                const safeJs = escapeJsAttrArg(name);
                return `
                    <button type="button" onclick="selectStudentFromQuickPicker('${safeJs}')" class="w-full text-left p-2.5 rounded-xl border ${isSelected ? 'border-orange-500 bg-orange-50/70' : 'border-slate-200 bg-white hover:bg-slate-50'} transition flex items-center justify-between gap-2 min-h-[44px]">
                        <div class="min-w-0">
                            <div class="text-xs sm:text-sm font-extrabold text-slate-900 truncate flex items-center gap-1.5">
                                <span>${isSelected ? '✅' : '👤'}</span>
                                <span class="truncate">${safeHtml}</span>
                            </div>
                            <div class="text-[11px] text-slate-500 mt-0.5">${p.weight ? `${escapeHtml(p.weight)}kg` : '--kg'} • ${p.gender === 'female' ? 'Nữ' : 'Nam'}${p.age ? ` • ${escapeHtml(p.age)}t` : ''}</div>
                        </div>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap ${rem <= 3 ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'}">Còn ${rem}/${total}</span>
                    </button>
                `;
            }).join('');
        }

        function selectStudentFromQuickPicker(clientName) {
            closeQuickStudentPickerModal();
            const pList = document.getElementById('profileList');
            if (pList) {
                pList.value = clientName;
            }
            if (typeof loadSelectedProfile === 'function') {
                loadSelectedProfile();
            }
            updateActiveStudentContextBar();
        }

        function startCreateNewStudentFromPicker() {
            closeQuickStudentPickerModal();
            clearActiveProfileSelection({ clearStorage: false });
            const drawer = document.getElementById('studentDetailsDrawer');
            if (drawer) drawer.classList.remove('hidden');
            const nameInput = document.getElementById('clientName');
            if (nameInput) {
                setTimeout(() => { try { nameInput.focus(); } catch (_e) {} }, 60);
            }
            if (typeof showToastNotification === 'function') {
                showToastNotification('Nhập tên học viên mới rồi bấm Lưu để tạo hồ sơ!', '➕');
            }
        }

        async function runPostLoginBootstrap({ isAutoLogin = false } = {}) {
            if (!currentUser) return;

            const isAdminLogin = isAdminAccountSession(currentUser);

            updateFirebaseAuthModeUI();
            document.getElementById('loginGateOverlay')?.classList.add('hidden');
            document.getElementById('mainAppContainer')?.classList.remove('hidden');

            // Hiển thị ngay dữ liệu cục bộ để không bị màn hình trắng
            applyRolePermissionsUI();
            updateProfileDropdown();

            if (isAdminLogin) {
                // Admin đăng nhập mới hoặc F5: luôn đặt hồ sơ đang chọn về rỗng, không tự lấy clients[0] hay localStorage
                clearActiveProfileSelection({ clearStorage: true });
                if (!weeklyWorkoutPlan || Object.keys(weeklyWorkoutPlan).length === 0) {
                    initDefaultWorkoutPlan();
                }
                onInjuryChange();
                calculateAll();
                renderDaySelector();
                renderCurrentDayWorkout();
                if (typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
                if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();
                switchMainTab('analytics');
            } else {
                const restored = restoreActiveProfileAndWorkoutPlan();
                if (!restored && (!weeklyWorkoutPlan || Object.keys(weeklyWorkoutPlan).length === 0)) {
                    initDefaultWorkoutPlan();
                }
                onInjuryChange();
                calculateAll();
                renderDaySelector();
                renderCurrentDayWorkout();
                switchMainTab('today');
            }
            if (typeof refreshAllSubTabs === 'function') refreshAllSubTabs();

            // Áp dụng ngôn ngữ đã lưu ngay khi vào ứng dụng
            const savedLang = localStorage.getItem('macro_app_lang_v12') || 'vi';
            if (typeof applyAppLanguage === 'function') applyAppLanguage(savedLang, false);

            // BƯỚC 2: KIỂM TRA & CẬP NHẬT PHIÊN BẢN ỨNG DỤNG SAU KHI ĐĂNG NHẬP
            if (typeof window.checkAppVersionUpdateAfterLogin === 'function') {
                if (!isAutoLogin) showToastNotification('🔄 Bước 2/3: Đang kiểm tra phiên bản ứng dụng...', '🚀');
                try {
                    await window.checkAppVersionUpdateAfterLogin();
                } catch (eVer) {}
            }

            // BƯỚC 3: TẢI DỮ LIỆU BAN ĐẦU TỪ CLOUD TRƯỚC, CHỈ ĐẨY HÀNG ĐỢI OFFLINE SAU KHI INITIAL FETCH THÀNH CÔNG
            if (cloudEndpointUrl) {
                if (!isAutoLogin) showToastNotification('☁️ Bước 3/3: Đang cập nhật dữ liệu mới nhất...', '☁️');
                try {
                    if (currentUser && (currentUser.role === 'member' || currentUser.actualRole === 'member')) {
                        await pullAllDataFromCloud(false);
                    } else {
                        await checkCloudVsLocalDiscrepancy(true, false);
                    }
                    if (typeof hasCompletedInitialCloudFetch !== 'undefined' && hasCompletedInitialCloudFetch && typeof flushOfflinePendingQueue === 'function') {
                        await flushOfflinePendingQueue();
                    }
                } catch (eCloud) {}
            }

            updateProfileDropdown();
            if (isAdminLogin) {
                if (currentActiveProfileName) {
                    restoreActiveProfileAndWorkoutPlan();
                } else {
                    const pList = document.getElementById('profileList');
                    if (pList) pList.value = '';
                }
            } else {
                restoreActiveProfileAndWorkoutPlan();
            }
            applyRolePermissionsUI();
            calculateAll();
            renderDaySelector();
            renderCurrentDayWorkout();
            if (typeof refreshAllSubTabs === 'function') refreshAllSubTabs();
            const isCoachOrAdminLogin = !!(currentUser && (currentUser.actualRole === 'admin' || currentUser.actualRole === 'pt'));
            if (isCoachOrAdminLogin) {
                if (typeof renderPtCommandCenterUI === 'function' && typeof renderPtAnalyticsBiDashboard === 'function') {
                    renderPtCommandCenterUI();
                    renderPtAnalyticsBiDashboard();
                } else if (typeof ensurePtAdminBundleLoaded === 'function') {
                    ensurePtAdminBundleLoaded().then((ok) => {
                        if (!ok) return;
                        if (typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
                        if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();
                    });
                }
            }
            if (typeof applyAppLanguage === 'function') applyAppLanguage(savedLang, false);

            // Cắt lọc dữ liệu cục bộ theo đúng phạm vi vai trò sau khi đăng nhập & tải Cloud (không giữ mật khẩu/hồ sơ của người khác trên máy Học viên/PT)
            if (typeof pruneClientStorageByCurrentUserRole === 'function') {
                pruneClientStorageByCurrentUserRole();
            }

            // Kiểm tra và thực thi khóa tài khoản thực sự nếu Học viên đã bị PT tạm dừng hoặc hết 0 buổi
            let isMemberLockedNow = false;
            if (typeof enforceMemberAccountLockOverlay === 'function') {
                isMemberLockedNow = !!enforceMemberAccountLockOverlay();
            }

            // Tự động bật Bộ câu hỏi Khảo sát đầu vào nếu là tài khoản Học viên chưa hoàn tất khảo sát (và không bị tạm dừng)
            if (!isMemberLockedNow && currentUser && (currentUser.role === 'member' || currentUser.actualRole === 'member')) {
                const profiles = getProfiles();
                const pName = currentUser.assignedProfile || document.getElementById('clientName')?.value?.trim();
                const userProf = pName ? profiles[pName] : null;
                const isDone = !!(currentUser.intakeCompleted || (userProf && userProf.intakeCompleted));
                if (!isDone) {
                    setTimeout(() => {
                        openStudentIntakeModal();
                    }, 450);
                }
            }
        }

        
        // =========================================================================
        // ONBOARDING INTAKE SURVEY: BỘ CÂU HỎI ĐẦU VÀO TỰ ĐỘNG CHO HỌC VIÊN
        // =========================================================================
        function openStudentIntakeModal() {
            const modal = document.getElementById('studentIntakeModal');
            if (!modal) return;

            const currentName = (currentUser && currentUser.displayName) || (currentUser && currentUser.username) || document.getElementById('clientName')?.value || '';
            const nameInput = document.getElementById('intakeClientName');
            if (nameInput) {
                nameInput.value = isRootAdminUsername(currentName) ? '' : currentName;
            }

            if (document.getElementById('gender')) document.getElementById('intakeGender').value = document.getElementById('gender').value || 'male';
            if (document.getElementById('age')) document.getElementById('intakeAge').value = document.getElementById('age').value || 25;
            if (document.getElementById('height')) document.getElementById('intakeHeight').value = document.getElementById('height').value || 172;
            if (document.getElementById('weight')) document.getElementById('intakeWeight').value = document.getElementById('weight').value || 72;
            if (document.getElementById('targetWeight')) document.getElementById('intakeTargetWeight').value = document.getElementById('targetWeight').value || 68;

            const container = document.getElementById('intakeInjuryCheckboxList');
            if (container && Array.isArray(INJURY_CONDITIONS)) {
                container.innerHTML = INJURY_CONDITIONS.map(cond => {
                    const isChecked = selectedInjuries.includes(cond.id);
                    return `
                        <label class="flex items-start gap-2 p-2.5 rounded-xl border bg-white border-zinc-200 cursor-pointer hover:border-zinc-300 transition text-[11px]">
                            <input type="checkbox" name="intakeInjuryCheck" value="${cond.id}" ${isChecked ? 'checked' : ''} class="mt-0.5 accent-zinc-900">
                            <div>
                                <div class="font-bold text-slate-800 ">${cond.name}</div>
                                <div class="text-[10px] text-zinc-900 mt-0.5">${cond.rpeCap}</div>
                            </div>
                        </label>
                    `;
                }).join('');
            }

            if (currentUser) {
                const badge = document.getElementById('intakeUserBadge');
                if (badge) badge.innerText = `👤 ${currentUser.displayName || currentUser.username}`;
            }

            modal.classList.remove('hidden');
        }

        function closeStudentIntakeModal() {
            const modal = document.getElementById('studentIntakeModal');
            if (modal) modal.classList.add('hidden');
        }

        function submitStudentIntake(e) {
            if (e) e.preventDefault();

            const name = document.getElementById('intakeClientName')?.value.trim() || 'Học viên';
            const gender = document.getElementById('intakeGender')?.value || 'male';
            const age = parseInt(document.getElementById('intakeAge')?.value) || 25;
            const height = parseFloat(document.getElementById('intakeHeight')?.value) || 172;
            const weight = parseFloat(document.getElementById('intakeWeight')?.value) || 72;
            const targetWeight = parseFloat(document.getElementById('intakeTargetWeight')?.value) || 68;

            const goalRadio = document.querySelector('input[name="intakeGoalRadio"]:checked')?.value || 'cut';
            const activityLevel = document.getElementById('intakeWorkoutDays')?.value || '1.55';
            const timeSlot = document.getElementById('intakeTimeSlot')?.value || 'afternoon';
            const mealsCount = document.getElementById('intakeMealsCount')?.value || '3';
            const socialMeal = document.getElementById('intakeSocialMeal')?.value || 'none';
            const notes = document.getElementById('intakeNotes')?.value.trim() || '';

            const checkedInjuries = [];
            document.querySelectorAll('input[name="intakeInjuryCheck"]:checked').forEach(chk => {
                checkedInjuries.push(chk.value);
            });

            // Gán dữ liệu sang form chính (đúng ID thực tế của Tab 1)
            if (document.getElementById('clientName')) document.getElementById('clientName').value = name;
            if (document.getElementById('gender')) document.getElementById('gender').value = gender;
            if (document.getElementById('age')) document.getElementById('age').value = age;
            if (document.getElementById('height')) document.getElementById('height').value = height;
            if (document.getElementById('weight')) document.getElementById('weight').value = weight;
            if (document.getElementById('targetWeight')) document.getElementById('targetWeight').value = targetWeight;
            if (document.getElementById('activity')) document.getElementById('activity').value = activityLevel;
            if (document.getElementById('mealTimingMode')) document.getElementById('mealTimingMode').value = timeSlot;
            if (document.getElementById('mealsCount')) document.getElementById('mealsCount').value = mealsCount;
            if (document.getElementById('socialMealSelect1')) document.getElementById('socialMealSelect1').value = socialMeal;

            let goalVal = '-300';
            if (goalRadio === 'cut') goalVal = (weight - targetWeight >= 5) ? '-500' : '-300';
            else if (goalRadio === 'bulk') goalVal = '300';
            else if (goalRadio === 'recomp') goalVal = '0';
            else if (goalRadio === 'strength') goalVal = '300';

            const goalSelect = document.getElementById('goal');
            if (goalSelect) goalSelect.value = goalVal;

            selectedInjuries = checkedInjuries;
            if (document.getElementById('clinicalNotes')) {
                document.getElementById('clinicalNotes').value = notes ? `[Khảo sát đầu vào]: ${notes}` : '';
            }

            renderInjuryCheckboxes();
            onInjuryChange();
            calculateAll();
            saveWorkingDraftToLocal();
            if (typeof renderMemberTodayActionCard === 'function') renderMemberTodayActionCard();

            if (currentUser) {
                currentUser.intakeCompleted = true;
                currentUser.assignedProfile = name;
                currentUser.displayName = name;

                const accIdx = userAccounts.findIndex(a => a.username.toLowerCase() === currentUser.username.toLowerCase());
                if (accIdx !== -1) {
                    userAccounts[accIdx].intakeCompleted = true;
                    userAccounts[accIdx].assignedProfile = name;
                    userAccounts[accIdx].displayName = name;
                    saveUserAccountsSafe();
                }
            }

            const profiles = getProfiles();
            const state = collectCurrentScreenState();
            state.intakeCompleted = true;
            state.intakeData = { goalRadio, age, height, weight, targetWeight, checkedInjuries, completedAt: new Date().toLocaleDateString('vi-VN') };
            profiles[name] = stampChangedProfileSections(profiles[name], state, ['nutrition', 'weightLogs']);
            saveProfilesSafe(profiles);
            saveWorkingDraftToLocal();
            updateProfileDropdown();

            if (cloudEndpointUrl) syncWithCloudNow();

            closeStudentIntakeModal();
            showToastNotification(`🎉 Chúc mừng ${name}! Đã hoàn tất khảo sát & thiết lập lộ trình chuẩn!`, '🏆');
        }

        async function handleLoginSubmit(e) {
            if (e && typeof e.preventDefault === 'function') e.preventDefault();
            const btn = document.getElementById('btnLoginSubmit');
            if (btn) btn.innerText = '⏳ Đang xác thực & đồng bộ...';

            const u = document.getElementById('loginUsername').value.trim();
            const p = document.getElementById('loginPassword').value.trim();
            const errBox = document.getElementById('loginErrorMsg');

            // Đọc cả URL Cloud và Firebase API Key ngay trên màn hình đăng nhập nếu người dùng vừa nhập
            const loginCloudVal = (document.getElementById('loginCloudUrlInput')?.value || '').trim();
            if (loginCloudVal && typeof isValidCloudEndpointUrl === 'function' && isValidCloudEndpointUrl(loginCloudVal)) {
                cloudEndpointUrl = loginCloudVal;
                localStorage.setItem('macro_cloud_url_v11', cloudEndpointUrl);
                const cloudEl = document.getElementById('cloudEndpointInput');
                if (cloudEl) cloudEl.value = cloudEndpointUrl;
            }

            const loginApiKeyVal = (document.getElementById('loginFirebaseApiKeyInput')?.value || '').trim();
            const activeApiKey = (loginApiKeyVal || firebaseWebApiKey || document.getElementById('firebaseApiKeyInput')?.value || localStorage.getItem('macro_fb_api_key_v11') || '').trim();
            firebaseWebApiKey = activeApiKey;
            if (loginApiKeyVal) {
                localStorage.setItem('macro_fb_api_key_v11', firebaseWebApiKey);
                const settingsApiKeyEl = document.getElementById('firebaseApiKeyInput');
                if (settingsApiKeyEl) settingsApiKeyEl.value = firebaseWebApiKey;
            }

            const uLower = u.toLowerCase();
            const findAccountByLoginInput = (list) => (Array.isArray(list) ? list : []).find(acc => {
                if (!acc || !acc.username) return false;
                if (String(acc.username).trim().toLowerCase() === uLower) return true;
                if (acc.email && String(acc.email).trim().toLowerCase() === uLower) return true;
                if (acc.firebaseEmail && String(acc.firebaseEmail).trim().toLowerCase() === uLower) return true;
                return false;
            });

            const preMatchedAccount = findAccountByLoginInput(userAccounts);
            const fbAuthIdentifier = (preMatchedAccount && typeof resolveAccountFirebaseEmail === 'function')
                ? resolveAccountFirebaseEmail(preMatchedAccount)
                : u;

            let fbAuthResult = null;
            if (activeApiKey) {
                try {
                    fbAuthResult = await firebaseAuthRestCall('signInWithPassword', fbAuthIdentifier, p);
                } catch (authErr) {
                    // Nếu tài khoản đã có trong danh sách local (VD: Admin gốc cuong8000 lần đầu bật API Key) và lỗi EMAIL_NOT_FOUND, tự động đăng ký lên Firebase Auth
                    const localPreMatch = (preMatchedAccount && preMatchedAccount.password === p) ? preMatchedAccount : null;
                    if (localPreMatch && (authErr.code === 'EMAIL_NOT_FOUND' || String(authErr.message).includes('EMAIL_NOT_FOUND'))) {
                        try {
                            fbAuthResult = await firebaseAuthRestCall('signUp', fbAuthIdentifier, p);
                        } catch (signUpErr) {
                            console.warn('Firebase Auth auto-provision error:', signUpErr);
                        }
                    } else if (authErr.code === 'INVALID_PASSWORD' || authErr.code === 'INVALID_LOGIN_CREDENTIALS') {
                        if (btn) btn.innerText = '🔐 Đăng Nhập Vào Ứng Dụng';
                        if (errBox) {
                            errBox.innerText = '❌ Sai tên tài khoản hoặc mật khẩu!';
                            errBox.classList.remove('hidden');
                        }
                        return;
                    }
                }
            }

            if (btn) btn.innerText = '🔐 Đăng Nhập Vào Ứng Dụng';

            // BƯỚC 1: XÁC THỰC ĐĂNG NHẬP TRƯỚC TIÊN
            // Khi có Firebase Web API Key -> TUYỆT ĐỐI KHÔNG tải toàn bộ node Cloud trước khi xác thực thành công
            let existingByUser = findAccountByLoginInput(userAccounts);
            const needsPreLoginCloudPull = !activeApiKey
                && cloudEndpointUrl
                && typeof pullAllDataFromCloud === 'function'
                && (
                    !existingByUser
                    || (!existingByUser.password && existingByUser.passwordCleared !== true)
                    || (existingByUser.password && existingByUser.password !== p && typeof hasCompletedInitialCloudFetch !== 'undefined' && !hasCompletedInitialCloudFetch)
                );
            if (needsPreLoginCloudPull) {
                try {
                    await pullAllDataFromCloud(false, { fromLoginScreen: true });
                    existingByUser = findAccountByLoginInput(userAccounts);
                } catch (_ePull) {}
            }

            if (existingByUser && !existingByUser.password && !(fbAuthResult && fbAuthResult.idToken)) {
                if (errBox) {
                    errBox.innerText = '🔒 Tài khoản này đã bị xóa/khóa mật khẩu — vui lòng liên hệ Quản trị viên để cấp lại!';
                    errBox.classList.remove('hidden');
                }
                return;
            }
            const strictAuthNow = (typeof isStrictFirebaseAuthActive === 'function' && isStrictFirebaseAuthActive());
            let found = (existingByUser && ((fbAuthResult && fbAuthResult.idToken) || (!strictAuthNow && existingByUser.password && existingByUser.password === p)))
                ? existingByUser
                : null;
            if (!found && fbAuthResult && fbAuthResult.idToken) {
                const inferredRole = isRootAdminUsername(uLower) ? 'admin' : 'member';
                const inferredEmail = (typeof isValidEmailAddress === 'function' && isValidEmailAddress(uLower) && !uLower.endsWith('@macropro.app')) ? uLower : '';
                found = {
                    username: inferredEmail ? uLower.split('@')[0] : u,
                    email: inferredEmail,
                    firebaseEmail: fbAuthResult.email || inferredEmail || '',
                    passwordUpdatedAt: Date.now(),
                    passwordCleared: false,
                    authManagedByFirebase: true,
                    displayName: u,
                    role: inferredRole,
                    assignedProfile: inferredRole === 'member' ? u : '',
                    uid: fbAuthResult.localId
                };
                if (!strictAuthNow) {
                    found.password = p;
                }
                userAccounts.push(found);
                saveUserAccountsSafe();
            }

            if (!found) {
                if (errBox) {
                    errBox.innerText = '❌ Sai tên tài khoản hoặc mật khẩu!';
                    errBox.classList.remove('hidden');
                }
                return;
            }

            if (fbAuthResult && fbAuthResult.localId) {
                found.uid = fbAuthResult.localId;
                if (fbAuthResult.email) found.firebaseEmail = fbAuthResult.email;
                if (strictAuthNow) {
                    delete found.password;
                    found.authManagedByFirebase = true;
                } else if (p && !found.password) {
                    found.password = p;
                    found.passwordCleared = false;
                }
                saveUserAccountsSafe();
            }

            if (errBox) errBox.classList.add('hidden');
            currentUser = {
                ...found,
                uid: found.uid || fbAuthResult?.localId || '',
                actualRole: found.role,
                role: found.role
            };

            const rememberMeEl = document.getElementById('loginRememberMe');
            const rememberMe = rememberMeEl ? !!rememberMeEl.checked : true;
            persistCurrentUserSession(currentUser, rememberMe);

            if (currentUser.role === 'admin' && currentUser.uid && cloudEndpointUrl && fbAuthResult?.idToken) {
                try {
                    const adminRuleUrl = appendFirebaseAuthParam(`${getFirebaseBaseRootUrl(cloudEndpointUrl)}/admins/${encodeURIComponent(currentUser.uid)}.json`);
                    fetch(adminRuleUrl, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ username: currentUser.username, role: 'admin', updatedAt: new Date().toISOString() })
                    }).catch(() => {});
                } catch (eAdmin) {}
            }

            await runPostLoginBootstrap({ isAutoLogin: false });
        }

        function logoutUser() {
            const shouldWipeSharedDeviceCache = typeof isStrictFirebaseAuthActive === 'function' && isStrictFirebaseAuthActive();
            currentUser = null;
            if (typeof resetInitialCloudFetchState === 'function') resetInitialCloudFetchState();
            if (typeof closeCloudReconciliationModal === 'function') closeCloudReconciliationModal();
            clearActiveProfileSelection({ clearStorage: true });
            const keysToClear = ['macro_current_user_v11', 'macro_fb_id_token', 'macro_fb_uid', 'macro_fb_refresh_token', 'macro_fb_token_expires_at', 'macro_active_profile_v11', 'macro_last_active_profile_v11'];
            if (shouldWipeSharedDeviceCache) {
                keysToClear.push('macro_profiles_v11', 'macro_accounts_v11');
                userAccounts = [];
                if (typeof _inMemoryProfilesCache !== 'undefined') _inMemoryProfilesCache = null;
                if (typeof beforeAfterPhotoData !== 'undefined') {
                    beforeAfterPhotoData = { before: null, after: null, beforeSizeKB: 0, afterSizeKB: 0, updatedAt: null };
                }
            }
            keysToClear.forEach(k => {
                try { sessionStorage.removeItem(k); } catch (e) {}
                try { localStorage.removeItem(k); } catch (e) {}
            });
            updateFirebaseAuthModeUI();
            updateLoginGateSetupModeUI();
            const errBox = document.getElementById('loginErrorMsg');
            if (errBox) errBox.classList.add('hidden');
            const pwEl = document.getElementById('loginPassword');
            if (pwEl) pwEl.value = '';
            document.getElementById('mainAppContainer')?.classList.add('hidden');
            document.getElementById('loginGateOverlay')?.classList.remove('hidden');
            document.getElementById('loginUsername')?.focus();
        }

        function quickToggleRoleDemo() {
            if (!currentUser || (currentUser.actualRole !== 'admin' && currentUser.actualRole !== 'pt')) return;
            currentUser.role = (currentUser.role === 'member') ? currentUser.actualRole : 'member';
            window._memberNutritionExpanded = false;
            applyRolePermissionsUI();
            applyMemberLeanUI(currentUser.role === 'member');
            switchMainTab('today');
        }

        function applyRolePermissionsUI() {
            if (!currentUser) return;
            const isTrueSuperAdmin = (currentUser.actualRole === 'admin');
            const isTrueCoachOrAdmin = (currentUser.actualRole === 'admin' || currentUser.actualRole === 'pt');
            const isEffectiveCoachView = (currentUser.role === 'admin' || currentUser.role === 'pt');
            const isEffectiveSuperAdminView = (isTrueSuperAdmin && currentUser.role === 'admin');
            const isEffectivePtView = (currentUser.actualRole === 'pt' && currentUser.role === 'pt');

            const badge = document.getElementById('currentUserRoleBadge');
            const switchBtn = document.getElementById('btnQuickRoleSwitch');
            const copyZaloBtn = document.getElementById('btnCopyZalo');
            const expBackupBtn = document.getElementById('btnExportBackup');
            const impBackupBtn = document.getElementById('btnImportBackup');
            const tabSettingsBtn = document.getElementById('btnTab_settings');
            const tabAnalyticsBtn = document.getElementById('btnTab_analytics');
            const sheetSettingsBtn = document.getElementById('mobileSheetBtn_settings');
            const sheetAnalyticsBtn = document.getElementById('mobileSheetBtn_analytics');
            const mainTabsBar = document.getElementById('mainTabsBar');
            const dataManagerBtn = document.getElementById('btnOpenDataManager');

            if (!isTrueCoachOrAdmin) {
                switchBtn?.classList.add('hidden');
                copyZaloBtn?.classList.add('hidden');
                expBackupBtn?.classList.add('hidden');
                impBackupBtn?.classList.add('hidden');
                tabSettingsBtn?.classList.add('hidden');
                tabAnalyticsBtn?.classList.add('hidden');
                sheetSettingsBtn?.classList.add('hidden');
                sheetAnalyticsBtn?.classList.add('hidden');
                dataManagerBtn?.classList.add('hidden');
                closeDataManagerModal();
                mainTabsBar?.classList.remove('lg:grid-cols-5');
                mainTabsBar?.classList.add('lg:grid-cols-4');
            } else {
                switchBtn?.classList.remove('hidden');
                if (isEffectiveCoachView) {
                    copyZaloBtn?.classList.remove('hidden');
                    expBackupBtn?.classList.toggle('hidden', !isEffectiveSuperAdminView);
                    impBackupBtn?.classList.toggle('hidden', !isEffectiveSuperAdminView);
                    tabSettingsBtn?.classList.add('hidden');
                    tabAnalyticsBtn?.classList.remove('hidden');
                    sheetSettingsBtn?.classList.remove('hidden');
                    sheetAnalyticsBtn?.classList.remove('hidden');
                    dataManagerBtn?.classList.remove('hidden');
                    mainTabsBar?.classList.add('lg:grid-cols-5');
                    mainTabsBar?.classList.remove('lg:grid-cols-4');
                } else {
                    copyZaloBtn?.classList.add('hidden');
                    expBackupBtn?.classList.add('hidden');
                    impBackupBtn?.classList.add('hidden');
                    tabSettingsBtn?.classList.add('hidden');
                    tabAnalyticsBtn?.classList.add('hidden');
                    sheetSettingsBtn?.classList.add('hidden');
                    sheetAnalyticsBtn?.classList.add('hidden');
                    dataManagerBtn?.classList.add('hidden');
                    closeDataManagerModal();
                    mainTabsBar?.classList.remove('lg:grid-cols-5');
                    mainTabsBar?.classList.add('lg:grid-cols-4');
                }
            }

            // Phương án A: Ẩn toàn bộ khối hệ thống (Thương hiệu, Cloud, Audit, RBAC, Backup, Xóa sạch) khỏi PT; chỉ mở rộng #cardAccountsManager gọn cho PT
            document.getElementById('cardBrandWhiteLabel')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('cardCloudSync')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('cardAuditLogs')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('cardPermissionsMatrix')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('cardAdminEmergencyBackup')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('btnMenuCloudCompare')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('btnDataManagerDeleteAll')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('btnDataManagerFactoryReset')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('todayPtQuickActionsBar')?.classList.toggle('hidden', !isEffectiveCoachView);
            const ptShortcutBtn = document.getElementById('btnTodayPtSettingsShortcut');
            if (ptShortcutBtn) {
                ptShortcutBtn.innerText = isEffectiveSuperAdminView ? '🎨 Thương hiệu' : '👤 Tài khoản HV';
            }
            if (isEffectiveSuperAdminView && typeof renderBrandWhiteLabelSettingsUI === 'function') {
                renderBrandWhiteLabelSettingsUI();
            }

            const accCard = document.getElementById('cardAccountsManager');
            if (accCard) {
                accCard.classList.toggle('lg:col-span-12', isEffectivePtView);
                accCard.classList.toggle('lg:col-span-6', !isEffectivePtView);
            }

            if (isEffectiveSuperAdminView) {
                badge.className = 'bg-zinc-100 text-black border border-zinc-300 text-xs font-bold px-2.5 py-1 rounded-md';
                badge.innerText = `👑 Admin: ${currentUser.username}`;
                if (switchBtn) switchBtn.innerText = '🔄 Xem góc nhìn: Thành viên';
            } else if (isEffectivePtView) {
                badge.className = 'bg-orange-50 text-orange-800 border border-orange-200 text-xs font-extrabold px-2.5 py-1 rounded-md';
                badge.innerText = `🏋️ PT: ${currentUser.displayName || currentUser.username}`;
                if (switchBtn) switchBtn.innerText = '🔄 Xem góc nhìn: Thành viên';
            } else {
                badge.className = 'bg-slate-200 text-slate-700 border border-slate-300 text-xs font-bold px-2.5 py-1 rounded-md';
                badge.innerText = `👤 Học viên: ${currentUser.displayName || currentUser.username}`;
                if (switchBtn) switchBtn.innerText = isTrueSuperAdmin ? '🔄 Quay lại quyền Admin' : '🔄 Quay lại quyền PT';
            }

            toggleLockElement('cardBodyMetrics', !isEffectiveCoachView && !memberPermissions.editBodyMetrics);
            toggleLockElement('cardMacroSliders', !isEffectiveCoachView && !memberPermissions.editBodyMetrics);
            document.getElementById('lockBadgeMetrics')?.classList.toggle('hidden', isEffectiveCoachView || memberPermissions.editBodyMetrics);

            toggleLockElement('cardFoodBuilder', !isEffectiveCoachView && !memberPermissions.editFoodSelection);
            toggleLockElement('cardInjuryScreening', !isEffectiveCoachView && !memberPermissions.editInjuries);
            document.getElementById('btnApplySafeRpeTab2')?.classList.toggle('hidden', !isEffectiveCoachView && !memberPermissions.editWorkoutPlan);
            document.getElementById('btnAutoAdjustRpeBanner')?.classList.toggle('hidden', !isEffectiveCoachView && !memberPermissions.editWorkoutPlan);
            toggleLockElement('card1RMCalculator', !isEffectiveCoachView && !memberPermissions.editWorkoutPlan);
            toggleLockElement('workoutTemplateButtons', !isEffectiveCoachView && !memberPermissions.editWorkoutPlan);
            toggleLockElement('customAddExerciseRow', !isEffectiveCoachView && !memberPermissions.editWorkoutPlan);
            toggleLockElement('cardExerciseLibrary', !isEffectiveCoachView && !memberPermissions.editWorkoutPlan);
            toggleLockElement('weightLogInputRow', !isEffectiveCoachView && !memberPermissions.logDailyWeight);
            document.getElementById('btnClearWeightLogs')?.classList.toggle('hidden', !isEffectiveCoachView);
            toggleLockElement('cardPriceEditor', !isEffectiveCoachView && !memberPermissions.editFoodPrices);

            const canSwitchProfile = isEffectiveCoachView || memberPermissions.switchClientProfiles;
            document.getElementById('profileSelectorGroup')?.classList.toggle('hidden', !canSwitchProfile);
            document.getElementById('btnSaveProfile')?.classList.toggle('hidden', !isEffectiveCoachView);
            const cNameEl = document.getElementById('clientName');
            if (cNameEl) cNameEl.readOnly = !isEffectiveCoachView;

            applyMemberSimpleModeUI();
            renderPermissionsSettingsUI();
            renderAccountsTableUI();
            if (typeof updateFirebaseAuthModeUI === 'function') updateFirebaseAuthModeUI();
            if (typeof updateProfileDropdown === 'function') updateProfileDropdown();
            if (typeof updateSavedProfilesBadges === 'function') updateSavedProfilesBadges();
        }

        // =========================================================================
        // CHẾ ĐỘ "GIAO DIỆN HỌC VIÊN TINH GỌN" (SIMPLE MODE) & CHÚ GIẢI THUẬT NGỮ (ⓘ TOOLTIP)
        // =========================================================================
        let isMemberSimpleMode = true; // Mặc định bật chế độ Tinh gọn khi currentUser.role === 'member'
        let memberGreetingTimeSlotMode = 'auto'; // 'auto' | 'morning' | 'evening'
        window.latestStructuredMeals = [];


        function getRpeSpecificExplanation(customNote) {
            const base = FITNESS_TERMS_GLOSSARY.RPE;
            const str = String(customNote || '').toUpperCase();
            if (str.includes('DELOAD') || str.includes('RPE 6')) {
                return {
                    badge: 'Deload RPE 6',
                    title: 'Mức tạ giảm tải phục hồi khớp & thần kinh',
                    plain: 'RPE 6 = Mức tạ nhẹ nhàng mà khi tập xong hiệp, bạn cảm thấy vẫn còn dư sức đẩy thêm được 4 cái nữa.',
                    example: base.example
                };
            }
            if (str.includes('6.5') || str.includes('RPE 7') || str.includes('7.5')) {
                return {
                    badge: 'RPE 6.5 - 7.5',
                    title: 'Mức tạ kiểm soát an toàn cho khớp',
                    plain: 'RPE 7 = Mức tạ vừa sức mà khi tập xong hiệp, bạn cảm thấy còn cố thêm được khoảng 3 cái nữa (tránh ép khớp quá sức).',
                    example: base.example
                };
            }
            if (str.includes('8.5')) {
                return {
                    badge: 'RPE 8.5',
                    title: 'Cường độ kích thích cơ cao',
                    plain: 'RPE 8.5 = Mức tạ mà khi tập xong hiệp, bạn cảm thấy chỉ cố thêm được 1 đến tối đa 2 cái nữa là hết sức.',
                    example: base.example
                };
            }
            if (str.includes('RPE 9')) {
                return {
                    badge: 'RPE 9',
                    title: 'Cường độ rất nặng (Sát ngưỡng thất bại)',
                    plain: 'RPE 9 = Mức tạ nặng mà khi tập xong hiệp, bạn chỉ còn cố thêm được đúng 1 cái duy nhất nữa là hết sức.',
                    example: base.example
                };
            }
            return base;
        }

        function buildRpeExplainChipHtml(noteText, deloadActive) {
            const raw = String(noteText || '');
            const label = deloadActive ? 'Deload RPE 6' : ((raw.match(/RPE\s*[0-9.]+(?:\s*-\s*[0-9.]+)?/i) || ['RPE 8'])[0]);
            const safeNote = escapeJsAttrArg(deloadActive ? 'Deload RPE 6' : (raw || 'RPE 8'));
            const safeLabel = escapeHtml(label);
            return `<button type="button" onclick="openTermTooltip(event, 'RPE', '${safeNote}')" class="rpe-explain-chip mt-1 no-print" title="Chạm để xem giải thích ${safeLabel} bằng ngôn ngữ dễ hiểu">
                <span>ⓘ ${safeLabel} là gì?</span>
            </button>`;
        }

        function openTermTooltip(event, termKey, customContextNote = '') {
            if (event) {
                event.stopPropagation();
            }
            const pop = document.getElementById('termGlossaryPopover');
            if (!pop) return;

            let info = FITNESS_TERMS_GLOSSARY[termKey] || FITNESS_TERMS_GLOSSARY.RPE;
            if (termKey === 'RPE') {
                info = getRpeSpecificExplanation(customContextNote || 'RPE 8');
            }

            document.getElementById('popoverTermBadge').innerText = info.badge;
            document.getElementById('popoverTermTitle').innerText = info.title;
            document.getElementById('popoverTermPlainDesc').innerText = info.plain;
            document.getElementById('popoverTermExampleBox').innerText = info.example;

            pop.classList.remove('hidden');

            // Định vị thông minh cạnh phần tử vừa bấm (hoặc căn giữa trên màn hình điện thoại nhỏ)
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const popRect = pop.getBoundingClientRect();
            const targetEl = event && event.currentTarget ? event.currentTarget : null;

            if (targetEl && vw >= 640) {
                const rect = targetEl.getBoundingClientRect();
                let top = rect.bottom + 8;
                let left = rect.left - 20;
                if (left + popRect.width > vw - 16) left = vw - popRect.width - 16;
                if (left < 12) left = 12;
                if (top + popRect.height > vh - 16) top = Math.max(12, rect.top - popRect.height - 8);
                pop.style.top = `${top}px`;
                pop.style.left = `${left}px`;
                pop.style.transform = 'none';
            } else {
                pop.style.left = '50%';
                pop.style.top = '50%';
                pop.style.transform = 'translate(-50%, -50%)';
            }
        }

        function closeTermTooltip() {
            const pop = document.getElementById('termGlossaryPopover');
            if (pop) pop.classList.add('hidden');
        }

        document.addEventListener('click', function(e) {
            const pop = document.getElementById('termGlossaryPopover');
            if (!pop || pop.classList.contains('hidden')) return;
            if (!pop.contains(e.target) && !e.target.closest('.term-info-badge') && !e.target.closest('.rpe-explain-chip')) {
                closeTermTooltip();
            }
        });

        function openGlossaryOverviewModal(event) {
            if (event) event.stopPropagation();
            closeTermTooltip();
            const modal = document.getElementById('glossaryOverviewModal');
            const container = document.getElementById('glossaryModalCardsContainer');
            if (!modal || !container) return;

            container.innerHTML = Object.entries(FITNESS_TERMS_GLOSSARY).map(([key, item]) => `
                <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 shadow-sm">
                    <div class="flex items-center gap-2">
                        <span class="bg-zinc-900 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wider">${item.badge}</span>
                        <strong class="text-slate-900 font-extrabold text-xs sm:text-sm">${item.title}</strong>
                    </div>
                    <p class="text-slate-700 font-medium leading-relaxed">${item.plain}</p>
                    <div class="text-[11px] text-black bg-zinc-50 border border-zinc-200 rounded-xl p-2.5 font-medium leading-snug">
                        💡 <strong>Ví dụ thực tế:</strong> ${item.example}
                    </div>
                </div>
            `).join('');

            modal.classList.remove('hidden');
        }

        function closeGlossaryOverviewModal() {
            const modal = document.getElementById('glossaryOverviewModal');
            if (modal) modal.classList.add('hidden');
        }

        function getEffectiveMemberTimeSlot() {
            if (memberGreetingTimeSlotMode === 'morning') return 'morning';
            if (memberGreetingTimeSlotMode === 'evening') return 'evening';
            const hour = new Date().getHours();
            // Trước 14:00 là Buổi Sáng / Trưa; Từ 14:00 trở đi là Buổi Chiều / Tối (Giờ tập)
            return hour < 14 ? 'morning' : 'evening';
        }

        function setMemberGreetingTimeSlot(mode) {
            memberGreetingTimeSlotMode = mode;
            ['auto', 'morning', 'evening'].forEach(m => {
                const btn = document.getElementById('btnSlot_' + m);
                if (btn) {
                    btn.className = (m === mode)
                        ? 'px-2 py-1 rounded-lg font-bold text-[10px] bg-zinc-900 text-white transition'
                        : 'px-2 py-1 rounded-lg font-bold text-[10px] text-slate-600 hover:bg-slate-100 transition';
                }
            });
            renderMemberTodayActionCard();
        }

        function toggleMemberSimpleTechView() {
            isMemberSimpleMode = !isMemberSimpleMode;
            applyMemberSimpleModeUI();
            if (isMemberSimpleMode) {
                showToastNotification('✨ Đã bật Giao diện Học viên Tinh gọn: Tập trung vào Việc cần làm hôm nay!', '✨');
            } else {
                showToastNotification('🔬 Đã mở đầy đủ Bảng điều khiển kỹ thuật (BMR, LBM, Macro g/kg, Volume Radar)!', '🔬');
            }
        }

        function getTodayWorkoutDayMeta() {
            if (typeof workoutSplitMode !== 'undefined' && workoutSplitMode === 'rolling') {
                const days = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : [];
                const selObj = days.find(d => d.key === currentSelectedDay) || days[0] || { key: 'day_1', label: 'Buổi 1' };
                const selPlan = (weeklyWorkoutPlan && weeklyWorkoutPlan[selObj.key]) ? weeklyWorkoutPlan[selObj.key] : { title: selObj.label, items: [] };
                return {
                    dayKey: selObj.key,
                    dayLabel: selObj.label,
                    plan: selPlan,
                    isRestDayToday: !(selPlan.items && selPlan.items.length > 0)
                };
            }
            const jsDay = new Date().getDay(); // 0: Sun, 1: Mon, ..., 6: Sat
            const dayMap = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
            const todayKey = dayMap[jsDay] || 'mon';
            const todayObj = DAYS_OF_WEEK.find(d => d.key === todayKey) || { key: 'mon', label: 'Thứ 2' };
            const todayPlan = (weeklyWorkoutPlan && weeklyWorkoutPlan[todayKey]) ? weeklyWorkoutPlan[todayKey] : { title: 'Buổi tập hôm nay', items: [] };

            // Nếu ngày thực tế hôm nay có bài tập thì ưu tiên lấy ngày hôm nay; nếu hôm nay là ngày nghỉ không có bài thì dùng currentSelectedDay để học viên vẫn bấm tập ngay được
            if (todayPlan.items && todayPlan.items.length > 0) {
                return { dayKey: todayKey, dayLabel: todayObj.label, plan: todayPlan, isRestDayToday: false };
            }
            const selObj = DAYS_OF_WEEK.find(d => d.key === currentSelectedDay) || todayObj;
            const selPlan = (weeklyWorkoutPlan && weeklyWorkoutPlan[currentSelectedDay]) ? weeklyWorkoutPlan[currentSelectedDay] : todayPlan;
            return {
                dayKey: selPlan.items && selPlan.items.length > 0 ? currentSelectedDay : todayKey,
                dayLabel: selPlan.items && selPlan.items.length > 0 ? selObj.label : todayObj.label,
                plan: selPlan,
                isRestDayToday: !(todayPlan.items && todayPlan.items.length > 0)
            };
        }

        function startTodayWorkoutFromActionCard(dayKey) {
            if (dayKey && weeklyWorkoutPlan[dayKey]) {
                currentSelectedDay = dayKey;
                if (typeof renderDaySelector === 'function') renderDaySelector();
                if (typeof renderCurrentDayWorkout === 'function') renderCurrentDayWorkout();
            }
            switchMainTab('workout');
            openGymFocusMode(0);
        }

        function renderMemberTodayActionCard() {
            const card = document.getElementById('memberTodayActionCard');
            const container = document.getElementById('memberTodayDynamicContainer');
            if (!card || !container) return;

            card.classList.remove('hidden');

            const studentName = document.getElementById('clientName')?.value.trim() || currentUser?.displayName || currentUser?.username || 'Học viên';
            const slot = getEffectiveMemberTimeSlot();
            const hourNow = new Date().getHours();

            const iconEl = document.getElementById('todayActionGreetingIcon');
            const badgeEl = document.getElementById('todayActionTimeBadge');
            const titleEl = document.getElementById('todayActionGreetingTitle');

            if (slot === 'morning') {
                if (iconEl) iconEl.innerText = '🌅';
                if (badgeEl) badgeEl.innerText = memberGreetingTimeSlotMode === 'auto' ? `Buổi Sáng / Trưa (${hourNow}h)` : 'Khung giờ Sáng / Trưa';
                if (titleEl) titleEl.innerText = `Chào ${studentName}! Sáng & Trưa nay bạn cần nạp năng lượng gì?`;
            } else {
                if (iconEl) iconEl.innerText = '🔥';
                if (badgeEl) badgeEl.innerText = memberGreetingTimeSlotMode === 'auto' ? `Giờ Tập Chiều / Tối (${hourNow}h)` : 'Khung giờ Chiều / Tối (Giờ tập)';
                if (titleEl) titleEl.innerText = `Chào ${studentName}! Đã tới khung giờ tập luyện hôm nay!`;
            }

            // Lấy thông tin bữa ăn tiếp theo thông minh: ưu tiên bữa đầu tiên CHƯA tích hôm nay
            const mealsArr = Array.isArray(window.latestStructuredMeals) ? window.latestStructuredMeals : [];
            const checkedMealsForPick = (typeof getTodayCheckedMeals === 'function') ? getTodayCheckedMeals() : [];
            let upcomingMealIdx = -1;
            let upcomingMeal = null;
            let allMealsDoneToday = false;
            if (mealsArr.length > 0) {
                const firstUncheckedIdx = mealsArr.findIndex((_, i) => !checkedMealsForPick.includes(i));
                if (firstUncheckedIdx >= 0) {
                    upcomingMealIdx = firstUncheckedIdx;
                    upcomingMeal = mealsArr[firstUncheckedIdx];
                } else {
                    allMealsDoneToday = true;
                    upcomingMealIdx = mealsArr.length - 1;
                    upcomingMeal = mealsArr[upcomingMealIdx];
                }
            }

            const targetCal = document.getElementById('targetCalResult')?.innerText || '2,000';
            const proG = document.getElementById('proGrams')?.innerText || '150';
            const waterMin = parseFloat(document.getElementById('waterIntake')?.innerText) || 2.8;
            const totalCups = Math.max(6, Math.min(20, Math.round((waterMin * 1000) / 250)));
            const consumedLiters = ((waterCupsConsumed * 250) / 1000).toFixed(2).replace(/\.00$/, '');
            const waterPct = Math.min(100, Math.round((waterCupsConsumed / totalCups) * 100));

            // Lấy thông tin buổi tập hôm nay
            const wkMeta = getTodayWorkoutDayMeta();
            const exItems = (wkMeta.plan && Array.isArray(wkMeta.plan.items)) ? wkMeta.plan.items : [];
            let totalSetsToday = 0;
            let doneSetsToday = 0;
            exItems.forEach(ex => {
                const sCount = getDeloadEffectiveSets(ex.sets);
                totalSetsToday += sCount;
                const logs = Array.isArray(ex.setLogs) ? ex.setLogs : [];
                doneSetsToday += logs.slice(0, sCount).filter(s => s && s.done).length;
            });

            const activeSuppsToday = (typeof selectedSupplements !== 'undefined' && Array.isArray(selectedSupplements)) ? selectedSupplements : [];
            const todaySuppSummaryBadgeHtml = activeSuppsToday.length > 0
                ? `<button type="button" onclick="switchMainTab('nutrition'); scrollToElementRevealingSubTab('friendlyNutritionControlPanel');" class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition" title="Chạm để bật/tắt tùy chọn Supplement">💊 ${activeSuppsToday.map(k => (typeof SUPPLEMENT_TAGS_META === 'object' && SUPPLEMENT_TAGS_META[k]) ? SUPPLEMENT_TAGS_META[k].short : '').filter(Boolean).join(' • ')}</button>`
                : `<button type="button" onclick="switchMainTab('nutrition'); scrollToElementRevealingSubTab('friendlyNutritionControlPanel');" class="px-2 py-0.5 rounded-lg text-[10px] font-bold border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition" title="Đang ăn 100% thức ăn tự nhiên — chạm nếu muốn thêm tùy chọn TPBS">🥗 100% Thức ăn thật</button>`;

            const mealBoxHtml = `
                <div class="bg-white rounded-2xl p-4 border-2 ${slot === 'morning' ? 'border-zinc-300 shadow-md' : 'border-slate-200'} space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="bg-zinc-900 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase">${slot === 'morning' ? 'Ưu tiên #1 Sáng/Trưa' : 'Dinh dưỡng & Nước'}</span>
                            <h3 class="text-xs sm:text-sm font-extrabold text-slate-800">🍽️ Thực đơn bữa sắp tới &amp; Lượng nước cần uống</h3>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5">
                            ${todaySuppSummaryBadgeHtml}
                            <button type="button" onclick="toggleHouseholdPortionMode()" class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold border transition ${isHouseholdPortionMode ? 'bg-orange-600 text-white border-zinc-900' : 'bg-zinc-50 text-black border-zinc-300 hover:bg-zinc-100'} hover:bg-orange-700" title="Chuyển đổi giữa cân Gram tiểu ly và Ước lượng Bàn tay / Bát ăn cơm">
                                ${isHouseholdPortionMode ? '✋ Đang dùng: Bàn tay/Chén bát' : '⚖️ Gram ⇄ ✋ Ước lượng Bàn tay'}
                            </button>
                            <span class="text-[11px] font-bold text-black bg-zinc-50 border border-zinc-200 px-2.5 py-0.5 rounded-full">
                                Mục tiêu ngày: ${escapeHtmlVi(targetCal)} kcal • ${escapeHtmlVi(proG)}g Đạm
                            </span>
                        </div>
                    </div>

                    ${upcomingMeal ? `
                    <div class="bg-zinc-50 border ${allMealsDoneToday ? 'border-emerald-300 bg-emerald-50/40' : 'border-zinc-200'} rounded-xl p-3 space-y-2 text-xs">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <strong class="text-black font-extrabold">${allMealsDoneToday ? '🎉 Đã hoàn thành 100% thực đơn hôm nay!' : escapeHtmlVi(upcomingMeal.title || '')}</strong>
                            <span class="bg-zinc-900 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md">${(typeof isFriendlyMealMode !== 'undefined' && isFriendlyMealMode) ? `~${upcomingMeal.cal} kcal • ${upcomingMeal.pro}g Đạm` : `~${upcomingMeal.cal} kcal (${upcomingMeal.pro}P • ${upcomingMeal.carb}C • ${upcomingMeal.fat}F)`}</span>
                        </div>
                        ${(typeof isFriendlyMealMode !== 'undefined' && isFriendlyMealMode && upcomingMeal.dishSuggestion) ? `
                        <div class="bg-orange-50/70 border border-orange-200 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-700">
                            <strong class="text-orange-800">🍽️ Gợi ý:</strong> ${escapeHtmlVi(upcomingMeal.dishSuggestion.dish || '')}
                        </div>
                        ` : ''}
                        ${isHouseholdPortionMode && upcomingMeal.householdSummary ? `
                        <div class="bg-zinc-100 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold text-black">
                            ✋ ${escapeHtmlVi(upcomingMeal.householdSummary)}
                        </div>
                        ` : ''}
                        <ul class="space-y-1 text-slate-700">
                            ${upcomingMeal.items.map(it => `<li>${it}</li>`).join('')}
                        </ul>
                        ${Array.isArray(upcomingMeal.supplements) && upcomingMeal.supplements.length > 0 ? `
                        <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/80">
                            <span class="text-[10px] font-extrabold text-slate-500 uppercase">💊 Bổ sung:</span>
                            ${upcomingMeal.supplements.map(s => `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${escapeHtmlVi(s.badgeClass || '')}">${escapeHtmlVi(s.displayLabel || '')}</span>`).join('')}
                        </div>
                        ` : ''}
                        ${!allMealsDoneToday && upcomingMealIdx >= 0 ? `
                        <div class="pt-1.5 border-t border-slate-200/80 flex justify-end">
                            <button type="button" onclick="toggleMealChecked(${upcomingMealIdx}); renderMemberTodayActionCard();" class="min-h-[38px] px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs shadow-xs transition active:scale-95 flex items-center gap-1">
                                <span>✓ Đã ăn xong Bữa ${upcomingMealIdx + 1}</span>
                            </button>
                        </div>
                        ` : ''}
                    </div>
                    ` : ''}

                    <!-- Thanh uống nước nhanh ngay trên thẻ Hành động Hôm nay -->
                    <div class="bg-zinc-50 border border-zinc-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                        <div class="space-y-1 flex-1">
                            <div class="flex items-center justify-between">
                                <span class="font-extrabold text-black">💧 Nước đã uống hôm nay: <strong class="text-black">${consumedLiters} / ${waterMin.toFixed(1)} Lít</strong> (${waterCupsConsumed}/${totalCups} cốc)</span>
                                <span class="text-[10px] font-bold text-black">${waterPct}%</span>
                            </div>
                            <div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                <div class="bg-orange-600 h-full transition-all duration-300" style="width: ${waterPct}%"></div>
                            </div>
                        </div>
                        <div class="flex items-center gap-1.5 flex-shrink-0">
                            <button type="button" onclick="toggleWaterCup(Math.min(${totalCups}, waterCupsConsumed + 1)); renderMemberTodayActionCard();" class="px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl shadow-sm transition active:scale-95 text-xs flex items-center gap-1">
                                <span>🥤 +1 Cốc (250ml)</span>
                            </button>
                            <button type="button" onclick="switchMainTab('nutrition'); document.getElementById('detailsSocialMealCompensator')?.setAttribute('open', 'open'); scrollToElementRevealingSubTab('detailsSocialMealCompensator');" class="px-2.5 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold rounded-xl transition text-xs" title="Bù trừ khi hôm nay lỡ ăn Phở, Cơm tấm, Trà sữa...">
                                🍜 Lỡ ăn ngoài
                            </button>
                        </div>
                    </div>
                </div>
            `;

            const todayEstDurationMin = (typeof estimateWorkoutDurationMinutes === 'function') ? estimateWorkoutDurationMinutes(exItems) : 0;
            const workoutBoxHtml = `
                <div class="bg-white rounded-2xl p-4 border-2 ${slot === 'evening' ? 'border-orange-300 shadow-md' : 'border-slate-200'} space-y-3">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="bg-orange-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase">${slot === 'evening' ? '🔥 Ưu tiên #1 Giờ Tập' : 'Lịch tập hôm nay'}</span>
                                <span class="text-xs font-extrabold text-slate-900">${escapeHtml(wkMeta.dayLabel)} • ${escapeHtml(wkMeta.plan.title || 'Buổi tập trong ngày')}</span>
                                ${isDeloadWeek ? '<span class="bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded">🌿 Deload RPE 6</span>' : ''}
                                ${(typeof isExpressWorkoutMode !== 'undefined' && isExpressWorkoutMode) ? '<span class="bg-orange-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded">⚡ Express 30p</span>' : ''}
                                ${todayEstDurationMin > 0 ? `<span class="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-extrabold px-2 py-0.5 rounded">⏱️ ~${todayEstDurationMin} phút</span>` : ''}
                            </div>
                            <p class="text-[11px] text-slate-500 mt-0.5">
                                Gồm <strong>${exItems.length} bài tập</strong> (${doneSetsToday}/${totalSetsToday} hiệp hoàn thành) • Chạm vào <strong>ⓘ RPE</strong> để hiểu cảm giác chọn mức tạ chuẩn.
                            </p>
                        </div>

                        <!-- NÚT HÀNH ĐỘNG CHÍNH: BẮT ĐẦU BUỔI TẬP HÔM NAY (THỨ X) -->
                        <button type="button" onclick="startTodayWorkoutFromActionCard('${escapeJsAttrArg(wkMeta.dayKey)}')" class="w-full sm:w-auto px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-2xl shadow-md text-xs sm:text-sm flex items-center justify-center gap-2 transition active:scale-95">
                            <span>🔥 Bắt đầu buổi tập hôm nay (${escapeHtml(wkMeta.dayLabel)})</span>
                        </button>
                    </div>

                    ${exItems.length > 0 ? `
                    <div class="flex flex-wrap gap-1.5 pt-1">
                        ${exItems.slice(0, 6).map((ex, i) => `
                            <div class="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-[11px]">
                                <span class="font-extrabold text-orange-600">#${i + 1}</span>
                                ${typeof buildEquipmentBadgeHtml === 'function' ? buildEquipmentBadgeHtml(ex, true) : ''}
                                <span class="font-bold text-slate-800 truncate max-w-[165px]">${escapeHtml(String(ex.name || '').split('(')[0].trim())}</span>
                                <span class="text-slate-500 font-semibold">${getDeloadEffectiveSets(ex.sets)}×${escapeHtml(ex.reps)}</span>
                                ${buildRpeExplainChipHtml(ex.note, isDeloadWeek)}
                            </div>
                        `).join('')}
                    </div>
                    ` : `<div class="text-xs text-slate-500 italic">🌿 Hôm nay là ngày nghỉ phục hồi cơ bắp. Hãy ưu tiên uống đủ nước và ăn đủ đạm!</div>`}
                </div>
            `;

            const coachNote = (document.getElementById('coachReviewNoteInput')?.value || '').trim();
            const coachPinnedBoxHtml = coachNote ? `
                <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl shadow-2xs relative overflow-hidden">
                    <div class="flex items-center justify-between mb-1">
                        <div class="flex items-center gap-1.5">
                            <span class="text-sm">📌</span>
                            <span class="text-[11px] font-black uppercase tracking-wider text-amber-900">Lời dặn mới từ Coach</span>
                        </div>
                        <span class="text-[10px] font-extrabold px-2 py-0.5 bg-orange-600 text-white rounded-full">QUAN TRỌNG</span>
                    </div>
                    <div class="text-xs text-slate-800 font-semibold whitespace-pre-wrap leading-relaxed pl-2 border-l-2 border-orange-500">
                        ${escapeHtml(coachNote)}
                    </div>
                </div>
            ` : `
                <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-500">
                    📌 Chưa có lời dặn mới từ Coach hôm nay. Hãy duy trì đủ nước, đủ đạm và hoàn thành buổi tập!
                </div>
            `;

            // Khối 3: Ghi nhanh cân nặng hôm nay + Lời dặn của Coach
            const latestW = parseFloat(document.getElementById('logWeight')?.value) || parseFloat(document.getElementById('weight')?.value) || (Array.isArray(currentWeightLogs) && currentWeightLogs.length > 0 ? currentWeightLogs[currentWeightLogs.length - 1].weight : 70);
            const quickWeightCoachBoxHtml = `
                <div class="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="bg-zinc-900 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase">⚖️ Check-in nhanh</span>
                            <h3 class="text-xs sm:text-sm font-extrabold text-slate-800">Ghi nhanh cân nặng hôm nay &amp; Lời dặn Coach</h3>
                        </div>
                        <button type="button" onclick="switchMainTab('cost')" class="text-[11px] font-bold text-orange-600 hover:underline">Xem biểu đồ &amp; ảnh ➔</button>
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                        <div class="flex items-center gap-1.5">
                            <span class="font-bold text-slate-600">Cân hôm nay:</span>
                            <input type="number" id="todayQuickWeightInput" step="0.1" value="${latestW.toFixed(1)}" class="w-20 bg-white border border-slate-300 rounded-lg px-2 py-1 text-center font-extrabold text-slate-900 outline-none">
                            <span class="font-bold text-slate-500">kg</span>
                        </div>
                        <div class="flex items-center gap-1 flex-wrap">
                            <button type="button" onclick="quickAdjustTodayWeight(-0.5)" class="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg font-extrabold text-[11px]">-0.5</button>
                            <button type="button" onclick="quickAdjustTodayWeight(-0.1)" class="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg font-extrabold text-[11px]">-0.1</button>
                            <button type="button" onclick="quickAdjustTodayWeight(0.1)" class="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg font-extrabold text-[11px]">+0.1</button>
                            <button type="button" onclick="quickAdjustTodayWeight(0.5)" class="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg font-extrabold text-[11px]">+0.5</button>
                            <button type="button" onclick="quickSaveWeightFromTodayCard()" class="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-lg text-[11px] shadow-xs transition active:scale-95">💾 Lưu cân</button>
                        </div>
                    </div>
                    ${coachPinnedBoxHtml}
                </div>
            `;

            // Thanh tích bữa ăn nhanh 1 chạm cho Khối 2
            const mealsTotalCount = Math.max(1, parseInt(document.getElementById('mealsCount')?.value) || 4);
            const checkedMealsList = (typeof getTodayCheckedMeals === 'function') ? getTodayCheckedMeals() : [];
            const quickMealCheckRowHtml = `
                <div class="flex flex-wrap items-center gap-1.5 pt-1">
                    <span class="text-[11px] font-bold text-slate-600 mr-1">✅ Tích bữa hôm nay (${checkedMealsList.length}/${mealsTotalCount}):</span>
                    ${Array.from({ length: mealsTotalCount }, (_, idx) => {
                        const isDone = checkedMealsList.includes(idx);
                        return `<button type="button" onclick="if(typeof toggleMealChecked==='function'){toggleMealChecked(${idx});} renderMemberTodayActionCard();" class="min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition active:scale-95 ${isDone ? 'bg-orange-600 text-white border-zinc-900 shadow-xs' : 'bg-white text-slate-700 border-slate-300 hover:border-zinc-300'} hover:bg-orange-700">${isDone ? '✓' : '○'} Bữa ${idx + 1}</button>`;
                    }).join('')}
                </div>
            `;
            const enhancedMealBoxHtml = mealBoxHtml.replace('<!-- Thanh uống nước nhanh ngay trên thẻ Hành động Hôm nay -->', quickMealCheckRowHtml + '\n                    <!-- Thanh uống nước nhanh ngay trên thẻ Hành động Hôm nay -->');

            const activityRingsHtml = (typeof buildActivityRingsWidgetHtml === 'function')
                ? buildActivityRingsWidgetHtml({
                    mealsDone: checkedMealsList.length,
                    mealsTotal: mealsTotalCount,
                    targetCal: targetCal,
                    proG: proG,
                    waterCups: waterCupsConsumed,
                    totalCups: totalCups,
                    consumedLiters: consumedLiters,
                    waterMin: waterMin,
                    doneSets: doneSetsToday,
                    totalSets: totalSetsToday,
                    dayLabel: wkMeta.dayLabel
                })
                : '';

            const readinessHtml = (typeof buildDailyReadinessCardHtml === 'function') ? buildDailyReadinessCardHtml() : '';

            const isMemberLean = currentUser && currentUser.role === 'member';
            if (isMemberLean) {
                // 3 thẻ hành động 1 chạm nổi bật nhất cho Học viên: Vòng tiến độ + Readiness -> Tập ngay -> Bữa ăn & nước -> Cân nặng & Coach
                container.innerHTML = activityRingsHtml + readinessHtml + workoutBoxHtml + enhancedMealBoxHtml + quickWeightCoachBoxHtml;
            } else if (slot === 'evening') {
                container.innerHTML = activityRingsHtml + readinessHtml + workoutBoxHtml + enhancedMealBoxHtml + quickWeightCoachBoxHtml;
            } else {
                container.innerHTML = activityRingsHtml + readinessHtml + enhancedMealBoxHtml + workoutBoxHtml + quickWeightCoachBoxHtml;
            }
        }

        // =========================================================================
        // C2 (v12.9.0): CHẤM ĐIỂM SẴN SÀNG ĐẦU NGÀY (DAILY READINESS CHECK-IN)
        // =========================================================================
        window._dailyReadinessExpanded = false;

        function getDailyReadinessStorageKey() {
            const name = document.getElementById('clientName')?.value.trim() || 'default';
            const today = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
            return `macro_readiness_${today}_${name}`;
        }

        function getTodayDailyReadiness() {
            try {
                const raw = localStorage.getItem(getDailyReadinessStorageKey());
                if (!raw) return { sleep: 0, energy: 0, soreness: 0 };
                const parsed = JSON.parse(raw);
                return {
                    sleep: parseInt(parsed.sleep) || 0,
                    energy: parseInt(parsed.energy) || 0,
                    soreness: parseInt(parsed.soreness) || 0
                };
            } catch (e) {
                return { sleep: 0, energy: 0, soreness: 0 };
            }
        }

        function computeDailyReadinessAdvice(r) {
            if (!r || !r.sleep || !r.energy || !r.soreness) return null;
            const total = r.sleep + r.energy + r.soreness; // 3..15
            const pct = Math.round(((total - 3) / 12) * 100);
            if (pct >= 78) {
                return {
                    pct,
                    badge: '🔥 Sẵn sàng đẩy PR',
                    tone: 'bg-emerald-50 border-emerald-200 text-emerald-900',
                    pill: 'bg-emerald-600 text-white',
                    advice: 'Thể trạng sung mãn! Hôm nay lý tưởng để tăng tạ (+2.5kg) hoặc đẩy thêm 1–2 reps ở các bài chính.'
                };
            }
            if (pct >= 50) {
                return {
                    pct,
                    badge: '✅ Giữ mức tạ chuẩn',
                    tone: 'bg-orange-50/70 border-orange-200 text-slate-800',
                    pill: 'bg-orange-600 text-white',
                    advice: 'Thể trạng ổn định. Bám sát giáo án chuẩn ở RPE 7.5–8.5, tập trung kiểm soát form.'
                };
            }
            return {
                pct,
                badge: '🌿 Deload nhẹ hôm nay',
                tone: 'bg-amber-50 border-amber-300 text-amber-900',
                pill: 'bg-amber-500 text-white',
                advice: 'Cơ thể đang mệt hoặc thiếu ngủ. Khuyến nghị giảm 10–15% mức tạ hoặc bớt 1 hiệp mỗi bài + ưu tiên ngủ sớm & uống đủ nước.'
            };
        }

        function getReadinessHistoryKey() {
            const name = document.getElementById('clientName')?.value.trim() || 'default';
            return `macro_readiness_hist_v13_${name}`;
        }

        function recordDailyReadinessHistory(pct) {
            try {
                const today = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
                const hist = JSON.parse(localStorage.getItem(getReadinessHistoryKey()) || '{}') || {};
                hist[today] = pct;
                // Giữ tối đa 14 ngày gần nhất
                const keys = Object.keys(hist).sort().slice(-14);
                const trimmed = {};
                keys.forEach(k => { trimmed[k] = hist[k]; });
                localStorage.setItem(getReadinessHistoryKey(), JSON.stringify(trimmed));
            } catch (e) {}
        }

        function getConsecutiveLowReadinessDays(threshold = 55) {
            try {
                const hist = JSON.parse(localStorage.getItem(getReadinessHistoryKey()) || '{}') || {};
                const keys = Object.keys(hist).sort().reverse();
                let streak = 0;
                for (const k of keys) {
                    if (Number(hist[k]) < threshold) streak += 1;
                    else break;
                }
                return streak;
            } catch (e) {
                return 0;
            }
        }

        function setDailyReadinessMetric(field, val) {
            if (!['sleep', 'energy', 'soreness'].includes(field)) return;
            const cur = getTodayDailyReadiness();
            cur[field] = Math.max(1, Math.min(5, parseInt(val) || 3));
            try { localStorage.setItem(getDailyReadinessStorageKey(), JSON.stringify(cur)); } catch (e) {}
            const advice = computeDailyReadinessAdvice(cur);
            if (advice) {
                recordDailyReadinessHistory(advice.pct);
                window._dailyReadinessExpanded = false;
                showToastNotification(`🔋 Readiness hôm nay: ${advice.pct}% — ${advice.badge}`, '🔋');
                if (typeof renderMesocycleTrackerUI === 'function') renderMesocycleTrackerUI();
            }
            renderMemberTodayActionCard();
        }

        function toggleDailyReadinessEdit() {
            window._dailyReadinessExpanded = !window._dailyReadinessExpanded;
            renderMemberTodayActionCard();
        }

        function buildDailyReadinessCardHtml() {
            const r = getTodayDailyReadiness();
            const advice = computeDailyReadinessAdvice(r);

            if (advice && !window._dailyReadinessExpanded) {
                return `
                    <div id="dailyReadinessCard" class="rounded-2xl p-3.5 border ${advice.tone} flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                        <div class="space-y-1">
                            <div class="flex items-center gap-2 flex-wrap">
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${advice.pill}">🔋 Readiness: ${advice.pct}% • ${advice.badge}</span>
                                <span class="text-[11px] font-bold text-slate-600">😴 Ngủ ${r.sleep}/5 • ⚡ Năng lượng ${r.energy}/5 • 💪 Cơ bắp ${r.soreness}/5</span>
                            </div>
                            <div class="text-[11px] font-semibold leading-snug">${advice.advice}</div>
                        </div>
                        <button type="button" onclick="toggleDailyReadinessEdit()" class="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-[11px] font-bold flex-shrink-0 transition">
                            ✏️ Chấm lại
                        </button>
                    </div>
                `;
            }

            const rows = [
                { key: 'sleep', label: '😴 Giấc ngủ đêm qua', hint: '1 Mất ngủ ➔ 5 Ngủ sâu' },
                { key: 'energy', label: '⚡ Mức năng lượng', hint: '1 Rất mệt ➔ 5 Sung sức' },
                { key: 'soreness', label: '💪 Độ tươi cơ bắp', hint: '1 Nhức nhiều ➔ 5 Rất khỏe' }
            ];

            return `
                <div id="dailyReadinessCard" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase">🔋 Daily Readiness</span>
                            <h3 class="font-extrabold text-slate-800">Chấm điểm Sẵn sàng hôm nay (10 giây)</h3>
                        </div>
                        ${advice ? `<button type="button" onclick="toggleDailyReadinessEdit()" class="text-[11px] font-bold text-slate-500 hover:text-slate-800">Thu gọn ▴</button>` : `<span class="text-[10px] text-slate-400 font-semibold">Gợi ý đẩy PR hay Deload</span>`}
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        ${rows.map(row => `
                            <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1.5">
                                <div class="flex items-center justify-between">
                                    <span class="font-extrabold text-slate-800 text-[11px]">${row.label}</span>
                                    <span class="text-[10px] font-bold text-orange-600">${r[row.key] ? r[row.key] + '/5' : 'Chưa chọn'}</span>
                                </div>
                                <div class="flex items-center justify-between gap-1">
                                    ${[1, 2, 3, 4, 5].map(n => `
                                        <button type="button" onclick="setDailyReadinessMetric('${row.key}', ${n})" class="readiness-chip flex-1 ${r[row.key] === n ? 'readiness-chip-active' : ''}">${n}</button>
                                    `).join('')}
                                </div>
                                <div class="text-[9px] text-slate-400 font-medium">${row.hint}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        function quickAdjustTodayWeight(delta) {
            const inp = document.getElementById('todayQuickWeightInput');
            if (!inp) return;
            const cur = parseFloat(inp.value) || parseFloat(document.getElementById('weight')?.value) || 70;
            inp.value = Math.max(30, Math.min(250, +(cur + delta).toFixed(1))).toFixed(1);
        }

        async function quickSaveWeightFromTodayCard() {
            const inp = document.getElementById('todayQuickWeightInput');
            const val = parseFloat(inp?.value);
            if (!val || isNaN(val)) {
                showToastNotification('Vui lòng nhập số cân nặng hợp lệ!', '⚠️');
                return;
            }
            const logW = document.getElementById('logWeight');
            const logD = document.getElementById('logDate');
            if (logW) logW.value = val.toFixed(1);
            if (logD && !logD.value) logD.value = new Date().toISOString().slice(0, 10);
            if (typeof addWeightLog === 'function') {
                await addWeightLog();
                renderMemberTodayActionCard();
            }
        }

        window._memberNutritionExpanded = false;

        function toggleMemberNutritionDetails() {
            window._memberNutritionExpanded = !window._memberNutritionExpanded;
            const isMember = !!(currentUser && currentUser.role === 'member');
            applyMemberLeanUI(isMember);
        }

        // =========================================================================
        // HÀM TẬP TRUNG CẮT GỌN GIAO DIỆN HỌC VIÊN (MEMBER LEAN UI - 3 LUỒNG CỐT LÕI)
        // =========================================================================
        function applyMemberLeanUI(isMember) {
            const isMemberMode = !!isMember;
            const isTrueAdminOrPt = !!(currentUser && (currentUser.actualRole === 'admin' || currentUser.actualRole === 'pt'));

            // 1. HEADER & THANH ĐIỀU HƯỚNG
            const memberHiddenHeaderIds = [
                'profileSelectorGroup', 'btnSaveProfile', 'btnResetCurrentForm', 'btnDeleteProfile',
                'btnCopyZalo', 'btnExportBackup', 'btnImportBackup', 'btnOpenDataManager',
                'btnMenuCloudCompare', 'btnMenuExportCsv', 'btnMenuPrintPdf', 'headerMenuTechDivider',
                'btnQuickRoleSwitch'
            ];
            memberHiddenHeaderIds.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                if (id === 'btnQuickRoleSwitch') {
                    // Chỉ hiện nút chuyển góc nhìn trong Menu khi đang ở góc nhìn Admin/PT thật
                    el.classList.toggle('hidden', isMemberMode || !isTrueAdminOrPt);
                } else {
                    el.classList.toggle('hidden', isMemberMode);
                }
            });

            // Nút nhỏ quay lại Admin/PT chỉ hiện khi Admin hoặc PT đang xem thử giao diện Học viên
            const exitDemoBtn = document.getElementById('btnExitMemberDemoPreview');
            if (exitDemoBtn) {
                exitDemoBtn.classList.toggle('hidden', !(isMemberMode && isTrueAdminOrPt));
            }
            // Ẩn bộ đổi giáo án mẫu (PPL / UL / Full Body / FST-7...) với học viên — chỉ Admin được sửa lịch cố định
            const tplSelect = document.getElementById('excelWorkoutTemplateSelect');
            if (tplSelect) tplSelect.classList.toggle('hidden', isMemberMode);
            document.querySelectorAll('button[onclick^="applyWorkoutTemplate("]').forEach(btn => {
                btn.classList.toggle('hidden', isMemberMode);
            });

            // Thanh điều hướng Tab chính (Cố định tối đa 5 tab: Hôm Nay · Dinh Dưỡng · Lịch Tập · Tiến Độ · Quản Trị PT)
            document.getElementById('btnTab_settings')?.classList.add('hidden');
            document.getElementById('btnTab_injury')?.classList.add('hidden');
            document.getElementById('btnTab_analytics')?.classList.toggle('hidden', isMemberMode);

            const mobileMoreBtn = document.getElementById('btnMobileNavMore');
            const mobileBottomBar = document.getElementById('mobileBottomNavBar');
            if (mobileMoreBtn) {
                mobileMoreBtn.classList.toggle('hidden', isMemberMode);
            }
            if (mobileBottomBar) {
                mobileBottomBar.classList.toggle('grid-cols-4', isMemberMode);
                mobileBottomBar.classList.toggle('grid-cols-5', !isMemberMode);
            }

            // 2. LUỒNG 1 - TAB HÔM NAY
            const btnToggleTech = document.getElementById('btnToggleSimpleTechMode');
            if (btnToggleTech) {
                btnToggleTech.classList.toggle('hidden', isMemberMode);
            }

            // 3. LUỒNG 2 - TAB LỊCH TẬP
            const memberHiddenWorkoutIds = [
                'weeklyVolumeMiniDashboard', 'card1RMCalculator', 'muscleRecoveryHeatmapCard',
                'workoutTemplateButtons', 'customAddExerciseRow', 'cardExerciseLibrary',
                'rollingSplitControlGroup', 'workoutPeriodizationBar', 'workoutScheduleHeaderSub'
            ];
            memberHiddenWorkoutIds.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                if (id === 'rollingSplitControlGroup' && !isMemberMode) {
                    // Với Admin, giữ đúng trạng thái theo workoutSplitMode
                    const isRolling = (typeof workoutSplitMode !== 'undefined' && workoutSplitMode === 'rolling');
                    el.classList.toggle('hidden', !isRolling);
                } else {
                    el.classList.toggle('hidden', isMemberMode);
                }
            });
            document.getElementById('memberWorkoutTopFocusCta')?.classList.toggle('hidden', !isMemberMode);
            document.getElementById('subTabBar_workout')?.classList.toggle('hidden', isMemberMode);
            if (isMemberMode) {
                document.getElementById('cardWorkoutSchedule')?.classList.remove('subtab-hidden');
            }

            // 4. LUỒNG 3A - TAB DINH DƯỠNG
            const collapseNutrition = isMemberMode && !window._memberNutritionExpanded;
            const leftTechCol = document.getElementById('nutritionLeftTechCol');
            const rightMainCol = document.getElementById('nutritionRightMainCol');
            const foodBuilder = document.getElementById('cardFoodBuilder');
            const nutritionExpandWrap = document.getElementById('memberNutritionExpandWrap');
            const nutritionExpandBtn = document.getElementById('btnToggleMemberNutritionDetails');

            if (leftTechCol && rightMainCol) {
                if (collapseNutrition) {
                    leftTechCol.classList.add('hidden');
                    rightMainCol.classList.remove('lg:col-span-8', 'subtab-col-hidden');
                    rightMainCol.classList.add('lg:col-span-12');
                } else {
                    leftTechCol.classList.remove('hidden');
                    rightMainCol.classList.remove('lg:col-span-12');
                    rightMainCol.classList.add('lg:col-span-8');
                }
            }
            if (foodBuilder) {
                foodBuilder.classList.toggle('hidden', collapseNutrition);
            }
            if (nutritionExpandWrap) {
                nutritionExpandWrap.classList.toggle('hidden', !isMemberMode);
            }
            if (nutritionExpandBtn) {
                nutritionExpandBtn.innerHTML = window._memberNutritionExpanded
                    ? '<span>✨ Thu gọn về Thực đơn Hôm nay</span>'
                    : '<span>⚙️ Xem chi tiết chỉ số &amp; đổi món</span>';
            }
            document.getElementById('subTabBar_nutrition')?.classList.toggle('hidden', collapseNutrition);
            if (collapseNutrition) {
                // Đảm bảo học viên thấy thẳng Nước + Tiến độ bữa ăn + Thực đơn từng bữa (không bị subtab ẩn)
                ['cardMacroSummary', 'cardMealByMealPlan', 'mealCompletionProgressCard'].forEach(id => {
                    document.getElementById(id)?.classList.remove('subtab-hidden');
                });
            }

            // 5. LUỒNG 3B - TAB TIẾN ĐỘ (Thu gọn biểu đồ nâng cao với Học viên để màn hình thoáng, dễ hiểu)
            const priceEditor = document.getElementById('cardPriceEditor');
            const bodyMeas = document.getElementById('cardBodyMeasurements');
            const shoppingCost = document.getElementById('cardShoppingCost');
            const heatmapCard = document.getElementById('cardWorkoutHeatmap12W');
            const strengthCard = document.getElementById('cardStrengthProgressChart');
            const progressExtrasWrap = document.getElementById('memberProgressExtrasWrap');
            const progressExtrasBtn = document.getElementById('btnToggleMemberProgressExtras');
            const collapseProgressExtras = isMemberMode && !window._memberProgressExtrasExpanded;

            if (priceEditor) priceEditor.classList.toggle('hidden', isMemberMode);
            if (bodyMeas) bodyMeas.classList.toggle('hidden', isMemberMode);
            if (heatmapCard) heatmapCard.classList.toggle('hidden', collapseProgressExtras);
            if (strengthCard) strengthCard.classList.toggle('hidden', collapseProgressExtras);
            if (progressExtrasWrap) progressExtrasWrap.classList.toggle('hidden', !isMemberMode);
            if (progressExtrasBtn) {
                progressExtrasBtn.innerHTML = window._memberProgressExtrasExpanded
                    ? '<span>✨ Thu gọn về Cân nặng &amp; Ảnh Before/After</span>'
                    : '<span>📊 Xem thêm bản đồ chuyên cần 12 tuần &amp; biểu đồ sức mạnh</span>';
            }
            if (shoppingCost && shoppingCost.tagName === 'DETAILS') {
                if (isMemberMode) {
                    shoppingCost.open = false;
                } else {
                    shoppingCost.open = true;
                }
            }
            document.getElementById('subTabBar_cost')?.classList.toggle('hidden', isMemberMode);
            if (isMemberMode) {
                ['cardWeightTracker', 'cardCheckinBeforeAfter', 'cardShoppingCost'].forEach(id => {
                    document.getElementById(id)?.classList.remove('subtab-hidden');
                });
                ['costLeftCol', 'costRightCol'].forEach(id => {
                    const col = document.getElementById(id);
                    if (col) col.classList.remove('subtab-col-hidden', 'subtab-fullwidth');
                });
            }

            if (!isMemberMode && typeof refreshAllSubTabs === 'function') {
                refreshAllSubTabs();
            }

            renderMemberTodayActionCard();
            if (typeof updateActiveStudentContextBar === 'function') updateActiveStudentContextBar();
        }

        function toggleMemberProgressExtras() {
            window._memberProgressExtrasExpanded = !window._memberProgressExtrasExpanded;
            applyMemberLeanUI(!!(currentUser && currentUser.role === 'member'));
            if (window._memberProgressExtrasExpanded) {
                if (typeof renderWorkoutHeatmap12W === 'function') renderWorkoutHeatmap12W();
                if (typeof renderStrengthProgressionChart === 'function') renderStrengthProgressionChart();
            }
        }

        function applyMemberSimpleModeUI() {
            const isMemberView = !!(currentUser && currentUser.role === 'member');
            applyMemberLeanUI(isMemberView);
            if (!isMemberView && typeof refreshAllSubTabs === 'function') {
                try { refreshAllSubTabs(); } catch (e) {}
            }
        }

        function toggleLockElement(id, shouldLock) {
            const el = document.getElementById(id);
            if (!el) return;
            if (shouldLock) el.classList.add('locked-field');
            else el.classList.remove('locked-field');
        }

        function renderPermissionsSettingsUI() {
            const container = document.getElementById('permissionsToggleList');
            if (!container) return;
            container.innerHTML = '';
            PERMISSION_DEFINITIONS.forEach(p => {
                const checked = !!memberPermissions[p.key];
                const row = document.createElement('label');
                row.className = `flex items-start justify-between gap-3 p-3 rounded-xl border cursor-pointer transition ${checked ? 'bg-zinc-50 border-zinc-300' : 'bg-slate-50 border-slate-200'}`;
                row.innerHTML = `
                    <div>
                        <div class="font-bold text-slate-800">${p.label}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${p.desc}</div>
                    </div>
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleMemberPermission('${p.key}', this.checked)" class="w-4 h-4 accent-zinc-900 mt-1">
                `;
                container.appendChild(row);
            });
        }

        function toggleMemberPermission(key, val) {
            memberPermissions[key] = val;
            localStorage.setItem('macro_perms_v11', JSON.stringify(memberPermissions));
            applyRolePermissionsUI();
            if (cloudEndpointUrl) pushAllDataToCloud(false, { skipUserAccounts: true });
        }

        const _revealedAccountPasswordIdx = new Set();

        function isAccountOwnedByCurrentPt(acc) {
            if (!acc || !currentUser || currentUser.actualRole !== 'pt') return false;
            if (acc.role !== 'member') return false;
            const myPt = String(currentUser.username || '').trim().toLowerCase();
            if (acc.ownerPt && String(acc.ownerPt).trim().toLowerCase() === myPt) return true;
            if (acc.assignedProfile) {
                const allProfs = getProfiles();
                const prof = allProfs[acc.assignedProfile];
                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                if (prof && String(prof.ownerPt || defaultRoot).trim().toLowerCase() === myPt) return true;
            }
            return false;
        }

        function canCurrentUserManageAccount(acc) {
            if (!currentUser || !acc) return false;
            if (isCurrentUserSuperAdmin()) return true;
            if (currentUser.actualRole === 'pt' && currentUser.role === 'pt') {
                return isAccountOwnedByCurrentPt(acc);
            }
            return false;
        }

        function onNewAccRoleChange() {
            const roleSel = document.getElementById('newAccRole');
            const assignSel = document.getElementById('newAccAssignedProfile');
            const ptHint = document.getElementById('newAccPtScopeHint');
            if (!roleSel) return;
            const r = roleSel.value;
            if (assignSel) assignSel.classList.toggle('hidden', r !== 'member');
            if (ptHint) ptHint.classList.toggle('hidden', r !== 'pt');
        }

        function toggleRevealAccountPassword(idx) {
            if (_revealedAccountPasswordIdx.has(idx)) {
                _revealedAccountPasswordIdx.delete(idx);
            } else {
                _revealedAccountPasswordIdx.add(idx);
            }
            renderAccountsTableUI();
        }

        function editUserAccountPassword(idx) {
            assertPermission('manage_accounts');
            const acc = userAccounts[idx];
            if (!acc || !canCurrentUserManageAccount(acc)) {
                showToastNotification('⛔ Bạn không có quyền đổi mật khẩu cho tài khoản này!', '🔒');
                return;
            }
            const hasExistingPassword = !!(acc.password && String(acc.password).trim());
            openAppInputPromptModal({
                title: `🔑 Đổi mật khẩu: ${acc.username}`,
                desc: hasExistingPassword
                    ? `Nhập mật khẩu mới cho "${acc.displayName || acc.username}" (>= 6 ký tự). Nếu để trống ô này và bấm Lưu, hệ thống sẽ giữ nguyên mật khẩu cũ.`
                    : `Tài khoản "${acc.displayName || acc.username}" chưa có mật khẩu. Nhập mật khẩu mới (>= 6 ký tự):`,
                inputType: 'password',
                defaultValue: '',
                placeholder: hasExistingPassword
                    ? '•••••••• (Để trống để giữ nguyên mật khẩu cũ)'
                    : 'Nhập mật khẩu mới (>= 6 ký tự)...',
                confirmText: 'Lưu mật khẩu',
                onConfirm: async (newPwdRaw) => {
                    const newPwd = String(newPwdRaw || '').trim();
                    // Nếu ô mật khẩu để trống lúc lưu chỉnh sửa -> giữ nguyên mật khẩu cũ, tuyệt đối không xóa/ghi đè
                    if (!newPwd) {
                        if (hasExistingPassword) {
                            showToastNotification(`🔒 Đã giữ nguyên mật khẩu hiện tại cho tài khoản "${acc.username}".`, '🔒');
                        } else {
                            showToastNotification('Chưa nhập mật khẩu mới nên tài khoản giữ nguyên trạng thái hiện tại.', 'ℹ️');
                        }
                        return;
                    }
                    if (newPwd.length < 6) {
                        showToastNotification('Mật khẩu mới cần tối thiểu 6 ký tự (hoặc để trống để giữ nguyên mật khẩu cũ)!', '⚠️');
                        return;
                    }
                    const strictAuthActive = (typeof isStrictFirebaseAuthActive === 'function' && isStrictFirebaseAuthActive());
                    const isEditingOwnAccount = !!(currentUser && currentUser.username.toLowerCase() === acc.username.toLowerCase());
                    const activeToken = (typeof getActiveFirebaseIdToken === 'function') ? getActiveFirebaseIdToken() : '';

                    if (strictAuthActive) {
                        if (!isEditingOwnAccount) {
                            showToastNotification('🛡️ Chế độ Bảo mật cao (Firebase Auth Only) không lưu mật khẩu dạng chữ! Hãy dùng nút "📧 Reset MK" để gửi link đặt lại mật khẩu an toàn qua email.', '🔐');
                            return;
                        }
                        if (!activeToken) {
                            showToastNotification('⚠️ Phiên Firebase Auth đã hết hạn — vui lòng đăng nhập lại để đổi mật khẩu!', '🔐');
                            return;
                        }
                        try {
                            const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(firebaseWebApiKey.trim())}`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ idToken: activeToken, password: newPwd, returnSecureToken: true })
                            });
                            const data = await res.json();
                            if (!res.ok || data.error) {
                                showToastNotification(`❌ Firebase từ chối đổi mật khẩu: ${data?.error?.message || res.status}`, '⚠️');
                                return;
                            }
                            if (data.idToken && typeof saveFirebaseAuthSessionTokens === 'function') {
                                saveFirebaseAuthSessionTokens(data);
                            }
                            delete acc.password;
                            acc.authManagedByFirebase = true;
                            acc.authProtected = true;
                            acc.passwordCleared = false;
                            acc.passwordUpdatedAt = Date.now();
                            saveUserAccountsSafe();
                            persistCurrentUserSession(currentUser, localStorage.getItem('macro_remember_login_v11') !== 'false');
                            renderAccountsTableUI();
                            if (cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                                await pushAllDataToCloud(false, { onlyAccounts: true });
                            }
                            showToastNotification(`🔐 Đã đổi mật khẩu Firebase Auth cho "${acc.username}" (không lưu mật khẩu dạng chữ)!`, '✅');
                        } catch (fbErr) {
                            console.warn('Firebase password update error:', fbErr);
                            showToastNotification('❌ Lỗi kết nối khi đổi mật khẩu trên Firebase Auth!', '⚠️');
                        }
                        return;
                    }

                    acc.password = newPwd;
                    acc.passwordCleared = false;
                    acc.passwordUpdatedAt = Date.now();
                    saveUserAccountsSafe();
                    if (isEditingOwnAccount) {
                        persistCurrentUserSession(currentUser, localStorage.getItem('macro_remember_login_v11') !== 'false');
                    }

                    // Nếu đang đăng nhập Firebase Auth bằng đúng tài khoản này -> gọi API đổi mật khẩu thật trên Firebase Auth
                    if (firebaseWebApiKey && activeToken && isEditingOwnAccount) {
                        try {
                            const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(firebaseWebApiKey.trim())}`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ idToken: activeToken, password: newPwd, returnSecureToken: true })
                            });
                            const data = await res.json();
                            if (res.ok && data.idToken && typeof saveFirebaseAuthSessionTokens === 'function') {
                                saveFirebaseAuthSessionTokens(data);
                            }
                        } catch (fbErr) {
                            console.warn('Firebase password update warning:', fbErr);
                        }
                    }

                    renderAccountsTableUI();
                    if (cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                        await pushAllDataToCloud(false, { onlyAccounts: true });
                    }
                    showToastNotification(`🔑 Đã cập nhật mật khẩu mới cho tài khoản "${acc.username}"!`, '✅');
                }
            });
        }

        function clearUserAccountPassword(idx) {
            assertPermission('manage_accounts');
            const acc = userAccounts[idx];
            if (!acc) return;
            if (isRootAdminUsername(acc.username)) {
                showToastNotification('🔒 Không thể xóa trắng mật khẩu của Admin gốc! Hãy dùng nút "🔑 Sửa MK" để đổi mật khẩu mới.', '🔒');
                return;
            }
            if (!canCurrentUserManageAccount(acc)) {
                showToastNotification('⛔ Bạn không có quyền xóa mật khẩu của tài khoản này!', '🔒');
                return;
            }
            openConfirmModal('clear_account_password', idx);
        }

        function editUserAccountEmail(idx) {
            assertPermission('manage_accounts');
            const acc = userAccounts[idx];
            if (!acc || !canCurrentUserManageAccount(acc)) {
                showToastNotification('⛔ Bạn không có quyền sửa email cho tài khoản này!', '🔒');
                return;
            }
            const currentEmail = (typeof getAccountRealEmail === 'function') ? getAccountRealEmail(acc) : (acc.email || '');
            openAppInputPromptModal({
                title: `✉️ Email thật cho tài khoản: ${acc.username}`,
                desc: `Nhập email thật của "${acc.displayName || acc.username}" để đồng bộ Firebase Auth và gửi link đặt lại mật khẩu 1-chạm (để trống nếu muốn gỡ email):`,
                inputType: 'email',
                defaultValue: currentEmail,
                placeholder: 'VD: hocvien.minh@gmail.com',
                confirmText: 'Lưu Email',
                onConfirm: async (rawVal) => {
                    const nextEmail = String(rawVal || '').trim().toLowerCase();
                    if (nextEmail && (typeof isValidEmailAddress === 'function' ? !isValidEmailAddress(nextEmail) : !nextEmail.includes('@'))) {
                        showToastNotification('⚠️ Địa chỉ email không hợp lệ — vui lòng kiểm tra lại (VD: ten@gmail.com)!', '⚠️');
                        return;
                    }
                    if (nextEmail && nextEmail.endsWith('@macropro.app')) {
                        showToastNotification('⚠️ Vui lòng nhập email hộp thư thật (Gmail, Outlook, iCloud...) thay vì đuôi nội bộ @macropro.app!', '⚠️');
                        return;
                    }
                    if (nextEmail && userAccounts.some((a, i) => i !== idx && a && String(a.email || '').trim().toLowerCase() === nextEmail)) {
                        showToastNotification(`⚠️ Email "${nextEmail}" đã được gắn cho một tài khoản khác!`, '⚠️');
                        return;
                    }
                    acc.email = nextEmail;
                    if (nextEmail) acc.firebaseEmail = nextEmail;
                    saveUserAccountsSafe();
                    if (currentUser && currentUser.username.toLowerCase() === acc.username.toLowerCase()) {
                        currentUser.email = nextEmail;
                        if (nextEmail) currentUser.firebaseEmail = nextEmail;
                        persistCurrentUserSession(currentUser, localStorage.getItem('macro_remember_login_v11') !== 'false');
                    }
                    renderAccountsTableUI();
                    if (cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                        await pushAllDataToCloud(false, { onlyAccounts: true });
                    }
                    showToastNotification(
                        nextEmail
                            ? `✉️ Đã lưu email "${nextEmail}" cho tài khoản "${acc.username}"!`
                            : `🧹 Đã gỡ email thật khỏi tài khoản "${acc.username}".`,
                        '✅'
                    );
                }
            });
        }

        async function executeFirebasePasswordResetSend(acc, emailToSend, btnEl = null) {
            const prevText = btnEl ? btnEl.innerText : '';
            if (btnEl) {
                btnEl.disabled = true;
                btnEl.innerText = '⏳ Đang gửi...';
            }
            try {
                const result = await sendFirebasePasswordResetEmail(emailToSend);
                acc.lastPasswordResetSentAt = result.sentAt;
                saveUserAccountsSafe();
                showToastNotification(`📧 Đã gửi link đặt lại mật khẩu tới ${result.email}! Nhắc người dùng kiểm tra Hộp thư đến hoặc mục Spam.`, '📧');
            } catch (err) {
                const code = String(err?.code || err?.message || '');
                if (code === 'NO_API_KEY') {
                    showToastNotification('🔑 Chưa cấu hình Firebase Web API Key! Vui lòng nhập API Key trong mục Đồng bộ Cloud trước khi gửi link reset.', '⚠️');
                } else if (code === 'INVALID_EMAIL') {
                    showToastNotification('⚠️ Email không hợp lệ hoặc là email nội bộ. Hãy cập nhật email hộp thư thật!', '⚠️');
                } else if (code.includes('EMAIL_NOT_FOUND')) {
                    showToastNotification(`⚠️ Email "${emailToSend}" chưa tồn tại trên Firebase Auth. Hãy đăng nhập 1 lần (hoặc tạo tài khoản mới) khi đã bật Firebase API Key để đồng bộ trước!`, '⚠️');
                } else if (code.includes('TOO_MANY_ATTEMPTS_TRY_LATER')) {
                    showToastNotification('⏳ Đã gửi yêu cầu quá nhiều lần — vui lòng chờ ít phút rồi thử lại!', '⚠️');
                } else {
                    showToastNotification(`❌ Không gửi được link đặt lại mật khẩu (${code || 'Lỗi mạng'}).`, '❌');
                }
            } finally {
                if (btnEl) {
                    btnEl.disabled = false;
                    btnEl.innerText = prevText || '📧 Reset MK';
                }
            }
        }

        async function sendAccountFirebaseResetLink(idx, btnEl = null) {
            assertPermission('manage_accounts');
            const acc = userAccounts[idx];
            if (!acc || !canCurrentUserManageAccount(acc)) {
                showToastNotification('⛔ Bạn không có quyền gửi link đặt lại mật khẩu cho tài khoản này!', '🔒');
                return;
            }
            const activeApiKey = (firebaseWebApiKey || localStorage.getItem('macro_fb_api_key_v11') || document.getElementById('firebaseApiKeyInput')?.value || '').trim();
            if (!activeApiKey) {
                showToastNotification('🔑 Chưa nhập Firebase Web API Key! Hãy vào mục Đồng bộ Cloud để dán Web API Key trước khi gửi link đặt lại mật khẩu.', '⚠️');
                return;
            }

            const realEmail = (typeof getAccountRealEmail === 'function') ? getAccountRealEmail(acc) : '';
            if (!realEmail) {
                openAppInputPromptModal({
                    title: `📧 Gắn Email & Gửi link đặt lại MK: ${acc.username}`,
                    desc: `Tài khoản "${acc.displayName || acc.username}" chưa có email hộp thư thật. Nhập email nhận link khôi phục mật khẩu từ Firebase Auth:`,
                    inputType: 'email',
                    defaultValue: '',
                    placeholder: 'VD: hocvien.minh@gmail.com',
                    confirmText: 'Lưu Email & Gửi Link',
                    onConfirm: async (enteredEmailRaw) => {
                        const enteredEmail = String(enteredEmailRaw || '').trim().toLowerCase();
                        if (!enteredEmail || (typeof isValidEmailAddress === 'function' ? !isValidEmailAddress(enteredEmail) : !enteredEmail.includes('@')) || enteredEmail.endsWith('@macropro.app')) {
                            showToastNotification('⚠️ Vui lòng nhập đúng email hộp thư thật (VD: ten@gmail.com)!', '⚠️');
                            return;
                        }
                        if (userAccounts.some((a, i) => i !== idx && a && String(a.email || '').trim().toLowerCase() === enteredEmail)) {
                            showToastNotification(`⚠️ Email "${enteredEmail}" đã được gắn cho một tài khoản khác!`, '⚠️');
                            return;
                        }
                        acc.email = enteredEmail;
                        acc.firebaseEmail = enteredEmail;
                        saveUserAccountsSafe();
                        renderAccountsTableUI();
                        if (cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                            pushAllDataToCloud(false, { onlyAccounts: true }).catch(() => {});
                        }
                        await executeFirebasePasswordResetSend(acc, enteredEmail, btnEl);
                    }
                });
                return;
            }

            await executeFirebasePasswordResetSend(acc, realEmail, btnEl);
        }

        function renderAccountsTableUI() {
            const tbody = document.getElementById('accountsTableBody');
            const assignSelect = document.getElementById('newAccAssignedProfile');
            const roleSel = document.getElementById('newAccRole');
            const titleEl = document.getElementById('accountsManagerTitle');
            const descEl = document.getElementById('accountsManagerDesc');
            const boxTitleEl = document.getElementById('createAccountBoxTitle');
            if (!tbody || !assignSelect) return;

            const isSuperAdmin = isCurrentUserSuperAdmin();
            const isPtScope = !!(currentUser && currentUser.actualRole === 'pt' && currentUser.role === 'pt');

            // Cập nhật tiêu đề & vai trò được phép tạo theo quyền (Admin tổng vs PT Phương án A)
            if (titleEl) {
                titleEl.innerText = isPtScope
                    ? 'Quản Lý Tài Khoản Học Viên Của Tôi (PT)'
                    : 'Quản Lý Tài Khoản Admin, PT & Học Viên';
            }
            if (descEl) {
                descEl.innerText = isPtScope
                    ? 'Bạn chỉ xem và quản lý tài khoản đăng nhập cho các học viên do chính mình tạo hồ sơ (hỗ trợ gắn email thật & gửi link đặt lại mật khẩu Firebase).'
                    : 'Tạo tài khoản Học viên / PT riêng (mỗi PT chỉ thấy học viên mình tạo), gắn email thật gửi link đặt lại mật khẩu Firebase Auth và đồng bộ Cloud.';
            }
            if (boxTitleEl) {
                boxTitleEl.innerText = isPtScope
                    ? '+ Tạo tài khoản đăng nhập cho Học viên của tôi'
                    : '+ Tạo tài khoản mới (Học viên / PT / Admin)';
            }
            if (roleSel) {
                const ptOpt = roleSel.querySelector('option[value="pt"]');
                const admOpt = roleSel.querySelector('option[value="admin"]');
                if (ptOpt) {
                    ptOpt.hidden = !isSuperAdmin;
                    ptOpt.disabled = !isSuperAdmin;
                }
                if (admOpt) {
                    admOpt.hidden = !isSuperAdmin;
                    admOpt.disabled = !isSuperAdmin;
                }
                roleSel.classList.toggle('hidden', !isSuperAdmin);
                if (!isSuperAdmin) {
                    roleSel.value = 'member';
                }
                onNewAccRoleChange();
            }
            document.getElementById('newAccRoleFixedMemberBadge')?.classList.toggle('hidden', isSuperAdmin);
            const newAccUserInput = document.getElementById('newAccUsername');
            if (newAccUserInput) {
                newAccUserInput.placeholder = isSuperAdmin
                    ? 'Tên đăng nhập (VD: pt_nam hoặc hv_minh)'
                    : 'Tên đăng nhập học viên (VD: hv_minh)';
            }
            const newAccDispInput = document.getElementById('newAccDisplayName');
            if (newAccDispInput) {
                newAccDispInput.placeholder = isSuperAdmin
                    ? 'Tên hiển thị (VD: PT Nam / Học viên Minh)'
                    : 'Tên hiển thị học viên (VD: Học viên Minh)';
            }

            const visibleProfiles = getVisibleProfilesForCurrentUser();
            const allProfiles = getProfiles();
            assignSelect.innerHTML = '<option value="">-- Gắn cố định với Hồ sơ Học viên --</option>';
            Object.keys(visibleProfiles).forEach(pName => {
                const opt = document.createElement('option');
                opt.value = pName;
                opt.innerText = pName;
                assignSelect.appendChild(opt);
            });

            tbody.innerHTML = '';
            let renderedCount = 0;

            userAccounts.forEach((acc, idx) => {
                // Phương án A: PT chỉ thấy tài khoản Học viên của chính mình
                if (isPtScope && !isAccountOwnedByCurrentPt(acc)) return;
                renderedCount++;

                const isRootAdmin = isRootAdminUsername(acc.username);
                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                const tr = document.createElement('tr');
                const uidText = acc.uid
                    ? `<span class="ml-1.5 text-[10px] font-mono text-slate-400" title="Firebase Auth UID: ${escapeHtmlVi(acc.uid)}">UID:${escapeHtmlVi(String(acc.uid).slice(0, 6))}…</span>`
                    : '';
                const realEmail = (typeof getAccountRealEmail === 'function') ? getAccountRealEmail(acc) : '';
                const emailMetaHtml = realEmail
                    ? `<div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-600 font-normal">
                            <span class="truncate max-w-[180px]" title="${escapeHtmlVi(realEmail)}">${escapeHtmlVi(realEmail)}</span>
                            <button type="button" onclick="editUserAccountEmail(${idx})" class="text-[10px] font-semibold text-orange-600 hover:text-orange-700 underline underline-offset-2 shrink-0" title="Cập nhật email thật">Sửa</button>
                       </div>`
                    : `<div class="mt-0.5 text-[10px] text-slate-400 font-normal">
                            Chưa gắn email · <button type="button" onclick="editUserAccountEmail(${idx})" class="font-semibold text-orange-600 hover:text-orange-700 underline underline-offset-2">Gắn email</button>
                       </div>`;

                const isRevealed = _revealedAccountPasswordIdx.has(idx);
                let pwdDisplay = '';
                if (acc.password) {
                    const safePwd = escapeHtml(acc.password);
                    pwdDisplay = `
                        <div class="inline-flex items-center gap-1">
                            <span class="font-mono text-slate-800">${isRevealed ? safePwd : '••••••••'}</span>
                            <button type="button" onclick="toggleRevealAccountPassword(${idx})" class="text-[11px] px-1 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition" title="${isRevealed ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}">${isRevealed ? '🙈' : '👁️'}</button>
                        </div>
                    `;
                } else if (acc.authManagedByFirebase) {
                    pwdDisplay = `<span class="text-[11px] font-semibold text-emerald-700">Firebase Auth</span>`;
                } else {
                    pwdDisplay = `<span class="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">🔒 Đã xóa MK</span>`;
                }

                let roleBadgeHtml = '';
                if (acc.role === 'admin') {
                    roleBadgeHtml = `<span class="px-2 py-0.5 rounded text-[10px] font-extrabold bg-zinc-900 text-white">👑 Admin</span>`;
                } else if (acc.role === 'pt') {
                    roleBadgeHtml = `<span class="px-2 py-0.5 rounded text-[10px] font-extrabold bg-orange-50 text-orange-700 border border-orange-200">🏋️ PT</span>`;
                } else {
                    roleBadgeHtml = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">👤 Học viên</span>`;
                }

                let assignedProfileCellHtml = '';
                if (acc.role === 'admin') {
                    assignedProfileCellHtml = `<span class="text-xs text-black font-semibold">👑 Toàn quyền (${Object.keys(allProfiles).length} HV)</span>`;
                } else if (acc.role === 'pt') {
                    const ptClientCount = Object.keys(allProfiles).filter(k => String(allProfiles[k]?.ownerPt || defaultRoot).toLowerCase() === acc.username.toLowerCase()).length;
                    assignedProfileCellHtml = `<span class="text-[11px] text-orange-700 font-bold bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-lg">🏋️ Chỉ thấy HV mình tạo (${ptClientCount} HV)</span>`;
                } else {
                    const profileOptions = Object.keys(visibleProfiles).map(pName => {
                        const sel = (acc.assignedProfile === pName) ? 'selected' : '';
                        const safeName = escapeHtmlVi(pName);
                        return `<option value="${safeName}" ${sel}>${safeName}</option>`;
                    }).join('');
                    const ownerPtNote = (isSuperAdmin && acc.ownerPt && String(acc.ownerPt).toLowerCase() !== defaultRoot)
                        ? `<div class="text-[10px] text-sky-700 font-semibold mt-0.5">PT phụ trách: ${escapeHtmlVi(acc.ownerPt)}</div>`
                        : '';
                    assignedProfileCellHtml = `
                        <select onchange="updateAccountAssignedProfile(${idx}, this.value)" class="text-xs font-medium border border-slate-300 rounded-lg px-2 py-1 bg-white text-slate-800 focus:ring-1 focus:ring-zinc-400 max-w-[170px]">
                            <option value="">-- Chọn hồ sơ HV --</option>
                            ${profileOptions}
                        </select>
                        ${ownerPtNote}
                    `;
                }

                const actionButtonsHtml = `
                    <div class="inline-flex items-center justify-end gap-1 flex-wrap">
                        <button type="button" onclick="sendAccountFirebaseResetLink(${idx}, this)" class="px-2.5 py-1.5 min-h-[32px] rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 font-bold text-[10px] transition whitespace-nowrap" title="${realEmail ? `Gửi link đặt lại mật khẩu Firebase tới ${escapeHtmlVi(realEmail)}` : 'Gắn email thật và gửi link đặt lại mật khẩu Firebase'}">📧 Reset MK</button>
                        <button type="button" onclick="editUserAccountPassword(${idx})" class="px-2 py-1.5 min-h-[32px] rounded-lg bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 font-bold text-[10px] transition whitespace-nowrap" title="Đổi mật khẩu mới cho tài khoản này">🔑 Sửa MK</button>
                        ${!isRootAdmin ? `<button type="button" onclick="clearUserAccountPassword(${idx})" class="px-2 py-1.5 min-h-[32px] rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 font-bold text-[10px] transition whitespace-nowrap" title="Xóa mật khẩu hiện tại (tạm khóa đăng nhập cho tới khi cấp MK mới)">🧹 Xóa MK</button>` : ''}
                        ${isRootAdmin
                            ? '<span class="text-[10px] text-slate-400 italic px-1">Admin gốc</span>'
                            : `<button type="button" onclick="deleteUserAccount(${idx})" class="px-2 py-1.5 min-h-[32px] rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[10px] transition whitespace-nowrap" title="Xóa vĩnh viễn tài khoản đăng nhập này">🗑️ Xóa</button>`
                        }
                    </div>
                `;

                tr.innerHTML = `
                    <td class="py-2.5 px-2 font-bold text-slate-800 align-top">
                        <div>${escapeHtmlVi(acc.username)}${uidText}</div>
                        <div class="text-[11px] text-slate-500 font-normal">${escapeHtmlVi(acc.displayName || '')}</div>
                        ${emailMetaHtml}
                    </td>
                    <td class="py-2.5 px-2 align-top">${pwdDisplay}</td>
                    <td class="py-2.5 px-2 align-top">${roleBadgeHtml}</td>
                    <td class="py-2.5 px-2 text-slate-600 font-medium align-top">${assignedProfileCellHtml}</td>
                    <td class="py-2.5 px-2 text-right align-top">${actionButtonsHtml}</td>
                `;
                tbody.appendChild(tr);
            });

            if (renderedCount === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="py-4 text-center text-slate-400 italic">Chưa có tài khoản học viên nào do bạn tạo. Hãy tạo hồ sơ học viên rồi cấp tài khoản ở khung phía trên!</td></tr>`;
            }
        }

        async function updateAccountAssignedProfile(idx, newProfile) {
            if (!isCurrentUserCoachOrAdmin()) {
                showToastNotification('Chỉ Huấn luyện viên (Admin / PT) mới có quyền đổi hồ sơ gắn kèm!', '🔒');
                return;
            }
            const acc = userAccounts[idx];
            if (!acc || !canCurrentUserManageAccount(acc)) {
                showToastNotification('⛔ Bạn chỉ được chỉnh sửa tài khoản học viên thuộc quyền quản lý của mình!', '🔒');
                return;
            }
            if (newProfile) {
                const allProfs = getProfiles();
                if (allProfs[newProfile] && !canCurrentUserAccessProfile(allProfs[newProfile], newProfile)) {
                    showToastNotification('⛔ Bạn không thể gắn hồ sơ thuộc PT khác!', '🔒');
                    renderAccountsTableUI();
                    return;
                }
            }
            acc.assignedProfile = newProfile || '';
            saveUserAccountsSafe();

            if (currentUser && currentUser.username === acc.username) {
                currentUser.assignedProfile = newProfile || '';
                persistCurrentUserSession(currentUser, localStorage.getItem('macro_remember_login_v11') !== 'false');
            }

            showToastNotification(`Đã gắn hồ sơ "${newProfile || 'Tất cả'}" cho tài khoản "${acc.username}"!`, '🔗');

            if (cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                await pushAllDataToCloud(false, { onlyAccounts: true });
            }
        }

        async function checkCloudAccountDuplicateForCoach(username, emailRaw = '') {
            const uLower = String(username || '').trim().toLowerCase();
            const eLower = String(emailRaw || '').trim().toLowerCase();

            const checkList = (list) => {
                if (!Array.isArray(list)) return null;
                if (uLower && list.some(a => a && String(a.username || '').trim().toLowerCase() === uLower)) {
                    return `Tên tài khoản (ID) "${username}" đã tồn tại trên hệ thống — vui lòng chọn ID khác!`;
                }
                if (eLower && list.some(a => a && a.email && String(a.email).trim().toLowerCase() === eLower)) {
                    return `Email "${emailRaw}" đã được sử dụng cho tài khoản khác!`;
                }
                return null;
            };

            const localConflict = checkList(userAccounts);
            if (localConflict) return localConflict;

            // Khi PT tạo tài khoản, kiểm tra thêm toàn bộ danh sách Cloud để không bao giờ trùng ID với Admin hoặc PT khác
            if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof fetchRemoteAccountsOnlyFromFirebase === 'function') {
                try {
                    const remoteAccounts = await fetchRemoteAccountsOnlyFromFirebase();
                    const remoteConflict = checkList(remoteAccounts);
                    if (remoteConflict) return remoteConflict;
                } catch (_e) {}
            }
            return null;
        }

        async function syncMemberProfileToFirebaseUserBranch(uid, accObj, profileObj, createdIdToken = '') {
            if (!uid || !accObj || !profileObj || typeof cloudEndpointUrl === 'undefined' || !cloudEndpointUrl) return false;
            const baseRoot = (typeof getFirebaseBaseRootUrl === 'function') ? getFirebaseBaseRootUrl(cloudEndpointUrl) : '';
            if (!baseRoot) return false;
            const nowTs = Date.now();
            const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
            try {
                const userNodePayload = {
                    uid,
                    username: accObj.username,
                    email: accObj.email || accObj.firebaseEmail || '',
                    displayName: accObj.displayName || accObj.username,
                    role: accObj.role || 'member',
                    ownerPt: accObj.ownerPt || profileObj.ownerPt || defaultRoot,
                    assignedProfile: accObj.assignedProfile || profileObj.clientName || '',
                    clientName: profileObj.clientName || accObj.assignedProfile || '',
                    nutritionUpdatedAt: Number(profileObj.nutritionUpdatedAt) || nowTs,
                    workoutUpdatedAt: Number(profileObj.workoutUpdatedAt) || nowTs,
                    weightLogsUpdatedAt: Number(profileObj.weightLogsUpdatedAt) || nowTs,
                    packageUpdatedAt: Number(profileObj.packageUpdatedAt) || nowTs,
                    nutrition: extractProfileSectionPayload(profileObj, 'nutrition'),
                    workout: extractProfileSectionPayload(profileObj, 'workout'),
                    weightLogs: extractProfileSectionPayload(profileObj, 'weightLogs'),
                    package: extractProfileSectionPayload(profileObj, 'package')
                };
                const authTokenForUserBranch = createdIdToken || (typeof getActiveFirebaseIdToken === 'function' ? getActiveFirebaseIdToken() : '');
                let userBranchUrl = `${baseRoot}/users/${encodeURIComponent(uid)}.json`;
                if (authTokenForUserBranch) {
                    userBranchUrl += `?auth=${encodeURIComponent(authTokenForUserBranch)}`;
                }
                const res = await fetch(userBranchUrl, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userNodePayload)
                });
                return !!(res && res.ok);
            } catch (e) {
                console.warn('[Firebase /users/{uid}] Không thể ghi nhánh riêng ngay lúc tạo:', e);
                return false;
            }
        }

        async function registerPtUidInFirebaseRulesNode(ptUid) {
            if (!ptUid || !isCurrentUserSuperAdmin() || typeof cloudEndpointUrl === 'undefined' || !cloudEndpointUrl) return false;
            const baseRoot = (typeof getFirebaseBaseRootUrl === 'function') ? getFirebaseBaseRootUrl(cloudEndpointUrl) : '';
            if (!baseRoot) return false;
            try {
                const adminToken = (typeof getActiveFirebaseIdToken === 'function') ? getActiveFirebaseIdToken() : '';
                let ptRuleUrl = `${baseRoot}/pts/${encodeURIComponent(ptUid)}.json`;
                if (adminToken) {
                    ptRuleUrl += `?auth=${encodeURIComponent(adminToken)}`;
                }
                const res = await fetch(ptRuleUrl, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(true)
                });
                return !!(res && res.ok);
            } catch (e) {
                console.warn('[Firebase /pts/{uid}] Không thể đăng ký quyền PT:', e);
                return false;
            }
        }

        async function createNewUserAccount() {
            assertPermission('createNewUserAccount');
            const u = document.getElementById('newAccUsername').value.trim();
            const p = document.getElementById('newAccPassword').value.trim();
            const d = document.getElementById('newAccDisplayName').value.trim();
            const emailRaw = (document.getElementById('newAccEmail')?.value || '').trim().toLowerCase();
            let r = document.getElementById('newAccRole').value;
            const prof = document.getElementById('newAccAssignedProfile').value;

            // Bảo vệ phân quyền Phương án A: PT chỉ được phép tạo tài khoản role 'member'
            const isSuperAdmin = isCurrentUserSuperAdmin();
            if (!isSuperAdmin) {
                if (r !== 'member') {
                    showToastNotification('⛔ Chỉ Quản trị viên tổng (Admin) mới được tạo tài khoản PT hoặc Admin!', '🔒');
                    return;
                }
                r = 'member';
            }

            if (!u || !p) return showToastNotification('Vui lòng nhập đầy đủ Tên đăng nhập (ID) và Mật khẩu!', '⚠️');
            if (p.length < 6) return showToastNotification('Mật khẩu nên có tối thiểu 6 ký tự!', '⚠️');
            if (emailRaw) {
                const emailValid = (typeof isValidEmailAddress === 'function') ? isValidEmailAddress(emailRaw) : emailRaw.includes('@');
                if (!emailValid || emailRaw.endsWith('@macropro.app')) {
                    return showToastNotification('⚠️ Email thật không hợp lệ (VD: hocvien@gmail.com)!', '⚠️');
                }
            }
            const duplicateErr = await checkCloudAccountDuplicateForCoach(u, emailRaw);
            if (duplicateErr) {
                return showToastNotification(`⚠️ ${duplicateErr}`, '⚠️');
            }

            const apiKeyInput = document.getElementById('firebaseApiKeyInput');
            if (apiKeyInput && apiKeyInput.value.trim()) {
                firebaseWebApiKey = apiKeyInput.value.trim();
                localStorage.setItem('macro_fb_api_key_v11', firebaseWebApiKey);
            }

            let createdUid = '';
            let createdIdToken = '';
            let createdEmail = '';
            const fbAuthTargetEmail = emailRaw || u;

            // Nếu đã cấu hình Firebase Web API Key -> Tạo tài khoản thật trên Firebase Auth (signUp)
            if (firebaseWebApiKey && firebaseWebApiKey.trim()) {
                try {
                    const signUpRes = await firebaseAuthRestCall('signUp', fbAuthTargetEmail, p, false);
                    createdUid = signUpRes.localId || '';
                    createdIdToken = signUpRes.idToken || '';
                    createdEmail = signUpRes.email || usernameToFirebaseEmail(fbAuthTargetEmail);
                } catch (err) {
                    const code = err.message || '';
                    if (code.includes('EMAIL_EXISTS')) {
                        try {
                            const signInRes = await firebaseAuthRestCall('signInWithPassword', fbAuthTargetEmail, p, false);
                            createdUid = signInRes.localId || '';
                            createdIdToken = signInRes.idToken || '';
                            createdEmail = signInRes.email || usernameToFirebaseEmail(fbAuthTargetEmail);
                        } catch (signInErr) {
                            return showToastNotification(`Tài khoản "${emailRaw || u}" đã tồn tại trên Firebase Auth với mật khẩu khác!`, '❌');
                        }
                    } else if (code.includes('WEAK_PASSWORD')) {
                        return showToastNotification('Mật khẩu quá yếu (Firebase yêu cầu >= 6 ký tự)!', '⚠️');
                    } else {
                        return showToastNotification(`Lỗi tạo tài khoản Firebase Auth: ${code}`, '❌');
                    }
                }
            }

            const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
            const ownerPtUsername = (r === 'member')
                ? (isCurrentUserPtOnly() ? currentUser.username : defaultRoot)
                : '';
            const targetProfileName = (r === 'member') ? (prof || d || u) : '';

            // Nếu là PT tạo học viên, kiểm tra không được chiếm tên hồ sơ của PT/Admin khác
            const profiles = getProfiles();
            if (r === 'member' && targetProfileName && profiles[targetProfileName] && !canCurrentUserAccessProfile(profiles[targetProfileName], targetProfileName)) {
                return showToastNotification(`⛔ Hồ sơ "${targetProfileName}" thuộc PT khác — vui lòng chọn tên khác!`, '🔒');
            }

            const strictAuthNow = (typeof isStrictFirebaseAuthActive === 'function' && isStrictFirebaseAuthActive());
            const newAccountObj = {
                username: u,
                passwordUpdatedAt: Date.now(),
                passwordCleared: false,
                displayName: d || u,
                role: r,
                assignedProfile: targetProfileName
            };
            if (strictAuthNow) {
                newAccountObj.authManagedByFirebase = true;
                newAccountObj.authProtected = true;
            } else {
                newAccountObj.password = p;
            }
            if (emailRaw) newAccountObj.email = emailRaw;
            if (ownerPtUsername) newAccountObj.ownerPt = ownerPtUsername;
            if (createdUid) {
                newAccountObj.uid = createdUid;
                newAccountObj.firebaseEmail = createdEmail || emailRaw;
                newAccountObj.authProtected = true;
            } else if (emailRaw) {
                newAccountObj.firebaseEmail = emailRaw;
            }

            userAccounts.push(newAccountObj);
            saveUserAccountsSafe();

            // Nếu Super Admin tạo tài khoản PT có UID Firebase -> tự động cấp quyền nhánh /pts/{uid}
            if (r === 'pt' && createdUid && isSuperAdmin) {
                await registerPtUidInFirebaseRulesNode(createdUid);
            }

            // Chỉ tạo/gắn hồ sơ học viên khi role === 'member' (KHÔNG tạo hồ sơ giả cho PT/Admin!)
            const nowTs = Date.now();
            if (r === 'member' && targetProfileName) {
                if (!profiles[targetProfileName] && typeof collectCurrentScreenState === 'function') {
                    const freshProf = collectCurrentScreenState();
                    freshProf.clientName = targetProfileName;
                    freshProf.workoutPlan = createEmptyWeeklyWorkoutPlan();
                    freshProf.selectedWorkoutProgramKey = '';
                    freshProf.workoutSplitMode = 'calendar';
                    freshProf.workoutUpdatedAt = nowTs;
                    profiles[targetProfileName] = freshProf;
                }
                if (profiles[targetProfileName]) {
                    profiles[targetProfileName].ownerPt = ownerPtUsername || profiles[targetProfileName].ownerPt || defaultRoot;
                    if (createdUid) profiles[targetProfileName].uid = createdUid;
                    Object.keys(PROFILE_SECTION_KEYS).forEach(sec => {
                        const tsField = SECTION_TS_FIELD[sec];
                        if (!profiles[targetProfileName][tsField]) profiles[targetProfileName][tsField] = nowTs;
                    });
                    saveProfilesSafe(profiles);
                    if (typeof updateProfileDropdown === 'function') updateProfileDropdown();
                }

                // Lưu trực tiếp hồ sơ vào nhánh /users/{uid} trên Firebase Realtime DB
                if (createdUid && profiles[targetProfileName]) {
                    await syncMemberProfileToFirebaseUserBranch(createdUid, newAccountObj, profiles[targetProfileName], createdIdToken);
                }
            }

            document.getElementById('newAccUsername').value = '';
            document.getElementById('newAccPassword').value = '';
            document.getElementById('newAccDisplayName').value = '';
            const newAccEmailEl = document.getElementById('newAccEmail');
            if (newAccEmailEl) newAccEmailEl.value = '';
            renderAccountsTableUI();
            if (typeof updateProfileDropdown === 'function') updateProfileDropdown();
            if (typeof updateSavedProfilesBadges === 'function') updateSavedProfilesBadges();
            if (cloudEndpointUrl) {
                await pushAllDataToCloud(false, { onlyAccounts: true });
                if (r === 'member' && targetProfileName) {
                    await pushAllDataToCloud(false, { onlyCurrentProfile: true, clientName: targetProfileName });
                }
            }

            const roleLabel = r === 'pt' ? 'Huấn luyện viên (PT)' : (r === 'admin' ? 'Quản trị viên (Admin)' : 'Học viên');
            showToastNotification(
                createdUid
                    ? `✅ Đã tạo tài khoản ${roleLabel} "${u}"${emailRaw ? ` (${emailRaw})` : ''} — Firebase Auth UID: ${createdUid.slice(0, 6)}…!`
                    : `✅ Đã tạo tài khoản ${roleLabel} "${u}"${emailRaw ? ` (${emailRaw})` : ''} thành công!`,
                r === 'pt' ? '🏋️' : '✅'
            );
        }

        function deleteUserAccount(idx) {
            assertPermission('deleteUserAccount');
            const acc = userAccounts[idx];
            if (!acc || isRootAdminUsername(acc.username)) return;
            if (!canCurrentUserManageAccount(acc)) {
                showToastNotification('⛔ Bạn chỉ được xóa tài khoản học viên thuộc quyền quản lý của mình!', '🔒');
                return;
            }
            openConfirmModal('delete_user_account', idx);
        }

        // =========================================================================
        // LUỒNG THÊM HỌC VIÊN NHANH 3 BƯỚC CHO PT (QUICK ONBOARDING - PHASE 1)
        // =========================================================================
        let _quickOnboardUsernameManuallyEdited = false;

        function slugifyVietnameseUsername(rawName) {
            return String(rawName || '')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/đ/gi, 'd')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '_')
                .replace(/^_+|_+$/g, '')
                .slice(0, 20);
        }

        function generateQuickOnboardPassword() {
            const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
            let out = '';
            for (let i = 0; i < 8; i++) {
                out += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return out;
        }

        function openQuickOnboardClientModal() {
            if (!isCurrentUserCoachOrAdmin()) {
                return showToastNotification('🔒 Chỉ PT / Admin mới có quyền thêm học viên mới!', '🔒');
            }
            const modal = document.getElementById('modalQuickOnboardClient');
            if (!modal) return;
            _quickOnboardUsernameManuallyEdited = false;

            const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
            setVal('qoClientName', '');
            setVal('qoGender', 'male');
            setVal('qoAge', '28');
            setVal('qoHeight', '170');
            setVal('qoWeight', '70');
            setVal('qoGoal', '-300');
            setVal('qoWorkoutTpl', 'ul');
            setVal('qoPackageSessions', '24');
            setVal('qoUsername', '');
            setVal('qoPassword', generateQuickOnboardPassword());

            const chkAcc = document.getElementById('qoCreateAccountToggle');
            if (chkAcc) chkAcc.checked = true;
            toggleQuickOnboardAccountFields();

            const errBox = document.getElementById('qoErrorMsg');
            if (errBox) { errBox.classList.add('hidden'); errBox.textContent = ''; }
            document.getElementById('quickOnboardFormSection')?.classList.remove('hidden');
            document.getElementById('quickOnboardResultSection')?.classList.add('hidden');
            modal.classList.remove('hidden');
            setTimeout(() => { try { document.getElementById('qoClientName')?.focus(); } catch (_e) {} }, 60);
        }

        function closeQuickOnboardClientModal() {
            document.getElementById('modalQuickOnboardClient')?.classList.add('hidden');
        }

        function toggleQuickOnboardAccountFields() {
            const enabled = !!document.getElementById('qoCreateAccountToggle')?.checked;
            document.getElementById('qoAccountFieldsWrap')?.classList.toggle('hidden', !enabled);
        }

        function onQuickOnboardNameInput() {
            if (_quickOnboardUsernameManuallyEdited) return;
            const nameVal = document.getElementById('qoClientName')?.value || '';
            const slug = slugifyVietnameseUsername(nameVal);
            const uEl = document.getElementById('qoUsername');
            if (uEl) uEl.value = slug ? `hv_${slug}` : '';
        }

        function onQuickOnboardUsernameInput() {
            _quickOnboardUsernameManuallyEdited = true;
        }

        function buildQuickOnboardInviteUrl() {
            const baseUrl = (typeof window !== 'undefined' && window.location && window.location.href)
                ? window.location.href.split('?')[0]
                : '';
            if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl) {
                return `${baseUrl}?cloud=${encodeURIComponent(cloudEndpointUrl)}`;
            }
            return baseUrl;
        }

        async function submitQuickOnboardClient(event) {
            if (event && typeof event.preventDefault === 'function') event.preventDefault();
            assertPermission('createNewUserAccount');

            const showErr = (msg) => {
                const errBox = document.getElementById('qoErrorMsg');
                if (errBox) {
                    errBox.textContent = msg;
                    errBox.classList.remove('hidden');
                }
            };

            const clientName = (document.getElementById('qoClientName')?.value || '').trim();
            if (!clientName) return showErr('Vui lòng nhập tên học viên!');

            const existingProfiles = (typeof getProfiles === 'function') ? getProfiles() : {};
            if (existingProfiles[clientName] && !canCurrentUserAccessProfile(existingProfiles[clientName], clientName)) {
                return showErr(`Hồ sơ "${clientName}" thuộc PT khác — vui lòng thêm ký hiệu phân biệt (VD: ${clientName} - Sáng).`);
            }

            const gender = document.getElementById('qoGender')?.value === 'female' ? 'female' : 'male';
            const age = Math.max(12, Math.min(90, parseInt(document.getElementById('qoAge')?.value, 10) || 28));
            const height = Math.max(120, Math.min(220, parseFloat(document.getElementById('qoHeight')?.value) || 170));
            const weight = Math.max(30, Math.min(200, parseFloat(document.getElementById('qoWeight')?.value) || 70));
            const goalVal = String(document.getElementById('qoGoal')?.value || '-300');
            const workoutTpl = String(document.getElementById('qoWorkoutTpl')?.value || 'ul');
            const totalSessions = Math.max(1, parseInt(document.getElementById('qoPackageSessions')?.value, 10) || 24);
            const createAccount = !!document.getElementById('qoCreateAccountToggle')?.checked;
            const username = (document.getElementById('qoUsername')?.value || '').trim().replace(/\s+/g, '');
            const password = (document.getElementById('qoPassword')?.value || '').trim();

            if (createAccount) {
                if (!username) return showErr('Vui lòng nhập Tên đăng nhập cho học viên (hoặc bỏ tích tạo tài khoản).');
                if (password.length < 6) return showErr('Mật khẩu học viên cần tối thiểu 6 ký tự.');
                const dupErr = await checkCloudAccountDuplicateForCoach(username, '');
                if (dupErr) {
                    return showErr(dupErr);
                }
            }

            const errBox = document.getElementById('qoErrorMsg');
            if (errBox) errBox.classList.add('hidden');

            // 1. Nạp thông số vào form hiện tại và áp preset Macro + Lịch tập chuẩn
            const setField = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
            if (typeof clearActiveProfileSelection === 'function') clearActiveProfileSelection({ clearStorage: false });
            setField('clientName', clientName);
            setField('gender', gender);
            setField('age', String(age));
            setField('height', String(height));
            setField('weight', String(weight));
            const goalNum = parseFloat(goalVal) || 0;
            const targetW = goalNum < 0 ? Math.max(40, +(weight - 4).toFixed(1)) : (goalNum > 0 ? +(weight + 3).toFixed(1) : weight);
            setField('targetWeight', String(targetW));
            setField('goal', goalVal);
            setField('activity', workoutTpl === 'fullbody' ? '1.375' : (workoutTpl === 'ppl' ? '1.725' : '1.55'));
            setField('ptPkgUsedSessions', '0');
            setField('ptPkgTotalSessions', String(totalSessions));
            const todayIso = new Date().toISOString().slice(0, 10);
            setField('ptPkgStartDate', todayIso);
            if (typeof onPtPackageFieldInput === 'function') onPtPackageFieldInput();

            if (typeof applyWorkoutTemplate === 'function') applyWorkoutTemplate(workoutTpl);
            if (typeof calculateAll === 'function') calculateAll();
            if (typeof saveProfile === 'function') {
                await saveProfile();
            }

            // 2. Tạo tài khoản đăng nhập cho học viên nếu PT chọn
            let accountCreatedOk = false;
            if (createAccount) {
                let createdUid = '';
                let createdIdToken = '';
                let createdEmail = '';
                const hasFirebaseApiKey = !!(typeof firebaseWebApiKey === 'string' && firebaseWebApiKey.trim());
                if (hasFirebaseApiKey && typeof firebaseAuthRestCall === 'function') {
                    try {
                        const fbRes = await firebaseAuthRestCall('signUp', username, password, false);
                        createdUid = fbRes.localId || '';
                        createdIdToken = fbRes.idToken || '';
                        createdEmail = fbRes.email || usernameToFirebaseEmail(username);
                    } catch (err) {
                        const code = err?.message || '';
                        if (!code.includes('EMAIL_EXISTS')) {
                            showToastNotification(`⚠️ Đã lưu hồ sơ nhưng chưa tạo được Firebase Auth: ${code}`, '⚠️');
                        }
                    }
                }

                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                const ownerPtUsername = isCurrentUserPtOnly() ? currentUser.username : defaultRoot;
                const strictAuthNow = (typeof isStrictFirebaseAuthActive === 'function' && isStrictFirebaseAuthActive());
                const accObj = {
                    username,
                    passwordUpdatedAt: Date.now(),
                    passwordCleared: false,
                    displayName: clientName,
                    role: 'member',
                    assignedProfile: clientName,
                    ownerPt: ownerPtUsername
                };
                if (strictAuthNow) {
                    accObj.authManagedByFirebase = true;
                    accObj.authProtected = true;
                } else {
                    accObj.password = password;
                }
                if (createdUid) {
                    accObj.uid = createdUid;
                    accObj.firebaseEmail = createdEmail;
                    accObj.authProtected = true;
                }
                userAccounts.push(accObj);
                saveUserAccountsSafe();

                const allProfilesAfter = getProfiles();
                if (allProfilesAfter[clientName]) {
                    allProfilesAfter[clientName].ownerPt = ownerPtUsername;
                    if (createdUid) allProfilesAfter[clientName].uid = createdUid;
                    saveProfilesSafe(allProfilesAfter);
                }

                if (createdUid && allProfilesAfter[clientName]) {
                    await syncMemberProfileToFirebaseUserBranch(createdUid, accObj, allProfilesAfter[clientName], createdIdToken);
                }

                if (typeof renderAccountsTableUI === 'function') renderAccountsTableUI();
                if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                    Promise.resolve()
                        .then(() => pushAllDataToCloud(false, { onlyAccounts: true }))
                        .then(() => pushAllDataToCloud(false, { onlyCurrentProfile: true, clientName }))
                        .catch(() => {});
                }
                accountCreatedOk = true;
            }

            // 3. Tạo tin nhắn bàn giao gửi Zalo 1 chạm
            const brandName = (typeof getBrandAppName === 'function') ? getBrandAppName() : 'Macro & Workout Pro';
            const coachSig = (typeof getBrandCoachSignature === 'function') ? getBrandCoachSignature() : brandName;
            const inviteUrl = buildQuickOnboardInviteUrl();
            const goalLabelMap = {
                '-500': 'Siết cơ / Giảm mỡ nhanh',
                '-300': 'Giảm mỡ tiêu chuẩn',
                '0': 'Giữ cân / Tái cấu trúc cơ thể',
                '300': 'Tăng cơ nạc',
                '500': 'Tăng cân / Xả cơ'
            };
            const tplLabelMap = {
                'fullbody': 'Full Body 3 buổi/tuần',
                'ul': 'Upper / Lower 4 buổi/tuần',
                'ppl': 'Push / Pull / Legs 5-6 buổi/tuần',
                'cbum_pb_fst7_4d': 'CBum Powerbuilding x FST-7 (4 Buổi/Tuần)'
            };
            const welcomeLines = [
                `👋 Chào ${clientName}! Mình đã thiết lập xong lộ trình tập & thực đơn trên ${brandName}:`,
                `🎯 Mục tiêu: ${goalLabelMap[goalVal] || 'Cá nhân hóa'} • Lịch tập: ${tplLabelMap[workoutTpl] || workoutTpl} • Gói: ${totalSessions} buổi`,
                `🔗 Mở app tại đây: ${inviteUrl}`,
                ...(accountCreatedOk ? [
                    `👤 Tài khoản: ${username}`,
                    `🔑 Mật khẩu: ${password}`
                ] : []),
                `📲 Mẹo nhỏ: Mở link bằng Safari (iPhone) hoặc Chrome (Android) ➔ chọn "Thêm vào Màn hình chính" để dùng như app thật & xem offline ở phòng gym nhé!`,
                `— ${coachSig}`
            ];

            const msgEl = document.getElementById('quickOnboardZaloMessage');
            if (msgEl) msgEl.value = welcomeLines.join('\n');
            const summaryEl = document.getElementById('quickOnboardResultSummary');
            if (summaryEl) {
                summaryEl.textContent = accountCreatedOk
                    ? `Đã tạo hồ sơ "${clientName}" + tài khoản "${username}" (${totalSessions} buổi).`
                    : `Đã tạo hồ sơ "${clientName}" (${totalSessions} buổi).`;
            }

            document.getElementById('quickOnboardFormSection')?.classList.add('hidden');
            document.getElementById('quickOnboardResultSection')?.classList.remove('hidden');
            if (typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
            showToastNotification(`✅ Đã khởi tạo nhanh học viên "${clientName}"!`, '🚀');
        }

        function copyQuickOnboardWelcomeMessage() {
            const txt = document.getElementById('quickOnboardZaloMessage')?.value || '';
            if (!txt) return;
            if (typeof copyTextSafe === 'function') {
                copyTextSafe(txt, '📋 Đã sao chép tin nhắn chào mừng! Dán ngay vào Zalo gửi học viên.');
            }
        }


