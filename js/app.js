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
        function canCurrentUserAccessProfile(profileObj, profileName = '') {
            if (!currentUser) return false;
            if (currentUser.actualRole === 'admin') return true;
            if (currentUser.actualRole === 'pt') {
                if (!profileObj || typeof profileObj !== 'object') return false;
                const owner = String(profileObj.ownerPt || 'cuong8000').trim().toLowerCase();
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
        // 2. ENGINE ĐỒNG BỘ ĐÁM MÂY (FIREBASE REALTIME DB / GOOGLE APPS SCRIPT)
        // =========================================================================
        function ensureDefaultAccountsIntegrity(options = {}) {
            if (!Array.isArray(userAccounts)) userAccounts = [];
            const isCloudConfigured = !!(typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && String(cloudEndpointUrl).trim());
            const isInitialCloudDone = !!(typeof hasCompletedInitialCloudFetch !== 'undefined' && hasCompletedInitialCloudFetch);
            const allowSeedSample = options.allowSeedSample !== undefined
                ? !!options.allowSeedSample
                : (!isCloudConfigured);

            const adminIdx = userAccounts.findIndex(a => a && a.username === 'cuong8000');
            if (adminIdx === -1) {
                userAccounts.unshift({
                    username: 'cuong8000',
                    password: 'cuong8001a',
                    displayName: 'Admin Mạnh Cường',
                    role: 'admin',
                    assignedProfile: ''
                });
            } else {
                // Chỉ điền mật khẩu mặc định cho Admin nếu hoàn toàn chưa có mật khẩu và chưa từng bị xóa chủ động
                if (!firebaseWebApiKey && !userAccounts[adminIdx].password && userAccounts[adminIdx].passwordCleared !== true) {
                    userAccounts[adminIdx].password = 'cuong8001a';
                }
                userAccounts[adminIdx].role = 'admin';
            }

            // TUYỆT ĐỐI không tự động nạp tài khoản mẫu hocvien01 khi đang dùng Cloud trước khi initial fetch hoàn tất
            if (allowSeedSample && (!isCloudConfigured || isInitialCloudDone) && userAccounts.length === 1) {
                userAccounts.push({
                    username: 'hocvien01',
                    password: '123456',
                    displayName: 'Học viên Minh',
                    role: 'member',
                    assignedProfile: '',
                    ownerPt: 'cuong8000'
                });
            }
            saveUserAccountsSafe();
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
                }
            } catch (e) {}
        }

        function initAuthAndPermissions() {
            const savedAcc = localStorage.getItem('macro_accounts_v11') || localStorage.getItem('macro_accounts_v10');
            if (savedAcc) {
                try { userAccounts = JSON.parse(savedAcc); } catch (e) { userAccounts = []; }
            }
            ensureDefaultAccountsIntegrity();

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
                : (unameNorm === 'cuong8000' && hasFbAuthSession ? 'admin' : 'member');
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
            const safeLabel = activeName.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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
                const safeHtml = name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                const safeJs = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                return `
                    <button type="button" onclick="selectStudentFromQuickPicker('${safeJs}')" class="w-full text-left p-2.5 rounded-xl border ${isSelected ? 'border-orange-500 bg-orange-50/70' : 'border-slate-200 bg-white hover:bg-slate-50'} transition flex items-center justify-between gap-2 min-h-[44px]">
                        <div class="min-w-0">
                            <div class="text-xs sm:text-sm font-extrabold text-slate-900 truncate flex items-center gap-1.5">
                                <span>${isSelected ? '✅' : '👤'}</span>
                                <span class="truncate">${safeHtml}</span>
                            </div>
                            <div class="text-[11px] text-slate-500 mt-0.5">${p.weight ? `${p.weight}kg` : '--kg'} • ${p.gender === 'female' ? 'Nữ' : 'Nam'}${p.age ? ` • ${p.age}t` : ''}</div>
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
            if (typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
            if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();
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
                nameInput.value = (currentName === 'cuong8000') ? '' : currentName;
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

            let fbAuthResult = null;
            if (activeApiKey) {
                try {
                    fbAuthResult = await firebaseAuthRestCall('signInWithPassword', u, p);
                } catch (authErr) {
                    // Nếu tài khoản đã có trong danh sách local (VD: Admin gốc cuong8000 lần đầu bật API Key) và lỗi EMAIL_NOT_FOUND, tự động đăng ký lên Firebase Auth
                    const localPreMatch = userAccounts.find(acc => acc.username.toLowerCase() === u.toLowerCase() && acc.password === p);
                    if (localPreMatch && (authErr.code === 'EMAIL_NOT_FOUND' || String(authErr.message).includes('EMAIL_NOT_FOUND'))) {
                        try {
                            fbAuthResult = await firebaseAuthRestCall('signUp', u, p);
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
            let existingByUser = userAccounts.find(acc => acc && acc.username && acc.username.toLowerCase() === u.toLowerCase());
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
                    existingByUser = userAccounts.find(acc => acc && acc.username && acc.username.toLowerCase() === u.toLowerCase());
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
            let found = userAccounts.find(acc => acc && acc.username && acc.username.toLowerCase() === u.toLowerCase() && ((fbAuthResult && fbAuthResult.idToken) || (!strictAuthNow && acc.password && acc.password === p)));
            if (!found && fbAuthResult && fbAuthResult.idToken) {
                const inferredRole = (u.toLowerCase() === 'cuong8000') ? 'admin' : 'member';
                found = {
                    username: u,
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

            // Phương án A: Ẩn toàn bộ khối hệ thống (Cloud, Audit, RBAC, Backup, Xóa sạch) khỏi PT; chỉ mở rộng #cardAccountsManager gọn cho PT
            document.getElementById('cardCloudSync')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('cardAuditLogs')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('cardPermissionsMatrix')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('cardAdminEmergencyBackup')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('btnDataManagerDeleteAll')?.classList.toggle('hidden', !isEffectiveSuperAdminView);
            document.getElementById('btnDataManagerFactoryReset')?.classList.toggle('hidden', !isEffectiveSuperAdminView);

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
            const safeNote = (deloadActive ? 'Deload RPE 6' : (raw || 'RPE 8')).replace(/'/g, "\\'");
            return `<button type="button" onclick="openTermTooltip(event, 'RPE', '${safeNote}')" class="rpe-explain-chip mt-1 no-print" title="Chạm để xem giải thích ${label} bằng ngôn ngữ dễ hiểu">
                <span>ⓘ ${label} là gì?</span>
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
                ? `<button type="button" onclick="switchMainTab('nutrition'); document.getElementById('friendlyNutritionControlPanel')?.scrollIntoView({behavior:'smooth'});" class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition" title="Chạm để bật/tắt tùy chọn Supplement">💊 ${activeSuppsToday.map(k => (typeof SUPPLEMENT_TAGS_META === 'object' && SUPPLEMENT_TAGS_META[k]) ? SUPPLEMENT_TAGS_META[k].short : '').filter(Boolean).join(' • ')}</button>`
                : `<button type="button" onclick="switchMainTab('nutrition'); document.getElementById('friendlyNutritionControlPanel')?.scrollIntoView({behavior:'smooth'});" class="px-2 py-0.5 rounded-lg text-[10px] font-bold border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition" title="Đang ăn 100% thức ăn tự nhiên — chạm nếu muốn thêm tùy chọn TPBS">🥗 100% Thức ăn thật</button>`;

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
                                Mục tiêu ngày: ${targetCal} kcal • ${proG}g Đạm
                            </span>
                        </div>
                    </div>

                    ${upcomingMeal ? `
                    <div class="bg-zinc-50 border ${allMealsDoneToday ? 'border-emerald-300 bg-emerald-50/40' : 'border-zinc-200'} rounded-xl p-3 space-y-2 text-xs">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <strong class="text-black font-extrabold">${allMealsDoneToday ? '🎉 Đã hoàn thành 100% thực đơn hôm nay!' : upcomingMeal.title}</strong>
                            <span class="bg-zinc-900 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md">${(typeof isFriendlyMealMode !== 'undefined' && isFriendlyMealMode) ? `~${upcomingMeal.cal} kcal • ${upcomingMeal.pro}g Đạm` : `~${upcomingMeal.cal} kcal (${upcomingMeal.pro}P • ${upcomingMeal.carb}C • ${upcomingMeal.fat}F)`}</span>
                        </div>
                        ${(typeof isFriendlyMealMode !== 'undefined' && isFriendlyMealMode && upcomingMeal.dishSuggestion) ? `
                        <div class="bg-orange-50/70 border border-orange-200 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-700">
                            <strong class="text-orange-800">🍽️ Gợi ý:</strong> ${upcomingMeal.dishSuggestion.dish}
                        </div>
                        ` : ''}
                        ${isHouseholdPortionMode && upcomingMeal.householdSummary ? `
                        <div class="bg-zinc-100 border border-zinc-300 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold text-black">
                            ✋ ${upcomingMeal.householdSummary}
                        </div>
                        ` : ''}
                        <ul class="space-y-1 text-slate-700">
                            ${upcomingMeal.items.map(it => `<li>${it}</li>`).join('')}
                        </ul>
                        ${Array.isArray(upcomingMeal.supplements) && upcomingMeal.supplements.length > 0 ? `
                        <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/80">
                            <span class="text-[10px] font-extrabold text-slate-500 uppercase">💊 Bổ sung:</span>
                            ${upcomingMeal.supplements.map(s => `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${s.badgeClass}">${s.displayLabel}</span>`).join('')}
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
                            <button type="button" onclick="switchMainTab('nutrition'); document.getElementById('detailsSocialMealCompensator')?.setAttribute('open', 'open'); document.getElementById('detailsSocialMealCompensator')?.scrollIntoView({behavior:'smooth'});" class="px-2.5 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold rounded-xl transition text-xs" title="Bù trừ khi hôm nay lỡ ăn Phở, Cơm tấm, Trà sữa...">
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
                                <span class="text-xs font-extrabold text-slate-900">${wkMeta.dayLabel} • ${wkMeta.plan.title || 'Buổi tập trong ngày'}</span>
                                ${isDeloadWeek ? '<span class="bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded">🌿 Deload RPE 6</span>' : ''}
                                ${(typeof isExpressWorkoutMode !== 'undefined' && isExpressWorkoutMode) ? '<span class="bg-orange-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded">⚡ Express 30p</span>' : ''}
                                ${todayEstDurationMin > 0 ? `<span class="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-extrabold px-2 py-0.5 rounded">⏱️ ~${todayEstDurationMin} phút</span>` : ''}
                            </div>
                            <p class="text-[11px] text-slate-500 mt-0.5">
                                Gồm <strong>${exItems.length} bài tập</strong> (${doneSetsToday}/${totalSetsToday} hiệp hoàn thành) • Chạm vào <strong>ⓘ RPE</strong> để hiểu cảm giác chọn mức tạ chuẩn.
                            </p>
                        </div>

                        <!-- NÚT HÀNH ĐỘNG CHÍNH: BẮT ĐẦU BUỔI TẬP HÔM NAY (THỨ X) -->
                        <button type="button" onclick="startTodayWorkoutFromActionCard('${wkMeta.dayKey}')" class="w-full sm:w-auto px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-2xl shadow-md text-xs sm:text-sm flex items-center justify-center gap-2 transition active:scale-95">
                            <span>🔥 Bắt đầu buổi tập hôm nay (${wkMeta.dayLabel})</span>
                        </button>
                    </div>

                    ${exItems.length > 0 ? `
                    <div class="flex flex-wrap gap-1.5 pt-1">
                        ${exItems.slice(0, 6).map((ex, i) => `
                            <div class="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-[11px]">
                                <span class="font-extrabold text-orange-600">#${i + 1}</span>
                                ${typeof buildEquipmentBadgeHtml === 'function' ? buildEquipmentBadgeHtml(ex, true) : ''}
                                <span class="font-bold text-slate-800 truncate max-w-[165px]">${ex.name.split('(')[0].trim()}</span>
                                <span class="text-slate-500 font-semibold">${getDeloadEffectiveSets(ex.sets)}×${ex.reps}</span>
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
                        ${coachNote.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')}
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
            const isTrueAdmin = !!(currentUser && currentUser.actualRole === 'admin');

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
                    // Chỉ hiện nút chuyển góc nhìn trong Menu khi đang ở góc nhìn Admin thật
                    el.classList.toggle('hidden', isMemberMode || !isTrueAdmin);
                } else {
                    el.classList.toggle('hidden', isMemberMode);
                }
            });

            // Nút nhỏ quay lại Admin chỉ hiện khi Admin đang xem thử giao diện Học viên
            const exitDemoBtn = document.getElementById('btnExitMemberDemoPreview');
            if (exitDemoBtn) {
                exitDemoBtn.classList.toggle('hidden', !(isMemberMode && isTrueAdmin));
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
                if (prof && String(prof.ownerPt || 'cuong8000').trim().toLowerCase() === myPt) return true;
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
                    acc.password = newPwd;
                    acc.passwordCleared = false;
                    acc.passwordUpdatedAt = Date.now();
                    saveUserAccountsSafe();
                    if (currentUser && currentUser.username.toLowerCase() === acc.username.toLowerCase()) {
                        persistCurrentUserSession(currentUser, localStorage.getItem('macro_remember_login_v11') !== 'false');
                    }

                    // Nếu đang đăng nhập Firebase Auth bằng đúng tài khoản này -> gọi API đổi mật khẩu thật trên Firebase Auth
                    const activeToken = (typeof getActiveFirebaseIdToken === 'function') ? getActiveFirebaseIdToken() : '';
                    if (firebaseWebApiKey && activeToken && currentUser && currentUser.username.toLowerCase() === acc.username.toLowerCase()) {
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
            if (acc.username === 'cuong8000') {
                showToastNotification('🔒 Không thể xóa trắng mật khẩu của Admin gốc! Hãy dùng nút "🔑 Sửa MK" để đổi mật khẩu mới.', '🔒');
                return;
            }
            if (!canCurrentUserManageAccount(acc)) {
                showToastNotification('⛔ Bạn không có quyền xóa mật khẩu của tài khoản này!', '🔒');
                return;
            }
            openConfirmModal('clear_account_password', idx);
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
                    ? 'Bạn chỉ xem và quản lý tài khoản đăng nhập cho các học viên do chính mình tạo hồ sơ (có thể sửa/xóa mật khẩu bất cứ lúc nào).'
                    : 'Tạo tài khoản Học viên / PT riêng (mỗi PT chỉ thấy học viên mình tạo), sửa hoặc xóa mật khẩu trực tiếp và đồng bộ Cloud.';
            }
            if (boxTitleEl) {
                boxTitleEl.innerText = isPtScope
                    ? '+ Tạo tài khoản đăng nhập cho Học viên của tôi'
                    : '+ Tạo tài khoản mới (Học viên / PT / Admin)';
            }
            if (roleSel) {
                const ptOpt = roleSel.querySelector('option[value="pt"]');
                const admOpt = roleSel.querySelector('option[value="admin"]');
                if (ptOpt) ptOpt.hidden = !isSuperAdmin;
                if (admOpt) admOpt.hidden = !isSuperAdmin;
                if (!isSuperAdmin && roleSel.value !== 'member') {
                    roleSel.value = 'member';
                }
                onNewAccRoleChange();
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

                const isRootAdmin = acc.username === 'cuong8000';
                const tr = document.createElement('tr');
                const uidBadge = acc.uid
                    ? `<span class="inline-block ml-1 px-1.5 py-0.5 rounded bg-zinc-50 text-black border border-zinc-200 font-mono text-[9px]" title="Firebase Auth UID: ${acc.uid}">UID:${String(acc.uid).slice(0, 6)}…</span>`
                    : '';

                const isRevealed = _revealedAccountPasswordIdx.has(idx);
                let pwdDisplay = '';
                if (acc.password) {
                    const safePwd = String(acc.password).replace(/</g, '&lt;').replace(/>/g, '&gt;');
                    pwdDisplay = `
                        <div class="inline-flex items-center gap-1">
                            <span class="font-mono text-slate-800">${isRevealed ? safePwd : '••••••••'}</span>
                            <button type="button" onclick="toggleRevealAccountPassword(${idx})" class="text-[11px] px-1 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 transition" title="${isRevealed ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}">${isRevealed ? '🙈' : '👁️'}</button>
                        </div>
                    `;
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
                    const ptClientCount = Object.keys(allProfiles).filter(k => String(allProfiles[k]?.ownerPt || 'cuong8000').toLowerCase() === acc.username.toLowerCase()).length;
                    assignedProfileCellHtml = `<span class="text-[11px] text-orange-700 font-bold bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-lg">🏋️ Chỉ thấy HV mình tạo (${ptClientCount} HV)</span>`;
                } else {
                    const profileOptions = Object.keys(visibleProfiles).map(pName => {
                        const sel = (acc.assignedProfile === pName) ? 'selected' : '';
                        const safeName = escapeHtmlVi(pName);
                        return `<option value="${safeName}" ${sel}>${safeName}</option>`;
                    }).join('');
                    const ownerPtNote = (isSuperAdmin && acc.ownerPt && acc.ownerPt !== 'cuong8000')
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
                        <button type="button" onclick="editUserAccountPassword(${idx})" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 font-bold text-[10px] transition" title="Đổi mật khẩu mới cho tài khoản này">🔑 Sửa MK</button>
                        ${!isRootAdmin ? `<button type="button" onclick="clearUserAccountPassword(${idx})" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 font-bold text-[10px] transition" title="Xóa mật khẩu hiện tại (tạm khóa đăng nhập cho tới khi cấp MK mới)">🧹 Xóa MK</button>` : ''}
                        ${isRootAdmin
                            ? '<span class="text-[10px] text-slate-400 italic px-1">Admin gốc</span>'
                            : `<button type="button" onclick="deleteUserAccount(${idx})" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[10px] transition" title="Xóa vĩnh viễn tài khoản đăng nhập này">🗑️ Xóa</button>`
                        }
                    </div>
                `;

                tr.innerHTML = `
                    <td class="py-2 px-2 font-bold text-slate-800">${escapeHtmlVi(acc.username)}${uidBadge} <div class="text-[10px] text-slate-400 font-normal">${escapeHtmlVi(acc.displayName || '')}</div></td>
                    <td class="py-2 px-2">${pwdDisplay}</td>
                    <td class="py-2 px-2">${roleBadgeHtml}</td>
                    <td class="py-2 px-2 text-slate-600 font-medium">${assignedProfileCellHtml}</td>
                    <td class="py-2 px-2 text-right">${actionButtonsHtml}</td>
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

        async function createNewUserAccount() {
            assertPermission('createNewUserAccount');
            const u = document.getElementById('newAccUsername').value.trim();
            const p = document.getElementById('newAccPassword').value.trim();
            const d = document.getElementById('newAccDisplayName').value.trim();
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
            if (userAccounts.some(a => a.username.toLowerCase() === u.toLowerCase())) {
                return showToastNotification('Tên tài khoản (ID) này đã tồn tại!', '⚠️');
            }

            const apiKeyInput = document.getElementById('firebaseApiKeyInput');
            if (apiKeyInput && apiKeyInput.value.trim()) {
                firebaseWebApiKey = apiKeyInput.value.trim();
                localStorage.setItem('macro_fb_api_key_v11', firebaseWebApiKey);
            }

            let createdUid = '';
            let createdIdToken = '';
            let createdEmail = '';

            // Nếu đã cấu hình Firebase Web API Key -> Tạo tài khoản thật trên Firebase Auth (signUp)
            if (firebaseWebApiKey && firebaseWebApiKey.trim()) {
                try {
                    const signUpRes = await firebaseAuthRestCall('signUp', u, p, false);
                    createdUid = signUpRes.localId || '';
                    createdIdToken = signUpRes.idToken || '';
                    createdEmail = signUpRes.email || usernameToFirebaseEmail(u);
                } catch (err) {
                    const code = err.message || '';
                    if (code.includes('EMAIL_EXISTS')) {
                        try {
                            const signInRes = await firebaseAuthRestCall('signInWithPassword', u, p, false);
                            createdUid = signInRes.localId || '';
                            createdIdToken = signInRes.idToken || '';
                            createdEmail = signInRes.email || usernameToFirebaseEmail(u);
                        } catch (signInErr) {
                            return showToastNotification(`Tài khoản "${u}" đã tồn tại trên Firebase Auth với mật khẩu khác!`, '❌');
                        }
                    } else if (code.includes('WEAK_PASSWORD')) {
                        return showToastNotification('Mật khẩu quá yếu (Firebase yêu cầu >= 6 ký tự)!', '⚠️');
                    } else {
                        return showToastNotification(`Lỗi tạo tài khoản Firebase Auth: ${code}`, '❌');
                    }
                }
            }

            const ownerPtUsername = (r === 'member')
                ? (isCurrentUserPtOnly() ? currentUser.username : 'cuong8000')
                : '';
            const targetProfileName = (r === 'member') ? (prof || d || u) : '';

            // Nếu là PT tạo học viên, kiểm tra không được chiếm tên hồ sơ của PT/Admin khác
            const profiles = getProfiles();
            if (r === 'member' && targetProfileName && profiles[targetProfileName] && !canCurrentUserAccessProfile(profiles[targetProfileName], targetProfileName)) {
                return showToastNotification(`⛔ Hồ sơ "${targetProfileName}" thuộc PT khác — vui lòng chọn tên khác!`, '🔒');
            }

            const newAccountObj = {
                username: u,
                password: p,
                passwordUpdatedAt: Date.now(),
                passwordCleared: false,
                displayName: d || u,
                role: r,
                assignedProfile: targetProfileName
            };
            if (ownerPtUsername) newAccountObj.ownerPt = ownerPtUsername;
            if (createdUid) {
                newAccountObj.uid = createdUid;
                newAccountObj.firebaseEmail = createdEmail;
            }

            userAccounts.push(newAccountObj);
            saveUserAccountsSafe();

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
                    profiles[targetProfileName].ownerPt = ownerPtUsername || profiles[targetProfileName].ownerPt || 'cuong8000';
                    if (createdUid) profiles[targetProfileName].uid = createdUid;
                    Object.keys(PROFILE_SECTION_KEYS).forEach(sec => {
                        const tsField = SECTION_TS_FIELD[sec];
                        if (!profiles[targetProfileName][tsField]) profiles[targetProfileName][tsField] = nowTs;
                    });
                    saveProfilesSafe(profiles);
                    if (typeof updateProfileDropdown === 'function') updateProfileDropdown();
                }

                // Lưu trực tiếp hồ sơ vào nhánh /users/{uid} trên Firebase Realtime DB
                const baseRoot = getFirebaseBaseRootUrl(cloudEndpointUrl);
                if (baseRoot && createdUid && profiles[targetProfileName]) {
                    try {
                        const pObj = profiles[targetProfileName];
                        const userNodePayload = {
                            uid: createdUid,
                            username: u,
                            displayName: d || u,
                            role: r,
                            ownerPt: ownerPtUsername || 'cuong8000',
                            assignedProfile: targetProfileName,
                            clientName: pObj.clientName || targetProfileName,
                            nutritionUpdatedAt: Number(pObj.nutritionUpdatedAt) || nowTs,
                            workoutUpdatedAt: Number(pObj.workoutUpdatedAt) || nowTs,
                            weightLogsUpdatedAt: Number(pObj.weightLogsUpdatedAt) || nowTs,
                            packageUpdatedAt: Number(pObj.packageUpdatedAt) || nowTs,
                            nutrition: extractProfileSectionPayload(pObj, 'nutrition'),
                            workout: extractProfileSectionPayload(pObj, 'workout'),
                            weightLogs: extractProfileSectionPayload(pObj, 'weightLogs'),
                            package: extractProfileSectionPayload(pObj, 'package')
                        };
                        const authTokenForUserBranch = createdIdToken || getActiveFirebaseIdToken();
                        let userBranchUrl = `${baseRoot}/users/${encodeURIComponent(createdUid)}.json`;
                        if (authTokenForUserBranch) {
                            userBranchUrl += `?auth=${encodeURIComponent(authTokenForUserBranch)}`;
                        }
                        await fetch(userBranchUrl, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(userNodePayload)
                        });
                    } catch (e) {
                        console.warn('[Firebase /users/{uid}] Không thể ghi nhánh riêng ngay lúc tạo:', e);
                    }
                }
            }

            document.getElementById('newAccUsername').value = '';
            document.getElementById('newAccPassword').value = '';
            document.getElementById('newAccDisplayName').value = '';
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
                    ? `✅ Đã tạo tài khoản ${roleLabel} "${u}" (Firebase Auth UID: ${createdUid.slice(0, 6)}…)!`
                    : `✅ Đã tạo tài khoản ${roleLabel} "${u}" thành công!`,
                r === 'pt' ? '🏋️' : '✅'
            );
        }

        function deleteUserAccount(idx) {
            assertPermission('deleteUserAccount');
            const acc = userAccounts[idx];
            if (!acc || acc.username === 'cuong8000') return;
            if (!canCurrentUserManageAccount(acc)) {
                showToastNotification('⛔ Bạn chỉ được xóa tài khoản học viên thuộc quyền quản lý của mình!', '🔒');
                return;
            }
            openConfirmModal('delete_user_account', idx);
        }

        // =========================================================================
        // 4. CƠ SỞ DỮ LIỆU BỆNH LÝ, THỰC PHẨM & BÀI TẬP
        // =========================================================================



        // =========================================================================
        // 5. ĐIỀU HƯỚNG TAB, BOTTOM SHEET MOBILE 1 TAY & XỬ LÝ CHẤN THƯƠNG
        // =========================================================================
        const MOBILE_MORE_SHEET_TABS = ['injury', 'settings', 'analytics'];

        function syncMobileMoreSheetRoleVisibility() {
            const isEffectiveCoach = isCurrentUserCoachOrAdmin();
            const sheetSettingsBtn = document.getElementById('mobileSheetBtn_settings');
            const sheetAnalyticsBtn = document.getElementById('mobileSheetBtn_analytics');
            if (sheetSettingsBtn) sheetSettingsBtn.classList.toggle('hidden', !isEffectiveCoach);
            if (sheetAnalyticsBtn) sheetAnalyticsBtn.classList.toggle('hidden', !isEffectiveCoach);
        }

        function toggleMobileMoreSheet(forceOpen) {
            const overlay = document.getElementById('mobileMoreBottomSheetOverlay');
            if (!overlay) return;
            syncMobileMoreSheetRoleVisibility();
            const isCurrentlyOpen = !overlay.classList.contains('hidden');
            const shouldOpen = (typeof forceOpen === 'boolean') ? forceOpen : !isCurrentlyOpen;
            if (shouldOpen) {
                overlay.classList.remove('hidden');
                if (typeof triggerHapticFeedback === 'function') triggerHapticFeedback('light');
            } else {
                overlay.classList.add('hidden');
            }
        }

        function closeMobileMoreSheet() {
            const overlay = document.getElementById('mobileMoreBottomSheetOverlay');
            if (overlay) overlay.classList.add('hidden');
        }

        function selectTabFromMobileMoreSheet(tabName) {
            closeMobileMoreSheet();
            switchMainTab(tabName);
        }

        function switchMainTab(activeTab) {
            if ((activeTab === 'settings' || activeTab === 'analytics') && !isCurrentUserCoachOrAdmin()) {
                showToastNotification('Chỉ Quản trị viên (Admin / PT) mới có quyền truy cập mục này!', '🔒');
                return;
            }
            closeMobileMoreSheet();
            syncMobileMoreSheetRoleVisibility();

            const parentTabHighlight = activeTab === 'injury' ? 'workout' : (activeTab === 'settings' ? 'analytics' : activeTab);
            TABS.forEach(t => {
                const contentEl = document.getElementById('tabContent_' + t);
                const btnEl = document.getElementById('btnTab_' + t);
                if (!contentEl || !btnEl) return;
                if (t === activeTab) {
                    contentEl.classList.remove('hidden');
                    if (t === 'nutrition') contentEl.classList.add('grid');
                } else {
                    contentEl.classList.add('hidden');
                    contentEl.classList.remove('grid');
                }
                if (t === activeTab || t === parentTabHighlight) {
                    btnEl.classList.add('tab-active');
                } else {
                    btnEl.classList.remove('tab-active');
                }
            });

            // Đồng bộ trạng thái active cho thanh Bottom Navigation Bar 5 nút trên mobile
            const isMoreGroupActive = MOBILE_MORE_SHEET_TABS.includes(activeTab);
            document.querySelectorAll('.mobile-nav-btn').forEach(navBtn => {
                const tabAttr = navBtn.getAttribute('data-tab');
                const isBtnActive = (tabAttr === activeTab) || (tabAttr === 'more' && isMoreGroupActive);
                if (isBtnActive) {
                    navBtn.classList.add('text-zinc-900', 'font-extrabold', 'bg-zinc-50');
                    navBtn.classList.remove('text-slate-600');
                } else {
                    navBtn.classList.remove('text-zinc-900', 'font-extrabold', 'bg-zinc-50');
                    navBtn.classList.add('text-slate-600');
                }
            });

            // Highlight mục tương ứng bên trong Bottom Sheet "☰ Thêm"
            document.querySelectorAll('.mobile-sheet-item').forEach(itemBtn => {
                const sTab = itemBtn.getAttribute('data-sheet-tab');
                if (sTab === activeTab) {
                    itemBtn.classList.add('border-zinc-300', 'bg-zinc-50', 'ring-1', 'ring-zinc-400');
                    itemBtn.classList.remove('border-slate-200', 'bg-slate-50');
                } else {
                    itemBtn.classList.remove('border-zinc-300', 'bg-zinc-50', 'ring-1', 'ring-zinc-400');
                    itemBtn.classList.add('border-slate-200', 'bg-slate-50');
                }
            });

            if (activeTab === 'today') {
                if (typeof renderMemberTodayActionCard === 'function') renderMemberTodayActionCard();
            } else if (activeTab === 'workout') {
                renderDaySelector();
                renderCurrentDayWorkout();
                renderExerciseLibrary();
            } else if (activeTab === 'cost') {
                renderWeightChart();
                renderWeightHistoryList();
            } else if (activeTab === 'injury') {
                renderInjuryAffectedPreview();
            } else if (activeTab === 'settings') {
                renderPermissionsSettingsUI();
                renderAccountsTableUI();
            } else if (activeTab === 'analytics') {
                if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();
            }
            window.currentActiveMainTab = activeTab;
            if (typeof applyMemberLeanUI === 'function') {
                applyMemberLeanUI(!!(currentUser && currentUser.role === 'member'));
            }
            if (typeof applySubTab === 'function') {
                applySubTab(activeTab);
                if (typeof requestAnimationFrame === 'function') {
                    requestAnimationFrame(() => {
                        try { applySubTab(activeTab); } catch (e) {}
                    });
                }
            }
            if (window.currentAppLang === 'en' && typeof translateAppDomTree === 'function') {
                const activeEl = document.getElementById('tabContent_' + activeTab);
                if (activeEl) translateAppDomTree(activeEl, 'en');
            }
            if (typeof updateFloatingDockManager === 'function') updateFloatingDockManager();
            if (typeof updateActiveStudentContextBar === 'function') updateActiveStudentContextBar();
            if (typeof renderMuscleRecoveryHeatmap === 'function' && activeTab === 'workout') renderMuscleRecoveryHeatmap();
        }

        function getExerciseWarnings(exIdOrName) {
            let matchedId = exIdOrName;
            const foundEx = EXERCISE_LIBRARY.find(e => e.id === exIdOrName || e.name === exIdOrName);
            if (foundEx) matchedId = foundEx.id;

            // Chỉ những cặp (bệnh lý, bài tập) thực sự chống chỉ định trực tiếp mới giữ màu Đỏ (Rose-600).
            // Các bài tập còn lại chuyển sang Vàng Hổ Phách (Amber-600 - Lưu ý điều chỉnh kỹ thuật/RPE) để học viên không bị tâm lý lo sợ.

            const warnings = [];
            selectedInjuries.forEach(injId => {
                const cond = INJURY_CONDITIONS.find(c => c.id === injId);
                if (cond && cond.specificWarnings[matchedId]) {
                    const isContraindicated = (CONTRAINDICATED_PAIRS[injId] || []).includes(matchedId);
                    const rawMsg = cond.specificWarnings[matchedId];
                    const cleanMsg = isContraindicated
                        ? rawMsg
                        : rawMsg.replace(/^🚨\s*/, '⚠️ Lưu ý điều chỉnh: ');
                    warnings.push({
                        conditionId: cond.id,
                        conditionName: cond.name,
                        rpeCap: cond.rpeCap,
                        severity: isContraindicated ? 'contraindicated' : 'caution',
                        message: cleanMsg,
                        safeSwapId: cond.safeSwaps ? cond.safeSwaps[matchedId] : null
                    });
                }
            });
            return warnings;
        }

        function swapFlaggedExerciseInSchedule(itemIdx, newExId) {
            const newEx = EXERCISE_LIBRARY.find(e => e.id === newExId);
            if (!newEx || !weeklyWorkoutPlan[currentSelectedDay]?.items?.[itemIdx]) return;
            const prevEx = weeklyWorkoutPlan[currentSelectedDay].items[itemIdx];
            const swappedItem = {
                id: newEx.id,
                name: newEx.name,
                muscle: newEx.muscle,
                equipment: newEx.equipment || '',
                sets: prevEx.sets || newEx.defaultSets,
                reps: prevEx.reps || newEx.defaultReps,
                note: '✅ Đã đổi bài an toàn (RPE 7.5)',
                rest: newEx.defaultRest,
                tempo: prevEx.tempo || newEx.defaultTempo || '3-0-1-0',
                rir: prevEx.rir || newEx.defaultRir || '1-2 RIR'
            };
            apply1RMWeightToExerciseItem(swappedItem, null, { overwriteSets: true });
            weeklyWorkoutPlan[currentSelectedDay].items[itemIdx] = swappedItem;
            renderCurrentDayWorkout();
            renderDaySelector();
            saveWorkingDraftToLocal();
            showToastNotification('Đã đổi sang bài tập thay thế an toàn & tự điền mức tạ 1RM!', '🔄');
        }

        // =========================================================================
        // BẢN ĐỒ ÁNH XẠ 1RM TOÀN DIỆN CHO TẤT CẢ CÁC BÀI TẬP VÀ GIÁO ÁN (EXCEL & THƯ VIỆN)
        // =========================================================================

        const BODYWEIGHT_OR_NON_1RM_IDS = new Set([
            'cardio_brisk_walk_zone2', 'cardio_light_carry_liss', 'cardio_low_stepup_liss',
            'cardio_shadow_mobility_liss', 'cardio_treadmill',
            'cat_cow_thoracic', 'bird_dog', 'deadbug', 'wall_slide', 'clamshell_band',
            'band_pull_apart', 'dead_hang_grip', 'mountain_climber', 'plank_ab_wheel',
            'hanging_leg_raise', 'push_up', 'pushup', 'pike_pushup', 'chair_tricep_dip',
            'inverted_row', 'trx_y_pull', 'nordic_curl', 'glute_bridge', 'glute_bridge_frog',
            'sissy_squat', 'single_leg_calf_raise'
        ]);

        function isBodyweightOrNon1RMExercise(ex) {
            if (!ex) return true;
            const exId = String(ex.id || '').toLowerCase().trim();
            if (BODYWEIGHT_OR_NON_1RM_IDS.has(exId)) return true;
            if (exId.startsWith('cardio_')) return true;
            const libEx = (typeof EXERCISE_LIBRARY !== 'undefined' && Array.isArray(EXERCISE_LIBRARY))
                ? EXERCISE_LIBRARY.find(e => e.id === ex.id || e.name === ex.name)
                : null;
            if (libEx && libEx.cat === 'cardio') return true;
            const nameStr = String(ex.name || '').toLowerCase();
            if (/\b(cardio|liss|hiit|zone\s*2|treadmill|chạy bộ|đi bộ|đạp xe|plank|dead\s*bug|deadbug|bird[\s-]*dog|cat[\s-]*cow|wall\s*slide|wall\s*angel|clamshell|band\s*pull|dead\s*hang|mountain\s*climber|hanging\s*leg\s*raise|treo người nâng chân|push[\s-]*up|chống đẩy|hít đất|stretching|giãn cơ|mobility|khởi động|foam\s*roll|burpee|vacuum|hollow\s*body|nordic\s*curl|trx|inverted\s*row)\b/i.test(nameStr)) {
                // Giữ lại các bài Cable Crunch / Weighted nếu có chữ cable hoặc barbell
                if (!/\b(cable|cáp|barbell|tạ đòn|dumbbell|tạ đơn|smith|machine|máy)\b/i.test(nameStr)) {
                    return true;
                }
            }
            return false;
        }

        function readCurrent1RMInputs(allowPartial = false) {
            const rawB = document.getElementById('rmBench')?.value;
            const rawS = document.getElementById('rmSquat')?.value;
            const rawD = document.getElementById('rmDeadlift')?.value;
            const parseValid = (raw, fallback) => {
                const n = parseFloat(raw);
                if (Number.isFinite(n) && n > 0) return n;
                return allowPartial ? null : fallback;
            };
            return {
                bench: parseValid(rawB, 110),
                squat: parseValid(rawS, 120),
                deadlift: parseValid(rawD, 165)
            };
        }

        function resolveExercise1RMConfig(ex) {
            if (!ex || isBodyweightOrNon1RMExercise(ex)) return null;
            const exId = String(ex.id || '').toLowerCase().trim();
            if (typeof EXERCISE_1RM_LOOKUP !== 'undefined' && EXERCISE_1RM_LOOKUP[exId]) {
                return EXERCISE_1RM_LOOKUP[exId];
            }

            // Tra cứu từ EXERCISE_LIBRARY
            const libEx = (typeof EXERCISE_LIBRARY !== 'undefined' && Array.isArray(EXERCISE_LIBRARY))
                ? EXERCISE_LIBRARY.find(e => e.id === ex.id || e.name === ex.name)
                : null;
            if (libEx && libEx.rmRef) {
                return { ref: libEx.rmRef, ratio: libEx.rmRatio || 0.7 };
            }

            // Phân tích thông minh theo tên bài tập (chỉ áp dụng khi nhận diện rõ nhóm bài có tạ)
            const nameStr = String(ex.name || '').toLowerCase();
            if (nameStr.includes('bench') || nameStr.includes('ngực') || nameStr.includes('chest press') || nameStr.includes('dips') || nameStr.includes('pec deck') || nameStr.includes('fly')) {
                const isFly = nameStr.includes('fly') || nameStr.includes('pec deck') || nameStr.includes('ép ngực');
                return { ref: 'bench', ratio: isFly ? 0.20 : 0.75 };
            }
            if (nameStr.includes('shoulder') || nameStr.includes('ohp') || nameStr.includes('đẩy vai') || nameStr.includes('arnold') || nameStr.includes('lateral') || nameStr.includes('bay vai')) {
                const isLat = nameStr.includes('lateral') || nameStr.includes('bay vai');
                return { ref: 'bench', ratio: isLat ? 0.11 : 0.55 };
            }
            if (nameStr.includes('curl') || nameStr.includes('tricep') || nameStr.includes('tay trước') || nameStr.includes('tay sau') || nameStr.includes('skull crusher') || nameStr.includes('pushdown')) {
                return { ref: 'bench', ratio: 0.25 };
            }
            if (nameStr.includes('squat') || nameStr.includes('gánh tạ') || nameStr.includes('đạp đùi') || nameStr.includes('leg press') || nameStr.includes('thrust') || nameStr.includes('leg extension') || nameStr.includes('leg curl') || nameStr.includes('calf') || nameStr.includes('bắp chân') || nameStr.includes('lunge') || nameStr.includes('đá đùi') || nameStr.includes('móc đùi')) {
                if (nameStr.includes('leg press') || nameStr.includes('đạp đùi')) return { ref: 'squat', ratio: 1.50 };
                if (nameStr.includes('thrust') || nameStr.includes('đẩy hông')) return { ref: 'squat', ratio: 0.85 };
                if (nameStr.includes('extension') || nameStr.includes('curl') || nameStr.includes('đá đùi') || nameStr.includes('móc đùi')) return { ref: 'squat', ratio: 0.35 };
                if (nameStr.includes('calf') || nameStr.includes('bắp chân')) return { ref: 'squat', ratio: 0.45 };
                return { ref: 'squat', ratio: 0.80 };
            }
            if (nameStr.includes('deadlift') || nameStr.includes('rdl') || nameStr.includes('kéo lưng') || nameStr.includes('pulldown') || nameStr.includes('row') || nameStr.includes('kéo cáp') || nameStr.includes('xô')) {
                return { ref: 'deadlift', ratio: (nameStr.includes('row') || nameStr.includes('pulldown') || nameStr.includes('xô')) ? 0.45 : 0.80 };
            }
            return null;
        }

        function calculateExerciseWeightFrom1RM(ex, optRMs = null) {
            if (!ex || isBodyweightOrNon1RMExercise(ex)) return null;

            const defaults = readCurrent1RMInputs(false);
            const bench1RM = (optRMs && 'bench' in optRMs) ? optRMs.bench : defaults.bench;
            const squat1RM = (optRMs && 'squat' in optRMs) ? optRMs.squat : defaults.squat;
            const dead1RM = (optRMs && 'deadlift' in optRMs) ? optRMs.deadlift : defaults.deadlift;

            const cfg = resolveExercise1RMConfig(ex);
            if (!cfg) return null;

            const nameStr = (String(ex.name || '') + ' ' + String(ex.id || '')).toLowerCase();
            const isDumbbell = Boolean(cfg.isDumbbell) ||
                /dumbbell|\bdb\b|_db|\(db\)|db-|tạ đơn|dumbell|single\s*arm|1\s*tay|1\s*bên|mỗi bên/i.test(nameStr) ||
                ['db_bench_press', 'incline_db_press', 'incline_db_bench', 'db_shoulder_press', 'arnold_press', 'lateral_raise', 'incline_db_curl', 'hammer_curl', 'concentration_curl', 'single_arm_db_row', 'db_batwing_row', 'bulgarian_split_squat', 'poliquin_split_squat', 'curtsy_lunge', 'db_rdl', 'db_floor_press', 'renegade_row', 'thruster', 'box_step_up', 'farmer_walk_core', 'farmers_walk'].includes(ex.id);
            const isSingleObjectDb = ['goblet_squat', 'db_pullover', 'kb_swing'].includes(ex.id);
            const effectiveIsDumbbell = isDumbbell && !isSingleObjectDb;

            const warns = (typeof getExerciseWarnings === 'function') ? getExerciseWarnings(ex.id || ex.name) : [];
            const isWarn = warns.length > 0;
            const warnFactor = isWarn ? 0.85 : 1.0;

            const ref = cfg.ref || 'bench';
            const baseRM = ref === 'bench' ? bench1RM : (ref === 'squat' ? squat1RM : dead1RM);
            if (!Number.isFinite(baseRM) || baseRM <= 0) return null;

            let ratio = Number(cfg.ratio) || 0.70;
            // Nếu là bài DB tự nhập (chưa có trong EXERCISE_1RM_LOOKUP) mà ratio > 0.45 (tức ratio tổng 2 tay), chia đôi sang mỗi bên
            const inExplicitLookup = typeof EXERCISE_1RM_LOOKUP !== 'undefined' && Boolean(EXERCISE_1RM_LOOKUP[String(ex.id || '').toLowerCase().trim()]);
            if (effectiveIsDumbbell && !inExplicitLookup && ratio > 0.45) {
                ratio = +(ratio * 0.45).toFixed(3);
            }

            const rawWeight = baseRM * ratio * warnFactor;
            let weightKg;
            if (effectiveIsDumbbell) {
                weightKg = rawWeight < 10
                    ? Math.max(2, Math.round(rawWeight))
                    : Math.round(rawWeight / 2.5) * 2.5;
                if (weightKg < 2) weightKg = 2;
            } else {
                weightKg = rawWeight < 15
                    ? Math.max(2.5, Math.round(rawWeight / 2.5) * 2.5)
                    : Math.max(5, Math.round(rawWeight / 2.5) * 2.5);
            }

            return {
                weightKg,
                isDumbbell: effectiveIsDumbbell,
                isWarn,
                baseRM,
                ref,
                ratio
            };
        }

        function stripExisting1RMWeightFromNote(noteStr) {
            let cleaned = String(noteStr || '')
                .replace(/^(?:⚠️|🏋️)\s*~\d+(?:\.\d+)?kg(?:\s*\([^)]+\))*\s*(?:[•|]\s*)?/gi, '')
                .replace(/~?\d+(?:\.\d+)?\s*kg(?:\s*\(mỗi bên\))?/gi, '')
                .replace(/\(\s*RPE\s*[\d.\-]+\s*\)/gi, '')
                .replace(/\(\s*80%\s*1RM\s*\)/gi, '')
                .replace(/^\s*[•|,/-]+\s*/g, '')
                .replace(/\s*[•|,/-]+\s*$/g, '')
                .replace(/\s{2,}/g, ' ')
                .trim();
            if (/^RPE\s*[\d.\-]+$/i.test(cleaned)) {
                cleaned = '';
            }
            return cleaned;
        }

        function apply1RMWeightToExerciseItem(item, rms = null, opts = {}) {
            if (!item || typeof item !== 'object') return null;
            const res = calculateExerciseWeightFrom1RM(item, rms);
            if (!res || !(res.weightKg > 0)) return null;

            const shouldOverwriteSets = opts.overwriteSets !== false;
            const cleanOldNote = stripExisting1RMWeightFromNote(item.note);
            const sideSuffix = res.isDumbbell ? ' (mỗi bên)' : '';
            const rpeTag = res.isWarn ? 'Giảm tải RPE 6.5-7' : 'RPE 8';
            const prefix = res.isWarn
                ? `⚠️ ~${res.weightKg}kg${sideSuffix} (${rpeTag})`
                : `🏋️ ~${res.weightKg}kg${sideSuffix} (${rpeTag})`;
            item.note = cleanOldNote ? `${prefix} • ${cleanOldNote}` : prefix;

            // Đồng bộ mức tạ vào các hiệp tập (setLogs) chưa hoàn thành, luôn bảo toàn các hiệp đã tích done
            const numSets = Math.max(1, parseInt(item.sets) || 3);
            if (!Array.isArray(item.setLogs)) item.setLogs = [];
            const defaultReps = String(item.reps || '10').split('-')[0].replace(/[^0-9]/g, '') || '10';
            while (item.setLogs.length < numSets) {
                item.setLogs.push({ done: false, weight: String(res.weightKg), reps: defaultReps, setType: 'S' });
            }
            if (item.setLogs.length > numSets) {
                const keptDone = item.setLogs.filter(s => s && s.done);
                if (keptDone.length <= numSets) {
                    item.setLogs = item.setLogs.slice(0, numSets);
                }
            }
            let updatedSetsCount = 0;
            item.setLogs.forEach(s => {
                if (!s) return;
                if (!['S', 'W', 'D', 'F'].includes(s.setType)) s.setType = 'S';
                if (!s.done && (shouldOverwriteSets || !s.weight)) {
                    s.weight = String(res.weightKg);
                    updatedSetsCount++;
                }
            });
            return { ...res, updatedSetsCount };
        }

        let _rmDebounceTimer = null;
        function on1RMInputChange(immediate = false) {
            clearTimeout(_rmDebounceTimer);
            const runSync = () => {
                const rms = readCurrent1RMInputs(true);
                if (rms.bench === null && rms.squat === null && rms.deadlift === null) {
                    const statusEl = document.getElementById('rmAutoSyncStatus');
                    if (statusEl) {
                        statusEl.innerText = '⏳ Nhập mức tạ 1RM hợp lệ (> 0 kg) để hệ thống tự động tính & điền vào lịch tập...';
                    }
                    return;
                }
                const summary = autoFillWeightsFrom1RM({
                    silent: true,
                    overwriteSets: true,
                    rms
                });
                const b = rms.bench ?? '-';
                const s = rms.squat ?? '-';
                const d = rms.deadlift ?? '-';
                if (typeof recordStudentAuditLog === 'function') {
                    recordStudentAuditLog('rm_change', `Cập nhật mức tạ 1RM: Bench ${b}kg, Squat ${s}kg, Deadlift ${d}kg`);
                }
                if (immediate && summary.updatedCount > 0 && typeof showToastNotification === 'function') {
                    showToastNotification(`🏋️ Đã tự động điền mức tạ 1RM mới cho ${summary.updatedCount} bài tập (${summary.updatedSetsCount} hiệp chưa tập)!`, '⚡');
                }
            };
            if (immediate) {
                runSync();
            } else {
                _rmDebounceTimer = setTimeout(runSync, 220);
            }
        }

        function autoFillWeightsFrom1RM(opts = {}) {
            const rms = opts.rms || readCurrent1RMInputs(false);
            const overwriteSets = opts.overwriteSets !== false;

            let updatedCount = 0;
            let updatedSetsCount = 0;
            Object.keys(weeklyWorkoutPlan || {}).forEach(dayKey => {
                const day = weeklyWorkoutPlan[dayKey];
                if (!day || !Array.isArray(day.items)) return;
                day.items.forEach(item => {
                    const applied = apply1RMWeightToExerciseItem(item, rms, { overwriteSets });
                    if (applied) {
                        updatedCount++;
                        updatedSetsCount += applied.updatedSetsCount || 0;
                    }
                });
            });

            if (typeof renderCurrentDayWorkout === 'function') renderCurrentDayWorkout();
            if (typeof renderWeeklyVolumeDashboard === 'function') renderWeeklyVolumeDashboard();
            const focusOverlay = document.getElementById('gymFocusModeOverlay');
            if (focusOverlay && !focusOverlay.classList.contains('hidden') && typeof renderGymFocusModeUI === 'function') {
                renderGymFocusModeUI();
            }
            if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();

            const statusEl = document.getElementById('rmAutoSyncStatus');
            if (statusEl) {
                const timeStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                statusEl.innerText = updatedCount > 0
                    ? `✅ Đã tự động đồng bộ mức tạ 1RM cho ${updatedCount} bài tập (${updatedSetsCount} hiệp chưa tập) lúc ${timeStr} — các hiệp đã tích hoàn thành được giữ nguyên.`
                    : 'ℹ️ Lịch hiện tại chưa có bài tập dùng tạ 1RM để tự động điền (hoặc toàn bộ là bài Bodyweight/Cardio).';
            }

            if (!opts.silent && typeof showToastNotification === 'function') {
                showToastNotification(`Đã tự động điền mức tạ 1RM cho ${updatedCount} bài tập (${updatedSetsCount} hiệp chưa tập)!`, '🏋️');
            }
            return { updatedCount, updatedSetsCount };
        }

        function getAppVersionInfo() {
            const raw = (typeof APP_VERSION !== 'undefined' && APP_VERSION)
                ? String(APP_VERSION).trim().replace(/^v/i, '')
                : '';
            const display = raw ? `v${raw}` : '';
            return { raw, display };
        }

        function syncAppVersionBadges() {
            const { raw, display } = getAppVersionInfo();
            if (!raw) return;
            document.title = `Macro & Workout Pro ${display} - Offline-First PWA`;
            document.querySelectorAll('[data-app-version]').forEach(el => {
                const mode = el.getAttribute('data-app-version');
                if (mode === 'cloud') el.innerText = `PRO ${display} CLOUD`;
                else if (mode === 'pro') el.innerText = `PRO ${display}`;
                else if (mode === 'safety') el.innerText = `Chuẩn cá nhân hóa ${display}`;
                else if (mode === 'label') el.innerText = `Phiên bản ${display}`;
                else if (mode === 'plain') el.innerText = raw;
                else if (mode === 'tag') el.innerText = (typeof APP_VERSION_TAG !== 'undefined' && APP_VERSION_TAG) ? APP_VERSION_TAG : display;
                else el.innerText = display;
            });
        }

        if (typeof document !== 'undefined') {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', syncAppVersionBadges);
            } else {
                syncAppVersionBadges();
            }
        }

        function getInjuryAssessment(id) {
            if (!injuryAssessments || typeof injuryAssessments !== 'object') injuryAssessments = {};
            const cur = injuryAssessments[id] || {};
            return {
                vas: Math.min(10, Math.max(1, parseInt(cur.vas) || 4)),
                phase: cur.phase || 'subacute'
            };
        }

        function updateInjuryAssessment(id, field, value) {
            if (!injuryAssessments || typeof injuryAssessments !== 'object') injuryAssessments = {};
            const cur = getInjuryAssessment(id);
            if (field === 'vas') cur.vas = Math.min(10, Math.max(1, parseInt(value) || 4));
            if (field === 'phase') cur.phase = value || 'subacute';
            injuryAssessments[id] = cur;
            onInjuryChange();
            saveWorkingDraftToLocal();
        }

        function getEffectiveInjuryRpePlan() {
            if (!Array.isArray(selectedInjuries) || selectedInjuries.length === 0) {
                return { label: 'RPE 8 - 9 (Tiêu chuẩn)', shortCap: 'RPE 8-9', maxVas: 0, hasAcute: false, hint: 'Thể trạng bình thường, tập được đầy đủ bài tập theo ngưỡng tiêu chuẩn.' };
            }
            let maxVas = 1;
            let hasAcute = false;
            selectedInjuries.forEach(id => {
                const a = getInjuryAssessment(id);
                if (a.vas > maxVas) maxVas = a.vas;
                if (a.phase === 'acute') hasAcute = true;
            });
            const hasSevereCond = selectedInjuries.includes('lower_back') || selectedInjuries.includes('cardio_bp') || selectedInjuries.includes('postpartum_diastasis');
            if (maxVas >= 7 || hasAcute) {
                return {
                    label: `Giới hạn RPE 5 - 6 (Đau cao VAS ${maxVas}/10 • Cấm tải nặng)`,
                    shortCap: 'RPE 5-6',
                    maxVas,
                    hasAcute,
                    hint: 'Đang giai đoạn Cấp tính hoặc VAS ≥ 7: Chỉ tập phục hồi, biên độ không đau và ưu tiên đổi bài an toàn.'
                };
            }
            if (maxVas >= 4 || hasSevereCond) {
                return {
                    label: `Giới hạn RPE 6.5 - 7 (VAS ${maxVas}/10 • Kiểm soát Tempo)`,
                    shortCap: 'RPE 6.5-7',
                    maxVas,
                    hasAcute,
                    hint: 'Giai đoạn Bán cấp / VAS 4–6: Tránh tập tới Failure, hạ tạ chậm 3 giây và ưu tiên đổi bài rủi ro.'
                };
            }
            return {
                label: `Giới hạn RPE 7.5 - 8 (VAS ${maxVas}/10 • Phục hồi tăng tiến)`,
                shortCap: 'RPE 7.5-8',
                maxVas,
                hasAcute,
                hint: 'Đau nhẹ VAS 1–3: Tập tăng tiến có kiểm soát kết hợp khởi động Prehab đầu buổi.'
            };
        }

        function renderInjuryCheckboxes() {
            const container = document.getElementById('injuryCheckboxContainer');
            if (!container) return;
            container.innerHTML = '';
            INJURY_CONDITIONS.forEach(cond => {
                const checked = selectedInjuries.includes(cond.id);
                const assess = getInjuryAssessment(cond.id);
                const card = document.createElement('div');
                card.className = `p-3 rounded-xl border transition space-y-2 ${checked ? 'bg-zinc-50 border-orange-600 text-black shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-zinc-300'}`;
                card.innerHTML = `
                    <label class="flex items-start gap-2.5 cursor-pointer">
                        <input type="checkbox" value="${cond.id}" ${checked ? 'checked' : ''} onchange="toggleInjuryCondition('${cond.id}')" class="mt-0.5 accent-orange-600 w-4 h-4 flex-shrink-0">
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center justify-between gap-1.5">
                                <span class="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-700">${cond.region || 'Khớp'}</span>
                                ${checked ? `<span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-orange-600 text-white">VAS ${assess.vas}/10</span>` : ''}
                            </div>
                            <div class="font-bold leading-tight mt-1">${cond.name}</div>
                            <div class="text-[11px] ${checked ? 'text-zinc-900 font-semibold' : 'text-slate-500'} mt-0.5">${cond.rpeCap}</div>
                        </div>
                    </label>
                    ${checked ? `
                    <div class="pt-2 border-t border-zinc-200 space-y-1.5 text-[11px] no-print">
                        <div class="flex items-center justify-between gap-2">
                            <span class="font-semibold text-slate-600">Mức đau VAS:</span>
                            <input type="range" min="1" max="10" value="${assess.vas}" oninput="updateInjuryAssessment('${cond.id}', 'vas', this.value)" class="flex-1 h-1.5 cursor-pointer">
                            <span class="font-extrabold text-zinc-900 w-8 text-right">${assess.vas}/10</span>
                        </div>
                        <div class="flex items-center justify-between gap-2">
                            <span class="font-semibold text-slate-600">Giai đoạn:</span>
                            <select onchange="updateInjuryAssessment('${cond.id}', 'phase', this.value)" class="flex-1 bg-white border border-slate-300 rounded-md px-2 py-1 text-[11px] font-bold text-slate-800 outline-none">
                                <option value="acute" ${assess.phase === 'acute' ? 'selected' : ''}>🔴 Cấp tính (Mới đau / Sưng)</option>
                                <option value="subacute" ${assess.phase === 'subacute' ? 'selected' : ''}>🟠 Bán cấp (Đang giảm dần)</option>
                                <option value="recovery" ${assess.phase === 'recovery' ? 'selected' : ''}>🟢 Mãn tính / Phục hồi</option>
                            </select>
                        </div>
                    </div>` : ''}
                `;
                container.appendChild(card);
            });
        }

        function toggleInjuryCondition(id) {
            if (selectedInjuries.includes(id)) {
                selectedInjuries = selectedInjuries.filter(item => item !== id);
            } else {
                selectedInjuries.push(id);
                if (!injuryAssessments[id]) {
                    injuryAssessments[id] = { vas: 4, phase: 'subacute' };
                }
            }
            onInjuryChange();
            saveWorkingDraftToLocal();
        }

        function renderInjuryPrehabProtocol() {
            const listEl = document.getElementById('injuryPrehabProtocolList');
            const badgeEl = document.getElementById('prehabCountBadge');
            if (!listEl) return;
            listEl.innerHTML = '';
            const drills = [];
            selectedInjuries.forEach(id => {
                const cond = INJURY_CONDITIONS.find(c => c.id === id);
                if (cond && Array.isArray(cond.prehabProtocol)) {
                    cond.prehabProtocol.forEach(d => {
                        drills.push({ ...d, source: cond.name });
                    });
                }
            });
            if (badgeEl) badgeEl.innerText = `${drills.length} bài`;
            if (drills.length === 0) {
                listEl.innerHTML = `<div class="col-span-full text-slate-500 italic">Chọn ít nhất 1 chấn thương ở trên để hệ thống tự sinh phác đồ khởi động phục hồi 5–10 phút chuyên biệt (McGill Big 3, Rotator Cuff, Spanish Squat...).</div>`;
                return;
            }
            drills.forEach((d, idx) => {
                const div = document.createElement('div');
                div.className = 'p-3 rounded-xl bg-white border border-slate-200 space-y-1';
                div.innerHTML = `
                    <div class="flex items-start justify-between gap-2">
                        <span class="font-extrabold text-zinc-900">${idx + 1}. ${d.name}</span>
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-800 whitespace-nowrap">${d.sets}</span>
                    </div>
                    <div class="text-[11px] text-slate-600 leading-snug">${d.cue}</div>
                    <div class="text-[10px] text-slate-400 font-semibold">↳ Hỗ trợ: ${d.source}</div>
                `;
                listEl.appendChild(div);
            });
        }

        function renderPainHistoryLogsUI() {
            const listEl = document.getElementById('painHistoryLogList');
            const badgeEl = document.getElementById('painTrendDeltaBadge');
            const dateInput = document.getElementById('painLogDate');
            if (dateInput && !dateInput.value) {
                dateInput.value = new Date().toISOString().slice(0, 10);
            }
            if (!listEl) return;
            const logs = Array.isArray(painHistoryLogs) ? painHistoryLogs : [];
            if (logs.length === 0) {
                if (badgeEl) badgeEl.innerText = 'Chưa có lịch sử đau';
                listEl.innerHTML = `<div class="text-slate-500 italic">Chưa có bản ghi điểm đau VAS nào. Nhập điểm đau hằng tuần để theo dõi tiến độ phục hồi của học viên.</div>`;
                return;
            }
            const sorted = [...logs].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
            if (badgeEl) {
                if (sorted.length >= 2) {
                    const latest = Number(sorted[0].vas) || 0;
                    const first = Number(sorted[sorted.length - 1].vas) || 0;
                    const diff = latest - first;
                    if (diff < 0) badgeEl.innerText = `📉 Giảm ${Math.abs(diff)} điểm VAS (${first}/10 ➔ ${latest}/10)`;
                    else if (diff > 0) badgeEl.innerText = `📈 Tăng +${diff} điểm VAS (${first}/10 ➔ ${latest}/10)`;
                    else badgeEl.innerText = `➖ Ổn định VAS ${latest}/10 (${sorted.length} lần ghi)`;
                } else {
                    badgeEl.innerText = `VAS gần nhất: ${sorted[0].vas}/10`;
                }
            }
            listEl.innerHTML = sorted.map(item => {
                const origIdx = logs.indexOf(item);
                const vasVal = Number(item.vas) || 1;
                return `
                    <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-slate-200">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="font-mono text-[11px] font-bold text-slate-500">${item.date || ''}</span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${vasVal >= 7 ? 'bg-zinc-900 text-white' : (vasVal >= 4 ? 'bg-orange-600 text-white' : 'bg-zinc-100 text-zinc-900')}">VAS ${vasVal}/10</span>
                            <span class="font-bold text-slate-800">${item.area || 'Tổng quát'}</span>
                            ${item.note ? `<span class="text-slate-500">— ${item.note}</span>` : ''}
                        </div>
                        <button type="button" onclick="deletePainHistoryEntry(${origIdx})" class="text-[11px] text-slate-400 hover:text-zinc-900 font-bold no-print">✕</button>
                    </div>
                `;
            }).join('');
        }

        function addPainHistoryEntry() {
            const dateVal = document.getElementById('painLogDate')?.value || new Date().toISOString().slice(0, 10);
            const areaInput = document.getElementById('painLogArea');
            const vasVal = parseInt(document.getElementById('painLogVas')?.value) || 5;
            const noteInput = document.getElementById('painLogNote');
            let areaVal = (areaInput?.value || '').trim();
            if (!areaVal && selectedInjuries.length > 0) {
                const firstCond = INJURY_CONDITIONS.find(c => c.id === selectedInjuries[0]);
                areaVal = firstCond ? firstCond.name.split('(')[0].trim() : 'Chấn thương hiện tại';
            }
            if (!areaVal) areaVal = 'Đánh giá chung';
            if (!Array.isArray(painHistoryLogs)) painHistoryLogs = [];
            painHistoryLogs.push({
                date: dateVal,
                area: areaVal,
                vas: Math.min(10, Math.max(1, vasVal)),
                note: (noteInput?.value || '').trim()
            });
            if (areaInput) areaInput.value = '';
            if (noteInput) noteInput.value = '';
            renderPainHistoryLogsUI();
            saveWorkingDraftToLocal();
            showToastNotification(`📈 Đã ghi nhận điểm đau VAS ${vasVal}/10 cho vùng "${areaVal}"!`, '✅');
        }

        function deletePainHistoryEntry(idx) {
            if (!Array.isArray(painHistoryLogs) || idx < 0 || idx >= painHistoryLogs.length) return;
            painHistoryLogs.splice(idx, 1);
            renderPainHistoryLogsUI();
            saveWorkingDraftToLocal();
        }

        function renderInjuryAffectedPreview() {
            const box = document.getElementById('injuryAffectedExercisesPreview');
            if (!box) return;
            box.innerHTML = '';
            if (selectedInjuries.length === 0) {
                box.innerHTML = `<div class="text-slate-500 italic">Hiện không có chấn thương nào được đánh dấu. Học viên có thể tập luyện toàn bộ các bài tập với cường độ tiêu chuẩn (RPE 8-9).</div>`;
                return;
            }
            EXERCISE_LIBRARY.forEach(ex => {
                const warns = getExerciseWarnings(ex.id);
                if (warns.length > 0) {
                    const hasContra = warns.some(w => w.severity === 'contraindicated');
                    let swapLabel = '';
                    for (const injId of selectedInjuries) {
                        const cond = INJURY_CONDITIONS.find(c => c.id === injId);
                        if (cond && cond.safeSwaps && cond.safeSwaps[ex.id]) {
                            const swapEx = EXERCISE_LIBRARY.find(e => e.id === cond.safeSwaps[ex.id]);
                            if (swapEx) {
                                swapLabel = `🔄 Gợi ý đổi sang: ${swapEx.name}`;
                                break;
                            }
                        }
                    }
                    const div = document.createElement('div');
                    div.className = 'p-2.5 rounded-lg bg-white border border-zinc-200';
                    div.innerHTML = `
                        <div class="flex flex-wrap items-center justify-between gap-1.5">
                            <div class="font-bold text-black">${hasContra ? '⛔' : '⚠️'} ${ex.name} <span class="text-slate-500 font-normal">(${ex.muscle})</span></div>
                            ${swapLabel ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-900">${swapLabel}</span>` : ''}
                        </div>
                        ${warns.map(w => `<div class="text-slate-700 mt-1 pl-2 border-l-2 border-zinc-900">${w.message}</div>`).join('')}
                    `;
                    box.appendChild(div);
                }
            });
        }

        function onInjuryChange() {
            renderInjuryCheckboxes();
            renderInjuryAffectedPreview();
            renderInjuryPrehabProtocol();
            renderPainHistoryLogsUI();

            const badge = document.getElementById('injuryStatusBadge');
            const rpeText = document.getElementById('rpeGuidelineText');
            const rpeHint = document.getElementById('rpeVasHintText');
            const bannerWorkout = document.getElementById('activeInjuryBannerWorkout');
            const detailsList = document.getElementById('activeInjuryDetailsList');
            const digestiveWarn = document.getElementById('digestiveNutritionWarning');
            const badgeTabInjury = document.getElementById('badgeTabInjury');
            const badgeTabWorkout = document.getElementById('badgeTabWorkout');

            if (digestiveWarn) {
                if (selectedInjuries.includes('digestive_gerd')) digestiveWarn.classList.remove('hidden');
                else digestiveWarn.classList.add('hidden');
            }

            const rpePlan = getEffectiveInjuryRpePlan();
            if (rpeText) {
                rpeText.className = 'text-lg font-extrabold text-zinc-900 mt-1 cursor-pointer';
                rpeText.innerText = rpePlan.label;
            }
            if (rpeHint) rpeHint.innerText = rpePlan.hint;

            if (selectedInjuries.length === 0) {
                if (badge) {
                    badge.className = 'text-xs font-bold px-3.5 py-1.5 rounded-full bg-zinc-100 text-black border border-zinc-300';
                    badge.innerText = '✅ Không có chấn thương / Thể trạng bình thường';
                }
                if (bannerWorkout) bannerWorkout.classList.add('hidden');

                if (badgeTabInjury) {
                    badgeTabInjury.className = 'text-[10px] bg-zinc-100 text-black px-2 py-0.5 rounded-full';
                    badgeTabInjury.innerText = 'An toàn';
                }
                if (badgeTabWorkout) {
                    badgeTabWorkout.className = 'text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full';
                    badgeTabWorkout.innerText = '7 ngày';
                }
            } else {
                if (badge) {
                    badge.className = 'text-xs font-bold px-3.5 py-1.5 rounded-full bg-orange-600 text-white border border-orange-600';
                    badge.innerText = `⚠️ ${selectedInjuries.length} chấn thương · VAS cao nhất ${rpePlan.maxVas}/10`;
                }

                if (bannerWorkout) bannerWorkout.classList.remove('hidden');
                if (detailsList) {
                    detailsList.innerHTML = '';
                    selectedInjuries.forEach(id => {
                        const c = INJURY_CONDITIONS.find(item => item.id === id);
                        if (c) {
                            const a = getInjuryAssessment(id);
                            const phaseLabel = a.phase === 'acute' ? 'Cấp tính' : (a.phase === 'subacute' ? 'Bán cấp' : 'Phục hồi');
                            const div = document.createElement('div');
                            div.innerHTML = `• <strong>${c.name}</strong> [VAS ${a.vas}/10 • ${phaseLabel}]: ${c.generalAdvice} <em>(${c.rpeCap})</em>`;
                            detailsList.appendChild(div);
                        }
                    });
                }

                if (badgeTabInjury) {
                    badgeTabInjury.className = 'text-[10px] bg-orange-600 text-white px-2 py-0.5 rounded-full font-bold';
                    badgeTabInjury.innerText = `${selectedInjuries.length} lưu ý`;
                }
                if (badgeTabWorkout) {
                    badgeTabWorkout.className = 'text-[10px] bg-zinc-900 text-white px-2 py-0.5 rounded-full font-bold';
                    badgeTabWorkout.innerText = '⚠️ Lưu ý khớp';
                }
            }

            renderCurrentDayWorkout();
            renderExerciseLibrary();
            renderDaySelector();
        }

        function autoAdjustScheduleRPE() {
            if (selectedInjuries.length === 0) return showToastNotification('Học viên hiện không có chấn thương nào được đánh dấu ở Tab 2!', 'ℹ️');
            const rpePlan = getEffectiveInjuryRpePlan();
            let updatedCount = 0;
            Object.keys(weeklyWorkoutPlan || {}).forEach(dayKey => {
                const items = weeklyWorkoutPlan[dayKey]?.items;
                if (!Array.isArray(items)) return;
                items.forEach(ex => {
                    const warns = getExerciseWarnings(ex.id || ex.name);
                    if (warns.length > 0) {
                        ex.note = `⚠️ Hạ ${rpePlan.shortCap} (VAS ${rpePlan.maxVas}/10) | Kiểm soát kỹ thuật`;
                        updatedCount++;
                    }
                });
            });
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            showToastNotification(`Đã tự động cập nhật ${rpePlan.shortCap} an toàn cho ${updatedCount} bài tập thuộc diện cảnh báo!`, '⚡');
        }

        function autoSwapUnsafeExercisesInSchedule() {
            if (!isCurrentUserAdmin()) {
                return showToastNotification('🔒 Chỉ tài khoản Admin mới được phép thay đổi bài tập trong lịch cố định của học viên!', '🔒');
            }
            if (selectedInjuries.length === 0) {
                return showToastNotification('Chưa có chấn thương nào được chọn ở Tab 2 để thay thế bài tập!', 'ℹ️');
            }
            let swappedCount = 0;
            const swapDetails = [];
            Object.keys(weeklyWorkoutPlan || {}).forEach(dayKey => {
                const items = weeklyWorkoutPlan[dayKey]?.items;
                if (!Array.isArray(items)) return;
                items.forEach((ex, idx) => {
                    let targetSwapId = null;
                    for (const injId of selectedInjuries) {
                        const cond = INJURY_CONDITIONS.find(c => c.id === injId);
                        if (cond && cond.safeSwaps && cond.safeSwaps[ex.id]) {
                            targetSwapId = cond.safeSwaps[ex.id];
                            break;
                        }
                    }
                    if (targetSwapId && targetSwapId !== ex.id) {
                        const swapEx = EXERCISE_LIBRARY.find(e => e.id === targetSwapId);
                        if (swapEx) {
                            const oldName = ex.name;
                            const nextItem = {
                                ...ex,
                                id: swapEx.id,
                                name: swapEx.name,
                                muscle: swapEx.muscle || ex.muscle,
                                equipment: swapEx.equipment || '',
                                note: `🔄 Đổi an toàn từ "${oldName.split('(')[0].trim()}" • RPE 7`
                            };
                            delete nextItem.setLogs;
                            if (typeof apply1RMWeightToExerciseItem === 'function') {
                                apply1RMWeightToExerciseItem(nextItem, null, { overwriteSets: true });
                            }
                            items[idx] = nextItem;
                            swappedCount++;
                            swapDetails.push(`${oldName.split('(')[0].trim()} ➔ ${swapEx.name.split('(')[0].trim()}`);
                        }
                    }
                });
            });
            if (swappedCount === 0) {
                return showToastNotification('Lịch tập hiện tại không có bài chống chỉ định nào cần đổi tự động!', '✅');
            }
            recordStudentAuditLog('injury_swap', `Đổi 1 chạm ${swappedCount} bài an toàn: ${swapDetails.slice(0, 3).join(', ')}`);
            renderCurrentDayWorkout();
            renderDaySelector();
            saveWorkingDraftToLocal();
            if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                pushAllDataToCloud(false, { changedSections: ['workout', 'nutrition'] }).catch(() => {});
            }
            showToastNotification(`🔄 Đã thay thế 1 chạm ${swappedCount} bài tập nguy hiểm sang phương án an toàn & lưu cố định!`, '✅');
        }

        // =========================================================================
        // 6. VẼ SƠ ĐỒ GIẢI PHẪU 2D FLAT VECTOR (HEVY STYLE) & QUẢN LÝ LỊCH TẬP (TAB 3)
        // =========================================================================
        const ANATOMY_SVG_PATHS = {
            // Viền silhouette cơ thể người cơ bản (viewBox 0 0 100 200) - Flat 2D Vector tối giản, ít điểm neo
            outline_front: "M50,6 C55,6 58,10 58,16 C58,22 55,26 50,26 C45,26 42,22 42,16 C42,10 45,6 50,6 Z M45,27 L30,32 C24,34 21,39 20,46 L16,74 L13,98 C12,102 15,105 18,104 L22,98 L26,76 L31,52 L34,74 L35,96 L33,138 L35,178 L33,192 C33,195 39,196 42,194 L44,178 L46,138 L48,104 L52,104 L54,138 L56,178 L58,194 C61,196 67,195 67,192 L65,178 L67,138 L65,96 L66,74 L69,52 L74,76 L78,98 L82,104 C85,105 88,102 87,98 L84,74 L80,46 C79,39 76,34 70,32 L55,27 Z",
            outline_back:  "M50,6 C55,6 58,10 58,16 C58,22 55,26 50,26 C45,26 42,22 42,16 C42,10 45,6 50,6 Z M44,27 L29,32 C23,34 20,39 19,46 L16,74 L13,98 C12,102 15,105 18,104 L22,98 L26,76 L31,52 L35,74 L35,96 L33,138 L35,178 L33,192 C33,195 39,196 42,194 L44,178 L46,138 L48,104 L52,104 L54,138 L56,178 L58,194 C61,196 67,195 67,192 L65,178 L67,138 L65,96 L65,74 L69,52 L74,76 L78,98 L82,104 C85,105 88,102 87,98 L84,74 L81,46 C80,39 77,34 71,32 L56,27 Z",

            // 4 nhóm cơ cốt lõi (Bản nháp Bước 1: Chest, Quads, Lats, Glutes)
            chest:      "M32,35 C37,33 45,34 49,36 L49,51 C43,53 35,51 32,46 Z M68,35 C63,33 55,34 51,36 L51,51 C57,53 65,51 68,46 Z",
            quads:      "M35,98 L47,102 L46,136 C41,138 37,137 34,135 Z M65,98 L53,102 L54,136 C59,138 63,137 66,135 Z",
            lats:       "M32,40 L48,35 L48,72 L35,68 L31,48 Z M68,40 L52,35 L52,72 L65,68 L69,48 Z",
            glutes:     "M35,83 L49,83 L49,102 C42,104 36,101 35,95 Z M65,83 L51,83 L51,102 C58,104 64,101 65,95 Z",

            // Các nhóm cơ bổ trợ để hiển thị trọn vẹn Secondary Muscles của Bench Press & Squat
            shoulders:  "M31,32 C25,34 21,39 21,46 L31,47 L32,35 Z M69,32 C75,34 79,39 79,46 L69,47 L68,35 Z",
            biceps:     "M21,48 L30,49 L27,71 L18,70 Z M79,48 L70,49 L73,71 L82,70 Z",
            triceps:    "M21,48 L30,49 L27,71 L18,70 Z M79,48 L70,49 L73,71 L82,70 Z",
            core:       "M39,53 L61,53 L59,81 L41,81 Z",
            hamstrings: "M35,104 L47,104 L46,136 L34,135 Z M65,104 L53,104 L54,136 L66,135 Z",
            calves:     "M34,141 L45,141 L44,173 L35,173 Z M66,141 L55,141 L56,173 L65,173 Z"
        };

        function renderAnatomySVG(viewType = 'front', primaryMuscles = [], secondaryMuscles = []) {
            const outlineD = viewType === 'back' ? ANATOMY_SVG_PATHS.outline_back : ANATOMY_SVG_PATHS.outline_front;
            const secondaryPaths = (secondaryMuscles || [])
                .filter(m => ANATOMY_SVG_PATHS[m])
                .map(m => `<path d="${ANATOMY_SVG_PATHS[m]}" class="fill-amber-400/60 "/>`)
                .join('');
            const primaryPaths = (primaryMuscles || [])
                .filter(m => ANATOMY_SVG_PATHS[m])
                .map(m => `<path d="${ANATOMY_SVG_PATHS[m]}" class="fill-orange-500 "/>`)
                .join('');

            return `<svg viewBox="0 0 100 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <path d="${outlineD}" class="fill-slate-100 stroke-slate-300 " stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
                ${secondaryPaths}
                ${primaryPaths}
            </svg>`;
        }

        function generateAnatomySVG(svgTypeOrEx) {
            if (svgTypeOrEx && typeof svgTypeOrEx === 'object' && svgTypeOrEx.anatomy) {
                const { view, primary, secondary } = svgTypeOrEx.anatomy;
                return renderAnatomySVG(view, primary, secondary);
            }
            const svgType = typeof svgTypeOrEx === 'string' ? svgTypeOrEx : (svgTypeOrEx?.svgType || 'chest_mid');
            const fallbackMap = {
                chest_mid:       { view: 'front', primary: ['chest'],      secondary: ['shoulders', 'triceps'] },
                chest_upper:     { view: 'front', primary: ['chest'],      secondary: ['shoulders', 'triceps'] },
                chest_lower:     { view: 'front', primary: ['chest'],      secondary: ['triceps', 'shoulders'] },
                chest_iso:       { view: 'front', primary: ['chest'],      secondary: ['shoulders'] },
                back_full:       { view: 'back',  primary: ['lats', 'glutes'], secondary: ['hamstrings', 'shoulders'] },
                back_lats:       { view: 'back',  primary: ['lats'],       secondary: ['biceps', 'shoulders'] },
                back_mid:        { view: 'back',  primary: ['lats'],       secondary: ['shoulders', 'biceps'] },
                back_lower:      { view: 'back',  primary: ['glutes'],     secondary: ['lats', 'hamstrings'] },
                legs_quads:      { view: 'front', primary: ['quads'],      secondary: ['glutes', 'core'] },
                legs_iso:        { view: 'front', primary: ['quads'],      secondary: ['calves'] },
                legs_hams:       { view: 'back',  primary: ['hamstrings'], secondary: ['glutes', 'calves'] },
                legs_glutes:     { view: 'back',  primary: ['glutes'],     secondary: ['hamstrings', 'quads'] },
                legs_calves:     { view: 'back',  primary: ['calves'],     secondary: ['hamstrings'] },
                shoulders_front: { view: 'front', primary: ['shoulders'],  secondary: ['triceps', 'core'] },
                shoulders_side:  { view: 'front', primary: ['shoulders'],  secondary: [] },
                shoulders_rear:  { view: 'back',  primary: ['shoulders'],  secondary: ['lats'] },
                arms_biceps:     { view: 'front', primary: ['biceps'],     secondary: ['shoulders'] },
                arms_triceps:    { view: 'back',  primary: ['triceps'],    secondary: ['shoulders'] },
                core_abs:        { view: 'front', primary: ['core'],       secondary: ['shoulders'] }
            };
            const mapped = fallbackMap[svgType] || fallbackMap.chest_mid;
            return renderAnatomySVG(mapped.view, mapped.primary, mapped.secondary);
        }

        function initDefaultWorkoutPlan() {
            weeklyWorkoutPlan = {
                mon: { title: 'Push A (Ngực - Vai - Tay sau)', items: [
                    { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa, Vai trước, Tay sau', sets: 4, reps: '6-8', note: 'RPE 8 (80% 1RM)', rest: 120 },
                    { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên, Vai trước', sets: 3, reps: '8-10', note: 'RPE 8', rest: 90 },
                    { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Cô lập Ngực giữa', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 60 },
                    { id: 'lateral_raise', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Cơ vai giữa (Side Delts)', sets: 4, reps: '12-15', note: 'Kiểm soát', rest: 60 },
                    { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau (Triceps)', sets: 3, reps: '10-15', note: 'RPE 8.5', rest: 60 },
                    { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', sets: 3, reps: '12-15', note: 'Kéo giãn sâu', rest: 60 }
                ]},
                tue: { title: 'Pull A (Lưng - Xô - Tay trước)', items: [
                    { id: 'deadlift', name: 'Conventional / Sumo Deadlift (Kéo lưng đòn)', muscle: 'Chuỗi sau, Lưng dưới', sets: 3, reps: '5', note: 'Dùng Straps, RPE 8', rest: 150 },
                    { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô (Lats)', sets: 4, reps: '8-12', note: 'RPE 8', rest: 90 },
                    { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa', sets: 3, reps: '10-12', note: 'Ép bả vai', rest: 75 },
                    { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Cơ xoay vai', sets: 3, reps: '15', note: 'Bảo vệ khớp vai', rest: 60 },
                    { id: 'barbell_curl', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước', sets: 3, reps: '8-12', note: 'RPE 8', rest: 60 },
                    { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa dày cánh tay)', muscle: 'Cánh tay quay, Tay trước', sets: 3, reps: '10-12', note: 'Cổ tay thẳng', rest: 60 }
                ]},
                wed: { title: 'Legs A (Chân - Mông - Bụng)', items: [
                    { id: 'barbell_squat', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước, Mông', sets: 4, reps: '6-8', note: 'RPE 8', rest: 150 },
                    { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 3, reps: '8-10', note: 'Căng đùi sau', rest: 120 },
                    { id: 'leg_press', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10-12', note: 'RPE 8', rest: 90 },
                    { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau (Hamstrings)', sets: 3, reps: '12-15', note: 'Móc sâu giữ 1s', rest: 60 },
                    { id: 'calf_raise', name: 'Standing Smith / DB Calf Raise (Nhón bắp chân đứng)', muscle: 'Bắp chân', sets: 3, reps: '15-20', note: 'Hết biên độ', rest: 60 },
                    { id: 'hanging_leg_raise', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng', sets: 3, reps: '12-15', note: 'Kiểm soát', rest: 60 }
                ]},
                thu: { title: 'Nghỉ ngơi / Phục hồi chủ động', items: [] },
                fri: { title: 'Upper Body (Thân Trên Toàn Diện)', items: [
                    { id: 'overhead_press', name: 'Overhead Press - OHP (Đẩy vai đứng/ngồi)', muscle: 'Vai, Tay sau', sets: 4, reps: '6-8', note: 'RPE 8', rest: 120 },
                    { id: 'barbell_row', name: 'Bent-Over Barbell Row (Gập người kéo tạ đòn)', muscle: 'Lưng giữa, Xô', sets: 4, reps: '8-10', note: 'RPE 8', rest: 90 },
                    { id: 'chest_dips', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới, Tay sau', sets: 3, reps: '8-12', note: 'RPE 8', rest: 90 },
                    { id: 'straight_arm_pulldown', name: 'Straight Arm Cable Pulldown / DB Pullover', muscle: 'Cô lập Cơ xô (Lats)', sets: 3, reps: '12-15', note: 'Ép sát đùi', rest: 60 },
                    { id: 'reverse_pec_deck', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau (Rear Delts)', sets: 3, reps: '12-15', note: 'Mở rộng vai sau', rest: 60 },
                    { id: 'incline_db_curl', name: 'Incline Dumbbell Curl (Cuốn tạ đơn ghế dốc)', muscle: 'Đầu dài cơ nhị đầu', sets: 3, reps: '10-12', note: 'Kéo giãn tay trước', rest: 60 }
                ]},
                sat: { title: 'Lower Body (Thân Dưới & Core)', items: [
                    { id: 'hip_thrust', name: 'Barbell / DB Hip Thrust (Đẩy hông kích hoạt mông)', muscle: 'Cơ mông lớn', sets: 4, reps: '8-12', note: 'Siết đỉnh 2s', rest: 90 },
                    { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: 'RPE 8', rest: 90 },
                    { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước (Quadriceps)', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 60 },
                    { id: 'seated_calf_raise', name: 'Smith Machine Seated Calf Raise (Nhón bắp chân ngồi máy Smith)', muscle: 'Bắp chân sâu', sets: 3, reps: '15-20', note: 'Giữ đỉnh 1s', rest: 45 },
                    { id: 'cable_crunch', name: 'Kneeling Cable Crunch (Quỳ gập bụng kéo cáp)', muscle: 'Cơ bụng 6 múi', sets: 3, reps: '12-15', note: 'Cuộn đốt sống ngực', rest: 60 }
                ]},
                sun: { title: 'Nghỉ hoàn toàn (Rest Day)', items: [] }
            };
        }

        function selectWorkoutDay(dayKey) {
            if (!dayKey) return;
            currentSelectedDay = dayKey;
            renderDaySelector();
            renderCurrentDayWorkout();
        }

        function getShortDayChipCode(dayObj, idx) {
            const key = String(dayObj?.key || '');
            const map = { mon: 'T2', tue: 'T3', wed: 'T4', thu: 'T5', fri: 'T6', sat: 'T7', sun: 'CN' };
            if (map[key]) return map[key];
            if (key.startsWith('day_') || key.startsWith('d_')) {
                const num = parseInt(key.replace(/\D/g, ''), 10) || (idx + 1);
                return `B${num}`;
            }
            return String(dayObj?.label || `B${idx + 1}`).split('•')[0].trim().slice(0, 6);
        }

        function renderWorkoutWeeklySummaryStrip() {
            const strip = document.getElementById('workoutWeeklySummaryStrip');
            if (!strip) return;
            const days = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            let activeDaysCount = 0;
            let restDaysCount = 0;
            let totalExercises = 0;
            let totalSets = 0;
            let flaggedExercises = 0;

            days.forEach(d => {
                const dayData = weeklyWorkoutPlan[d.key] || { title: 'Nghỉ', items: [] };
                const items = Array.isArray(dayData.items) ? dayData.items : [];
                if (items.length > 0) {
                    activeDaysCount++;
                    totalExercises += items.length;
                    items.forEach(item => {
                        const rawSets = parseInt(item.sets) || 0;
                        totalSets += (typeof getDeloadEffectiveSets === 'function') ? getDeloadEffectiveSets(rawSets) : rawSets;
                        if (typeof getExerciseWarnings === 'function' && getExerciseWarnings(item.id || item.name).length > 0) {
                            flaggedExercises++;
                        }
                    });
                } else {
                    restDaysCount++;
                }
            });

            const modeLabel = (typeof workoutSplitMode !== 'undefined' && workoutSplitMode === 'rolling')
                ? `Chu kỳ ${days.length} buổi`
                : 'Tổng quan tuần';

            strip.innerHTML = `
                <div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-semibold text-slate-600">
                    <span class="font-extrabold text-slate-900">${modeLabel}:</span>
                    <span><strong class="text-slate-900">${activeDaysCount}</strong> buổi tập</span>
                    <span class="text-slate-300">·</span>
                    <span><strong class="text-slate-700">${restDaysCount}</strong> ngày nghỉ</span>
                    <span class="text-slate-300">·</span>
                    <span><strong class="text-slate-900">${totalExercises}</strong> bài</span>
                    <span class="text-slate-300">·</span>
                    <span><strong class="text-orange-600">${totalSets}</strong> hiệp</span>
                </div>
                ${flaggedExercises > 0
                    ? `<span class="text-[11px] font-bold text-rose-700">⚠️ ${flaggedExercises} bài cần lưu ý chấn thương</span>`
                    : `<span class="text-[11px] text-slate-400">Vuốt ngang để chọn buổi</span>`
                }
            `;
        }

        function renderDaySelector() {
            const bar = document.getElementById('daySelectorBar');
            if (!bar) return;
            bar.innerHTML = '';
            bar.className = 'flex items-stretch gap-1.5 overflow-x-auto pb-1 no-scrollbar no-print';
            const days = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            days.forEach((d, idx) => {
                const dayData = weeklyWorkoutPlan[d.key] || { title: 'Nghỉ', items: [] };
                const items = Array.isArray(dayData.items) ? dayData.items : [];
                const isSelected = d.key === currentSelectedDay;
                const isRest = items.length === 0;
                const shortCode = getShortDayChipCode(d, idx);

                let redCount = 0;
                items.forEach(item => {
                    if (getExerciseWarnings(item.id || item.name).length > 0) redCount++;
                });

                const rawTitle = String(dayData.title || '').trim();
                const shortFocus = isRest
                    ? 'Nghỉ ngơi'
                    : (rawTitle ? rawTitle.split('(')[0].replace(/^Buổi\s*\d+\s*[:•-]\s*/i, '').trim() : 'Buổi tập');

                const btn = document.createElement('button');
                btn.type = 'button';
                btn.onclick = () => selectWorkoutDay(d.key);
                btn.className = `day-strip-tab ${isSelected ? 'day-strip-tab-active' : (isRest ? 'day-strip-tab-rest' : '')}`;
                btn.innerHTML = `
                    <div class="flex items-center justify-between gap-2 text-xs font-extrabold leading-tight">
                        <span>${shortCode}</span>
                        <div class="flex items-center gap-1 shrink-0">
                            ${redCount > 0 ? `<span class="bg-rose-600 text-white text-[10px] px-1 py-0.5 rounded font-black leading-none" title="${redCount} bài có cảnh báo chấn thương">!${redCount}</span>` : ''}
                            <span class="day-strip-count text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${isSelected ? 'bg-orange-600 text-white' : (isRest ? 'bg-slate-200/70 text-slate-500' : 'bg-slate-100 text-slate-700')}">${isRest ? 'Nghỉ' : `${items.length} bài`}</span>
                        </div>
                    </div>
                    <div class="day-strip-sub text-[11px] font-medium truncate mt-1 ${isSelected ? 'text-zinc-200' : (isRest ? 'text-slate-400' : 'text-slate-500')}">${escapeHtmlVi(shortFocus)}</div>
                `;
                bar.appendChild(btn);
            });
            renderWorkoutWeeklySummaryStrip();
        }

        function updateDayTitle(val) {
            if (!weeklyWorkoutPlan[currentSelectedDay]) weeklyWorkoutPlan[currentSelectedDay] = { title: val, items: [] };
            weeklyWorkoutPlan[currentSelectedDay].title = val;
            renderDaySelector();
            saveWorkingDraftToLocal();
        }

        let _workoutAutoSaveTimer = null;

        function setWorkoutAutoSaveStatusBadge(text, isVisible = true) {
            const el = document.getElementById('workoutAutoSaveStatus');
            if (!el) return;
            if (!isVisible || !text) {
                el.classList.add('hidden');
                return;
            }
            el.innerText = text;
            el.classList.remove('hidden');
        }

        function scheduleWorkoutAutoSave() {
            if (typeof _isLoadingProfile !== 'undefined' && _isLoadingProfile) return;
            const activeName = (document.getElementById('clientName')?.value || window.currentActiveProfileName || '').trim();
            if (!activeName) return;
            const profiles = (typeof getProfiles === 'function') ? getProfiles() : {};
            const existing = profiles[activeName];
            if (!existing) return;
            if (typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(existing, activeName)) return;

            setWorkoutAutoSaveStatusBadge('⏳ Đang tự lưu...', true);
            if (_workoutAutoSaveTimer) clearTimeout(_workoutAutoSaveTimer);
            _workoutAutoSaveTimer = setTimeout(() => {
                _workoutAutoSaveTimer = null;
                try {
                    const latestProfiles = getProfiles();
                    const prevProf = latestProfiles[activeName];
                    if (!prevProf) return;
                    const screenState = (typeof collectCurrentScreenState === 'function') ? collectCurrentScreenState() : {};
                    const stamped = (typeof stampChangedProfileSections === 'function')
                        ? stampChangedProfileSections(prevProf, { ...prevProf, ...screenState, clientName: activeName }, ['workout'])
                        : { ...prevProf, ...screenState, clientName: activeName, updatedAt: new Date().toISOString() };
                    latestProfiles[activeName] = (typeof normalizeProfileSchema === 'function')
                        ? normalizeProfileSchema(stamped, activeName)
                        : stamped;
                    saveProfilesSafe(latestProfiles);
                    if (typeof setUnsavedChangesFlag === 'function') setUnsavedChangesFlag(false);

                    const now = new Date();
                    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                    setWorkoutAutoSaveStatusBadge(`✓ Tự lưu ${hhmm}`, true);

                    if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                            if (typeof enqueueOfflineSectionChange === 'function') {
                                enqueueOfflineSectionChange(activeName, ['workout'], prevProf.uid || '').catch(() => {});
                            }
                        } else if (typeof hasCompletedInitialCloudFetch !== 'undefined' && hasCompletedInitialCloudFetch) {
                            pushAllDataToCloud(false, {
                                onlyCurrentProfile: true,
                                clientName: activeName,
                                changedSections: ['workout']
                            }).catch(() => {});
                        }
                    }
                } catch (_err) {}
            }, 1600);
        }

        function updateWorkoutItem(idx, field, val) {
            weeklyWorkoutPlan[currentSelectedDay].items[idx][field] = val;
            if (field === 'sets') {
                const total = weeklyWorkoutPlan[currentSelectedDay].items.reduce((acc, i) => acc + (parseInt(i.sets) || 0), 0);
                document.getElementById('dayTotalSets').innerText = total;
            }
            if (typeof renderWeeklyVolumeDashboard === 'function') {
                renderWeeklyVolumeDashboard();
            }
            saveWorkingDraftToLocal();
            scheduleWorkoutAutoSave();
        }

        function removeWorkoutItem(idx) {
            const dayKey = currentSelectedDay;
            const list = weeklyWorkoutPlan[dayKey]?.items;
            if (!Array.isArray(list) || idx < 0 || idx >= list.length) return;
            const removedItem = JSON.parse(JSON.stringify(list[idx]));
            list.splice(idx, 1);
            renderCurrentDayWorkout();
            renderDaySelector();
            renderWeeklyVolumeDashboard();
            saveWorkingDraftToLocal();
            showToastNotification(`Đã xóa "${removedItem.name || 'bài tập'}"`, '🗑️', {
                duration: 5500,
                undoLabel: '↩️ Hoàn tác',
                onUndo: () => {
                    if (!weeklyWorkoutPlan[dayKey]) weeklyWorkoutPlan[dayKey] = { title: 'Buổi tập', items: [] };
                    if (!Array.isArray(weeklyWorkoutPlan[dayKey].items)) weeklyWorkoutPlan[dayKey].items = [];
                    const insertAt = Math.min(idx, weeklyWorkoutPlan[dayKey].items.length);
                    weeklyWorkoutPlan[dayKey].items.splice(insertAt, 0, removedItem);
                    renderCurrentDayWorkout();
                    renderDaySelector();
                    renderWeeklyVolumeDashboard();
                    saveWorkingDraftToLocal();
                    showToastNotification(`Đã khôi phục "${removedItem.name || 'bài tập'}"!`, '✅');
                }
            });
        }

        function clearCurrentDayWorkout() {
            const dayKey = currentSelectedDay;
            const prevDaySnapshot = weeklyWorkoutPlan[dayKey]
                ? JSON.parse(JSON.stringify(weeklyWorkoutPlan[dayKey]))
                : null;
            weeklyWorkoutPlan[dayKey] = { title: 'Nghỉ ngơi (Rest Day)', items: [] };
            renderCurrentDayWorkout();
            renderDaySelector();
            renderWeeklyVolumeDashboard();
            saveWorkingDraftToLocal();
            showToastNotification('Đã xóa lịch tập của ngày đang chọn!', '🧹', prevDaySnapshot && prevDaySnapshot.items?.length > 0 ? {
                duration: 5500,
                undoLabel: '↩️ Hoàn tác',
                onUndo: () => {
                    weeklyWorkoutPlan[dayKey] = prevDaySnapshot;
                    renderCurrentDayWorkout();
                    renderDaySelector();
                    renderWeeklyVolumeDashboard();
                    saveWorkingDraftToLocal();
                    showToastNotification('Đã khôi phục lại lịch tập ngày vừa xóa!', '✅');
                }
            } : null);
        }

        function addExerciseFromLibrary(exId) {
            const ex = EXERCISE_LIBRARY.find(e => e.id === exId);
            if (!ex) return;
            if (!weeklyWorkoutPlan[currentSelectedDay]) {
                weeklyWorkoutPlan[currentSelectedDay] = { title: 'Buổi tập tùy chỉnh', items: [] };
            }
            const warns = getExerciseWarnings(ex.id);
            const autoNote = warns.length > 0 ? '⚠️ Hạ RPE 6.5-7 (Lưu ý chấn thương)' : (selectedInjuries.length > 0 ? 'RPE 7.5' : 'RPE 8');

            const newItem = {
                id: ex.id,
                name: ex.name,
                muscle: ex.muscle,
                equipment: ex.equipment || '',
                sets: ex.defaultSets,
                reps: ex.defaultReps,
                note: autoNote,
                rest: warns.length > 0 ? Math.max(120, ex.defaultRest) : ex.defaultRest,
                tempo: ex.defaultTempo || '3-0-1-0',
                rir: ex.defaultRir || '1-2 RIR'
            };
            if (typeof apply1RMWeightToExerciseItem === 'function') {
                apply1RMWeightToExerciseItem(newItem, null, { overwriteSets: true });
            }
            weeklyWorkoutPlan[currentSelectedDay].items.push(newItem);
            renderCurrentDayWorkout();
            renderDaySelector();
            saveWorkingDraftToLocal();
            showToastNotification(`Đã thêm "${ex.name}" vào lịch tập!`, '➕');
        }

        function addCustomTypedExercise() {
            const name = document.getElementById('customExName').value.trim();
            const muscle = document.getElementById('customExMuscle').value;
            if (!name) return showToastNotification('Vui lòng nhập tên bài tập!', '⚠️');
            if (!weeklyWorkoutPlan[currentSelectedDay]) {
                weeklyWorkoutPlan[currentSelectedDay] = { title: 'Buổi tập tùy chỉnh', items: [] };
            }
            const newItem = {
                id: 'custom_' + Date.now(),
                name: name,
                muscle: muscle,
                sets: 3,
                reps: '10-12',
                note: selectedInjuries.length > 0 ? 'RPE 7-7.5' : 'RPE 8',
                rest: 75
            };
            if (typeof apply1RMWeightToExerciseItem === 'function') {
                apply1RMWeightToExerciseItem(newItem, null, { overwriteSets: true });
            }
            weeklyWorkoutPlan[currentSelectedDay].items.push(newItem);
            document.getElementById('customExName').value = '';
            renderCurrentDayWorkout();
            renderDaySelector();
            saveWorkingDraftToLocal();
            showToastNotification(`Đã thêm bài tập "${name}"!`, '➕');
        }

        let currentEquipmentFilter = 'all';
        let currentExerciseSearchQuery = '';

        function normalizeSearchVietnamese(str) {
            return String(str || '')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/đ/g, 'd')
                .replace(/Đ/g, 'D')
                .toLowerCase()
                .trim();
        }

        function filterExercises(cat) {
            currentExerciseFilter = cat || 'all';
            renderExerciseLibrary();
        }

        function filterExercisesByEquipment(equip) {
            currentEquipmentFilter = equip || 'all';
            renderExerciseLibrary();
        }

        function onExerciseLibSearchInput(val) {
            currentExerciseSearchQuery = String(val || '');
            renderExerciseLibrary();
        }

        function resetExerciseLibraryFilters() {
            currentExerciseFilter = 'all';
            currentEquipmentFilter = 'all';
            currentExerciseSearchQuery = '';
            const inp = document.getElementById('exerciseLibSearchInput');
            if (inp) inp.value = '';
            renderExerciseLibrary();
        }

        function updateExerciseLibraryFilterChipStates() {
            // 1. Highlight chip Nhóm cơ / Mục tiêu
            document.querySelectorAll('#exLibCatFilterBar [data-cat-filter]').forEach(btn => {
                const key = btn.getAttribute('data-cat-filter');
                const active = key === currentExerciseFilter;
                if (active) {
                    btn.className = 'ex-cat-chip px-3 py-1.5 rounded-lg bg-orange-600 text-white font-bold shadow-sm hover:bg-orange-700 transition';
                } else if (key === 'flagged') {
                    btn.className = 'ex-cat-chip px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold transition';
                } else if (key === 'forearms') {
                    btn.className = 'ex-cat-chip px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold transition';
                } else if (key === 'cardio') {
                    btn.className = 'ex-cat-chip px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold transition';
                } else {
                    btn.className = 'ex-cat-chip px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-zinc-100 text-slate-700 font-semibold transition';
                }
            });

            // 2. Đếm số lượng theo thiết bị (trong tập đang lọc theo nhóm cơ hiện tại) + Highlight chip Thiết bị
            let basePool = EXERCISE_LIBRARY;
            if (currentExerciseFilter === 'flagged') {
                basePool = EXERCISE_LIBRARY.filter(e => getExerciseWarnings(e.id).length > 0);
            } else if (currentExerciseFilter !== 'all') {
                basePool = EXERCISE_LIBRARY.filter(e => e.cat === currentExerciseFilter);
            }
            const equipCounts = { all: basePool.length };
            basePool.forEach(e => {
                const eq = (typeof getExerciseEquipmentKey === 'function') ? getExerciseEquipmentKey(e) : (e.equipment || 'free_weights');
                equipCounts[eq] = (equipCounts[eq] || 0) + 1;
            });

            document.querySelectorAll('#exLibEquipFilterBar [data-equip-filter]').forEach(btn => {
                const key = btn.getAttribute('data-equip-filter');
                const active = key === currentEquipmentFilter;
                const meta = (typeof EQUIPMENT_META !== 'undefined' && EQUIPMENT_META[key]) ? EQUIPMENT_META[key] : null;
                const cnt = equipCounts[key] || 0;
                if (key === 'all') {
                    btn.textContent = `Tất cả thiết bị (${cnt})`;
                    btn.className = active
                        ? 'ex-equip-chip px-2.5 py-1 rounded-lg bg-zinc-900 text-white font-bold border border-zinc-900 shadow-sm transition'
                        : 'ex-equip-chip px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold border border-slate-200 transition';
                } else if (meta) {
                    btn.textContent = `${meta.icon} ${meta.label} (${cnt})`;
                    btn.className = active
                        ? 'ex-equip-chip px-2.5 py-1 rounded-lg bg-zinc-900 text-white font-bold border border-zinc-900 shadow-sm transition'
                        : `ex-equip-chip px-2.5 py-1 rounded-lg ${meta.badgeClass} border font-semibold hover:opacity-90 transition`;
                }
            });
        }

        function renderExerciseLibrary() {
            document.querySelectorAll('.js-ex-lib-count').forEach(el => {
                el.innerText = EXERCISE_LIBRARY.length;
            });
            updateExerciseLibraryFilterChipStates();

            const grid = document.getElementById('exerciseLibraryGrid');
            if (!grid) return;
            grid.innerHTML = '';

            let filtered = EXERCISE_LIBRARY;
            if (currentExerciseFilter === 'flagged') {
                filtered = filtered.filter(e => getExerciseWarnings(e.id).length > 0);
            } else if (currentExerciseFilter !== 'all') {
                filtered = filtered.filter(e => e.cat === currentExerciseFilter);
            }

            if (currentEquipmentFilter && currentEquipmentFilter !== 'all') {
                filtered = filtered.filter(e => {
                    const eq = (typeof getExerciseEquipmentKey === 'function') ? getExerciseEquipmentKey(e) : (e.equipment || 'free_weights');
                    return eq === currentEquipmentFilter;
                });
            }

            const qNorm = normalizeSearchVietnamese(currentExerciseSearchQuery);
            if (qNorm) {
                filtered = filtered.filter(e => {
                    const eqMeta = (typeof getExerciseEquipmentMeta === 'function') ? getExerciseEquipmentMeta(e) : null;
                    const hay = normalizeSearchVietnamese(`${e.name} ${e.muscle} ${e.cue || ''} ${eqMeta ? eqMeta.label : ''}`);
                    return hay.includes(qNorm);
                });
            }

            const countBadge = document.getElementById('exerciseLibMatchCount');
            if (countBadge) {
                countBadge.innerText = `Hiển thị ${filtered.length} / ${EXERCISE_LIBRARY.length} bài`;
            }

            if (filtered.length === 0) {
                grid.innerHTML = `<div class="col-span-full py-6 text-center text-slate-400 italic space-y-2"><div>Không có bài tập nào khớp bộ lọc nhóm cơ &amp; thiết bị hiện tại.</div><button type="button" onclick="resetExerciseLibraryFilters()" class="px-3 py-1.5 rounded-lg bg-orange-600 text-white text-xs font-bold not-italic">↺ Hiện lại tất cả ${EXERCISE_LIBRARY.length} bài</button></div>`;
                return;
            }

            filtered.forEach(ex => {
                const warnings = getExerciseWarnings(ex.id);
                const isFlagged = warnings.length > 0;
                const hasContraindicated = warnings.some(w => w.severity === 'contraindicated');
                const equipBadgeHtml = (typeof buildEquipmentBadgeHtml === 'function') ? buildEquipmentBadgeHtml(ex, false) : '';

                const card = document.createElement('div');
                card.className = isFlagged 
                    ? (hasContraindicated
                        ? 'contraindicated-rose-card border-2 border-zinc-900 rounded-xl p-3.5 flex flex-col justify-between gap-3 shadow-sm'
                        : 'caution-amber-card border border-zinc-900 rounded-xl p-3.5 flex flex-col justify-between gap-3 shadow-sm')
                    : 'bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between gap-3 hover:border-zinc-300 transition';

                const warningBadgesHtml = isFlagged
                    ? warnings.map(w => w.severity === 'contraindicated'
                        ? `<div class="text-[11px] bg-zinc-100 border border-zinc-300 text-black p-2 rounded-lg mt-1.5 leading-snug">${w.message}</div>`
                        : `<div class="text-[11px] bg-zinc-100 border border-zinc-300 text-black p-2 rounded-lg mt-1.5 leading-snug">${w.message}</div>`
                    ).join('')
                    : '';

                card.innerHTML = `
                    <div>
                        <div class="flex gap-3 items-start">
                            <div class="w-12 h-24 flex-shrink-0">
                                ${ex.anatomy ? renderAnatomySVG(ex.anatomy.view, ex.anatomy.primary, ex.anatomy.secondary) : generateAnatomySVG(ex)}
                            </div>
                            <div class="space-y-1 flex-1">
                                <div class="flex flex-wrap gap-1 items-center">
                                    <span class="text-[10px] font-bold px-2 py-0.5 rounded ${ex.type === 'Compound' ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-700'}">${ex.type}</span>
                                    ${equipBadgeHtml}
                                    ${ex.cat === 'forearms' ? '<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">✊ Cẳng tay</span>' : ''}
                                    ${ex.cat === 'cardio' ? '<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">🫀 LISS Zone 2</span>' : ''}
                                    ${isFlagged ? (hasContraindicated
                                        ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-900 text-white uppercase">⛔ Chống chỉ định</span>'
                                        : '<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-900 text-white">⚠️ Lưu ý điều chỉnh</span>') : ''}
                                </div>
                                <h3 class="text-xs font-bold ${isFlagged ? 'text-black' : 'text-slate-800'} leading-snug">${ex.name}</h3>
                                <p class="text-[11px] text-zinc-900 font-semibold">🎯 ${ex.muscle}</p>
                                <p class="text-[11px] text-slate-500 leading-relaxed">${ex.cue}</p>
                            </div>
                        </div>
                        ${warningBadgesHtml}
                    </div>
                    <div class="flex justify-between items-center pt-2 border-t border-slate-200 text-[11px]">
                        <span class="text-slate-500">Đề xuất: <strong class="text-slate-800">${ex.defaultSets}x${ex.defaultReps}</strong></span>
                        <button onclick="addExerciseFromLibrary('${ex.id}')" class="px-2.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg transition">
                            + Thêm vào ngày chọn
                        </button>
                    </div>
                `;
                grid.appendChild(card);
            });

            if (document.documentElement.classList.contains('dark')) {
                applyDarkModeUI(true);
            }
        }

        // =========================================================================
        // P1 + F1 + F3 (v13.0.0): HỆ TẬP LUYỆN NATURAL/ENHANCED, MẪU RIÊNG PT & MESOCYCLE
        // =========================================================================
        let currentAthleteTier = 'natural';
        let currentMesocycleWeek = 1;
        const PT_CUSTOM_TPL_KEY = 'macro_pt_custom_programs_v13';

        function getAthleteTier() {
            return currentAthleteTier === 'enhanced' ? 'enhanced' : 'natural';
        }

        function getAthleteTierMeta() {
            const tier = getAthleteTier();
            if (typeof ATHLETE_TIER_CONFIG !== 'undefined' && ATHLETE_TIER_CONFIG[tier]) {
                return ATHLETE_TIER_CONFIG[tier];
            }
            return { key: 'natural', badge: '🟢 NATURAL', optimalMin: 10, optimalMax: 18, nearMrvMax: 20, overloadAbove: 20, barScaleMax: 24, deloadCycleWeeks: 6, proteinHint: '1.8–2.2 g/kg', summary: '' };
        }

        function renderAthleteTierUI() {
            const tier = getAthleteTier();
            const meta = getAthleteTierMeta();
            const btnNat = document.getElementById('btnTierNatural');
            const btnEnh = document.getElementById('btnTierEnhanced');
            const sumEl = document.getElementById('workoutAthleteTierSummaryText');

            if (btnNat) {
                btnNat.className = tier === 'natural'
                    ? 'tier-btn-active-natural px-2.5 py-1 rounded-md text-[11px] font-extrabold border border-transparent transition'
                    : 'px-2.5 py-1 rounded-md text-[11px] font-extrabold text-slate-600 hover:bg-slate-200 border border-transparent transition';
            }
            if (btnEnh) {
                btnEnh.className = tier === 'enhanced'
                    ? 'tier-btn-active-enhanced px-2.5 py-1 rounded-md text-[11px] font-extrabold border border-transparent transition'
                    : 'px-2.5 py-1 rounded-md text-[11px] font-extrabold text-slate-600 hover:bg-slate-200 border border-transparent transition';
            }
            if (sumEl) {
                sumEl.innerText = `MRV: ${meta.optimalMin}–${meta.optimalMax} sets tối ưu (>${meta.overloadAbove} quá tải) • Deload mỗi ${meta.deloadCycleWeeks} tuần • Đạm ${meta.proteinHint}`;
            }
        }

        function setAthleteTier(tier, silent = false) {
            currentAthleteTier = (tier === 'enhanced') ? 'enhanced' : 'natural';
            const meta = getAthleteTierMeta();
            if (currentMesocycleWeek > meta.deloadCycleWeeks) currentMesocycleWeek = meta.deloadCycleWeeks;
            renderAthleteTierUI();
            renderMesocycleTrackerUI();
            if (typeof renderWeeklyVolumeDashboard === 'function') renderWeeklyVolumeDashboard();
            if (selectedWorkoutProgramKey) renderWorkoutProgramBanner(selectedWorkoutProgramKey);
            if (!silent) {
                saveWorkingDraftToLocal();
                showToastNotification(`${meta.badge}: Đã đồng bộ ngưỡng MRV (${meta.optimalMin}–${meta.optimalMax} sets) & Chu kỳ Deload ${meta.deloadCycleWeeks} tuần!`, '🧬');
            }
        }

        function changeMesocycleWeek(delta) {
            const maxW = getAthleteTierMeta().deloadCycleWeeks || 6;
            let nextW = (parseInt(currentMesocycleWeek) || 1) + delta;
            if (nextW < 1) nextW = 1;
            if (nextW > maxW) nextW = 1; // Xoay vòng sang Chu kỳ mới (Tuần 1)
            currentMesocycleWeek = nextW;
            renderMesocycleTrackerUI();
            saveWorkingDraftToLocal();
        }

        function renderMesocycleTrackerUI() {
            const bar = document.getElementById('mesocycleTrackerBar');
            if (!bar) return;
            const meta = getAthleteTierMeta();
            const totalWeeks = meta.deloadCycleWeeks || 6;
            const curWeek = Math.max(1, Math.min(totalWeeks, parseInt(currentMesocycleWeek) || 1));
            currentMesocycleWeek = curWeek;

            const lowReadyDays = (typeof getConsecutiveLowReadinessDays === 'function') ? getConsecutiveLowReadinessDays(55) : 0;
            const isDeloadWeekReached = curWeek >= totalWeeks;
            const needAutoDeload = !isDeloadWeek && (isDeloadWeekReached || lowReadyDays >= 3);

            const dotsHtml = Array.from({ length: totalWeeks }, (_, i) => {
                const wNum = i + 1;
                const cls = wNum === totalWeeks
                    ? (curWeek === totalWeeks ? 'meso-week-dot meso-week-dot-deload' : 'meso-week-dot')
                    : (wNum < curWeek ? 'meso-week-dot meso-week-dot-done' : (wNum === curWeek ? 'meso-week-dot meso-week-dot-current' : 'meso-week-dot'));
                return `<span class="${cls}" title="Tuần ${wNum}/${totalWeeks}${wNum === totalWeeks ? ' (Tuần Deload)' : ''}"></span>`;
            }).join('');

            const deloadReason = lowReadyDays >= 3
                ? `Daily Readiness < 55% liên tiếp ${lowReadyDays} ngày`
                : `Đã tới Tuần ${curWeek}/${totalWeeks} của chu kỳ ${meta.badge}`;

            bar.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-extrabold text-slate-800">📆 Chu kỳ Mesocycle:</span>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${curWeek >= totalWeeks ? 'bg-emerald-600 text-white' : 'bg-orange-50 text-orange-700 border border-orange-200'}">Tuần ${curWeek} / ${totalWeeks}${curWeek === totalWeeks ? ' (Deload)' : ''}</span>
                        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${meta.key === 'enhanced' ? 'tier-badge-enhanced' : 'tier-badge-natural'}">${meta.badge}</span>
                    </div>
                    <div class="flex items-center gap-1">
                        <button type="button" onclick="changeMesocycleWeek(-1)" class="px-2 py-0.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-md text-[11px] font-extrabold text-slate-700" title="Lùi tuần">◀</button>
                        <button type="button" onclick="changeMesocycleWeek(1)" class="px-2.5 py-0.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-md text-[11px] font-extrabold text-slate-700" title="Sang tuần tiếp theo">${curWeek >= totalWeeks ? '↺ Chu kỳ mới' : 'Tuần tiếp ▶'}</button>
                    </div>
                </div>
                <div class="flex items-center gap-1.5">${dotsHtml}</div>
                ${needAutoDeload ? `
                <div class="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-2 text-[11px] text-amber-900">
                    <span>🌿 <strong>Gợi ý Deload tự động:</strong> ${deloadReason}. Nên giảm tải 1 tuần (-40% sets, -15% tạ) để phục hồi CNS &amp; khớp!</span>
                    <button type="button" onclick="toggleDeloadWeekMode()" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-extrabold text-[11px] whitespace-nowrap transition">🌿 Bật Deload ngay</button>
                </div>` : ''}
            `;
        }

        function getPtCustomWorkoutTemplates() {
            try {
                return JSON.parse(localStorage.getItem(PT_CUSTOM_TPL_KEY) || '{}') || {};
            } catch (e) {
                return {};
            }
        }

        function savePtCustomWorkoutTemplates(map) {
            try { localStorage.setItem(PT_CUSTOM_TPL_KEY, JSON.stringify(map || {})); } catch (e) {}
        }

        function populateCustomTemplatesOptgroup() {
            const group = document.getElementById('ptCustomTemplatesOptgroup');
            if (!group) return;
            const map = getPtCustomWorkoutTemplates();
            const keys = Object.keys(map);
            if (keys.length === 0) {
                group.innerHTML = `<option value="" disabled>(Chưa có mẫu riêng — bấm "💾 Lưu mẫu riêng")</option>`;
            } else {
                group.innerHTML = keys.map(k => {
                    const p = map[k];
                    const tBadge = p.tier === 'enhanced' ? '🟣' : (p.tier === 'hybrid' ? '🔵' : '🟢');
                    return `<option value="${k}">⭐ ${tBadge} ${p.title}</option>`;
                }).join('');
            }
            const delBtn = document.getElementById('btnDeleteCustomWorkoutTpl');
            if (delBtn) {
                delBtn.classList.toggle('hidden', !(selectedWorkoutProgramKey && selectedWorkoutProgramKey.startsWith('custom_') && map[selectedWorkoutProgramKey]));
            }
        }

        function saveCurrentPlanAsCustomTemplate() {
            if (!isCurrentUserAdmin()) {
                showToastNotification('🔒 Chỉ tài khoản PT/Admin mới được lưu Giáo án mẫu riêng!', '🔒');
                return;
            }
            const defaultName = `Giáo án ${document.getElementById('clientName')?.value.trim() || 'PT'} (${getAthleteTier() === 'enhanced' ? 'Pro High-Volume' : 'Natural'})`;
            openAppInputPromptModal({
                title: '💾 Lưu Giáo Án Mẫu Riêng Của PT',
                desc: 'Đặt tên dễ nhớ để tái sử dụng cho mọi học viên (tự động đồng bộ lên Cloud):',
                defaultValue: defaultName,
                placeholder: 'VD: Natural Upper-Lower 4 buổi chuẩn...',
                confirmText: 'Lưu mẫu riêng',
                onConfirm: (name) => {
                    if (!name || !name.trim()) return;
                    const tier = getAthleteTier();
                    const key = 'custom_' + Date.now();
                    const map = getPtCustomWorkoutTemplates();
                    map[key] = {
                        title: name.trim(),
                        tier,
                        savedAt: new Date().toISOString(),
                        desc: `Giáo án mẫu riêng do PT thiết kế (${tier === 'enhanced' ? '🟣 Pro / High-Volume (VĐV Chuyên Nghiệp)' : '🟢 Natural'}) — Lưu ngày ${new Date().toLocaleDateString('vi-VN')}.`,
                        warmup: '🔥 Khởi động khớp 5–7 phút + 2 hiệp làm ấm tăng dần (W) trước khi vào hiệp chính.',
                        schedule: JSON.parse(JSON.stringify(weeklyWorkoutPlan || {}))
                    };
                    savePtCustomWorkoutTemplates(map);
                    selectedWorkoutProgramKey = key;
                    populateCustomTemplatesOptgroup();
                    const sel = document.getElementById('excelWorkoutTemplateSelect');
                    if (sel) sel.value = key;
                    renderWorkoutProgramBanner(key);
                    if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                        pushAllDataToCloud(false, { skipUserAccounts: true });
                    }
                    showToastNotification(`⭐ Đã lưu "${name.trim()}" vào Giáo án riêng của PT & đồng bộ Cloud!`, '💾');
                }
            });
        }

        function deleteSelectedCustomWorkoutTemplate() {
            if (!isCurrentUserAdmin()) return;
            if (!selectedWorkoutProgramKey || !selectedWorkoutProgramKey.startsWith('custom_')) return;
            const map = getPtCustomWorkoutTemplates();
            const target = map[selectedWorkoutProgramKey];
            if (!target) return;
            delete map[selectedWorkoutProgramKey];
            savePtCustomWorkoutTemplates(map);
            selectedWorkoutProgramKey = '';
            populateCustomTemplatesOptgroup();
            const sel = document.getElementById('excelWorkoutTemplateSelect');
            if (sel) sel.value = '';
            if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                pushAllDataToCloud(false, { skipUserAccounts: true });
            }
            showToastNotification(`🗑️ Đã xóa giáo án mẫu riêng "${target.title}".`, '🗑️');
        }

        function renderWorkoutProgramBanner(tplKey) {
            const infoBanner = document.getElementById('excelProgramInfoBanner');
            if (!infoBanner) return;
            const tierBadgeEl = document.getElementById('excelProgramTierBadge');
            const titleEl = document.getElementById('excelProgramTitleBadge');
            const descEl = document.getElementById('excelProgramDescText');
            const tierNoteEl = document.getElementById('excelProgramTierNote');
            const warmupEl = document.getElementById('excelProgramWarmupText');

            const customMap = getPtCustomWorkoutTemplates();
            const customProg = (tplKey && customMap[tplKey]) ? customMap[tplKey] : null;
            const builtInProg = (typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined' && EXCEL_WORKOUT_PROGRAMS[tplKey]) ? EXCEL_WORKOUT_PROGRAMS[tplKey] : null;
            const tierInfo = (typeof WORKOUT_PROGRAM_TIERS !== 'undefined' && WORKOUT_PROGRAM_TIERS[tplKey])
                ? WORKOUT_PROGRAM_TIERS[tplKey]
                : (customProg ? { tier: customProg.tier || 'natural', freq: 'Tùy chỉnh PT', vol: 'Theo thiết kế PT', rir: '1-2 RIR', note: `⭐ Mẫu giáo án riêng của PT (${customProg.tier === 'enhanced' ? '🟣 Pro / High-Volume (VĐV Chuyên Nghiệp)' : '🟢 Natural'}).` } : null);

            if (!builtInProg && !customProg && !tierInfo) {
                infoBanner.classList.add('hidden');
                return;
            }

            const progObj = builtInProg || customProg || {
                title: tplKey === 'ppl' ? 'Push / Pull / Legs (6 buổi)' : (tplKey === 'ul' ? 'Upper / Lower (4 buổi)' : 'Full Body (3 buổi)'),
                desc: 'Mẫu giáo án tiêu chuẩn tích hợp sẵn.',
                warmup: '🔥 Khởi động 5–7p xoay khớp + 2 hiệp khởi động tăng dần trước bài Compound đầu buổi.'
            };

            infoBanner.classList.remove('hidden');
            if (titleEl) titleEl.innerText = progObj.title;
            if (descEl) descEl.innerText = progObj.desc || '';
            if (warmupEl) warmupEl.innerText = progObj.warmup || '';

            const tKey = tierInfo ? tierInfo.tier : 'natural';
            if (tierBadgeEl) {
                tierBadgeEl.className = `text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${tKey === 'enhanced' ? 'tier-badge-enhanced' : (tKey === 'hybrid' ? 'tier-badge-hybrid' : 'tier-badge-natural')}`;
                tierBadgeEl.innerText = tKey === 'enhanced' ? '🟣 PRO / HIGH-VOLUME' : (tKey === 'hybrid' ? '🔵 HYBRID (PHỔ THÔNG / PRO)' : '🟢 NATURAL');
            }
            if (tierNoteEl && tierInfo) {
                const userTier = getAthleteTier();
                const mismatchWarn = (tKey === 'enhanced' && userTier === 'natural')
                    ? `<div class="mt-1 text-rose-800">⚠️ <strong>Cảnh báo lệch ngưỡng tải:</strong> Hồ sơ đang chọn <strong>Natural (Phổ thông)</strong> nhưng giáo án này thuộc nhóm <strong>Pro / High-Volume (VĐV Chuyên Nghiệp)</strong>. Hãy cân nhắc giảm 25–30% số hiệp hoặc đổi sang giáo án 🟢 Natural!</div>`
                    : '';
                tierNoteEl.className = `p-2.5 rounded-lg text-[11px] font-bold leading-relaxed ${tKey === 'enhanced' ? 'bg-violet-50 border border-violet-200 text-violet-800' : (tKey === 'hybrid' ? 'bg-sky-50 border border-sky-200 text-sky-800' : 'bg-emerald-50 border border-emerald-200 text-emerald-800')}`;
                tierNoteEl.innerHTML = `<div>${tierInfo.note}</div><div class="text-[10px] font-semibold opacity-85 mt-1">📊 Tần suất: ${tierInfo.freq} • Volume: ${tierInfo.vol} • Cường độ: ${tierInfo.rir}</div>${mismatchWarn}`;
                tierNoteEl.classList.remove('hidden');
            } else if (tierNoteEl) {
                tierNoteEl.classList.add('hidden');
            }
        }

        function applyWorkoutTemplate(tpl) {
            if (!isCurrentUserAdmin()) {
                const selectElGuard = document.getElementById('excelWorkoutTemplateSelect');
                if (selectElGuard) selectElGuard.value = selectedWorkoutProgramKey || '';
                showToastNotification('🔒 Lịch tập này đã được Admin khóa cố định cho hồ sơ. Chỉ tài khoản Admin mới được phép thay đổi!', '🔒');
                return;
            }
            selectedWorkoutProgramKey = tpl || '';
            const selectEl = document.getElementById('excelWorkoutTemplateSelect');
            const customMap = getPtCustomWorkoutTemplates();

            if (tpl && tpl.startsWith('custom_') && customMap[tpl]) {
                const cProg = customMap[tpl];
                weeklyWorkoutPlan = JSON.parse(JSON.stringify(cProg.schedule || {}));
                const isRollingProg = Object.keys(weeklyWorkoutPlan).some(k => k.startsWith('day_'));
                workoutSplitMode = isRollingProg ? 'rolling' : 'calendar';
                currentSelectedDay = isRollingProg ? (Object.keys(weeklyWorkoutPlan)[0] || 'day_1') : 'mon';
                if (typeof applyWorkoutSplitModeUI === 'function') applyWorkoutSplitModeUI();
                populateCustomTemplatesOptgroup();
                renderWorkoutProgramBanner(tpl);
                showToastNotification(`⭐ Đã nạp giáo án riêng "${cProg.title}"!`, '📂');
            } else if (typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined' && EXCEL_WORKOUT_PROGRAMS[tpl]) {
                const prog = EXCEL_WORKOUT_PROGRAMS[tpl];
                weeklyWorkoutPlan = JSON.parse(JSON.stringify(prog.schedule));

                // Tự động nhận diện giáo án lệch nhịp dạng Buổi 1..N (Rolling Split)
                const isRollingProg = Object.keys(prog.schedule).some(k => k.startsWith('day_'));
                if (isRollingProg) {
                    workoutSplitMode = 'rolling';
                    currentSelectedDay = Object.keys(prog.schedule)[0] || 'day_1';
                } else {
                    workoutSplitMode = 'calendar';
                    currentSelectedDay = 'mon';
                }
                if (typeof applyWorkoutSplitModeUI === 'function') applyWorkoutSplitModeUI();
                populateCustomTemplatesOptgroup();
                renderWorkoutProgramBanner(tpl);
                showToastNotification(`Đã nạp giáo án "${prog.title}"!`, '📂');
            } else {
                if (selectEl) selectEl.value = '';
                populateCustomTemplatesOptgroup();
                if (tpl === 'ppl') initDefaultWorkoutPlan();
                else if (tpl === 'ul') {
                    weeklyWorkoutPlan = {
                        mon: { title: 'Upper A (Thân Trên Sức Mạnh)', items: [
                            { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực, Vai, Tay sau', sets: 4, reps: '6-8', note: 'RPE 8', rest: 120 },
                            { id: 'barbell_row', name: 'Bent-Over Barbell Row (Gập người kéo tạ đòn)', muscle: 'Lưng giữa, Xô', sets: 4, reps: '6-8', note: 'RPE 8', rest: 120 },
                            { id: 'overhead_press', name: 'Overhead Press - OHP (Đẩy vai đứng/ngồi)', muscle: 'Vai', sets: 3, reps: '8-10', note: 'RPE 8', rest: 90 },
                            { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô', sets: 3, reps: '10-12', note: 'RPE 8', rest: 90 },
                            { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau (Triceps)', sets: 3, reps: '10-12', note: 'Khóa khuỷu tay', rest: 60 },
                            { id: 'barbell_curl', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước', sets: 3, reps: '10-12', note: 'RPE 8', rest: 60 }
                        ]},
                        tue: { title: 'Lower A (Thân Dưới Trọng Tâm Squat)', items: [
                            { id: 'barbell_squat', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước, Mông', sets: 4, reps: '6-8', note: 'RPE 8', rest: 150 },
                            { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 3, reps: '8-10', note: 'RPE 8', rest: 120 },
                            { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 60 },
                            { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: 'Kiểm soát', rest: 60 },
                            { id: 'calf_raise', name: 'Standing Smith / DB Calf Raise (Nhón bắp chân đứng)', muscle: 'Bắp chân', sets: 4, reps: '15', note: 'Kiểm soát', rest: 60 }
                        ]},
                        wed: { title: 'Nghỉ ngơi (Rest Day)', items: [] },
                        thu: { title: 'Upper B (Thân Trên Hypertrophy)', items: [
                            { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên', sets: 4, reps: '8-12', note: 'RPE 8', rest: 90 },
                            { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa', sets: 4, reps: '10-12', note: 'Ép bả vai', rest: 75 },
                            { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Ngực giữa', sets: 3, reps: '12-15', note: 'Ép sâu', rest: 60 },
                            { id: 'lateral_raise', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'RPE 8.5', rest: 60 },
                            { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Khớp vai', sets: 3, reps: '15', note: 'Bảo vệ vai', rest: 60 },
                            { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa dày cánh tay)', muscle: 'Tay trước', sets: 3, reps: '10-12', note: 'RPE 8', rest: 60 }
                        ]},
                        fri: { title: 'Lower B (Thân Dưới Trọng Tâm Deadlift & Mông)', items: [
                            { id: 'deadlift', name: 'Conventional / Sumo Deadlift (Kéo lưng đòn)', muscle: 'Chuỗi sau', sets: 3, reps: '5', note: 'Dùng Straps', rest: 150 },
                            { id: 'hip_thrust', name: 'Barbell / DB Hip Thrust (Đẩy hông kích hoạt mông)', muscle: 'Cơ mông lớn', sets: 4, reps: '8-12', note: 'Siết đỉnh 2s', rest: 90 },
                            { id: 'leg_press', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước', sets: 3, reps: '10-12', note: 'RPE 8', rest: 90 },
                            { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: 'Cân bằng 2 chân', rest: 90 },
                            { id: 'hanging_leg_raise', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng', sets: 3, reps: '15', note: 'Core', rest: 60 }
                        ]},
                        sat: { title: 'Nghỉ ngơi / Cardio', items: [] },
                        sun: { title: 'Nghỉ ngơi hoàn toàn', items: [] }
                    };
                } else if (tpl === 'fullbody') {
                    weeklyWorkoutPlan = {
                        mon: { title: 'Full Body A (Toàn Thân Buổi 1)', items: [
                            { id: 'barbell_squat', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Chân - Mông', sets: 4, reps: '6-8', note: 'RPE 8', rest: 150 },
                            { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực - Vai - Tay sau', sets: 4, reps: '6-8', note: 'RPE 8', rest: 120 },
                            { id: 'barbell_row', name: 'Bent-Over Barbell Row (Gập người kéo tạ đòn)', muscle: 'Lưng - Xô', sets: 4, reps: '8-10', note: 'RPE 8', rest: 90 },
                            { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: 'Cô lập đùi sau', rest: 60 },
                            { id: 'lateral_raise', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Vai giữa', sets: 3, reps: '12-15', note: 'Kiểm soát', rest: 60 },
                            { id: 'plank_ab_wheel', name: 'Ab Wheel Rollout / Weighted Plank (Con lăn bụng)', muscle: 'Core bụng', sets: 3, reps: '10-12', note: 'Gồng chặt bụng', rest: 60 }
                        ]},
                        tue: { title: 'Nghỉ ngơi', items: [] },
                        wed: { title: 'Full Body B (Toàn Thân Buổi 2)', items: [
                            { id: 'deadlift', name: 'Conventional / Sumo Deadlift (Kéo lưng đòn)', muscle: 'Chuỗi sau', sets: 3, reps: '5', note: 'Dùng Straps', rest: 150 },
                            { id: 'overhead_press', name: 'Overhead Press - OHP (Đẩy vai đứng/ngồi)', muscle: 'Vai - Tay sau', sets: 4, reps: '6-8', note: 'RPE 8', rest: 120 },
                            { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô', sets: 4, reps: '8-12', note: 'RPE 8', rest: 90 },
                            { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước - Mông', sets: 3, reps: '10/chân', note: 'RPE 8', rest: 90 },
                            { id: 'barbell_curl', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước', sets: 3, reps: '10-12', note: 'Cô lập tay', rest: 60 },
                            { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau', sets: 3, reps: '10-12', note: 'Cô lập tay sau', rest: 60 }
                        ]},
                        thu: { title: 'Nghỉ ngơi', items: [] },
                        fri: { title: 'Full Body C (Toàn Thân Buổi 3)', items: [
                            { id: 'hip_thrust', name: 'Barbell / DB Hip Thrust (Đẩy hông kích hoạt mông)', muscle: 'Cơ mông lớn', sets: 4, reps: '8-12', note: 'Siết đỉnh 2s', rest: 90 },
                            { id: 'leg_press', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước - Mông', sets: 3, reps: '10-12', note: 'RPE 8', rest: 90 },
                            { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên', sets: 4, reps: '8-10', note: 'RPE 8', rest: 90 },
                            { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa', sets: 4, reps: '10-12', note: 'RPE 8', rest: 75 },
                            { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau', sets: 3, reps: '15', note: 'Bảo vệ vai', rest: 60 },
                            { id: 'hanging_leg_raise', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng', sets: 3, reps: '12-15', note: 'Core', rest: 60 }
                        ]},
                        sat: { title: 'Nghỉ ngơi', items: [] },
                        sun: { title: 'Nghỉ ngơi', items: [] }
                    };
                }
                // Đảm bảo các mẫu chuẩn 7 ngày (PPL / Upper-Lower / Full Body) luôn chuyển về chế độ Calendar Thứ 2–CN
                workoutSplitMode = 'calendar';
                currentSelectedDay = 'mon';
                renderWorkoutProgramBanner(tpl);
            }
            if (selectedInjuries.length > 0) autoAdjustScheduleRPE();
            // Tự động liên kết mức tạ 1RM của tài khoản vào toàn bộ bài tập trong giáo án vừa chọn
            autoFillWeightsFrom1RM({ silent: true, overwriteSets: true });
            recordStudentAuditLog('workout_tpl', `Đổi giáo án tập luyện sang: "${tpl}"`);
            if (typeof applyWorkoutSplitModeUI === 'function') applyWorkoutSplitModeUI();
            renderDaySelector();
            renderCurrentDayWorkout();
            renderWeeklyVolumeDashboard();
            saveWorkingDraftToLocal();

            // Khóa cố định ngay lập tức vào hồ sơ đang chọn và đẩy lên Cloud nếu có
            const lockedName = (document.getElementById('profileList')?.value || document.getElementById('clientName')?.value || '').trim();
            if (lockedName && typeof getProfiles === 'function' && typeof saveProfilesSafe === 'function') {
                const profs = getProfiles();
                if (profs[lockedName]) {
                    const curRMs = readCurrent1RMInputs(false);
                    profs[lockedName].workoutPlan = JSON.parse(JSON.stringify(weeklyWorkoutPlan || {}));
                    profs[lockedName].rmBench = curRMs.bench;
                    profs[lockedName].rmSquat = curRMs.squat;
                    profs[lockedName].rmDeadlift = curRMs.deadlift;
                    profs[lockedName].selectedWorkoutProgramKey = selectedWorkoutProgramKey || '';
                    profs[lockedName].workoutSplitMode = workoutSplitMode || 'calendar';
                    profs[lockedName].workoutLockedByAdmin = true;
                    profs[lockedName].workoutUpdatedAt = Date.now();
                    profs[lockedName].updatedAt = new Date().toISOString();
                    saveProfilesSafe(profs);
                    if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                        pushAllDataToCloud(false, { changedSections: ['workout'] }).catch(() => {});
                    }
                    showToastNotification(`🔒 Đã lưu cố định giáo án & tự điền mức tạ 1RM cho "${lockedName}"!`, '✅');
                }
            }
        }

        // =========================================================================
        // 7. TÍNH TOÁN DINH DƯỠNG & CHI PHÍ ĐI CHỢ
        // =========================================================================
        function getFoodDbItemSafe(key, fallback) {
            if (!key || key === 'none') return fallback;
            const found = (typeof FOOD_DB !== 'undefined' && FOOD_DB) ? FOOD_DB[key] : null;
            if (!found || typeof found !== 'object') return fallback;
            return { ...fallback, ...found };
        }

        function getFoodPriceSafe(key, fallbackPrice = 0) {
            const customVal = (typeof customPrices !== 'undefined' && customPrices && key) ? Number(customPrices[key]) : NaN;
            if (Number.isFinite(customVal) && customVal >= 0) return customVal;
            const dbPrice = (typeof FOOD_DB !== 'undefined' && FOOD_DB && key && FOOD_DB[key]) ? Number(FOOD_DB[key].defaultPrice) : NaN;
            if (Number.isFinite(dbPrice) && dbPrice >= 0) return dbPrice;
            return fallbackPrice;
        }

        function initPrices() {
            const saved = localStorage.getItem('macro_prices_v11') || localStorage.getItem('macro_prices_v10');
            const parsed = (typeof safeJsonParse === 'function') ? safeJsonParse(saved, {}) : {};
            Object.keys(FOOD_DB).forEach(key => {
                const rawPrice = parsed && typeof parsed === 'object' ? parsed[key] : undefined;
                customPrices[key] = rawPrice !== undefined ? rawPrice : (FOOD_DB[key]?.defaultPrice || 0);
            });
            renderPriceInputs();
        }

        function renderPriceInputs() {
            const container = document.getElementById('priceInputsGrid');
            if (!container) return;
            container.innerHTML = '';
            Object.keys(FOOD_DB).forEach(key => {
                const item = FOOD_DB[key];
                const div = document.createElement('div');
                div.className = 'bg-slate-50 p-2.5 rounded-lg border border-slate-200';
                div.innerHTML = `
                    <label class="block text-slate-700 font-bold truncate" title="${item.name}">${item.name}</label>
                    <span class="text-[10px] text-slate-400 block mb-1">Đơn vị: 1 ${item.unit}</span>
                    <input type="number" step="500" value="${customPrices[key]}" 
                        oninput="updateSinglePrice('${key}', this.value)"
                        class="w-full bg-white border border-slate-300 rounded px-2 py-1 text-zinc-900 font-extrabold outline-none">
                `;
                container.appendChild(div);
            });
        }

        function updateSinglePrice(key, val) {
            customPrices[key] = parseFloat(val) || 0;
            localStorage.setItem('macro_prices_v11', JSON.stringify(customPrices));
            calculateAll();
        }

        function onTargetWeightChange() {
            const currentW = parseFloat(document.getElementById('weight').value) || 72;
            const targetW = parseFloat(document.getElementById('targetWeight').value) || 72;
            const diff = targetW - currentW;
            const goalSelect = document.getElementById('goal');

            if (diff <= -3) goalSelect.value = '-500';
            else if (diff < -0.3) goalSelect.value = '-300';
            else if (Math.abs(diff) <= 0.3) goalSelect.value = '0';
            else if (diff <= 3) goalSelect.value = '300';
            else goalSelect.value = '500';

            calculateAll();
        }

        // =========================================================================
        // CÔNG CỤ THƯỚC ĐO CHU VI CỔ - EO - MÔNG HẢI QUÂN HOA KỲ (US NAVY TAPE MEASURE)
        // =========================================================================
        function toggleNavyTapeBox() {
            const box = document.getElementById('navyTapeCalculatorBox');
            const arrow = document.getElementById('navyToggleArrow');
            if (!box) return;
            const isHidden = box.classList.toggle('hidden');
            if (arrow) arrow.innerText = isHidden ? '▼ Mở thước đo' : '▲ Thu gọn';
            if (!isHidden) previewNavyBodyFat();
        }

        function computeUSNavyBodyFatValue() {
            const gender = document.getElementById('gender')?.value || 'male';
            const height = parseFloat(document.getElementById('height')?.value) || 170;
            const neck = parseFloat(document.getElementById('navyNeck')?.value) || 38;
            const waist = parseFloat(document.getElementById('navyWaist')?.value) || 82;
            const hip = parseFloat(document.getElementById('navyHip')?.value) || 95;

            const hipContainer = document.getElementById('navyHipContainer');
            if (hipContainer) {
                if (gender === 'female') hipContainer.classList.remove('opacity-50');
                else hipContainer.classList.add('opacity-50');
            }

            if (height <= 0 || neck <= 0 || waist <= 0) return null;

            let bf = null;
            if (gender === 'male') {
                const diff = waist - neck;
                if (diff <= 0) return null;
                bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(height)) - 450;
            } else {
                const diff = waist + hip - neck;
                if (diff <= 0) return null;
                bf = 495 / (1.29579 - 0.35004 * Math.log10(diff) + 0.22100 * Math.log10(height)) - 450;
            }

            if (isNaN(bf) || !isFinite(bf)) return null;
            return Math.max(3, Math.min(60, +bf.toFixed(1)));
        }

        function previewNavyBodyFat() {
            const est = computeUSNavyBodyFatValue();
            const textEl = document.getElementById('navyEstimatedBfText');
            if (!textEl) return;
            if (est === null) {
                textEl.innerText = 'Số đo chưa hợp lệ';
            } else {
                let category = 'Bình thường';
                const gender = document.getElementById('gender')?.value || 'male';
                if (gender === 'male') {
                    if (est <= 10) category = 'Rất khô nét (Fitness)';
                    else if (est <= 15) category = 'Thể thao (Athletic)';
                    else if (est <= 20) category = 'Cân đối';
                    else if (est <= 25) category = 'Hơi thừa mỡ';
                    else category = 'Thừa mỡ cao';
                } else {
                    if (est <= 18) category = 'Rất săn chắc (Fitness)';
                    else if (est <= 23) category = 'Thể thao (Athletic)';
                    else if (est <= 28) category = 'Cân đối';
                    else if (est <= 32) category = 'Hơi thừa mỡ';
                    else category = 'Thừa mỡ cao';
                }
                textEl.innerText = `${est}% (${category})`;
            }
        }

        function applyNavyBodyFatToInput() {
            const est = computeUSNavyBodyFatValue();
            if (est === null) {
                showToastNotification('Vui lòng kiểm tra lại số đo Cổ, Eo, Chiều cao (Vòng eo phải lớn hơn vòng cổ)!', '⚠️');
                return;
            }
            const bfInput = document.getElementById('bodyFat');
            if (bfInput) {
                bfInput.value = est;
                calculateAll();
                saveWorkingDraftToLocal();
                showToastNotification(`Đã áp dụng ${est}% Body Fat (Chuẩn US Navy) và chuyển sang tính năng lượng theo LBM!`, '📏');
            }
        }

        // =========================================================================
        // TỪ ĐIỂN 20 MÓN ĂN NGOÀI PHỔ BIẾN TẠI VIỆT NAM (SOCIAL_FOODS_DB) & CỐC NƯỚC
        // =========================================================================

        let waterCupsConsumed = 0;

        function populateSocialMealSelects() {
            const sel1 = document.getElementById('socialMealSelect1');
            const sel2 = document.getElementById('socialMealSelect2');
            if (!sel1 || !sel2) return;
            if (sel1.options.length > 5) return; // Đã khởi tạo đầy đủ

            const groups = {};
            Object.entries(SOCIAL_FOODS_DB).forEach(([k, item]) => {
                const grp = item.group || 'Khác';
                if (!groups[grp]) groups[grp] = [];
                groups[grp].push({ key: k, ...item });
            });

            [sel1, sel2].forEach((sel, idx) => {
                const defaultLabel = idx === 0 ? '-- Không ăn ngoài (0 kcal) --' : '-- Không thêm món thứ 2 (0 kcal) --';
                let html = `<option value="none">${defaultLabel}</option>`;
                Object.keys(groups).forEach(grpName => {
                    html += `<optgroup label="${grpName}">`;
                    groups[grpName].forEach(it => {
                        html += `<option value="${it.key}">${it.name} (${it.cal} kcal | P:${it.pro}g C:${it.carb}g F:${it.fat}g)</option>`;
                    });
                    html += `</optgroup>`;
                });
                sel.innerHTML = html;
            });
        }

        function getSocialMealDeduction() {
            populateSocialMealSelects();
            const k1 = document.getElementById('socialMealSelect1')?.value || 'none';
            const k2 = document.getElementById('socialMealSelect2')?.value || 'none';
            const items = [];
            if (k1 !== 'none' && SOCIAL_FOODS_DB[k1]) items.push(SOCIAL_FOODS_DB[k1]);
            if (k2 !== 'none' && SOCIAL_FOODS_DB[k2]) items.push(SOCIAL_FOODS_DB[k2]);
            return {
                hasSocialMeal: items.length > 0,
                names: items.map(i => i.name),
                cal: items.reduce((s, i) => s + i.cal, 0),
                pro: items.reduce((s, i) => s + i.pro, 0),
                carb: items.reduce((s, i) => s + i.carb, 0),
                fat: items.reduce((s, i) => s + i.fat, 0)
            };
        }

        function onSocialMealChange() {
            calculateAll();
            saveWorkingDraftToLocal();
            const ded = getSocialMealDeduction();
            if (ded.hasSocialMeal) {
                showToastNotification(`🍜 Đã bù trừ "${ded.names.join(' + ')}" (-${ded.cal} kcal)! Định lượng Ức gà & Cơm các bữa còn lại đã tự động co gọn.`, '🍜');
            }
        }

        function clearSocialMeals() {
            const sel1 = document.getElementById('socialMealSelect1');
            const sel2 = document.getElementById('socialMealSelect2');
            if (sel1) sel1.value = 'none';
            if (sel2) sel2.value = 'none';
            calculateAll();
            saveWorkingDraftToLocal();
            showToastNotification('Đã xóa món ăn ngoài, quay về định lượng thực đơn chuẩn!', '🧹');
        }

        function renderWaterCupsTracker(minLiters) {
            const targetLiters = parseFloat(minLiters) || parseFloat(document.getElementById('waterIntake')?.innerText) || 2.8;
            const totalCups = Math.max(6, Math.min(20, Math.round((targetLiters * 1000) / 250)));
            if (waterCupsConsumed > totalCups) waterCupsConsumed = totalCups;

            const consumedLiters = ((waterCupsConsumed * 250) / 1000).toFixed(2).replace(/\.00$/, '');
            const pct = totalCups > 0 ? Math.min(100, Math.round((waterCupsConsumed / totalCups) * 100)) : 0;

            const statusEl = document.getElementById('waterConsumedStatusText');
            const barEl = document.getElementById('waterConsumedProgressBar');
            const gridEl = document.getElementById('waterCupsGrid');

            if (statusEl) statusEl.innerText = `${consumedLiters} / ${targetLiters.toFixed(1)} Lít (${waterCupsConsumed}/${totalCups} cốc)`;
            if (barEl) barEl.style.width = `${pct}%`;

            if (gridEl) {
                let html = '';
                for (let i = 1; i <= totalCups; i++) {
                    const isFilled = i <= waterCupsConsumed;
                    html += `<button type="button" onclick="toggleWaterCup(${i})" class="px-2 py-1 rounded-lg border text-[11px] font-extrabold flex items-center gap-0.5 transition active:scale-90 ${isFilled ? 'bg-orange-600 text-white border-zinc-900 shadow-sm' : 'bg-white text-slate-400 border-slate-200 hover:border-zinc-300'} hover:bg-orange-700" title="Cốc ${i} (${i * 250}ml)">
                        <span>${isFilled ? '🥤' : '🥛'}</span>
                        <span class="text-[9px]">${i}</span>
                    </button>`;
                }
                gridEl.innerHTML = html;
            }
        }

        function toggleWaterCup(cupIndex) {
            if (typeof triggerHapticFeedback === 'function') triggerHapticFeedback('light');
            if (waterCupsConsumed === cupIndex) {
                waterCupsConsumed = cupIndex - 1;
            } else {
                waterCupsConsumed = cupIndex;
            }
            const targetLiters = parseFloat(document.getElementById('waterIntake')?.innerText) || 2.8;
            const totalCups = Math.max(6, Math.min(20, Math.round((targetLiters * 1000) / 250)));
            renderWaterCupsTracker(targetLiters);

            if (waterCupsConsumed >= totalCups) {
                const chkWater = document.getElementById('chkAdhereWater');
                if (chkWater && !chkWater.checked) {
                    chkWater.checked = true;
                    if (typeof updateWeeklyAdherenceScore === 'function') updateWeeklyAdherenceScore(false);
                }
                showToastNotification(`💧 Tuyệt vời! Bạn đã uống đủ ${targetLiters.toFixed(1)} Lít nước hôm nay!`, '🥤');
                if (typeof triggerMicroCelebration === 'function') {
                    triggerMicroCelebration('💧 Hoàn thành 100% Mục tiêu Nước!', `Tuyệt vời quá {name} ơi! Cơ bắp đã được cấp đủ ${targetLiters.toFixed(1)} Lít nước hôm nay!`);
                }
            }
            if (typeof renderMemberTodayActionCard === 'function') renderMemberTodayActionCard();
            saveWorkingDraftToLocal();
            if (typeof scheduleAdherenceProfileCloudSync === 'function') scheduleAdherenceProfileCloudSync();
        }

        function resetWaterCupsToday() {
            waterCupsConsumed = 0;
            renderWaterCupsTracker();
            saveWorkingDraftToLocal();
        }

        // =========================================================================
        // TỰ ĐỘNG HIỆU CHỈNH CALO THEO TIẾN ĐỘ (1-CLICK DIET COACH / PLATEAU ADJUST)
        // =========================================================================
        let plateauCalorieAdjustment = 0;

        function renderPlateauAdjustmentStatusUI() {
            const rowEl = document.getElementById('plateauAdjustmentStatusRow');
            const textEl = document.getElementById('plateauAdjustmentStatusText');
            if (!rowEl || !textEl) return;
            const adj = parseInt(plateauCalorieAdjustment) || 0;
            if (adj !== 0) {
                rowEl.classList.remove('hidden');
                const sign = adj > 0 ? '+' : '';
                const carbDelta = Math.round(adj / 4);
                textEl.innerText = `${sign}${adj} kcal Tinh bột (${sign}${carbDelta}g Carb/ngày)`;
            } else {
                rowEl.classList.add('hidden');
            }
        }

        function applyPlateauAdjustment(deltaKcal = -150) {
            const delta = parseInt(deltaKcal) || -150;
            plateauCalorieAdjustment = (parseInt(plateauCalorieAdjustment) || 0) + delta;
            calculateAll();
            renderWeightHistoryList();
            saveWorkingDraftToLocal();
            const sign = delta > 0 ? '+' : '';
            const carbDelta = Math.round(Math.abs(delta) / 4);
            showToastNotification(`⚡ Đã áp dụng ${sign}${delta} kcal Tinh bột (~${carbDelta}g Carb/ngày)! Tổng hiệu chỉnh hiện tại: ${plateauCalorieAdjustment > 0 ? '+' : ''}${plateauCalorieAdjustment} kcal.`, '⚡');
        }

        function resetPlateauAdjustment() {
            plateauCalorieAdjustment = 0;
            calculateAll();
            renderWeightHistoryList();
            saveWorkingDraftToLocal();
            showToastNotification('↺ Đã đặt lại hiệu chỉnh Calo tự động về 0 kcal (Theo mục tiêu gốc).', '↺');
        }

        function calculateAll() {
            populateSocialMealSelects();
            renderPlateauAdjustmentStatusUI();
            const gender = document.getElementById('gender').value;
            const age = parseFloat(document.getElementById('age').value) || 31;
            const weight = parseFloat(document.getElementById('weight').value) || 72;
            const targetWeight = parseFloat(document.getElementById('targetWeight').value) || weight;
            const height = parseFloat(document.getElementById('height').value) || 170;
            const bodyFatRaw = document.getElementById('bodyFat')?.value;
            const bodyFat = (bodyFatRaw !== undefined && bodyFatRaw !== '') ? parseFloat(bodyFatRaw) : NaN;
            const activity = parseFloat(document.getElementById('activity').value) || 1.55;
            const goal = parseFloat(document.getElementById('goal').value) || 0;
            const dayType = document.getElementById('dayType').value;
            const proPerKg = parseFloat(document.getElementById('proPerKg').value) || 2.2;
            const fatPerKg = parseFloat(document.getElementById('fatPerKg').value) || 0.8;
            const meals = parseInt(document.getElementById('mealsCount').value) || 4;

            previewNavyBodyFat();

            document.getElementById('proPerKgVal').innerText = proPerKg.toFixed(1);
            document.getElementById('fatPerKgVal').innerText = fatPerKg.toFixed(1);

            const weightDiff = +(targetWeight - weight).toFixed(1);
            let goalTextHtml = '';
            if (Math.abs(weightDiff) < 0.2) {
                goalTextHtml = `✅ Đang ở mức <strong>Cân nặng mục tiêu (${targetWeight} kg)</strong>. Chế độ: <strong>Giữ cân / Recomp</strong>.`;
            } else if (goal === 0) {
                const actionText = weightDiff > 0 ? `Tăng thêm <strong class="text-zinc-900">+${weightDiff} kg</strong>` : `Giảm đi <strong class="text-zinc-900">${weightDiff} kg</strong>`;
                goalTextHtml = `📌 Đích mong muốn: ${actionText} (Hiện tại: <strong>${weight}kg</strong> ➔ Đích: <strong>${targetWeight}kg</strong>).<br>⚖️ Mục tiêu calo đang chọn <strong>Giữ cân (0 kcal/ngày)</strong> — hãy chọn mức thâm hụt hoặc dư thừa calo nếu muốn tính thời gian đạt đích.`;
            } else {
                const actionText = weightDiff > 0 ? `Tăng thêm <strong class="text-zinc-900">+${weightDiff} kg</strong>` : `Giảm đi <strong class="text-zinc-900">${weightDiff} kg</strong>`;
                const dailyCalDiff = Math.abs(goal);
                const estWeeks = Math.max(1, Math.round((Math.abs(weightDiff) * 7700) / (dailyCalDiff * 7)));
                const ratePerWeek = ((dailyCalDiff * 7) / 7700).toFixed(2);
                const directionMismatch = (weightDiff > 0 && goal < 0) || (weightDiff < 0 && goal > 0);
                goalTextHtml = directionMismatch
                    ? `⚠️ Lệch hướng mục tiêu: Cân đích cần ${actionText} nhưng mức calo đang là <strong>${goal > 0 ? '+' : ''}${goal} kcal/ngày</strong>.`
                    : `📌 Lộ trình: ${actionText} (Hiện tại: <strong>${weight}kg</strong> ➔ Đích: <strong>${targetWeight}kg</strong>).<br>⏱️ Tốc độ ~<strong>${ratePerWeek} kg/tuần</strong> ➔ Dự kiến hoàn thành sau <strong>~${estWeeks} tuần</strong>.`;
            }

            const minWaterLiters = ((weight * 40) / 1000).toFixed(1);
            document.getElementById('waterIntake').innerText = minWaterLiters;
            document.getElementById('waterIntakeMax').innerText = ((weight * 45) / 1000).toFixed(1);
            renderWaterCupsTracker(parseFloat(minWaterLiters));

            // Chuyển đổi thông minh giữa Katch-McArdle (theo LBM khi có % mỡ) và Mifflin-St Jeor
            let bmr = 0;
            let lbm = 0;
            const hasValidBodyFat = !isNaN(bodyFat) && bodyFat >= 3 && bodyFat <= 60;
            const lbmBadge = document.getElementById('lbmSummaryBadge');
            const bfStatusBadge = document.getElementById('bfFormulaStatusBadge');
            const bmrFormulaLabel = document.getElementById('bmrFormulaNameLabel');

            // Dùng LBM làm cơ sở tính Đạm/Béo khi tỷ lệ mỡ cơ thể cao (Nam ≥ 25%, Nữ ≥ 32%) để tránh thổi phồng Macro
            let useLbmMacroBasis = false;
            if (hasValidBodyFat) {
                const fatMass = +(weight * (bodyFat / 100)).toFixed(1);
                lbm = +(weight - fatMass).toFixed(1);
                bmr = 370 + (21.6 * lbm);
                useLbmMacroBasis = lbm > 0 && ((gender === 'male' && bodyFat >= 25) || (gender === 'female' && bodyFat >= 32));

                if (lbmBadge) {
                    lbmBadge.classList.remove('hidden');
                    document.getElementById('lbmValueText').innerText = lbm;
                    document.getElementById('fatMassValueText').innerText = fatMass;
                }
                if (bfStatusBadge) {
                    bfStatusBadge.className = 'text-[10px] text-black font-bold';
                    bfStatusBadge.innerText = useLbmMacroBasis
                        ? `✓ Đang tính BMR & Macro theo LBM (${lbm}kg nạc do % mỡ cao)`
                        : `✓ Đang tính theo LBM (Katch-McArdle: ${lbm}kg nạc)`;
                }
                if (bmrFormulaLabel) bmrFormulaLabel.innerText = 'Theo LBM Katch-McArdle';
            } else {
                bmr = (10 * weight) + (6.25 * height) - (5 * age);
                bmr += (gender === 'male') ? 5 : -161;

                if (lbmBadge) lbmBadge.classList.add('hidden');
                if (bfStatusBadge) {
                    bfStatusBadge.className = 'text-[10px] text-slate-500 font-medium';
                    bfStatusBadge.innerText = 'Trống = Công thức Mifflin-St Jeor';
                }
                if (bmrFormulaLabel) bmrFormulaLabel.innerText = 'Trao đổi chất';
            }

            const tdee = Math.round(bmr * activity);

            let dayAdjustment = 0;
            if (dayType === 'training') dayAdjustment = 150;
            if (dayType === 'rest') dayAdjustment = -150;
            const plateauAdj = parseInt(plateauCalorieAdjustment) || 0;
            const targetCal = Math.max(1200, tdee + goal + dayAdjustment + plateauAdj);

            document.getElementById('badgeTabNutrition').innerText = targetCal.toLocaleString() + ' kcal';

            const macroWeightBasis = useLbmMacroBasis ? lbm : weight;
            const proGrams = Math.round(macroWeightBasis * proPerKg);
            const proCals = proGrams * 4;
            const fatGrams = Math.round(macroWeightBasis * fatPerKg);
            const fatCals = fatGrams * 9;
            const isMacroCalOverflow = (proCals + fatCals) > targetCal;
            const remainingCals = Math.max(0, targetCal - proCals - fatCals);
            const carbGrams = Math.round(remainingCals / 4);
            const carbCals = carbGrams * 4;

            const pctDenominator = Math.max(1, targetCal, proCals + fatCals + carbCals);
            const proPct = Math.round((proCals / pctDenominator) * 100);
            const fatPct = Math.round((fatCals / pctDenominator) * 100);
            const carbPct = Math.max(0, 100 - proPct - fatPct);

            if (isMacroCalOverflow) {
                goalTextHtml += `<br><span class="text-orange-700 font-bold">⚠️ Đạm + Béo (${(proCals + fatCals).toLocaleString()} kcal) đang vượt mục tiêu ${targetCal.toLocaleString()} kcal (Tinh bột = 0g). Hãy hạ nhẹ g/kg Đạm hoặc Béo để cân bằng quỹ calo.</span>`;
            }
            document.getElementById('weightGoalSummary').innerHTML = goalTextHtml;
            document.getElementById('progressGoalSummaryBox').innerHTML = goalTextHtml;

            // BÙ TRỪ "CỨU NGUY ĂN NGOÀI" (SOCIAL MEAL COMPENSATOR)
            const socialDed = getSocialMealDeduction();
            const compensatedTargetCal = Math.max(0, targetCal - socialDed.cal);
            const compensatedProGrams = Math.max(0, proGrams - socialDed.pro);
            const compensatedCarbGrams = Math.max(0, carbGrams - socialDed.carb);
            const compensatedFatGrams = Math.max(0, fatGrams - socialDed.fat);

            const vegTotalGrams = parseInt(document.getElementById('veggieTotalSelect').value) || 0;
            const veg1Key = document.getElementById('vegSource1').value;
            const veg2Key = document.getElementById('vegSource2').value;

            let veg1G = 0, veg2G = 0;
            if (vegTotalGrams > 0) {
                if (veg1Key !== 'none' && veg2Key !== 'none') {
                    veg1G = Math.round(vegTotalGrams * 0.5);
                    veg2G = vegTotalGrams - veg1G;
                } else if (veg1Key !== 'none' && veg2Key === 'none') {
                    veg1G = vegTotalGrams;
                } else if (veg1Key === 'none' && veg2Key !== 'none') {
                    veg2G = vegTotalGrams;
                }
            }

            const defaultVegObj = { name: 'Không dùng', fiber: 0, cal: 0, carb: 0, defaultPrice: 30000 };
            const veg1Obj = getFoodDbItemSafe(veg1Key, defaultVegObj);
            const veg2Obj = getFoodDbItemSafe(veg2Key, defaultVegObj);

            const totalFiber = ((veg1G * (veg1Obj.fiber || 0) + veg2G * (veg2Obj.fiber || 0)) / 100).toFixed(1);
            const vegCalories = Math.round((veg1G * (veg1Obj.cal || 0) + veg2G * (veg2Obj.cal || 0)) / 100);
            const vegCarbs = Math.round((veg1G * (veg1Obj.carb || 0) + veg2G * (veg2Obj.carb || 0)) / 100);

            document.getElementById('bmrResult').innerText = Math.round(bmr).toLocaleString();
            document.getElementById('tdeeResult').innerText = tdee.toLocaleString();
            document.getElementById('targetCalResult').innerText = targetCal.toLocaleString();

            document.getElementById('proGrams').innerText = proGrams;
            document.getElementById('proCals').innerText = proCals;
            document.getElementById('proPercent').innerText = proPct + '%';

            document.getElementById('carbGrams').innerText = carbGrams;
            document.getElementById('carbCals').innerText = carbCals;
            document.getElementById('carbPercent').innerText = carbPct + '%';

            document.getElementById('fatGrams').innerText = fatGrams;
            document.getElementById('fatCals').innerText = fatCals;
            document.getElementById('fatPercent').innerText = fatPct + '%';

            document.getElementById('fiberGrams').innerText = totalFiber;
            document.getElementById('veggieTotalGrams').innerText = veg1G + veg2G;

            document.getElementById('mealCountLabel').innerText = meals;
            document.getElementById('proPerMeal').innerText = Math.round(compensatedProGrams / meals);
            document.getElementById('carbPerMeal').innerText = Math.round(compensatedCarbGrams / meals);
            document.getElementById('fatPerMeal').innerText = Math.round(compensatedFatGrams / meals);
            document.getElementById('vegPerMeal').innerText = Math.round((veg1G + veg2G) / meals);

            document.getElementById('veg1GramsResult').innerText = veg1G;
            document.getElementById('veg1NameResult').innerText = veg1Obj.name;
            document.getElementById('veg2GramsResult').innerText = veg2G;
            document.getElementById('veg2NameResult').innerText = veg2Obj.name;
            document.getElementById('vegCalResult').innerText = vegCalories;
            document.getElementById('vegFiberResult').innerText = totalFiber;

            document.getElementById('builderProTarget').innerText = socialDed.hasSocialMeal ? `${compensatedProGrams} (Đã trừ ${socialDed.pro}g ăn ngoài)` : proGrams;
            const wholeEggs = parseFloat(document.getElementById('customWholeEggs').value) || 0;
            const eggWhites = parseFloat(document.getElementById('customEggWhites').value) || 0;
            const wheyScoops = parseFloat(document.getElementById('customWhey').value) || 0;
            const subFixedVal = document.getElementById('subProteinFixed').value;

            let subProG = 0, subFatG = 0, subFixedWeight = 0, subFixedKey = null;
            if (subFixedVal === 'tofu_150') { subProG = 12; subFatG = 6.5; subFixedWeight = 150; subFixedKey = 'tofu'; }
            if (subFixedVal === 'tofu_300') { subProG = 24; subFatG = 13; subFixedWeight = 300; subFixedKey = 'tofu'; }
            if (subFixedVal === 'yogurt_100') { subProG = 10; subFatG = 2; subFixedWeight = 100; subFixedKey = 'greek_yogurt'; }

            const fixedPro = (wholeEggs * FOOD_DB.whole_egg.pro) + (eggWhites * FOOD_DB.egg_white.pro) + (wheyScoops * FOOD_DB.whey_scoop.pro) + subProG;
            const remainProForMeat = Math.max(0, compensatedProGrams - fixedPro);

            const meat1Key = document.getElementById('meatSource1').value;
            const meat2Key = document.getElementById('meatSource2').value;
            let splitRatio1 = parseInt(document.getElementById('meatSplitRatio').value) || 70;

            if (meat1Key !== 'none' && meat2Key === 'none') splitRatio1 = 100;
            else if (meat1Key === 'none' && meat2Key !== 'none') splitRatio1 = 0;
            else if (meat1Key === 'none' && meat2Key === 'none') splitRatio1 = 0;

            const splitRatio2 = (meat1Key === 'none' && meat2Key === 'none') ? 0 : (100 - splitRatio1);

            document.getElementById('meat1RatioLabel').innerText = splitRatio1 + '%';
            document.getElementById('meat2RatioLabel').innerText = splitRatio2 + '%';

            const defaultMeatObj = { name: 'Không dùng', pro: 20, fat: 0, cookedRatio: 0.74, defaultPrice: 90000 };
            const hasValidMeat1 = !!(meat1Key && meat1Key !== 'none' && FOOD_DB[meat1Key]);
            const hasValidMeat2 = !!(meat2Key && meat2Key !== 'none' && FOOD_DB[meat2Key]);
            const meat1Obj = hasValidMeat1 ? getFoodDbItemSafe(meat1Key, defaultMeatObj) : { ...defaultMeatObj, pro: 1 };
            const meat2Obj = hasValidMeat2 ? getFoodDbItemSafe(meat2Key, defaultMeatObj) : { ...defaultMeatObj, pro: 1 };

            const meat1Grams = hasValidMeat1 ? Math.round(((remainProForMeat * (splitRatio1 / 100)) / (meat1Obj.pro || 20)) * 100) : 0;
            const meat2Grams = hasValidMeat2 ? Math.round(((remainProForMeat * (splitRatio2 / 100)) / (meat2Obj.pro || 20)) * 100) : 0;

            document.getElementById('meat1GramsResult').innerText = meat1Grams;
            document.getElementById('meat1NameResult').innerText = meat1Obj.name;
            document.getElementById('meat2GramsResult').innerText = meat2Grams;
            document.getElementById('meat2NameResult').innerText = meat2Obj.name;

            const meat1CookedEl = document.getElementById('meat1CookedSub');
            if (meat1CookedEl) meat1CookedEl.innerHTML = formatMeatCookedNote(meat1Key, meat1Grams);
            const meat2CookedEl = document.getElementById('meat2CookedSub');
            if (meat2CookedEl) meat2CookedEl.innerHTML = formatMeatCookedNote(meat2Key, meat2Grams);

            renderProteinEquivalentTable(remainProForMeat);

            document.getElementById('builderCarbTarget').innerText = socialDed.hasSocialMeal ? `${compensatedCarbGrams} (Đã trừ ${socialDed.carb}g ăn ngoài)` : carbGrams;
            const netStarchCarbs = Math.max(0, compensatedCarbGrams - vegCarbs);

            const carb1Key = document.getElementById('carbSource1').value;
            const carb2Key = document.getElementById('carbSource2').value;

            let cRatio1 = 0.7, cRatio2 = 0.3;
            if (carb1Key !== 'none' && carb2Key === 'none') { cRatio1 = 1.0; cRatio2 = 0; }
            else if (carb1Key === 'none' && carb2Key !== 'none') { cRatio1 = 0; cRatio2 = 1.0; }
            else if (carb1Key === 'none' && carb2Key === 'none') { cRatio1 = 0; cRatio2 = 0; }

            const defaultCarbObj = { name: 'Không dùng', carb: 25, defaultPrice: 15000 };
            const hasValidCarb1 = !!(carb1Key && carb1Key !== 'none' && FOOD_DB[carb1Key]);
            const hasValidCarb2 = !!(carb2Key && carb2Key !== 'none' && FOOD_DB[carb2Key]);
            const carb1Obj = hasValidCarb1 ? getFoodDbItemSafe(carb1Key, defaultCarbObj) : { ...defaultCarbObj, carb: 1 };
            const carb2Obj = hasValidCarb2 ? getFoodDbItemSafe(carb2Key, defaultCarbObj) : { ...defaultCarbObj, carb: 1 };

            const carb1Grams = hasValidCarb1 ? Math.round(((netStarchCarbs * cRatio1) / (carb1Obj.carb || 25)) * 100) : 0;
            const carb2Grams = hasValidCarb2 ? Math.round(((netStarchCarbs * cRatio2) / (carb2Obj.carb || 25)) * 100) : 0;

            document.getElementById('customCarb1Result').innerText = carb1Grams;
            document.getElementById('customCarb1Name').innerText = carb1Obj.name;
            document.getElementById('customCarb2Result').innerText = carb2Grams;
            document.getElementById('customCarb2Name').innerText = carb2Obj.name;

            const carb1CookedEl = document.getElementById('carb1CookedSub');
            if (carb1CookedEl) carb1CookedEl.innerHTML = formatCarbConversionNote(carb1Key, carb1Grams);
            const carb2CookedEl = document.getElementById('carb2CookedSub');
            if (carb2CookedEl) carb2CookedEl.innerHTML = formatCarbConversionNote(carb2Key, carb2Grams);

            const naturalFat = Math.round(
                (wholeEggs * FOOD_DB.whole_egg.fat) +
                (wheyScoops * FOOD_DB.whey_scoop.fat) +
                subFatG +
                ((meat1Grams / 100) * meat1Obj.fat) +
                ((meat2Grams / 100) * meat2Obj.fat)
            );
            const fatSourceSelect = document.getElementById('fatSourceSelect').value;
            const addedFat = fatSourceSelect === 'none' ? 0 : Math.max(0, compensatedFatGrams - naturalFat);

            document.getElementById('naturalFatGrams').innerText = naturalFat;
            document.getElementById('addedFat').innerText = addedFat;

            // Hiển thị thông báo chi tiết Bù trừ "Cứu Nguy Ăn Ngoài"
            const socialBadge = document.getElementById('socialMealActiveBadge');
            const socialBox = document.getElementById('socialMealCompensationBox');
            if (socialDed.hasSocialMeal) {
                if (socialBadge) {
                    socialBadge.classList.remove('hidden');
                    socialBadge.innerText = `-${socialDed.cal} kcal bù trừ`;
                }
                if (socialBox) {
                    socialBox.classList.remove('hidden');
                    socialBox.innerHTML = `
                        <div class="font-extrabold text-black">🍜 Đang kích hoạt bù trừ: ${socialDed.names.join(' + ')}</div>
                        <div>• <strong>Đã nạp từ món ăn ngoài:</strong> <span class="text-zinc-900 font-bold">${socialDed.cal} kcal</span> (Đạm: <strong>${socialDed.pro}g</strong> • Tinh bột: <strong>${socialDed.carb}g</strong> • Béo: <strong>${socialDed.fat}g</strong>)</div>
                        <div>• <strong>Quỹ Macro còn lại trong ngày:</strong> <span class="text-black font-bold">${compensatedTargetCal} kcal</span> (Đạm còn: <strong>${compensatedProGrams}g</strong> • Tinh bột còn: <strong>${compensatedCarbGrams}g</strong> • Béo còn: <strong>${compensatedFatGrams}g</strong>)</div>
                        <div class="text-slate-600 italic">👉 Định lượng <strong>${meat1Obj.name} (${meat1Grams}g sống)</strong> và <strong>${carb1Obj.name} (${carb1Grams}g)</strong> bên dưới đã tự động co lại vừa khít mục tiêu!</div>
                    `;
                }
            } else {
                if (socialBadge) socialBadge.classList.add('hidden');
                if (socialBox) {
                    socialBox.classList.add('hidden');
                    socialBox.innerHTML = '';
                }
            }

            renderMealByMealPlan({
                meals,
                targetCal: compensatedTargetCal,
                proGrams: compensatedProGrams,
                carbGrams: compensatedCarbGrams,
                fatGrams: compensatedFatGrams,
                wholeEggs,
                eggWhites,
                wheyScoops,
                subFixedKey,
                subFixedWeight,
                meat1Key,
                meat1Obj,
                meat1Grams,
                meat2Key,
                meat2Obj,
                meat2Grams,
                carb1Key,
                carb1Obj,
                carb1Grams,
                carb2Key,
                carb2Obj,
                carb2Grams,
                veg1Key,
                veg1Obj,
                veg1G,
                veg2Key,
                veg2Obj,
                veg2G,
                addedFat
            });

            const costItems = [];
            if (meat1Grams > 0 && meat1Key !== 'none') {
                const priceVal = customPrices[meat1Key] || meat1Obj.defaultPrice || 90000;
                const c = Math.round((meat1Grams / 1000) * priceVal);
                costItems.push({ group: 'Đạm 1', label: `${meat1Grams}g ${meat1Obj.name}`, weekQty: `${((meat1Grams * 7)/1000).toFixed(2)} kg`, unitPrice: `${priceVal.toLocaleString()}đ/kg`, cost: c });
            }
            if (meat2Grams > 0 && meat2Key !== 'none') {
                const priceVal = customPrices[meat2Key] || meat2Obj.defaultPrice || 140000;
                const c = Math.round((meat2Grams / 1000) * priceVal);
                costItems.push({ group: 'Đạm 2', label: `${meat2Grams}g ${meat2Obj.name}`, weekQty: `${((meat2Grams * 7)/1000).toFixed(2)} kg`, unitPrice: `${priceVal.toLocaleString()}đ/kg`, cost: c });
            }
            if (wholeEggs > 0) {
                const pEgg = getFoodPriceSafe('whole_egg', 3500);
                const c = Math.round(wholeEggs * pEgg);
                costItems.push({ group: 'Trứng', label: `${wholeEggs} quả trứng gà nguyên`, weekQty: `${wholeEggs * 7} quả`, unitPrice: `${pEgg.toLocaleString()}đ/quả`, cost: c });
            }
            if (eggWhites > 0) {
                const pWhite = getFoodPriceSafe('egg_white', 2000);
                const c = Math.round(eggWhites * pWhite);
                costItems.push({ group: 'Lòng trắng', label: `${eggWhites} lòng trắng trứng`, weekQty: `${eggWhites * 7} lòng`, unitPrice: `${pWhite.toLocaleString()}đ/lòng`, cost: c });
            }
            if (wheyScoops > 0) {
                const pWhey = getFoodPriceSafe('whey_scoop', 28000);
                const c = Math.round(wheyScoops * pWhey);
                costItems.push({ group: 'Whey', label: `${wheyScoops} muỗng Whey Protein`, weekQty: `${wheyScoops * 7} muỗng`, unitPrice: `${pWhey.toLocaleString()}đ/muỗng`, cost: c });
            }
            if (subFixedKey && subFixedWeight > 0) {
                const subObj = getFoodDbItemSafe(subFixedKey, { name: subFixedKey, defaultPrice: 35000 });
                const subPrice = getFoodPriceSafe(subFixedKey, subObj.defaultPrice || 35000);
                const c = Math.round((subFixedWeight / 1000) * subPrice);
                costItems.push({ group: 'Đạm phụ', label: `${subFixedWeight}g ${subObj.name}`, weekQty: `${((subFixedWeight * 7)/1000).toFixed(2)} kg`, unitPrice: `${subPrice.toLocaleString()}đ/kg`, cost: c });
            }
            if (carb1Grams > 0 && carb1Key !== 'none') {
                const priceVal = getFoodPriceSafe(carb1Key, carb1Obj.defaultPrice || 15000);
                const c = Math.round((carb1Grams / 1000) * priceVal);
                costItems.push({ group: 'Tinh bột 1', label: `${carb1Grams}g ${carb1Obj.name}`, weekQty: `${((carb1Grams * 7)/1000).toFixed(2)} kg`, unitPrice: `${priceVal.toLocaleString()}đ/kg`, cost: c });
            }
            if (carb2Grams > 0 && carb2Key !== 'none') {
                const priceVal = getFoodPriceSafe(carb2Key, carb2Obj.defaultPrice || 30000);
                const c = Math.round((carb2Grams / 1000) * priceVal);
                costItems.push({ group: 'Tinh bột 2', label: `${carb2Grams}g ${carb2Obj.name}`, weekQty: `${((carb2Grams * 7)/1000).toFixed(2)} kg`, unitPrice: `${priceVal.toLocaleString()}đ/kg`, cost: c });
            }
            if (veg1G > 0 && veg1Key !== 'none' && FOOD_DB[veg1Key]) {
                const priceVal = getFoodPriceSafe(veg1Key, veg1Obj?.defaultPrice || 30000);
                const c = Math.round((veg1G / 1000) * priceVal);
                costItems.push({ group: 'Rau củ 1', label: `${veg1G}g ${veg1Obj.name}`, weekQty: `${((veg1G * 7)/1000).toFixed(2)} kg`, unitPrice: `${priceVal.toLocaleString()}đ/kg`, cost: c });
            }
            if (veg2G > 0 && veg2Key !== 'none' && FOOD_DB[veg2Key]) {
                const priceVal = getFoodPriceSafe(veg2Key, veg2Obj?.defaultPrice || 25000);
                const c = Math.round((veg2G / 1000) * priceVal);
                costItems.push({ group: 'Rau củ 2', label: `${veg2G}g ${veg2Obj.name}`, weekQty: `${((veg2G * 7)/1000).toFixed(2)} kg`, unitPrice: `${priceVal.toLocaleString()}đ/kg`, cost: c });
            }
            if (addedFat > 0) {
                const customFatObj = (fatSourceSelect && FOOD_DB[fatSourceSelect]?.isCustom) ? FOOD_DB[fatSourceSelect] : null;
                if (customFatObj) {
                    const fatRatio = Math.max(0.1, (parseFloat(customFatObj.fat) || 100) / 100);
                    const rawFatFoodGrams = Math.round(addedFat / fatRatio);
                    const pricePerKg = getFoodPriceSafe(fatSourceSelect, customFatObj.defaultPrice || 200000);
                    const c = Math.round((rawFatFoodGrams / 1000) * pricePerKg);
                    costItems.push({
                        group: 'Chất béo tốt',
                        label: `${rawFatFoodGrams}g ${customFatObj.name} (~${addedFat}g Fat)`,
                        weekQty: `${((rawFatFoodGrams * 7) / 1000).toFixed(2)} kg`,
                        unitPrice: `${pricePerKg.toLocaleString()}đ/kg`,
                        cost: c
                    });
                } else {
                    const pGoodFat = getFoodPriceSafe('good_fat', 35000);
                    const c = Math.round((addedFat / 100) * pGoodFat);
                    costItems.push({ group: 'Chất béo tốt', label: `${addedFat}g Fat (Dầu oliu / Hạt)`, weekQty: `${addedFat * 7}g Fat`, unitPrice: `${pGoodFat.toLocaleString()}đ/100g`, cost: c });
                }
            }

            const totalDailyCost = costItems.reduce((acc, item) => acc + item.cost, 0);
            document.getElementById('costPerDay').innerText = totalDailyCost.toLocaleString();
            document.getElementById('costPerMeal').innerText = Math.round(totalDailyCost / meals).toLocaleString();
            document.getElementById('costPerWeek').innerText = (totalDailyCost * 7).toLocaleString();
            document.getElementById('costPerMonth').innerText = (totalDailyCost * 30).toLocaleString();
            document.getElementById('badgeTabCost').innerText = Math.round(totalDailyCost / 1000) + 'k/ngày';

            window._lastCalculatedPlanSnapshot = {
                bmr: Math.round(bmr),
                tdee,
                targetCal,
                proGrams,
                carbGrams,
                fatGrams,
                compensatedTargetCal,
                compensatedProGrams,
                compensatedCarbGrams,
                compensatedFatGrams,
                meals,
                totalDailyCost,
                weeklyCost: totalDailyCost * 7,
                costItems,
                meat1Key,
                meat1Obj,
                meat1Grams,
                meat2Key,
                meat2Obj,
                meat2Grams,
                carb1Key,
                carb1Obj,
                carb1Grams,
                carb2Key,
                carb2Obj,
                carb2Grams,
                veg1Key,
                veg1Obj,
                veg1G,
                veg2Key,
                veg2Obj,
                veg2G,
                addedFat,
                wholeEggs,
                eggWhites,
                wheyScoops
            };

            const tbody = document.getElementById('costBreakdownBody');
            const checkedShopKeys = (typeof getCheckedShoppingItems === 'function') ? getCheckedShoppingItems() : [];
            tbody.innerHTML = '';
            costItems.forEach((item, idx) => {
                const shopKey = `${item.group}__${item.label}`;
                const isBought = checkedShopKeys.includes(shopKey);
                const tr = document.createElement('tr');
                tr.className = isBought ? 'shop-row-checked transition' : 'hover:bg-slate-50 transition';
                tr.innerHTML = `
                    <td class="py-2 px-1.5 text-center no-print">
                        <input type="checkbox" ${isBought ? 'checked' : ''} onchange="toggleShoppingCheckItem('${shopKey.replace(/'/g, "\\'")}')" class="w-4 h-4 accent-orange-600 rounded cursor-pointer" title="Tích khi đã mua món này">
                    </td>
                    <td class="py-2 px-2 text-slate-500 font-medium">${item.group}</td>
                    <td class="py-2 px-2 text-slate-800 font-bold shop-item-label">${item.label}</td>
                    <td class="py-2 px-2 text-center font-semibold text-black bg-zinc-50 shop-item-label">${item.weekQty}</td>
                    <td class="py-2 px-2 text-right text-slate-500">${item.unitPrice}</td>
                    <td class="py-2 px-2 text-right font-extrabold text-black">${item.cost.toLocaleString()}đ</td>
                `;
                tbody.appendChild(tr);
            });

            window.latestCostItems = costItems;
            if (typeof updateShoppingChecklistSummary === 'function') updateShoppingChecklistSummary();
            renderWeightChart();
            renderWeightHistoryList();
            if (typeof renderBodyMeasurementsUI === 'function') renderBodyMeasurementsUI();
            if (typeof updateWeeklyAdherenceScore === 'function') updateWeeklyAdherenceScore(false);
        }

        // =========================================================================
        // F4 (v13.0.0): DANH SÁCH ĐI CHỢ TƯƠNG TÁC (CHECK-OFF SHOPPING LIST)
        // =========================================================================
        function getShoppingCheckStorageKey() {
            const name = document.getElementById('clientName')?.value.trim() || 'default';
            return `macro_shop_checked_v13_${name}`;
        }

        function getCheckedShoppingItems() {
            try {
                const arr = JSON.parse(localStorage.getItem(getShoppingCheckStorageKey()) || '[]');
                return Array.isArray(arr) ? arr : [];
            } catch (e) { return []; }
        }

        function saveCheckedShoppingItems(arr) {
            try { localStorage.setItem(getShoppingCheckStorageKey(), JSON.stringify(arr || [])); } catch (e) {}
        }

        function updateShoppingChecklistSummary() {
            const items = Array.isArray(window.latestCostItems) ? window.latestCostItems : [];
            const checked = getCheckedShoppingItems();
            const totalItems = items.length;
            let boughtItems = 0;
            let spentWeek = 0;
            let totalWeek = 0;

            items.forEach(it => {
                const key = `${it.group}__${it.label}`;
                const weekCost = (parseInt(it.cost) || 0) * 7;
                totalWeek += weekCost;
                if (checked.includes(key)) {
                    boughtItems += 1;
                    spentWeek += weekCost;
                }
            });

            const pct = totalItems > 0 ? Math.round((boughtItems / totalItems) * 100) : 0;
            const remainingWeek = Math.max(0, totalWeek - spentWeek);

            const progText = document.getElementById('shoppingChecklistProgressText');
            const spentText = document.getElementById('shoppingSpentRemainingText');
            const progBar = document.getElementById('shoppingChecklistProgressBar');

            if (progText) progText.innerText = `🛒 Đã mua: ${boughtItems}/${totalItems} món (${pct}%)`;
            if (spentText) spentText.innerText = `Đã chi: ${spentWeek.toLocaleString('vi-VN')}đ • Còn lại: ${remainingWeek.toLocaleString('vi-VN')}đ`;
            if (progBar) progBar.style.width = `${pct}%`;
        }

        function toggleShoppingCheckItem(shopKey) {
            const arr = getCheckedShoppingItems();
            const idx = arr.indexOf(shopKey);
            if (idx >= 0) arr.splice(idx, 1);
            else arr.push(shopKey);
            saveCheckedShoppingItems(arr);
            if (typeof calculateAll === 'function') calculateAll();
        }

        function resetShoppingChecklist() {
            saveCheckedShoppingItems([]);
            if (typeof calculateAll === 'function') calculateAll();
            showToastNotification('↺ Đã bỏ tích toàn bộ danh sách đi chợ tuần mới!', '🛒');
        }

        // =========================================================================
        // 7B. QUY ĐỔI SỐNG ⇄ CHÍN, BÀN TAY & BÁT ĂN CƠM (KHÔNG CẦN CÂN TIỂU LY), ĐỔI MÓN 1 CHẠM & THỰC ĐƠN TỪNG BỮA
        // =========================================================================
        let latestGeneratedMealsText = '';
        let isHouseholdPortionMode = true;
        let isFriendlyMealMode = true;
        let mealStylePreset = 'office_busy';
        let selectedSupplements = [];
        let friendlyDishVariantSeed = 0;


        /**
         * Quy đổi trực quan khẩu phần sang "Bàn tay & Bát ăn cơm" (Không cần cân tiểu ly):
         * - Thịt/Cá (Đạm): Mỗi 100g thịt chín ≈ 1 lòng bàn tay (dày cỡ bộ bài).
         * - Cơm/Bún (Tinh bột): Mỗi 130g cơm chín ≈ 1 lưng bát ăn cơm gia đình.
         * - Rau củ: Mỗi 100g rau ≈ 1 nắm tay đầy.
         * - Chất béo tốt: Mỗi 10g dầu/hạt ≈ 1 muỗng canh hoặc 1 đốt ngón tay cái.
         */
        function formatHouseholdPortion(foodKey, grams, opts = {}) {
            const g = Math.max(0, parseFloat(grams) || 0);
            if (!g || foodKey === 'none') return '';

            const customCategory = FOOD_DB[foodKey]?.category || '';
            const meatKeys = ['chicken_breast', 'chicken_thigh', 'pork_lean', 'beef_lean', 'tilapia', 'salmon', 'shrimp', 'duck_breast', 'squid', 'tuna_can'];
            const carbKeys = ['white_rice', 'brown_rice', 'noodles', 'pho_banh', 'sweet_potato', 'potato', 'oats', 'banana', 'whole_bread', 'corn'];
            const vegKeys = ['broccoli', 'bok_choy', 'morning_glory', 'cabbage', 'cucumber', 'mushroom'];

            const shortName = HOUSEHOLD_PORTION_SHORT_NAMES[foodKey] || (FOOD_DB[foodKey]?.name || foodKey);

            // 1. THỊT / CÁ (ĐẠM): Mỗi 100g thịt chín ≈ 1 lòng bàn tay (dày cỡ bộ bài)
            if (meatKeys.includes(foodKey) || customCategory === 'protein') {
                const ratio = FOOD_DB[foodKey]?.cookedRatio || 0.74;
                const cookedG = opts.isRaw ? Math.round(g * ratio) : Math.round(g);
                const rawG = opts.isRaw ? Math.round(g) : Math.round(g / ratio);
                const palms = Math.max(0.5, +(cookedG / 100).toFixed(1));
                const summaryText = `🥩 ${palms} lòng bàn tay ${shortName}`;
                if (opts.detailedHtml) {
                    return `🥩 <strong>${palms} lòng bàn tay ${shortName}</strong> <span class="text-slate-500 text-[11px]">(dày cỡ bộ bài • ~${cookedG}g chín / ${rawG}g sống)</span>`;
                }
                if (opts.unitOnly) {
                    return `${palms} lòng bàn tay`;
                }
                return summaryText;
            }

            // 2. CƠM / BÚN / TINH BỘT: Mỗi 130g cơm chín ≈ 1 lưng bát ăn cơm gia đình
            if (carbKeys.includes(foodKey) || customCategory === 'carb') {
                const effectiveCookedG = (foodKey === 'oats') ? Math.round(g * 3.5) : Math.round(g);
                const bowls = Math.max(0.5, +(effectiveCookedG / 130).toFixed(1));
                const summaryText = `🍚 ${bowls} lưng bát ${shortName}`;
                if (opts.detailedHtml) {
                    const extraNote = (foodKey === 'oats')
                        ? `(~${g}g khô nấu thành ~${effectiveCookedG}g cháo)`
                        : `(bát ăn cơm gia đình • ~${g}g)`;
                    return `🍚 <strong>${bowls} lưng bát ${shortName}</strong> <span class="text-slate-500 text-[11px]">${extraNote}</span>`;
                }
                if (opts.unitOnly) {
                    return `${bowls} lưng bát ăn cơm`;
                }
                return summaryText;
            }

            // 3. RAU CỦ: Mỗi 100g rau ≈ 1 nắm tay đầy
            if (vegKeys.includes(foodKey) || customCategory === 'veg') {
                const fists = Math.max(0.5, +(g / 100).toFixed(1));
                const summaryText = `🥦 ${fists} nắm tay ${shortName}`;
                if (opts.detailedHtml) {
                    return `🥦 <strong>${fists} nắm tay ${shortName}</strong> <span class="text-slate-500 text-[11px]">(1 nắm tay đầy ≈ 100g • ~${Math.round(g)}g)</span>`;
                }
                if (opts.unitOnly) {
                    return `${fists} nắm tay đầy`;
                }
                return summaryText;
            }

            // 4. CHẤT BÉO TỐT: Mỗi 10g dầu/hạt ≈ 1 muỗng canh hoặc 1 đốt ngón tay cái
            if (foodKey === 'good_fat' || foodKey === 'fat' || customCategory === 'fat') {
                const units = Math.max(0.5, +(g / 10).toFixed(1));
                const summaryText = `🥑 ${units} muỗng canh / đốt ngón cái ${shortName}`;
                if (opts.detailedHtml) {
                    return `🥑 <strong>${units} muỗng canh</strong> <span class="text-slate-600">(hoặc <strong>${units} đốt ngón tay cái</strong>) Chất béo tốt</span> <span class="text-slate-500 text-[11px]">(~${Math.round(g)}g Dầu oliu / Hạt)</span>`;
                }
                if (opts.unitOnly) {
                    return `${units} muỗng canh (${units} đốt ngón tay cái)`;
                }
                return summaryText;
            }

            // 5. ĐẠM PHỤ (Đậu phụ / Sữa chua Hy Lạp)
            if (foodKey === 'tofu') {
                const blocks = Math.max(0.5, +(g / 100).toFixed(1));
                if (opts.detailedHtml) {
                    return `🧀 <strong>${blocks} lòng bàn tay (${blocks} bìa) ${shortName}</strong> <span class="text-slate-500 text-[11px]">(~${Math.round(g)}g)</span>`;
                }
                return `🧀 ${blocks} lòng bàn tay ${shortName}`;
            }
            if (foodKey === 'greek_yogurt') {
                const cups = Math.max(0.5, +(g / 100).toFixed(1));
                if (opts.detailedHtml) {
                    return `🧀 <strong>${cups} hộp nhỏ (${cups} lưng chén) ${shortName}</strong> <span class="text-slate-500 text-[11px]">(~${Math.round(g)}g)</span>`;
                }
                return `🧀 ${cups} hộp ${shortName}`;
            }

            return `${Math.round(g)}g ${shortName}`;
        }

        function renderHouseholdPortionToggleUI() {
            const btnMealPlan = document.getElementById('btnTogglePortionUnitMealPlan');
            const textMealPlan = document.getElementById('portionUnitToggleText');
            const btnBuilder = document.getElementById('btnTogglePortionUnitBuilder');
            const legendBanner = document.getElementById('householdPortionLegendBanner');

            if (legendBanner) {
                legendBanner.classList.toggle('hidden', !isHouseholdPortionMode);
            }

            if (btnMealPlan && textMealPlan) {
                if (isHouseholdPortionMode) {
                    btnMealPlan.className = 'px-3 py-1.5 bg-zinc-900 text-white border-2 border-zinc-900 rounded-xl text-xs font-extrabold transition shadow-md flex items-center gap-1.5';
                    textMealPlan.innerText = '✋ Đang bật: Ước lượng Bàn tay / Chén bát (Bấm ⇄ Gram chuẩn)';
                } else {
                    btnMealPlan.className = 'px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 text-black border-2 border-zinc-300 rounded-xl text-xs font-extrabold transition shadow-sm flex items-center gap-1.5';
                    textMealPlan.innerText = '⚖️ Đơn vị: Gram chuẩn ⇄ ✋ Ước lượng Bàn tay / Chén bát';
                }
            }

            if (btnBuilder) {
                if (isHouseholdPortionMode) {
                    btnBuilder.className = 'px-2.5 py-1 bg-zinc-900 hover:bg-black text-white border border-zinc-900 rounded-xl text-[11px] font-extrabold transition shadow-sm no-print';
                    btnBuilder.innerText = '✋ Đang bật: Ước lượng Bàn tay / Bát ăn cơm';
                } else {
                    btnBuilder.className = 'px-2.5 py-1 bg-zinc-50 hover:bg-zinc-100 text-black border border-zinc-300 rounded-xl text-[11px] font-extrabold transition shadow-sm no-print';
                    btnBuilder.innerText = '⚖️ Đơn vị: Gram chuẩn ⇄ ✋ Ước lượng';
                }
            }
        }

        function toggleHouseholdPortionMode() {
            isHouseholdPortionMode = !isHouseholdPortionMode;
            renderHouseholdPortionToggleUI();
            calculateAll();
            saveWorkingDraftToLocal();
            if (isHouseholdPortionMode) {
                showToastNotification('✋ Đã chuyển sang chế độ Ước lượng Bàn tay & Bát ăn cơm (Không cần cân tiểu ly)!', '✋');
            } else {
                showToastNotification('⚖️ Đã chuyển về chế độ Cân tiểu ly chính xác theo từng Gram!', '⚖️');
            }
        }

        function formatMeatCookedNote(key, rawGrams) {
            if (!rawGrams || key === 'none' || !FOOD_DB[key]) {
                return '⚖️ Không sử dụng nguồn đạm này';
            }
            const ratio = FOOD_DB[key].cookedRatio || 0.74;
            const cookedG = key === 'tuna_can' ? Math.round(rawGrams) : Math.round(rawGrams * ratio);
            const palmUnit = formatHouseholdPortion(key, cookedG, { unitOnly: true });
            if (isHouseholdPortionMode) {
                return `✋ Ước lượng: <strong class="text-black">~${palmUnit} thịt chín</strong> (~${cookedG}g chín / ${rawGrams}g sống)`;
            }
            if (key === 'tuna_can') {
                return `⚖️ Ăn liền (đã vắt nước): <strong class="text-black">${rawGrams}g</strong> (~${palmUnit})`;
            }
            return `⚖️ Cân khi chín: ~<strong class="text-black">${cookedG}g chín</strong> (hao ~${Math.round((1 - ratio) * 100)}% • ✋ ~<strong>${palmUnit}</strong>)`;
        }

        function formatCarbConversionNote(key, grams) {
            if (!grams || key === 'none' || !FOOD_DB[key]) {
                return '⚖️ Không sử dụng nguồn tinh bột này';
            }
            const bowlUnit = formatHouseholdPortion(key, grams, { unitOnly: true });
            if (isHouseholdPortionMode) {
                return `✋ Ước lượng: <strong class="text-black">~${bowlUnit}</strong> (~${grams}g ${FOOD_DB[key].name})`;
            }
            if (FOOD_DB[key].isCustom && FOOD_DB[key].cookedRatio && FOOD_DB[key].cookedRatio !== 1) {
                const cRatio = parseFloat(FOOD_DB[key].cookedRatio) || 1;
                if (cRatio > 1) {
                    const rawDryG = Math.round(grams / cRatio);
                    return `⚖️ Quy đổi Sống ➔ Chín (×${cRatio}): ~<strong class="text-black">${rawDryG}g sống/khô</strong> ➔ <strong>${grams}g chín</strong> (~${bowlUnit})`;
                } else {
                    const rawFreshG = Math.round(grams / cRatio);
                    return `⚖️ Quy đổi Sống ➔ Chín (×${cRatio}): ~<strong class="text-black">${rawFreshG}g sống</strong> ➔ <strong>${grams}g chín</strong> (~${bowlUnit})`;
                }
            }
            if (key === 'white_rice' || key === 'brown_rice') {
                const rawRiceG = Math.round(grams * 0.38);
                const bowls = (grams / 130).toFixed(1).replace('.0', '');
                return `⚖️ Tương đương ~<strong class="text-black">${rawRiceG}g gạo khô</strong> (✋ ~${bowls} lưng bát ăn cơm)`;
            }
            if (key === 'sweet_potato' || key === 'potato') {
                const rawPotatoG = Math.round(grams * 1.12);
                const tubers = Math.max(0.5, +(grams / 130).toFixed(1));
                return `⚖️ Cân sống: ~<strong class="text-black">${rawPotatoG}g củ tươi</strong> (~${tubers} củ vừa / ${bowlUnit})`;
            }
            if (key === 'oats') {
                const cookedPorridge = Math.round(grams * 3.5);
                return `⚖️ Cân khô ${grams}g ➔ Nấu chín ~<strong class="text-black">${cookedPorridge}g cháo yến mạch</strong> (~${bowlUnit})`;
            }
            if (key === 'banana') {
                const fruits = Math.max(0.5, +(grams / 100).toFixed(1));
                return `⚖️ Khoảng ~<strong class="text-black">${fruits} quả chuối chín</strong> (bỏ vỏ • ~${bowlUnit})`;
            }
            if (key === 'whole_bread') {
                const slices = Math.max(1, +(grams / 35).toFixed(1));
                return `⚖️ Khoảng ~<strong class="text-black">${slices} lát bánh mì</strong> nguyên cám (~${bowlUnit})`;
            }
            if (key === 'corn') {
                const cobs = Math.max(0.5, +(grams / 140).toFixed(1));
                return `⚖️ Khoảng ~<strong class="text-black">${cobs} bắp ngô luộc</strong> (phần hạt • ~${bowlUnit})`;
            }
            if (key === 'noodles' || key === 'pho_banh') {
                const bowls = (grams / 130).toFixed(1).replace('.0', '');
                return `⚖️ Cân sợi trụng chín (✋ ~<strong class="text-black">${bowls} lưng bát ăn cơm</strong>)`;
            }
            return `⚖️ Cân thực tế: <strong>${grams}g</strong> (~${bowlUnit})`;
        }

        function quickSwapFoodSelect(selectId) {
            const selectEl = document.getElementById(selectId);
            if (!selectEl) return;
            const validOpts = Array.from(selectEl.options).filter(o => o.value !== 'none');
            if (validOpts.length === 0) return;

            const currentVal = selectEl.value;
            const currentIdx = validOpts.findIndex(o => o.value === currentVal);
            const nextOpt = validOpts[(currentIdx + 1) % validOpts.length];
            selectEl.value = nextOpt.value;
            calculateAll();
            saveWorkingDraftToLocal();
            const foodName = FOOD_DB[nextOpt.value]?.name || nextOpt.text;
            showToastNotification(`Đã đổi sang món tương đương: ${foodName}!`, '🔄');
        }

        function renderProteinEquivalentTable(targetProFromMeat) {
            const container = document.getElementById('proteinEquivalentTable');
            if (!container) return;
            const meatKeys = ['chicken_breast', 'beef_lean', 'pork_lean', 'tilapia', 'shrimp', 'salmon', 'duck_breast', 'squid'];
            const proRef = Math.max(20, Math.round(targetProFromMeat));
            container.innerHTML = meatKeys.map(k => {
                const item = FOOD_DB[k];
                const rawG = Math.round((proRef / item.pro) * 100);
                const cookedG = Math.round(rawG * (item.cookedRatio || 0.74));
                const palmUnit = formatHouseholdPortion(k, cookedG, { unitOnly: true });
                return `
                    <div onclick="document.getElementById('meatSource1').value='${k}'; calculateAll();" class="p-2 rounded-lg bg-slate-50 hover:bg-zinc-50 border border-slate-200 hover:border-zinc-300 cursor-pointer transition">
                        <div class="font-bold text-slate-800 truncate">${item.name}</div>
                        <div class="text-zinc-900 font-extrabold mt-0.5">${rawG}g sống <span class="text-slate-500 font-normal">(~${cookedG}g chín)</span></div>
                        <div class="text-[10px] text-black font-semibold mt-0.5">✋ ~${palmUnit}</div>
                    </div>
                `;
            }).join('');
        }

        // =========================================================================
        // D1–D4 (v13.4.0): THỰC ĐƠN THÂN THIỆN ĐỜI THƯỜNG & TAG TÙY CHỌN SUPPLEMENT
        // =========================================================================
        function setFriendlyMealMode(enabled) {
            isFriendlyMealMode = !!enabled;
            if (isFriendlyMealMode) {
                isHouseholdPortionMode = true;
                if (mealStylePreset === 'athlete_pro') mealStylePreset = 'office_busy';
            } else {
                isHouseholdPortionMode = false;
                mealStylePreset = 'athlete_pro';
            }
            renderHouseholdPortionToggleUI();
            renderFriendlyNutritionControlUI();
            calculateAll();
            saveWorkingDraftToLocal();
            showToastNotification(
                isFriendlyMealMode
                    ? '🥗 Đã bật chế độ Thực đơn Đời thường (Dễ theo • Món Việt + Ước lượng Bát/Bàn tay)!'
                    : '📊 Đã chuyển sang chế độ Chi Tiết (Cân Gram tiểu ly chuẩn PT/VĐV)!',
                isFriendlyMealMode ? '🥗' : '📊'
            );
        }

        function applyFriendlyMealPreset(presetKey) {
            const preset = (typeof FRIENDLY_MEAL_PRESETS === 'object' && FRIENDLY_MEAL_PRESETS)
                ? FRIENDLY_MEAL_PRESETS[presetKey]
                : null;
            if (!preset) return;

            mealStylePreset = presetKey;
            isFriendlyMealMode = !!preset.isFriendlyMealMode;
            isHouseholdPortionMode = !!preset.isHouseholdPortionMode;

            const setVal = (id, val) => {
                const el = document.getElementById(id);
                if (el && val !== undefined) el.value = String(val);
            };
            setVal('mealsCount', preset.mealsCount);
            setVal('mealTimingMode', preset.mealTimingMode);
            setVal('meatSource1', preset.meatSource1);
            setVal('meatSource2', preset.meatSource2);
            setVal('carbSource1', preset.carbSource1);
            setVal('carbSource2', preset.carbSource2);
            setVal('vegSource1', preset.vegSource1);
            setVal('vegSource2', preset.vegSource2);
            setVal('customWholeEggs', preset.customWholeEggs);
            setVal('customEggWhites', preset.customEggWhites);

            if (typeof isFamilyMealPrepMode !== 'undefined') {
                isFamilyMealPrepMode = !!preset.isFamilyMealPrepMode;
                if (typeof renderFamilyMealPrepUI === 'function') renderFamilyMealPrepUI();
            }

            // Reset quick-swaps cũ để áp dụng trọn vẹn bộ món mới
            if (typeof saveMealQuickSwaps === 'function') saveMealQuickSwaps({});
            friendlyDishVariantSeed = 0;

            renderHouseholdPortionToggleUI();
            renderFriendlyNutritionControlUI();
            calculateAll();
            saveWorkingDraftToLocal();
            showToastNotification(`${preset.icon} Đã áp dụng thực đơn: ${preset.label}!`, preset.icon);
        }

        function toggleSupplementTag(tagKey) {
            const wheyInput = document.getElementById('customWhey');
            if (!Array.isArray(selectedSupplements)) selectedSupplements = [];

            if (tagKey === 'none') {
                selectedSupplements = [];
                if (wheyInput) wheyInput.value = '0';
                renderFriendlyNutritionControlUI();
                calculateAll();
                saveWorkingDraftToLocal();
                showToastNotification('🥗 Đã tắt toàn bộ TPBS — thực đơn 100% thức ăn tự nhiên!', '🥗');
                return;
            }

            const meta = (typeof SUPPLEMENT_TAGS_META === 'object' && SUPPLEMENT_TAGS_META)
                ? SUPPLEMENT_TAGS_META[tagKey]
                : null;
            if (!meta) return;

            const isAlreadyOn = selectedSupplements.includes(tagKey);

            if (tagKey === 'whey_1' || tagKey === 'whey_2') {
                selectedSupplements = selectedSupplements.filter(k => k !== 'whey_1' && k !== 'whey_2');
                if (!isAlreadyOn) {
                    selectedSupplements.push(tagKey);
                    if (wheyInput) wheyInput.value = String(meta.wheyScoops || 1);
                    showToastNotification(`${meta.icon} Đã bật ${meta.label} — tự động trừ ${meta.wheyScoops * 25}g Đạm khỏi phần thịt!`, meta.icon);
                } else {
                    if (wheyInput) wheyInput.value = '0';
                    showToastNotification('🥗 Đã tắt Whey — tự động bù lại Đạm bằng thịt/cá tự nhiên!', '🥗');
                }
            } else {
                if (isAlreadyOn) {
                    selectedSupplements = selectedSupplements.filter(k => k !== tagKey);
                    showToastNotification(`Đã gỡ tag ${meta.short}`, '💊');
                } else {
                    selectedSupplements.push(tagKey);
                    showToastNotification(`${meta.icon} Đã thêm ${meta.label} (${meta.timingLabel})`, meta.icon);
                }
            }

            renderFriendlyNutritionControlUI();
            calculateAll();
            saveWorkingDraftToLocal();
        }

        function syncSupplementWheyFromInput() {
            const wheyVal = parseFloat(document.getElementById('customWhey')?.value) || 0;
            if (!Array.isArray(selectedSupplements)) selectedSupplements = [];
            selectedSupplements = selectedSupplements.filter(k => k !== 'whey_1' && k !== 'whey_2');
            if (wheyVal >= 1.75) {
                selectedSupplements.push('whey_2');
            } else if (wheyVal > 0) {
                selectedSupplements.push('whey_1');
            }
            renderFriendlyNutritionControlUI();
        }

        function renderFriendlyNutritionControlUI() {
            const btnOn = document.getElementById('btnFriendlyModeOn');
            const btnOff = document.getElementById('btnFriendlyModeOff');
            if (btnOn && btnOff) {
                btnOn.className = isFriendlyMealMode
                    ? 'px-3 py-1.5 rounded-lg text-xs font-extrabold bg-orange-600 text-white shadow-xs transition'
                    : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 transition';
                btnOff.className = !isFriendlyMealMode
                    ? 'px-3 py-1.5 rounded-lg text-xs font-extrabold bg-zinc-900 text-white shadow-xs transition'
                    : 'px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 transition';
            }

            const presetBar = document.getElementById('friendlyMealPresetBar');
            if (presetBar) {
                presetBar.querySelectorAll('[data-meal-preset]').forEach(btn => {
                    const key = btn.getAttribute('data-meal-preset');
                    const active = key === mealStylePreset;
                    btn.className = active
                        ? 'px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border border-orange-600 bg-orange-50 text-orange-700 transition shadow-2xs'
                        : 'px-2.5 py-1.5 rounded-xl text-[11px] font-bold border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 transition';
                });
            }

            const presetDescEl = document.getElementById('friendlyMealPresetDesc');
            if (presetDescEl && typeof FRIENDLY_MEAL_PRESETS === 'object' && FRIENDLY_MEAL_PRESETS[mealStylePreset]) {
                presetDescEl.textContent = FRIENDLY_MEAL_PRESETS[mealStylePreset].desc;
            }

            const activeList = Array.isArray(selectedSupplements) ? selectedSupplements : [];
            const suppBar = document.getElementById('supplementTagsControlBar');
            if (suppBar) {
                suppBar.querySelectorAll('[data-supp-tag]').forEach(btn => {
                    const key = btn.getAttribute('data-supp-tag');
                    if (key === 'none') {
                        const isNone = activeList.length === 0;
                        btn.className = isNone
                            ? 'px-2.5 py-1 rounded-full text-[11px] font-extrabold border border-emerald-600 bg-emerald-600 text-white transition shadow-2xs'
                            : 'px-2.5 py-1 rounded-full text-[11px] font-bold border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 transition';
                    } else {
                        const isOn = activeList.includes(key);
                        btn.className = isOn
                            ? 'px-2.5 py-1 rounded-full text-[11px] font-extrabold border border-orange-600 bg-orange-600 text-white transition shadow-2xs'
                            : 'px-2.5 py-1 rounded-full text-[11px] font-bold border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 transition';
                    }
                });
            }

            const tipEl = document.getElementById('supplementTagsStatusTip');
            if (tipEl) {
                if (activeList.length === 0) {
                    tipEl.innerHTML = '🥗 Bạn đang theo chế độ <strong>100% thức ăn tự nhiên</strong> — hoàn toàn đủ Đạm &amp; Calo mà không cần mua thêm TPBS.';
                } else {
                    const labels = activeList
                        .map(k => SUPPLEMENT_TAGS_META[k] ? `${SUPPLEMENT_TAGS_META[k].icon} <strong>${SUPPLEMENT_TAGS_META[k].short}</strong>` : '')
                        .filter(Boolean);
                    const wheyScoops = parseFloat(document.getElementById('customWhey')?.value) || 0;
                    const wheyNote = wheyScoops > 0
                        ? ` • <span class="text-orange-700 font-bold">Đã tự động trừ ~${Math.round(wheyScoops * 25)}g Đạm khỏi lượng thịt trong ngày!</span>`
                        : '';
                    tipEl.innerHTML = `💊 Đang gắn ${labels.length} TPBS vào đúng khung giờ bữa ăn: ${labels.join(' • ')}${wheyNote}`;
                }
            }
        }

        function shuffleFriendlyVietnameseMenu() {
            friendlyDishVariantSeed = (friendlyDishVariantSeed + 1) % 12;
            const mealsCount = parseInt(document.getElementById('mealsCount')?.value) || 4;
            const vnProteins = ['chicken_breast', 'pork_lean', 'beef_lean', 'tilapia', 'salmon', 'shrimp', 'chicken_thigh'];
            const vnCarbs = ['white_rice', 'sweet_potato', 'noodles', 'pho_banh', 'brown_rice', 'whole_bread'];
            const nextSwaps = {};
            for (let i = 0; i < mealsCount; i++) {
                const pKey = vnProteins[(friendlyDishVariantSeed * 2 + i) % vnProteins.length];
                const cKey = vnCarbs[(friendlyDishVariantSeed + i) % vnCarbs.length];
                nextSwaps[i] = { proteinKey: pKey, carbKey: cKey };
            }
            if (typeof saveMealQuickSwaps === 'function') saveMealQuickSwaps(nextSwaps);
            if (!isFriendlyMealMode) {
                isFriendlyMealMode = true;
                isHouseholdPortionMode = true;
                renderHouseholdPortionToggleUI();
                renderFriendlyNutritionControlUI();
            }
            calculateAll();
            saveWorkingDraftToLocal();
            showToastNotification('🎲 Đã đổi thực đơn kiểu Việt mới chống ngán (giữ nguyên 100% Calo & Đạm)!', '🎲');
        }

        function getSupplementsForMealSlot(idx, mealCount, isWorkoutMeal, timingMode, wheyScoopsVal) {
            const active = Array.isArray(selectedSupplements) ? selectedSupplements : [];
            if (active.length === 0) return [];
            const metaMap = (typeof SUPPLEMENT_TAGS_META === 'object' && SUPPLEMENT_TAGS_META) ? SUPPLEMENT_TAGS_META : {};
            const results = [];

            // Xác định chỉ số bữa tập chính & bữa trước tập
            let workoutIdx = mealCount >= 4 ? mealCount - 2 : mealCount - 1;
            if (timingMode === 'morning') workoutIdx = 0;
            else if (timingMode === 'evening') workoutIdx = mealCount - 1;
            else if (timingMode === 'even') workoutIdx = Math.min(1, mealCount - 1);

            const preWorkoutIdx = (timingMode === 'morning')
                ? 0
                : (timingMode === 'evening' ? Math.max(0, mealCount - 2) : workoutIdx);

            const isMainWorkoutSlot = isWorkoutMeal || idx === workoutIdx;

            active.forEach(tagKey => {
                const m = metaMap[tagKey];
                if (!m) return;
                if (tagKey === 'omega_d3' && idx === 0) {
                    results.push({ ...m, displayLabel: `${m.icon} ${m.label}` });
                } else if (tagKey === 'whey_1' && idx === workoutIdx) {
                    const sc = wheyScoopsVal > 0 ? wheyScoopsVal : 1;
                    results.push({ ...m, displayLabel: `${m.icon} ${sc} muỗng Whey Protein (~${Math.round(sc * 25)}g Đạm)` });
                } else if (tagKey === 'whey_2') {
                    if (workoutIdx === 0 && idx === 0) {
                        const sc = wheyScoopsVal > 0 ? wheyScoopsVal : 2;
                        results.push({ ...m, displayLabel: `${m.icon} ${sc} muỗng Whey Protein (Sáng + Sau tập)` });
                    } else if (idx === 0) {
                        results.push({ ...m, displayLabel: `${m.icon} 1 muỗng Whey Protein (Sáng/Phụ)` });
                    } else if (idx === workoutIdx) {
                        const remain = Math.max(1, (wheyScoopsVal > 1 ? +(wheyScoopsVal - 1).toFixed(1) : 1));
                        results.push({ ...m, displayLabel: `${m.icon} ${remain} muỗng Whey Protein (Sau tập)` });
                    }
                } else if (tagKey === 'creatine' && idx === workoutIdx) {
                    results.push({ ...m, displayLabel: `${m.icon} ${m.label}` });
                } else if (tagKey === 'electrolytes' && idx === workoutIdx) {
                    results.push({ ...m, displayLabel: `${m.icon} ${m.label}` });
                } else if (tagKey === 'pre_caffeine' && idx === preWorkoutIdx) {
                    const extraWarn = (timingMode === 'evening')
                        ? ' ⚠️ Tập tối sau 17h nên cân nhắc giảm/bỏ Caffeine để ngủ ngon'
                        : '';
                    results.push({ ...m, displayLabel: `${m.icon} ${m.label}`, tip: m.tip + extraWarn });
                }
            });

            return results;
        }

        function getVietnameseDishSuggestion(proteinKey, hasEggs, mealIdx) {
            const db = (typeof VIETNAMESE_DISH_SUGGESTIONS === 'object' && VIETNAMESE_DISH_SUGGESTIONS)
                ? VIETNAMESE_DISH_SUGGESTIONS
                : {};
            let list = (proteinKey && Array.isArray(db[proteinKey])) ? db[proteinKey] : null;
            if (mealIdx === 0 && hasEggs && (!list || mealStylePreset === 'office_busy' || mealStylePreset === 'eatclean_15m')) {
                list = db.eggs_breakfast || list;
            }
            if (!list || list.length === 0) return null;
            const picked = list[(friendlyDishVariantSeed + mealIdx) % list.length];
            const officeTip = (mealStylePreset === 'office_busy' && mealIdx === 1 && db.office_lunch_tip)
                ? db.office_lunch_tip
                : '';
            return { dish: picked.dish, tip: picked.tip, officeTip };
        }

        function renderMealByMealPlan(ctx) {
            renderHouseholdPortionToggleUI();
            renderFriendlyNutritionControlUI();
            const grid = document.getElementById('mealByMealCardsGrid');
            if (!grid) return;

            const timingMode = document.getElementById('mealTimingMode')?.value || 'afternoon';
            const mealsCount = ctx.meals || 4;

            let mealConfigs = [];
            if (mealsCount === 3) {
                if (timingMode === 'morning') {
                    mealConfigs = [
                        { title: '🌅 Bữa 1 • Sáng (Trước/Sau tập)', tag: 'Ưu tiên Carb + Đạm', pShare: 0.36, cShare: 0.45, vShare: 0.25, fShare: 0.25 },
                        { title: '☀️ Bữa 2 • Trưa (12:00)', tag: 'Phục hồi cơ', pShare: 0.34, cShare: 0.35, vShare: 0.40, fShare: 0.35 },
                        { title: '🌙 Bữa 3 • Tối (19:00)', tag: 'Ít tinh bột, giàu xơ', pShare: 0.30, cShare: 0.20, vShare: 0.35, fShare: 0.40 }
                    ];
                } else {
                    mealConfigs = [
                        { title: '🌅 Bữa 1 • Sáng (7:30)', tag: 'Khởi động ngày mới', pShare: 0.30, cShare: 0.30, vShare: 0.25, fShare: 0.35 },
                        { title: '☀️ Bữa 2 • Trưa (12:30)', tag: 'Nạp năng lượng tập', pShare: 0.35, cShare: 0.40, vShare: 0.40, fShare: 0.30 },
                        { title: '🌙 Bữa 3 • Tối / Sau tập (19:00)', tag: 'Phục hồi cơ bắp', pShare: 0.35, cShare: 0.30, vShare: 0.35, fShare: 0.35 }
                    ];
                }
            } else if (mealsCount === 5) {
                mealConfigs = [
                    { title: '🌅 Bữa 1 • Sáng (7:00)', tag: 'Đạm + Carb chậm', pShare: 0.20, cShare: 0.22, vShare: 0.15, fShare: 0.25 },
                    { title: '🍎 Bữa 2 • Phụ sáng (10:00)', tag: 'Bữa nhẹ chống dị hóa', pShare: 0.15, cShare: 0.13, vShare: 0.15, fShare: 0.15 },
                    { title: '☀️ Bữa 3 • Trưa (12:30)', tag: 'Bữa chính chuẩn bị tập', pShare: 0.25, cShare: 0.28, vShare: 0.35, fShare: 0.25 },
                    { title: '⚡ Bữa 4 • Quanh buổi tập (16:30)', tag: 'Pre/Post-Workout', pShare: 0.20, cShare: 0.22, vShare: 0.05, fShare: 0.10 },
                    { title: '🌙 Bữa 5 • Tối (19:30)', tag: 'Phục hồi ban đêm', pShare: 0.20, cShare: 0.15, vShare: 0.30, fShare: 0.25 }
                ];
            } else {
                // Mặc định 4 bữa
                if (timingMode === 'morning') {
                    mealConfigs = [
                        { title: '⚡ Bữa 1 • Sáng & Quanh giờ tập (7:00)', tag: 'Pre/Post-Workout', pShare: 0.28, cShare: 0.35, vShare: 0.15, fShare: 0.15 },
                        { title: '☀️ Bữa 2 • Trưa (12:00)', tag: 'Bữa chính phục hồi', pShare: 0.28, cShare: 0.30, vShare: 0.35, fShare: 0.30 },
                        { title: '🕒 Bữa 3 • Xế chiều (16:00)', tag: 'Duy trì tổng hợp cơ', pShare: 0.20, cShare: 0.20, vShare: 0.15, fShare: 0.25 },
                        { title: '🌙 Bữa 4 • Tối (19:30)', tag: 'Giàu đạm & rau xanh', pShare: 0.24, cShare: 0.15, vShare: 0.35, fShare: 0.30 }
                    ];
                } else if (timingMode === 'evening') {
                    mealConfigs = [
                        { title: '🌅 Bữa 1 • Sáng (7:30)', tag: 'Năng lượng ổn định', pShare: 0.24, cShare: 0.22, vShare: 0.20, fShare: 0.30 },
                        { title: '☀️ Bữa 2 • Trưa (12:00)', tag: 'Bữa chính giữa ngày', pShare: 0.26, cShare: 0.28, vShare: 0.35, fShare: 0.30 },
                        { title: '⚡ Bữa 3 • Trước tập (17:30)', tag: 'Nạp Glycogen tập tối', pShare: 0.22, cShare: 0.30, vShare: 0.15, fShare: 0.15 },
                        { title: '🌙 Bữa 4 • Sau tập / Tối (20:30)', tag: 'Phục hồi cơ nhanh', pShare: 0.28, cShare: 0.20, vShare: 0.30, fShare: 0.25 }
                    ];
                } else if (timingMode === 'even') {
                    mealConfigs = [
                        { title: '🌅 Bữa 1 • Sáng (7:30)', tag: 'Cân bằng 25%', pShare: 0.25, cShare: 0.25, vShare: 0.25, fShare: 0.25 },
                        { title: '☀️ Bữa 2 • Trưa (12:00)', tag: 'Cân bằng 25%', pShare: 0.25, cShare: 0.25, vShare: 0.25, fShare: 0.25 },
                        { title: '🕒 Bữa 3 • Chiều (16:00)', tag: 'Cân bằng 25%', pShare: 0.25, cShare: 0.25, vShare: 0.25, fShare: 0.25 },
                        { title: '🌙 Bữa 4 • Tối (19:30)', tag: 'Cân bằng 25%', pShare: 0.25, cShare: 0.25, vShare: 0.25, fShare: 0.25 }
                    ];
                } else {
                    // Tập chiều (16h-19h)
                    mealConfigs = [
                        { title: '🌅 Bữa 1 • Sáng (7:00)', tag: 'Đạm + Tinh bột phụ', pShare: 0.24, cShare: 0.22, vShare: 0.20, fShare: 0.30 },
                        { title: '☀️ Bữa 2 • Trưa (12:00)', tag: 'Bữa chính giàu năng lượng', pShare: 0.28, cShare: 0.30, vShare: 0.35, fShare: 0.30 },
                        { title: '⚡ Bữa 3 • Trước/Sau tập (16:00)', tag: 'Tối ưu hiệu suất tập', pShare: 0.23, cShare: 0.30, vShare: 0.10, fShare: 0.10 },
                        { title: '🌙 Bữa 4 • Tối (19:30)', tag: 'Phục hồi cơ & Giảm tích mỡ', pShare: 0.25, cShare: 0.18, vShare: 0.35, fShare: 0.30 }
                    ];
                }
            }

            const totalMeatRaw = ctx.meat1Grams + ctx.meat2Grams;
            const totalCarbG = ctx.carb1Grams + ctx.carb2Grams;
            const totalVegG = ctx.veg1G + ctx.veg2G;

            // XỬ LÝ "CỨU NGUY ĂN NGOÀI" & DÀNH BỤNG CHO TIỆC TỐI / TIẾP KHÁCH TRƯA
            const socialDed = (typeof getSocialMealDeduction === 'function') ? getSocialMealDeduction() : { hasSocialMeal: false };
            const socialTargetSlot = document.getElementById('socialMealTargetSlot')?.value || 'dinner';

            if (socialDed.hasSocialMeal && socialTargetSlot === 'dinner') {
                // Tối nay đi nhậu: Bữa Sáng & Trưa giảm Carb/Fat xuống tối thiểu, giữ 100% Protein (Ức gà, Trứng, Whey)
                const mLen = mealConfigs.length;
                mealConfigs.forEach((mc, mIdx) => {
                    if (mIdx < mLen - 1) {
                        mc.cShare = Math.max(0.05, mc.cShare * 0.25);
                        mc.fShare = Math.max(0.05, mc.fShare * 0.25);
                        mc.tag = 'Dành bụng tối: Đạm tinh khiết + Rau xanh (Cắt Carb & Fat)';
                    } else {
                        mc.title = `🍻 Bữa ${mIdx + 1} • Đi Nhậu / Tiệc Tùng Tối (Đã Bù Trừ)`;
                        mc.tag = `Nạp ${socialDed.cal} kcal (${socialDed.names.join(' + ')})`;
                    }
                });
            } else if (socialDed.hasSocialMeal && socialTargetSlot === 'lunch') {
                const mLen = mealConfigs.length;
                mealConfigs.forEach((mc, mIdx) => {
                    if (mIdx !== 1) {
                        mc.cShare = Math.max(0.05, mc.cShare * 0.25);
                        mc.fShare = Math.max(0.05, mc.fShare * 0.25);
                        mc.tag = 'Dành bụng trưa: Đạm tinh khiết + Rau xanh';
                    } else {
                        mc.title = `☀️ Bữa 2 • Liên Hoan / Ăn Ngoài Trưa`;
                        mc.tag = `Nạp ${socialDed.cal} kcal (${socialDed.names.join(' + ')})`;
                    }
                });
            }

            const cardsHtml = [];
            const zaloLines = [];
            const structuredMeals = [];
            const checkedMeals = (typeof getTodayCheckedMeals === 'function') ? getTodayCheckedMeals() : [];
            const mealSwaps = (typeof getMealQuickSwaps === 'function') ? getMealQuickSwaps() : {};
            const hasWheySuppTag = Array.isArray(selectedSupplements) && (selectedSupplements.includes('whey_1') || selectedSupplements.includes('whey_2'));

            const SWAP_PROTEIN_KEYS = ['chicken_breast', 'chicken_thigh', 'beef_lean', 'pork_lean', 'tilapia', 'salmon', 'shrimp', 'duck_breast', 'squid', 'tuna_can', 'tofu'];
            const SWAP_CARB_KEYS = ['white_rice', 'brown_rice', 'sweet_potato', 'noodles', 'pho_banh', 'oats', 'banana', 'whole_bread', 'corn', 'potato'];

            mealConfigs.forEach((mc, idx) => {
                const mPro = Math.round(ctx.proGrams * mc.pShare);
                const mCarb = Math.round(ctx.carbGrams * mc.cShare);
                const mFat = Math.round(ctx.fatGrams * mc.fShare);
                const mCal = (mPro * 4) + (mCarb * 4) + (mFat * 9);
                const curSwap = mealSwaps[idx] || {};
                let mealDefaultProteinKey = null;
                let mealDefaultCarbKey = null;
                let mealActualProteinKey = null;

                const items = [];
                const householdFormulaParts = [];

                // Phân bổ trứng vào bữa sáng và Whey vào bữa tập
                const hasBreakfastEggs = idx === 0 && (ctx.wholeEggs > 0 || ctx.eggWhites > 0);
                if (hasBreakfastEggs) {
                    const eggParts = [];
                    if (ctx.wholeEggs > 0) eggParts.push(`${ctx.wholeEggs} trứng nguyên quả`);
                    if (ctx.eggWhites > 0) eggParts.push(`${ctx.eggWhites} lòng trắng`);
                    items.push(`🥚 <strong>${eggParts.join(' + ')}</strong>`);
                }

                const isWorkoutMeal = mc.title.includes('tập') || (idx === mealConfigs.length - 2 && mealsCount >= 4);
                const slotSupplements = getSupplementsForMealSlot(idx, mealConfigs.length, isWorkoutMeal, timingMode, ctx.wheyScoops);
                if (isWorkoutMeal && ctx.wheyScoops > 0 && !hasWheySuppTag) {
                    items.push(`🥤 <strong>${ctx.wheyScoops} muỗng Whey Protein</strong>`);
                }

                // Phân bổ thịt/cá vào các bữa (hỗ trợ C4 Đổi món 1 chạm giữ nguyên Đạm)
                if (totalMeatRaw > 0) {
                    const baseMeatRaw = Math.round((totalMeatRaw * mc.pShare) / 5) * 5;
                    if (baseMeatRaw > 0) {
                        const useMeat1 = (idx % 2 === 0 && ctx.meat1Grams > 0) || !(ctx.meat2Grams > 0);
                        const origMeatKey = useMeat1 ? ctx.meat1Key : ctx.meat2Key;
                        const origMeatObj = useMeat1 ? ctx.meat1Obj : ctx.meat2Obj;
                        mealDefaultProteinKey = origMeatKey;

                        const swappedKey = (curSwap.proteinKey && FOOD_DB[curSwap.proteinKey] && FOOD_DB[curSwap.proteinKey].pro > 0) ? curSwap.proteinKey : origMeatKey;
                        const isSwappedP = swappedKey !== origMeatKey;
                        const primaryMeatKey = swappedKey;
                        mealActualProteinKey = primaryMeatKey;
                        const primaryMeatObj = FOOD_DB[swappedKey] || origMeatObj;
                        const targetProFromMeat = (baseMeatRaw * (origMeatObj.pro || 21)) / 100;
                        const mealMeatRaw = isSwappedP
                            ? Math.max(20, Math.round(((targetProFromMeat / (primaryMeatObj.pro || 20)) * 100) / 5) * 5)
                            : baseMeatRaw;
                        const cookedG = Math.round(mealMeatRaw * (primaryMeatObj.cookedRatio || 0.74));
                        const swapBadgeP = isSwappedP ? ` <span class="text-[10px] font-extrabold text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded">🔁 Đã đổi</span>` : '';

                        const hhShort = formatHouseholdPortion(primaryMeatKey, cookedG);
                        householdFormulaParts.push(hhShort);

                        if (isHouseholdPortionMode) {
                            items.push(formatHouseholdPortion(primaryMeatKey, cookedG, { detailedHtml: true }) + swapBadgeP);
                        } else {
                            items.push(`🥩 <strong>${mealMeatRaw}g sống</strong> (~${cookedG}g chín) ${primaryMeatObj.name}${swapBadgeP}`);
                        }
                    }
                }

                if (idx === mealConfigs.length - 1 && ctx.subFixedKey && ctx.subFixedWeight > 0) {
                    const subFoodName = FOOD_DB[ctx.subFixedKey]?.name || ctx.subFixedKey;
                    if (isHouseholdPortionMode) {
                        items.push(formatHouseholdPortion(ctx.subFixedKey, ctx.subFixedWeight, { detailedHtml: true }));
                    } else {
                        items.push(`🧀 <strong>${ctx.subFixedWeight}g ${subFoodName}</strong>`);
                    }
                }

                // Phân bổ Tinh bột (hỗ trợ C4 Đổi món 1 chạm giữ nguyên Carb)
                if (totalCarbG > 0) {
                    const useCarb2 = (idx === 0 || isWorkoutMeal) && ctx.carb2Grams > 0;
                    const origCarbKey = useCarb2 ? ctx.carb2Key : (ctx.carb1Grams > 0 ? ctx.carb1Key : ctx.carb2Key);
                    const origCarbObj = useCarb2 ? ctx.carb2Obj : (ctx.carb1Grams > 0 ? ctx.carb1Obj : ctx.carb2Obj);
                    mealDefaultCarbKey = origCarbKey;

                    const swappedCarbKey = (curSwap.carbKey && FOOD_DB[curSwap.carbKey] && FOOD_DB[curSwap.carbKey].carb > 0) ? curSwap.carbKey : origCarbKey;
                    const isSwappedC = swappedCarbKey !== origCarbKey;
                    const chosenCarbKey = swappedCarbKey;
                    const chosenCarbObj = FOOD_DB[swappedCarbKey] || origCarbObj;
                    const mealCarbFoodG = Math.round(((mCarb * 0.9) / (chosenCarbObj.carb || 25)) * 100 / 5) * 5;
                    const swapBadgeC = isSwappedC ? ` <span class="text-[10px] font-extrabold text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded">🔁 Đã đổi</span>` : '';
                    if (mealCarbFoodG > 0) {
                        const hhShort = formatHouseholdPortion(chosenCarbKey, mealCarbFoodG);
                        householdFormulaParts.push(hhShort);

                        if (isHouseholdPortionMode) {
                            items.push(formatHouseholdPortion(chosenCarbKey, mealCarbFoodG, { detailedHtml: true }) + swapBadgeC);
                        } else {
                            items.push(`🍚 <strong>${mealCarbFoodG}g ${chosenCarbObj.name}</strong>${swapBadgeC}`);
                        }
                    }
                }

                // Phân bổ Rau củ
                if (totalVegG > 0) {
                    const mealVegG = Math.round((totalVegG * mc.vShare) / 10) * 10;
                    if (mealVegG > 0) {
                        const useVeg1 = (idx % 2 === 0 && ctx.veg1G > 0) || !(ctx.veg2G > 0);
                        const chosenVegKey = useVeg1 ? ctx.veg1Key : ctx.veg2Key;
                        const chosenVegName = useVeg1 ? ctx.veg1Obj.name : ctx.veg2Obj.name;

                        const hhShort = formatHouseholdPortion(chosenVegKey, mealVegG);
                        householdFormulaParts.push(hhShort);

                        if (isHouseholdPortionMode) {
                            items.push(formatHouseholdPortion(chosenVegKey, mealVegG, { detailedHtml: true }));
                        } else {
                            items.push(`🥦 <strong>${mealVegG}g ${chosenVegName}</strong>`);
                        }
                    }
                }

                if (ctx.addedFat > 0 && mc.fShare >= 0.25) {
                    const mealFatG = Math.max(3, Math.round(ctx.addedFat * mc.fShare));
                    if (isHouseholdPortionMode) {
                        items.push(formatHouseholdPortion('good_fat', mealFatG, { detailedHtml: true }));
                    } else {
                        items.push(`🥑 <strong>+${mealFatG}g Fat tốt</strong> (Dầu oliu / Hạt)`);
                    }
                }

                const householdSummaryLine = householdFormulaParts.join(' + ');
                const dishSuggestion = getVietnameseDishSuggestion(mealActualProteinKey, hasBreakfastEggs, idx);

                structuredMeals.push({
                    title: mc.title,
                    tag: mc.tag,
                    cal: mCal,
                    pro: mPro,
                    carb: mCarb,
                    fat: mFat,
                    householdSummary: householdSummaryLine,
                    dishSuggestion: dishSuggestion,
                    supplements: slotSupplements.map(s => ({ key: s.key, displayLabel: s.displayLabel, timingLabel: s.timingLabel, badgeClass: s.badgeClass })),
                    items: [...items]
                });

                const zaloHeaderLine = `${mc.title} (~${mCal} kcal | ${mPro}P-${mCarb}C-${mFat}F):`;
                const zaloDishLine = (isFriendlyMealMode && dishSuggestion) ? `\n   🍽️ Gợi ý món: ${dishSuggestion.dish}` : '';
                const zaloHhLine = (isHouseholdPortionMode && householdSummaryLine) ? `\n   ✋ Ước lượng nhanh: ${householdSummaryLine}` : '';
                const zaloSuppLine = slotSupplements.length > 0
                    ? `\n   💊 Bổ sung tùy chọn: ${slotSupplements.map(s => `${s.displayLabel} (${s.timingLabel})`).join(' + ')}`
                    : '';
                zaloLines.push(zaloHeaderLine + zaloDishLine + zaloHhLine + `\n   • ` + items.map(x => x.replace(/<[^>]+>/g, '')).join('\n   • ') + zaloSuppLine);

                const isMealDone = checkedMeals.includes(idx);
                const isDinnerPartyCard = (socialDed.hasSocialMeal && socialTargetSlot === 'dinner' && idx === mealConfigs.length - 1);
                
                if (isDinnerPartyCard) {
                    items.unshift(`🍻 <strong>${socialDed.names.join(' + ')}</strong> (~${socialDed.cal} kcal | P:${socialDed.pro}g • C:${socialDed.carb}g • F:${socialDed.fat}g)`);
                    items.push(`💡 <em>Nhờ các bữa Sáng &amp; Trưa đã cắt giảm Carb/Fat và nạp Đạm tinh khiết, bạn có thể tự tin tham gia tiệc tối mà không lo vượt Calo ngày!</em>`);
                }

                const hasActiveSwap = !!(curSwap.proteinKey || curSwap.carbKey);
                const isSwapOpen = window._openMealSwapIdx === idx;
                const activePKey = curSwap.proteinKey || mealDefaultProteinKey || 'chicken_breast';
                const activeCKey = curSwap.carbKey || mealDefaultCarbKey || 'white_rice';

                const dishSuggestionBoxHtml = (isFriendlyMealMode && dishSuggestion && !isDinnerPartyCard) ? `
                    <div class="bg-orange-50/70 border border-orange-200 rounded-xl px-2.5 py-2 space-y-1 text-[11px]">
                        <div class="font-extrabold text-orange-800">🍽️ Gợi ý món ngon: <span class="text-slate-900">${dishSuggestion.dish}</span></div>
                        <div class="text-slate-600 leading-snug">💡 ${dishSuggestion.tip}</div>
                        ${dishSuggestion.officeTip ? `<div class="text-[10px] font-semibold text-slate-700 bg-white border border-orange-200/80 rounded-lg px-2 py-1 mt-1">${dishSuggestion.officeTip}</div>` : ''}
                    </div>
                ` : '';

                const supplementBadgesHtml = slotSupplements.length > 0 ? `
                    <div class="bg-white border border-slate-200 rounded-xl px-2.5 py-2 space-y-1.5 text-[11px]">
                        <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">💊 Bổ sung tùy chọn cho bữa này</div>
                        <div class="flex flex-wrap gap-1.5">
                            ${slotSupplements.map(s => `
                                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${s.badgeClass}" title="${s.tip}">
                                    <span>${s.displayLabel}</span>
                                    <span class="text-[10px] font-semibold opacity-80">• ${s.timingLabel}</span>
                                </span>
                            `).join('')}
                        </div>
                        <div class="text-[10px] text-slate-500 leading-snug">
                            ${slotSupplements.map(s => `<div>• ${s.tip}</div>`).join('')}
                        </div>
                    </div>
                ` : '';

                const quickSwapPanelHtml = isSwapOpen ? `
                    <div class="bg-orange-50/70 border border-orange-200 rounded-xl p-2.5 space-y-2 text-[11px] no-print">
                        <div class="flex items-center justify-between">
                            <span class="font-extrabold text-orange-800">🔁 Đổi món tương đương Macro (tự tính lại gram)</span>
                            ${hasActiveSwap ? `<button type="button" onclick="resetMealQuickSwap(${idx})" class="text-[10px] font-extrabold text-slate-600 hover:text-slate-900 underline">↩️ Về món gốc</button>` : ''}
                        </div>
                        ${mealDefaultProteinKey ? `
                        <div class="space-y-1">
                            <label class="block text-[10px] font-bold text-slate-600">🥩 Đổi nguồn Đạm (giữ nguyên Protein):</label>
                            <select onchange="setMealQuickSwap(${idx}, 'proteinKey', this.value)" class="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-800 outline-none">
                                ${SWAP_PROTEIN_KEYS.filter(k => FOOD_DB[k]).map(k => `<option value="${k}" ${activePKey === k ? 'selected' : ''}>${FOOD_DB[k].name} (${FOOD_DB[k].pro}g P / 100g)</option>`).join('')}
                            </select>
                        </div>
                        ` : ''}
                        ${mealDefaultCarbKey ? `
                        <div class="space-y-1">
                            <label class="block text-[10px] font-bold text-slate-600">🍚 Đổi nguồn Tinh bột (giữ nguyên Carb):</label>
                            <select onchange="setMealQuickSwap(${idx}, 'carbKey', this.value)" class="w-full bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-800 outline-none">
                                ${SWAP_CARB_KEYS.filter(k => FOOD_DB[k]).map(k => `<option value="${k}" ${activeCKey === k ? 'selected' : ''}>${FOOD_DB[k].name} (${FOOD_DB[k].carb}g C / 100g)</option>`).join('')}
                            </select>
                        </div>
                        ` : ''}
                    </div>
                ` : '';

                cardsHtml.push(`
                    <div class="rounded-2xl p-3.5 space-y-2.5 transition ${isMealDone ? 'bg-orange-50/70 border-2 border-orange-300 shadow-sm' : (isHouseholdPortionMode ? 'bg-slate-50 border border-zinc-300 ring-1 ring-zinc-400' : 'bg-slate-50 border border-slate-200 hover:border-slate-300')}">
                        <div class="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                            <div>
                                <div class="font-extrabold text-slate-800 text-xs">${mc.title}</div>
                                <span class="text-[10px] text-slate-600 font-semibold">${mc.tag}</span>
                            </div>
                            <div class="text-right">
                                <span class="bg-white border border-slate-200 text-slate-900 font-extrabold text-[11px] px-2 py-0.5 rounded-lg">~${mCal} kcal</span>
                                <div class="text-[10px] text-slate-500 font-semibold mt-0.5">${isFriendlyMealMode ? `🥩 ~${mPro}g Đạm` : `${mPro}g P • ${mCarb}g C • ${mFat}g F`}</div>
                            </div>
                        </div>
                        ${dishSuggestionBoxHtml}
                        ${isHouseholdPortionMode && householdSummaryLine ? `
                        <div class="bg-zinc-100 border border-zinc-300 rounded-xl px-2.5 py-2 text-[11px] font-extrabold text-black leading-snug shadow-sm">
                            <span class="text-[10px] uppercase tracking-wider bg-zinc-900 text-white px-1.5 py-0.5 rounded mr-1">✋ Khẩu phần mắt thường</span>
                            ${householdSummaryLine}
                        </div>
                        ` : ''}
                        ${typeof buildFamilyMealCardInstructionHtml === 'function' ? buildFamilyMealCardInstructionHtml(idx, mPro, mCarb, mFat, totalMeatRaw, mc) : ''}
                        <ul class="space-y-1 text-slate-700 text-xs leading-relaxed">
                            ${items.map(it => `<li>${it}</li>`).join('')}
                        </ul>

                        ${supplementBadgesHtml}
                        ${quickSwapPanelHtml}

                        <!-- NÚT TÍCH HOÀN THÀNH BỮA ĂN & ĐỔI MÓN 1 CHẠM (C4 v12.9.0) -->
                        <div class="pt-2 border-t border-slate-200/70 flex items-center gap-1.5 no-print">
                            <button type="button" onclick="toggleMealChecked(${idx})" class="flex-1 py-1.5 px-3 rounded-xl font-black text-xs transition flex items-center justify-center gap-1.5 shadow-2xs ${isMealDone ? 'bg-orange-600 hover:bg-orange-700 text-white' : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300'}">
                                <span>${isMealDone ? '✅ ĐÃ ĂN BỮA NÀY' : '⚪ TÍCH ĂN XONG'}</span>
                            </button>
                            ${(mealDefaultProteinKey || mealDefaultCarbKey) ? `
                            <button type="button" onclick="toggleMealSwapPanel(${idx})" class="px-2.5 py-1.5 rounded-xl font-extrabold text-xs transition border ${hasActiveSwap || isSwapOpen ? 'bg-orange-50 text-orange-700 border-orange-300' : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'}" title="Đổi món ăn tương đương Đạm/Tinh bột chỉ bằng 1 chạm">
                                🔁 Đổi món
                            </button>
                            ` : ''}
                        </div>
                    </div>
                `);
            });

            grid.innerHTML = cardsHtml.join('');
            latestGeneratedMealsText = zaloLines.join('\n\n');
            window.latestStructuredMeals = structuredMeals;
            if (typeof renderMealCheckoffProgressUI === 'function') renderMealCheckoffProgressUI();
            if (typeof renderMemberTodayActionCard === 'function') renderMemberTodayActionCard();
        }

        // =========================================================================
        // C4 (v12.9.0): ĐỔI MÓN ĂN NHANH 1 CHẠM THEO MACRO TƯƠNG ĐƯƠNG
        // =========================================================================
        window._openMealSwapIdx = null;

        function getMealQuickSwapStorageKey() {
            const name = document.getElementById('clientName')?.value.trim() || 'default';
            return `macro_meal_swaps_v129_${name}`;
        }

        function getMealQuickSwaps() {
            try {
                return JSON.parse(localStorage.getItem(getMealQuickSwapStorageKey()) || '{}') || {};
            } catch (e) {
                return {};
            }
        }

        function saveMealQuickSwaps(obj) {
            try { localStorage.setItem(getMealQuickSwapStorageKey(), JSON.stringify(obj || {})); } catch (e) {}
        }

        function toggleMealSwapPanel(mealIdx) {
            window._openMealSwapIdx = (window._openMealSwapIdx === mealIdx) ? null : mealIdx;
            if (typeof calculateAll === 'function') calculateAll();
        }

        function setMealQuickSwap(mealIdx, field, foodKey) {
            if (!['proteinKey', 'carbKey'].includes(field) || !FOOD_DB[foodKey]) return;
            const swaps = getMealQuickSwaps();
            if (!swaps[mealIdx]) swaps[mealIdx] = {};
            swaps[mealIdx][field] = foodKey;
            saveMealQuickSwaps(swaps);
            if (typeof calculateAll === 'function') calculateAll();
            showToastNotification(`🔁 Đã đổi sang ${FOOD_DB[foodKey].name} (tự cân chỉnh gram chuẩn Macro)!`, '🍽️');
        }

        function resetMealQuickSwap(mealIdx) {
            const swaps = getMealQuickSwaps();
            delete swaps[mealIdx];
            saveMealQuickSwaps(swaps);
            window._openMealSwapIdx = null;
            if (typeof calculateAll === 'function') calculateAll();
            showToastNotification('↩️ Đã khôi phục món ăn gốc của bữa này!', '✅');
        }

        function copyMealPlanToZalo() {
            const name = document.getElementById('clientName')?.value.trim() || 'Học viên';
            const cal = document.getElementById('targetCalResult')?.innerText || '0';
            const header = `🍽️ THỰC ĐƠN CHI TIẾT TỪNG BỮA - ${name.toUpperCase()} (${cal} kcal/ngày)\n━━━━━━━━━━━━━━━━━━━━\n`;
            copyTextSafe(header + latestGeneratedMealsText, 'Đã sao chép Thực đơn chi tiết từng bữa để gửi Zalo!');
        }

        // =========================================================================
        // 8. QUẢN LÝ HỒ SƠ, SAO LƯU & ĐỒNG BỘ TỰ ĐỘNG
        // =========================================================================
        function migrateLegacyProfiles() {
            const v11Raw = localStorage.getItem('macro_profiles_v11');
            let v11Profiles = (typeof safeJsonParse === 'function') ? safeJsonParse(v11Raw, {}) : {};
            if (!v11Profiles || typeof v11Profiles !== 'object' || Array.isArray(v11Profiles)) {
                v11Profiles = {};
            }

            ['macro_profiles_v2', 'macro_profiles_v3', 'macro_profiles_v4', 'macro_profiles_v5', 'macro_profiles_v6', 'macro_profiles_v8', 'macro_profiles_v9', 'macro_profiles_v10'].forEach(oldKey => {
                const oldRaw = localStorage.getItem(oldKey);
                if (oldRaw) {
                    try {
                        const oldData = JSON.parse(oldRaw);
                        if (oldData && typeof oldData === 'object') {
                            Object.keys(oldData).forEach(profileName => {
                                if (!v11Profiles[profileName]) v11Profiles[profileName] = oldData[profileName];
                            });
                        }
                    } catch (e) {}
                }
            });
            saveProfilesSafe(v11Profiles);
        }

        function getProfiles() {
            if (_inMemoryProfilesCache && typeof _inMemoryProfilesCache === 'object') {
                return _inMemoryProfilesCache;
            }
            const raw = localStorage.getItem('macro_profiles_v11');
            const parsed = (typeof safeJsonParse === 'function') ? safeJsonParse(raw, {}) : {};
            const normalized = {};
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                Object.keys(parsed).forEach(k => {
                    normalized[k] = normalizeProfileSchema(parsed[k], k);
                });
            }
            _inMemoryProfilesCache = normalized;
            return _inMemoryProfilesCache;
        }

        function updateProfileDropdown() {
            const profiles = (typeof getVisibleProfilesForCurrentUser === 'function') ? getVisibleProfilesForCurrentUser() : getProfiles();
            const select = document.getElementById('profileList');
            if (!select) return;
            const prevVal = select.value;
            const isSuperAdmin = (typeof isCurrentUserSuperAdmin === 'function') ? isCurrentUserSuperAdmin() : false;
            select.innerHTML = '<option value="">-- Chọn hồ sơ đã lưu --</option>';
            Object.keys(profiles).forEach(name => {
                const p = profiles[name] || {};
                const opt = document.createElement('option');
                opt.value = name;
                const ownerTag = (isSuperAdmin && p.ownerPt && p.ownerPt !== 'cuong8000') ? ` [PT: ${p.ownerPt}]` : '';
                opt.innerText = `${name}${ownerTag}`;
                select.appendChild(opt);
            });
            if (prevVal && profiles[prevVal]) {
                select.value = prevVal;
            }
        }

        // =========================================================================
        // QUẢN LÝ GÓI COACHING PT 1-1 & CẢNH BÁO GIA HẠN TỰ ĐỘNG (ptPackage)
        // =========================================================================
        let currentPtPackage = {
            totalSessions: 24,
            usedSessions: 0,
            startDate: '',
            expiryDate: '',
            paymentStatus: 'paid', // 'paid' | 'installment' | 'unpaid'
            pricePerSession: 0,
            attendanceLog: []
        };

        function getDefaultPtPackage() {
            return {
                totalSessions: 24,
                usedSessions: 0,
                startDate: '',
                expiryDate: '',
                paymentStatus: 'paid',
                pricePerSession: 0,
                attendanceLog: []
            };
        }

        function normalizePtPackage(pkg) {
            const def = getDefaultPtPackage();
            if (!pkg || typeof pkg !== 'object') return def;
            const parsedUsed = parseInt(pkg.usedSessions, 10);
            return {
                totalSessions: Math.max(1, parseInt(pkg.totalSessions, 10) || def.totalSessions),
                usedSessions: Number.isFinite(parsedUsed) && parsedUsed >= 0 ? parsedUsed : def.usedSessions,
                startDate: pkg.startDate || '',
                expiryDate: pkg.expiryDate || '',
                paymentStatus: ['paid', 'installment', 'unpaid'].includes(pkg.paymentStatus) ? pkg.paymentStatus : def.paymentStatus,
                pricePerSession: Math.max(0, parseInt(pkg.pricePerSession, 10) || 0),
                attendanceLog: Array.isArray(pkg.attendanceLog) ? [...pkg.attendanceLog] : []
            };
        }

        function renderPtPackageHeaderUI() {
            currentPtPackage = normalizePtPackage(currentPtPackage);
            const total = currentPtPackage.totalSessions;
            const used = currentPtPackage.usedSessions;
            const remaining = total - used;
            const isLowSessions = remaining <= 3;

            const badgeBtn = document.getElementById('ptPackageStatusBadge');
            const badgeText = document.getElementById('ptPackageBadgeText');
            const paymentPill = document.getElementById('ptPackagePaymentPill');
            const renewalBtn = document.getElementById('btnCopyPtRenewalZalo');
            const remDetailEl = document.getElementById('ptPackageRemainingDetailText');

            if (badgeText) {
                badgeText.innerText = isLowSessions
                    ? `⚠️ Gói PT: ${used}/${total} buổi (Còn ${Math.max(0, remaining)})`
                    : `🎟️ Gói Coaching: ${used}/${total} buổi`;
            }

            if (paymentPill) {
                if (currentPtPackage.paymentStatus === 'paid') {
                    paymentPill.innerText = 'Đã TT';
                    paymentPill.className = 'text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-white font-bold';
                } else if (currentPtPackage.paymentStatus === 'installment') {
                    paymentPill.innerText = 'Trả góp';
                    paymentPill.className = 'text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-white font-bold';
                } else {
                    paymentPill.innerText = 'Chưa TT';
                    paymentPill.className = 'text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-white font-bold';
                }
            }

            if (badgeBtn) {
                if (isLowSessions) {
                    badgeBtn.className = 'px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold flex items-center gap-1.5 transition whitespace-nowrap bg-zinc-100 text-black border-zinc-900 hover:bg-zinc-200 danger-pulse';
                } else {
                    badgeBtn.className = 'px-2.5 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition whitespace-nowrap bg-zinc-50 text-black border-zinc-200 hover:bg-zinc-100';
                }
            }

            if (renewalBtn) {
                if (isLowSessions) {
                    renewalBtn.classList.remove('hidden');
                } else {
                    renewalBtn.classList.add('hidden');
                }
            }

            if (remDetailEl) {
                remDetailEl.innerText = remaining <= 0
                    ? `(⚠️ Đã hết gói ${total} buổi — Cần gia hạn!)`
                    : (isLowSessions ? `(⚠️ Sắp hết gói: chỉ còn ${remaining} buổi!)` : `(Còn lại ${remaining} buổi • Hạn: ${currentPtPackage.expiryDate})`);
                remDetailEl.className = isLowSessions ? 'text-[11px] font-extrabold text-zinc-900' : 'text-[11px] font-bold text-black';
            }

            // Đồng bộ các ô input trong bảng chỉnh sửa nhanh
            const usedInput = document.getElementById('ptPkgUsedSessions');
            const totalInput = document.getElementById('ptPkgTotalSessions');
            const startInput = document.getElementById('ptPkgStartDate');
            const expInput = document.getElementById('ptPkgExpiryDate');
            const paySelect = document.getElementById('ptPkgPaymentStatus');
            const attCount = document.getElementById('ptPkgAttendanceCount');
            const attText = document.getElementById('ptPkgAttendanceLogText');

            if (usedInput) usedInput.value = used;
            if (totalInput) totalInput.value = total;
            if (startInput) startInput.value = currentPtPackage.startDate;
            if (expInput) expInput.value = currentPtPackage.expiryDate;
            if (paySelect) paySelect.value = currentPtPackage.paymentStatus;
            if (attCount) attCount.innerText = currentPtPackage.attendanceLog.length;
            if (attText) {
                attText.innerText = currentPtPackage.attendanceLog.length > 0
                    ? currentPtPackage.attendanceLog.slice(-8).join(', ')
                    : 'Chưa có ngày điểm danh';
            }
        }

        function togglePtPackageEditorPanel() {
            const panel = document.getElementById('ptPackageEditorPanel');
            if (!panel) return;
            panel.classList.toggle('hidden');
            renderPtPackageHeaderUI();
        }

        function adjustPtPackageSessions(field, delta) {
            currentPtPackage = normalizePtPackage(currentPtPackage);
            if (field === 'usedSessions') {
                currentPtPackage.usedSessions = Math.max(0, currentPtPackage.usedSessions + delta);
            } else if (field === 'totalSessions') {
                currentPtPackage.totalSessions = Math.max(1, currentPtPackage.totalSessions + delta);
            }
            renderPtPackageHeaderUI();
            saveWorkingDraftToLocal();
        }

        function onPtPackageFieldInput() {
            currentPtPackage = normalizePtPackage({
                totalSessions: parseInt(document.getElementById('ptPkgTotalSessions')?.value) || 24,
                usedSessions: parseInt(document.getElementById('ptPkgUsedSessions')?.value) || 0,
                startDate: document.getElementById('ptPkgStartDate')?.value || '',
                expiryDate: document.getElementById('ptPkgExpiryDate')?.value || '',
                paymentStatus: document.getElementById('ptPkgPaymentStatus')?.value || 'paid',
                pricePerSession: currentPtPackage.pricePerSession || 0,
                attendanceLog: currentPtPackage.attendanceLog || []
            });
            renderPtPackageHeaderUI();
            saveWorkingDraftToLocal();
        }

        function getTodayLocalISODate() {
            const now = new Date();
            const yyyy = now.getFullYear();
            const mm = String(now.getMonth() + 1).padStart(2, '0');
            const dd = String(now.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}`;
        }

        function copyPtPackageRenewalZaloMessage() {
            currentPtPackage = normalizePtPackage(currentPtPackage);
            const studentName = document.getElementById('clientName')?.value.trim() || 'Học viên';
            const used = currentPtPackage.usedSessions;
            const total = currentPtPackage.totalSessions;
            const remaining = Math.max(0, total - used);

            // Tính toán kết quả cân nặng & số đo trong khóa vừa qua
            const currentW = parseFloat(document.getElementById('weight')?.value) || 65;
            const targetW = parseFloat(document.getElementById('targetWeight')?.value) || 60;
            let weightSummaryLine = `• Cân nặng hiện tại: ${currentW} kg (Mục tiêu: ${targetW} kg)`;
            if (Array.isArray(currentWeightLogs) && currentWeightLogs.length >= 2) {
                const sortedW = [...currentWeightLogs].sort((a, b) => a.date.localeCompare(b.date));
                const startW = parseFloat(sortedW[0].weight) || currentW;
                const latestW = parseFloat(sortedW[sortedW.length - 1].weight) || currentW;
                const diffW = +(latestW - startW).toFixed(1);
                const diffSign = diffW > 0 ? `+${diffW}` : `${diffW}`;
                weightSummaryLine = `• Biến chuyển cân nặng: ${startW} kg ➔ ${latestW} kg (${diffSign} kg so với đầu khóa)`;
            }

            let bodyMeasLine = '';
            if (typeof bodyMeasurementLogs !== 'undefined' && Array.isArray(bodyMeasurementLogs) && bodyMeasurementLogs.length >= 2) {
                const firstM = bodyMeasurementLogs[bodyMeasurementLogs.length - 1];
                const lastM = bodyMeasurementLogs[0];
                const waistDiff = +((lastM.waist || 0) - (firstM.waist || 0)).toFixed(1);
                bodyMeasLine = `\n• Số đo vòng eo: ${firstM.waist} cm ➔ ${lastM.waist} cm (${waistDiff > 0 ? '+' + waistDiff : waistDiff} cm)`;
            }

            const prCount = typeof exercisePrRecords !== 'undefined' ? Object.keys(exercisePrRecords || {}).length : 0;
            const prLine = prCount > 0 ? `\n• Sức mạnh & Cơ bắp: Thiết lập kỷ lục mức tạ (PR) ở ${prCount} bài tập chính` : '';

            const payMap = {
                paid: 'Đã hoàn tất học phí gói hiện tại',
                installment: 'Đang thanh toán theo đợt (Trả góp)',
                unpaid: 'Chưa hoàn tất thanh toán'
            };

            const msg = [
                `🔔 THÔNG BÁO TIẾN ĐỘ & NHẮC GIA HẠN GÓI COACHING 1-1`,
                `👤 Học viên: ${studentName}`,
                `🎟️ Tiến độ gói tập: Đã hoàn thành ${used}/${total} buổi (Còn lại: ${remaining} buổi)`,
                `📅 Thời hạn gói: ${currentPtPackage.startDate} ➔ ${currentPtPackage.expiryDate} (${payMap[currentPtPackage.paymentStatus] || ''})`,
                `━━━━━━━━━━━━━━━━━━━━`,
                `🏆 TỔNG KẾT KẾT QUẢ ĐẠT ĐƯỢC TRONG KHÓA VỪA QUA:`,
                `${weightSummaryLine}${bodyMeasLine}${prLine}`,
                `• Ngày điểm danh gần nhất: ${(currentPtPackage.attendanceLog || []).slice(-4).join(', ') || 'Hôm nay'}`,
                `━━━━━━━━━━━━━━━━━━━━`,
                `💡 Gói Coaching hiện tại của ${studentName} chỉ còn ${remaining} buổi là kết thúc. Để duy trì đà giảm mỡ / tăng cơ liên tục và bước sang giai đoạn giáo án tiếp theo không bị gián đoạn, mình đăng ký gia hạn sớm gói mới trong tuần này nhé! 💪🔥`
            ].join('\n');

            copyTextSafe(msg, '📋 Đã copy mẫu tin nhắn Báo cáo kết quả & Nhắc gia hạn Gói PT gửi Zalo!');
        }

        function collectCurrentScreenState() {
            currentPtPackage = normalizePtPackage(currentPtPackage);
            const stateObj = {
                clientName: document.getElementById('clientName').value.trim(),
                gender: document.getElementById('gender').value,
                age: document.getElementById('age').value,
                weight: document.getElementById('weight').value,
                targetWeight: document.getElementById('targetWeight').value,
                height: document.getElementById('height').value,
                bodyFat: document.getElementById('bodyFat')?.value || '',
                navyNeck: document.getElementById('navyNeck')?.value || 38,
                navyWaist: document.getElementById('navyWaist')?.value || 82,
                navyHip: document.getElementById('navyHip')?.value || 95,
                activity: document.getElementById('activity').value,
                goal: document.getElementById('goal').value,
                dayType: document.getElementById('dayType').value,
                proPerKg: document.getElementById('proPerKg').value,
                fatPerKg: document.getElementById('fatPerKg').value,
                mealsCount: document.getElementById('mealsCount').value,
                customWholeEggs: document.getElementById('customWholeEggs').value,
                customEggWhites: document.getElementById('customEggWhites').value,
                customWhey: document.getElementById('customWhey').value,
                subProteinFixed: document.getElementById('subProteinFixed').value,
                meatSource1: document.getElementById('meatSource1').value,
                meatSource2: document.getElementById('meatSource2').value,
                meatSplitRatio: document.getElementById('meatSplitRatio').value,
                carbSource1: document.getElementById('carbSource1').value,
                carbSource2: document.getElementById('carbSource2').value,
                veggieTotalSelect: document.getElementById('veggieTotalSelect').value,
                vegSource1: document.getElementById('vegSource1').value,
                vegSource2: document.getElementById('vegSource2').value,
                fatSourceSelect: document.getElementById('fatSourceSelect').value,
                mealTimingMode: document.getElementById('mealTimingMode')?.value || 'afternoon',
                isHouseholdPortionMode: typeof isHouseholdPortionMode !== 'undefined' ? !!isHouseholdPortionMode : true,
                isFriendlyMealMode: typeof isFriendlyMealMode !== 'undefined' ? !!isFriendlyMealMode : true,
                mealStylePreset: typeof mealStylePreset !== 'undefined' ? mealStylePreset : 'office_busy',
                selectedSupplements: (typeof selectedSupplements !== 'undefined' && Array.isArray(selectedSupplements)) ? [...selectedSupplements] : [],
                socialMeal1: document.getElementById('socialMealSelect1')?.value || 'none',
                socialMeal2: document.getElementById('socialMealSelect2')?.value || 'none',
                waterCupsConsumed: typeof waterCupsConsumed !== 'undefined' ? (parseInt(waterCupsConsumed) || 0) : 0,
                plateauCalorieAdjustment: typeof plateauCalorieAdjustment !== 'undefined' ? (parseInt(plateauCalorieAdjustment) || 0) : 0,
                isDeloadWeek: typeof isDeloadWeek !== 'undefined' ? !!isDeloadWeek : false,
                isExpressWorkoutMode: typeof isExpressWorkoutMode !== 'undefined' ? !!isExpressWorkoutMode : false,
                exerciseSetupNotes: (typeof exerciseSetupNotes === 'object' && exerciseSetupNotes) ? JSON.parse(JSON.stringify(exerciseSetupNotes)) : {},
                athleteTier: typeof getAthleteTier === 'function' ? getAthleteTier() : 'natural',
                mesocycleWeek: typeof currentMesocycleWeek !== 'undefined' ? (parseInt(currentMesocycleWeek) || 1) : 1,
                selectedInjuries: selectedInjuries,
                injuryAssessments: JSON.parse(JSON.stringify(injuryAssessments || {})),
                painHistoryLogs: JSON.parse(JSON.stringify(painHistoryLogs || [])),
                clinicalNotes: document.getElementById('clinicalNotes').value,
                rmBench: document.getElementById('rmBench')?.value || 110,
                rmSquat: document.getElementById('rmSquat')?.value || 120,
                rmDeadlift: document.getElementById('rmDeadlift')?.value || 165,
                weightLogs: currentWeightLogs,
                workoutPlan: JSON.parse(JSON.stringify(weeklyWorkoutPlan || {})),
                selectedWorkoutProgramKey: selectedWorkoutProgramKey || '',
                workoutLockedByAdmin: true,
                workoutSessionHistory: typeof workoutSessionHistory !== 'undefined' ? workoutSessionHistory : [],
                exercisePrRecords: typeof exercisePrRecords !== 'undefined' ? exercisePrRecords : {},
                bodyMeasurementLogs: typeof bodyMeasurementLogs !== 'undefined' ? bodyMeasurementLogs : [],
                beforePhotoLabel: document.getElementById('beforePhotoLabel')?.value || 'Tuần 1',
                afterPhotoLabel: document.getElementById('afterPhotoLabel')?.value || 'Hiện tại',
                photoUpdatedAt: (typeof beforeAfterPhotoData !== 'undefined' && beforeAfterPhotoData?.updatedAt) ? beforeAfterPhotoData.updatedAt : null,
                weeklyCheckinNote: document.getElementById('weeklyCheckinStudentNote')?.value || '',
                coachReviewNote: document.getElementById('coachReviewNoteInput')?.value || '',
                isTravelWorkoutMode: typeof isTravelWorkoutMode !== 'undefined' ? !!isTravelWorkoutMode : false,
                workoutSplitMode: typeof workoutSplitMode !== 'undefined' ? workoutSplitMode : 'calendar',
                isFemaleLutealPhaseActive: typeof isFemaleLutealPhaseActive !== 'undefined' ? !!isFemaleLutealPhaseActive : false,
                isFamilyMealPrepMode: typeof isFamilyMealPrepMode !== 'undefined' ? !!isFamilyMealPrepMode : false,
                familyMemberCount: parseInt(document.getElementById('familyMemberCountSelect')?.value) || 4,
                dailyBioReadiness: typeof dailyBioReadiness !== 'undefined' ? { ...dailyBioReadiness } : { doms: 'good', sleep: 'good', energy: 'good', autoRegApplied: false },
                socialMealTargetSlot: document.getElementById('socialMealTargetSlot')?.value || 'dinner',
                todayCheckedMeals: typeof getTodayCheckedMeals === 'function' ? getTodayCheckedMeals() : [],
                disciplineStreakLog: typeof getStudentStreakLog === 'function' ? getStudentStreakLog() : [],
                weeklyAdherenceFlags: {
                    macro: document.getElementById('chkAdhereMacro')?.checked ?? true,
                    workout: document.getElementById('chkAdhereWorkout')?.checked ?? true,
                    water: document.getElementById('chkAdhereWater')?.checked ?? true,
                    sleep: document.getElementById('chkAdhereSleep')?.checked ?? true
                },
                ptPackage: {
                    totalSessions: currentPtPackage.totalSessions,
                    usedSessions: currentPtPackage.usedSessions,
                    startDate: currentPtPackage.startDate,
                    expiryDate: currentPtPackage.expiryDate,
                    paymentStatus: currentPtPackage.paymentStatus, // 'paid' | 'installment' | 'unpaid'
                    attendanceLog: [...(currentPtPackage.attendanceLog || [])]
                }
            };
            // Bảo toàn uid, ownerPt và tự động cập nhật timestamp riêng cho từng nhánh có thay đổi
            const cName = stateObj.clientName || document.getElementById('profileList')?.value || '';
            const allProfs = (typeof _inMemoryProfilesCache === 'object' && _inMemoryProfilesCache) ? _inMemoryProfilesCache : {};
            const prevProf = cName && allProfs[cName] ? allProfs[cName] : null;
            if (prevProf && prevProf.uid) stateObj.uid = prevProf.uid;
            if (prevProf && prevProf.ownerPt) {
                stateObj.ownerPt = prevProf.ownerPt;
            } else {
                stateObj.ownerPt = (typeof currentUser !== 'undefined' && currentUser && currentUser.actualRole === 'pt')
                    ? currentUser.username
                    : 'cuong8000';
            }
            if (typeof stampChangedProfileSections === 'function') {
                stampChangedProfileSections(prevProf, stateObj);
            }
            return stateObj;
        }

        function applyStateToScreen(p) {
            if (p.clientName !== undefined) document.getElementById('clientName').value = p.clientName;
            document.getElementById('gender').value = p.gender || 'male';
            document.getElementById('age').value = p.age || 31;
            document.getElementById('weight').value = p.weight || 72;
            document.getElementById('targetWeight').value = p.targetWeight || 68;
            document.getElementById('height').value = p.height || 170;
            if (document.getElementById('bodyFat')) document.getElementById('bodyFat').value = p.bodyFat !== undefined ? p.bodyFat : '';
            if (p.navyNeck && document.getElementById('navyNeck')) document.getElementById('navyNeck').value = p.navyNeck;
            if (p.navyWaist && document.getElementById('navyWaist')) document.getElementById('navyWaist').value = p.navyWaist;
            if (p.navyHip && document.getElementById('navyHip')) document.getElementById('navyHip').value = p.navyHip;
            document.getElementById('activity').value = p.activity || '1.55';
            document.getElementById('goal').value = p.goal || '-300';
            document.getElementById('dayType').value = p.dayType || 'normal';
            document.getElementById('proPerKg').value = p.proPerKg || 2.2;
            document.getElementById('fatPerKg').value = p.fatPerKg || 0.8;
            document.getElementById('mealsCount').value = p.mealsCount || '4';
            document.getElementById('customWholeEggs').value = p.customWholeEggs ?? 2;
            document.getElementById('customEggWhites').value = p.customEggWhites ?? 4;
            document.getElementById('customWhey').value = p.customWhey ?? 0;
            if (p.subProteinFixed) document.getElementById('subProteinFixed').value = p.subProteinFixed;
            if (p.meatSource1) document.getElementById('meatSource1').value = p.meatSource1;
            if (p.meatSource2) document.getElementById('meatSource2').value = p.meatSource2;
            if (p.meatSplitRatio !== undefined) document.getElementById('meatSplitRatio').value = p.meatSplitRatio;
            if (p.carbSource1) document.getElementById('carbSource1').value = p.carbSource1;
            if (p.carbSource2) document.getElementById('carbSource2').value = p.carbSource2;
            if (p.veggieTotalSelect) document.getElementById('veggieTotalSelect').value = p.veggieTotalSelect;
            if (p.vegSource1) document.getElementById('vegSource1').value = p.vegSource1;
            if (p.vegSource2) document.getElementById('vegSource2').value = p.vegSource2;
            if (p.fatSourceSelect) document.getElementById('fatSourceSelect').value = p.fatSourceSelect;
            if (p.mealTimingMode && document.getElementById('mealTimingMode')) document.getElementById('mealTimingMode').value = p.mealTimingMode;
            isFriendlyMealMode = (p.isFriendlyMealMode !== undefined) ? !!p.isFriendlyMealMode : true;
            isHouseholdPortionMode = (p.isHouseholdPortionMode !== undefined) ? !!p.isHouseholdPortionMode : isFriendlyMealMode;
            mealStylePreset = (p.mealStylePreset && typeof FRIENDLY_MEAL_PRESETS === 'object' && FRIENDLY_MEAL_PRESETS[p.mealStylePreset])
                ? p.mealStylePreset
                : (isFriendlyMealMode ? 'office_busy' : 'athlete_pro');
            if (Array.isArray(p.selectedSupplements)) {
                selectedSupplements = p.selectedSupplements.filter(k => typeof SUPPLEMENT_TAGS_META === 'object' && SUPPLEMENT_TAGS_META[k]);
            } else {
                const legacyWhey = parseFloat(p.customWhey) || 0;
                selectedSupplements = legacyWhey >= 1.75 ? ['whey_2'] : (legacyWhey > 0 ? ['whey_1'] : []);
            }
            if (typeof renderHouseholdPortionToggleUI === 'function') renderHouseholdPortionToggleUI();
            if (typeof renderFriendlyNutritionControlUI === 'function') renderFriendlyNutritionControlUI();
            if (typeof populateSocialMealSelects === 'function') populateSocialMealSelects();
            if (document.getElementById('socialMealSelect1')) document.getElementById('socialMealSelect1').value = p.socialMeal1 || 'none';
            if (document.getElementById('socialMealSelect2')) document.getElementById('socialMealSelect2').value = p.socialMeal2 || 'none';
            waterCupsConsumed = Number.isFinite(parseInt(p.waterCupsConsumed)) ? parseInt(p.waterCupsConsumed) : 0;
            if (typeof renderWaterCupsTracker === 'function') renderWaterCupsTracker();
            plateauCalorieAdjustment = Number.isFinite(parseInt(p.plateauCalorieAdjustment)) ? parseInt(p.plateauCalorieAdjustment) : 0;
            isDeloadWeek = !!p.isDeloadWeek;
            isExpressWorkoutMode = !!p.isExpressWorkoutMode;
            exerciseSetupNotes = (p.exerciseSetupNotes && typeof p.exerciseSetupNotes === 'object' && !Array.isArray(p.exerciseSetupNotes))
                ? JSON.parse(JSON.stringify(p.exerciseSetupNotes))
                : {};
            currentAthleteTier = (p.athleteTier === 'enhanced') ? 'enhanced' : 'natural';
            currentMesocycleWeek = Math.max(1, parseInt(p.mesocycleWeek) || 1);
            if (typeof renderDeloadModeUI === 'function') renderDeloadModeUI();
            if (typeof renderExpressWorkoutModeUI === 'function') renderExpressWorkoutModeUI();
            if (typeof renderAthleteTierUI === 'function') renderAthleteTierUI();
            if (typeof renderMesocycleTrackerUI === 'function') renderMesocycleTrackerUI();

            selectedInjuries = Array.isArray(p.selectedInjuries) ? p.selectedInjuries : [];
            injuryAssessments = (p.injuryAssessments && typeof p.injuryAssessments === 'object' && !Array.isArray(p.injuryAssessments)) ? JSON.parse(JSON.stringify(p.injuryAssessments)) : {};
            painHistoryLogs = Array.isArray(p.painHistoryLogs) ? JSON.parse(JSON.stringify(p.painHistoryLogs)) : [];
            document.getElementById('clinicalNotes').value = p.clinicalNotes || '';
            if (document.getElementById('rmBench')) document.getElementById('rmBench').value = (p.rmBench !== undefined && p.rmBench !== '') ? p.rmBench : 110;
            if (document.getElementById('rmSquat')) document.getElementById('rmSquat').value = (p.rmSquat !== undefined && p.rmSquat !== '') ? p.rmSquat : 120;
            if (document.getElementById('rmDeadlift')) document.getElementById('rmDeadlift').value = (p.rmDeadlift !== undefined && p.rmDeadlift !== '') ? p.rmDeadlift : 165;
            currentWeightLogs = p.weightLogs || [];
            if (p.workoutPlan && typeof p.workoutPlan === 'object' && Object.keys(p.workoutPlan).length > 0) {
                const clonedPlan = JSON.parse(JSON.stringify(p.workoutPlan));
                weeklyWorkoutPlan = (typeof normalizeWorkoutPlanSchema === 'function')
                    ? normalizeWorkoutPlanSchema(clonedPlan)
                    : clonedPlan;
            } else {
                weeklyWorkoutPlan = createEmptyWeeklyWorkoutPlan();
            }
            const loadedPlanKeys = Object.keys(weeklyWorkoutPlan || {});
            const isLoadedRolling = loadedPlanKeys.some(k => k.startsWith('day_'));
            if (isLoadedRolling) {
                workoutSplitMode = 'rolling';
            }
            if (loadedPlanKeys.length > 0 && !weeklyWorkoutPlan[currentSelectedDay]) {
                currentSelectedDay = loadedPlanKeys[0];
            }
            selectedWorkoutProgramKey = p.selectedWorkoutProgramKey || '';
            if (typeof populateCustomTemplatesOptgroup === 'function') populateCustomTemplatesOptgroup();
            const tplSelectEl = document.getElementById('excelWorkoutTemplateSelect');
            if (tplSelectEl) {
                const customMap = (typeof getPtCustomWorkoutTemplates === 'function') ? getPtCustomWorkoutTemplates() : {};
                const validBuiltIn = (typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined' && EXCEL_WORKOUT_PROGRAMS[selectedWorkoutProgramKey]);
                const validCustom = !!(selectedWorkoutProgramKey && customMap[selectedWorkoutProgramKey]);
                tplSelectEl.value = (validBuiltIn || validCustom) ? selectedWorkoutProgramKey : '';
            }
            if (typeof renderWorkoutProgramBanner === 'function') renderWorkoutProgramBanner(selectedWorkoutProgramKey);
            workoutSessionHistory = Array.isArray(p.workoutSessionHistory) ? p.workoutSessionHistory : [];
            exercisePrRecords = (p.exercisePrRecords && typeof p.exercisePrRecords === 'object') ? p.exercisePrRecords : {};
            bodyMeasurementLogs = Array.isArray(p.bodyMeasurementLogs) ? p.bodyMeasurementLogs : [];
            if (document.getElementById('beforePhotoLabel')) {
                document.getElementById('beforePhotoLabel').value = p.beforePhotoLabel || 'Tuần 1';
            }
            if (document.getElementById('afterPhotoLabel')) {
                document.getElementById('afterPhotoLabel').value = p.afterPhotoLabel || 'Hiện tại';
            }
            if (typeof loadClientPhotosFromIdb === 'function') {
                loadClientPhotosFromIdb(p.clientName || document.getElementById('clientName')?.value || '');
            }

            currentPtPackage = normalizePtPackage(p.ptPackage);
            renderPtPackageHeaderUI();

            if (document.getElementById('weeklyCheckinStudentNote')) {
                document.getElementById('weeklyCheckinStudentNote').value = p.weeklyCheckinNote || '';
            }
            if (document.getElementById('coachReviewNoteInput')) {
                document.getElementById('coachReviewNoteInput').value = p.coachReviewNote || '';
            }
            isTravelWorkoutMode = !!p.isTravelWorkoutMode;
            if (typeof applyTravelWorkoutModeUI === 'function') applyTravelWorkoutModeUI();
            workoutSplitMode = isLoadedRolling ? 'rolling' : (p.workoutSplitMode || 'calendar');
            if (typeof applyWorkoutSplitModeUI === 'function') applyWorkoutSplitModeUI();
            if (typeof applyHumanCentricProfileState === 'function') applyHumanCentricProfileState(p);
            if (p.socialMealTargetSlot && document.getElementById('socialMealTargetSlot')) {
                document.getElementById('socialMealTargetSlot').value = p.socialMealTargetSlot;
            }
            if (Array.isArray(p.todayCheckedMeals) && typeof setTodayCheckedMeals === 'function') {
                setTodayCheckedMeals(p.todayCheckedMeals);
            }
            if (Array.isArray(p.disciplineStreakLog) && typeof setStudentStreakLog === 'function') {
                setStudentStreakLog(p.disciplineStreakLog);
            }
            if (typeof updateStudentStreakUI === 'function') updateStudentStreakUI();
            if (p.weeklyAdherenceFlags) {
                if (document.getElementById('chkAdhereMacro')) document.getElementById('chkAdhereMacro').checked = !!p.weeklyAdherenceFlags.macro;
                if (document.getElementById('chkAdhereWorkout')) document.getElementById('chkAdhereWorkout').checked = !!p.weeklyAdherenceFlags.workout;
                if (document.getElementById('chkAdhereWater')) document.getElementById('chkAdhereWater').checked = !!p.weeklyAdherenceFlags.water;
                if (document.getElementById('chkAdhereSleep')) document.getElementById('chkAdhereSleep').checked = !!p.weeklyAdherenceFlags.sleep;
            }

            if (typeof renderWorkoutSessionHistoryUI === 'function') renderWorkoutSessionHistoryUI();
            if (typeof renderBodyMeasurementsUI === 'function') renderBodyMeasurementsUI();
            if (typeof updateWeeklyAdherenceScore === 'function') updateWeeklyAdherenceScore(false);
        }

        async function saveProfile() {
            assertPermission('saveProfile');
            if (!isCurrentUserCoachOrAdmin()) {
                showToastNotification('Học viên không có quyền sửa đổi hoặc lưu vào Kho dữ liệu!', '🔒');
                return;
            }
            await quickSaveCurrentData(false);
            const clientName = document.getElementById('clientName')?.value.trim();
            if (clientName && document.getElementById('profileList')) {
                document.getElementById('profileList').value = clientName;
            }
        }

        
        function restoreActiveProfileAndWorkoutPlan() {
            const allProfiles = getProfiles();
            const visibleProfiles = (typeof getVisibleProfilesForCurrentUser === 'function') ? getVisibleProfilesForCurrentUser() : allProfiles;
            const pList = document.getElementById('profileList');
            if (!currentUser) {
                if (pList) pList.value = '';
                return false;
            }

            if ((currentUser.role === 'member' || currentUser.actualRole === 'member') && currentUser.assignedProfile) {
                const pName = currentUser.assignedProfile;
                if (allProfiles[pName]) {
                    if (pList) {
                        pList.value = pName;
                        pList.disabled = true; // Khóa #profileList vào hồ sơ học viên
                    }
                    loadSelectedProfile();
                    return true;
                }
                return false;
            }

            if (currentUser.actualRole === 'admin') {
                if (pList) pList.disabled = false;
                // Admin tuyệt đối không tự động lấy visibleKeys[0] hay khôi phục từ localStorage/sessionStorage
                if (currentActiveProfileName && visibleProfiles[currentActiveProfileName]) {
                    if (pList) pList.value = currentActiveProfileName;
                    loadSelectedProfile();
                    return true;
                }
                if (pList) pList.value = '';
                return false;
            }

            if (currentUser.actualRole === 'pt') {
                if (pList) pList.disabled = false;
                const activePName = localStorage.getItem('macro_active_profile_v11') || localStorage.getItem('macro_last_active_profile_v11');
                if (activePName && visibleProfiles[activePName]) {
                    if (pList) pList.value = activePName;
                    loadSelectedProfile();
                    return true;
                }
                const visibleKeys = Object.keys(visibleProfiles);
                if (visibleKeys.length > 0) {
                    if (pList) pList.value = visibleKeys[0];
                    loadSelectedProfile();
                    return true;
                }
                // PT mới chưa tạo học viên nào -> làm sạch form để không rò rỉ dữ liệu PT/Admin khác
                if (pList) pList.value = '';
                const nameEl = document.getElementById('clientName');
                if (nameEl) nameEl.value = '';
                selectedInjuries = [];
                currentWeightLogs = [];
                if (typeof createEmptyWeeklyWorkoutPlan === 'function') {
                    weeklyWorkoutPlan = createEmptyWeeklyWorkoutPlan();
                }
                return false;
            }

            return false;
        }

function loadSelectedProfile() {
            const pList = document.getElementById('profileList');
            const name = pList ? pList.value : '';
            if (!name) {
                clearActiveProfileSelection({ clearStorage: true });
                onInjuryChange();
                calculateAll();
                if (typeof renderDaySelector === 'function') renderDaySelector();
                if (typeof renderCurrentDayWorkout === 'function') renderCurrentDayWorkout();
                if (typeof renderTodayTab === 'function') renderTodayTab();
                return;
            }
            const p = getProfiles()[name];
            if (!p) return;
            if (typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(p, name)) {
                showToastNotification('⛔ Bạn không có quyền truy cập hồ sơ học viên của PT khác!', '🔒');
                if (pList) pList.value = '';
                return;
            }
            _isLoadingProfile = true;
            try {
                currentActiveProfileName = name;
                window.currentActiveProfileName = name;
                p.clientName = name;
                applyStateToScreen(p);
                if (!isAdminAccountSession()) {
                    localStorage.setItem('macro_active_profile_v11', name);
                    localStorage.setItem('macro_last_active_profile_v11', name);
                }
                onInjuryChange();
                calculateAll();
                if (typeof renderDaySelector === 'function') renderDaySelector();
                if (typeof renderCurrentDayWorkout === 'function') renderCurrentDayWorkout();
                if (typeof renderTodayTab === 'function') renderTodayTab();
                if (typeof loadClientPhotosFromIdb === 'function') loadClientPhotosFromIdb(name);
                if (typeof recordRecentCoachedClient === 'function') recordRecentCoachedClient(name);
            } finally {
                _isLoadingProfile = false;
                if (typeof setUnsavedChangesFlag === 'function') setUnsavedChangesFlag(false);
                if (typeof setWorkoutAutoSaveStatusBadge === 'function') setWorkoutAutoSaveStatusBadge('', false);
                if (typeof updateActiveStudentContextBar === 'function') updateActiveStudentContextBar();
                if (typeof renderPtRecentClientsQuickBar === 'function') renderPtRecentClientsQuickBar();
            }
        }

        function getRecentCoachedClientsStorageKey() {
            const owner = (currentUser && currentUser.username) ? String(currentUser.username).trim().toLowerCase() : 'coach';
            return `macro_recent_clients_v12_${owner}`;
        }

        function getRecentCoachedClientsList() {
            try {
                const raw = localStorage.getItem(getRecentCoachedClientsStorageKey());
                const parsed = raw ? JSON.parse(raw) : [];
                return Array.isArray(parsed) ? parsed.filter(x => typeof x === 'string' && x.trim()) : [];
            } catch (_e) {
                return [];
            }
        }

        function recordRecentCoachedClient(clientName) {
            const clean = String(clientName || '').trim();
            if (!clean || !isCurrentUserCoachOrAdmin()) return;
            const prev = getRecentCoachedClientsList().filter(n => n !== clean);
            const next = [clean, ...prev].slice(0, 4);
            try { localStorage.setItem(getRecentCoachedClientsStorageKey(), JSON.stringify(next)); } catch (_e) {}
        }

        function quickSwitchRecentClient(clientName) {
            const clean = String(clientName || '').trim();
            if (!clean) return;
            const pList = document.getElementById('profileList');
            if (pList) {
                pList.value = clean;
            }
            loadSelectedProfile();
        }

        function renderPtRecentClientsQuickBar() {
            const bar = document.getElementById('ptRecentClientsQuickBar');
            if (!bar) return;
            if (!isCurrentUserCoachOrAdmin()) {
                bar.classList.add('hidden');
                bar.innerHTML = '';
                return;
            }
            const profiles = (typeof getProfiles === 'function') ? getProfiles() : {};
            const accessible = getRecentCoachedClientsList().filter(name => {
                const p = profiles[name];
                return p && (typeof canCurrentUserAccessProfile !== 'function' || canCurrentUserAccessProfile(p, name));
            });
            if (accessible.length === 0) {
                bar.classList.add('hidden');
                bar.innerHTML = '';
                return;
            }
            const activeName = (document.getElementById('clientName')?.value || window.currentActiveProfileName || '').trim();
            bar.classList.remove('hidden');
            bar.innerHTML = `
                <span class="text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0">⚡ Đổi nhanh HV:</span>
                ${accessible.map(name => {
                    const isActive = name === activeName;
                    const safeArg = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
                    return `<button type="button" onclick="quickSwitchRecentClient('${safeArg}')" class="px-2.5 py-1 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 transition ${isActive ? 'bg-zinc-900 text-white border-zinc-900 shadow-2xs' : 'bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border-slate-300'}">${isActive ? '● ' : ''}${escapeHtmlVi(name)}</button>`;
                }).join('')}
            `;
        }

        function deleteProfile() {
            assertPermission('deleteProfile');
            if (!isCurrentUserCoachOrAdmin()) {
                showToastNotification('Học viên không có quyền xóa hồ sơ trong Kho dữ liệu!', '🔒');
                return;
            }
            const name = document.getElementById('profileList').value || document.getElementById('clientName').value.trim();
            if (!name) {
                showToastNotification('Vui lòng chọn một hồ sơ trong danh sách để xóa!', '⚠️');
                return;
            }
            const targetProf = getProfiles()[name];
            if (targetProf && typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(targetProf, name)) {
                showToastNotification('⛔ Bạn chỉ được xóa hồ sơ học viên do mình tạo!', '🔒');
                return;
            }
            openConfirmModal('delete_single_profile', name);
        }

        function exportFullBackupJSON() {
            assertPermission('exportFullBackupJSON');
            if (!isCurrentUserSuperAdmin()) {
                showToastNotification('Chỉ Quản trị viên tổng (Admin) mới có quyền xuất bản sao lưu toàn hệ thống!', '🔒');
                return;
            }
            // Mặc định xuất file JSON nhẹ không chứa Base64 ảnh Before/After
            const { raw: appVerRaw, display: appVerDisplay } = getAppVersionInfo();
            const backupPayload = {
                app: 'Macro_Workout_Pro',
                version: appVerRaw,
                exportedAt: new Date().toISOString(),
                profiles: stripPhotosFromProfilesMap(getProfiles()),
                customPrices: customPrices,
                userAccounts: userAccounts,
                memberPermissions: memberPermissions,
                cloudEndpointUrl: cloudEndpointUrl,
                currentDraft: stripPhotosFromProfile(collectCurrentScreenState())
            };

            const jsonStr = JSON.stringify(backupPayload, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            const dateTag = new Date().toISOString().slice(0, 10);
            link.href = blobUrl;
            link.download = `Backup_HeThong_MacroPro_${appVerDisplay || 'latest'}_${dateTag}.json`;
            link.click();
            setTimeout(() => { try { URL.revokeObjectURL(blobUrl); } catch (_e) {} }, 4000);
            showToastNotification('Đã tải file sao lưu (.json) thành công!', '📥');
        }

        function importFullBackupJSON(event) {
            assertPermission('importFullBackupJSON');
            if (!isCurrentUserSuperAdmin()) {
                showToastNotification('Chỉ Quản trị viên tổng (Admin) mới có quyền khôi phục dữ liệu toàn hệ thống!', '🔒');
                return;
            }
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    let importedCount = 0;

                    if (data.profiles && typeof data.profiles === 'object') {
                        const existing = getProfiles();
                        Object.keys(data.profiles).forEach(k => {
                            existing[k] = normalizeProfileSchema(data.profiles[k], k);
                            importedCount++;
                        });
                        saveProfilesSafe(existing);
                    }
                    if (data.customPrices) {
                        customPrices = { ...customPrices, ...data.customPrices };
                        localStorage.setItem('macro_prices_v11', JSON.stringify(customPrices));
                        renderPriceInputs();
                    }
                    if (Array.isArray(data.userAccounts)) {
                        userAccounts = (typeof mergeAccountsListsPreservingPasswords === 'function')
                            ? mergeAccountsListsPreservingPasswords(userAccounts, data.userAccounts, { preferRemote: true })
                            : data.userAccounts;
                        saveUserAccountsSafe(userAccounts);
                        ensureDefaultAccountsIntegrity({ allowSeedSample: false });
                    }
                    if (data.memberPermissions) {
                        memberPermissions = { ...memberPermissions, ...data.memberPermissions };
                        localStorage.setItem('macro_perms_v11', JSON.stringify(memberPermissions));
                    }
                    if (data.cloudEndpointUrl) {
                        cloudEndpointUrl = data.cloudEndpointUrl;
                        localStorage.setItem('macro_cloud_url_v11', cloudEndpointUrl);
                        initCloudSyncConfig();
                    }
                    if (data.currentDraft) {
                        applyStateToScreen(normalizeProfileSchema(data.currentDraft));
                    }

                    updateProfileDropdown();
                    updateSavedProfilesBadges();
                    calculateAll();
                    onInjuryChange();
                    renderAccountsTableUI();
                    showToastNotification(`Đã khôi phục thành công ${importedCount} hồ sơ học viên!`, '✅');
                } catch (err) {
                    showToastNotification('Tệp JSON không hợp lệ!', '❌');
                }
                event.target.value = '';
            };
            reader.readAsText(file);
        }

        // =========================================================================
        // 8B. BIỂU ĐỒ CÂN NẶNG XU HƯỚNG (7-DAY MOVING AVERAGE), SỐ ĐO 3 VÒNG & CHECK-IN
        // =========================================================================
        let bodyMeasurementLogs = [
            { date: '2026-10-20', waist: 83.0, hip: 94.0, chest: 96.0, arm: 34.0, thigh: 55.0 },
            { date: '2026-11-03', waist: 80.5, hip: 95.0, chest: 97.5, arm: 35.0, thigh: 56.0 }
        ];
        let beforeAfterPhotoData = {
            before: null,
            after: null
        };

        async function addWeightLog() {
            const dateInput = document.getElementById('logDate').value || new Date().toISOString().slice(0, 10);
            const weightInput = parseFloat(document.getElementById('logWeight').value);
            if (!weightInput) return showToastNotification('Vui lòng nhập số cân nặng hợp lệ!', '⚠️');
            currentWeightLogs.push({ date: dateInput, weight: weightInput });
            currentWeightLogs.sort((a, b) => new Date(a.date) - new Date(b.date));
            document.getElementById('weight').value = weightInput;
            document.getElementById('logWeight').value = '';
            calculateAll();
            saveWorkingDraftToLocal();

            const cName = document.getElementById('clientName').value.trim();
            if (cName) {
                const profiles = getProfiles();
                const prevProf = profiles[cName] || null;
                profiles[cName] = (typeof stampChangedProfileSections === 'function')
                    ? stampChangedProfileSections(prevProf, collectCurrentScreenState(), ['weightLogs'])
                    : collectCurrentScreenState();
                saveProfilesSafe(profiles);
                if (cloudEndpointUrl) await pushAllDataToCloud(false, { onlyCurrentProfile: true, clientName: cName, changedSections: ['weightLogs'] });
            }
            showToastNotification(`Đã ghi nhận mốc cân nặng ${weightInput}kg!`, '📈');
        }

        function removeSingleWeightLog(idx) {
            if (idx < 0 || idx >= currentWeightLogs.length) return;
            currentWeightLogs.splice(idx, 1);
            renderWeightChart();
            renderWeightHistoryList();
            saveWorkingDraftToLocal();
        }

        function clearWeightLogs() {
            currentWeightLogs = [];
            renderWeightChart();
            renderWeightHistoryList();
            saveWorkingDraftToLocal();
            showToastNotification('Đã xóa lịch sử cân nặng!', '🧹');
        }

        function computeMovingAverageSeries(weights, windowSize = 3) {
            return weights.map((_, idx) => {
                const start = Math.max(0, idx - windowSize + 1);
                const slice = weights.slice(start, idx + 1);
                const avg = slice.reduce((a, b) => a + b, 0) / slice.length;
                return +avg.toFixed(2);
            });
        }

        function renderWeightHistoryList() {
            const listEl = document.getElementById('weightHistoryList');
            const totalBadge = document.getElementById('weightTotalChangeBadge');
            const trendBox = document.getElementById('weightTrendCoachingBox');
            if (!listEl) return;
            listEl.innerHTML = '';

            if (currentWeightLogs.length >= 2) {
                const firstW = currentWeightLogs[0].weight;
                const lastW = currentWeightLogs[currentWeightLogs.length - 1].weight;
                const diff = +(lastW - firstW).toFixed(1);
                const sign = diff > 0 ? '+' : '';
                if (totalBadge) {
                    totalBadge.innerText = `Tổng thay đổi: ${sign}${diff} kg (${firstW} ➔ ${lastW}kg)`;
                    totalBadge.className = `text-[11px] font-extrabold px-2 py-0.5 rounded-md border ${diff <= 0 ? 'text-black bg-zinc-50 border-zinc-200' : 'text-black bg-zinc-50 border-zinc-200'}`;
                }

                const maSeries = computeMovingAverageSeries(currentWeightLogs.map(x => x.weight), 3);
                const maFirst = maSeries[0];
                const maLast = maSeries[maSeries.length - 1];
                const maDiff = +(maLast - maFirst).toFixed(2);
                const goalVal = parseFloat(document.getElementById('goal')?.value) || 0;

                if (trendBox) {
                    const isLuteal = typeof isFemaleLutealPhaseActive !== 'undefined' && isFemaleLutealPhaseActive;
                    let advice = '';
                    if (isLuteal) {
                        advice = `🌸 <strong>Đang trong Chu kỳ Sinh lý Nữ / Tuần tiền kinh nguyệt (Luteal Phase):</strong> Trung bình trượt hiện tại là <strong>${maLast} kg</strong> (Biến động ${maDiff > 0 ? '+' : ''}${maDiff}kg). Dao động tăng 1–2kg giai đoạn này là <strong>tích nước nội tiết tự nhiên</strong>, hoàn toàn KHÔNG phải tăng mỡ hay chững cân! Hãy giữ tâm lý thoải mái, ăn thêm thực phẩm giàu Sắt/Magie và tập mức tạ kiểm soát RPE 7–7.5.`;
                    } else if (goalVal < 0) {
                        if (maDiff < -0.1) {
                            advice = `✅ <strong>Đang giảm mỡ đúng hướng:</strong> Đường trung bình trượt giảm <strong>${maDiff} kg</strong> (từ ${maFirst}kg xuống ${maLast}kg). Hãy giữ nguyên mức Calo và lượng Đạm hiện tại!`;
                        } else if (Math.abs(maDiff) <= 0.1) {
                            advice = `⚠️ <strong>Dấu hiệu chững cân (Plateau):</strong> Trung bình trượt đang đi ngang (${maLast}kg). Nếu đã giữ 2 tuần không giảm, hãy giảm nhẹ <strong>150 kcal Tinh bột</strong> hoặc tăng thêm <strong>2,000 bước đi bộ/ngày</strong>.`;
                        } else {
                            advice = `🚨 <strong>Cân nặng xu hướng đang tăng (+${maDiff}kg) dù mục tiêu là Giảm mỡ:</strong> Kiểm tra lại gia vị, dầu ăn ẩn hoặc nước ngọt ngoài thực đơn.`;
                        }
                    } else if (goalVal > 0) {
                        if (maDiff > 0.1) {
                            advice = `✅ <strong>Tăng cơ chuẩn lộ trình (Lean Bulk):</strong> Trung bình trượt tăng <strong>+${maDiff} kg</strong> (${maFirst}kg ➔ ${maLast}kg). Kết hợp tăng tạ Progressive Overload ở Tab 3 để tối ưu cơ nạc!`;
                        } else {
                            advice = `💡 <strong>Cân nặng chưa tăng:</strong> Hãy cộng thêm <strong>+150 đến +200 kcal</strong> từ Tinh bột hoặc uống thêm 1 ly sinh tố/sữa chua để vượt ngưỡng TDEE.`;
                        }
                    } else {
                        advice = `⚖️ <strong>Chế độ Giữ cân / Recomp:</strong> Trung bình trượt ổn định ở mức <strong>${maLast} kg</strong> (Biến động ${maDiff > 0 ? '+' : ''}${maDiff}kg). Hãy theo dõi thêm vòng Eo &amp; Mông ở khung bên phải!`;
                    }

                    // Kiểm tra điều kiện Chững cân Math.abs(maDiff) <= 0.1 & Điểm tuân thủ #weeklyAdherenceScoreBadge >= 75%
                    const badgeEl = document.getElementById('weeklyAdherenceScoreBadge');
                    const badgeMatch = badgeEl ? String(badgeEl.innerText || '').match(/(\d+)\s*%/) : null;
                    const adherenceScore = badgeMatch ? parseInt(badgeMatch[1], 10) : (typeof updateWeeklyAdherenceScore === 'function' ? updateWeeklyAdherenceScore(false) : 100);
                    const curAdj = typeof plateauCalorieAdjustment !== 'undefined' ? (parseInt(plateauCalorieAdjustment) || 0) : 0;

                    let plateauActionHtml = '';
                    if (Math.abs(maDiff) <= 0.1 && !(typeof isFemaleLutealPhaseActive !== 'undefined' && isFemaleLutealPhaseActive)) {
                        if (adherenceScore >= 75) {
                            plateauActionHtml = `
                                <div class="mt-2.5 pt-2 border-t border-zinc-200 flex flex-wrap items-center gap-2 no-print">
                                    <button type="button" onclick="applyPlateauAdjustment(-150)" class="px-3 py-1.5 bg-orange-600 text-white font-extrabold rounded-xl shadow-sm transition inline-flex items-center gap-1.5 text-xs active:scale-95 hover:bg-orange-700">⚡ Áp dụng giảm 150 kcal Tinh bột</button>
                                    ${goalVal > 0 ? `<button type="button" onclick="applyPlateauAdjustment(150)" class="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl shadow-sm transition inline-flex items-center gap-1.5 text-xs active:scale-95">⚡ Áp dụng tăng +150 kcal Tinh bột</button>` : ''}
                                    <span class="text-[11px] text-black font-semibold">✓ Tuân thủ đạt ${adherenceScore}% (Đủ điều kiện hiệu chỉnh 1-Click)</span>
                                </div>
                            `;
                        } else {
                            plateauActionHtml = `
                                <div class="mt-2 pt-1.5 border-t border-zinc-200 text-[11px] text-black no-print">
                                    🔒 <strong>Chưa mở khóa hiệu chỉnh Calo tự động:</strong> Điểm tuân thủ hiện tại đạt <strong>${adherenceScore}% (&lt; 75%)</strong>. Hãy hoàn thành đủ các mục Check-in tuần (≥ 75%) trước khi cắt giảm thêm Calo!
                                </div>
                            `;
                        }
                    }

                    if (curAdj !== 0) {
                        const sign = curAdj > 0 ? '+' : '';
                        plateauActionHtml += `
                            <div class="mt-2 bg-white/90 border border-zinc-300 rounded-lg px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span>🎯 <strong>Đang áp dụng 1-Click Diet Coach:</strong> <strong class="text-zinc-900">${sign}${curAdj} kcal Tinh bột</strong> (${sign}${Math.round(curAdj / 4)}g Carb/ngày)</span>
                                <button type="button" onclick="resetPlateauAdjustment()" class="text-slate-500 hover:text-zinc-900 font-bold underline no-print">↺ Đặt lại (0 kcal)</button>
                            </div>
                        `;
                    }

                    trendBox.innerHTML = advice + plateauActionHtml;
                }
            } else {
                if (totalBadge) totalBadge.innerText = 'Tổng thay đổi: 0.0 kg';
                if (trendBox) {
                    trendBox.innerHTML = '💡 Nhập ít nhất 2 mốc cân nặng để hệ thống phân tích <strong>Xu hướng Trung bình trượt</strong> và gợi ý điều chỉnh Calo.';
                }
            }

            if (currentWeightLogs.length === 0) {
                listEl.innerHTML = `<div class="text-center text-slate-400 italic py-2.5">Chưa có mốc cân nặng thực tế nào được ghi nhận.</div>`;
            } else {
                currentWeightLogs.slice().reverse().forEach((item, revIdx) => {
                    const origIdx = currentWeightLogs.length - 1 - revIdx;
                    const prevItem = origIdx > 0 ? currentWeightLogs[origIdx - 1] : null;
                    const stepDiff = prevItem ? +(item.weight - prevItem.weight).toFixed(1) : 0;
                    const diffTag = prevItem
                        ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded ${stepDiff < 0 ? 'bg-zinc-100 text-black' : (stepDiff > 0 ? 'bg-zinc-100 text-black' : 'bg-slate-200 text-slate-600')}">${stepDiff > 0 ? '+' : ''}${stepDiff}kg</span>`
                        : `<span class="text-[10px] text-slate-400">Mốc đầu</span>`;

                    const row = document.createElement('div');
                    row.className = 'flex justify-between items-center bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200';
                    row.innerHTML = `
                        <span class="text-slate-600">📅 ${item.date}</span>
                        <div class="flex items-center gap-2">
                            ${diffTag}
                            <strong class="text-zinc-900 font-extrabold">${item.weight} kg</strong>
                            <button type="button" onclick="removeSingleWeightLog(${origIdx})" class="text-slate-400 hover:text-rose-600 font-bold text-xs min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg hover:bg-slate-100 transition no-print" title="Xóa mốc này">✕</button>
                        </div>
                    `;
                    listEl.appendChild(row);
                });
            }
            if (typeof updateQuickWeightBaseLabel === 'function') updateQuickWeightBaseLabel();
        }

        function renderWeightChart() {
            const canvas = document.getElementById('weightChart');
            const canvasWrap = document.getElementById('weightChartCanvasWrap');
            const emptyState = document.getElementById('weightChartEmptyState');

            if (weightChartInstance) {
                weightChartInstance.destroy();
                weightChartInstance = null;
            }
            if (canvas && typeof Chart !== 'undefined' && typeof Chart.getChart === 'function') {
                const existingWeightChart = Chart.getChart(canvas);
                if (existingWeightChart) existingWeightChart.destroy();
            }

            if (!Array.isArray(currentWeightLogs) || currentWeightLogs.length === 0) {
                if (canvasWrap) canvasWrap.classList.add('hidden');
                if (emptyState) emptyState.classList.remove('hidden');
                if (typeof updateQuickWeightBaseLabel === 'function') updateQuickWeightBaseLabel();
                return;
            }

            if (canvasWrap) canvasWrap.classList.remove('hidden');
            if (emptyState) emptyState.classList.add('hidden');

            if (typeof Chart === 'undefined') {
                if (typeof showToastNotification === 'function' && !window._offlineWeightChartNotified) {
                    window._offlineWeightChartNotified = true;
                    showToastNotification('Đang ngoại tuyến, biểu đồ tạm ẩn nhưng dữ liệu vẫn được lưu an toàn', '📡');
                }
                return;
            }
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const labels = currentWeightLogs.map(item => item.date.slice(5));
            const data = currentWeightLogs.map(item => item.weight);
            const maData = computeMovingAverageSeries(data, 3);
            const targetW = parseFloat(document.getElementById('targetWeight')?.value) || 0;
            const targetLine = targetW > 0 ? labels.map(() => targetW) : null;

            if (Chart.defaults && Chart.defaults.font) {
                Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
            }

            const isDark = document.documentElement.classList.contains('dark');
            const legendTextColor = isDark ? '#f8fafc' : '#0f172a';
            const axisTickColor = isDark ? '#cbd5e1' : '#475569';
            const gridLineColor = isDark ? 'rgba(51, 65, 85, 0.55)' : 'rgba(226, 232, 240, 0.85)';
            const dailyBorderColor = isDark ? '#f97316' : '#18181b';
            const dailyBgFill = isDark ? 'rgba(249, 115, 22, 0.16)' : 'rgba(24, 24, 27, 0.12)';
            const trendBorderColor = isDark ? '#38bdf8' : '#0ea5e9';
            const targetBorderColor = isDark ? '#34d399' : '#10b981';

            const datasets = [
                {
                    label: 'Cân ngày (kg)',
                    data: data,
                    borderColor: dailyBorderColor,
                    backgroundColor: dailyBgFill,
                    pointBackgroundColor: dailyBorderColor,
                    borderWidth: 2,
                    pointRadius: 3.5,
                    fill: true,
                    tension: 0.25
                },
                {
                    label: 'Xu hướng (Trend)',
                    data: maData,
                    borderColor: trendBorderColor,
                    pointBackgroundColor: trendBorderColor,
                    borderWidth: 2.5,
                    pointRadius: 2,
                    fill: false,
                    tension: 0.4
                }
            ];
            if (targetLine) {
                datasets.push({
                    label: 'Mục tiêu',
                    data: targetLine,
                    borderColor: targetBorderColor,
                    borderDash: [5, 5],
                    borderWidth: 1.5,
                    pointRadius: 0,
                    fill: false
                });
            }

            weightChartInstance = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: datasets
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: {
                                boxWidth: 10,
                                padding: 10,
                                color: legendTextColor,
                                font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '600' }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { color: gridLineColor },
                            ticks: {
                                maxTicksLimit: 6,
                                autoSkip: true,
                                color: axisTickColor,
                                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' }
                            }
                        },
                        y: {
                            grid: { color: gridLineColor },
                            ticks: { color: axisTickColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' } }
                        }
                    }
                }
            });
        }

        function addBodyMeasurementLog() {
            const dateVal = document.getElementById('measDateInput')?.value || new Date().toISOString().slice(0, 10);
            const waist = parseFloat(document.getElementById('measWaistInput')?.value) || 0;
            const hip = parseFloat(document.getElementById('measHipInput')?.value) || 0;
            const chest = parseFloat(document.getElementById('measChestInput')?.value) || 0;
            const arm = parseFloat(document.getElementById('measArmInput')?.value) || 0;
            const thigh = parseFloat(document.getElementById('measThighInput')?.value) || 0;

            if (waist <= 0 && hip <= 0 && chest <= 0 && arm <= 0 && thigh <= 0) {
                showToastNotification('Vui lòng nhập ít nhất 1 số đo chu vi (VD: Vòng Eo hoặc Vòng Mông)!', '⚠️');
                return;
            }

            const prev = bodyMeasurementLogs.length > 0 ? bodyMeasurementLogs[bodyMeasurementLogs.length - 1] : {};
            const keepOrNull = (val, prevVal) => (val > 0 ? val : (parseFloat(prevVal) > 0 ? parseFloat(prevVal) : null));
            const entry = {
                date: dateVal,
                waist: keepOrNull(waist, prev.waist),
                hip: keepOrNull(hip, prev.hip),
                chest: keepOrNull(chest, prev.chest),
                arm: keepOrNull(arm, prev.arm),
                thigh: keepOrNull(thigh, prev.thigh)
            };

            bodyMeasurementLogs.push(entry);
            bodyMeasurementLogs.sort((a, b) => new Date(a.date) - new Date(b.date));

            if (waist > 0 && document.getElementById('navyWaist')) document.getElementById('navyWaist').value = waist;
            if (hip > 0 && document.getElementById('navyHip')) document.getElementById('navyHip').value = hip;

            ['measWaistInput', 'measHipInput', 'measChestInput', 'measArmInput', 'measThighInput'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });

            renderBodyMeasurementsUI();
            previewNavyBodyFat();
            saveWorkingDraftToLocal();
            showToastNotification('📏 Đã lưu mốc số đo chu vi cơ thể mới!', '✅');
        }

        function removeSingleBodyMeasurement(idx) {
            if (idx < 0 || idx >= bodyMeasurementLogs.length) return;
            bodyMeasurementLogs.splice(idx, 1);
            renderBodyMeasurementsUI();
            saveWorkingDraftToLocal();
        }

        function clearBodyMeasurementLogs() {
            bodyMeasurementLogs = [];
            renderBodyMeasurementsUI();
            saveWorkingDraftToLocal();
            showToastNotification('Đã xóa lịch sử số đo cơ thể!', '🧹');
        }

        function renderBodyMeasurementsUI() {
            const deltaGrid = document.getElementById('measurementDeltaSummaryGrid');
            const whrBar = document.getElementById('whrHealthAssessmentBar');
            const listEl = document.getElementById('bodyMeasurementHistoryList');
            const dateInput = document.getElementById('measDateInput');
            if (dateInput && !dateInput.value) {
                dateInput.value = new Date().toISOString().slice(0, 10);
            }
            if (!deltaGrid || !listEl) return;

            const metrics = [
                { key: 'waist', label: 'Vòng Eo', invertGood: true },
                { key: 'hip', label: 'Vòng Mông', invertGood: false },
                { key: 'chest', label: 'Vòng Ngực', invertGood: false },
                { key: 'arm', label: 'Bắp Tay', invertGood: false },
                { key: 'thigh', label: 'Bắp Đùi', invertGood: false }
            ];

            if (bodyMeasurementLogs.length === 0) {
                deltaGrid.innerHTML = metrics.map(m => `
                    <div class="bg-slate-50 p-2 rounded-xl border border-slate-200">
                        <span class="text-[10px] text-slate-400 block">${m.label}</span>
                        <strong class="text-sm text-slate-600">-- cm</strong>
                    </div>
                `).join('');
                if (whrBar) whrBar.innerHTML = '📏 Nhập số đo <strong>Vòng Eo &amp; Vòng Mông</strong> để tính tỷ lệ <strong>Eo/Mông (WHR)</strong> và theo dõi tiến độ Recomp.';
                listEl.innerHTML = `<div class="text-center text-slate-400 italic py-3">Chưa có mốc số đo nào.</div>`;
                renderBodyMeasurementsTrendChart();
                return;
            }

            const first = bodyMeasurementLogs[0];
            const latest = bodyMeasurementLogs[bodyMeasurementLogs.length - 1];

            deltaGrid.innerHTML = metrics.map(m => {
                const curVal = parseFloat(latest[m.key]);
                const hasCur = Number.isFinite(curVal) && curVal > 0;
                if (!hasCur) {
                    return `
                        <div class="bg-slate-50 p-2 rounded-xl border border-slate-200 flex flex-col justify-between">
                            <span class="text-[10px] text-slate-500 font-semibold">${m.label}</span>
                            <strong class="text-sm font-extrabold text-slate-400 my-0.5">-- <span class="text-[10px] font-normal">cm</span></strong>
                            <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-400">Chưa đo</span>
                        </div>
                    `;
                }
                const firstRecorded = bodyMeasurementLogs.find(l => Number.isFinite(parseFloat(l[m.key])) && parseFloat(l[m.key]) > 0);
                const initVal = firstRecorded ? parseFloat(firstRecorded[m.key]) : curVal;
                const diff = +(curVal - initVal).toFixed(1);
                const sign = diff > 0 ? '+' : '';
                let badgeClass = 'bg-slate-100 text-slate-600';
                if (diff !== 0) {
                    const isPositiveChange = m.invertGood ? (diff < 0) : (diff > 0);
                    badgeClass = isPositiveChange ? 'bg-zinc-100 text-black font-extrabold' : 'bg-zinc-100 text-black font-bold';
                }
                return `
                    <div class="bg-slate-50 p-2 rounded-xl border border-slate-200 flex flex-col justify-between">
                        <span class="text-[10px] text-slate-500 font-semibold">${m.label}</span>
                        <strong class="text-sm font-extrabold text-slate-800 my-0.5">${curVal} <span class="text-[10px] font-normal">cm</span></strong>
                        <span class="text-[10px] px-1.5 py-0.5 rounded ${badgeClass}">${sign}${diff} cm</span>
                    </div>
                `;
            }).join('');

            const latestWaist = parseFloat(latest.waist) || 0;
            const latestHip = parseFloat(latest.hip) || 0;
            if (whrBar) {
                if (latestWaist > 0 && latestHip > 0) {
                    const whr = +(latestWaist / latestHip).toFixed(2);
                    const gender = document.getElementById('gender')?.value || 'male';
                    let whrStatus = '';
                    if (gender === 'female') {
                        whrStatus = whr <= 0.75 ? '🔥 Tỷ lệ Đồng hồ cát lý tưởng (Rất săn chắc)' : (whr <= 0.84 ? '✅ Tỷ lệ Cân đối & An toàn tim mạch' : '⚠️ Mỡ nội tạng vùng bụng hơi cao (Mục tiêu WHR < 0.80)');
                    } else {
                        whrStatus = whr <= 0.85 ? '🔥 Tỷ lệ V-Taper thể thao (Bụng gọn)' : (whr <= 0.92 ? '✅ Tỷ lệ Cân đối & An toàn' : '⚠️ Mỡ bụng nội tạng cao (Mục tiêu WHR < 0.88)');
                    }
                    const firstWaistLog = bodyMeasurementLogs.find(l => parseFloat(l.waist) > 0);
                    const waistDiff = firstWaistLog ? +(latestWaist - parseFloat(firstWaistLog.waist)).toFixed(1) : 0;
                    whrBar.innerHTML = `📐 <strong>Tỷ lệ Eo / Mông (WHR): ${whr}</strong> — ${whrStatus} ${waistDiff < 0 ? `• 🎉 Đã giảm <strong>${Math.abs(waistDiff)} cm vòng eo</strong> so với đầu kỳ!` : ''}`;
                } else {
                    whrBar.innerHTML = '📏 Nhập đủ cả <strong>Vòng Eo &amp; Vòng Mông</strong> để tính tỷ lệ <strong>Eo/Mông (WHR)</strong> chính xác.';
                }
            }

            const fmtMeas = (v) => (Number.isFinite(parseFloat(v)) && parseFloat(v) > 0 ? parseFloat(v) : '--');
            listEl.innerHTML = bodyMeasurementLogs.slice().reverse().map((item, revIdx) => {
                const origIdx = bodyMeasurementLogs.length - 1 - revIdx;
                return `
                    <div class="flex justify-between items-center bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                        <span class="text-slate-500 font-medium">📅 ${item.date}</span>
                        <div class="flex items-center gap-2 text-[11px]">
                            <span>Eo: <strong class="text-zinc-900">${fmtMeas(item.waist)}</strong></span>
                            <span>Mông: <strong class="text-zinc-900">${fmtMeas(item.hip)}</strong></span>
                            <span>Ngực: <strong>${fmtMeas(item.chest)}</strong></span>
                            <span>Tay: <strong>${fmtMeas(item.arm)}</strong></span>
                            <span>Đùi: <strong>${fmtMeas(item.thigh)}</strong></span>
                            <button type="button" onclick="removeSingleBodyMeasurement(${origIdx})" class="text-slate-300 hover:text-zinc-900 font-bold pl-1 no-print">✕</button>
                        </div>
                    </div>
                `;
            }).join('');

            renderBodyMeasurementsTrendChart();
        }

        let bodyMeasurementsTrendChartInstance = null;
        window.bodyMeasChartRange = 'all';

        function parseChartDateToTimestamp(rawStr) {
            const s = String(rawStr || '').trim();
            if (!s) return null;
            const isoMatch = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
            if (isoMatch) {
                return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])).getTime();
            }
            const vnMatch = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
            if (vnMatch) {
                return new Date(Number(vnMatch[3]), Number(vnMatch[2]) - 1, Number(vnMatch[1])).getTime();
            }
            const parsed = Date.parse(s);
            return Number.isNaN(parsed) ? null : parsed;
        }

        function filterItemsByChartTimeframe(items, dateGetter, rangeKey) {
            if (!Array.isArray(items) || rangeKey === 'all') return items || [];
            const days = rangeKey === '30d' ? 30 : (rangeKey === '90d' ? 90 : 0);
            if (!days) return items;
            const cutoff = Date.now() - days * 86400000;
            return items.filter(item => {
                const ts = parseChartDateToTimestamp(dateGetter(item));
                return ts === null || ts >= cutoff;
            });
        }

        function setBodyMeasChartRange(rangeKey) {
            window.bodyMeasChartRange = (rangeKey === '30d' || rangeKey === '90d') ? rangeKey : 'all';
            document.querySelectorAll('#bodyMeasChartRangeGroup [data-meas-range]').forEach(btn => {
                const active = btn.getAttribute('data-meas-range') === window.bodyMeasChartRange;
                btn.className = active
                    ? 'px-2 py-0.5 rounded-md font-bold bg-zinc-900 text-white transition'
                    : 'px-2 py-0.5 rounded-md font-semibold text-slate-600 hover:text-slate-900 transition';
            });
            renderBodyMeasurementsTrendChart();
        }

        function renderBodyMeasurementsTrendChart() {
            const canvas = document.getElementById('bodyMeasurementsTrendCanvas');
            const emptyHint = document.getElementById('bodyMeasurementChartEmptyHint');
            if (!canvas) return;

            const allLogs = Array.isArray(bodyMeasurementLogs) ? bodyMeasurementLogs.filter(x => (parseFloat(x.waist) > 0 || parseFloat(x.hip) > 0)) : [];
            const rangeKey = window.bodyMeasChartRange || 'all';
            const logs = filterItemsByChartTimeframe(allLogs, l => l.date, rangeKey);
            if (logs.length < 2 || typeof Chart === 'undefined') {
                if (bodyMeasurementsTrendChartInstance) {
                    bodyMeasurementsTrendChartInstance.destroy();
                    bodyMeasurementsTrendChartInstance = null;
                }
                canvas.parentElement?.classList.add('hidden');
                if (emptyHint) {
                    emptyHint.innerText = (allLogs.length >= 2 && rangeKey !== 'all')
                        ? `Chưa đủ 2 mốc số đo trong ${rangeKey === '30d' ? '30 ngày' : '90 ngày'} gần nhất — hãy chọn "Tất cả".`
                        : 'Nhập ít nhất 2 mốc số đo để vẽ đường xu hướng Eo – Mông.';
                    emptyHint.classList.remove('hidden');
                }
                return;
            }

            canvas.parentElement?.classList.remove('hidden');
            if (emptyHint) emptyHint.classList.add('hidden');

            const recentLogs = rangeKey === 'all' ? logs.slice(-48) : logs;
            const distinctYears = new Set(recentLogs.map(l => String(l.date || '').slice(0, 4)).filter(y => /^\d{4}$/.test(y)));
            const showYearInLabel = distinctYears.size > 1;
            const labels = recentLogs.map(l => {
                const raw = String(l.date || '');
                if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
                    const yy = raw.slice(2, 4);
                    const mm = raw.slice(5, 7);
                    const dd = raw.slice(8, 10);
                    return showYearInLabel ? `${dd}/${mm}/${yy}` : `${dd}/${mm}`;
                }
                return raw.slice(5) || raw;
            });
            const waistData = recentLogs.map(l => parseFloat(l.waist) || null);
            const hipData = recentLogs.map(l => parseFloat(l.hip) || null);

            if (bodyMeasurementsTrendChartInstance) {
                bodyMeasurementsTrendChartInstance.destroy();
            }

            bodyMeasurementsTrendChartInstance = new Chart(canvas.getContext('2d'), {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Vòng Eo (cm)',
                            data: waistData,
                            borderColor: '#ea580c',
                            backgroundColor: 'rgba(234, 88, 12, 0.12)',
                            borderWidth: 2.5,
                            pointRadius: recentLogs.length > 18 ? 2.5 : 3.5,
                            pointBackgroundColor: '#ea580c',
                            tension: 0.3,
                            spanGaps: true
                        },
                        {
                            label: 'Vòng Mông (cm)',
                            data: hipData,
                            borderColor: '#4f46e5',
                            backgroundColor: 'rgba(79, 70, 229, 0.10)',
                            borderWidth: 2.5,
                            pointRadius: recentLogs.length > 18 ? 2.5 : 3.5,
                            pointBackgroundColor: '#4f46e5',
                            tension: 0.3,
                            spanGaps: true
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                title: items => {
                                    const idx = items && items[0] ? items[0].dataIndex : -1;
                                    const fullDate = idx >= 0 && recentLogs[idx] ? recentLogs[idx].date : '';
                                    return fullDate ? `Ngày ${fullDate}` : '';
                                },
                                label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y} cm`
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: {
                                autoSkip: true,
                                maxTicksLimit: 7,
                                maxRotation: 0,
                                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' },
                                color: '#64748b'
                            }
                        },
                        y: { grid: { color: '#e2e8f0' }, ticks: { font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' }, color: '#64748b', callback: v => v + 'cm' } }
                    }
                }
            });
        }

        function updateWeeklyAdherenceScore(shouldSave = true) {
            const ids = ['chkAdhereMacro', 'chkAdhereWorkout', 'chkAdhereWater', 'chkAdhereSleep'];
            let checkedCount = 0;
            ids.forEach(id => {
                if (document.getElementById(id)?.checked) checkedCount++;
            });
            const score = Math.round((checkedCount / ids.length) * 100);
            const badge = document.getElementById('weeklyAdherenceScoreBadge');
            if (badge) {
                let rank = 'Cần cố gắng';
                let cls = 'bg-zinc-100 text-black border-zinc-300';
                if (score === 100) { rank = 'Xuất sắc 🔥'; cls = 'bg-zinc-100 text-black border-zinc-300'; }
                else if (score >= 75) { rank = 'Tốt 👍'; cls = 'bg-zinc-100 text-black border-zinc-300'; }
                else if (score >= 50) { rank = 'Trung bình ⚠️'; cls = 'bg-zinc-100 text-black border-zinc-300'; }
                badge.className = `${cls} border font-extrabold px-2.5 py-0.5 rounded-full text-[11px]`;
                badge.innerText = `Điểm: ${score}% (${rank})`;
            }
            if (shouldSave) {
                renderWeightHistoryList();
                saveWorkingDraftToLocal();
            }
            return score;
        }

        function copyWeeklyCheckinReportToZalo() {
            const name = document.getElementById('clientName')?.value.trim() || 'Học viên';
            const score = updateWeeklyAdherenceScore(false);
            const note = document.getElementById('weeklyCheckinStudentNote')?.value.trim() || 'Thể trạng ổn định, không chấn thương.';
            const curW = document.getElementById('weight')?.value || '72';
            const targetW = document.getElementById('targetWeight')?.value || '68';

            let weightDeltaStr = `Hiện tại: ${curW}kg (Mục tiêu: ${targetW}kg)`;
            if (currentWeightLogs.length >= 2) {
                const firstW = currentWeightLogs[0].weight;
                const lastW = currentWeightLogs[currentWeightLogs.length - 1].weight;
                const d = +(lastW - firstW).toFixed(1);
                weightDeltaStr = `${firstW}kg ➔ ${lastW}kg (${d > 0 ? '+' : ''}${d}kg) | Đích: ${targetW}kg`;
            }

            let measStr = 'Chưa cập nhật số đo';
            if (bodyMeasurementLogs.length >= 1) {
                const f = bodyMeasurementLogs[0];
                const l = bodyMeasurementLogs[bodyMeasurementLogs.length - 1];
                const wDiff = +(l.waist - f.waist).toFixed(1);
                const hDiff = +(l.hip - f.hip).toFixed(1);
                measStr = `Eo: ${l.waist}cm (${wDiff > 0 ? '+' : ''}${wDiff}cm) • Mông: ${l.hip}cm (${hDiff > 0 ? '+' : ''}${hDiff}cm) • Ngực: ${l.chest}cm • Tay: ${l.arm}cm • Đùi: ${l.thigh}cm`;
            }

            const sessCount = typeof workoutSessionHistory !== 'undefined' ? workoutSessionHistory.length : 0;
            const totalTon = typeof workoutSessionHistory !== 'undefined'
                ? workoutSessionHistory.reduce((acc, s) => acc + (parseInt(s.tonnageKg) || 0), 0)
                : 0;

            const reportLines = [
                `📊 BÁO CÁO CHECK-IN TIẾN ĐỘ TUẦN - ${name.toUpperCase()}`,
                `━━━━━━━━━━━━━━━━━━━━`,
                `⚖️ Cân nặng: ${weightDeltaStr}`,
                `📏 Số đo Recomp: ${measStr}`,
                `🏋️ Tập luyện: Đã lưu ${sessCount} buổi (Tổng khối lượng: ${totalTon.toLocaleString('vi-VN')} kg)`,
                `✅ Điểm tuân thủ tuần: ${score}%`,
                `   • Ăn đúng Macro: ${document.getElementById('chkAdhereMacro')?.checked ? 'Đạt ✅' : 'Chưa đạt ❌'}`,
                `   • Tập đủ buổi: ${document.getElementById('chkAdhereWorkout')?.checked ? 'Đạt ✅' : 'Chưa đạt ❌'}`,
                `   • Uống đủ nước: ${document.getElementById('chkAdhereWater')?.checked ? 'Đạt ✅' : 'Chưa đạt ❌'}`,
                `   • Ngủ ≥ 7h & Bước chân: ${document.getElementById('chkAdhereSleep')?.checked ? 'Đạt ✅' : 'Chưa đạt ❌'}`,
                `💬 Cảm nhận của học viên: "${note}"`
            ];

            copyTextSafe(reportLines.join('\n'), 'Đã sao chép Báo cáo Check-in Tuần để gửi PT qua Zalo!');
        }

        // =========================================================================
        // F5 (v13.0.0): BÁO CÁO TỔNG KẾT THÁNG 1 CHẠM (30-DAY MONTHLY PT REPORT)
        // =========================================================================
        function copyMonthlyProgressReportToZalo(targetClientName = null) {
            const profiles = (typeof getProfiles === 'function') ? getProfiles() : {};
            const useSavedProfile = !!(targetClientName && profiles[targetClientName]);
            const p = useSavedProfile ? profiles[targetClientName] : null;

            const name = useSavedProfile ? targetClientName : (document.getElementById('clientName')?.value.trim() || 'Học viên');
            const tier = (useSavedProfile ? p.athleteTier : getAthleteTier()) === 'enhanced' ? '🟣 Pro / High-Volume (VĐV Chuyên Nghiệp)' : '🟢 Natural';
            const curW = useSavedProfile ? (p.weight || 70) : (document.getElementById('weight')?.value || 70);
            const targetW = useSavedProfile ? (p.targetWeight || 68) : (document.getElementById('targetWeight')?.value || 68);
            const wLogs = useSavedProfile ? (Array.isArray(p.weightLogs) ? p.weightLogs : []) : (Array.isArray(currentWeightLogs) ? currentWeightLogs : []);
            const mLogs = useSavedProfile ? (Array.isArray(p.bodyMeasurementLogs) ? p.bodyMeasurementLogs : []) : (Array.isArray(bodyMeasurementLogs) ? bodyMeasurementLogs : []);
            const sessHist = useSavedProfile ? (Array.isArray(p.workoutSessionHistory) ? p.workoutSessionHistory : []) : (Array.isArray(workoutSessionHistory) ? workoutSessionHistory : []);
            const prMap = useSavedProfile ? (p.exercisePrRecords || {}) : (exercisePrRecords || {});
            const painLogs = useSavedProfile ? (Array.isArray(p.painHistoryLogs) ? p.painHistoryLogs : []) : (Array.isArray(painHistoryLogs) ? painHistoryLogs : []);
            const pkg = normalizePtPackage(useSavedProfile ? p.ptPackage : currentPtPackage);

            const now = new Date();
            const cutoff30 = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
            const cutoffISO = `${cutoff30.getFullYear()}-${String(cutoff30.getMonth() + 1).padStart(2, '0')}-${String(cutoff30.getDate()).padStart(2, '0')}`;

            // 1. Cân nặng 30 ngày
            const recentW = wLogs.filter(x => {
                const iso = (typeof parseWorkoutDateToISO === 'function') ? parseWorkoutDateToISO(x.date) : null;
                return !iso || iso >= cutoffISO;
            });
            const wSource = recentW.length >= 2 ? recentW : wLogs;
            let weightSummary = `Hiện tại ${curW}kg (Mục tiêu ${targetW}kg)`;
            if (wSource.length >= 2) {
                const first = parseFloat(wSource[0].weight) || 0;
                const last = parseFloat(wSource[wSource.length - 1].weight) || 0;
                const diff = +(last - first).toFixed(1);
                weightSummary = `${first}kg ➔ ${last}kg (${diff > 0 ? '+' : ''}${diff}kg) | Mục tiêu: ${targetW}kg`;
            }

            // 2. Số đo vòng eo / hình thể
            let measSummary = 'Chưa có mốc đo trong tháng';
            if (mLogs.length >= 2) {
                const f = mLogs[0];
                const l = mLogs[mLogs.length - 1];
                const wDiff = +(l.waist - f.waist).toFixed(1);
                const hDiff = +(l.hip - f.hip).toFixed(1);
                measSummary = `Eo: ${f.waist} ➔ ${l.waist}cm (${wDiff > 0 ? '+' : ''}${wDiff}cm) • Mông: ${f.hip} ➔ ${l.hip}cm (${hDiff > 0 ? '+' : ''}${hDiff}cm)`;
            } else if (mLogs.length === 1) {
                const l = mLogs[0];
                measSummary = `Eo: ${l.waist}cm • Mông: ${l.hip}cm • Ngực: ${l.chest}cm`;
            }

            // 3. Buổi tập & Tonnage 30 ngày (gộp lịch sử buổi tập + điểm danh)
            const recentSessions = sessHist.filter(s => {
                const iso = (typeof parseWorkoutDateToISO === 'function') ? parseWorkoutDateToISO(s && s.date) : null;
                return !iso || iso >= cutoffISO;
            });
            const recentAtt = (pkg.attendanceLog || []).filter(d => {
                const iso = (typeof parseWorkoutDateToISO === 'function') ? parseWorkoutDateToISO(d) : null;
                return iso && iso >= cutoffISO;
            });
            const uniqueDates30 = new Set([
                ...recentAtt.map(d => parseWorkoutDateToISO(d)).filter(Boolean),
                ...recentSessions.map(s => parseWorkoutDateToISO(s.date)).filter(Boolean)
            ]);
            const sessions30 = Math.max(uniqueDates30.size, recentSessions.length);
            const tonnage30 = recentSessions.reduce((acc, s) => acc + (parseInt(s.tonnageKg) || 0), 0);

            // 4. Top 3 PR nổi bật
            const topPrs = Object.values(prMap || {})
                .filter(r => r && (r.best1RM > 0 || r.bestWeight > 0))
                .sort((a, b) => (b.best1RM || b.bestWeight || 0) - (a.best1RM || a.bestWeight || 0))
                .slice(0, 3)
                .map(r => `${(r.name || 'Bài tập').split('(')[0].trim()}: ${r.best1RM ? `e1RM ${r.best1RM}kg` : `${r.bestWeight}kg`}`);

            // 5. Diễn biến đau chấn thương (VAS)
            let painSummary = 'Không ghi nhận đau chấn thương (VAS 0/10) ✅';
            if (painLogs.length >= 2) {
                const firstV = painLogs[painLogs.length - 1]?.vas ?? painLogs[0]?.vas ?? 0;
                const lastV = painLogs[0]?.vas ?? 0;
                painSummary = `VAS: ${firstV}/10 ➔ ${lastV}/10 (${lastV <= firstV ? 'Tiến triển tốt ✅' : 'Cần theo dõi thêm ⚠️'})`;
            } else if (painLogs.length === 1) {
                painSummary = `Ghi nhận gần nhất: VAS ${painLogs[0].vas}/10 (${painLogs[0].note || 'Theo dõi phục hồi'})`;
            }

            const remainingSess = Math.max(0, (parseInt(pkg.totalSessions) || 24) - (parseInt(pkg.usedSessions) || 0));
            const monthLabel = `${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;

            const lines = [
                `📅 BÁO CÁO TỔNG KẾT THÁNG ${monthLabel} — ${name.toUpperCase()}`,
                `🧬 Hệ tập luyện: ${tier} • Gói PT: Đã tập ${pkg.usedSessions}/${pkg.totalSessions} buổi (Còn ${remainingSess} buổi)`,
                `━━━━━━━━━━━━━━━━━━━━━━━━`,
                `⚖️ Cân nặng 30 ngày: ${weightSummary}`,
                `📏 Số đo hình thể: ${measSummary}`,
                `🔥 Chuyên cần 30 ngày: ${sessions30} buổi tập • Tổng tạ nâng: ${tonnage30.toLocaleString('vi-VN')} kg`,
                `🏆 Top PR Sức mạnh: ${topPrs.length > 0 ? topPrs.join(' | ') : 'Đang tích lũy mốc PR mới'}`,
                `🩺 Tình trạng Khớp / VAS: ${painSummary}`,
                `━━━━━━━━━━━━━━━━━━━━━━━━`,
                `💪 Chúc mừng ${name} đã duy trì kỷ luật tháng qua! Cùng Coach bứt phá mục tiêu tháng tới nhé!`
            ];

            copyTextSafe(lines.join('\n'), `📅 Đã sao chép Báo cáo Tổng kết Tháng cho "${name}" (dán thẳng vào Zalo)!`);
        }

        function copyWeeklyShoppingListToZalo() {
            const name = document.getElementById('clientName')?.value.trim() || 'Học viên';
            const costDay = document.getElementById('costPerDay')?.innerText || '0';
            const costWeek = document.getElementById('costPerWeek')?.innerText || '0';
            const items = window.latestCostItems || [];
            if (items.length === 0) {
                showToastNotification('Chưa có dữ liệu thực phẩm để tạo danh sách đi chợ!', '⚠️');
                return;
            }
            const lines = [
                `🛒 DANH SÁCH ĐI CHỢ 7 NGÀY - ${name.toUpperCase()}`,
                `💰 Ngân sách ước tính: ~${costWeek}đ/tuần (~${costDay}đ/ngày)`,
                `━━━━━━━━━━━━━━━━━━━━`
            ];
            items.forEach((it, idx) => {
                lines.push(`${idx + 1}. [${it.group}] Cần mua cho 7 ngày: ${it.weekQty} (${it.label}/ngày)`);
            });
            copyTextSafe(lines.join('\n'), 'Đã sao chép Danh sách Đi chợ 7 ngày vào bộ nhớ tạm!');
        }

        function compressImageDataUrlToJpeg(rawDataUrl, maxWidth = 720, quality = 0.72) {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = function() {
                    const scale = img.width > maxWidth ? (maxWidth / img.width) : 1;
                    const targetW = Math.max(1, Math.round(img.width * scale));
                    const targetH = Math.max(1, Math.round(img.height * scale));
                    const canvas = document.createElement('canvas');
                    canvas.width = targetW;
                    canvas.height = targetH;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, targetW, targetH);
                    ctx.drawImage(img, 0, 0, targetW, targetH);

                    let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                    // Nếu ảnh nhiều chi tiết vẫn vượt 85KB, hạ bậc nén tự động để giữ nhẹ bộ nhớ
                    let approxBytes = Math.round((compressedDataUrl.length * 3) / 4);
                    if (approxBytes > 85 * 1024) {
                        compressedDataUrl = canvas.toDataURL('image/jpeg', Math.min(quality, 0.58));
                        approxBytes = Math.round((compressedDataUrl.length * 3) / 4);
                    }
                    if (approxBytes > 105 * 1024) {
                        compressedDataUrl = canvas.toDataURL('image/jpeg', 0.48);
                        approxBytes = Math.round((compressedDataUrl.length * 3) / 4);
                    }
                    // Giải phóng ngay bộ nhớ đệm GPU/Canvas trên điện thoại
                    canvas.width = 0;
                    canvas.height = 0;
                    resolve({
                        dataUrl: compressedDataUrl,
                        sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
                        width: targetW,
                        height: targetH
                    });
                };
                img.onerror = function() {
                    resolve({ dataUrl: rawDataUrl, sizeKb: Math.round((rawDataUrl.length * 3) / 4096), width: 0, height: 0 });
                };
                img.src = rawDataUrl;
            });
        }

        function compressImageToBase64(file, maxWidth = 840, quality = 0.72, maxTargetKb = 110) {
            return new Promise((resolve, reject) => {
                if (!file) {
                    reject(new Error('Không tìm thấy tệp ảnh hợp lệ.'));
                    return;
                }
                const reader = new FileReader();
                reader.onerror = function() {
                    reject(new Error('Không thể đọc tệp ảnh đã chọn.'));
                };
                reader.onload = function(e) {
                    const rawDataUrl = e.target?.result;
                    if (!rawDataUrl) {
                        reject(new Error('Dữ liệu ảnh trống.'));
                        return;
                    }
                    const img = new Image();
                    img.onload = function() {
                        const naturalW = img.naturalWidth || img.width || 1;
                        const naturalH = img.naturalHeight || img.height || 1;
                        const scale = naturalW > maxWidth ? (maxWidth / naturalW) : 1;
                        const targetW = Math.max(1, Math.round(naturalW * scale));
                        const targetH = Math.max(1, Math.round(naturalH * scale));

                        const canvas = document.createElement('canvas');
                        canvas.width = targetW;
                        canvas.height = targetH;
                        const ctx = canvas.getContext('2d');
                        if (!ctx) {
                            resolve(rawDataUrl);
                            return;
                        }
                        // Nền trắng tránh viền đen khi nén ảnh PNG trong suốt sang JPEG
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, targetW, targetH);
                        ctx.drawImage(img, 0, 0, targetW, targetH);

                        let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                        let approxKb = Math.round((compressedDataUrl.length * 3) / 4096);
                        if (approxKb > maxTargetKb) {
                            compressedDataUrl = canvas.toDataURL('image/jpeg', Math.min(quality, 0.58));
                            approxKb = Math.round((compressedDataUrl.length * 3) / 4096);
                        }
                        if (approxKb > maxTargetKb) {
                            compressedDataUrl = canvas.toDataURL('image/jpeg', 0.48);
                        }
                        // Giải phóng ngay bộ nhớ Canvas tránh tràn RAM Safari khi tải nhiều ảnh liên tiếp
                        canvas.width = 0;
                        canvas.height = 0;
                        resolve(compressedDataUrl);
                    };
                    img.onerror = function() {
                        reject(new Error('Tệp không phải là định dạng ảnh hợp lệ.'));
                    };
                    img.src = rawDataUrl;
                };
                reader.readAsDataURL(file);
            });
        }

        // =========================================================================
        // ĐỒNG BỘ ẢNH BEFORE/AFTER ĐA THIẾT BỊ QUA FIREBASE STORAGE REST API
        // =========================================================================
        function dataUrlToBlob(dataUrl) {
            if (!dataUrl || typeof dataUrl !== 'string') return null;
            const parts = dataUrl.split(',');
            if (parts.length < 2) return null;
            const mimeMatch = parts[0].match(/:(.*?);/);
            const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
            const binary = atob(parts[1]);
            const len = binary.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
            return new Blob([bytes], { type: mime });
        }

        async function uploadPhotoToExternalStorage(blobOrDataUrl, clientName, slot) {
            const bucket = (typeof getActiveFirebaseStorageBucket === 'function') ? getActiveFirebaseStorageBucket() : '';
            const isOnline = (typeof navigator === 'undefined' || navigator.onLine !== false);
            if (!bucket || !isOnline) {
                return {
                    uploaded: false,
                    provider: 'local_indexeddb',
                    clientName: clientName || '',
                    slot: slot || '',
                    url: null
                };
            }

            const blob = (typeof blobOrDataUrl === 'string') ? dataUrlToBlob(blobOrDataUrl) : blobOrDataUrl;
            if (!blob) {
                return { uploaded: false, provider: 'local_indexeddb', clientName: clientName || '', slot: slot || '', url: null };
            }

            try {
                const safeClientKey = (typeof getSafePhotoClientKey === 'function')
                    ? getSafePhotoClientKey(clientName).replace(/^macro_photos_v12_/, '')
                    : 'default';
                const safeSlot = slot === 'after' ? 'after' : 'before';
                const objectPath = `macro_photos/${safeClientKey}/${safeSlot}_${Date.now()}.jpg`;
                const uploadUrl = `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o?uploadType=media&name=${encodeURIComponent(objectPath)}`;

                const headers = { 'Content-Type': 'image/jpeg' };
                const idToken = (typeof getActiveFirebaseIdToken === 'function') ? getActiveFirebaseIdToken() : '';
                if (idToken) {
                    headers['Authorization'] = `Bearer ${idToken}`;
                }

                const fetcher = (typeof fetchWithSafeTimeout === 'function') ? fetchWithSafeTimeout : fetch;
                const res = await fetcher(uploadUrl, {
                    method: 'POST',
                    headers,
                    body: blob
                }, 15000);

                if (!res.ok) {
                    return { uploaded: false, provider: 'local_indexeddb', status: res.status, url: null };
                }

                const meta = await res.json();
                const dlToken = String(meta?.downloadTokens || '').split(',')[0].trim();
                const mediaUrl = dlToken
                    ? `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o/${encodeURIComponent(meta.name || objectPath)}?alt=media&token=${encodeURIComponent(dlToken)}`
                    : `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(bucket)}/o/${encodeURIComponent(meta.name || objectPath)}?alt=media`;

                return {
                    uploaded: true,
                    provider: 'firebase_storage',
                    clientName: clientName || '',
                    slot: safeSlot,
                    sizeBytes: blob.size || 0,
                    url: mediaUrl
                };
            } catch (_err) {
                return { uploaded: false, provider: 'local_indexeddb', clientName: clientName || '', slot: slot || '', url: null };
            }
        }

        async function handleBeforeAfterPhotoUpload(slot, event) {
            const file = event?.target?.files?.[0];
            if (!file) return;
            if (file.type && !file.type.startsWith('image/')) {
                showToastNotification(
                    window.currentAppLang === 'en'
                        ? 'Please select a valid image file!'
                        : 'Vui lòng chọn đúng tệp định dạng hình ảnh!',
                    '⚠️'
                );
                return;
            }
            const origSizeKb = Math.max(1, Math.round(file.size / 1024));
            try {
                const compressedBase64 = await compressImageToBase64(file, 840, 0.72, 110);
                const compressedSizeKb = estimateBase64SizeKB(compressedBase64);
                const cName = document.getElementById('clientName')?.value.trim() || localStorage.getItem('macro_active_profile_v11') || 'default';

                beforeAfterPhotoData[slot] = compressedBase64;
                beforeAfterPhotoData[slot + 'Source'] = 'local';
                const savedRec = await saveClientPhotosToIdb(cName, beforeAfterPhotoData);
                if (savedRec && savedRec.quotaExceeded) {
                    showToastNotification('⚠️ Bộ nhớ trình duyệt đã đầy (QuotaExceeded)! Hãy bấm "🧹 Dọn ảnh thừa" hoặc "🗜️ Nén nhẹ hơn (600px)" để giải phóng dung lượng.', '⚠️');
                    renderBeforeAfterPhotoPreviews();
                    return;
                }
                renderBeforeAfterPhotoPreviews();

                // Chỉ lưu metadata nhẹ (label, photoUpdatedAt & photoCloudUrls nếu có) vào hồ sơ — TUYỆT ĐỐI KHÔNG gắn Base64 vào localStorage/Firebase
                if (cName && cName !== 'default') {
                    const profiles = getProfiles();
                    if (profiles[cName]) {
                        profiles[cName].beforePhotoLabel = document.getElementById('beforePhotoLabel')?.value || 'Tuần 1';
                        profiles[cName].afterPhotoLabel = document.getElementById('afterPhotoLabel')?.value || 'Hiện tại';
                        profiles[cName].photoUpdatedAt = savedRec.updatedAt;
                        delete profiles[cName].beforeAfterPhotoData;
                        saveProfilesSafe(profiles);
                    }
                }
                saveWorkingDraftToLocal();

                const label = slot === 'before' ? 'BEFORE' : 'AFTER';
                const savedMsg = window.currentAppLang === 'en'
                    ? `📸 ${label} photo compressed (${origSizeKb}KB ➔ ~${compressedSizeKb} KB, JPEG 840px) & saved privately in IndexedDB!`
                    : `📸 Ảnh ${label} đã tự nén (${origSizeKb}KB ➔ ~${compressedSizeKb} KB, JPEG 840px) & lưu trên máy (IndexedDB)!`;
                showToastNotification(savedMsg, '📸');

                // Tải ngầm lên Firebase Storage để đồng bộ URL nhẹ đa thiết bị (PT chụp -> Học viên xem ngay)
                if (cName && cName !== 'default') {
                    uploadPhotoToExternalStorage(compressedBase64, cName, slot).then((cloudRes) => {
                        if (!cloudRes || !cloudRes.uploaded || !cloudRes.url) return;
                        beforeAfterPhotoData[slot + 'CloudUrl'] = cloudRes.url;
                        const profMap = getProfiles();
                        if (profMap[cName]) {
                            const prevUrls = (profMap[cName].photoCloudUrls && typeof profMap[cName].photoCloudUrls === 'object')
                                ? { ...profMap[cName].photoCloudUrls }
                                : {};
                            prevUrls[slot] = cloudRes.url;
                            profMap[cName].photoCloudUrls = prevUrls;
                            profMap[cName].photoUpdatedAt = Date.now();
                            delete profMap[cName].beforeAfterPhotoData;
                            saveProfilesSafe(profMap);
                            if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function' && typeof hasCompletedInitialCloudFetch !== 'undefined' && hasCompletedInitialCloudFetch) {
                                pushAllDataToCloud(false, {
                                    onlyCurrentProfile: true,
                                    clientName: cName,
                                    changedSections: ['weightLogs']
                                }).catch(() => {});
                            }
                        }
                        renderBeforeAfterPhotoPreviews();
                        showToastNotification(`☁️ Ảnh ${label} đã đồng bộ lên Firebase Storage — học viên có thể xem ngay trên điện thoại!`, '☁️');
                    }).catch(() => {});
                }
            } catch (err) {
                console.error('handleBeforeAfterPhotoUpload error:', err);
                showToastNotification(
                    window.currentAppLang === 'en'
                        ? 'Unable to optimize & upload photo: ' + (err.message || 'Invalid image')
                        : 'Không thể tối ưu và tải ảnh lên: ' + (err.message || 'Ảnh không hợp lệ'),
                    '❌'
                );
            } finally {
                if (event?.target) event.target.value = '';
            }
        }

        async function recompressCurrentClientPhotos(maxWidth = 600, quality = 0.65) {
            if (!beforeAfterPhotoData.before && !beforeAfterPhotoData.after) {
                showToastNotification('Chưa có ảnh Before/After nào trên máy để nén thêm!', '⚠️');
                return;
            }
            const cName = document.getElementById('clientName')?.value.trim() || localStorage.getItem('macro_active_profile_v11') || 'default';
            let updatedAny = false;
            for (const slot of ['before', 'after']) {
                const rawUrl = beforeAfterPhotoData[slot];
                if (!rawUrl || !rawUrl.startsWith('data:image/')) continue;
                try {
                    const res = await compressImageDataUrlToJpeg(rawUrl, maxWidth, quality);
                    if (res && res.dataUrl) {
                        beforeAfterPhotoData[slot] = res.dataUrl;
                        updatedAny = true;
                    }
                } catch (e) {}
            }
            if (updatedAny) {
                const rec = await saveClientPhotosToIdb(cName, beforeAfterPhotoData);
                renderBeforeAfterPhotoPreviews();
                const totalKb = (rec.beforeSizeKB || 0) + (rec.afterSizeKB || 0);
                showToastNotification(`🗜️ Đã nén nhẹ ảnh về ${maxWidth}px JPEG! Tổng dung lượng trên máy: ~${totalKb} KB`, '🗜️');
            }
        }

        async function clearCurrentClientPhotosFromDevice() {
            const cName = document.getElementById('clientName')?.value.trim() || localStorage.getItem('macro_active_profile_v11') || 'default';
            beforeAfterPhotoData = { before: null, after: null, beforeCloudUrl: null, afterCloudUrl: null, beforeSizeKB: 0, afterSizeKB: 0, updatedAt: null };
            await saveClientPhotosToIdb(cName, beforeAfterPhotoData);
            if (cName && cName !== 'default') {
                const profiles = getProfiles();
                if (profiles[cName] && profiles[cName].photoCloudUrls) {
                    profiles[cName].photoCloudUrls = { before: null, after: null };
                    saveProfilesSafe(profiles);
                }
            }
            renderBeforeAfterPhotoPreviews();
            showToastNotification('🗑️ Đã xóa cặp ảnh Before/After khỏi bộ nhớ máy (IndexedDB)!', '🗑️');
        }

        async function renderPhotoStorageStatsUI() {
            const el = document.getElementById('idbPhotoStorageStatsText');
            if (!el || typeof getIndexedDbPhotoStats !== 'function') return;
            try {
                const stats = await getIndexedDbPhotoStats();
                if (!stats || stats.totalPhotos === 0) {
                    el.innerText = 'Kho ảnh máy: 0 ảnh (0 KB)';
                    return;
                }
                const sizeText = stats.totalKB >= 1024
                    ? `${(stats.totalKB / 1024).toFixed(2)} MB`
                    : `${stats.totalKB} KB`;
                const quotaText = (stats.browserUsageMB !== null && stats.browserQuotaMB)
                    ? ` • Bộ nhớ trình duyệt: ${stats.browserUsageMB}/${stats.browserQuotaMB} MB`
                    : '';
                el.innerText = `Kho ảnh máy: ${stats.totalPhotos} ảnh (${stats.clientCount} HV) • ~${sizeText}${quotaText}`;
            } catch (_e) {
                el.innerText = 'Kho ảnh IndexedDB sẵn sàng';
            }
        }

        async function runOrphanPhotoCleanupUI() {
            if (typeof cleanupOrphanClientPhotosInIdb !== 'function') return;
            const res = await cleanupOrphanClientPhotosInIdb();
            if (res.removedKeys > 0) {
                const freedText = res.freedKB >= 1024 ? `${(res.freedKB / 1024).toFixed(2)} MB` : `${res.freedKB} KB`;
                showToastNotification(`🧹 Đã dọn ${res.removedKeys} mục ảnh thừa/rỗng, giải phóng ~${freedText} bộ nhớ máy!`, '🧹');
            } else {
                showToastNotification('✨ Kho ảnh IndexedDB đã sạch, không có ảnh thừa nào cần dọn!', '✨');
            }
        }

        window._beforeAfterViewMode = 'slider';

        function updateBeforeAfterSliderPos(pctVal) {
            const pct = Math.max(0, Math.min(100, parseInt(pctVal) || 50));
            const beforeLayer = document.getElementById('baSliderBeforeLayer');
            const divider = document.getElementById('baSliderDivider');
            const pctLabel = document.getElementById('baSliderPctLabel');
            if (beforeLayer) beforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
            if (divider) divider.style.left = `${pct}%`;
            if (pctLabel) pctLabel.innerText = `${pct}%`;
        }

        function setBeforeAfterViewMode(mode) {
            window._beforeAfterViewMode = (mode === 'grid') ? 'grid' : 'slider';
            renderBeforeAfterPhotoPreviews();
        }

        function renderBeforeAfterPhotoPreviews() {
            ['before', 'after'].forEach(side => {
                const box = document.getElementById(side + 'PhotoPreviewBox');
                const sizeEl = document.getElementById(side + 'PhotoSizeLabel');
                const dataUrl = beforeAfterPhotoData[side];
                const isCloudOnly = !!(dataUrl && /^https:\/\//i.test(dataUrl));
                const hasCloudMirror = !!(beforeAfterPhotoData[side + 'CloudUrl'] || isCloudOnly);
                if (!box) return;
                if (dataUrl) {
                    const sizeKb = isCloudOnly ? 0 : (beforeAfterPhotoData[side + 'SizeKB'] || estimateBase64SizeKB(dataUrl));
                    const badgeLabel = isCloudOnly
                        ? '☁️ Ảnh Cloud'
                        : (hasCloudMirror ? `☁️ + ⚡ ~${sizeKb} KB` : `⚡ ~${sizeKb} KB`);
                    box.innerHTML = `
                        <img src="${dataUrl}" alt="${side}" class="w-full h-full object-cover">
                        <span class="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow">${badgeLabel}</span>
                    `;
                    if (sizeEl) {
                        sizeEl.innerText = isCloudOnly
                            ? 'Đồng bộ từ Firebase Storage (đa thiết bị)'
                            : (hasCloudMirror ? `~${sizeKb} KB (Máy + ☁️ Firebase Storage)` : `Dung lượng sau nén: ~${sizeKb} KB (IndexedDB)`);
                    }
                } else {
                    const icon = side === 'before' ? '📷' : '🔥';
                    const promptText = side === 'before' ? 'Chạm để chọn ảnh Before' : 'Chạm để chọn ảnh After';
                    box.innerHTML = `
                        <span class="text-2xl">${icon}</span>
                        <span class="text-[11px] text-slate-400 mt-1 px-2">${promptText}</span>
                    `;
                    if (sizeEl) sizeEl.innerText = 'Chưa có ảnh';
                }
            });

            // G3 (v12.9.0): Đồng bộ thanh kéo trượt Split Slider khi có đủ 2 ảnh Before & After
            const hasBoth = !!(beforeAfterPhotoData.before && beforeAfterPhotoData.after);
            const toggleBar = document.getElementById('beforeAfterModeToggleBar');
            const sliderWrap = document.getElementById('beforeAfterSplitSliderWrap');
            const gridWrap = document.getElementById('beforeAfterSideBySideGrid');
            const btnSlider = document.getElementById('btnBaModeSlider');
            const btnGrid = document.getElementById('btnBaModeGrid');

            if (toggleBar) toggleBar.classList.toggle('hidden', !hasBoth);
            const useSlider = hasBoth && window._beforeAfterViewMode !== 'grid';

            if (sliderWrap) sliderWrap.classList.toggle('hidden', !useSlider);
            if (gridWrap) gridWrap.classList.toggle('hidden', useSlider);

            if (btnSlider && btnGrid) {
                btnSlider.className = useSlider
                    ? 'px-2.5 py-1 rounded-md text-[11px] font-extrabold bg-orange-600 text-white transition'
                    : 'px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-600 hover:bg-slate-100 transition';
                btnGrid.className = !useSlider
                    ? 'px-2.5 py-1 rounded-md text-[11px] font-extrabold bg-orange-600 text-white transition'
                    : 'px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-600 hover:bg-slate-100 transition';
            }

            if (useSlider) {
                const bImg = document.getElementById('baSliderBeforeImg');
                const aImg = document.getElementById('baSliderAfterImg');
                const bTag = document.getElementById('baSliderBeforeTag');
                const aTag = document.getElementById('baSliderAfterTag');
                const rangeEl = document.getElementById('baSliderRangeInput');
                if (bImg) bImg.src = beforeAfterPhotoData.before;
                if (aImg) aImg.src = beforeAfterPhotoData.after;
                if (bTag) bTag.innerText = 'BEFORE • ' + (document.getElementById('beforePhotoLabel')?.value || 'Đầu kỳ');
                if (aTag) aTag.innerText = 'AFTER • ' + (document.getElementById('afterPhotoLabel')?.value || 'Hiện tại');
                updateBeforeAfterSliderPos(rangeEl ? rangeEl.value : 50);
            }
        }

        async function exportBeforeAfterCollagePNG() {
            const cName = document.getElementById('clientName')?.value.trim() || localStorage.getItem('macro_active_profile_v11') || '';
            if (!beforeAfterPhotoData.before && !beforeAfterPhotoData.after && typeof loadClientPhotosFromIdb === 'function') {
                await loadClientPhotosFromIdb(cName);
            }
            if (!beforeAfterPhotoData.before && !beforeAfterPhotoData.after) {
                showToastNotification('Vui lòng chạm vào khung ảnh để chọn ít nhất 1 ảnh Before hoặc After trước khi tải!', '⚠️');
                return;
            }
            const canvas = document.createElement('canvas');
            canvas.width = 900;
            canvas.height = 640;
            const ctx = canvas.getContext('2d');

            // Nền thẻ ghép Before - After
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const name = document.getElementById('clientName')?.value.trim() || 'Học viên Fitness';
            const beforeLbl = document.getElementById('beforePhotoLabel')?.value || 'Before';
            const afterLbl = document.getElementById('afterPhotoLabel')?.value || 'After';

            ctx.fillStyle = '#27272a';
            ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(`🔥 HÀNH TRÌNH LỘT XÁC • ${name.toUpperCase()}`, 32, 42);

            let statLine = `Cân nặng: ${document.getElementById('weight')?.value || 72}kg ➔ Đích: ${document.getElementById('targetWeight')?.value || 68}kg`;
            if (bodyMeasurementLogs.length >= 2) {
                const f = bodyMeasurementLogs[0];
                const l = bodyMeasurementLogs[bodyMeasurementLogs.length - 1];
                statLine += `  |  Vòng Eo: ${f.waist}cm ➔ ${l.waist}cm  |  Vòng Mông: ${f.hip}cm ➔ ${l.hip}cm`;
            }
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(statLine, 32, 68);

            const drawSideImage = (dataUrl, x, y, w, h, badgeText, badgeColor) => {
                return new Promise(resolve => {
                    ctx.fillStyle = '#1e293b';
                    ctx.fillRect(x, y, w, h);
                    const finishBadge = () => {
                        ctx.fillStyle = badgeColor;
                        ctx.fillRect(x + 12, y + 12, 160, 32);
                        ctx.fillStyle = '#ffffff';
                        ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
                        ctx.fillText(badgeText, x + 22, y + 33);
                        resolve();
                    };
                    if (!dataUrl) {
                        ctx.fillStyle = '#64748b';
                        ctx.font = '15px "Plus Jakarta Sans", sans-serif';
                        ctx.fillText('Chưa chọn ảnh', x + w / 2 - 50, y + h / 2);
                        finishBadge();
                        return;
                    }
                    const img = new Image();
                    img.onload = () => {
                        const scale = Math.max(w / img.width, h / img.height);
                        const nw = img.width * scale;
                        const nh = img.height * scale;
                        ctx.save();
                        ctx.beginPath();
                        ctx.rect(x, y, w, h);
                        ctx.clip();
                        ctx.drawImage(img, x + (w - nw) / 2, y + (h - nh) / 2, nw, nh);
                        ctx.restore();
                        finishBadge();
                    };
                    img.onerror = finishBadge;
                    img.src = dataUrl;
                });
            };

            Promise.all([
                drawSideImage(beforeAfterPhotoData.before, 32, 90, 405, 515, `BEFORE • ${beforeLbl}`, '#334155'),
                drawSideImage(beforeAfterPhotoData.after, 463, 90, 405, 515, `AFTER • ${afterLbl}`, '#18181b')
            ]).then(() => {
                const link = document.createElement('a');
                link.download = `Before_After_${name.replace(/\s+/g, '_')}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
                showToastNotification('Đã xuất ảnh ghép Before - After (PNG) thành công!', '🖼️');
            });
        }

        function copyZaloSummary() {
            const name = document.getElementById('clientName').value.trim() || 'Học viên';
            const cal = document.getElementById('targetCalResult').innerText;
            const pro = document.getElementById('proGrams').innerText;
            const carb = document.getElementById('carbGrams').innerText;
            const fat = document.getElementById('fatGrams').innerText;
            const costDay = document.getElementById('costPerDay').innerText;
            const rpeGuide = document.getElementById('rpeGuidelineText').innerText;

            const text = `📋 PHÁC ĐỒ DINH DƯỠNG & TẬP LUYỆN - ${name.toUpperCase()}\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `🎯 Mục tiêu năng lượng: ${cal} kcal/ngày\n` +
                `🥩 Macro: ${pro}g Đạm • ${carb}g Tinh bột • ${fat}g Chất béo\n` +
                `🩺 Ngưỡng cường độ an toàn: ${rpeGuide}\n` +
                `💰 Chi phí đi chợ ước tính: ~${costDay}đ/ngày\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `🏋️ Lịch tập hôm nay (${DAYS_OF_WEEK.find(d=>d.key===currentSelectedDay).label} - ${weeklyWorkoutPlan[currentSelectedDay]?.title}):\n` +
                (weeklyWorkoutPlan[currentSelectedDay]?.items.map((x, i) => `${i+1}. ${x.name}: ${x.sets}x${x.reps} (${x.note})`).join('\n') || 'Nghỉ ngơi phục hồi');

            copyTextSafe(text, 'Đã sao chép tóm tắt phác đồ vào bộ nhớ tạm để gửi Zalo!');
        }

        function exportCSV() {
            const name = document.getElementById('clientName').value.trim() || 'Hoc_Vien';
            const { display: appVerDisplay } = getAppVersionInfo();
            const rows = [
                [`BAO CAO DINH DUONG, BENH LY & GIAO AN TAP LUYEN (PRO ${(appVerDisplay || '').toUpperCase()})`],
                ["Ho so hoc vien", name],
                ["Can nang hien tai (kg)", document.getElementById('weight').value, "Can nang muc tieu (kg)", document.getElementById('targetWeight').value],
                ["TDEE (kcal)", document.getElementById('tdeeResult').innerText, "Calo Muc tieu (kcal)", document.getElementById('targetCalResult').innerText],
                ["Protein (g)", document.getElementById('proGrams').innerText, "Carbs (g)", document.getElementById('carbGrams').innerText, "Fat (g)", document.getElementById('fatGrams').innerText],
                [],
                ["1. BANG THUC PHAM & CHI PHI DI CHO"],
                ["Nhom", "Thuc pham (1 ngay)", "Tong 7 ngay", "Don gia", "Thanh tien/ngay"]
            ];

            document.querySelectorAll('#costBreakdownBody tr').forEach(tr => {
                rows.push(Array.from(tr.querySelectorAll('td')).map(td => td.innerText));
            });

            rows.push([]);
            rows.push(["2. LICH TAP LUYEN 7 NGAY"]);
            rows.push(["Thu", "Buoi tap", "Bai tap", "Nhom co", "Sets", "Reps", "Ghi chu", "Nghi (s)"]);

            DAYS_OF_WEEK.forEach(d => {
                const plan = weeklyWorkoutPlan[d.key] || { title: 'Nghi', items: [] };
                if (plan.items.length === 0) {
                    rows.push([d.label, plan.title, "Nghi ngoi", "-", "-", "-", "-", "-"]);
                } else {
                    plan.items.forEach(ex => {
                        rows.push([d.label, plan.title, ex.name, ex.muscle, ex.sets, ex.reps, ex.note, ex.rest]);
                    });
                }
            });

            let csvContent = "\uFEFF";
            rows.forEach(r => {
                csvContent += r.map(item => `"${String(item).replace(/"/g, '""')}"`).join(",") + "\r\n";
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = blobUrl;
            link.download = `Ho_So_${name.replace(/\s+/g, '_')}.csv`;
            link.click();
            setTimeout(() => { try { URL.revokeObjectURL(blobUrl); } catch (_e) {} }, 4000);
            showToastNotification('Đã xuất báo cáo Excel (.csv) thành công!', '📊');
        }

        // =========================================================================
        // TÍNH NĂNG DARK MODE CHO PHÒNG GYM & ĐÓNG MENU TỰ ĐỘNG KHI BẤM RA NGOÀI
        // =========================================================================
        document.addEventListener('click', function(e) {
            const menu = document.getElementById('headerToolsDropdown');
            if (menu && menu.hasAttribute('open') && !menu.contains(e.target)) {
                menu.removeAttribute('open');
            }
        });

        function toggleDarkMode() {
            // Ứng dụng chỉ sử dụng duy nhất Light Mode sạch sẽ
            initDarkModeStartup();
        }

        function initDarkModeStartup() {
            document.documentElement.classList.remove('dark');
            try { localStorage.removeItem('macro_dark_mode_v11'); } catch (e) {}
            applyDarkModeUI(false);
        }

        function applyDarkModeUI() {
            document.documentElement.classList.remove('dark');
            document.body.style.backgroundColor = '#faf8f7';
            document.body.style.color = '#09090b';
            if (typeof renderWeightChart === 'function') renderWeightChart();
        }

        // =========================================================================
        // TÍNH NĂNG PWA: SERVICE WORKER CACHE OFFLINE & INSTALL PROMPT
        // =========================================================================
        let deferredPwaInstallPrompt = null;

        function initPwaOfflineSupport() {
            // Service Worker ./sw.js được đăng ký chính thức tại index.html

            window.addEventListener('beforeinstallprompt', (e) => {
                e.preventDefault();
                deferredPwaInstallPrompt = e;
                const banner = document.getElementById('pwaInstallBanner');
                const dismissKey = localStorage.getItem('macro_pwa_dismissed');
                if (banner && !dismissKey) {
                    banner.classList.remove('hidden');
                }
            });
        }

        async function triggerPwaInstallPrompt() {
            if (deferredPwaInstallPrompt) {
                deferredPwaInstallPrompt.prompt();
                const { outcome } = await deferredPwaInstallPrompt.userChoice;
                if (outcome === 'accepted') {
                    showToastNotification('Đang cài đặt ứng dụng vào màn hình chính!', '📲');
                }
                deferredPwaInstallPrompt = null;
                dismissPwaBanner();
            } else {
                const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
                if (isIos) openIosInstallGuideModal();
                else showToastNotification('Hãy chọn "Thêm vào màn hình chính" (Add to Home Screen) trong menu của trình duyệt!', 'ℹ️');
            }
        }

        function dismissPwaBanner() {
            document.getElementById('pwaInstallBanner')?.classList.add('hidden');
            localStorage.setItem('macro_pwa_dismissed', 'true');
        }

        function openIosInstallGuideModal() {
            document.getElementById('iosInstallGuideModal')?.classList.remove('hidden');
        }

        function closeIosInstallGuideModal() {
            document.getElementById('iosInstallGuideModal')?.classList.add('hidden');
        }

        // =========================================================================
        // BỔ SUNG DỮ LIỆU TỪ FILE EXCEL: BÀI TẬP MỚI + 9 HỆ THỐNG GIÁO ÁN HUẤN LUYỆN
        // =========================================================================

        document.querySelectorAll('.js-ex-lib-count').forEach(el => {
            el.innerText = EXERCISE_LIBRARY.length;
        });




        // =========================================================================
        // QUẢN LÝ KHO DỮ LIỆU, TOAST & AUTO-SAVE
        // =========================================================================
        const DRAFT_STORAGE_KEY = 'macro_current_draft_v11';
        let pendingConfirmAction = null;
        let pendingConfirmTarget = null;

        let _hasUnsavedProfileChanges = false;

        function setUnsavedChangesFlag(isDirty) {
            _hasUnsavedProfileChanges = !!isDirty;
            const dot = document.getElementById('unsavedChangesDot');
            const saveBtn = document.getElementById('btnSaveProfile');
            const saveLabel = document.getElementById('btnSaveProfileLabel');
            const floatBar = document.getElementById('unsavedChangesFloatingBar');
            const floatText = document.getElementById('unsavedChangesFloatingText');

            if (dot) dot.classList.toggle('hidden', !_hasUnsavedProfileChanges);
            if (saveLabel) saveLabel.innerText = _hasUnsavedProfileChanges ? 'Lưu*' : 'Lưu';
            if (saveBtn) {
                saveBtn.classList.toggle('ring-2', _hasUnsavedProfileChanges);
                saveBtn.classList.toggle('ring-orange-300', _hasUnsavedProfileChanges);
                saveBtn.title = _hasUnsavedProfileChanges
                    ? 'Có thay đổi chưa lưu lên Cloud — Bấm để Lưu ngay!'
                    : 'Lưu hồ sơ & đồng bộ Cloud';
            }

            const isCoachView = !!(currentUser && (currentUser.role === 'admin' || currentUser.role === 'pt'));
            const activeName = (document.getElementById('profileList')?.value || document.getElementById('clientName')?.value || '').trim();
            if (floatBar) {
                const shouldShowFloat = _hasUnsavedProfileChanges && isCoachView && Boolean(activeName);
                floatBar.classList.toggle('hidden', !shouldShowFloat);
                if (shouldShowFloat && floatText) {
                    floatText.innerText = `Thay đổi chưa lưu • ${activeName}`;
                }
            }
            if (typeof updateActiveStudentContextBar === 'function') updateActiveStudentContextBar();
            if (typeof updateFloatingDockManager === 'function') updateFloatingDockManager();
        }

        // U2 (v13.2.0): Cảnh báo nhẹ trước khi đóng tab nếu còn thay đổi chưa lưu lên Cloud
        window.addEventListener('beforeunload', (e) => {
            if (_hasUnsavedProfileChanges && currentUser) {
                e.preventDefault();
                e.returnValue = '';
            }
        });

        function showToastNotification(msg, icon = '✅', opts = null) {
            const toast = document.getElementById('appToastNotification');
            if (!toast) return;
            const iconEl = document.getElementById('appToastIcon');
            const msgEl = document.getElementById('appToastMessage');
            const undoBtn = document.getElementById('appToastUndoBtn');
            if (iconEl) iconEl.innerText = icon;
            if (msgEl) msgEl.innerText = msg;

            toast.classList.remove('toast-success', 'toast-danger', 'toast-info');
            if (['✅', '💾', '🌿', '📈', '👍', '🥤', '⚖️'].includes(icon)) {
                toast.classList.add('toast-success');
            } else if (['⚠️', '❌', '🚨', '🗑️', '🧹'].includes(icon)) {
                toast.classList.add('toast-danger');
            } else if (['ℹ️', '☁️', '📥', '📸', '📊', '🏆', '📲', '📋', '🖨️', '🔄', '✋'].includes(icon)) {
                toast.classList.add('toast-info');
            }

            if (undoBtn) {
                if (opts && typeof opts.onUndo === 'function') {
                    undoBtn.innerText = opts.undoLabel || '↩️ Hoàn tác';
                    undoBtn.classList.remove('hidden');
                    undoBtn.onclick = () => {
                        clearTimeout(window._toastTimer);
                        toast.classList.add('hidden');
                        undoBtn.classList.add('hidden');
                        const cb = opts.onUndo;
                        undoBtn.onclick = null;
                        try { cb(); } catch (e) { console.error('Undo action failed:', e); }
                    };
                } else {
                    undoBtn.classList.add('hidden');
                    undoBtn.onclick = null;
                }
            }

            const duration = (opts && Number(opts.duration)) ? Number(opts.duration) : 3200;
            toast.classList.remove('hidden');
            clearTimeout(window._toastTimer);
            window._toastTimer = setTimeout(() => {
                toast.classList.add('hidden');
                if (undoBtn) {
                    undoBtn.classList.add('hidden');
                    undoBtn.onclick = null;
                }
            }, duration);
        }

        let _draftIdbWriteTimer = null;
        let _draftIdbPendingPayload = null;

        function flushPendingDraftIdbWrite() {
            if (_draftIdbWriteTimer) {
                clearTimeout(_draftIdbWriteTimer);
                _draftIdbWriteTimer = null;
            }
            if (_draftIdbPendingPayload !== null && typeof idbSetItem === 'function') {
                const payload = _draftIdbPendingPayload;
                _draftIdbPendingPayload = null;
                idbSetItem(DRAFT_STORAGE_KEY, payload);
            }
        }

        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('pagehide', flushPendingDraftIdbWrite);
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'hidden') flushPendingDraftIdbWrite();
            });
        }

        function saveWorkingDraftToLocal() {
            if (_isLoadingProfile) return;
            try {
                const currentDraft = collectCurrentScreenState();
                currentDraft.rmBench = document.getElementById('rmBench')?.value || 110;
                currentDraft.rmSquat = document.getElementById('rmSquat')?.value || 120;
                currentDraft.rmDeadlift = document.getElementById('rmDeadlift')?.value || 165;
                currentDraft.lastSavedAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                if (typeof idbSetItem === 'function') {
                    _draftIdbPendingPayload = currentDraft;
                    if (!_draftIdbWriteTimer) {
                        _draftIdbWriteTimer = setTimeout(flushPendingDraftIdbWrite, 350);
                    }
                }
                try {
                    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(currentDraft));
                } catch (quotaErr) {
                    const slimDraft = { ...currentDraft };
                    delete slimDraft.beforeAfterPhotoData;
                    try { localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(slimDraft)); } catch (e2) {}
                }

                // CHỈ Admin / PT sở hữu hồ sơ mới được phép ghi đè lịch tập cố định (vd: FST-7) vào hồ sơ học viên
                const selectedProfName = (document.getElementById('profileList')?.value || '').trim();
                const inputClientName = (document.getElementById('clientName')?.value || '').trim();
                const activeProfName = selectedProfName || inputClientName;
                if (activeProfName && isCurrentUserAdmin() && typeof getProfiles === 'function' && typeof saveProfilesSafe === 'function') {
                    const profiles = getProfiles();
                    if (profiles[activeProfName] && (typeof canCurrentUserAccessProfile !== 'function' || canCurrentUserAccessProfile(profiles[activeProfName], activeProfName))) {
                        const clonedPlan = JSON.parse(JSON.stringify(weeklyWorkoutPlan || {}));
                        const prevPlanStr = JSON.stringify(profiles[activeProfName].workoutPlan || {});
                        const nextPlanStr = JSON.stringify(clonedPlan);
                        const prevProgKey = profiles[activeProfName].selectedWorkoutProgramKey || '';
                        const prevSplit = profiles[activeProfName].workoutSplitMode || 'calendar';
                        const rmChanged = String(profiles[activeProfName].rmBench ?? '') !== String(currentDraft.rmBench ?? '') ||
                            String(profiles[activeProfName].rmSquat ?? '') !== String(currentDraft.rmSquat ?? '') ||
                            String(profiles[activeProfName].rmDeadlift ?? '') !== String(currentDraft.rmDeadlift ?? '');
                        if (prevPlanStr !== nextPlanStr || prevProgKey !== (selectedWorkoutProgramKey || '') || prevSplit !== (workoutSplitMode || 'calendar') || rmChanged) {
                            profiles[activeProfName].workoutPlan = clonedPlan;
                            profiles[activeProfName].rmBench = currentDraft.rmBench;
                            profiles[activeProfName].rmSquat = currentDraft.rmSquat;
                            profiles[activeProfName].rmDeadlift = currentDraft.rmDeadlift;
                            profiles[activeProfName].selectedWorkoutProgramKey = selectedWorkoutProgramKey || '';
                            profiles[activeProfName].workoutSplitMode = workoutSplitMode || 'calendar';
                            profiles[activeProfName].workoutLockedByAdmin = true;
                            profiles[activeProfName].workoutUpdatedAt = Date.now();
                            profiles[activeProfName].updatedAt = new Date().toISOString();
                            saveProfilesSafe(profiles);
                        }
                    }
                }

                const statusText = document.getElementById('autoSaveStatusText');
                if (statusText) statusText.innerText = `Đã lưu tạm lúc ${currentDraft.lastSavedAt}`;
                if (typeof isCurrentUserCoachOrAdmin === 'function' && isCurrentUserCoachOrAdmin()) {
                    setUnsavedChangesFlag(true);
                }
                updateSavedProfilesBadges();
            } catch (e) {}
        }

        async function restoreWorkingDraftFromLocal() {
            let draft = null;
            if (typeof idbGetItem === 'function') {
                draft = await idbGetItem(DRAFT_STORAGE_KEY);
            }
            if (!draft) {
                const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
                if (raw) {
                    try { draft = JSON.parse(raw); } catch (e) {}
                }
            }
            if (!draft) return;
            try {
                applyStateToScreen(draft);
                if (draft.rmBench && document.getElementById('rmBench')) document.getElementById('rmBench').value = draft.rmBench;
                if (draft.rmSquat && document.getElementById('rmSquat')) document.getElementById('rmSquat').value = draft.rmSquat;
                if (draft.rmDeadlift && document.getElementById('rmDeadlift')) document.getElementById('rmDeadlift').value = draft.rmDeadlift;
                onInjuryChange();
                calculateAll();
                renderDaySelector();
                renderCurrentDayWorkout();
                setUnsavedChangesFlag(false);
            } catch (e) {}
        }

        async function quickSaveCurrentData(fromModal = false) {
            assertPermission('saveProfile');
            if (!isCurrentUserCoachOrAdmin()) {
                showToastNotification('Chức năng Lưu vào Kho dữ liệu chỉ dành riêng cho Huấn luyện viên (Admin / PT)!', '🔒');
                return;
            }
            let name = document.getElementById('clientName').value.trim();
            if (!name) {
                const nowStr = new Date().toLocaleDateString('vi-VN');
                const weightVal = document.getElementById('weight').value || '70';
                name = `Học viên (${weightVal}kg - ${nowStr})`;
                document.getElementById('clientName').value = name;
            }

            const profiles = getProfiles();
            const prevProfile = profiles[name];

            // Bảo vệ phân quyền Multi-PT: PT không được ghi đè hồ sơ của Admin hoặc PT khác
            if (prevProfile && typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(prevProfile, name)) {
                showToastNotification(`⛔ Hồ sơ "${name}" thuộc PT khác — vui lòng đặt tên khác!`, '🔒');
                return;
            }

            const state = collectCurrentScreenState();
            state.clientName = name;
            state.ownerPt = (prevProfile && prevProfile.ownerPt)
                ? prevProfile.ownerPt
                : (isCurrentUserPtOnly() ? currentUser.username : 'cuong8000');
            if (prevProfile && prevProfile.uid && !state.uid) state.uid = prevProfile.uid;
            // 1. Đảm bảo deep-clone weeklyWorkoutPlan vào profiles[clientName].workoutPlan và đóng dấu thời gian cho mọi nhánh thay đổi
            state.workoutPlan = JSON.parse(JSON.stringify(weeklyWorkoutPlan || {}));
            state.rmBench = document.getElementById('rmBench')?.value || 110;
            state.rmSquat = document.getElementById('rmSquat')?.value || 120;
            state.rmDeadlift = document.getElementById('rmDeadlift')?.value || 165;
            state.savedAt = new Date().toLocaleString('vi-VN');

            const detectedSecs = (typeof detectChangedSectionsBetween === 'function')
                ? detectChangedSectionsBetween(prevProfile, state, false)
                : ['nutrition', 'workout', 'weightLogs', 'package'];
            const sectionsToStamp = detectedSecs.length > 0 ? detectedSecs : ['nutrition', 'workout', 'weightLogs', 'package'];
            const stampedState = (typeof stampChangedProfileSections === 'function')
                ? stampChangedProfileSections(prevProfile, state, sectionsToStamp)
                : state;

            const changes = prevProfile ? diffScreenStatesForAudit(prevProfile, stampedState) : ['Khởi tạo mới hồ sơ'];
            profiles[name] = stampedState;
            saveProfilesSafe(profiles);
            saveWorkingDraftToLocal();
            setUnsavedChangesFlag(false);
            recordStudentAuditLog('save_profile', `Lưu cập nhật hồ sơ "${name}"`, { changes });

            // 2. Cập nhật trạng thái hồ sơ đang chọn trong phiên (Admin không lưu khóa tự động khôi phục vào localStorage)
            currentActiveProfileName = name;
            window.currentActiveProfileName = name;
            if (!isAdminAccountSession()) {
                localStorage.setItem('macro_active_profile_v11', name);
                localStorage.setItem('macro_last_active_profile_v11', name);
            }

            // 3. Sau khi gọi updateProfileDropdown(), bắt buộc gán lại document.getElementById('profileList').value = clientName
            updateProfileDropdown();
            const clientName = name;
            if (document.getElementById('profileList')) {
                document.getElementById('profileList').value = clientName;
            }

            // 4. Tự động kiểm tra userAccounts thuộc quyền quản lý: cập nhật đồng bộ assignedProfile = clientName
            let accountsChanged = false;
            if (Array.isArray(userAccounts)) {
                userAccounts.forEach(acc => {
                    if (acc.role === 'member' && (typeof canCurrentUserManageAccount !== 'function' || canCurrentUserManageAccount(acc))) {
                        if (acc.username === name || acc.displayName === name || acc.assignedProfile === name) {
                            if (acc.assignedProfile !== name) {
                                acc.assignedProfile = name;
                                accountsChanged = true;
                            }
                        }
                    }
                });
                if (accountsChanged) {
                    saveUserAccountsSafe();
                    renderAccountsTableUI();
                }
            }

            updateSavedProfilesBadges();
            if (typeof renderAccountsTableUI === 'function') renderAccountsTableUI();

            if (fromModal) renderSavedProfilesManagerList();

            if (cloudEndpointUrl) {
                const pushed = await pushAllDataToCloud(false, {
                    onlyCurrentProfile: true,
                    clientName: name,
                    changedSections: sectionsToStamp
                });
                if (accountsChanged && isCurrentUserCoachOrAdmin()) {
                    await pushAllDataToCloud(false, { onlyAccounts: true });
                }
                if (pushed) {
                    showToastNotification(`Đã lưu hồ sơ "${name}" & đồng bộ Cloud thành công!`, '☁️');
                } else {
                    showToastNotification(`Đã lưu hồ sơ "${name}" trên máy (đang chờ đồng bộ Cloud trong hàng đợi Offline).`, '⏳');
                }
            } else {
                showToastNotification(`Đã lưu hồ sơ "${name}" vào bộ nhớ IndexedDB!`, '💾');
            }
        }

        function updateSavedProfilesBadges() {
            const visible = (typeof getVisibleProfilesForCurrentUser === 'function') ? getVisibleProfilesForCurrentUser() : getProfiles();
            const count = Object.keys(visible).length;
            const badge1 = document.getElementById('savedProfilesCountBadge');
            const badge2 = document.getElementById('modalProfileCount');
            if (badge1) badge1.innerText = count;
            if (badge2) badge2.innerText = count;
        }

        function openDataManagerModal() {
            if (!isCurrentUserCoachOrAdmin()) {
                showToastNotification('Kho dữ liệu và quản lý hồ sơ chỉ dành riêng cho Huấn luyện viên (Admin / PT)!', '🔒');
                return;
            }
            const modal = document.getElementById('dataManagerModal');
            if (!modal) return;
            const currentName = document.getElementById('clientName').value.trim() || 'Chưa đặt tên';
            const w = document.getElementById('weight').value;
            const cal = document.getElementById('targetCalResult').innerText;
            document.getElementById('modalCurrentDraftInfo').innerHTML = `<strong>${currentName}</strong> • Cân nặng: <strong>${w}kg</strong> • Mục tiêu: <strong>${cal} kcal</strong>`;
            renderSavedProfilesManagerList();
            updateSavedProfilesBadges();
            modal.classList.remove('hidden');
        }

        function closeDataManagerModal() {
            document.getElementById('dataManagerModal')?.classList.add('hidden');
        }

        function renderSavedProfilesManagerList() {
            const container = document.getElementById('savedProfilesManagerList');
            if (!container) return;
            const profiles = (typeof getVisibleProfilesForCurrentUser === 'function') ? getVisibleProfilesForCurrentUser() : getProfiles();
            const keys = Object.keys(profiles);
            const isSuperAdmin = (typeof isCurrentUserSuperAdmin === 'function') ? isCurrentUserSuperAdmin() : false;
            container.innerHTML = '';

            if (keys.length === 0) {
                container.innerHTML = `<div class="p-6 text-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200 italic">Hiện chưa có hồ sơ học viên nào do bạn tạo.</div>`;
                return;
            }

            keys.forEach(pName => {
                const p = profiles[pName];
                const savedTime = p.savedAt ? ` • Lưu lúc: ${p.savedAt}` : '';
                const injCount = Array.isArray(p.selectedInjuries) ? p.selectedInjuries.length : 0;
                const ownerBadge = (isSuperAdmin && p.ownerPt && p.ownerPt !== 'cuong8000')
                    ? `<span class="bg-sky-50 text-sky-700 border border-sky-200 text-[10px] px-1.5 py-0.5 rounded font-bold">🏋️ PT: ${escapeHtmlVi(p.ownerPt)}</span>`
                    : '';

                const row = document.createElement('div');
                row.className = 'flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 hover:bg-zinc-50 border border-slate-200 transition';
                row.innerHTML = `
                    <div>
                        <div class="font-bold text-slate-800 text-xs flex flex-wrap items-center gap-1.5">
                            <span>👤 ${escapeHtmlVi(pName)}</span>
                            ${ownerBadge}
                            ${injCount > 0 ? `<span class="bg-zinc-100 text-black text-[10px] px-1.5 py-0.5 rounded font-bold">🩺 ${injCount} bệnh lý</span>` : ''}
                        </div>
                        <div class="text-[11px] text-slate-500 mt-0.5">
                            Hiện tại: <strong>${p.weight || 72}kg</strong> ➔ Mục tiêu: <strong>${p.targetWeight || 68}kg</strong>${savedTime}
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button onclick="loadProfileFromManager(${JSON.stringify(pName).replace(/"/g, '&quot;')})" class="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg transition">
                            📂 Nạp dữ liệu
                        </button>
                        <button onclick="openConfirmModal('delete_single_profile', ${JSON.stringify(pName).replace(/"/g, '&quot;')})" class="px-2.5 py-1.5 bg-zinc-50 hover:bg-zinc-100 text-zinc-900 border border-zinc-200 font-bold rounded-lg transition">
                            🗑️ Xóa
                        </button>
                    </div>
                `;
                container.appendChild(row);
            });
        }

        function loadProfileFromManager(pName) {
            if (!isCurrentUserCoachOrAdmin()) {
                showToastNotification('Học viên không có quyền xem hoặc tải hồ sơ học viên khác!', '🔒');
                return;
            }
            const targetProf = getProfiles()[pName];
            if (targetProf && typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(targetProf, pName)) {
                showToastNotification('⛔ Bạn không có quyền truy cập hồ sơ học viên của PT khác!', '🔒');
                return;
            }
            document.getElementById('profileList').value = pName;
            loadSelectedProfile();
            saveWorkingDraftToLocal();
            setUnsavedChangesFlag(false);
            closeDataManagerModal();
            showToastNotification(`Đã nạp dữ liệu hồ sơ "${pName}"!`, '📂');
        }

        function openConfirmModal(actionType, targetKey = null) {
            const superAdminOnlyConfirm = ['delete_all_profiles', 'factory_reset', 'clear_audit_logs'];
            const coachAllowedConfirm = ['delete_single_profile', 'reset_form', 'clear_account_password', 'delete_user_account'];

            if (superAdminOnlyConfirm.includes(actionType)) {
                if (!isCurrentUserSuperAdmin()) {
                    showToastNotification('⛔ Thao tác hệ thống này chỉ dành riêng cho Quản trị viên tổng (Admin)!', '🔒');
                    return;
                }
            } else if (coachAllowedConfirm.includes(actionType)) {
                if (!isCurrentUserCoachOrAdmin()) {
                    showToastNotification('Thao tác quản lý dữ liệu này chỉ dành riêng cho Huấn luyện viên (Admin / PT)!', '🔒');
                    return;
                }
            }
            pendingConfirmAction = actionType;
            pendingConfirmTarget = targetKey;

            const modal = document.getElementById('customConfirmModal');
            const titleEl = document.getElementById('confirmModalTitle');
            const descEl = document.getElementById('confirmModalDesc');
            const btnExec = document.getElementById('btnConfirmModalExecute');

            if (actionType === 'reset_form') {
                titleEl.innerText = '🧹 Làm mới (Xóa trắng) dữ liệu trên màn hình?';
                descEl.innerText = 'Các chỉ số đang nhập trên màn hình sẽ quay về mặc định ban đầu.';
                btnExec.innerText = 'Làm mới ngay';
            } else if (actionType === 'delete_single_profile') {
                titleEl.innerText = `🗑️ Xóa hồ sơ "${targetKey}"?`;
                descEl.innerText = `Hồ sơ của "${targetKey}" sẽ bị xóa khỏi danh sách đã lưu.`;
                btnExec.innerText = 'Xóa hồ sơ này';
            } else if (actionType === 'delete_all_profiles') {
                titleEl.innerText = '🗑️ Xóa TẤT CẢ hồ sơ học viên đã lưu?';
                descEl.innerText = 'Toàn bộ danh sách hồ sơ học viên trong kho lưu trữ sẽ bị xóa sạch.';
                btnExec.innerText = 'Xóa tất cả hồ sơ';
            } else if (actionType === 'factory_reset') {
                titleEl.innerText = '⚠️ Khôi phục cài đặt gốc?';
                descEl.innerText = 'Xóa toàn bộ Hồ sơ học viên, Nhật ký cân nặng và Bản nháp hiện tại.';
                btnExec.innerText = 'Xóa sạch & Reset';
            } else if (actionType === 'clear_audit_logs') {
                titleEl.innerText = '🗑️ Xóa toàn bộ Nhật ký chỉnh sửa?';
                descEl.innerText = 'Toàn bộ lịch sử chỉnh sửa dữ liệu học viên trên máy sẽ bị xóa sạch.';
                btnExec.innerText = 'Xóa nhật ký';
            } else if (actionType === 'clear_account_password') {
                const acc = userAccounts[targetKey];
                const uLabel = acc ? `${acc.displayName || acc.username} (${acc.username})` : `#${targetKey}`;
                titleEl.innerText = `🧹 Xóa mật khẩu tài khoản "${uLabel}"?`;
                descEl.innerText = 'Mật khẩu cục bộ sẽ bị xóa trống (tài khoản sẽ tạm khóa đăng nhập cho đến khi bạn dùng nút 🔑 Sửa MK để cấp mật khẩu mới).';
                btnExec.innerText = 'Xóa mật khẩu';
            } else if (actionType === 'delete_user_account') {
                const acc = userAccounts[targetKey];
                const uLabel = acc ? `${acc.displayName || acc.username} (${acc.username})` : `#${targetKey}`;
                titleEl.innerText = `🗑️ Xóa vĩnh viễn tài khoản "${uLabel}"?`;
                descEl.innerText = 'Tài khoản đăng nhập này sẽ bị xóa khỏi danh sách (hồ sơ bài tập & dinh dưỡng của học viên vẫn được giữ nguyên trong Kho hồ sơ).';
                btnExec.innerText = 'Xóa tài khoản';
            }

            btnExec.onclick = executeConfirmedAction;
            modal.classList.remove('hidden');
        }

        function closeConfirmModal() {
            document.getElementById('customConfirmModal')?.classList.add('hidden');
            pendingConfirmAction = null;
            pendingConfirmTarget = null;
        }

        async function executeConfirmedAction() {
            const action = pendingConfirmAction;
            const target = pendingConfirmTarget;
            closeConfirmModal();

            const superAdminOnlyConfirm = ['delete_all_profiles', 'factory_reset', 'clear_audit_logs'];
            const coachAllowedConfirm = ['delete_single_profile', 'reset_form', 'clear_account_password', 'delete_user_account'];

            if (superAdminOnlyConfirm.includes(action)) {
                if (!isCurrentUserSuperAdmin()) {
                    showToastNotification('⛔ Chỉ Quản trị viên tổng (Admin) mới có quyền thực hiện thao tác này!', '⛔');
                    return;
                }
            } else if (coachAllowedConfirm.includes(action)) {
                if (!isCurrentUserCoachOrAdmin()) {
                    showToastNotification('Bạn không có quyền thực hiện thay đổi hoặc xóa Kho dữ liệu!', '⛔');
                    return;
                }
            }

            if (action === 'clear_audit_logs') {
                studentAuditLogs = [];
                localStorage.removeItem(STUDENT_AUDIT_LOG_KEY);
                renderAuditLogsUI();
                showToastNotification('Đã xóa sạch nhật ký lịch sử chỉnh sửa!', '🗑️');
                return;
            }

            if (action === 'clear_account_password' && target !== null && target !== undefined) {
                const acc = userAccounts[target];
                if (!acc) return;
                if (acc.username === 'cuong8000') {
                    showToastNotification('⛔ Không thể xóa mật khẩu Admin gốc — hãy dùng 🔑 Sửa MK!', '🔒');
                    return;
                }
                if (typeof canCurrentUserManageAccount === 'function' && !canCurrentUserManageAccount(acc)) {
                    showToastNotification('⛔ Bạn không có quyền xóa mật khẩu tài khoản này!', '🔒');
                    return;
                }
                acc.password = '';
                acc.passwordCleared = true;
                acc.passwordUpdatedAt = Date.now();
                _revealedAccountPasswordIdx.delete(target);
                saveUserAccountsSafe();
                renderAccountsTableUI();
                if (cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                    await pushAllDataToCloud(false, { onlyAccounts: true });
                }
                showToastNotification(`🧹 Đã xóa mật khẩu của "${acc.username}" (tài khoản tạm khóa cho tới khi cấp MK mới)!`, '🔒');
                return;
            }

            if (action === 'delete_user_account' && target !== null && target !== undefined) {
                const acc = userAccounts[target];
                if (!acc) return;
                if (acc.username === 'cuong8000') {
                    showToastNotification('⛔ Không thể xóa tài khoản Admin gốc!', '🔒');
                    return;
                }
                if (typeof canCurrentUserManageAccount === 'function' && !canCurrentUserManageAccount(acc)) {
                    showToastNotification('⛔ Bạn không có quyền xóa tài khoản này!', '🔒');
                    return;
                }
                const removedUsername = acc.username;
                userAccounts.splice(target, 1);
                _revealedAccountPasswordIdx.clear();
                saveUserAccountsSafe();
                renderAccountsTableUI();
                if (cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                    await pushAllDataToCloud(false, {
                        onlyAccounts: true,
                        allowAccountDeletion: true,
                        deletedUsernames: [removedUsername]
                    });
                }
                showToastNotification(`🗑️ Đã xóa tài khoản "${removedUsername}"!`, '✅');
                return;
            }

            if (action === 'reset_form') {
                document.getElementById('clientName').value = '';
                document.getElementById('profileList').value = '';
                selectedInjuries = [];
                document.getElementById('clinicalNotes').value = '';
                currentWeightLogs = [];
                initDefaultWorkoutPlan();
                localStorage.removeItem(DRAFT_STORAGE_KEY);
                if (typeof idbSetItem === 'function') idbSetItem(DRAFT_STORAGE_KEY, null);
                onInjuryChange();
                calculateAll();
                renderDaySelector();
                renderCurrentDayWorkout();
                showToastNotification('Đã làm mới toàn bộ form nhập liệu!', '🧹');
            } else if (action === 'delete_single_profile' && target) {
                const profiles = getProfiles();
                if (profiles[target] && typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(profiles[target], target)) {
                    showToastNotification('⛔ Bạn chỉ được xóa hồ sơ học viên do mình tạo!', '🔒');
                    return;
                }
                const targetUid = resolveUidForClientProfile(target);
                delete profiles[target];
                saveProfilesSafe(profiles, { immediateIdb: true });
                if (typeof deleteClientPhotosFromIdb === 'function') {
                    deleteClientPhotosFromIdb(target).catch(() => {});
                }
                updateProfileDropdown();
                renderAccountsTableUI();
                renderSavedProfilesManagerList();
                updateSavedProfilesBadges();
                if (cloudEndpointUrl) {
                    try {
                        const targetProfileUrl = formatCloudProfileBranchUrl(cloudEndpointUrl, target);
                        if (targetProfileUrl) await fetch(targetProfileUrl, { method: 'DELETE' });
                        if (targetUid) {
                            const targetUserUrl = formatCloudUserUidBranchUrl(cloudEndpointUrl, targetUid);
                            if (targetUserUrl) await fetch(targetUserUrl, { method: 'DELETE' });
                        }
                    } catch (eDel) { console.warn('Cloud delete profile branch error:', eDel); }
                }
                showToastNotification(`Đã xóa hồ sơ "${target}" và ảnh liên quan trên máy & Cloud!`, '🗑️');
            } else if (action === 'delete_all_profiles') {
                saveProfilesSafe({}, { immediateIdb: true });
                if (typeof clearAllClientPhotosFromIdb === 'function') {
                    clearAllClientPhotosFromIdb().catch(() => {});
                }
                updateProfileDropdown();
                renderAccountsTableUI();
                renderSavedProfilesManagerList();
                updateSavedProfilesBadges();
                if (cloudEndpointUrl) await pushAllDataToCloud(false, { onlyProfilesReplace: true, profilesPayload: {} });
                showToastNotification('Đã xóa toàn bộ danh sách hồ sơ học viên và kho ảnh liên quan!', '🗑️');
            } else if (action === 'factory_reset') {
                saveProfilesSafe({}, { immediateIdb: true });
                if (typeof clearAllClientPhotosFromIdb === 'function') {
                    clearAllClientPhotosFromIdb().catch(() => {});
                }
                localStorage.removeItem('macro_profiles_v11');
                localStorage.removeItem('macro_prices_v11');
                localStorage.removeItem(DRAFT_STORAGE_KEY);
                if (typeof idbDeleteItem === 'function') idbDeleteItem(DRAFT_STORAGE_KEY);
                else if (typeof idbSetItem === 'function') idbSetItem(DRAFT_STORAGE_KEY, null);
                initPrices();
                initDefaultWorkoutPlan();
                selectedInjuries = [];
                currentWeightLogs = [];
                document.getElementById('clientName').value = '';
                updateProfileDropdown();
                onInjuryChange();
                calculateAll();
                renderDaySelector();
                renderCurrentDayWorkout();
                closeDataManagerModal();
                showToastNotification('Đã đưa ứng dụng về mặc định!', '⚠️');
            }
        }

        function copyAdminUidForRules() {
            const uid = currentUser?.uid || 'admin_uid';
            copyTextSafe(uid, `Đã sao chép Admin UID (${uid})!`);
        }

        function copyFirebaseSecurityRulesJson() {
            const rulesEl = document.getElementById('firebaseSecurityRulesCodeBlock');
            if (!rulesEl) return;
            copyTextSafe(rulesEl.innerText, 'Đã sao chép mã Firebase Security Rules chuẩn (/users/{uid})!');
        }

        // =========================================================================
        // TÍNH NĂNG PHÒNG TẬP (GYM COMPANION): REST TIMER, SET CHECKLIST & VIDEO/GIF
        // =========================================================================
        let restTimerInterval = null;
        let restTimerTotalSeconds = 90;
        let restTimerRemainingSeconds = 90;
        let restEndTime = 0;
        let restPausedRemainingMs = 0;
        let restTimerPaused = false;
        let audioCtxInstance = null;
        let isRestTimerSoundEnabled = localStorage.getItem('macro_timer_sound_v12') !== 'false';
        let lastPlayedCountdownTickSecond = null;

        function updateRestTimerSoundToggleUI() {
            const icon = isRestTimerSoundEnabled ? '🔊' : '🔇';
            const btn1 = document.getElementById('btnRestTimerSoundToggle');
            const btn2 = document.getElementById('btnFocusInlineSoundToggle');
            [btn1, btn2].forEach(btn => {
                if (!btn) return;
                btn.innerText = icon;
                if (isRestTimerSoundEnabled) {
                    btn.classList.remove('text-slate-400', 'opacity-70');
                    btn.classList.add('text-zinc-500');
                } else {
                    btn.classList.remove('text-zinc-500');
                    btn.classList.add('text-slate-400', 'opacity-70');
                }
            });
        }

        function toggleRestTimerSound() {
            isRestTimerSoundEnabled = !isRestTimerSoundEnabled;
            localStorage.setItem('macro_timer_sound_v12', isRestTimerSoundEnabled ? 'true' : 'false');
            updateRestTimerSoundToggleUI();
            if (isRestTimerSoundEnabled) {
                playRestTimerCountdownTick(1);
                showToastNotification('🔊 Đã bật âm thanh đếm ngược & chuông báo hết giờ nghỉ!', '🔊');
            } else {
                showToastNotification('🔇 Đã tắt âm thanh đồng hồ nghỉ (vẫn giữ rung phản hồi).', '🔇');
            }
        }

        function ensureWebAudioContext() {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return null;
            if (!audioCtxInstance) audioCtxInstance = new AudioContextClass();
            if (audioCtxInstance.state === 'suspended') {
                audioCtxInstance.resume().catch(() => {});
            }
            return audioCtxInstance;
        }

        function playRestTimerCountdownTick(secRemaining) {
            if (!isRestTimerSoundEnabled) return;
            try {
                const ctx = ensureWebAudioContext();
                if (!ctx) return;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                // Tiếng tick nhẹ ở 3 giây cuối (3 -> 587Hz, 2 -> 659Hz, 1 -> 784Hz)
                const freqMap = { 3: 587.33, 2: 659.25, 1: 783.99 };
                const freq = freqMap[secRemaining] || 660;
                osc.frequency.setValueAtTime(freq, ctx.currentTime);
                gain.gain.setValueAtTime(0.18, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + 0.09);
            } catch (e) {}
        }

        function playRestTimerAlarmSound() {
            try {
                // Phản hồi xúc giác Haptics chuẩn [200ms rung, 100ms nghỉ, 200ms rung] khi hết giờ nghỉ
                if (typeof navigator !== 'undefined' && navigator.vibrate) {
                    navigator.vibrate([200, 100, 200]);
                }
                if (!isRestTimerSoundEnabled) return;
                const ctx = ensureWebAudioContext();
                if (!ctx) return;

                const playBellTone = (freq, startOffset, duration, peakGain = 0.35) => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
                    gain.gain.setValueAtTime(peakGain, ctx.currentTime + startOffset);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(ctx.currentTime + startOffset);
                    osc.stop(ctx.currentTime + startOffset + duration);
                };
                // Tiếng chuông báo hoàn thành (Chime hợp âm C6 - E6 - G6 vang rõ khi về 00:00)
                playBellTone(880, 0, 0.14, 0.32);
                playBellTone(1046.5, 0.15, 0.14, 0.34);
                playBellTone(1318.5, 0.30, 0.38, 0.38);
            } catch (e) {}
        }

        function formatTimerMMSS(sec) {
            const s = Math.max(0, Math.floor(sec));
            const m = Math.floor(s / 60);
            const r = s % 60;
            return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
        }

        function updateRestTimerUI() {
            const disp = document.getElementById('restTimerCountdownDisplay');
            const bar = document.getElementById('restTimerProgressBar');
            const focusDisp = document.getElementById('focusInlineTimerDisplay');
            const focusBar = document.getElementById('focusInlineTimerProgressBar');
            const miniVal = document.getElementById('floatingMiniTimerValue');
            const timeStr = formatTimerMMSS(restTimerRemainingSeconds);
            const pct = restTimerTotalSeconds > 0 ? Math.max(0, Math.min(100, (restTimerRemainingSeconds / restTimerTotalSeconds) * 100)) : 0;

            if (disp) disp.innerText = timeStr;
            if (bar) bar.style.width = pct + '%';
            if (focusDisp) focusDisp.innerText = timeStr;
            if (focusBar) focusBar.style.width = pct + '%';
            if (miniVal) miniVal.innerText = timeStr;
            updateRestTimerSoundToggleUI();
        }

        function startRestTimer(seconds, exName = '') {
            const sec = parseInt(seconds) || 60;
            if (sec <= 0) {
                showToastNotification('Bài tập này nối tiếp (Superset/Tri-set 0s nghỉ)!', '🔥');
                return;
            }
            clearInterval(restTimerInterval);
            restTimerTotalSeconds = sec;
            restTimerRemainingSeconds = sec;
            restEndTime = Date.now() + sec * 1000;
            restPausedRemainingMs = sec * 1000;
            restTimerPaused = false;
            lastPlayedCountdownTickSecond = null;

            const focusOverlay = document.getElementById('gymFocusModeOverlay');
            const isFocusOpen = focusOverlay && !focusOverlay.classList.contains('hidden');

            const widget = document.getElementById('gymRestTimerWidget');
            const label = document.getElementById('restTimerExerciseLabel');
            const pauseBtn = document.getElementById('btnTogglePauseRestTimer');
            const focusStatus = document.getElementById('focusInlineTimerStatusText');
            const focusPauseBtn = document.getElementById('btnFocusInlinePauseTimer');

            if (widget && !isFocusOpen) widget.classList.remove('hidden');
            if (label) label.innerText = exName ? `Nghỉ sau: ${exName}` : 'Đang nghỉ phục hồi cơ bắp...';
            if (pauseBtn) pauseBtn.innerText = 'Tạm dừng';
            if (focusStatus) focusStatus.innerText = exName ? `⏱️ Đang nghỉ: ${exName}` : `⏱️ Đang đếm ngược ${sec}s...`;
            if (focusPauseBtn) focusPauseBtn.innerText = '⏸ Tạm dừng';

            updateRestTimerUI();
            if (typeof updateFloatingDockManager === 'function') updateFloatingDockManager();

            if (restTimerInterval) {
                clearInterval(restTimerInterval);
                restTimerInterval = null;
            }
            restTimerInterval = setInterval(() => {
                if (restTimerPaused) return;
                const remainingMs = restEndTime - Date.now();
                restTimerRemainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));

                // Tạm dừng cập nhật DOM thừa khi tab trình duyệt đang bị ẩn để tiết kiệm pin/CPU di động
                if (document.visibilityState === 'hidden' && restTimerRemainingSeconds > 0) {
                    return;
                }
                updateRestTimerUI();

                // Đếm ngược âm thanh + rung nhẹ ở 3 giây cuối (3 - 2 - 1)
                if (restTimerRemainingSeconds >= 1 && restTimerRemainingSeconds <= 3 && lastPlayedCountdownTickSecond !== restTimerRemainingSeconds) {
                    lastPlayedCountdownTickSecond = restTimerRemainingSeconds;
                    playRestTimerCountdownTick(restTimerRemainingSeconds);
                    try { if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(35); } catch (e) {}
                }

                if (restTimerRemainingSeconds <= 0) {
                    clearInterval(restTimerInterval);
                    restTimerInterval = null;
                    lastPlayedCountdownTickSecond = null;
                    playRestTimerAlarmSound();
                    try { if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate([180, 90, 180, 90, 260]); } catch (e) {}
                    showToastNotification('⏰ HẾT GIỜ NGHỈ! Chuẩn bị vào hiệp tiếp theo!', '🔔');
                    const disp = document.getElementById('restTimerCountdownDisplay');
                    const focusDisp = document.getElementById('focusInlineTimerDisplay');
                    if (disp) disp.innerText = 'VÀO HIỆP!';
                    if (focusDisp) focusDisp.innerText = 'VÀO HIỆP!';
                    if (focusStatus) focusStatus.innerText = '🔥 HẾT GIỜ NGHỈ! Sẵn sàng vào hiệp tiếp theo!';
                }
            }, 200);
        }

        function adjustRestTimer(deltaSec) {
            if (restTimerPaused) {
                restPausedRemainingMs = Math.max(0, restPausedRemainingMs + deltaSec * 1000);
                restTimerRemainingSeconds = Math.max(0, Math.ceil(restPausedRemainingMs / 1000));
            } else if (restTimerInterval) {
                restEndTime = Math.max(Date.now(), restEndTime + deltaSec * 1000);
                restTimerRemainingSeconds = Math.max(0, Math.ceil((restEndTime - Date.now()) / 1000));
            } else {
                restTimerRemainingSeconds = Math.max(0, restTimerRemainingSeconds + deltaSec);
            }
            restTimerTotalSeconds = Math.max(restTimerTotalSeconds, restTimerRemainingSeconds);
            lastPlayedCountdownTickSecond = null;
            updateRestTimerUI();
        }

        function togglePauseRestTimer() {
            restTimerPaused = !restTimerPaused;
            if (restTimerPaused) {
                restPausedRemainingMs = Math.max(0, restEndTime - Date.now());
            } else {
                restEndTime = Date.now() + restPausedRemainingMs;
            }
            const btn = document.getElementById('btnTogglePauseRestTimer');
            const focusBtn = document.getElementById('btnFocusInlinePauseTimer');
            if (btn) btn.innerText = restTimerPaused ? 'Tiếp tục' : 'Tạm dừng';
            if (focusBtn) focusBtn.innerText = restTimerPaused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
        }

        function skipRestTimer() {
            clearInterval(restTimerInterval);
            restTimerInterval = null;
            restEndTime = 0;
            lastPlayedCountdownTickSecond = null;
            closeRestTimer();
            const focusStatus = document.getElementById('focusInlineTimerStatusText');
            const focusDisp = document.getElementById('focusInlineTimerDisplay');
            const focusBar = document.getElementById('focusInlineTimerProgressBar');
            if (focusStatus) focusStatus.innerText = 'Đã kết thúc nghỉ • Sẵn sàng vào hiệp mới!';
            if (focusDisp) focusDisp.innerText = formatTimerMMSS(restTimerTotalSeconds || 90);
            if (focusBar) focusBar.style.width = '100%';
            showToastNotification('Đã kết thúc nghỉ, sẵn sàng vào hiệp mới!', '💪');
        }

        function closeRestTimer() {
            clearInterval(restTimerInterval);
            restTimerInterval = null;
            lastPlayedCountdownTickSecond = null;
            document.getElementById('gymRestTimerWidget')?.classList.add('hidden');
            if (typeof updateFloatingDockManager === 'function') updateFloatingDockManager();
        }

        let workoutSessionHistory = [];
        let exercisePrRecords = {};
        let isDeloadWeek = false;
        let isExpressWorkoutMode = false;
        let exerciseSetupNotes = {};

        function getDeloadEffectiveSets(rawSets) {
            const s = Math.max(0, parseInt(rawSets) || 0);
            if (s === 0) return 0;
            let eff = s;
            if (isDeloadWeek) eff = Math.max(1, Math.round(eff * 0.6));
            if (isExpressWorkoutMode) eff = Math.min(2, eff);
            return eff;
        }

        function getEffectiveRestSeconds(rawRest, isSupersetA1 = false) {
            if (isSupersetA1) return 0;
            const r = Math.max(0, parseInt(rawRest) || 60);
            if (isExpressWorkoutMode) return Math.min(60, r);
            return r;
        }

        function estimateWorkoutDurationMinutes(items) {
            if (!Array.isArray(items) || items.length === 0) return 0;
            let totalSec = 5 * 60; // 5 phút khởi động chuẩn
            items.forEach((ex, idx) => {
                const effSets = getDeloadEffectiveSets(ex.sets);
                const isSupersetA1 = !!(ex.linkedWithNext && idx < items.length - 1);
                const effRest = getEffectiveRestSeconds(ex.rest || 60, isSupersetA1);
                // Kiểm tra bài Cardio (VD: "20-30 phút")
                const repStr = String(ex.reps || '').toLowerCase();
                const minMatch = repStr.match(/(\d+)\s*(?:-\s*(\d+))?\s*(?:phút|p\b|min)/i);
                if (minMatch) {
                    const mins = minMatch[2] ? Math.round((parseInt(minMatch[1]) + parseInt(minMatch[2])) / 2) : parseInt(minMatch[1]);
                    totalSec += Math.max(5, mins) * 60;
                } else {
                    // Mỗi hiệp ~45 giây thực hiện + thời gian nghỉ + 30s chuyển bài
                    totalSec += effSets * (45 + effRest) + 30;
                }
            });
            return Math.max(10, Math.round(totalSec / 60));
        }

        function getExerciseSetupNote(ex) {
            if (!ex) return '';
            const key = String(ex.id || ex.name || '').trim();
            if (!key) return '';
            if (exerciseSetupNotes && typeof exerciseSetupNotes[key] === 'string') {
                return exerciseSetupNotes[key];
            }
            return ex.setupNote || '';
        }

        function setExerciseSetupNote(ex, noteText) {
            if (!ex) return;
            const key = String(ex.id || ex.name || '').trim();
            if (!key) return;
            if (!exerciseSetupNotes || typeof exerciseSetupNotes !== 'object') exerciseSetupNotes = {};
            const cleaned = String(noteText || '').trim();
            if (cleaned) {
                exerciseSetupNotes[key] = cleaned;
                ex.setupNote = cleaned;
            } else {
                delete exerciseSetupNotes[key];
                delete ex.setupNote;
            }
            saveWorkingDraftToLocal();
        }

        function renderExpressWorkoutModeUI() {
            const btn = document.getElementById('btnToggleExpressWorkoutMode');
            const banner = document.getElementById('expressWorkoutActiveBanner');
            if (btn) {
                if (isExpressWorkoutMode) {
                    btn.className = 'px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white border border-orange-600 text-xs font-extrabold rounded-lg transition flex items-center gap-1 shadow-md';
                    btn.innerHTML = '<span>⚡ Tập nhanh 30p (Express): ĐANG BẬT</span>';
                } else {
                    btn.className = 'px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-extrabold rounded-lg transition flex items-center gap-1 shadow-sm';
                    btn.innerHTML = '<span>⚡ Tập nhanh 30p (Express): TẮT</span>';
                }
            }
            if (banner) {
                banner.classList.toggle('hidden', !isExpressWorkoutMode);
            }
        }

        function toggleExpressWorkoutMode() {
            isExpressWorkoutMode = !isExpressWorkoutMode;
            renderExpressWorkoutModeUI();
            renderCurrentDayWorkout();
            if (typeof renderDaySelector === 'function') renderDaySelector();
            saveWorkingDraftToLocal();
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            const estMin = estimateWorkoutDurationMinutes(plan?.items || []);
            if (isExpressWorkoutMode) {
                showToastNotification(`⚡ Đã BẬT Tập nhanh 30p (Express): Rút tối đa 2 hiệp/bài & nghỉ 60s (Dự kiến ~${estMin} phút — giữ nguyên lịch gốc)!`, '⚡');
            } else {
                showToastNotification(`🏋️ Đã TẮT Chế độ Express: Khôi phục đầy đủ số hiệp & thời gian nghỉ chuẩn (~${estMin} phút)!`, '💪');
            }
        }

        function getDeloadReducedWeight(weightVal) {
            const w = parseFloat(weightVal) || 0;
            if (w <= 0) return 0;
            if (!isDeloadWeek) return w;
            return +(Math.round((w * 0.85) * 2) / 2).toFixed(1);
        }

        function renderDeloadModeUI() {
            const btn = document.getElementById('btnToggleDeloadWeek');
            const banner = document.getElementById('deloadWeekActiveBanner');
            if (btn) {
                if (isDeloadWeek) {
                    btn.className = 'px-3 py-1.5 bg-zinc-900 hover:bg-black text-white border border-zinc-900 text-xs font-extrabold rounded-lg transition flex items-center gap-1 shadow-md';
                    btn.innerHTML = '<span>🌿 Tuần Giảm Tải (Deload): ĐANG BẬT</span>';
                } else {
                    btn.className = 'px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 text-black border border-zinc-300 text-xs font-extrabold rounded-lg transition flex items-center gap-1 shadow-sm';
                    btn.innerHTML = '<span>🌿 Tuần Giảm Tải (Deload): TẮT</span>';
                }
            }
            if (banner) {
                banner.classList.toggle('hidden', !isDeloadWeek);
            }
        }

        function toggleDeloadWeekMode() {
            isDeloadWeek = !isDeloadWeek;
            renderDeloadModeUI();
            renderCurrentDayWorkout();
            if (typeof renderDaySelector === 'function') renderDaySelector();
            if (typeof renderMesocycleTrackerUI === 'function') renderMesocycleTrackerUI();
            saveWorkingDraftToLocal();
            if (isDeloadWeek) {
                showToastNotification('🌿 Đã BẬT Chế độ Tuần Giảm Tải (Deload Week): Tự động nhân Sets × 0.6, giảm 15% mức tạ gợi ý & gắn nhãn RPE 6!', '🌿');
            } else {
                showToastNotification('🏋️ Đã TẮT Chế độ Deload: Khôi phục 100% số hiệp và mức tạ của lịch tập chính!', '💪');
            }
        }


        function extractSuggestedWeightFromNote(ex) {
            if (ex && ex.note) {
                const m = String(ex.note).match(/(\d+(?:\.\d+)?)\s*kg/i);
                if (m) return parseFloat(m[1]);
            }
            if (typeof calculateExerciseWeightFrom1RM === 'function') {
                const res = calculateExerciseWeightFrom1RM(ex);
                if (res && res.weightKg > 0) return res.weightKg;
            }
            return 0;
        }

        function ensureExerciseSetLogs(ex) {
            const numSets = Math.max(1, parseInt(ex.sets) || 3);
            if (!Array.isArray(ex.setLogs)) ex.setLogs = [];
            const defaultReps = String(ex.reps || '10').split('-')[0].replace(/[^0-9]/g, '') || '10';
            const fallbackW = extractSuggestedWeightFromNote(ex);
            while (ex.setLogs.length < numSets) {
                ex.setLogs.push({
                    done: false,
                    weight: fallbackW > 0 ? String(fallbackW) : '',
                    reps: defaultReps,
                    setType: 'S'
                });
            }
            if (ex.setLogs.length > numSets) {
                ex.setLogs = ex.setLogs.slice(0, numSets);
            }
            ex.setLogs.forEach(s => {
                if (s && !['S', 'W', 'D', 'F'].includes(s.setType)) s.setType = 'S';
            });
            return ex.setLogs;
        }

        function getExerciseOverloadHint(ex) {
            const key = ex.id || ex.name;
            const rec = exercisePrRecords[key] || exercisePrRecords[ex.name];
            if (rec && rec.lastWeight > 0) {
                if (isDeloadWeek) {
                    const deloadW = getDeloadReducedWeight(rec.lastWeight);
                    return {
                        hasHistory: true,
                        lastWeight: deloadW,
                        rawLastWeight: rec.lastWeight,
                        lastReps: rec.lastReps,
                        bestWeight: rec.bestWeight || rec.lastWeight,
                        best1RM: rec.best1RM || Math.round(rec.lastWeight * (1 + (rec.lastReps || 8) / 30)),
                        nextWeight: deloadW,
                        nextReps: rec.lastReps,
                        badgeHtml: `<span class="inline-flex flex-wrap items-center gap-1.5 text-[10px] bg-zinc-50 text-black border border-zinc-300 px-2 py-0.5 rounded-md font-semibold">
                            <span class="bg-zinc-900 text-white px-1.5 py-0.2 rounded font-extrabold">🌿 Deload RPE 6</span>
                            <span>Giảm 15% tạ: <strong class="text-black ">${deloadW}kg × ${rec.lastReps}</strong> <span class="text-slate-500 ">(Chuẩn buổi trước: ${rec.lastWeight}kg)</span></span>
                        </span>`
                    };
                }
                const nextW = +(rec.lastWeight + 2.5).toFixed(1);
                const nextR = (parseInt(rec.lastReps) || 8) + 1;
                return {
                    hasHistory: true,
                    lastWeight: rec.lastWeight,
                    lastReps: rec.lastReps,
                    bestWeight: rec.bestWeight || rec.lastWeight,
                    best1RM: rec.best1RM || Math.round(rec.lastWeight * (1 + (rec.lastReps || 8) / 30)),
                    nextWeight: nextW,
                    nextReps: rec.lastReps,
                    badgeHtml: `<span class="inline-flex flex-wrap items-center gap-1.5 text-[10px] bg-zinc-50 text-black border border-zinc-200 px-2 py-0.5 rounded-md font-semibold">
                        <span>⏮️ Buổi trước: <strong class="text-black ">${rec.lastWeight}kg × ${rec.lastReps}</strong></span>
                        <span class="text-zinc-500">•</span>
                        <span class="text-black font-bold">🎯 Gợi ý tăng tải: <strong>${nextW}kg × ${rec.lastReps}</strong> hoặc <strong>${rec.lastWeight}kg × ${nextR}</strong></span>
                    </span>`
                };
            }
            const estW = extractSuggestedWeightFromNote(ex);
            const baseR = String(ex.reps || '10').split('-')[0].replace(/[^0-9]/g, '') || '10';
            if (estW > 0) {
                if (isDeloadWeek) {
                    const deloadEstW = getDeloadReducedWeight(estW);
                    return {
                        hasHistory: false,
                        lastWeight: deloadEstW,
                        rawLastWeight: estW,
                        lastReps: baseR,
                        nextWeight: deloadEstW,
                        nextReps: baseR,
                        badgeHtml: `<span class="inline-flex flex-wrap items-center gap-1.5 text-[10px] bg-zinc-50 text-black border border-zinc-300 px-2 py-0.5 rounded-md font-semibold">
                            <span class="bg-zinc-900 text-white px-1.5 py-0.2 rounded font-extrabold">🌿 Deload RPE 6</span>
                            <span>Mức tạ gợi ý (-15%): <strong>~${deloadEstW}kg × ${ex.reps}</strong> <span class="text-slate-500">(Gốc: ~${estW}kg)</span></span>
                        </span>`
                    };
                }
                return {
                    hasHistory: false,
                    lastWeight: estW,
                    lastReps: baseR,
                    nextWeight: estW,
                    nextReps: baseR,
                    badgeHtml: `<span class="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-md">
                        <span>🎯 Mức tạ khởi điểm gợi ý (theo 1RM): <strong>~${estW}kg × ${ex.reps}</strong></span>
                    </span>`
                };
            }
            return {
                hasHistory: false,
                lastWeight: 0,
                lastReps: baseR,
                nextWeight: '',
                nextReps: baseR,
                badgeHtml: isDeloadWeek
                    ? `<span class="inline-flex items-center gap-1 text-[10px] bg-zinc-50 text-black border border-zinc-300 px-2 py-0.5 rounded-md font-bold">🌿 Deload RPE 6 (Giảm 40% số hiệp • Giảm 15% mức tạ)</span>`
                    : ''
            };
        }

        function toggleWorkoutSetDone(exIdx, setIdx, isChecked) {
            if (typeof triggerHapticFeedback === 'function') triggerHapticFeedback('light');
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[exIdx]) return;
            const ex = plan.items[exIdx];
            const logs = ensureExerciseSetLogs(ex);
            logs[setIdx].done = isChecked;

            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            scheduleWorkoutAutoSave();

            if (isChecked) {
                startRestTimer(ex.rest || 60, `${ex.name} (Hiệp ${setIdx + 1}/${logs.length})`);
                if (typeof checkAndCelebrateLastWorkoutSet === 'function') checkAndCelebrateLastWorkoutSet();
            }
        }

        function updateActualSetLogValue(exIdx, setIdx, field, val) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[exIdx]) return;
            const ex = plan.items[exIdx];
            const logs = ensureExerciseSetLogs(ex);
            logs[setIdx][field] = val;
            updateDayTotalVolumeBadgeOnly();
            saveWorkingDraftToLocal();
            scheduleWorkoutAutoSave();
        }

        function nudgeExerciseActiveSetWeight(exIdx, deltaKg) {
            if (typeof triggerHapticFeedback === 'function') triggerHapticFeedback('light');
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[exIdx]) return;
            const ex = plan.items[exIdx];
            const numSets = getDeloadEffectiveSets(parseInt(ex.sets) || 1);
            const logs = ensureExerciseSetLogs(ex).slice(0, numSets);
            if (logs.length === 0) return;

            let targetIdx = logs.findIndex(s => !s.done);
            if (targetIdx < 0) targetIdx = logs.length - 1;

            const currentVal = parseFloat(String(logs[targetIdx].weight || '').replace(',', '.'));
            const prevFilled = targetIdx > 0 ? parseFloat(String(logs[targetIdx - 1].weight || '').replace(',', '.')) : NaN;
            const overloadHint = (typeof getExerciseOverloadHint === 'function') ? getExerciseOverloadHint(ex) : {};
            const suggested = parseFloat(String((typeof getAutoProgressionPlaceholderWeight === 'function' ? getAutoProgressionPlaceholderWeight(ex, overloadHint) : overloadHint.nextWeight) || '').replace(',', '.'));
            const baseVal = !Number.isNaN(currentVal) ? currentVal : (!Number.isNaN(prevFilled) ? prevFilled : (!Number.isNaN(suggested) ? suggested : 0));
            const nextVal = Math.max(0, Math.round((baseVal + deltaKg) * 4) / 4);
            logs[targetIdx].weight = String(nextVal);
            if (!logs[targetIdx].reps) {
                logs[targetIdx].reps = String(ex.reps || '10').split('-')[0].trim() || '10';
            }

            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            scheduleWorkoutAutoSave();
        }

        function copySet1ToAllSets(exIdx) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[exIdx]) return;
            const ex = plan.items[exIdx];
            const logs = ensureExerciseSetLogs(ex);
            if (logs.length === 0) return;
            const firstW = logs[0].weight;
            const firstR = logs[0].reps;
            logs.forEach((s, idx) => {
                if (idx > 0) {
                    s.weight = firstW;
                    s.reps = firstR;
                }
            });
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            scheduleWorkoutAutoSave();
            showToastNotification('Đã sao chép mức tạ & số lần của Hiệp 1 cho tất cả các hiệp!', '⚡');
        }

        function moveWorkoutExercise(idx, direction) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !Array.isArray(plan.items)) return;
            const targetIdx = idx + direction;
            if (targetIdx < 0 || targetIdx >= plan.items.length) return;
            const temp = plan.items[idx];
            plan.items[idx] = plan.items[targetIdx];
            plan.items[targetIdx] = temp;
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
        }

        let _busyMachineSwapContext = { idx: -1, fromFocus: false };

        function quickSwapSameMuscleExercise(idx, fromFocus = false) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[idx]) return;
            const currentEx = plan.items[idx];
            const currentLib = EXERCISE_LIBRARY.find(e => e.id === currentEx.id || e.name === currentEx.name);

            let targetCat = currentLib ? currentLib.cat : null;
            if (!targetCat) {
                const m = String(currentEx.muscle || '').toLowerCase();
                if (m.includes('ngực') || m.includes('chest')) targetCat = 'chest';
                else if (m.includes('lưng') || m.includes('xô') || m.includes('back')) targetCat = 'back';
                else if (m.includes('chân') || m.includes('đùi') || m.includes('mông') || m.includes('bắp chân')) targetCat = 'legs';
                else if (m.includes('vai') || m.includes('shoulder')) targetCat = 'shoulders';
                else if (m.includes('cẳng tay') || m.includes('cổ tay')) targetCat = 'forearms';
                else if (m.includes('cardio') || m.includes('tim mạch')) targetCat = 'cardio';
                else targetCat = 'arms';
            }

            const allSameCat = EXERCISE_LIBRARY.filter(e => e.cat === targetCat && e.id !== currentEx.id && e.name !== currentEx.name);
            if (allSameCat.length === 0) {
                showToastNotification('Không tìm thấy bài thay thế khác trong cùng nhóm cơ!', '⚠️');
                return;
            }

            // Ưu tiên: (1) Không cảnh báo chấn thương, (2) Khác thiết bị máy đang bận
            const curEquip = currentLib?.equipment || currentEx.equipment || '';
            const sorted = [...allSameCat].sort((a, b) => {
                const warnA = (typeof getExerciseWarnings === 'function' ? getExerciseWarnings(a.id).length : 0) > 0 ? 1 : 0;
                const warnB = (typeof getExerciseWarnings === 'function' ? getExerciseWarnings(b.id).length : 0) > 0 ? 1 : 0;
                if (warnA !== warnB) return warnA - warnB;
                const diffEquipA = (a.equipment && a.equipment !== curEquip) ? 0 : 1;
                const diffEquipB = (b.equipment && b.equipment !== curEquip) ? 0 : 1;
                return diffEquipA - diffEquipB;
            });

            const modal = document.getElementById('busyMachineSwapModal');
            const listEl = document.getElementById('busyMachineSwapList');
            const titleEl = document.getElementById('busyMachineSwapTitle');
            const subEl = document.getElementById('busyMachineSwapSub');

            if (!modal || !listEl) {
                // Fallback an toàn nếu DOM modal không có
                applyBusyMachineSwap(sorted[0].id, idx, fromFocus);
                return;
            }

            _busyMachineSwapContext = { idx, fromFocus: !!fromFocus };
            if (titleEl) titleEl.innerText = `Đổi bài thay thế: ${currentEx.name.split('(')[0].trim()}`;
            if (subEl) subEl.innerText = `Tìm thấy ${sorted.length} bài cùng nhóm cơ — ưu tiên máy khác đang trống & an toàn khớp`;

            listEl.innerHTML = sorted.slice(0, 12).map(cand => {
                const warnings = typeof getExerciseWarnings === 'function' ? getExerciseWarnings(cand.id) : [];
                const isSafe = warnings.length === 0;
                const equipBadge = typeof buildEquipmentBadgeHtml === 'function' ? buildEquipmentBadgeHtml(cand, false) : '';
                const isOtherMachine = curEquip && cand.equipment && cand.equipment !== curEquip;
                const safeId = String(cand.id).replace(/'/g, "\\'");
                return `
                    <button type="button" onclick="applyBusyMachineSwap('${safeId}')" class="w-full text-left p-3 rounded-2xl border transition flex items-start justify-between gap-2.5 ${isSafe ? 'bg-slate-50 hover:bg-orange-50 border-slate-200 hover:border-orange-300' : 'bg-amber-50/60 hover:bg-amber-50 border-amber-200'}">
                        <div class="space-y-1 min-w-0">
                            <div class="flex flex-wrap items-center gap-1.5">
                                ${equipBadge}
                                ${isOtherMachine ? '<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold">✓ Khác máy đang bận</span>' : ''}
                                ${!isSafe ? '<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[9px] font-extrabold">⚠️ Lưu ý chấn thương</span>' : ''}
                            </div>
                            <div class="font-extrabold text-slate-900 text-xs leading-snug">${cand.name}</div>
                            <div class="text-[11px] text-slate-500">🎯 ${cand.muscle} • Gợi ý ${cand.defaultSets}×${cand.defaultReps}</div>
                        </div>
                        <span class="px-2.5 py-1.5 rounded-xl bg-orange-600 text-white text-[11px] font-extrabold flex-shrink-0 self-center">Chọn</span>
                    </button>
                `;
            }).join('');

            modal.classList.remove('hidden');
        }

        function closeBusyMachineSwapModal() {
            const modal = document.getElementById('busyMachineSwapModal');
            if (modal) modal.classList.add('hidden');
        }

        function applyBusyMachineSwap(newExId, overrideIdx = null, overrideFromFocus = null) {
            const idx = (overrideIdx !== null && overrideIdx >= 0) ? overrideIdx : _busyMachineSwapContext.idx;
            const fromFocus = (overrideFromFocus !== null) ? !!overrideFromFocus : !!_busyMachineSwapContext.fromFocus;
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[idx]) return;
            const currentEx = plan.items[idx];
            const nextEx = EXERCISE_LIBRARY.find(e => e.id === newExId);
            if (!nextEx) return;

            const cleanNoteForSwap = (typeof stripExisting1RMWeightFromNote === 'function')
                ? (stripExisting1RMWeightFromNote(currentEx.note) || 'RPE 8')
                : 'RPE 8';
            const swappedItem = {
                id: nextEx.id,
                name: nextEx.name,
                muscle: nextEx.muscle,
                equipment: nextEx.equipment || '',
                sets: currentEx.sets || nextEx.defaultSets,
                reps: currentEx.reps || nextEx.defaultReps,
                note: cleanNoteForSwap,
                rest: currentEx.rest || nextEx.defaultRest,
                tempo: currentEx.tempo || nextEx.defaultTempo || '3-0-1-0',
                rir: currentEx.rir || nextEx.defaultRir || '1-2 RIR',
                techniqueTag: currentEx.techniqueTag || '',
                linkedWithNext: !!currentEx.linkedWithNext
            };
            if (typeof apply1RMWeightToExerciseItem === 'function') {
                apply1RMWeightToExerciseItem(swappedItem, null, { overwriteSets: true });
            }
            plan.items[idx] = swappedItem;
            closeBusyMachineSwapModal();
            renderCurrentDayWorkout();
            renderDaySelector();
            if (fromFocus && typeof renderGymFocusModeUI === 'function') {
                renderGymFocusModeUI();
            }
            saveWorkingDraftToLocal();
            showToastNotification(`🔀 Máy bận: Đã đổi sang "${nextEx.name}" & tự cập nhật mức tạ 1RM!`, '🔀');
        }

        function cycleExerciseTechniqueTag(idx) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[idx]) return;
            const ex = plan.items[idx];
            const cur = ex.techniqueTag || '';
            const pos = TECHNIQUE_TAGS.indexOf(cur);
            const nextTag = TECHNIQUE_TAGS[(pos + 1) % TECHNIQUE_TAGS.length];
            ex.techniqueTag = nextTag;
            if (nextTag.includes('Superset')) {
                ex.rest = 0;
            } else if (ex.rest === 0) {
                ex.rest = 75;
            }
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            showToastNotification(nextTag ? `Đã gắn nhãn kỹ thuật: ${nextTag}` : 'Đã chuyển về hiệp tập tiêu chuẩn', '🔗');
        }

        function applyProgressiveOverloadToDay() {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) {
                showToastNotification('Ngày đang chọn chưa có bài tập nào!', '⚠️');
                return;
            }
            let updatedCount = 0;
            plan.items.forEach(ex => {
                const hint = getExerciseOverloadHint(ex);
                const logs = ensureExerciseSetLogs(ex);
                if (hint.nextWeight) {
                    logs.forEach(s => {
                        s.weight = String(hint.nextWeight);
                        s.reps = String(hint.nextReps || '8');
                    });
                    updatedCount++;
                }
            });
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            showToastNotification(`📈 Đã tự động điền mức tạ gợi ý Tăng tiến (Progressive Overload) cho ${updatedCount} bài tập!`, '📈');
        }

        function updateDayTotalVolumeBadgeOnly() {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            const volBadge = document.getElementById('dayTotalVolumeKgBadge');
            if (!volBadge || !plan || !Array.isArray(plan.items)) return;
            let totalVol = 0;
            plan.items.forEach(ex => {
                const logs = ensureExerciseSetLogs(ex);
                logs.forEach(s => {
                    const w = parseFloat(s.weight) || 0;
                    const r = parseFloat(s.reps) || 0;
                    if (w > 0 && r > 0 && (s.done || logs.some(x => x.done))) {
                        if (s.done) totalVol += w * r;
                    } else if (w > 0 && r > 0) {
                        totalVol += w * r;
                    }
                });
            });
            volBadge.innerText = `${Math.round(totalVol).toLocaleString('vi-VN')} kg`;
        }

        function completeAndSaveCurrentWorkoutSession() {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) {
                showToastNotification('Ngày này là ngày nghỉ, không có bài tập để lưu!', '⚠️');
                return;
            }
            const activeDaysList = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const dayObj = activeDaysList.find(d => d.key === currentSelectedDay) || { key: currentSelectedDay, label: currentSelectedDay };
            let sessionTonnage = 0;
            let completedSetsCount = 0;
            let totalSetsCount = 0;
            let newPrCount = 0;
            const recordedExercises = [];
            const exerciseMetrics = {};

            plan.items.forEach(ex => {
                const logs = ensureExerciseSetLogs(ex);
                totalSetsCount += logs.length;
                let bestW = 0;
                let bestR = 0;
                let bestE1rm = 0;
                let exVol = 0;
                let exDoneSets = 0;

                logs.forEach(s => {
                    const w = parseFloat(s.weight) || extractSuggestedWeightFromNote(ex) || 0;
                    const r = parseInt(s.reps) || parseInt(String(ex.reps || '10').split('-')[0]) || 10;
                    if (s.done || logs.every(l => !l.done)) {
                        if (s.done) completedSetsCount++;
                        exDoneSets++;
                        if (w > 0 && r > 0) {
                            exVol += w * r;
                            const setE1rm = Math.round(w * (1 + r / 30));
                            if (setE1rm > bestE1rm) bestE1rm = setE1rm;
                            if (w > bestW || (w === bestW && r > bestR)) {
                                bestW = w;
                                bestR = r;
                            }
                        }
                    }
                });

                if (bestW > 0) {
                    sessionTonnage += exVol;
                    const key = ex.id || ex.name;
                    const est1RM = bestE1rm || Math.round(bestW * (1 + bestR / 30));
                    const prev = exercisePrRecords[key] || { bestWeight: 0, best1RM: 0 };
                    const isNewPr = bestW > (prev.bestWeight || 0) || est1RM > (prev.best1RM || 0);
                    if (isNewPr) newPrCount++;

                    exercisePrRecords[key] = {
                        name: ex.name,
                        lastWeight: bestW,
                        lastReps: bestR,
                        bestWeight: Math.max(bestW, prev.bestWeight || 0),
                        best1RM: Math.max(est1RM, prev.best1RM || 0),
                        updatedAt: new Date().toLocaleDateString('vi-VN')
                    };
                    exerciseMetrics[key] = {
                        key,
                        name: ex.name,
                        muscle: ex.muscle || '',
                        bestWeight: bestW,
                        bestReps: bestR,
                        e1RM: est1RM,
                        tonnageKg: Math.round(exVol),
                        setsCount: exDoneSets || logs.length
                    };
                    recordedExercises.push(`${ex.name.split('(')[0].trim()}: ${bestW}kg×${bestR}`);
                }
            });

            if (completedSetsCount === 0) {
                completedSetsCount = totalSetsCount;
            }

            const elapsedMinutesReal = (typeof focusSessionStartTime !== 'undefined' && focusSessionStartTime)
                ? Math.max(1, Math.round((Date.now() - focusSessionStartTime) / 60000))
                : estimateWorkoutDurationMinutes(plan.items);

            const nowEpochMs = Date.now();
            const sessionEntry = {
                id: 'sess_' + nowEpochMs,
                timestampMs: nowEpochMs,
                dateIso: new Date(nowEpochMs).toISOString().slice(0, 10),
                date: new Date(nowEpochMs).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }),
                dayLabel: dayObj ? dayObj.label : 'Buổi tập',
                title: plan.title || 'Buổi tập Gym',
                setsDone: `${completedSetsCount}/${totalSetsCount}`,
                tonnageKg: Math.round(sessionTonnage),
                durationMin: elapsedMinutesReal,
                newPrs: newPrCount,
                summary: recordedExercises.slice(0, 5).join(' • '),
                exerciseMetrics
            };

            if (typeof focusSessionStartTime !== 'undefined') focusSessionStartTime = null;

            workoutSessionHistory.unshift(sessionEntry);
            if (workoutSessionHistory.length > 30) workoutSessionHistory = workoutSessionHistory.slice(0, 30);

            currentPtPackage = normalizePtPackage(currentPtPackage);
            const todayISO = getTodayLocalISODate();
            if (!currentPtPackage.attendanceLog.includes(todayISO)) {
                currentPtPackage.usedSessions += 1;
                currentPtPackage.attendanceLog.push(todayISO);
                renderPtPackageHeaderUI();
            }

            renderCurrentDayWorkout();
            renderWorkoutSessionHistoryUI();
            saveWorkingDraftToLocal();

            const cName = document.getElementById('clientName')?.value.trim();
            if (cName) {
                const profiles = getProfiles();
                profiles[cName] = collectCurrentScreenState();
                saveProfilesSafe(profiles);
                if (cloudEndpointUrl) {
                    pushAllDataToCloud(false, { onlyCurrentProfile: true, clientName: cName });
                }
            }
            showToastNotification(`💾 Đã lưu buổi tập (${elapsedMinutesReal} phút)! Tổng khối lượng: ${Math.round(sessionTonnage).toLocaleString('vi-VN')} kg (${newPrCount} PR mới)!`, '🏆');
        }

        function renderWorkoutSessionHistoryUI() {
            const countBadge = document.getElementById('workoutHistoryCountBadge');
            const totalSessEl = document.getElementById('histTotalSessionsText');
            const totalTonEl = document.getElementById('histTotalTonnageText');
            const totalPrEl = document.getElementById('histTotalPrCountText');
            const prBar = document.getElementById('workoutPrRecordsBar');
            const prGrid = document.getElementById('workoutPrRecordsGrid');
            const listEl = document.getElementById('workoutSessionHistoryList');

            if (!listEl) return;

            const sessCount = workoutSessionHistory.length;
            const totalTonnage = workoutSessionHistory.reduce((acc, s) => acc + (parseInt(s.tonnageKg) || 0), 0);
            const prKeys = Object.keys(exercisePrRecords || {});

            if (countBadge) countBadge.innerHTML = `<span>${sessCount} buổi đã lưu</span><span class="details-chevron text-[10px] transition-transform duration-200">▼</span>`;
            if (totalSessEl) totalSessEl.innerText = `${sessCount} buổi`;
            if (totalTonEl) totalTonEl.innerText = `${totalTonnage.toLocaleString('vi-VN')} kg`;
            if (totalPrEl) totalPrEl.innerText = `${prKeys.length} bài tập`;

            if (prBar && prGrid) {
                if (prKeys.length > 0) {
                    prBar.classList.remove('hidden');
                    prGrid.innerHTML = prKeys.map(k => {
                        const r = exercisePrRecords[k];
                        const shortName = (r.name || k).split('(')[0].trim();
                        const safeKey = String(k).replace(/'/g, "\\'");
                        return `<span class="bg-white border border-zinc-300 text-slate-800 px-2.5 py-1 rounded-lg text-[11px] font-semibold shadow-sm inline-flex items-center gap-1.5">
                            <span><strong>${shortName}:</strong> Đỉnh <span class="text-zinc-900 font-extrabold">${r.bestWeight}kg</span> (Gần nhất: ${r.lastWeight}kg×${r.lastReps})</span>
                            <button type="button" onclick="openExerciseProgressionModal('${safeKey}')" class="px-1.5 py-0.5 bg-zinc-50 hover:bg-orange-600 text-black hover:text-white border border-zinc-200 rounded text-[10px] font-extrabold transition" title="📈 Xem biểu đồ tiến bộ của bài ${shortName}">📈 Xem biểu đồ tiến bộ</button>
                        </span>`;
                    }).join('');
                } else {
                    prBar.classList.add('hidden');
                    prGrid.innerHTML = '';
                }
            }

            if (sessCount === 0) {
                listEl.innerHTML = `<div class="p-4 text-center text-slate-400 italic bg-slate-50 rounded-xl border border-slate-200">Chưa có buổi tập nào được lưu. Sau khi nhập số kg &amp; tích chọn các hiệp tập, hãy bấm nút <strong>"💾 Lưu buổi tập"</strong> để hệ thống theo dõi Progressive Overload!</div>`;
                return;
            }

            listEl.innerHTML = workoutSessionHistory.map(s => {
                // Tạo các nút xem biểu đồ cho từng bài tập trong buổi đó
                let exButtonsHtml = '';
                if (s.exerciseMetrics && typeof s.exerciseMetrics === 'object') {
                    const mKeys = Object.keys(s.exerciseMetrics);
                    if (mKeys.length > 0) {
                        exButtonsHtml = `<div class="flex flex-wrap gap-1 mt-1.5">` + mKeys.slice(0, 6).map(mk => {
                            const m = s.exerciseMetrics[mk];
                            const shortEx = (m.name || mk).split('(')[0].trim();
                            const safeMk = String(mk).replace(/'/g, "\\'");
                            return `<button type="button" onclick="openExerciseProgressionModal('${safeMk}')" class="px-2 py-0.5 bg-white hover:bg-zinc-50 text-black border border-zinc-200 rounded-md text-[10px] font-bold transition flex items-center gap-1" title="📈 Xem biểu đồ tiến bộ: ${shortEx}">📈 ${shortEx}</button>`;
                        }).join('') + `</div>`;
                    }
                }
                return `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="bg-zinc-900 text-white text-[10px] font-bold px-2 py-0.5 rounded">${s.dayLabel}</span>
                            <strong class="text-slate-800 text-xs">${s.title}</strong>
                            <span class="text-[11px] text-slate-400">🕒 ${s.date}</span>
                            ${s.durationMin > 0 ? `<span class="bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full">⏱️ ${s.durationMin}p</span>` : ''}
                            ${s.newPrs > 0 ? `<span class="bg-zinc-100 text-black border border-zinc-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full">🏆 +${s.newPrs} PR mới</span>` : ''}
                        </div>
                        <div class="text-[11px] text-slate-600 mt-1">${s.summary || 'Đã hoàn thành buổi tập'}</div>
                        ${exButtonsHtml}
                    </div>
                    <div class="flex items-center gap-2 self-end sm:self-center">
                        <button type="button" onclick="openExerciseProgressionModal()" class="px-2 py-1 bg-zinc-50 hover:bg-orange-600 text-black hover:text-white border border-zinc-200 rounded-lg text-[10px] font-extrabold transition whitespace-nowrap">📈 Xem biểu đồ tiến bộ</button>
                        <span class="text-[11px] bg-zinc-50 text-black border border-zinc-200 px-2.5 py-1 rounded-lg font-bold">✓ ${s.setsDone} hiệp</span>
                        <span class="text-xs bg-zinc-50 text-black border border-zinc-200 px-2.5 py-1 rounded-lg font-extrabold">${(s.tonnageKg || 0).toLocaleString('vi-VN')} kg</span>
                    </div>
                </div>
            `;
            }).join('');
            if (typeof renderWorkoutHeatmap12W === 'function') renderWorkoutHeatmap12W();
        }

        // =========================================================================
        // C3 (v12.9.0): BẢN ĐỒ NHIỆT CHUYÊN CẦN 12 TUẦN (WORKOUT HEATMAP 84 NGÀY)
        // =========================================================================
        function parseWorkoutDateToISO(rawStr) {
            if (!rawStr) return null;
            const s = String(rawStr).trim();
            const isoMatch = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
            if (isoMatch) {
                return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
            }
            const vnMatch = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
            if (vnMatch) {
                return `${vnMatch[3]}-${vnMatch[2].padStart(2, '0')}-${vnMatch[1].padStart(2, '0')}`;
            }
            return null;
        }

        function formatISOToVnShort(iso) {
            const parts = String(iso || '').split('-');
            if (parts.length !== 3) return iso;
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
        }

        function selectWorkoutHeatmapDay(iso, title, tonnage, count) {
            const bar = document.getElementById('workoutHeatmapDetailBar');
            if (!bar) return;
            const dStr = formatISOToVnShort(iso);
            if (!count) {
                bar.innerHTML = `📅 <strong>${dStr}</strong>: Ngày nghỉ phục hồi (Chưa ghi nhận buổi tập).`;
            } else {
                const tonText = tonnage > 0 ? ` • Tổng tạ: <strong class="text-orange-600">${Math.round(tonnage).toLocaleString('vi-VN')} kg</strong>` : '';
                bar.innerHTML = `🔥 <strong>${dStr}</strong> • <strong>${title || 'Hoàn thành buổi tập'}</strong>${tonText}`;
            }
        }

        function renderWorkoutHeatmap12W() {
            const grid = document.getElementById('workoutHeatmap12WGrid');
            const statsEl = document.getElementById('workoutHeatmapSummaryStats');
            if (!grid) return;

            // Gom dữ liệu từ workoutSessionHistory + attendanceLog của hồ sơ hiện tại
            const dayMap = {};
            const hist = Array.isArray(workoutSessionHistory) ? workoutSessionHistory : [];
            hist.forEach(s => {
                const iso = parseWorkoutDateToISO(s && s.date);
                if (!iso) return;
                if (!dayMap[iso]) dayMap[iso] = { count: 0, tonnage: 0, titles: [] };
                dayMap[iso].count += 1;
                dayMap[iso].tonnage += parseInt(s.tonnageKg) || 0;
                if (s.title && !dayMap[iso].titles.includes(s.title)) dayMap[iso].titles.push(s.title);
            });

            const pkg = (typeof currentPtPackage !== 'undefined' && currentPtPackage) ? currentPtPackage : {};
            const att = Array.isArray(pkg.attendanceLog) ? pkg.attendanceLog : [];
            att.forEach(d => {
                const iso = parseWorkoutDateToISO(d);
                if (!iso) return;
                if (!dayMap[iso]) dayMap[iso] = { count: 1, tonnage: 0, titles: ['Điểm danh buổi tập'] };
            });

            // Xác định 84 ngày (12 tuần) căn theo Thứ 2 -> Chủ Nhật kết thúc ở tuần hiện tại
            const today = new Date();
            const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            const jsDay = today.getDay(); // 0=CN, 1=T2..6=T7
            const daysFromMon = (jsDay + 6) % 7;
            const endSunday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + (6 - daysFromMon));
            const startMonday = new Date(endSunday.getFullYear(), endSunday.getMonth(), endSunday.getDate() - 83);

            const cells = [];
            let activeDaysIn12W = 0;
            let maxTonnage = 0;
            Object.values(dayMap).forEach(v => { if (v.tonnage > maxTonnage) maxTonnage = v.tonnage; });

            let currentStreak = 0;
            let bestStreak = 0;
            let runningStreak = 0;

            for (let i = 0; i < 84; i++) {
                const d = new Date(startMonday.getFullYear(), startMonday.getMonth(), startMonday.getDate() + i);
                const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                const isFuture = iso > todayISO;
                const rec = dayMap[iso];
                const hasWorkout = !isFuture && !!rec;

                if (hasWorkout) {
                    activeDaysIn12W += 1;
                    runningStreak += 1;
                    if (runningStreak > bestStreak) bestStreak = runningStreak;
                } else if (!isFuture) {
                    runningStreak = 0;
                }
                if (iso === todayISO) currentStreak = runningStreak;

                let lvl = 0;
                if (hasWorkout) {
                    if (rec.tonnage <= 0) {
                        lvl = 2;
                    } else if (maxTonnage > 0) {
                        const ratio = rec.tonnage / maxTonnage;
                        lvl = ratio >= 0.75 ? 4 : (ratio >= 0.45 ? 3 : (ratio >= 0.2 ? 2 : 1));
                    } else {
                        lvl = 2;
                    }
                }

                const titleSafe = (rec && rec.titles.length ? rec.titles.join(' + ') : '').replace(/'/g, '').replace(/"/g, '');
                const tonVal = rec ? rec.tonnage : 0;
                const countVal = rec ? rec.count : 0;
                const tooltip = isFuture
                    ? `${formatISOToVnShort(iso)}`
                    : (hasWorkout
                        ? `${formatISOToVnShort(iso)} • ${titleSafe || 'Buổi tập'}${tonVal > 0 ? ' • ' + tonVal.toLocaleString('vi-VN') + ' kg' : ''}`
                        : `${formatISOToVnShort(iso)} • Ngày nghỉ`);

                cells.push(`
                    <button type="button"
                        onclick="selectWorkoutHeatmapDay('${iso}', '${titleSafe}', ${tonVal}, ${countVal})"
                        title="${tooltip}"
                        class="heatmap-cell hm-lvl-${lvl} ${iso === todayISO ? 'heatmap-cell-today' : ''} ${isFuture ? 'opacity-35' : ''}"
                        aria-label="${tooltip}">
                    </button>
                `);
            }

            grid.innerHTML = cells.join('');

            if (statsEl) {
                const avgPerWeek = (activeDaysIn12W / 12).toFixed(1);
                statsEl.innerHTML = `
                    <div class="bg-orange-50/70 border border-orange-200/80 rounded-xl p-2.5 text-center">
                        <div class="text-[10px] font-bold text-orange-800 uppercase">Tổng buổi (12T)</div>
                        <div class="text-lg font-black text-orange-600 mt-0.5">${activeDaysIn12W} <span class="text-[11px] font-bold text-slate-500">buổi</span></div>
                    </div>
                    <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center">
                        <div class="text-[10px] font-bold text-slate-600 uppercase">Tần suất TB</div>
                        <div class="text-lg font-black text-slate-900 mt-0.5">${avgPerWeek} <span class="text-[11px] font-bold text-slate-500">buổi/tuần</span></div>
                    </div>
                    <div class="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-2.5 text-center">
                        <div class="text-[10px] font-bold text-emerald-800 uppercase">Chuỗi tốt nhất</div>
                        <div class="text-lg font-black text-emerald-700 mt-0.5">${bestStreak} <span class="text-[11px] font-bold text-slate-500">ngày liên tiếp</span></div>
                    </div>
                `;
            }
            renderStrengthProgressionChart();
        }

        // =========================================================================
        // U3 (v13.2.0): BIỂU ĐỒ TIẾN BỘ SỨC MẠNH (e1RM THEO BÀI & VOLUME BUỔI TẬP)
        // =========================================================================
        let strengthProgressionChartInstance = null;
        window.strengthChartRange = 'all';

        function setStrengthChartRange(rangeKey) {
            window.strengthChartRange = (rangeKey === '30d' || rangeKey === '90d') ? rangeKey : 'all';
            document.querySelectorAll('#strengthChartRangeGroup [data-strength-range]').forEach(btn => {
                const active = btn.getAttribute('data-strength-range') === window.strengthChartRange;
                btn.className = active
                    ? 'px-2 py-1 rounded-lg font-bold bg-zinc-900 text-white transition'
                    : 'px-2 py-1 rounded-lg font-semibold text-slate-600 hover:text-slate-900 transition';
            });
            renderStrengthProgressionChart();
        }

        function renderStrengthProgressionChart() {
            const canvas = document.getElementById('strengthProgressionChartCanvas');
            const selectEl = document.getElementById('strengthChartExerciseSelect');
            const summaryEl = document.getElementById('strengthChartSummaryBar');
            const emptyHint = document.getElementById('strengthChartEmptyHint');
            if (!canvas || !selectEl) return;

            const allHist = Array.isArray(workoutSessionHistory) ? [...workoutSessionHistory].reverse() : [];
            const rangeKey = window.strengthChartRange || 'all';
            const hist = filterItemsByChartTimeframe(allHist, s => s?.date, rangeKey);

            // Gom danh sách tất cả các bài đã từng ghi nhận trong lịch sử buổi tập
            const exNameByKey = {};
            const exCountByKey = {};
            allHist.forEach(s => {
                const metrics = s && s.exerciseMetrics ? s.exerciseMetrics : {};
                Object.keys(metrics).forEach(k => {
                    const m = metrics[k];
                    if (m && (parseFloat(m.e1RM) > 0 || parseFloat(m.bestWeight) > 0)) {
                        exNameByKey[k] = m.name || k;
                        exCountByKey[k] = (exCountByKey[k] || 0) + 1;
                    }
                });
            });

            const prevVal = selectEl.value || '__tonnage__';
            const exKeys = Object.keys(exNameByKey).sort((a, b) => (exCountByKey[b] || 0) - (exCountByKey[a] || 0));
            selectEl.innerHTML = `<option value="__tonnage__">🏋️ Tổng khối lượng tạ (Volume kg/buổi)</option>` +
                exKeys.map(k => `<option value="${escapeHtmlVi(k)}">📈 ${escapeHtmlVi(String(exNameByKey[k]).split('(')[0].trim())} (${exCountByKey[k]} buổi)</option>`).join('');
            selectEl.value = (prevVal === '__tonnage__' || exNameByKey[prevVal]) ? prevVal : '__tonnage__';
            const modeKey = selectEl.value;

            const points = [];
            hist.forEach(s => {
                const rawDateStr = String(s.date || '').split(',').pop().trim() || 'Buổi';
                const yearMatch = rawDateStr.match(/\b(20\d{2})\b/);
                const dateLabel = rawDateStr.slice(0, 5) || 'Buổi';
                if (modeKey === '__tonnage__') {
                    const ton = parseInt(s.tonnageKg) || 0;
                    if (ton > 0) points.push({ label: dateLabel, fullDate: rawDateStr, year: yearMatch ? yearMatch[1] : '', val: ton, sub: s.title || s.dayLabel || '' });
                } else {
                    const m = s.exerciseMetrics && s.exerciseMetrics[modeKey];
                    if (m) {
                        const v = Math.round((parseFloat(m.e1RM) || parseFloat(m.bestWeight) || 0) * 10) / 10;
                        if (v > 0) points.push({ label: dateLabel, fullDate: rawDateStr, year: yearMatch ? yearMatch[1] : '', val: v, sub: `${m.bestWeight}kg × ${m.bestReps}` });
                    }
                }
            });

            if (summaryEl) {
                if (points.length === 0) {
                    summaryEl.innerHTML = `
                        <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center"><div class="text-[10px] font-bold text-slate-400 uppercase">Đỉnh cao nhất</div><div class="text-sm font-black text-slate-700 mt-0.5">--</div></div>
                        <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center"><div class="text-[10px] font-bold text-slate-400 uppercase">Gần nhất</div><div class="text-sm font-black text-slate-700 mt-0.5">--</div></div>
                        <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center"><div class="text-[10px] font-bold text-slate-400 uppercase">Tiến bộ</div><div class="text-sm font-black text-slate-700 mt-0.5">--</div></div>
                    `;
                } else {
                    const best = Math.max(...points.map(p => p.val));
                    const first = points[0].val;
                    const latest = points[points.length - 1].val;
                    const delta = Math.round((latest - first) * 10) / 10;
                    const pct = first > 0 ? Math.round(((latest - first) / first) * 100) : 0;
                    const unit = modeKey === '__tonnage__' ? 'kg' : 'kg e1RM';
                    summaryEl.innerHTML = `
                        <div class="bg-orange-50/80 border border-orange-200 rounded-xl p-2.5 text-center">
                            <div class="text-[10px] font-bold text-orange-800 uppercase">🏆 Đỉnh PR</div>
                            <div class="text-base font-black text-orange-600 mt-0.5">${best.toLocaleString('vi-VN')} <span class="text-[10px] font-bold text-slate-500">${unit}</span></div>
                        </div>
                        <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center">
                            <div class="text-[10px] font-bold text-slate-500 uppercase">Gần nhất</div>
                            <div class="text-base font-black text-slate-900 mt-0.5">${latest.toLocaleString('vi-VN')} <span class="text-[10px] font-bold text-slate-500">${unit}</span></div>
                        </div>
                        <div class="${delta >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'} border rounded-xl p-2.5 text-center">
                            <div class="text-[10px] font-bold ${delta >= 0 ? 'text-emerald-800' : 'text-amber-800'} uppercase">Xu hướng</div>
                            <div class="text-base font-black ${delta >= 0 ? 'text-emerald-700' : 'text-amber-800'} mt-0.5">${delta >= 0 ? '+' : ''}${delta.toLocaleString('vi-VN')} <span class="text-[10px] font-bold">(${delta >= 0 ? '+' : ''}${pct}%)</span></div>
                        </div>
                    `;
                }
            }

            if (points.length === 0 || typeof Chart === 'undefined') {
                if (strengthProgressionChartInstance) {
                    strengthProgressionChartInstance.destroy();
                    strengthProgressionChartInstance = null;
                }
                canvas.parentElement?.classList.add('hidden');
                if (emptyHint) {
                    emptyHint.innerHTML = (allHist.length > 0 && rangeKey !== 'all')
                        ? `Chưa có buổi tập nào trong <strong>${rangeKey === '30d' ? '30 ngày' : '90 ngày'}</strong> gần nhất — hãy chọn <strong>Tất cả</strong>.`
                        : '💡 Hãy bấm <strong>💾 Lưu buổi tập</strong> sau ít nhất 1–2 buổi để vẽ đường tiến bộ sức mạnh (e1RM &amp; Volume).';
                    emptyHint.classList.remove('hidden');
                }
                return;
            }

            canvas.parentElement?.classList.remove('hidden');
            if (emptyHint) emptyHint.classList.add('hidden');

            if (strengthProgressionChartInstance) {
                strengthProgressionChartInstance.destroy();
            }

            // Hiển thị tối đa 24–36 buổi để cột & nhãn trục X luôn thoáng rõ ngay cả khi tập cả năm
            const chartPoints = rangeKey === 'all' ? points.slice(-36) : points.slice(-24);
            const chartYears = new Set(chartPoints.map(p => p.year).filter(Boolean));
            const includeYear = chartYears.size > 1;
            const chartLabels = chartPoints.map(p => (includeYear && p.year) ? `${p.label}/${p.year.slice(2)}` : p.label);

            const isTonnage = modeKey === '__tonnage__';
            strengthProgressionChartInstance = new Chart(canvas.getContext('2d'), {
                type: isTonnage ? 'bar' : 'line',
                data: {
                    labels: chartLabels,
                    datasets: [{
                        label: isTonnage ? 'Tổng Volume (kg)' : 'Ước tính 1RM (kg)',
                        data: chartPoints.map(p => p.val),
                        borderColor: '#ea580c',
                        backgroundColor: isTonnage ? 'rgba(234, 88, 12, 0.78)' : 'rgba(234, 88, 12, 0.14)',
                        borderRadius: isTonnage ? 6 : 0,
                        maxBarThickness: 28,
                        borderWidth: isTonnage ? 0 : 2.5,
                        pointRadius: isTonnage ? 0 : (chartPoints.length > 16 ? 3 : 4),
                        pointBackgroundColor: '#ea580c',
                        fill: !isTonnage,
                        tension: 0.28
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                title: items => {
                                    const idx = items && items[0] ? items[0].dataIndex : -1;
                                    const pt = idx >= 0 ? chartPoints[idx] : null;
                                    return pt && pt.fullDate ? `Ngày ${pt.fullDate}` : '';
                                },
                                label: ctx => {
                                    const pt = chartPoints[ctx.dataIndex];
                                    return `${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString('vi-VN')} kg${pt && pt.sub ? ' (' + pt.sub + ')' : ''}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: {
                                autoSkip: true,
                                maxTicksLimit: 7,
                                maxRotation: 0,
                                font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' },
                                color: '#64748b'
                            }
                        },
                        y: { grid: { color: '#e2e8f0' }, ticks: { font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' }, color: '#64748b' } }
                    }
                }
            });
        }

        // =========================================================================
        // U4 (v13.2.0): NHÂN BẢN BUỔI TẬP (DUPLICATE DAY) & THẺ TỔNG KẾT BUỔI TẬP
        // =========================================================================
        function populateDuplicateDaySelector() {
            const wrap = document.getElementById('duplicateWorkoutDayWrap');
            const sel = document.getElementById('duplicateDayTargetSelect');
            if (!wrap || !sel) return;

            const canEdit = !currentUser || isCurrentUserCoachOrAdmin() || memberPermissions.editWorkoutPlan;
            wrap.classList.toggle('hidden', !canEdit);
            if (!canEdit) return;

            const activeDays = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const prev = sel.value;
            sel.innerHTML = `<option value="">Copy buổi sang...</option>` +
                activeDays
                    .filter(d => d.key !== currentSelectedDay)
                    .map(d => `<option value="${d.key}">➔ ${d.label}</option>`)
                    .join('');
            if (prev && prev !== currentSelectedDay && activeDays.some(d => d.key === prev)) {
                sel.value = prev;
            }
        }

        function duplicateCurrentWorkoutDay() {
            const canEdit = !currentUser || isCurrentUserCoachOrAdmin() || memberPermissions.editWorkoutPlan;
            if (!canEdit) {
                showToastNotification('🔒 Bạn không có quyền chỉnh sửa giáo án!', '🔒');
                return;
            }
            const sel = document.getElementById('duplicateDayTargetSelect');
            const targetKey = sel ? sel.value : '';
            if (!targetKey || targetKey === currentSelectedDay) {
                showToastNotification('Hãy chọn ngày đích muốn sao chép buổi tập này sang!', '📋');
                return;
            }
            const srcPlan = weeklyWorkoutPlan[currentSelectedDay];
            if (!srcPlan || !Array.isArray(srcPlan.items) || srcPlan.items.length === 0) {
                showToastNotification('Ngày hiện tại đang trống, chưa có bài tập để sao chép!', '⚠️');
                return;
            }

            const clonedItems = JSON.parse(JSON.stringify(srcPlan.items)).map(it => {
                // Xóa trạng thái tích done cũ để ngày mới sạch sẽ
                if (Array.isArray(it.setLogs)) {
                    it.setLogs = it.setLogs.map(s => ({ ...s, done: false }));
                }
                return it;
            });

            const activeDays = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const targetObj = activeDays.find(d => d.key === targetKey);
            const srcObj = activeDays.find(d => d.key === currentSelectedDay);

            weeklyWorkoutPlan[targetKey] = {
                title: srcPlan.title ? `${srcPlan.title} (Bản sao)` : `Buổi tập (${targetObj?.label || targetKey})`,
                items: clonedItems
            };

            currentSelectedDay = targetKey;
            renderDaySelector();
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            showToastNotification(`📋 Đã sao chép ${clonedItems.length} bài từ ${srcObj?.label || currentSelectedDay} sang ${targetObj?.label || targetKey}!`, '✅');
        }

        function swapCurrentWorkoutDayWithTarget() {
            const canEdit = !currentUser || isCurrentUserCoachOrAdmin() || memberPermissions.editWorkoutPlan;
            if (!canEdit) {
                showToastNotification('🔒 Bạn không có quyền chỉnh sửa giáo án!', '🔒');
                return;
            }
            const sel = document.getElementById('duplicateDayTargetSelect');
            const targetKey = sel ? sel.value : '';
            if (!targetKey || targetKey === currentSelectedDay) {
                showToastNotification('Hãy chọn ngày đích muốn hoán đổi lịch với ngày hiện tại!', '⇄');
                return;
            }

            const activeDays = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const srcObj = activeDays.find(d => d.key === currentSelectedDay);
            const targetObj = activeDays.find(d => d.key === targetKey);

            const srcPlan = weeklyWorkoutPlan[currentSelectedDay]
                ? JSON.parse(JSON.stringify(weeklyWorkoutPlan[currentSelectedDay]))
                : { title: 'Nghỉ ngơi', items: [] };
            const dstPlan = weeklyWorkoutPlan[targetKey]
                ? JSON.parse(JSON.stringify(weeklyWorkoutPlan[targetKey]))
                : { title: 'Nghỉ ngơi', items: [] };

            weeklyWorkoutPlan[currentSelectedDay] = dstPlan;
            weeklyWorkoutPlan[targetKey] = srcPlan;

            currentSelectedDay = targetKey;
            renderDaySelector();
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            showToastNotification(`⇄ Đã hoán đổi lịch tập: ${srcObj?.label || currentSelectedDay} ⇄ ${targetObj?.label || targetKey}!`, '⇄');
        }

        function buildCurrentDayWorkoutSummaryData() {
            const plan = weeklyWorkoutPlan[currentSelectedDay] || { title: 'Buổi tập', items: [] };
            const activeDays = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const dayObj = activeDays.find(d => d.key === currentSelectedDay) || { label: currentSelectedDay };
            let totalSets = 0, doneSets = 0, totalVolume = 0, newPrCount = 0;
            const prList = [];
            const exerciseLines = [];

            (plan.items || []).forEach(ex => {
                const effSets = getDeloadEffectiveSets(ex.sets);
                const logs = ensureExerciseSetLogs(ex).slice(0, effSets);
                const doneLogs = logs.filter(s => s.done);
                totalSets += logs.length;
                doneSets += doneLogs.length;

                let bestW = 0, bestR = 0, bestE1RM = 0, exVol = 0;
                const evalLogs = doneLogs.length > 0 ? doneLogs : logs;
                evalLogs.forEach(s => {
                    if (s.setType === 'W') return;
                    const w = parseFloat(s.weight) || 0;
                    const r = parseInt(s.reps) || 0;
                    if (w > 0 && r > 0) {
                        exVol += w * r;
                        const e1 = calculateEpley1RM(w, r);
                        if (e1 > bestE1RM) { bestE1RM = e1; bestW = w; bestR = r; }
                    }
                });
                totalVolume += exVol;

                const exKey = ex.id || ex.name;
                const prevPr = (typeof exercisePrRecords !== 'undefined' && exercisePrRecords[exKey]) ? (parseFloat(exercisePrRecords[exKey].e1RM) || 0) : 0;
                if (bestE1RM > 0 && prevPr > 0 && bestE1RM > prevPr + 0.5) {
                    newPrCount += 1;
                    prList.push(`${ex.name.split('(')[0].trim()} (${bestW}kg×${bestR} • e1RM ${Math.round(bestE1RM)}kg)`);
                }

                exerciseLines.push({
                    name: ex.name.split('(')[0].trim(),
                    done: doneLogs.length,
                    total: logs.length,
                    bestText: bestW > 0 ? `${bestW}kg × ${bestR}` : `${effSets}×${ex.reps}`,
                    vol: Math.round(exVol)
                });
            });

            const durationMin = (typeof focusSessionStartTime !== 'undefined' && focusSessionStartTime)
                ? Math.max(1, Math.round((Date.now() - focusSessionStartTime) / 60000))
                : estimateWorkoutDurationMinutes(plan.items || []);

            return {
                clientName: document.getElementById('clientName')?.value.trim() || 'Học viên',
                dayLabel: dayObj.label,
                title: plan.title || 'Buổi tập Gym',
                doneSets,
                totalSets,
                totalVolume: Math.round(totalVolume),
                durationMin,
                newPrCount,
                prList,
                exerciseLines
            };
        }

        function openWorkoutCompleteSummaryModal() {
            const modal = document.getElementById('workoutCompleteSummaryModal');
            if (!modal) return;
            const data = buildCurrentDayWorkoutSummaryData();
            const titleEl = document.getElementById('wkSummaryModalTitle');
            const subEl = document.getElementById('wkSummaryModalSub');
            const statsEl = document.getElementById('wkSummaryStatsGrid');
            const prBanner = document.getElementById('wkSummaryPrBanner');
            const listEl = document.getElementById('wkSummaryExercisesList');

            if (titleEl) titleEl.innerText = data.doneSets >= data.totalSets && data.totalSets > 0
                ? '🎉 Hoàn Thành 100% Buổi Tập!'
                : '📊 Tóm Tắt Buổi Tập Hôm Nay';
            if (subEl) subEl.innerText = `${data.clientName} • ${data.dayLabel} — ${data.title}${data.durationMin > 0 ? ` • ⏱️ ${data.durationMin} phút` : ''}`;

            if (statsEl) {
                statsEl.innerHTML = `
                    <div class="bg-orange-50 border border-orange-200 rounded-2xl p-2.5">
                        <div class="text-[10px] font-bold text-orange-800 uppercase">Hiệp xong</div>
                        <div class="text-lg font-black text-orange-600 mt-0.5">${data.doneSets}/${data.totalSets}</div>
                    </div>
                    <div class="bg-slate-50 border border-slate-200 rounded-2xl p-2.5">
                        <div class="text-[10px] font-bold text-slate-500 uppercase">Tổng tạ nâng</div>
                        <div class="text-lg font-black text-slate-900 mt-0.5">${data.totalVolume.toLocaleString('vi-VN')}<span class="text-[10px] font-bold text-slate-500">kg</span></div>
                    </div>
                    <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-2.5">
                        <div class="text-[10px] font-bold text-emerald-800 uppercase">Thời gian / PR</div>
                        <div class="text-lg font-black text-emerald-700 mt-0.5">${data.durationMin || 0}p <span class="text-xs text-amber-700">• +${data.newPrCount}PR</span></div>
                    </div>
                `;
            }

            if (prBanner) {
                if (data.prList.length > 0) {
                    prBanner.classList.remove('hidden');
                    prBanner.innerHTML = `🏆 <strong>Phá ${data.prList.length} kỷ lục PR mới:</strong> ${data.prList.join(' • ')}`;
                } else {
                    prBanner.classList.add('hidden');
                }
            }

            if (listEl) {
                listEl.innerHTML = data.exerciseLines.length > 0
                    ? data.exerciseLines.map((l, i) => `
                        <div class="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
                            <span class="font-bold text-slate-800 truncate">${i + 1}. ${l.name}</span>
                            <span class="text-[11px] font-semibold text-slate-600 whitespace-nowrap">${l.done}/${l.total} hiệp • <strong class="text-orange-600">${l.bestText}</strong></span>
                        </div>
                    `).join('')
                    : '<div class="text-slate-400 italic text-center py-2">Chưa có bài tập nào trong buổi này.</div>';
            }

            modal.classList.remove('hidden');
        }

        function closeWorkoutCompleteSummaryModal() {
            const modal = document.getElementById('workoutCompleteSummaryModal');
            if (modal) modal.classList.add('hidden');
        }

        function copyWorkoutCompleteSummaryToZalo() {
            const d = buildCurrentDayWorkoutSummaryData();
            const todayStr = new Date().toLocaleDateString('vi-VN');
            const lines = [
                `🏆 BÁO CÁO HOÀN THÀNH BUỔI TẬP (${todayStr})`,
                `👤 Học viên: ${d.clientName}`,
                `📅 Buổi tập: ${d.dayLabel} — ${d.title}`,
                `✅ Hoàn thành: ${d.doneSets}/${d.totalSets} hiệp • ⏱️ ${d.durationMin} phút • Tổng Volume: ${d.totalVolume.toLocaleString('vi-VN')} kg`,
                ...(d.prList.length > 0 ? [`🔥 Kỷ lục PR mới: ${d.prList.join(' | ')}`] : []),
                `---`,
                ...d.exerciseLines.map((l, i) => `${i + 1}. ${l.name}: ${l.done}/${l.total} hiệp (${l.bestText})`),
                `💪 Gửi từ Macro & Workout Pro`
            ];
            const txt = lines.join('\n');
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(txt).then(() => {
                    showToastNotification('📋 Đã copy báo cáo hoàn thành buổi tập! Dán vào Zalo gửi PT ngay.', '✅');
                }).catch(() => showToastNotification('Không thể copy tự động trên trình duyệt này.', '⚠️'));
            }
        }

        function saveSessionFromWorkoutSummaryModal() {
            closeWorkoutCompleteSummaryModal();
            if (typeof closeGymFocusMode === 'function') closeGymFocusMode();
            completeAndSaveCurrentWorkoutSession();
        }

        function clearWorkoutSessionHistory() {
            workoutSessionHistory = [];
            exercisePrRecords = {};
            renderWorkoutSessionHistoryUI();
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            showToastNotification('Đã xóa lịch sử các buổi tập đã lưu!', '🗑️');
        }

        function copyCurrentDayWorkoutToZalo() {
            const activeDaysList = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const dayObj = activeDaysList.find(d => d.key === currentSelectedDay) || { key: currentSelectedDay, label: currentSelectedDay };
            const plan = weeklyWorkoutPlan[currentSelectedDay] || { title: '', items: [] };
            const client = document.getElementById('clientName')?.value.trim() || 'Học viên';
            if (!plan.items || plan.items.length === 0) {
                showToastNotification('Ngày đang chọn chưa có bài tập để sao chép!', '⚠️');
                return;
            }
            const lines = [];
            lines.push(`🏋️ GIÁO ÁN BUỔI TẬP - ${client.toUpperCase()}`);
            lines.push(`📅 ${dayObj ? dayObj.label : ''} • ${plan.title || 'Buổi tập Gym'}`);
            lines.push(`━━━━━━━━━━━━━━━━━━━━`);
            plan.items.forEach((ex, i) => {
                const tech = ex.techniqueTag ? ` [${ex.techniqueTag}]` : '';
                const logs = ensureExerciseSetLogs(ex);
                const loggedStr = logs.filter(s => s.weight).map((s, idx) => `S${idx + 1}: ${s.weight}kg×${s.reps}`).join(', ');
                lines.push(`${i + 1}. ${ex.name}${tech}`);
                lines.push(`   • Nhóm cơ: ${ex.muscle} | ${ex.sets} hiệp × ${ex.reps} reps | Nghỉ: ${ex.rest || 60}s`);
                if (ex.note) lines.push(`   • Mức tạ / Ghi chú: ${ex.note}`);
                if (loggedStr) lines.push(`   • Nhật ký tạ: ${loggedStr}`);
            });
            copyTextSafe(lines.join('\n'), 'Đã sao chép Giáo án buổi tập hôm nay để gửi Zalo!');
        }

        // =========================================================================
        // MÁY TÍNH LẮP BÁNH TẠ MỖI BÊN & HIỆP KHỞI ĐỘNG (PLATE & WARM-UP CALCULATOR)
        // =========================================================================
        function openPlateWarmupModal(defaultWeightKg = 80, exTitle = 'Tính Bánh Tạ & Hiệp Khởi Động') {
            const titleEl = document.getElementById('plateModalExerciseTitle');
            const inputEl = document.getElementById('plateTargetWeightInput');
            if (titleEl) titleEl.innerText = exTitle;
            if (inputEl) inputEl.value = defaultWeightKg > 0 ? defaultWeightKg : 60;
            renderPlateWarmupCalculation();
            document.getElementById('plateWarmupModal')?.classList.remove('hidden');
        }

        function openPlateWarmupModalFromEx(exIdx) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[exIdx]) return;
            const ex = plan.items[exIdx];
            const logs = ensureExerciseSetLogs(ex);
            const firstLogW = parseFloat(logs[0]?.weight) || 0;
            const targetW = firstLogW > 0 ? firstLogW : (extractSuggestedWeightFromNote(ex) || 60);
            openPlateWarmupModal(targetW, ex.name);
        }

        function closePlateWarmupModal() {
            document.getElementById('plateWarmupModal')?.classList.add('hidden');
        }

        function adjustPlateTargetWeight(delta) {
            const inputEl = document.getElementById('plateTargetWeightInput');
            if (!inputEl) return;
            const cur = parseFloat(inputEl.value) || 0;
            inputEl.value = Math.max(0, +(cur + delta).toFixed(1));
            renderPlateWarmupCalculation();
        }

        function calculatePlatesPerSide(totalWeight, barWeight) {
            let remPerSide = (totalWeight - barWeight) / 2;
            if (remPerSide <= 0) return { perSide: 0, plates: [], remainder: 0 };
            const availablePlates = [
                { w: 20, color: 'bg-zinc-900 text-white border-zinc-300', h: 'h-14' },
                { w: 15, color: 'bg-zinc-900 text-white border-zinc-300', h: 'h-12' },
                { w: 10, color: 'bg-zinc-900 text-white border-zinc-300', h: 'h-11' },
                { w: 5, color: 'bg-slate-100 text-slate-900 border-slate-300', h: 'h-10' },
                { w: 2.5, color: 'bg-slate-700 text-white border-slate-500', h: 'h-9' },
                { w: 1.25, color: 'bg-zinc-900 text-white border-zinc-300', h: 'h-8' }
            ];
            const chosen = [];
            availablePlates.forEach(p => {
                while (remPerSide >= p.w - 0.01) {
                    chosen.push(p);
                    remPerSide = +(remPerSide - p.w).toFixed(2);
                }
            });
            return {
                perSide: +((totalWeight - barWeight) / 2).toFixed(2),
                plates: chosen,
                remainder: remPerSide
            };
        }

        function renderPlateWarmupCalculation() {
            const totalW = parseFloat(document.getElementById('plateTargetWeightInput')?.value) || 0;
            const barW = parseFloat(document.getElementById('plateBarWeightSelect')?.value) || 0;
            const badgeEl = document.getElementById('platePerSideWeightBadge');
            const stackEl = document.getElementById('plateVisualStackContainer');
            const textEl = document.getElementById('plateTextSummary');
            const warmupEl = document.getElementById('warmupSetsPyramidList');

            if (!stackEl || !warmupEl) return;

            if (totalW <= barW) {
                if (badgeEl) badgeEl.innerText = 'Mỗi bên: 0 kg';
                stackEl.innerHTML = `<span class="text-xs text-slate-400 italic">Chỉ dùng thanh đòn không (${barW} kg) — Không cần lắp thêm bánh tạ.</span>`;
                if (textEl) textEl.innerText = '';
            } else {
                const res = calculatePlatesPerSide(totalW, barW);
                if (badgeEl) badgeEl.innerText = `Mỗi bên: ${res.perSide} kg`;

                const grouped = {};
                res.plates.forEach(p => { grouped[p.w] = (grouped[p.w] || 0) + 1; });
                const summaryParts = Object.keys(grouped).sort((a, b) => parseFloat(b) - parseFloat(a)).map(w => `${grouped[w]} bánh ${w}kg`);

                stackEl.innerHTML = `
                    <div class="h-3 w-8 bg-slate-500 rounded-l-md"></div>
                    ${res.plates.map(p => `<div class="${p.color} ${p.h} px-2.5 rounded-md border flex items-center justify-center font-extrabold text-xs shadow">${p.w}</div>`).join('')}
                    <div class="h-3 w-6 bg-slate-500 rounded-r-md"></div>
                `;
                if (textEl) {
                    textEl.innerHTML = summaryParts.length > 0
                        ? `👉 Lắp mỗi bên đòn: <strong class="text-zinc-900 ">${summaryParts.join(' + ')}</strong> ${res.remainder > 0 ? `(Dư ${res.remainder}kg mỗi bên)` : ''}`
                        : '';
                }
            }

            const warmupSteps = [
                { label: 'Hiệp Khởi động 1 (50%)', pct: 0.50, reps: '10 reps', note: 'Làm nóng khớp, kiểm tra quỹ đạo' },
                { label: 'Hiệp Khởi động 2 (70%)', pct: 0.70, reps: '6 reps', note: 'Tăng tốc độ phát lực, không mỏi' },
                { label: 'Hiệp Khởi động 3 (85%)', pct: 0.85, reps: '2-3 reps', note: 'Kích hoạt thần kinh (Potentiation)' },
                { label: 'Hiệp Chính (Working Set 100%)', pct: 1.00, reps: 'Theo giáo án', note: 'Vào hiệp chính! Nghỉ 90-120s trước khi đẩy' }
            ];

            warmupEl.innerHTML = warmupSteps.map((st, idx) => {
                const rawW = totalW * st.pct;
                const roundedW = Math.max(barW, Math.round(rawW / 2.5) * 2.5);
                const plateInfo = calculatePlatesPerSide(roundedW, barW);
                const perSideStr = plateInfo.perSide > 0 ? `${plateInfo.perSide}kg/bên` : 'Đòn không';
                const isWorking = idx === 3;
                return `
                    <div class="p-2.5 rounded-xl border ${isWorking ? 'bg-zinc-50 border-zinc-300 ' : 'bg-slate-50 border-slate-200 '} flex justify-between items-center gap-2">
                        <div>
                            <div class="font-extrabold ${isWorking ? 'text-black ' : 'text-slate-800 '}">${st.label}</div>
                            <div class="text-[11px] text-slate-600 ">${st.note}</div>
                        </div>
                        <div class="text-right flex-shrink-0">
                            <div class="text-sm font-extrabold ${isWorking ? 'text-zinc-900 ' : 'text-black '}">${roundedW} kg × ${st.reps}</div>
                            <div class="text-[10px] font-semibold text-slate-500 ">(${perSideStr})</div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function resetCurrentDaySetLogs() {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !Array.isArray(plan.items)) return;
            plan.items.forEach(ex => {
                if (Array.isArray(ex.setLogs)) {
                    ex.setLogs.forEach(s => { s.done = false; });
                }
            });
            renderCurrentDayWorkout();
            saveWorkingDraftToLocal();
            showToastNotification('Đã đặt lại trạng thái tích chọn các hiệp trong ngày!', '🔄');
        }

        function openExerciseDemoModal(exIdOrName, customMuscle = '', customCue = '') {
            const libEx = EXERCISE_LIBRARY.find(e => e.id === exIdOrName || e.name === exIdOrName);
            const exName = libEx ? libEx.name : exIdOrName;
            const exMuscle = libEx ? libEx.muscle : (customMuscle || 'Nhóm cơ mục tiêu');
            const exCue = libEx ? libEx.cue : (customCue || 'Giữ cột sống trung lập, kiểm soát nhịp hạ tạ chậm 2-3 giây và phát lực dứt khoát.');
            const svgType = libEx ? libEx.svgType : 'chest_mid';

            document.getElementById('demoModalExName').innerText = exName;
            document.getElementById('demoModalExMuscle').innerText = '🎯 Nhóm cơ: ' + exMuscle;
            document.getElementById('demoModalCueText').innerHTML = `💡 <strong>Chỉ dẫn kỹ thuật chuẩn:</strong> ${exCue}`;

            const previewBox = document.getElementById('demoModalAnimatedPreview');
            if (previewBox) {
                previewBox.innerHTML = `
                    <div class="flex items-center justify-around w-full px-4">
                        <div class="text-center space-y-1">
                            <div class="w-20 h-40 mx-auto transition-transform duration-700 animate-pulse">
                                ${libEx && libEx.anatomy ? renderAnatomySVG(libEx.anatomy.view, libEx.anatomy.primary, libEx.anatomy.secondary) : generateAnatomySVG(libEx || svgType)}
                            </div>
                        </div>
                        <div class="flex-1 max-w-[240px] space-y-2.5 pl-4">
                            <div class="text-[11px] font-bold text-zinc-500 uppercase">Nhịp chuyển động khuyến nghị:</div>
                            <div class="space-y-1.5 text-[11px]">
                                <div class="flex justify-between bg-slate-900/90 px-2.5 py-1.5 rounded-lg border border-slate-700">
                                    <span class="text-zinc-500">1. Hạ tạ (Eccentric):</span>
                                    <strong class="text-white">2 - 3 giây (Hít vào)</strong>
                                </div>
                                <div class="flex justify-between bg-slate-900/90 px-2.5 py-1.5 rounded-lg border border-slate-700">
                                    <span class="text-zinc-500">2. Giữ căng (Stretch/Peak):</span>
                                    <strong class="text-white">1 giây (Siết cơ)</strong>
                                </div>
                                <div class="flex justify-between bg-slate-900/90 px-2.5 py-1.5 rounded-lg border border-slate-700">
                                    <span class="text-zinc-500">3. Phát lực (Concentric):</span>
                                    <strong class="text-white">1 giây (Thở ra)</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }

            const cleanEnglishName = exName.split('(')[0].replace(/^[0-9A-Z]+\.\s*/i, '').trim();
            const ytQuery = encodeURIComponent(`${cleanEnglishName} exercise form shorts`);
            const gifQuery = encodeURIComponent(`${cleanEnglishName} exercise proper form gif`);

            const ytLink = document.getElementById('demoModalYoutubeShortsLink');
            const gifLink = document.getElementById('demoModalGifSearchLink');
            if (ytLink) ytLink.href = `https://www.youtube.com/results?search_query=${ytQuery}`;
            if (gifLink) gifLink.href = `https://www.google.com/search?q=${gifQuery}&udm=2`;

            document.getElementById('exerciseDemoModal')?.classList.remove('hidden');
        }

        function closeExerciseDemoModal() {
            document.getElementById('exerciseDemoModal')?.classList.add('hidden');
        }

        function closeAllExerciseRowToolsMenus() {
            if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
            document.querySelectorAll('.ex-tools-menu-panel').forEach(el => {
                el.classList.add('hidden');
                el.classList.remove('ex-tools-menu-fixed');
                el.style.top = '';
                el.style.left = '';
                el.style.right = '';
                el.style.maxHeight = '';
            });
        }

        function toggleExerciseRowToolsMenu(menuId, evt) {
            if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
            const target = document.getElementById(menuId);
            if (!target) return;
            const willOpen = target.classList.contains('hidden');
            closeAllExerciseRowToolsMenus();
            if (!willOpen) return;

            target.classList.remove('hidden');
            const triggerBtn = evt?.currentTarget || document.querySelector(`[data-ex-tools-toggle="${menuId}"]`);
            if (triggerBtn && typeof triggerBtn.getBoundingClientRect === 'function') {
                const btnRect = triggerBtn.getBoundingClientRect();
                target.classList.add('ex-tools-menu-fixed');
                target.style.right = 'auto';

                const menuWidth = target.offsetWidth || 248;
                const menuHeight = target.offsetHeight || 260;
                const margin = 12;
                const vw = window.innerWidth || 375;
                const vh = window.innerHeight || 700;

                // Căn ngang không bao giờ tràn mép trái/phải màn hình
                let leftPos = btnRect.right - menuWidth;
                if (leftPos < margin) leftPos = margin;
                if (leftPos + menuWidth > vw - margin) leftPos = Math.max(margin, vw - menuWidth - margin);

                // Tự động lật mở lên trên nếu thiếu khoảng trống phía dưới (tránh cắt cụt ở 1–2 dòng cuối bảng Desktop & đáy màn hình)
                const spaceBelow = vh - btnRect.bottom - margin;
                const spaceAbove = btnRect.top - margin;
                let topPos;
                if (spaceBelow >= menuHeight || spaceBelow >= spaceAbove) {
                    topPos = Math.min(vh - margin - Math.min(menuHeight, vh - margin * 2), btnRect.bottom + 6);
                } else {
                    topPos = Math.max(margin, btnRect.top - menuHeight - 6);
                }
                target.style.left = `${Math.round(leftPos)}px`;
                target.style.top = `${Math.round(topPos)}px`;
                target.style.maxHeight = `${Math.max(180, vh - margin * 2)}px`;
            }
        }

        if (typeof document !== 'undefined' && !window._exToolsClickOutsideBound) {
            window._exToolsClickOutsideBound = true;
            document.addEventListener('click', (e) => {
                if (e.target && typeof e.target.closest === 'function' && (e.target.closest('.ex-tools-menu-panel') || e.target.closest('[data-ex-tools-toggle]'))) {
                    return;
                }
                closeAllExerciseRowToolsMenus();
            });
            window.addEventListener('scroll', () => {
                if (document.querySelector('.ex-tools-menu-panel:not(.hidden)')) {
                    closeAllExerciseRowToolsMenus();
                }
            }, { passive: true });
            window.addEventListener('resize', () => {
                if (document.querySelector('.ex-tools-menu-panel:not(.hidden)')) {
                    closeAllExerciseRowToolsMenus();
                }
            });
        }

        function buildExerciseToolsMenuHtml(menuId, idx, ex, origEx, safeExKey, canEditWorkout, totalItems) {
            const techTag = ex.techniqueTag || '';
            const tempoVal = String(ex.tempo || '3-0-1-0').replace(/"/g, '&quot;');
            const rirVal = String(ex.rir || '1-2 RIR').replace(/"/g, '&quot;');
            return `
                <div class="relative inline-block no-print">
                    <button type="button" data-ex-tools-toggle="${menuId}" onclick="toggleExerciseRowToolsMenu('${menuId}', event)" class="min-w-[34px] min-h-[30px] px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-extrabold transition flex items-center justify-center" title="Công cụ bài tập (Mẫu tập, Lắp tạ, Đổi bài, Tempo/RIR...)">⋯</button>
                    <div id="${menuId}" class="hidden ex-tools-menu-panel space-y-0.5" onclick="event.stopPropagation()">
                        <button type="button" onclick="closeAllExerciseRowToolsMenus(); openExerciseDemoModal('${safeExKey}')" class="ex-tools-menu-item">🎥 Xem mẫu tập &amp; kỹ thuật</button>
                        <button type="button" onclick="closeAllExerciseRowToolsMenus(); openPlateWarmupModalFromEx(${idx})" class="ex-tools-menu-item">💿 Tính bánh tạ &amp; khởi động</button>
                        <button type="button" onclick="closeAllExerciseRowToolsMenus(); openFormCheckModalFromEx(${idx})" class="ex-tools-menu-item">📹 Gửi Check Form cho PT</button>
                        ${canEditWorkout ? `<button type="button" onclick="closeAllExerciseRowToolsMenus(); quickSwapSameMuscleExercise(${idx})" class="ex-tools-menu-item">🔀 Đổi bài (Máy đang bận)</button>` : ''}
                        ${canEditWorkout ? `<button type="button" onclick="closeAllExerciseRowToolsMenus(); cycleExerciseTechniqueTag(${idx})" class="ex-tools-menu-item">🏷️ ${techTag ? `Nhãn: ${escapeHtmlVi(techTag)}` : 'Gắn nhãn Superset / Drop Set'}</button>` : ''}
                        ${canEditWorkout && idx < totalItems - 1 ? `<button type="button" onclick="closeAllExerciseRowToolsMenus(); toggleLinkSupersetWithNext(${idx})" class="ex-tools-menu-item">${origEx.linkedWithNext ? '🔗 Tách Superset bài dưới' : '🔗 Ghép Superset bài dưới'}</button>` : ''}
                        <div class="border-t border-slate-100 my-1 pt-1.5 px-1.5 space-y-1.5">
                            <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Nhịp độ Tempo &amp; RIR</div>
                            <div class="grid grid-cols-2 gap-1.5">
                                <input type="text" ${!canEditWorkout ? 'readonly' : ''} value="${tempoVal}" placeholder="3-0-1-0" oninput="updateWorkoutItem(${idx}, 'tempo', this.value)" class="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-center text-[11px] font-bold text-slate-800 outline-none" title="Tempo: Hạ - Dừng - Đẩy - Dừng">
                                <input type="text" ${!canEditWorkout ? 'readonly' : ''} value="${rirVal}" placeholder="1-2 RIR" oninput="updateWorkoutItem(${idx}, 'rir', this.value)" class="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-center text-[11px] font-bold text-slate-800 outline-none" title="RIR: Số reps dự trữ">
                            </div>
                        </div>
                        ${canEditWorkout ? `
                        <div class="border-t border-slate-100 my-1 pt-1 grid grid-cols-2 gap-1">
                            <button type="button" onclick="closeAllExerciseRowToolsMenus(); moveWorkoutExercise(${idx}, -1)" class="px-2 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold transition">▲ Lên</button>
                            <button type="button" onclick="closeAllExerciseRowToolsMenus(); moveWorkoutExercise(${idx}, 1)" class="px-2 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] font-bold transition">▼ Xuống</button>
                        </div>
                        <button type="button" onclick="closeAllExerciseRowToolsMenus(); removeWorkoutItem(${idx})" class="ex-tools-menu-item ex-tools-menu-item-danger">✕ Xóa bài khỏi buổi</button>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        function renderCurrentDayWorkout() {
            renderDeloadModeUI();
            renderExpressWorkoutModeUI();
            if (typeof applyTravelWorkoutModeUI === 'function') applyTravelWorkoutModeUI();
            const activeDaysList = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const dayObj = activeDaysList.find(d => d.key === currentSelectedDay) || activeDaysList[0] || { key: currentSelectedDay, label: currentSelectedDay };
            const plan = weeklyWorkoutPlan[currentSelectedDay] || { title: '', items: [] };

            const dayBadgeEl = document.getElementById('currentDayBadge');
            const dayTitleEl = document.getElementById('currentDayTitle');
            if (dayBadgeEl) dayBadgeEl.innerText = dayObj.label;
            if (dayTitleEl) dayTitleEl.value = plan.title;
            if (typeof populateDuplicateDaySelector === 'function') populateDuplicateDaySelector();

            const tbody = document.getElementById('workoutDayTableBody');
            const cardsContainer = document.getElementById('workoutDayCardsContainer');
            if (!tbody || !cardsContainer) return;

            tbody.innerHTML = '';
            cardsContainer.innerHTML = '';

            const canEditWorkout = !currentUser || isCurrentUserCoachOrAdmin() || memberPermissions.editWorkoutPlan;

            let totalSets = 0;
            let completedSets = 0;

            if (plan.items.length === 0) {
                const emptyHtml = `<div class="py-6 text-center text-slate-400 italic bg-white rounded-xl border border-slate-200 text-xs">Ngày này chưa có bài tập (Ngày nghỉ).</div>`;
                tbody.innerHTML = `<tr><td colspan="7" class="py-6 text-center text-slate-400 italic">Ngày này chưa có bài tập (Ngày nghỉ).</td></tr>`;
                cardsContainer.innerHTML = emptyHtml;
            } else {
                const isScaledSetsMode = isDeloadWeek || isExpressWorkoutMode;
                plan.items.forEach((origEx, idx) => {
                    const ex = (typeof isTravelWorkoutMode !== 'undefined' && isTravelWorkoutMode && typeof getTravelExerciseVariant === 'function')
                        ? getTravelExerciseVariant(origEx)
                        : origEx;
                    const rawSets = parseInt(ex.sets) || 0;
                    const numSets = getDeloadEffectiveSets(rawSets);
                    const effRest = getEffectiveRestSeconds(ex.rest || 60, false);
                    totalSets += numSets;
                    const allSetLogs = ensureExerciseSetLogs(ex);
                    const setLogs = allSetLogs.slice(0, numSets);
                    const doneCount = setLogs.filter(s => s.done).length;
                    completedSets += doneCount;

                    const warnings = getExerciseWarnings(ex.id || ex.name);
                    const isFlagged = warnings.length > 0;
                    const hasContraindicated = warnings.some(w => w.severity === 'contraindicated');
                    const swapId = isFlagged ? warnings.find(w => w.safeSwapId)?.safeSwapId : null;

                    let warningHtml = '';
                    if (isFlagged) {
                        warningHtml = warnings.map(w => w.severity === 'contraindicated'
                            ? `<div class="mt-1 text-[11px] font-semibold text-rose-800 bg-rose-50 border border-rose-300 px-2.5 py-1 rounded-lg">${w.message}</div>`
                            : `<div class="mt-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-300 px-2.5 py-1 rounded-lg">${w.message}</div>`
                        ).join('');
                    }

                    const setupNoteVal = getExerciseSetupNote(origEx);
                    const setupNoteHtml = setupNoteVal
                        ? `<div class="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-orange-50/70 border border-orange-200 px-2 py-0.5 rounded-md">📌 ${setupNoteVal.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`
                        : '';

                    const swapBtnHtml = (swapId && canEditWorkout)
                        ? `<button type="button" onclick="swapFlaggedExerciseInSchedule(${idx}, '${swapId}')" class="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold rounded-lg shadow-2xs no-print">🔄 Đổi bài êm khớp</button>`
                        : '';

                    const safeExKey = String(ex.id || ex.name).replace(/'/g, "\\'");
                    const safeExName = String(ex.name || '').replace(/'/g, "\\'");
                    const overloadHint = getExerciseOverloadHint(ex);
                    const techTag = ex.techniqueTag || '';
                    const deloadBadgeHtml = isDeloadWeek
                        ? `<span class="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-extrabold rounded-md">🌿 Deload RPE 6</span>`
                        : '';
                    const expressBadgeHtml = isExpressWorkoutMode
                        ? `<span class="px-2 py-0.5 bg-orange-600 text-white text-[10px] font-extrabold rounded-md">⚡ Express 30p</span>`
                        : '';
                    const techBadgeHtml = techTag
                        ? `<span class="px-2 py-0.5 bg-slate-800 text-white text-[10px] font-bold rounded-md">${escapeHtmlVi(techTag)}</span>`
                        : '';
                    const tempoRirMeta = (ex.tempo || ex.rir)
                        ? `<span class="text-[10px] text-slate-400 font-semibold tabular-nums">${escapeHtmlVi(ex.tempo || '3-0-1-0')} · ${escapeHtmlVi(ex.rir || '1-2 RIR')}</span>`
                        : '';

                    const primaryActionButtonsHtml = `
                        ${deloadBadgeHtml}
                        ${expressBadgeHtml}
                        ${techBadgeHtml}
                        <button type="button" onclick="openGymFocusMode(${idx})" class="px-2.5 py-1 bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-extrabold rounded-lg shadow-2xs transition no-print" title="Mở chế độ tập bài này kèm đồng hồ nghỉ & chỉnh tạ +/-">🔥 Tập bài này</button>
                        ${swapBtnHtml}
                    `;

                    const deskToolsMenuHtml = buildExerciseToolsMenuHtml(`exToolsMenu_desk_${idx}`, idx, ex, origEx, safeExKey, canEditWorkout, plan.items.length);
                    const mobToolsMenuHtml = buildExerciseToolsMenuHtml(`exToolsMenu_mob_${idx}`, idx, ex, origEx, safeExKey, canEditWorkout, plan.items.length);

                    const setChecklistHtml = `
                        <div class="mt-2 pt-2 border-t border-slate-200/80 space-y-1.5 no-print">
                            ${overloadHint.badgeHtml ? `<div>${overloadHint.badgeHtml}</div>` : ''}
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="text-[10px] font-extrabold text-slate-500 uppercase mr-0.5">📋 Hiệp (${doneCount}/${numSets}${isScaledSetsMode && numSets !== rawSets ? ` • Gốc ${rawSets}` : ''}):</span>
                                ${setLogs.map((sLog, sIdx) => {
                                    const dispWeight = (isDeloadWeek && !sLog.done && sLog.weight) ? getDeloadReducedWeight(sLog.weight) : (sLog.weight || '');
                                    const autoProgW = (typeof getAutoProgressionPlaceholderWeight === 'function') ? getAutoProgressionPlaceholderWeight(ex, overloadHint) : (overloadHint.nextWeight || '');
                                    const autoProgReps = overloadHint.lastReps || (String(ex.reps || '10').split('-')[0]) || '10';
                                    return `
                                    <div class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] transition ${sLog.done ? 'bg-zinc-100 border-zinc-300 text-black font-bold shadow-sm' : (isDeloadWeek ? 'bg-zinc-50 border-zinc-300 text-black' : 'bg-slate-50 border-slate-300 text-slate-700')}">
                                        <input type="checkbox" ${sLog.done ? 'checked' : ''} onchange="toggleWorkoutSetDone(${idx}, ${sIdx}, this.checked)" class="w-3.5 h-3.5 accent-zinc-900 cursor-pointer" title="Tích hoàn thành Hiệp ${sIdx + 1}">
                                        <span class="text-[10px] font-extrabold text-black">S${sIdx + 1}:</span>
                                        <input type="text" value="${dispWeight}" placeholder="${autoProgW ? autoProgW : 'kg'}" data-suggested-weight="${autoProgW || ''}" title="${autoProgW ? 'Gợi ý tăng tạ tự động tuần này: ' + autoProgW + 'kg' : 'Nhập số kg'}" oninput="updateActualSetLogValue(${idx}, ${sIdx}, 'weight', this.value)" class="auto-prog-placeholder w-12 bg-white border border-slate-300 rounded px-1 py-0.5 text-center text-[10px] font-bold text-slate-800 outline-none">
                                        <span class="text-[9px] text-slate-400">×</span>
                                        <input type="text" value="${sLog.reps || ''}" placeholder="${autoProgReps}" oninput="updateActualSetLogValue(${idx}, ${sIdx}, 'reps', this.value)" class="auto-prog-placeholder w-10 bg-white border border-slate-300 rounded px-1 py-0.5 text-center text-[10px] font-semibold text-slate-700 outline-none">
                                    </div>
                                `}).join('')}
                                <div class="inline-flex items-center gap-1">
                                    <button type="button" onclick="nudgeExerciseActiveSetWeight(${idx}, -2.5)" class="min-h-[28px] px-2 py-0.5 bg-white hover:bg-slate-100 active:scale-95 text-slate-700 border border-slate-300 rounded-lg text-[10px] font-bold transition tabular-nums" title="Giảm 2.5kg cho hiệp tiếp theo">−2.5kg</button>
                                    <button type="button" onclick="nudgeExerciseActiveSetWeight(${idx}, 2.5)" class="min-h-[28px] px-2 py-0.5 bg-white hover:bg-orange-50 active:scale-95 text-orange-700 border border-orange-300 rounded-lg text-[10px] font-bold transition tabular-nums" title="Tăng 2.5kg cho hiệp tiếp theo">+2.5kg</button>
                                    ${numSets > 1 ? `<button type="button" onclick="copySet1ToAllSets(${idx})" class="min-h-[28px] px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-300 rounded-lg text-[10px] font-bold transition" title="Sao chép nhanh kg & reps của Hiệp 1 cho các hiệp còn lại">⚡ Giống S1</button>` : ''}
                                </div>
                            </div>
                        </div>
                    `;

                    const tr = document.createElement('tr');
                    tr.className = isFlagged
                        ? (hasContraindicated ? 'bg-rose-50/40 border-l-4 border-l-rose-600' : 'bg-amber-50/40 border-l-4 border-l-amber-500')
                        : (isDeloadWeek ? 'bg-slate-50/80 border-l-4 border-l-slate-500' : (techTag.includes('Superset') ? 'bg-slate-50/60 border-l-4 border-l-slate-400' : (doneCount === numSets && numSets > 0 ? 'bg-zinc-50' : 'bg-white')));
                    tr.innerHTML = `
                        <td class="py-2.5 px-2 font-bold align-top text-center tabular-nums ${isFlagged ? (hasContraindicated ? 'text-rose-700' : 'text-amber-800') : 'text-slate-500'}">
                            #${idx + 1}
                        </td>
                        <td class="py-2.5 px-2 align-top">
                            <div class="font-bold text-slate-800 flex flex-wrap items-center gap-1.5">
                                ${isFlagged ? (hasContraindicated ? '<span class="bg-rose-600 text-white text-[10px] px-1.5 py-0.5 rounded uppercase font-extrabold">⛔ Chống chỉ định</span>' : '<span class="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded font-extrabold">⚠️ Lưu ý</span>') : ''}
                                ${typeof buildEquipmentBadgeHtml === 'function' ? buildEquipmentBadgeHtml(ex, true) : ''}
                                <span>${ex.name}</span>
                                ${primaryActionButtonsHtml}
                            </div>
                            ${tempoRirMeta ? `<div class="mt-0.5">${tempoRirMeta}</div>` : ''}
                            ${setupNoteHtml}
                            ${warningHtml}
                            ${setChecklistHtml}
                        </td>
                        <td class="py-2.5 px-2 align-top text-slate-700 font-medium">${ex.muscle}</td>
                        <td class="py-2.5 px-2 align-top text-center">
                            ${isScaledSetsMode
                                ? `<div class="flex flex-col items-center">
                                    <span class="px-2.5 py-0.5 ${isExpressWorkoutMode ? 'bg-orange-50 text-orange-700 border-orange-300' : 'bg-zinc-100 text-black border-zinc-300'} border rounded font-extrabold text-xs">${numSets}</span>
                                    ${numSets !== rawSets ? `<span class="text-[10px] text-slate-400 line-through">Gốc: ${rawSets}</span>` : ''}
                                   </div>`
                                : `<input type="number" ${!canEditWorkout ? 'readonly' : ''} value="${ex.sets}" min="1" max="15" onchange="updateWorkoutItem(${idx}, 'sets', this.value); renderCurrentDayWorkout();" class="w-12 bg-white border border-slate-300 rounded p-1 text-center font-bold text-zinc-900">`
                            }
                        </td>
                        <td class="py-2.5 px-2 align-top text-center">
                            <input type="text" ${!canEditWorkout ? 'readonly' : ''} value="${ex.reps}" oninput="updateWorkoutItem(${idx}, 'reps', this.value)" class="w-16 bg-white border border-slate-300 rounded p-1 text-center font-semibold">
                        </td>
                        <td class="py-2.5 px-2 align-top text-center">
                            <input type="text" value="${ex.note}" oninput="updateWorkoutItem(${idx}, 'note', this.value)" class="w-40 bg-white border ${isFlagged ? (hasContraindicated ? 'border-rose-400 text-rose-800 font-bold' : 'border-amber-400 text-amber-800 font-bold') : 'border-slate-300 text-slate-700'} rounded p-1 text-center">
                            ${isDeloadWeek ? `<div class="text-[10px] text-black font-extrabold mt-0.5">🌿 Deload RPE 6 (-15% tạ${overloadHint.nextWeight ? `: ~${overloadHint.nextWeight}kg` : ''})</div>` : ''}
                            <div>${buildRpeExplainChipHtml(ex.note, isDeloadWeek)}</div>
                        </td>
                        <td class="py-2.5 px-2 align-top text-center">
                            <div class="flex items-center justify-center gap-1.5">
                                <button type="button" onclick="startRestTimer(${effRest}, '${safeExName}')" class="px-2.5 py-1 bg-slate-800 hover:bg-orange-600 text-white text-[10px] font-bold rounded-lg transition shadow-2xs whitespace-nowrap no-print" title="Bấm để bắt đầu đếm giờ nghỉ ${effRest} giây">⏱️ ${effRest}s</button>
                                ${deskToolsMenuHtml}
                            </div>
                        </td>
                    `;
                    const prevLinked = idx > 0 && !!(plan.items[idx - 1]?.linkedWithNext || (plan.items[idx - 1]?.techniqueTag || '').includes('Superset'));
                    const currLinked = idx < plan.items.length - 1 && !!(origEx.linkedWithNext || techTag.includes('Superset'));
                    const bracketClass = (currLinked && !prevLinked)
                        ? 'superset-bracket-start'
                        : (currLinked && prevLinked ? 'superset-bracket-middle' : (!currLinked && prevLinked ? 'superset-bracket-end' : ''));
                    if (bracketClass) tr.classList.add(bracketClass);
                    tbody.appendChild(tr);

                    const cardDiv = document.createElement('div');
                    cardDiv.className = isFlagged
                        ? (hasContraindicated ? 'p-3.5 rounded-2xl bg-rose-50/40 border-2 border-rose-300 space-y-2.5 shadow-sm' : 'p-3.5 rounded-2xl bg-amber-50/40 border border-amber-300 space-y-2.5 shadow-sm')
                        : (doneCount === numSets && numSets > 0 ? 'p-3.5 rounded-2xl bg-zinc-50 border border-zinc-300 space-y-2.5 shadow-sm' : (isDeloadWeek ? 'p-3.5 rounded-2xl bg-slate-50 border border-slate-300 space-y-2.5 shadow-sm' : 'p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2.5 shadow-sm'));
                    cardDiv.innerHTML = `
                        <div class="flex justify-between items-start gap-2">
                            <div class="min-w-0">
                                <div class="flex items-center gap-1.5 flex-wrap">
                                    <span class="text-[10px] font-extrabold px-2 py-0.5 rounded bg-slate-200 text-slate-700 tabular-nums">#${idx + 1}</span>
                                    ${typeof buildEquipmentBadgeHtml === 'function' ? buildEquipmentBadgeHtml(ex, true) : ''}
                                    ${isFlagged ? (hasContraindicated ? '<span class="bg-rose-600 text-white text-[10px] px-1.5 py-0.5 rounded uppercase font-extrabold">⛔ Chống chỉ định</span>' : '<span class="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded font-extrabold">⚠️ Lưu ý</span>') : ''}
                                    ${deloadBadgeHtml}
                                    ${expressBadgeHtml}
                                    ${techBadgeHtml}
                                    <span class="text-[11px] font-semibold text-slate-500">${ex.muscle}</span>
                                </div>
                                <h4 class="text-xs font-extrabold text-slate-900 mt-1 leading-snug">${ex.name}</h4>
                                ${tempoRirMeta ? `<div class="mt-0.5">${tempoRirMeta}</div>` : ''}
                                ${setupNoteHtml}
                            </div>
                            <div class="shrink-0">
                                ${mobToolsMenuHtml}
                            </div>
                        </div>
                        ${warningHtml}
                        <div class="grid grid-cols-3 gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200 text-center text-xs">
                            <div>
                                <span class="text-[10px] text-slate-400 block">Sets × Reps</span>
                                <strong class="tabular-nums ${isExpressWorkoutMode ? 'text-orange-600' : 'text-zinc-900'}">${numSets} × ${ex.reps}</strong>
                                ${isScaledSetsMode && numSets !== rawSets ? `<span class="text-[9px] text-slate-400 block line-through">Gốc: ${rawSets}</span>` : ''}
                            </div>
                            <div>
                                <span class="text-[10px] text-slate-400 block">Mức tạ / Note</span>
                                <input type="text" value="${ex.note}" oninput="updateWorkoutItem(${idx}, 'note', this.value)" class="w-full bg-white border border-slate-300 rounded px-1 py-0.5 text-center text-[11px] font-semibold text-slate-700 outline-none">
                                ${buildRpeExplainChipHtml(ex.note, isDeloadWeek)}
                            </div>
                            <div class="flex flex-col justify-center">
                                <span class="text-[10px] text-slate-400 block">Nghỉ hiệp</span>
                                <button type="button" onclick="startRestTimer(${effRest}, '${safeExName}')" class="px-2 py-1 bg-slate-800 hover:bg-orange-600 text-white text-[10px] font-bold rounded-lg transition shadow-2xs w-full mt-0.5">⏱️ ${effRest}s</button>
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5 no-print">
                            <button type="button" onclick="openGymFocusMode(${idx})" class="flex-1 min-h-[38px] px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold rounded-xl shadow-2xs transition">🔥 Tập bài này</button>
                            ${swapBtnHtml}
                        </div>
                        ${setChecklistHtml}
                    `;
                    if (bracketClass) cardDiv.classList.add(bracketClass);
                    if (currLinked) {
                        const connector = document.createElement('div');
                        connector.className = 'pl-3 py-1 flex items-center gap-2 text-[11px] font-extrabold text-zinc-900';
                        connector.innerHTML = `<span class="superset-connector-pill">⚡ GHÉP SUPERSET VỚI BÀI #${idx + 2} • Nghỉ chung ${effRest}s</span>`;
                        cardDiv.appendChild(connector);
                    }
                    cardsContainer.appendChild(cardDiv);
                });
            }
            if (typeof renderMuscleRecoveryHeatmap === 'function') renderMuscleRecoveryHeatmap();

            const dayTotalSetsEl = document.getElementById('dayTotalSets');
            if (dayTotalSetsEl) dayTotalSetsEl.innerText = totalSets;
            const compBadge = document.getElementById('dayCompletedSetsBadge');
            const modeTag = isExpressWorkoutMode ? ' (Express)' : (isDeloadWeek ? ' (Deload)' : '');
            if (compBadge) compBadge.innerText = `${completedSets}/${totalSets} hiệp${modeTag}`;
            const estDurBadge = document.getElementById('dayEstimatedDurationBadge');
            if (estDurBadge) {
                const estMin = estimateWorkoutDurationMinutes(plan.items || []);
                estDurBadge.innerText = estMin > 0 ? `~${estMin} phút` : 'Ngày nghỉ';
            }
            updateDayTotalVolumeBadgeOnly();
            if (typeof renderWorkoutWeeklySummaryStrip === 'function') {
                renderWorkoutWeeklySummaryStrip();
            }
            if (typeof renderPtRecentClientsQuickBar === 'function') {
                renderPtRecentClientsQuickBar();
            }
            if (typeof renderWorkoutSessionHistoryUI === 'function') {
                renderWorkoutSessionHistoryUI();
            }
            if (typeof renderWeeklyVolumeDashboard === 'function') {
                renderWeeklyVolumeDashboard();
            }
            if (typeof renderMemberTodayActionCard === 'function') {
                renderMemberTodayActionCard();
            }
            if (document.documentElement.classList.contains('dark')) {
                applyDarkModeUI(true);
            }
        }

        // =========================================================================
        // 12B. ENGINE TỔNG HỢP KHỐI LƯỢNG TẬP TUẦN (VOLUME RADAR & OVERREACHING >22 SETS)
        // =========================================================================

        function classifyExerciseToMuscleGroups(ex) {
            const id = String(ex.id || '').toLowerCase();
            const name = String(ex.name || '').toLowerCase();
            const muscle = String(ex.muscle || '').toLowerCase();
            const combined = `${id} ${name} ${muscle}`;

            if (combined.includes('cardio') || combined.includes('zone 2')) return [];

            const matched = new Set();

            if (combined.includes('ngực') || combined.includes('chest') || combined.includes('bench') || combined.includes('pec') || combined.includes('push_up') || combined.includes('pushup') || combined.includes('dips') || combined.includes('fly')) {
                matched.add('chest');
            }
            if (combined.includes('lưng') || combined.includes('xô') || combined.includes('back') || combined.includes('lat') || combined.includes('row') || combined.includes('pull_up') || combined.includes('pulldown') || combined.includes('pullover') || combined.includes('deadlift') || combined.includes('block_pull') || combined.includes('chin-up')) {
                matched.add('back');
            }
            if (combined.includes('đùi trước') || combined.includes('quad') || combined.includes('squat') || combined.includes('leg_press') || combined.includes('leg press') || combined.includes('lunge') || combined.includes('step-up') || (combined.includes('extension') && !combined.includes('back_extension') && !combined.includes('tricep') && !combined.includes('lat extension'))) {
                matched.add('quads');
            }
            if (combined.includes('mông') || combined.includes('đùi sau') || combined.includes('glute') || combined.includes('hamstring') || combined.includes('rdl') || combined.includes('romanian') || combined.includes('hip_thrust') || combined.includes('hip thrust') || combined.includes('good_morning') || combined.includes('goodmorning') || combined.includes('leg curl') || combined.includes('leg_curl') || combined.includes('kickback') || combined.includes('abduction') || combined.includes('sumo') || combined.includes('swing') || combined.includes('bridge') || combined.includes('frog')) {
                matched.add('hams_glutes');
            }
            if (combined.includes('vai') || combined.includes('shoulder') || combined.includes('delt') || combined.includes('ohp') || combined.includes('overhead_press') || combined.includes('arnold') || combined.includes('lateral_raise') || combined.includes('lateral raise') || combined.includes('face_pull') || combined.includes('face pull') || combined.includes('upright row') || combined.includes('landmine')) {
                matched.add('shoulders');
            }
            if (combined.includes('tay trước') || combined.includes('bicep') || combined.includes('preacher') || (combined.includes('curl') && !combined.includes('leg'))) {
                matched.add('biceps');
            }
            if (combined.includes('tay sau') || combined.includes('tricep') || combined.includes('pushdown') || combined.includes('skull_crusher') || combined.includes('skull crusher')) {
                matched.add('triceps');
            }
            if (combined.includes('bụng') || combined.includes('core') || combined.includes('abs') || combined.includes('plank') || combined.includes('bắp chân') || combined.includes('calf') || combined.includes('calves') || combined.includes('farmer') || combined.includes('leg_raise') || combined.includes('leg raise') || combined.includes('pallof') || combined.includes('dead bug')) {
                matched.add('core_calves');
            }

            if (matched.size === 0) {
                if (combined.includes('chân')) { matched.add('quads'); matched.add('hams_glutes'); }
                else if (combined.includes('tay')) { matched.add('biceps'); matched.add('triceps'); }
            }

            return Array.from(matched);
        }

        function getVolumeStatusMeta(sets) {
            const tierMeta = (typeof getAthleteTierMeta === 'function') ? getAthleteTierMeta() : { optimalMin: 10, optimalMax: 18, nearMrvMax: 20, overloadAbove: 20 };
            if (sets === 0) {
                return {
                    statusText: 'Chưa tập',
                    badgeClass: 'bg-slate-100 text-slate-500 border-slate-200',
                    barColor: 'bg-slate-300',
                    textColor: 'text-slate-500'
                };
            }
            if (sets < tierMeta.optimalMin) {
                return {
                    statusText: 'Duy trì / Ít',
                    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
                    barColor: 'bg-sky-500',
                    textColor: 'text-sky-700'
                };
            }
            if (sets <= tierMeta.optimalMax) {
                return {
                    statusText: 'Tối ưu',
                    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                    barColor: 'bg-emerald-600',
                    textColor: 'text-emerald-700'
                };
            }
            if (sets <= tierMeta.nearMrvMax) {
                return {
                    statusText: 'Cận MRV ⓘ',
                    badgeClass: 'bg-amber-50 text-amber-900 border-amber-300 cursor-pointer hover:bg-amber-100',
                    barColor: 'bg-amber-500',
                    textColor: 'text-amber-800'
                };
            }
            return {
                statusText: '🚨 Quá tải MRV ⓘ',
                badgeClass: 'bg-rose-50 text-rose-800 border-rose-300 font-extrabold cursor-pointer',
                barColor: 'bg-orange-600',
                textColor: 'text-rose-800 font-extrabold'
            };
        }

        function calculateWeeklyMuscleVolume() {
            const totals = {};
            MUSCLE_VOLUME_GROUPS.forEach(g => { totals[g.key] = 0; });
            let totalAllSets = 0;

            const activeDays = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            activeDays.forEach(d => {
                const dayPlan = weeklyWorkoutPlan[d.key];
                if (dayPlan && Array.isArray(dayPlan.items)) {
                    dayPlan.items.forEach(ex => {
                        const rawS = Math.max(0, parseInt(ex.sets) || 0);
                        const effS = getDeloadEffectiveSets(rawS);
                        const warmupCount = Array.isArray(ex.setLogs)
                            ? ex.setLogs.slice(0, effS).filter(log => log && log.setType === 'W').length
                            : 0;
                        const s = Math.max(0, effS - warmupCount);
                        totalAllSets += s;
                        const groups = classifyExerciseToMuscleGroups(ex);
                        groups.forEach(gKey => {
                            if (totals[gKey] !== undefined) {
                                totals[gKey] += s;
                            }
                        });
                    });
                }
            });

            return { totals, totalAllSets };
        }

        function renderWeeklyVolumeDashboard() {
            const headlineEl = document.getElementById('weeklyVolumeHeadlineBar');
            const gridEl = document.getElementById('weeklyVolumeMuscleCardsGrid');
            const alertBox = document.getElementById('weeklyOverreachingAlertBox');
            const alertDetails = document.getElementById('weeklyOverreachingDetails');
            const totalBadge = document.getElementById('weeklyTotalAllSetsBadge');

            if (!headlineEl || !gridEl) return;

            const tierMeta = (typeof getAthleteTierMeta === 'function') ? getAthleteTierMeta() : { badge: '🟢 NATURAL', optimalMin: 10, optimalMax: 18, nearMrvMax: 20, overloadAbove: 20, barScaleMax: 24 };
            const { totals, totalAllSets } = calculateWeeklyMuscleVolume();
            if (totalBadge) totalBadge.innerText = `Tổng tuần: ${totalAllSets} Sets (${tierMeta.badge})`;

            const activeHeadlineParts = [];
            const overreachedGroups = [];

            MUSCLE_VOLUME_GROUPS.forEach(g => {
                const sets = totals[g.key] || 0;
                const meta = getVolumeStatusMeta(sets);
                if (sets > 0) {
                    activeHeadlineParts.push(
                        `<span onclick="openTermTooltip(event, 'MRV')" class="inline-flex items-center gap-1 cursor-pointer hover:underline" title="Chạm để xem giải thích MRV"><strong class="text-slate-900">${g.label}</strong> (<span class="${meta.textColor} font-bold">${sets} Sets - ${meta.statusText}</span>)</span>`
                    );
                }
                if (sets > tierMeta.overloadAbove) {
                    overreachedGroups.push({ ...g, sets });
                }
            });

            if (activeHeadlineParts.length === 0) {
                headlineEl.innerHTML = `📌 <strong>Tuần này (${tierMeta.badge}):</strong> Chưa có bài tập nào được xếp lịch (0 Sets).`;
            } else {
                headlineEl.innerHTML = `📌 <strong>Tuần này (${tierMeta.badge} • Ngưỡng MRV ${tierMeta.overloadAbove} Sets):</strong> ` + activeHeadlineParts.join(' <span class="text-zinc-500 mx-1">•</span> ');
            }

            if (alertBox && alertDetails) {
                if (overreachedGroups.length > 0) {
                    alertBox.classList.remove('hidden');
                    alertDetails.innerHTML = overreachedGroups.map(og =>
                        `• Nhóm cơ <strong>${og.icon} ${og.label}</strong> đang ở mức <strong>${og.sets} Sets/tuần</strong> (Vượt ngưỡng MRV <strong>${tierMeta.overloadAbove} Sets/tuần</strong> của hệ ${tierMeta.badge}). Khuyến nghị giảm xuống khung tối ưu <strong>${tierMeta.optimalMin}–${tierMeta.optimalMax} Sets/tuần</strong> để bảo toàn CNS &amp; khớp.`
                    ).join('<br>');
                } else {
                    alertBox.classList.add('hidden');
                    alertDetails.innerHTML = '';
                }
            }

            gridEl.innerHTML = '';
            MUSCLE_VOLUME_GROUPS.forEach(g => {
                const sets = totals[g.key] || 0;
                const meta = getVolumeStatusMeta(sets);
                const pct = Math.min(100, Math.round((sets / (tierMeta.barScaleMax || 24)) * 100));
                const isOver = sets > tierMeta.overloadAbove;

                const card = document.createElement('div');
                card.className = `p-2.5 rounded-xl border transition flex flex-col justify-between gap-1.5 ${isOver ? 'bg-zinc-50 border-zinc-900 shadow-sm' : 'bg-slate-50 border-slate-200'}`;
                card.innerHTML = `
                    <div class="flex items-center justify-between gap-1">
                        <span class="text-[11px] font-extrabold ${isOver ? 'text-black' : 'text-slate-700'} truncate">${g.icon} ${g.label}</span>
                        <span class="text-xs font-black ${meta.textColor}">${sets}<span class="text-[10px] font-normal">s</span></span>
                    </div>
                    <div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div class="${meta.barColor} h-full transition-all duration-300" style="width: ${pct}%"></div>
                    </div>
                    <div onclick="openTermTooltip(event, 'MRV')" class="text-[10px] font-bold px-1.5 py-0.5 rounded border text-center truncate ${meta.badgeClass}" title="Chạm để xem giải thích ngưỡng MRV">
                        ${meta.statusText}
                    </div>
                `;
                gridEl.appendChild(card);
            });
        }

        function autoBalanceOverreachingVolume() {
            let adjustedExercises = 0;
            for (let pass = 0; pass < 6; pass++) {
                const { totals } = calculateWeeklyMuscleVolume();
                const overKeys = Object.keys(totals).filter(k => totals[k] > 20);
                if (overKeys.length === 0) break;

                const activeDays = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
                activeDays.forEach(d => {
                    const dayPlan = weeklyWorkoutPlan[d.key];
                    if (!dayPlan || !Array.isArray(dayPlan.items)) return;
                    dayPlan.items.forEach(ex => {
                        const groups = classifyExerciseToMuscleGroups(ex);
                        const hitsOver = groups.some(gk => overKeys.includes(gk));
                        const curSets = parseInt(ex.sets) || 0;
                        if (hitsOver && curSets > 2) {
                            ex.sets = curSets - 1;
                            ensureExerciseSetLogs(ex);
                            adjustedExercises++;
                        }
                    });
                });
            }

            renderDaySelector();
            renderCurrentDayWorkout();
            renderWeeklyVolumeDashboard();
            saveWorkingDraftToLocal();
            showToastNotification(`Đã tự động giảm số hiệp ở ${adjustedExercises} lượt bài tập về ngưỡng phục hồi an toàn (≤ 20 Sets/tuần)!`, '✂️');
        }

        // =========================================================================
        // 13. CHỨC NĂNG XUẤT ẢNH THẺ ĐỒ HỌA FITNESS (HTML2CANVAS) KHOE TIẾN ĐỘ ZALO/FB
        // =========================================================================
        let currentFitnessCardTheme = 'dark_fire';

        function setFitnessCardTheme(themeKey) {
            currentFitnessCardTheme = themeKey;
            const card = document.getElementById('fitnessGraphicCardCanvasArea');
            const metricsPanel = document.getElementById('fcMetricsPanel');
            const workoutPanel = document.getElementById('fcWorkoutPanel');
            const studentName = document.getElementById('fcStudentName');
            const workoutTitle = document.getElementById('fcWorkoutTitle');
            const tdeeVal = document.getElementById('fcTdeeVal');

            ['dark_fire', 'cyber_neon', 'clean_light'].forEach(k => {
                const btn = document.getElementById('btnTheme_' + k);
                if (btn) {
                    btn.className = (k === themeKey)
                        ? 'px-2.5 py-1 rounded-lg font-bold bg-zinc-900 text-white text-[11px] transition'
                        : 'px-2.5 py-1 rounded-lg font-bold bg-slate-700 text-slate-300 hover:bg-slate-600 text-[11px] transition';
                }
            });

            if (!card) return;
            if (themeKey === 'dark_fire') {
                card.style.background = 'linear-gradient(145deg, #0f172a 0%, #1e293b 55%, #431407 100%)';
                card.style.color = '#ffffff';
                card.style.border = '2px solid rgba(39, 39, 42, 0.45)';
                metricsPanel.style.background = 'rgba(255, 255, 255, 0.06)';
                workoutPanel.style.background = 'rgba(255, 255, 255, 0.06)';
                studentName.style.color = '#ffffff';
                workoutTitle.style.color = '#ffffff';
                tdeeVal.style.color = '#f8fafc';
            } else if (themeKey === 'cyber_neon') {
                card.style.background = 'linear-gradient(145deg, #090d16 0%, #1e1b4b 55%, #3b0764 100%)';
                card.style.color = '#ffffff';
                card.style.border = '2px solid rgba(56, 189, 248, 0.5)';
                metricsPanel.style.background = 'rgba(15, 23, 42, 0.65)';
                workoutPanel.style.background = 'rgba(15, 23, 42, 0.65)';
                studentName.style.color = '#38bdf8';
                workoutTitle.style.color = '#f472b6';
                tdeeVal.style.color = '#e0f2fe';
            } else if (themeKey === 'clean_light') {
                card.style.background = 'linear-gradient(145deg, #fff7ed 0%, #ffffff 55%, #ffedd5 100%)';
                card.style.color = '#0f172a';
                card.style.border = '2px solid #fb923c';
                metricsPanel.style.background = 'rgba(24, 24, 27, 0.08)';
                workoutPanel.style.background = 'rgba(15, 23, 42, 0.05)';
                studentName.style.color = '#9a3412';
                workoutTitle.style.color = '#0f172a';
                tdeeVal.style.color = '#1e293b';
            }
            populateFitnessCardData();
        }

        function populateFitnessCardData() {
            const rawName = document.getElementById('clientName')?.value.trim() || currentUser?.displayName || currentUser?.username || 'Học Viên Pro';
            document.getElementById('fcStudentName').innerText = rawName.toUpperCase();
            const streakInfo = (typeof calculateStudentStreak === 'function') ? calculateStudentStreak() : { count: 0, title: 'Bắt đầu' };
            const fcStreakBadge = document.getElementById('fcStreakBadge');
            if (fcStreakBadge) {
                fcStreakBadge.innerText = `🔥 Chuỗi ${streakInfo.count} Ngày`;
            }
            document.getElementById('fcDateBadge').innerText = new Date().toLocaleDateString('vi-VN');

            const targetCal = document.getElementById('targetCalResult')?.innerText || '2,000';
            const tdeeVal = document.getElementById('tdeeResult')?.innerText || '2,300';
            const curW = document.getElementById('weight')?.value || '70';
            const tarW = document.getElementById('targetWeight')?.value || '68';
            const bfVal = document.getElementById('bodyFat')?.value;
            const lbmVal = document.getElementById('lbmValueText')?.innerText;

            document.getElementById('fcTargetCal').innerText = targetCal;
            document.getElementById('fcTdeeVal').innerText = tdeeVal + ' kcal';
            document.getElementById('fcWeightBadge').innerText = (bfVal && parseFloat(bfVal) > 0)
                ? `⚖️ ${curW}kg (${bfVal}% BF • ${lbmVal}kg LBM)`
                : `⚖️ ${curW}kg ➔ 🎯 ${tarW}kg`;

            document.getElementById('fcProGrams').innerText = (document.getElementById('proGrams')?.innerText || '0') + 'g';
            document.getElementById('fcProPct').innerText = document.getElementById('proPercent')?.innerText || '0%';
            document.getElementById('fcCarbGrams').innerText = (document.getElementById('carbGrams')?.innerText || '0') + 'g';
            document.getElementById('fcCarbPct').innerText = document.getElementById('carbPercent')?.innerText || '0%';
            document.getElementById('fcFatGrams').innerText = (document.getElementById('fatGrams')?.innerText || '0') + 'g';
            document.getElementById('fcFatPct').innerText = document.getElementById('fatPercent')?.innerText || '0%';
            document.getElementById('fcWaterVal').innerText = (document.getElementById('waterIntake')?.innerText || '2.5') + 'L';
            document.getElementById('fcFiberVal').innerText = '~' + (document.getElementById('fiberGrams')?.innerText || '8') + 'g xơ';

            const dayObj = DAYS_OF_WEEK.find(d => d.key === currentSelectedDay) || { label: 'Hôm nay' };
            const plan = weeklyWorkoutPlan[currentSelectedDay] || { title: 'Nghỉ ngơi phục hồi', items: [] };

            document.getElementById('fcDayLabel').innerText = dayObj.label.toUpperCase();
            document.getElementById('fcWorkoutTitle').innerText = plan.title || 'Buổi tập trong ngày';

            let totalSets = 0;
            let doneSets = 0;
            const exListEl = document.getElementById('fcExerciseList');
            exListEl.innerHTML = '';

            const isLight = (currentFitnessCardTheme === 'clean_light');

            if (!plan.items || plan.items.length === 0) {
                exListEl.innerHTML = `<div class="py-3 text-center italic" style="color: ${isLight ? '#475569' : '#94a3b8'};">🌿 Ngày nghỉ ngơi & Phục hồi cơ bắp (Active Recovery)</div>`;
                document.getElementById('fcSetsProgressBadge').innerText = 'Rest Day';
            } else {
                plan.items.forEach((ex, idx) => {
                    const sCount = parseInt(ex.sets) || 0;
                    totalSets += sCount;
                    const logs = ensureExerciseSetLogs(ex);
                    const dCount = logs.filter(s => s.done).length;
                    doneSets += dCount;

                    const loggedWeights = logs.map(s => s.weight).filter(Boolean);
                    const weightTag = loggedWeights.length > 0
                        ? `${loggedWeights[loggedWeights.length - 1]}kg`
                        : (ex.note || 'RPE 8');

                    const isExCompleted = (dCount === sCount && sCount > 0);
                    const rowBg = isExCompleted
                        ? 'rgba(16, 185, 129, 0.2)'
                        : (isLight ? 'rgba(255, 255, 255, 0.75)' : 'rgba(15, 23, 42, 0.55)');
                    const rowBorder = isExCompleted
                        ? 'rgba(52, 211, 153, 0.5)'
                        : (isLight ? 'rgba(203, 213, 225, 0.8)' : 'rgba(255, 255, 255, 0.08)');
                    const textColor = isLight ? '#0f172a' : '#f8fafc';

                    const itemDiv = document.createElement('div');
                    itemDiv.className = 'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl';
                    itemDiv.style.background = rowBg;
                    itemDiv.style.border = `1px solid ${rowBorder}`;
                    itemDiv.innerHTML = `
                        <div class="flex items-center gap-1.5 min-w-0 flex-1">
                            <span class="text-[10px] font-black px-1.5 py-0.5 rounded" style="background: ${isExCompleted ? '#10b981' : '#18181b'}; color: #ffffff;">${isExCompleted ? '✓' : (idx + 1)}</span>
                            <div class="truncate">
                                <div class="font-bold truncate" style="color: ${textColor};">${ex.name.split('(')[0].trim()}</div>
                                <div class="text-[9px] truncate" style="color: ${isLight ? '#64748b' : '#94a3b8'};">${ex.muscle} • ${weightTag}</div>
                            </div>
                        </div>
                        <div class="text-right flex-shrink-0">
                            <span class="font-extrabold text-[11px] px-2 py-0.5 rounded-lg" style="background: rgba(24, 24, 27, 0.2); color: #fb923c;">${ex.sets}×${ex.reps}</span>
                        </div>
                    `;
                    exListEl.appendChild(itemDiv);
                });

                const badgeText = doneSets > 0 ? `✅ ${doneSets}/${totalSets} Hiệp (${totalSets} Sets)` : `🔥 Tổng ${totalSets} Hiệp (Sets)`;
                document.getElementById('fcSetsProgressBadge').innerText = badgeText;
            }

            const rpeText = document.getElementById('rpeGuidelineText')?.innerText || 'RPE 8-9';
            document.getElementById('fcRpeSafetyTag').innerText = rpeText;
        }

        function openFitnessCardModal() {
            populateFitnessCardData();
            document.getElementById('fitnessShareCardModal')?.classList.remove('hidden');
        }

        function closeFitnessCardModal() {
            document.getElementById('fitnessShareCardModal')?.classList.add('hidden');
        }

        async function generateFitnessCardCanvas() {
            const cardEl = document.getElementById('fitnessGraphicCardCanvasArea');
            if (!cardEl) return null;
            if (typeof html2canvas === 'undefined') {
                showToastNotification('Đang ngoại tuyến, biểu đồ/xuất ảnh tạm ẩn nhưng dữ liệu vẫn được lưu an toàn', '📡');
                return null;
            }
            return await html2canvas(cardEl, {
                scale: 3,
                useCORS: true,
                backgroundColor: null,
                logging: false
            });
        }

        async function downloadFitnessCardImage() {
            const btn = document.getElementById('btnDownloadFitnessCard');
            const origText = btn ? btn.innerHTML : '';
            try {
                if (btn) btn.innerHTML = '<span>⏳ Đang kết xuất ảnh HD...</span>';
                const canvas = await generateFitnessCardCanvas();
                if (!canvas) return;

                const studentName = (document.getElementById('clientName')?.value.trim() || 'HocVien').replace(/\s+/g, '_');
                const dateStr = new Date().toISOString().slice(0, 10);
                const link = document.createElement('a');
                link.download = `The_Fitness_${studentName}_${dateStr}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
                showToastNotification('Đã lưu ảnh thẻ Fitness nét cao (.PNG) về máy!', '📸');
            } catch (err) {
                showToastNotification('Lỗi khi tạo ảnh: ' + err.message, '❌');
            } finally {
                if (btn) btn.innerHTML = origText;
            }
        }

        async function shareFitnessCardNative() {
            const btn = document.getElementById('btnShareFitnessCardNative');
            const origText = btn ? btn.innerHTML : '';
            try {
                if (btn) btn.innerHTML = '<span>⏳ Đang chuẩn bị ảnh...</span>';
                const canvas = await generateFitnessCardCanvas();
                if (!canvas) return;

                canvas.toBlob(async (blob) => {
                    if (!blob) return;
                    const fileName = `Macro_Workout_Checkin_${Date.now()}.png`;
                    const file = new File([blob], fileName, { type: 'image/png' });

                    if (navigator.canShare && navigator.canShare({ files: [file] })) {
                        try {
                            await navigator.share({
                                title: 'Tiến độ Tập luyện & Dinh dưỡng Macro Pro',
                                text: '🔥 Check-in hoàn thành mục tiêu Macro & Lịch tập hôm nay!',
                                files: [file]
                            });
                            showToastNotification('Đã mở bảng chia sẻ Zalo / Facebook!', '📲');
                            return;
                        } catch (shareErr) {
                            if (shareErr.name === 'AbortError') return;
                        }
                    }

                    if (navigator.clipboard && window.ClipboardItem) {
                        try {
                            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                            showToastNotification('Đã COPY trực tiếp hình ảnh vào bộ nhớ tạm! Hãy nhấn Ctrl+V (Dán) vào Zalo/Facebook!', '📋');
                            return;
                        } catch (clipErr) {}
                    }

                    const blobUrl = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.download = fileName;
                    link.href = blobUrl;
                    link.click();
                    setTimeout(() => { try { URL.revokeObjectURL(blobUrl); } catch (_e) {} }, 4000);
                    showToastNotification('Đã tải ảnh về máy để bạn đăng Zalo / Facebook!', '📥');
                }, 'image/png');
            } catch (err) {
                showToastNotification('Không thể chia sẻ ảnh: ' + err.message, '❌');
            } finally {
                if (btn) btn.innerHTML = origText;
            }
        }

        // [N5 v13.3.0] Module Focus Mode, WakeLock, Set-Types, Input Modal & Phím tắt đã được tách sang ./js/modules/focus-workout.js

        // =========================================================================
        // BẢN IN PDF / PHIẾU GIAO HỌC VIÊN CHUẨN 2 TRANG A4 (#printableA4StudentHandout)
        // =========================================================================
        function buildPrintableA4StudentHandoutHTML() {
            const container = document.getElementById('printableA4StudentHandout');
            if (!container) return;
            if (!window._lastCalculatedPlanSnapshot && typeof calculateAll === 'function') {
                calculateAll();
            }
            const snap = window._lastCalculatedPlanSnapshot || {};
            const esc = (str) => (typeof escapeHtmlVi === 'function')
                ? escapeHtmlVi(String(str ?? ''))
                : String(str ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

            const studentName = document.getElementById('clientName')?.value?.trim() || 'Học viên';
            const genderText = document.getElementById('gender')?.value === 'male' ? 'Nam' : 'Nữ';
            const ageVal = document.getElementById('age')?.value || '25';
            const heightVal = document.getElementById('height')?.value || '170';
            const weightVal = document.getElementById('weight')?.value || '65';
            const goalSelect = document.getElementById('goal');
            const goalText = goalSelect?.options[goalSelect.selectedIndex]?.text || 'Tăng cơ / Giảm mỡ';

            const bmrVal = (snap.bmr ?? (parseInt(String(document.getElementById('bmrResult')?.innerText || '').replace(/[^0-9]/g, '')) || 1500)).toLocaleString();
            const tdeeVal = (snap.tdee ?? (parseInt(String(document.getElementById('tdeeResult')?.innerText || '').replace(/[^0-9]/g, '')) || 2200)).toLocaleString();
            const targetKcalNum = snap.targetCal ?? (parseInt(String(document.getElementById('targetCalResult')?.innerText || '').replace(/[^0-9]/g, '')) || 2000);
            const targetCal = targetKcalNum.toLocaleString();
            const targetPNum = snap.proGrams ?? (parseInt(document.getElementById('proGrams')?.innerText) || 140);
            const targetCNum = snap.carbGrams ?? (parseInt(document.getElementById('carbGrams')?.innerText) || 200);
            const targetFNum = snap.fatGrams ?? (parseInt(document.getElementById('fatGrams')?.innerText) || 55);
            const pGram = `${targetPNum}g`;
            const cGram = `${targetCNum}g`;
            const fGram = `${targetFNum}g`;
            const mealsNum = snap.meals || parseInt(document.getElementById('mealsCount')?.value) || 4;
            const dailyCostNum = snap.totalDailyCost ?? (parseInt(String(document.getElementById('costPerDay')?.innerText || '').replace(/[^0-9]/g, '')) || 0);
            const dailyCost = `${dailyCostNum.toLocaleString()}đ`;
            const weeklyCost = `${(dailyCostNum * 7).toLocaleString()}đ`;
            const dateStr = new Date().toLocaleDateString('vi-VN');

            // 1. Thực đơn chi tiết từng bữa từ cấu hình thực tế của học viên
            const mealSlotMeta = [
                { icon: '🌅', name: 'Bữa 1 (Sáng)', time: '07:00 - 08:30', tag: 'Khởi động năng lượng' },
                { icon: '🍱', name: 'Bữa 2 (Trưa)', time: '12:00 - 13:00', tag: 'Bữa chính cân bằng' },
                { icon: '⚡', name: 'Bữa 3 (Trước/Sau tập)', time: '16:30 - 18:30', tag: 'Tối ưu phục hồi cơ' },
                { icon: '🌙', name: 'Bữa 4 (Tối)', time: '19:30 - 20:30', tag: 'Đạm sạch dễ tiêu' },
                { icon: '🥛', name: 'Bữa 5 (Phụ tối)', time: '21:30 - 22:00', tag: 'Chống dị hóa ban đêm' },
                { icon: '🥗', name: 'Bữa 6 (Phụ)', time: 'Linh hoạt', tag: 'Chia nhỏ hấp thu' }
            ];
            const perMealKcal = Math.round((snap.compensatedTargetCal ?? targetKcalNum) / mealsNum);
            const perMealP = Math.round((snap.compensatedProGrams ?? targetPNum) / mealsNum);
            const perMealC = Math.round((snap.compensatedCarbGrams ?? targetCNum) / mealsNum);
            const perMealF = Math.round((snap.compensatedFatGrams ?? targetFNum) / mealsNum);

            const meat1Name = snap.meat1Obj?.name || 'Thịt/Cá chính';
            const meat2Name = snap.meat2Obj?.name || 'Thịt/Cá phụ';
            const carb1Name = snap.carb1Obj?.name || 'Tinh bột 1';
            const carb2Name = snap.carb2Obj?.name || 'Tinh bột 2';
            const veg1Name = snap.veg1Obj?.name || 'Rau xanh 1';
            const veg2Name = snap.veg2Obj?.name || 'Rau xanh 2';

            const mealRowsHtml = Array.from({ length: mealsNum }, (_, idx) => {
                const slot = mealSlotMeta[idx] || { icon: '🍽️', name: `Bữa ${idx + 1}`, time: 'Linh hoạt', tag: 'Cân bằng Macro' };
                const parts = [];
                if (idx === 0 && (snap.wholeEggs || 0) > 0) parts.push(`<strong>Trứng nguyên quả:</strong> ${snap.wholeEggs} quả`);
                if (idx === 0 && (snap.eggWhites || 0) > 0) parts.push(`<strong>Lòng trắng:</strong> ${snap.eggWhites} lòng`);
                if ((idx === 2 || idx === mealsNum - 1) && (snap.wheyScoops || 0) > 0 && idx === Math.min(2, mealsNum - 1)) {
                    parts.push(`<strong>Whey Protein:</strong> ${snap.wheyScoops} muỗng`);
                }
                const useMeat2 = (snap.meat2Grams || 0) > 0 && (idx % 2 === 1);
                if (useMeat2) {
                    const m2Share = Math.max(10, Math.round(snap.meat2Grams / Math.max(1, Math.floor(mealsNum / 2))));
                    parts.push(`<strong>${esc(meat2Name)}:</strong> ~${m2Share}g sống`);
                } else if ((snap.meat1Grams || 0) > 0) {
                    const m1Div = (snap.meat2Grams || 0) > 0 ? Math.max(1, Math.ceil(mealsNum / 2)) : mealsNum;
                    parts.push(`<strong>${esc(meat1Name)}:</strong> ~${Math.max(10, Math.round(snap.meat1Grams / m1Div))}g sống`);
                }
                const useCarb2 = (snap.carb2Grams || 0) > 0 && (idx % 2 === 1);
                if (useCarb2) {
                    parts.push(`<strong>${esc(carb2Name)}:</strong> ~${Math.max(10, Math.round(snap.carb2Grams / Math.max(1, Math.floor(mealsNum / 2))))}g`);
                } else if ((snap.carb1Grams || 0) > 0) {
                    const c1Div = (snap.carb2Grams || 0) > 0 ? Math.max(1, Math.ceil(mealsNum / 2)) : mealsNum;
                    parts.push(`<strong>${esc(carb1Name)}:</strong> ~${Math.max(10, Math.round(snap.carb1Grams / c1Div))}g`);
                }
                const vegTotal = (snap.veg1G || 0) + (snap.veg2G || 0);
                if (vegTotal > 0) {
                    const vName = (idx % 2 === 1 && (snap.veg2G || 0) > 0) ? veg2Name : veg1Name;
                    parts.push(`<strong>${esc(vName)}:</strong> ~${Math.round(vegTotal / mealsNum)}g`);
                }
                return `
                    <tr>
                        <td style="font-weight:700; color:#1e293b;">${slot.icon} ${esc(slot.name)}<br><span style="font-weight:500; font-size:9px; color:#64748b;">${esc(slot.time)} (${esc(slot.tag)})</span></td>
                        <td>${parts.join(' + ') || 'Cân đối theo định lượng tổng trong ngày'}</td>
                        <td style="text-align:center; font-weight:700; color:#18181b;">~${perMealKcal} kcal</td>
                        <td style="text-align:center; font-size:9.5px;"><strong>P:</strong> ${perMealP}g • <strong>C:</strong> ${perMealC}g • <strong>F:</strong> ${perMealF}g</td>
                    </tr>
                `;
            }).join('');

            // 2. Danh sách đi chợ 7 ngày trực tiếp từ costItems thực tế
            const shoppingRowsHtml = (Array.isArray(snap.costItems) && snap.costItems.length > 0)
                ? snap.costItems.map(item => `
                    <tr>
                        <td style="font-weight:600; color:#475569;">${esc(item.group)}</td>
                        <td style="font-weight:700; color:#0f172a;">${esc(item.label)}</td>
                        <td style="text-align:center;">${esc(item.unitPrice)}</td>
                        <td style="text-align:right; font-weight:800; color:#047857;">☐ ${esc(item.weekQty)} / tuần</td>
                    </tr>
                `).join('')
                : `<tr><td colspan="4" style="text-align:center; color:#64748b;">Chưa có thực phẩm được chọn trong thực đơn.</td></tr>`;

            // 3. Lưu ý chấn thương & Giới hạn RPE từ INJURY_CONDITIONS thực tế
            let injuryPrintHtml = `<div style="font-size:10.5px; color:#047857; font-weight:600;">✅ Thể trạng bình thường — Không có vùng chấn thương nào được đánh dấu. Khuyến nghị tập ở ngưỡng RPE 7.5 – 8.5 (Còn dự trữ 1–2 reps chuẩn form).</div>`;
            if (Array.isArray(selectedInjuries) && selectedInjuries.length > 0 && typeof INJURY_CONDITIONS !== 'undefined') {
                const matchedConds = INJURY_CONDITIONS.filter(c => selectedInjuries.includes(c.id));
                if (matchedConds.length > 0) {
                    injuryPrintHtml = matchedConds.map(c => `
                        <div style="font-size:10px; color:#991b1b; margin-bottom:4px;">
                            • <strong>${esc(c.name)} (${esc(c.rpeCap || 'RPE <= 7')}):</strong> ${esc(c.clinicalTip || c.avoidNote || 'Ưu tiên kỹ thuật và biên độ không đau.')}
                        </div>
                    `).join('');
                }
            }
            const clinicalNotesVal = (document.getElementById('clinicalNotes')?.value || '').trim();
            if (clinicalNotesVal) {
                injuryPrintHtml += `<div style="font-size:10px; color:#7f1d1d; margin-top:4px;"><strong>Ghi chú lâm sàng:</strong> ${esc(clinicalNotesVal)}</div>`;
            }

            // 4. Lịch tập (7 ngày hoặc Xoay vòng theo Buổi)
            const activeDaysList = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const workoutDaysHtml = activeDaysList.map(d => {
                const plan = weeklyWorkoutPlan[d.key] || { title: 'Nghỉ ngơi', items: [] };
                if (!plan.items || plan.items.length === 0) {
                    return `
                        <tr>
                            <td style="font-weight:800; width:78px; color:#475569;">${esc(d.label)}</td>
                            <td style="font-weight:700; width:130px; color:#64748b;">${esc(plan.title || 'Nghỉ phục hồi')}</td>
                            <td colspan="2" style="color:#94a3b8; font-style:italic;">Nghỉ ngơi hoàn toàn hoặc đi bộ nhẹ 20–30 phút (Active Recovery).</td>
                        </tr>
                    `;
                }
                const exListHtml = plan.items.map((ex, i) => {
                    const tech = ex.techniqueTag ? ` <span style="color:#4f46e5; font-weight:700;">[${esc(ex.techniqueTag)}]</span>` : '';
                    return `<div style="margin-bottom:2px;"><strong>${i + 1}. ${esc(ex.name)}</strong>${tech} <span style="color:#64748b;">(${esc(ex.muscle || '')})</span></div>`;
                }).join('');
                const prescriptionHtml = plan.items.map(ex => {
                    return `<div style="margin-bottom:2px; font-weight:600; color:#1e293b;">${esc(ex.sets)} hiệp × ${esc(ex.reps)} <span style="color:#64748b; font-weight:400;">(Nghỉ ${esc(ex.rest || 60)}s${ex.note ? ' • ' + esc(ex.note) : ''})</span></div>`;
                }).join('');
                return `
                    <tr>
                        <td style="font-weight:800; width:78px; color:#18181b;">${esc(d.label)}</td>
                        <td style="font-weight:700; width:130px; color:#0f172a;">${esc(plan.title || 'Buổi tập Gym')}</td>
                        <td>${exListHtml}</td>
                        <td style="width:195px;">${prescriptionHtml}</td>
                    </tr>
                `;
            }).join('');

            container.innerHTML = `
                <!-- TRANG 1 A4: THỰC ĐƠN DINH DƯỠNG & DANH SÁCH ĐI CHỢ 7 NGÀY -->
                <div class="a4-print-page">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #18181b; padding-bottom:8px; margin-bottom:10px;">
                        <div>
                            <div style="font-size:16px; font-weight:900; color:#0f172a; letter-spacing:-0.02em;">PHIẾU KẾ HOẠCH DINH DƯỠNG &amp; ĐI CHỢ 7 NGÀY (TRANG 1/2)</div>
                            <div style="font-size:10.5px; color:#475569; font-weight:600;">Hệ thống Macro &amp; Workout Pro • Thiết kế cá nhân hóa cho Học viên</div>
                        </div>
                        <div style="text-align:right; font-size:10px; color:#334155;">
                            <div><strong>Học viên:</strong> <span style="color:#18181b; font-weight:800; font-size:12px;">${esc(studentName.toUpperCase())}</span></div>
                            <div><strong>Ngày xuất phiếu:</strong> ${esc(dateStr)}</div>
                        </div>
                    </div>

                    <!-- Tóm tắt Chỉ số Cơ thể & Macro mục tiêu -->
                    <div class="a4-box" style="background:#f8fafc;">
                        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; font-size:10.5px;">
                            <div>
                                <div style="color:#64748b; font-weight:700; font-size:9px; text-transform:uppercase;">Thông số Học viên</div>
                                <div style="font-weight:800; color:#0f172a; margin-top:2px;">${esc(genderText)} • ${esc(ageVal)} tuổi • ${esc(heightVal)}cm • ${esc(weightVal)}kg</div>
                                <div style="font-size:9.5px; color:#475569;">BMR: ${esc(bmrVal)} | TDEE: ${esc(tdeeVal)} kcal</div>
                            </div>
                            <div>
                                <div style="color:#64748b; font-weight:700; font-size:9px; text-transform:uppercase;">Mục tiêu Hình thể</div>
                                <div style="font-weight:800; color:#18181b; margin-top:2px;">${esc(goalText)}</div>
                                <div style="font-size:9.5px; color:#475569;">Calories đích: <strong>${esc(targetCal)} kcal/ngày</strong></div>
                            </div>
                            <div>
                                <div style="color:#64748b; font-weight:700; font-size:9px; text-transform:uppercase;">Chỉ tiêu Macro / Ngày</div>
                                <div style="font-weight:800; color:#0f172a; margin-top:2px;">Đạm: ${esc(pGram)} • Tinh bột: ${esc(cGram)} • Béo: ${esc(fGram)}</div>
                                <div style="font-size:9.5px; color:#475569;">Chia làm ${mealsNum} bữa ăn trong ngày</div>
                            </div>
                            <div>
                                <div style="color:#64748b; font-weight:700; font-size:9px; text-transform:uppercase;">Dự toán Chi phí Thực phẩm</div>
                                <div style="font-weight:800; color:#047857; margin-top:2px;">${esc(dailyCost)}/ngày</div>
                                <div style="font-size:9.5px; color:#475569;">Đi chợ 7 ngày: <strong>${esc(weeklyCost)}</strong></div>
                            </div>
                        </div>
                    </div>

                    <!-- Bảng phân bổ Thực đơn chi tiết từng bữa -->
                    <div class="a4-box">
                        <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-bottom:6px; text-transform:uppercase;">🍽️ 1. Lịch Ăn &amp; Định Lượng Thực Phẩm Từng Bữa (${mealsNum} Bữa/Ngày)</div>
                        <table class="a4-table">
                            <thead>
                                <tr>
                                    <th style="width:135px;">Bữa ăn &amp; Khung giờ</th>
                                    <th>Định lượng Thực phẩm (Quy đổi đồ sống để cân)</th>
                                    <th style="width:80px; text-align:center;">Năng lượng</th>
                                    <th style="width:135px; text-align:center;">Macro chi tiết</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${mealRowsHtml}
                            </tbody>
                        </table>
                        <div style="font-size:9.5px; color:#64748b; margin-top:5px;">
                            💡 <strong>Mẹo quy đổi nhanh:</strong> Cơm trắng chín ≈ 2.6 × gạo sống | Ức gà/Thịt bò chín ≈ 0.72 × thịt sống | Khoai/Bún giữ nguyên trọng lượng.
                        </div>
                    </div>

                    <!-- Bảng Danh sách Đi chợ 7 ngày -->
                    <div class="a4-box">
                        <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-bottom:6px; text-transform:uppercase;">🛒 2. Checklist Đi Chợ 7 Ngày (Mua 1 Lần Chuẩn Bị Cả Tuần)</div>
                        <table class="a4-table">
                            <thead>
                                <tr>
                                    <th style="width:120px;">Nhóm thực phẩm</th>
                                    <th>Thực phẩm &amp; Định lượng 1 Ngày</th>
                                    <th style="width:120px; text-align:center;">Đơn giá</th>
                                    <th style="width:140px; text-align:right;">Tổng mua 7 Ngày</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${shoppingRowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- TRANG 2 A4: LỊCH TẬP 7 NGÀY & LƯU Ý CHẤN THƯƠNG -->
                <div class="a4-print-page">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #4f46e5; padding-bottom:8px; margin-bottom:10px;">
                        <div>
                            <div style="font-size:16px; font-weight:900; color:#0f172a; letter-spacing:-0.02em;">GIÁO ÁN TẬP LUYỆN 7 NGÀY &amp; AN TOÀN XƯƠNG KHỚP (TRANG 2/2)</div>
                            <div style="font-size:10.5px; color:#475569; font-weight:600;">Học viên: <strong style="color:#4f46e5;">${esc(studentName.toUpperCase())}</strong> • Tuân thủ kỹ thuật &amp; kiểm soát nhịp hạ tạ (Tempo 2-1-1)</div>
                        </div>
                        <div style="text-align:right; font-size:10px; color:#334155;">
                            <div><strong>Ngày áp dụng:</strong> ${esc(dateStr)}</div>
                            <div><strong>Nguyên tắc:</strong> Tăng tải tịnh tiến (Progressive Overload)</div>
                        </div>
                    </div>

                    <!-- Khung Lưu ý Chấn thương & Giới hạn RPE -->
                    <div class="a4-box" style="background:#fef2f2; border-color:#fecaca;">
                        <div style="font-size:11px; font-weight:800; color:#991b1b; margin-bottom:4px; text-transform:uppercase;">🩺 1. Lưu Ý Chấn Thương &amp; Chỉ Định An Toàn Từ PT</div>
                        ${injuryPrintHtml}
                    </div>

                    <!-- Bảng Lịch tập 7 ngày -->
                    <div class="a4-box">
                        <div style="font-size:11.5px; font-weight:800; color:#0f172a; margin-bottom:6px; text-transform:uppercase;">🏋️ 2. Lịch Tập Chi Tiết 7 Ngày Trong Tuần</div>
                        <table class="a4-table">
                            <thead>
                                <tr>
                                    <th style="width:78px;">Thứ</th>
                                    <th style="width:130px;">Chủ đề buổi tập</th>
                                    <th>Danh sách Bài tập &amp; Nhóm cơ</th>
                                    <th style="width:195px;">Số Hiệp × Số Lần (Nghỉ &amp; Ghi chú)</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${workoutDaysHtml}
                            </tbody>
                        </table>
                    </div>

                    <!-- Hướng dẫn Check-in với PT -->
                    <div class="a4-box" style="background:#f8fafc;">
                        <div style="font-size:10.5px; font-weight:800; color:#1e293b; margin-bottom:3px;">📌 QUY TẮC GHI NHẬT KÝ &amp; CHECK-IN TIẾN ĐỘ HẰNG TUẦN VỚI PT:</div>
                        <div style="font-size:9.5px; color:#475569; line-height:1.45;">
                            1. <strong>Cân nặng buổi sáng:</strong> Cân mỗi sáng sau khi đi vệ sinh (trước khi ăn/uống) để hệ thống tính đường trung bình trượt 7 ngày.<br>
                            2. <strong>Tại phòng Gym:</strong> Mở ứng dụng trên điện thoại ➔ Bấm nút <strong>"🔥 Bắt đầu buổi tập"</strong> để nhập mức tạ thực tế và bấm giờ nghỉ.<br>
                            3. <strong>Cuối mỗi tuần:</strong> Cập nhật số đo 5 vòng (Eo, Mông, Ngực, Bắp tay, Đùi) và gửi báo cáo Zalo cho PT để điều chỉnh Macro tuần kế tiếp.
                        </div>
                    </div>
                </div>
            `;
        }

        function printCleanStudentHandoutPDF() {
            buildPrintableA4StudentHandoutHTML();
            showToastNotification('🖨️ Đang mở hộp thoại In Phiếu Học Viên chuẩn 2 trang A4 (Chọn "Save as PDF" để lưu file)!', '🖨️');
            setTimeout(() => {
                window.print();
            }, 150);
        }

        window.addEventListener('beforeprint', buildPrintableA4StudentHandoutHTML);

        // =========================================================================
        // KHỞI CHẠY ỨNG DỤNG KHI TẢI TRANG
        // =========================================================================
        window.onload = async function() {
            if (typeof syncAppVersionBadges === 'function') syncAppVersionBadges();
            if (typeof markNoTranslateGymTerms === 'function') markNoTranslateGymTerms(document);
            initDarkModeStartup();
            const logDateEl = document.getElementById('logDate');
            if (logDateEl) logDateEl.valueAsDate = new Date();
            await hydrateFromIndexedDBOnStartup();
            migrateLegacyProfiles();

            // Nạp cấu hình Cloud/API Key TRƯỚC khi khởi tạo tài khoản & khôi phục phiên tự đăng nhập
            initCloudSyncConfig();
            initAuthAndPermissions();
            initPrices();

            const rememberMeEl = document.getElementById('loginRememberMe');
            if (rememberMeEl) {
                rememberMeEl.checked = localStorage.getItem('macro_remember_login_v11') !== 'false';
            }

            const autoLoggedIn = await restoreSavedLoginSession();

            updateProfileDropdown();
            updateSavedProfilesBadges();

            if (!autoLoggedIn || isAdminAccountSession(currentUser)) {
                clearActiveProfileSelection({ clearStorage: isAdminAccountSession(currentUser) });
                if (!weeklyWorkoutPlan || Object.keys(weeklyWorkoutPlan).length === 0) {
                    initDefaultWorkoutPlan();
                }
            } else {
                const profileRestored = restoreActiveProfileAndWorkoutPlan();
                if (!profileRestored && (!weeklyWorkoutPlan || Object.keys(weeklyWorkoutPlan).length === 0)) {
                    initDefaultWorkoutPlan();
                }
            }

            renderPtPackageHeaderUI();
            onInjuryChange();
            calculateAll();
            renderDaySelector();
            renderCurrentDayWorkout();
            renderWeeklyVolumeDashboard();
            renderExerciseLibrary();
            if (typeof refreshAllSubTabs === 'function') refreshAllSubTabs();
            if (typeof renderAthleteTierUI === 'function') renderAthleteTierUI();
            if (typeof renderMesocycleTrackerUI === 'function') renderMesocycleTrackerUI();
            if (typeof populateCustomTemplatesOptgroup === 'function') populateCustomTemplatesOptgroup();
            if (typeof renderWorkoutProgramBanner === 'function' && selectedWorkoutProgramKey) renderWorkoutProgramBanner(selectedWorkoutProgramKey);
            if (typeof renderWorkoutHeatmap12W === 'function') renderWorkoutHeatmap12W();
            if (typeof markNoTranslateGymTerms === 'function') markNoTranslateGymTerms(document);
            if (typeof setUnsavedChangesFlag === 'function') setUnsavedChangesFlag(false);

            if (autoLoggedIn) {
                await runPostLoginBootstrap({ isAutoLogin: true });
            } else {
                document.getElementById('mainAppContainer')?.classList.add('hidden');
                document.getElementById('loginGateOverlay')?.classList.remove('hidden');
                document.getElementById('loginUsername')?.focus();
            }
            initPwaOfflineSupport();
        };
    

// === ĐỒNG BỘ TÀI KHOẢN & HỒ SƠ (v13.6.0: Đã tích hợp trực tiếp 3 tầng Admin/PT/Member vào saveProfile & createNewUserAccount) ===

    
        // =========================================================================


        // =========================================================================
        // TIỆN ÍCH MOBILE UX: STEPPER 3 BƯỚC CHO THỰC ĐƠN, MENU LỊCH TẬP & VUỐT FOCUS MODE
        // =========================================================================
        let currentFoodBuilderStep = 1;

        function switchFoodBuilderStep(step) {
            currentFoodBuilderStep = step;
            [1, 2, 3].forEach(s => {
                const btn = document.getElementById('foodStepBtn_' + s);
                if (btn) btn.classList.toggle('active', s === step);
            });

            const card1 = document.getElementById('foodStepCard_1');
            const card2 = document.getElementById('foodStepCard_2');
            const card3Veg = document.getElementById('foodStepCard_3_veg');
            const card3Fat = document.getElementById('foodStepCard_3_fat');

            if (card1) card1.classList.toggle('step-hidden', step !== 1);
            if (card2) card2.classList.toggle('step-hidden', step !== 2);
            if (card3Veg) card3Veg.parentElement.classList.toggle('step-hidden', step !== 3 && step !== 2);
            if (card3Fat) card3Fat.classList.toggle('step-hidden', step !== 3);
        }

        function toggleWorkoutScheduleMoreMenu(e) {
            if (e) e.stopPropagation();
            const menu = document.getElementById('workoutScheduleMoreMenu');
            if (!menu) return;
            const willOpen = menu.classList.contains('hidden');
            menu.classList.toggle('hidden');
            if (willOpen) {
                menu.style.left = '';
                menu.style.right = '';
                menu.style.maxWidth = 'calc(100vw - 24px)';
                const rect = menu.getBoundingClientRect();
                const vw = window.innerWidth || 375;
                if (rect.left < 12) {
                    menu.style.left = '0px';
                    menu.style.right = 'auto';
                    const shiftedRect = menu.getBoundingClientRect();
                    if (shiftedRect.right > vw - 12) {
                        const pullLeft = Math.max(0, shiftedRect.right - (vw - 12));
                        menu.style.left = `${-Math.round(pullLeft)}px`;
                    }
                } else if (rect.right > vw - 12) {
                    menu.style.right = '0px';
                    menu.style.left = 'auto';
                }
            }
        }

        // Đóng menu khi click ra ngoài
        document.addEventListener('click', (e) => {
            const menu = document.getElementById('workoutScheduleMoreMenu');
            const btn = document.getElementById('btnWorkoutMoreActions');
            if (menu && !menu.classList.contains('hidden')) {
                if (!menu.contains(e.target) && !btn?.contains(e.target)) {
                    menu.classList.add('hidden');
                }
            }
        });

        // Haptic feedback tiện ích
        function triggerHaptic(pattern = [40]) {
            try {
                if (typeof navigator !== 'undefined' && navigator.vibrate) {
                    navigator.vibrate(pattern);
                }
            } catch (err) {}
        }

        // Tích hợp Cử chỉ vuốt ngang (Swipe Gestures: Vuốt trái = Bài tiếp, Vuốt phải = Bài trước) trên Focus Mode
        (function initFocusModeSwipeGestures() {
            let touchStartX = 0;
            let touchStartY = 0;
            let touchEndX = 0;
            let touchEndY = 0;

            const overlay = document.getElementById('gymFocusModeOverlay');
            if (!overlay) return;

            overlay.addEventListener('touchstart', (e) => {
                if (e.touches && e.touches.length === 1) {
                    touchStartX = e.touches[0].clientX;
                    touchStartY = e.touches[0].clientY;
                }
            }, { passive: true });

            overlay.addEventListener('touchend', (e) => {
                if (e.changedTouches && e.changedTouches.length === 1) {
                    touchEndX = e.changedTouches[0].clientX;
                    touchEndY = e.changedTouches[0].clientY;
                    handleSwipe();
                }
            }, { passive: true });

            function handleSwipe() {
                const diffX = touchEndX - touchStartX;
                const diffY = touchEndY - touchStartY;
                // Chỉ nhận diện vuốt ngang nếu góc lệch chiều ngang lớn hơn hẳn chiều dọc và khoảng cách >= 55px
                if (Math.abs(diffX) > Math.abs(diffY) * 1.5 && Math.abs(diffX) >= 55) {
                    if (diffX < 0) {
                        // Vuốt sang trái (Swipe Left) -> Bài tiếp theo
                        triggerHaptic([45]);
                        navigateFocusExercise(1);
                    } else {
                        // Vuốt sang phải (Swipe Right) -> Bài trước
                        triggerHaptic([45]);
                        navigateFocusExercise(-1);
                    }
                }
            }
        })();

        // =========================================================================
        // MODULE QUẢN LÝ LỊCH SỬ CHỈNH SỬA DỮ LIỆU HỌC VIÊN (STUDENT AUDIT & CHANGE LOGS)
        // =========================================================================
        const STUDENT_AUDIT_LOG_KEY = 'macro_student_audit_logs_v11';
        let studentAuditLogs = (() => {
            try { return JSON.parse(localStorage.getItem(STUDENT_AUDIT_LOG_KEY) || '[]'); }
            catch (e) { return []; }
        })();

        function recordStudentAuditLog(actionType, summary, details = {}) {
            try {
                const now = new Date();
                const studentName = (document.getElementById('clientName')?.value || 'Chưa đặt tên').trim();
                const actorName = currentUser?.displayName || currentUser?.username || 'Hệ thống';
                const actorRole = (currentUser?.actualRole === 'admin')
                    ? 'Admin'
                    : (currentUser?.actualRole === 'pt' ? 'PT' : 'Học viên');

                const logEntry = {
                    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
                    timestamp: now.toISOString(),
                    timeDisplay: now.toLocaleString('vi-VN'),
                    studentName: studentName,
                    actorName: actorName,
                    actorRole: actorRole,
                    actionType: actionType, // 'save_profile' | 'weight_change' | 'macro_change' | 'workout_change' | 'injury_change'
                    summary: summary,
                    details: details
                };

                studentAuditLogs.unshift(logEntry);
                if (studentAuditLogs.length > 300) studentAuditLogs = studentAuditLogs.slice(0, 300);
                localStorage.setItem(STUDENT_AUDIT_LOG_KEY, JSON.stringify(studentAuditLogs));

                if (typeof renderAuditLogsUI === 'function') {
                    renderAuditLogsUI();
                }
            } catch (err) {}
        }

        function diffScreenStatesForAudit(prev, cur) {
            if (!prev || !cur) return [];
            const changes = [];
            if (prev.weight && cur.weight && prev.weight != cur.weight) {
                changes.push(`Cân nặng: ${prev.weight}kg ➔ ${cur.weight}kg`);
            }
            if (prev.targetWeight && cur.targetWeight && prev.targetWeight != cur.targetWeight) {
                changes.push(`Cân nặng đích: ${prev.targetWeight}kg ➔ ${cur.targetWeight}kg`);
            }
            if (prev.goal && cur.goal && prev.goal != cur.goal) {
                changes.push(`Mục tiêu Calo: ${prev.goal} kcal ➔ ${cur.goal} kcal`);
            }
            if (prev.rmBench != cur.rmBench || prev.rmSquat != cur.rmSquat || prev.rmDeadlift != cur.rmDeadlift) {
                changes.push(`Mức tạ 1RM: Bench ${prev.rmBench||'-'}➔${cur.rmBench||'-'}kg, Squat ${prev.rmSquat||'-'}➔${cur.rmSquat||'-'}kg, Deadlift ${prev.rmDeadlift||'-'}➔${cur.rmDeadlift||'-'}kg`);
            }
            if (JSON.stringify(prev.selectedInjuries || []) !== JSON.stringify(cur.selectedInjuries || [])) {
                changes.push(`Chấn thương/Bệnh lý: ${(cur.selectedInjuries||[]).join(', ') || 'Không còn cảnh báo'}`);
            }
            if (prev.clinicalNotes !== cur.clinicalNotes) {
                changes.push(`Ghi chú lâm sàng PT`);
            }
            return changes;
        }

        function renderAuditLogsUI() {
            const listEl = document.getElementById('auditLogsListContainer');
            const countBadge = document.getElementById('auditLogsCountBadge');
            const filterStudent = document.getElementById('auditLogFilterStudent')?.value || 'all';
            const filterType = document.getElementById('auditLogFilterType')?.value || 'all';

            if (!listEl) return;

            // Cập nhật dropdown lọc theo học viên
            const filterStudentSelect = document.getElementById('auditLogFilterStudent');
            if (filterStudentSelect) {
                const curSelVal = filterStudentSelect.value;
                const uniqueStudents = Array.from(new Set(studentAuditLogs.map(l => l.studentName).filter(Boolean)));
                filterStudentSelect.innerHTML = `<option value="all">🔍 Tất cả học viên (${studentAuditLogs.length})</option>` +
                    uniqueStudents.map(s => `<option value="${s}" ${s === curSelVal ? 'selected' : ''}>👤 ${s}</option>`).join('');
            }

            let filtered = studentAuditLogs;
            if (filterStudent !== 'all') {
                filtered = filtered.filter(l => l.studentName === filterStudent);
            }
            if (filterType !== 'all') {
                filtered = filtered.filter(l => l.actionType === filterType);
            }

            if (countBadge) countBadge.innerText = `${filtered.length} bản ghi`;

            if (filtered.length === 0) {
                listEl.innerHTML = `
                    <div class="py-10 text-center text-slate-400 italic bg-white rounded-xl border border-slate-200">
                        <div class="text-2xl mb-1.5">📜</div>
                        <div>Chưa có nhật ký chỉnh sửa nào phù hợp với bộ lọc.</div>
                    </div>`;
                return;
            }

            listEl.innerHTML = filtered.map(item => {
                const typeBadges = {
                    save_profile: '<span class="px-2 py-0.5 rounded bg-zinc-100 text-black font-extrabold text-[10px]">💾 LƯU HỒ SƠ</span>',
                    quick_save:   '<span class="px-2 py-0.5 rounded bg-zinc-100 text-black font-extrabold text-[10px]">⚡ LƯU NHANH</span>',
                    rm_change:    '<span class="px-2 py-0.5 rounded bg-zinc-100 text-black font-extrabold text-[10px]">🏋️ MỨC TẠ 1RM</span>',
                    workout_tpl:  '<span class="px-2 py-0.5 rounded bg-zinc-100 text-black font-extrabold text-[10px]">📋 ĐỔI GIÁO TRÌNH</span>',
                    intake_survey:'<span class="px-2 py-0.5 rounded bg-zinc-100 text-black font-extrabold text-[10px]">📝 KHẢO SÁT ĐẦU VÀO</span>',
                    injury_change:'<span class="px-2 py-0.5 rounded bg-zinc-100 text-black font-extrabold text-[10px]">🩺 CHẤN THƯƠNG</span>'
                };
                const badge = typeBadges[item.actionType] || '<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">✏️ CHỈNH SỬA</span>';

                const detailsList = Array.isArray(item.details?.changes) && item.details.changes.length > 0
                    ? `<div class="mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600 space-y-0.5">
                        ${item.details.changes.map(c => `<div>• <strong>${c}</strong></div>`).join('')}
                       </div>`
                    : '';

                return `
                    <div class="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-zinc-300 transition space-y-1.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="flex items-center gap-2">
                                ${badge}
                                <span class="font-extrabold text-slate-800 text-xs">👤 ${item.studentName}</span>
                            </div>
                            <span class="text-[11px] text-slate-400 font-mono">🕒 ${item.timeDisplay}</span>
                        </div>
                        <div class="text-xs text-slate-700 font-medium leading-relaxed">
                            ${item.summary}
                        </div>
                        <div class="flex items-center gap-2 text-[11px] text-slate-500">
                            <span>Người thực hiện: <strong class="text-slate-700">${item.actorName}</strong> (${item.actorRole})</span>
                        </div>
                        ${detailsList}
                    </div>
                `;
            }).join('');
        }

        function clearStudentAuditLogs() {
            assertPermission('clearStudentAuditLogs');
            openConfirmModal('clear_audit_logs');
        }

        // HỆ THỐNG TAB CON (SUB-TABS) CHO 6 TAB CHÍNH & ĐA NGÔN NGỮ (VI ⇄ EN)
        // =========================================================================
        window.currentAppLang = localStorage.getItem('macro_app_lang_v12') || 'vi';

        
        // =========================================================================
        // FULL APPLICATION TRANSLATION DICTIONARY & DEEP BILINGUAL ENGINE
        // =========================================================================

        // =========================================================================
        // GOOGLE TRANSLATE ONLINE ENGINE + BẢO VỆ THUẬT NGỮ GYM (v12.7.0)
        // Giữ 100% mã nguồn Tiếng Việt gốc sạch, mượn Google Translate online khi cần đổi ngôn ngữ
        // =========================================================================
        let _gtScriptPromise = null;
        let _gtReady = false;
        let _gtPendingLang = null;

        function markNoTranslateGymTerms(root) {
            const scope = root || document;
            try {
                // Bảo vệ tên học viên, phiên bản, input số, thẻ code, thuật ngữ kỹ thuật không bị Google dịch bậy
                const selectors = [
                    '#headerAppVersionBadge', '[data-app-version]', '#profileList', '#clientName',
                    '#loginUsername', '#loginPassword', '#cloudEndpointInput', '#firebaseApiKeyInput',
                    '#btnMenuLangToggle', '#btnLangToggle', '.term-info-badge', 'code', 'input[type="number"]'
                ];
                scope.querySelectorAll(selectors.join(',')).forEach(el => {
                    el.classList.add('notranslate');
                    el.setAttribute('translate', 'no');
                });
            } catch (e) {}
        }

        function setGoogleTranslateCookie(lang) {
            const host = window.location.hostname;
            const expirePast = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
            if (lang === 'en') {
                document.cookie = 'googtrans=/vi/en; path=/; SameSite=Lax';
                if (host && host.includes('.') && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
                    document.cookie = `googtrans=/vi/en; domain=.${host}; path=/; SameSite=Lax`;
                }
            } else {
                document.cookie = `googtrans=; ${expirePast}`;
                document.cookie = `googtrans=/vi/vi; ${expirePast}`;
                if (host && host.includes('.') && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
                    document.cookie = `googtrans=; domain=.${host}; ${expirePast}`;
                    document.cookie = `googtrans=/vi/vi; domain=.${host}; ${expirePast}`;
                }
            }
        }

        function triggerGoogleTranslateCombo(targetLang, retries = 12) {
            const combo = document.querySelector('.goog-te-combo');
            if (combo) {
                combo.value = targetLang === 'en' ? 'en' : 'vi';
                combo.dispatchEvent(new Event('change', { bubbles: true }));
                return true;
            }
            if (retries > 0) {
                setTimeout(() => triggerGoogleTranslateCombo(targetLang, retries - 1), 250);
            }
            return false;
        }

        window.googleTranslateElementInit = function() {
            try {
                if (window.google && window.google.translate && window.google.translate.TranslateElement) {
                    new window.google.translate.TranslateElement({
                        pageLanguage: 'vi',
                        includedLanguages: 'vi,en',
                        autoDisplay: false
                    }, 'google_translate_element');
                    _gtReady = true;
                    if (_gtPendingLang) {
                        const target = _gtPendingLang;
                        _gtPendingLang = null;
                        setTimeout(() => triggerGoogleTranslateCombo(target), 200);
                    }
                }
            } catch (e) {
                console.warn('[Google Translate] Init error:', e);
            }
        };

        function loadGoogleTranslateScript() {
            if (_gtReady) return Promise.resolve(true);
            if (_gtScriptPromise) return _gtScriptPromise;
            if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                return Promise.resolve(false);
            }
            _gtScriptPromise = new Promise((resolve) => {
                const existing = document.getElementById('googleTranslateOnlineScript');
                if (existing) return resolve(true);
                const s = document.createElement('script');
                s.id = 'googleTranslateOnlineScript';
                s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
                s.async = true;
                s.onload = () => resolve(true);
                s.onerror = () => {
                    _gtScriptPromise = null;
                    resolve(false);
                };
                document.head.appendChild(s);
            });
            return _gtScriptPromise;
        }

        // Giữ stub tương thích ngược cho mọi nơi gọi cũ (không còn dịch DOM thủ công)
        function translateAppDomTree() {}
        function initLanguageObserver() {}

        // `lastDetectedCloudData` is declared once in js/core/storage-sync.js
        const SUB_TAB_CONFIG = {
            nutrition: {
                items: [
                    { key: 'n4', num: '', icon: '', label: 'Thực đơn & Macro', labelEn: 'Meal Plan & Macro', ids: ['cardMacroTargetSummary', 'cardMealByMealPlan'] },
                    { key: 'n3', num: '', icon: '', label: 'Tùy chỉnh Thực phẩm', labelEn: 'Food Builder', ids: ['cardFoodBuilder'] },
                    { key: 'n2', num: '', icon: '', label: 'Tỷ lệ Macro', labelEn: 'Macro Ratios', ids: ['cardMacroSliders', 'cardMacroTargetSummary'] },
                    { key: 'n1', num: '', icon: '', label: 'Chỉ số TDEE', labelEn: 'Body & TDEE', ids: ['cardBodyMetrics'] }
                ],
                grids: [['nutritionLeftTechCol', 'nutritionRightMainCol']]
            },
            injury: {
                items: [
                    { key: 'i1', num: '', icon: '', label: 'Sàng lọc VAS', labelEn: 'VAS Screening', ids: ['injuryCheckboxContainer', 'injuryNotesRpeBlock'] },
                    { key: 'i4', num: '', icon: '', label: 'Prehab Phục hồi', labelEn: 'Prehab Drills', ids: ['injuryPrehabProtocolBlock'] },
                    { key: 'i3', num: '', icon: '', label: 'Bài cần lưu ý', labelEn: 'Flagged Exercises', ids: ['injuryAffectedBlock'] },
                    { key: 'i5', num: '', icon: '', label: 'Nhật ký đau', labelEn: 'Pain Trend Log', ids: ['painTrendLogBlock'] }
                ],
                grids: []
            },
            workout: {
                items: [
                    { key: 'w1', num: '', icon: '', label: 'Lịch tập', labelEn: 'Schedule', ids: ['activeInjuryBannerWorkout', 'cardWorkoutSchedule'] },
                    { key: 'w2', num: '', icon: '', label: 'Tính 1RM', labelEn: '1RM Calc', ids: ['card1RMCalculator'], autoOpen: ['card1RMCalculator'] },
                    { key: 'w3', num: '', icon: '', label: 'Volume Tuần', labelEn: 'Volume Radar', ids: ['weeklyVolumeMiniDashboard'], autoOpen: ['weeklyVolumeMiniDashboard'] },
                    { key: 'w4', num: '', icon: '', label: 'Lịch sử & PR', labelEn: 'History & PR', ids: ['cardWorkoutSessionHistory'], autoOpen: ['cardWorkoutSessionHistory'] },
                    { key: 'w5', num: '', icon: '', label: () => `Thư viện (${(typeof EXERCISE_LIBRARY !== 'undefined' && EXERCISE_LIBRARY.length) || 90})`, labelEn: () => `Library (${(typeof EXERCISE_LIBRARY !== 'undefined' && EXERCISE_LIBRARY.length) || 90})`, ids: ['cardExerciseLibrary'], autoOpen: ['cardExerciseLibrary'] }
                ],
                grids: []
            },
            cost: {
                items: [
                    { key: 'c2', num: '', icon: '', label: 'Cân nặng & Sức mạnh', labelEn: 'Weight & Strength', ids: ['cardWeightTracker', 'cardWorkoutHeatmap12W', 'cardStrengthProgressChart'] },
                    { key: 'c1', num: '', icon: '', label: 'Ảnh Check-in', labelEn: 'Check-in', ids: ['cardCheckinBeforeAfter'] },
                    { key: 'c3', num: '', icon: '', label: 'Số đo 3 vòng', labelEn: 'Measurements', ids: ['cardBodyMeasurements'] },
                    { key: 'c4', num: '', icon: '', label: 'Chi phí 7 ngày', labelEn: '7-Day Cost', ids: ['cardShoppingCost'] },
                    { key: 'c5', num: '', icon: '', label: 'Đơn giá', labelEn: 'Unit Prices', ids: ['cardPriceEditor'], autoOpen: ['cardPriceEditor'] }
                ],
                grids: [['costLeftCol', 'costRightCol']]
            },
            settings: {
                items: [
                    { key: 's1', num: '', icon: '', label: 'Đồng bộ Cloud', labelEn: 'Cloud Sync', ids: ['cardCloudSync', 'cardAdminEmergencyBackup'] },
                    { key: 's3', num: '', icon: '', label: 'Tài khoản', labelEn: 'Accounts', ids: ['cardAccountsManager'] },
                    { key: 's2', num: '', icon: '', label: 'Phân quyền', labelEn: 'Permissions', ids: ['cardPermissionsMatrix'] },
                    { key: 's4', num: '', icon: '', label: 'Nhật ký', labelEn: 'Audit Logs', ids: ['cardAuditLogs'] }
                ],
                grids: [['cardPermissionsMatrix', 'cardAccountsManager']]
            },
            analytics: {
                items: [
                    { key: 'a1', num: '', icon: '', label: 'Điều hành & Ca dạy', labelEn: 'Command & Agenda', ids: ['cardPtCommandCenter'] },
                    { key: 'a2', num: '', icon: '', label: 'Vòng đời Gói', labelEn: 'Package Lifecycle', ids: ['biPanel1PackageLifecycle'] },
                    { key: 'a3', num: '', icon: '', label: 'Tài chính', labelEn: 'Finance & Burn', ids: ['biPanel2RevenueBurnRate'] },
                    { key: 'a4', num: '', icon: '', label: 'Kỷ luật 7 ngày', labelEn: 'Adherence Matrix', ids: ['biPanel3AdherenceMatrix'] },
                    { key: 'a5', num: '', icon: '', label: 'Bảng vàng PR', labelEn: 'PR Leaderboard', ids: ['biPanel4PrLeaderboard'] },
                    { key: 'a6', num: '', icon: '', label: 'Radar Sức khỏe', labelEn: 'Health Watch', ids: ['biPanel5HealthWatch'] },
                    { key: 'a7', num: '', icon: '', label: 'Hoạt động', labelEn: 'Live Feed', ids: ['biPanel6RealtimeFeed'] }
                ],
                grids: []
            }
        };

        let activeSubTabs = (() => {
            const defaults = { nutrition: 'n4', injury: 'i1', workout: 'w1', cost: 'c2', settings: 's1', analytics: 'a1' };
            try { return { ...defaults, ...(JSON.parse(localStorage.getItem('macro_subtabs_v125') || '{}')) }; }
            catch (e) { return defaults; }
        })();

        function renderSubTabBars() {
            // v12.7.0: Luôn render 100% Tiếng Việt gốc đồng nhất để Google Translate dịch chính xác khi bật tiếng Anh
            Object.keys(SUB_TAB_CONFIG).forEach(tab => {
                const bar = document.getElementById('subTabBar_' + tab);
                if (!bar) return;
                const cfg = SUB_TAB_CONFIG[tab];
                bar.innerHTML = `
                    <div class="subtab-scroller flex gap-1 overflow-x-auto whitespace-nowrap snap-x bg-white border border-slate-200 rounded-xl p-1 shadow-xs" role="tablist">
                        ${cfg.items.map(it => {
                            const label = typeof it.label === 'function' ? it.label() : it.label;
                            return `
                            <button type="button" role="tab" id="subTabBtn_${it.key}" onclick="switchSubTab('${tab}', '${it.key}')"
                                class="subtab-btn snap-start flex-shrink-0 sm:flex-1 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 border border-transparent hover:bg-slate-100 transition flex items-center justify-center whitespace-nowrap">
                                <span>${label}</span>
                            </button>`;
                        }).join('')}
                    </div>`;
            });
        }

        function applyAppLanguage(lang, showToast = false) {
            const targetLang = (lang === 'en') ? 'en' : 'vi';
            markNoTranslateGymTerms(document);

            const hdrLbl = document.getElementById('headerLangBtnLabel');
            const menuBadge = document.getElementById('menuLangBadgeText');

            if (targetLang === 'en') {
                // Nếu đang Offline -> giữ nguyên Tiếng Việt gốc, không làm treo app
                if (typeof navigator !== 'undefined' && navigator.onLine === false) {
                    window.currentAppLang = 'vi';
                    try { localStorage.setItem('macro_app_lang_v12', 'vi'); } catch (e) {}
                    if (hdrLbl) hdrLbl.innerText = 'VI';
                    if (menuBadge) menuBadge.innerText = 'Tiếng Việt';
                    if (showToast && typeof showToastNotification === 'function') {
                        showToastNotification('📡 Cần kết nối Internet để dịch bằng Google Translate (hiện giữ nguyên Tiếng Việt gốc).', '📡');
                    }
                    return;
                }

                window.currentAppLang = 'en';
                try { localStorage.setItem('macro_app_lang_v12', 'en'); } catch (e) {}
                if (hdrLbl) hdrLbl.innerText = 'EN';
                if (menuBadge) menuBadge.innerText = 'English (Google)';

                setGoogleTranslateCookie('en');
                _gtPendingLang = 'en';

                loadGoogleTranslateScript().then((ok) => {
                    if (ok) {
                        triggerGoogleTranslateCombo('en');
                    } else if (showToast && typeof showToastNotification === 'function') {
                        showToastNotification('⚠️ Không tải được Google Translate (kiểm tra mạng hoặc trình chặn quảng cáo).', '⚠️');
                    }
                });

                if (showToast && typeof showToastNotification === 'function') {
                    showToastNotification('🌐 Đang bật Google Translate sang Tiếng Anh (EN)...', '🌐');
                }
                return;
            }

            // Chuyển về Tiếng Việt gốc (VI)
            const wasTranslated =
                document.documentElement.classList.contains('translated-ltr') ||
                document.documentElement.classList.contains('translated-rtl') ||
                !!document.querySelector('font[style]') ||
                (document.cookie || '').includes('googtrans=/vi/en');

            window.currentAppLang = 'vi';
            try { localStorage.setItem('macro_app_lang_v12', 'vi'); } catch (e) {}
            if (hdrLbl) hdrLbl.innerText = 'VI';
            if (menuBadge) menuBadge.innerText = 'Tiếng Việt';

            _gtPendingLang = null;
            setGoogleTranslateCookie('vi');
            if (_gtReady) {
                triggerGoogleTranslateCombo('vi', 2);
            }

            // Chỉ reload khi người dùng chủ động bấm tắt Google Translate (tránh vòng lặp reload khi khởi động ở VI)
            if (showToast && wasTranslated) {
                if (typeof showToastNotification === 'function') {
                    showToastNotification('🌐 Đang khôi phục giao diện Tiếng Việt gốc (VI)...', '🌐');
                }
                setTimeout(() => window.location.reload(), 250);
            } else if (showToast && typeof showToastNotification === 'function') {
                showToastNotification('🌐 Đang hiển thị Tiếng Việt gốc (VI)', '🌐');
            }
        }

        function toggleAppLanguage() {
            const nextLang = (window.currentAppLang === 'en') ? 'vi' : 'en';
            applyAppLanguage(nextLang, true);
        }

        function applySubTab(tab) {
            const cfg = SUB_TAB_CONFIG[tab];
            if (!cfg) return;
            // Tab con "khả dụng" = có ít nhất 1 khối không bị ẩn bởi logic khác (VD: chế độ Học viên Tinh gọn ẩn 1RM / Volume Radar)
            const isBlockAvailable = (el) => {
                if (!el) return false;
                for (let n = el; n && !(n.id || '').startsWith('tabContent_'); n = n.parentElement) {
                    if (n.classList.contains('hidden')) return false;
                }
                return true;
            };
            const available = cfg.items.filter(it => it.ids.some(id => isBlockAvailable(document.getElementById(id))));
            let activeKey = activeSubTabs[tab];
            if (!available.some(it => it.key === activeKey)) activeKey = (available[0] || cfg.items[0]).key;
            activeSubTabs[tab] = activeKey;

            const activeItem = cfg.items.find(it => it.key === activeKey) || cfg.items[0];
            const activeIds = new Set(activeItem ? activeItem.ids : []);
            const allManagedIds = new Set();
            cfg.items.forEach(it => it.ids.forEach(id => allManagedIds.add(id)));

            // 1. Ẩn/hiện theo tập ID duy nhất (tránh lỗi ghi đè khi 2 tab con dùng chung 1 card như cardMacroTargetSummary)
            allManagedIds.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.toggle('subtab-hidden', !activeIds.has(id));
            });

            cfg.items.forEach(it => {
                const isActive = it.key === activeKey;
                const btn = document.getElementById('subTabBtn_' + it.key);
                if (btn) {
                    btn.classList.toggle('hidden', !available.includes(it));
                    btn.classList.toggle('subtab-active', isActive);
                    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
                }
                if (isActive && Array.isArray(it.autoOpen)) {
                    it.autoOpen.forEach(id => { const d = document.getElementById(id); if (d && d.tagName === 'DETAILS') d.open = true; });
                }
            });

            // 2. Tự co giãn bố cục cột: cột trống thì ẩn, cột còn lại chiếm toàn bộ chiều ngang
            (cfg.grids || []).forEach(cols => {
                const colEls = cols.map(id => document.getElementById(id)).filter(Boolean);
                colEls.forEach(col => {
                    col.classList.remove('subtab-col-hidden', 'subtab-fullwidth');
                    const hasVisibleChild = Array.from(col.children).some(ch =>
                        !ch.classList.contains('subtab-hidden') && !ch.classList.contains('hidden'));
                    if (!hasVisibleChild) col.classList.add('subtab-col-hidden');
                });
                const visibleCols = colEls.filter(col =>
                    !col.classList.contains('subtab-hidden') && !col.classList.contains('subtab-col-hidden') && !col.classList.contains('hidden'));
                if (visibleCols.length === 1) visibleCols[0].classList.add('subtab-fullwidth');
                const wrap = colEls[0] && colEls[0].parentElement;
                if (wrap && !(wrap.id || '').startsWith('tabContent_')) {
                    wrap.classList.toggle('subtab-col-hidden', visibleCols.length === 0);
                }
            });
        }

        function refreshAllSubTabs() {
            Object.keys(SUB_TAB_CONFIG).forEach(applySubTab);
        }

        function switchSubTab(tab, key, opts = {}) {
            if (!SUB_TAB_CONFIG[tab]) return;
            activeSubTabs[tab] = key;
            try { localStorage.setItem('macro_subtabs_v125', JSON.stringify(activeSubTabs)); } catch (e) {}
            applySubTab(tab);

            // Biểu đồ Chart.js vẽ khi đang bị ẩn sẽ có kích thước 0 → vẽ lại khi mở tab con 4.2
            if (key === 'a1' && typeof renderPtCommandCenterUI === 'function') {
                renderPtCommandCenterUI();
            }
            if (tab === 'analytics' && key !== 'a1' && typeof renderPtAnalyticsBiDashboard === 'function') {
                renderPtAnalyticsBiDashboard();
            }
            if (key === 'c2') {
                if (typeof renderWorkoutHeatmap12W === 'function') renderWorkoutHeatmap12W();
                setTimeout(() => {
                    try { if (typeof renderWeightChart === 'function') renderWeightChart(); } catch (e) {}
                    try { if (typeof renderStrengthProgressionChart === 'function') renderStrengthProgressionChart(); } catch (e) {}
                    window.dispatchEvent(new Event('resize'));
                }, 30);
            }
            if (key === 'c3') {
                setTimeout(() => {
                    try { if (typeof renderBodyMeasurementsTrendChart === 'function') renderBodyMeasurementsTrendChart(); } catch (e) {}
                    window.dispatchEvent(new Event('resize'));
                }, 30);
            }
            if (key === 's4' && typeof renderAuditLogsUI === 'function') {
                renderAuditLogsUI();
            }
            if (key === 'w3' && typeof renderWeeklyVolumeDashboard === 'function') {
                try { renderWeeklyVolumeDashboard(); } catch (e) {}
            }
            if (key === 'w1' && typeof renderDaySelector === 'function') {
                try { renderDaySelector(); } catch (e) {}
            }

            if (!opts.silentScroll) {
                const bar = document.getElementById('subTabBar_' + tab);
                const btn = document.getElementById('subTabBtn_' + key);
                try { btn && btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (e) {}
                if (bar && bar.getBoundingClientRect().top < 0) {
                    window.scrollTo({ top: window.scrollY + bar.getBoundingClientRect().top - 80, behavior: 'smooth' });
                }
            }
        }

        // Tự động chuyển đúng tab con khi một nút tắt (VD: "🍜 Lỡ ăn ngoài") cuộn/focus tới khối đang bị ẩn
        function revealSubTabForElement(el) {
            if (!el || !el.closest) return;
            if (!el.closest('.subtab-hidden, .subtab-col-hidden')) return;
            const tabContent = el.closest('[id^="tabContent_"]');
            if (!tabContent || tabContent.classList.contains('hidden')) return;
            const tab = tabContent.id.replace('tabContent_', '');
            const cfg = SUB_TAB_CONFIG[tab];
            if (!cfg) return;
            const target = cfg.items.find(it => it.ids.some(id => {
                const sec = document.getElementById(id);
                return sec && sec.contains(el);
            }));
            if (target) switchSubTab(tab, target.key, { silentScroll: true });
        }

        ['scrollIntoView', 'focus'].forEach(fnName => {
            const original = HTMLElement.prototype[fnName];
            if (typeof original !== 'function') return;
            HTMLElement.prototype[fnName] = function (...args) {
                try { revealSubTabForElement(this); } catch (e) {}
                return original.apply(this, args);
            };
        });

        // Bổ sung tham số tab con cho switchMainTab(tab, subKey) & đồng bộ bố cục sau khi đổi chế độ Học viên Tinh gọn
        if (typeof switchMainTab === 'function') {
            const _origSwitchMainTab = switchMainTab;
            switchMainTab = function (activeTab, subKey) {
                const r = _origSwitchMainTab.apply(this, arguments);
                if (subKey && SUB_TAB_CONFIG[activeTab]) switchSubTab(activeTab, subKey, { silentScroll: true });
                else applySubTab(activeTab);
                if (typeof applyMemberLeanUI === 'function' && currentUser && currentUser.role === 'member') {
                    applyMemberLeanUI(true);
                }
                return r;
            };
        }
        if (typeof applyMemberSimpleModeUI === 'function') {
            const _origApplySimple = applyMemberSimpleModeUI;
            applyMemberSimpleModeUI = function () {
                const r = _origApplySimple.apply(this, arguments);
                const isMemberView = !!(currentUser && currentUser.role === 'member');
                if (!isMemberView) {
                    try { refreshAllSubTabs(); } catch (e) {}
                }
                return r;
            };
        }

        renderSubTabBars();
        refreshAllSubTabs();
        applyAppLanguage(window.currentAppLang, false);

    

// --- NEXT APP MODULE SECTION ---


    // =========================================================================
    // 1. CHẾ ĐỘ ĐI CÔNG TÁC / KHÁCH SẠN / TẬP TẠI NHÀ (TRAVEL / HOME WORKOUT)
    // =========================================================================
    let isTravelWorkoutMode = false;


    function getTravelExerciseVariant(ex) {
        if (!ex) return ex;
        const key = (ex.id || ex.name || '').toLowerCase();
        for (const [pattern, variant] of Object.entries(TRAVEL_EXERCISE_MAPPINGS)) {
            if (key.includes(pattern)) {
                return {
                    ...ex,
                    name: variant.name,
                    muscle: variant.muscle || ex.muscle,
                    note: `[TẬP TẠI NHÀ/KS] ${variant.cue || ex.note || 'RPE 8'}`
                };
            }
        }
        return {
            ...ex,
            name: `${ex.name} (Tạ đơn/Bodyweight)`,
            note: `[TẬP TẠI NHÀ/KS] Thay máy tập bằng Tạ đơn hoặc Dây kháng lực.`
        };
    }

    function toggleTravelWorkoutMode() {
        isTravelWorkoutMode = !isTravelWorkoutMode;
        applyTravelWorkoutModeUI();
        if (typeof renderCurrentDayWorkout === 'function') renderCurrentDayWorkout();
        if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();
        showToastNotification(
            isTravelWorkoutMode
                ? '🧳 Đã bật Chế độ Công tác / Tại nhà! Toàn bộ bài tập đã chuyển sang Tạ đơn & Bodyweight.'
                : '🏋️ Đã tắt Chế độ Công tác. Quay về lịch tập phòng Gym tiêu chuẩn!',
            isTravelWorkoutMode ? '🧳' : '🏋️'
        );
    }

    function applyTravelWorkoutModeUI() {
        const btn = document.getElementById('btnToggleTravelWorkoutMode');
        const textEl = document.getElementById('travelWorkoutModeBtnText');
        const banner = document.getElementById('travelWorkoutModeBanner');

        if (textEl) {
            textEl.innerText = isTravelWorkoutMode
                ? '🧳 Chế độ Công tác: ĐANG BẬT (Dumbbell/Bodyweight)'
                : '🧳 Chế độ Công tác: TẮT';
        }
        if (btn) {
            btn.className = isTravelWorkoutMode
                ? 'px-3 py-1.5 bg-zinc-900 text-white border border-zinc-900 text-xs font-black rounded-lg transition flex items-center gap-1.5 shadow-sm ring-2 ring-zinc-400'
                : 'px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 text-black border border-zinc-300 text-xs font-extrabold rounded-lg transition flex items-center gap-1.5 shadow-sm';
        }
        if (banner) {
            banner.classList.toggle('hidden', !isTravelWorkoutMode);
        }
    }

    // =========================================================================
    // 2. TÍCH CHỌN HOÀN THÀNH TỪNG BỮA ĂN (MEAL CHECK-OFF)
    // =========================================================================
    function getTodayMealStorageKey() {
        const name = document.getElementById('clientName')?.value.trim() || 'default';
        const today = typeof getTodayLocalISODate === 'function' ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
        return `macro_checked_meals_${today}_${name}`;
    }

    function getTodayCheckedMeals() {
        try {
            return JSON.parse(localStorage.getItem(getTodayMealStorageKey()) || '[]');
        } catch (e) {
            return [];
        }
    }

    function setTodayCheckedMeals(arr) {
        try {
            localStorage.setItem(getTodayMealStorageKey(), JSON.stringify(arr || []));
        } catch (e) {}
    }

    let _adherenceAutoSyncTimer = null;

    function scheduleAdherenceProfileCloudSync() {
        const cName = (document.getElementById('clientName')?.value || '').trim();
        if (!cName || typeof getProfiles !== 'function' || typeof saveProfilesSafe !== 'function') return;
        const profiles = getProfiles();
        const prevProf = profiles[cName];
        if (!prevProf) return;
        if (typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(prevProf, cName)) return;

        const checked = getTodayCheckedMeals();
        const mealsTotal = Math.max(1, parseInt(document.getElementById('mealsCount')?.value) || 4);
        const waterCupsNow = typeof waterCupsConsumed !== 'undefined' ? (parseInt(waterCupsConsumed) || 0) : 0;
        const targetLiters = parseFloat(document.getElementById('waterIntake')?.innerText) || 2.8;
        const totalCups = Math.max(6, Math.min(20, Math.round((targetLiters * 1000) / 250)));

        const nextFlags = {
            ...(prevProf.weeklyAdherenceFlags || { macro: true, workout: true, water: true, sleep: true }),
            macro: checked.length >= Math.max(1, mealsTotal - 1) ? true : (prevProf.weeklyAdherenceFlags?.macro ?? true),
            water: waterCupsNow >= Math.max(1, totalCups - 1) ? true : (prevProf.weeklyAdherenceFlags?.water ?? true)
        };
        const updated = (typeof stampChangedProfileSections === 'function')
            ? stampChangedProfileSections(prevProf, {
                ...prevProf,
                todayCheckedMeals: checked,
                waterCupsConsumed: waterCupsNow,
                disciplineStreakLog: typeof getStudentStreakLog === 'function' ? getStudentStreakLog() : (prevProf.disciplineStreakLog || []),
                weeklyAdherenceFlags: nextFlags
            }, ['nutrition', 'workout'])
            : { ...prevProf, todayCheckedMeals: checked, waterCupsConsumed: waterCupsNow, weeklyAdherenceFlags: nextFlags, updatedAt: new Date().toISOString() };

        profiles[cName] = (typeof normalizeProfileSchema === 'function') ? normalizeProfileSchema(updated, cName) : updated;
        saveProfilesSafe(profiles);

        if (_adherenceAutoSyncTimer) clearTimeout(_adherenceAutoSyncTimer);
        _adherenceAutoSyncTimer = setTimeout(() => {
            _adherenceAutoSyncTimer = null;
            if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function' && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
                pushAllDataToCloud(false, {
                    onlyCurrentProfile: true,
                    clientName: cName,
                    changedSections: ['nutrition', 'workout']
                }).catch(() => {});
            }
        }, 2000);
    }

    function toggleMealChecked(mealIdx) {
        let checked = getTodayCheckedMeals();
        if (checked.includes(mealIdx)) {
            checked = checked.filter(i => i !== mealIdx);
        } else {
            checked.push(mealIdx);
            try {
                if (navigator.vibrate) navigator.vibrate([60, 30, 60]);
            } catch (e) {}
        }
        setTodayCheckedMeals(checked);

        // Check if 100% complete to award discipline streak
        const mealsArr = Array.isArray(window.latestStructuredMeals) ? window.latestStructuredMeals : [];
        if (mealsArr.length > 0 && checked.length >= mealsArr.length) {
            recordTodayDisciplineStreak();
            const chkMacro = document.getElementById('chkAdhereMacro');
            if (chkMacro && !chkMacro.checked) {
                chkMacro.checked = true;
                if (typeof updateWeeklyAdherenceScore === 'function') updateWeeklyAdherenceScore(false);
            }
        }

        if (typeof calculateAll === 'function') calculateAll();
        else if (typeof renderMealCheckoffProgressUI === 'function') renderMealCheckoffProgressUI();
        if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();
        scheduleAdherenceProfileCloudSync();
    }

    function renderMealCheckoffProgressUI() {
        const card = document.getElementById('mealCompletionProgressCard');
        const countText = document.getElementById('mealCheckoffCountText');
        const macroText = document.getElementById('mealCheckoffMacrosSummary');
        const bar = document.getElementById('mealCheckoffProgressBar');
        const banner = document.getElementById('mealCheckoffCelebrationBanner');
        if (!card) return;

        const mealsArr = Array.isArray(window.latestStructuredMeals) ? window.latestStructuredMeals : [];
        const total = mealsArr.length || 4;
        const checked = getTodayCheckedMeals();
        const doneCount = checked.filter(i => i < total).length;

        let doneCal = 0;
        let totalCal = 0;
        mealsArr.forEach((m, idx) => {
            const c = m.cal || 0;
            totalCal += c;
            if (checked.includes(idx)) doneCal += c;
        });

        const pct = total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : 0;
        if (countText) countText.innerText = `${doneCount}/${total} bữa`;
        if (macroText) macroText.innerText = `~${doneCal.toLocaleString()} / ${totalCal.toLocaleString()} kcal (${pct}%)`;
        if (bar) bar.style.width = `${pct}%`;

        if (banner) {
            banner.classList.toggle('hidden', pct < 100);
        }
    }

    // =========================================================================
    // 3. HỆ THỐNG CHUỖI NGÀY KỶ LUẬT (STREAK 🔥) & GAMIFICATION
    // =========================================================================
    function getStudentStreakLog() {
        const name = document.getElementById('clientName')?.value.trim() || 'default';
        try {
            return JSON.parse(localStorage.getItem(`macro_discipline_streak_${name}`) || '[]');
        } catch (e) {
            return [];
        }
    }

    function setStudentStreakLog(arr) {
        const name = document.getElementById('clientName')?.value.trim() || 'default';
        try {
            localStorage.setItem(`macro_discipline_streak_${name}`, JSON.stringify(arr || []));
        } catch (e) {}
    }

    function recordTodayDisciplineStreak() {
        const today = typeof getTodayLocalISODate === 'function' ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
        let log = getStudentStreakLog();
        if (!log.includes(today)) {
            log.push(today);
            setStudentStreakLog(log);
            updateStudentStreakUI();
        }
    }

    function calculateStudentStreak(profileName) {
        const name = profileName || document.getElementById('clientName')?.value.trim() || 'default';
        let log = [];
        try {
            log = JSON.parse(localStorage.getItem(`macro_discipline_streak_${name}`) || '[]');
        } catch (e) {}

        // Add attendanceLog dates
        const pkg = (typeof currentPtPackage !== 'undefined') ? currentPtPackage : {};
        const att = Array.isArray(pkg.attendanceLog) ? pkg.attendanceLog : [];
        att.forEach(d => { if (!log.includes(d)) log.push(d); });

        // Add history dates
        if (typeof workoutSessionHistory !== 'undefined' && Array.isArray(workoutSessionHistory)) {
            workoutSessionHistory.forEach(s => {
                if (s.date && s.date.includes('/')) {
                    const parts = s.date.split(' ').pop().split('/');
                    if (parts.length === 3) {
                        const iso = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
                        if (!log.includes(iso)) log.push(iso);
                    }
                }
            });
        }

        if (log.length === 0) {
            return { count: 3, title: 'Chiến Binh Kỷ Luật 🔥', tier: 'bronze' };
        }

        log.sort();
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;

        let streak = 0;
        let checkDate = new Date();
        // If today is not logged yet, start checking from yesterday
        if (!log.includes(todayStr)) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        for (let i = 0; i < 90; i++) {
            const dStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth()+1).padStart(2,'0')}-${String(checkDate.getDate()).padStart(2,'0')}`;
            if (log.includes(dStr)) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        streak = Math.max(1, streak);

        let title = 'Tân Binh Quyết Tâm 🔥';
        let tier = 'starter';
        if (streak >= 30) {
            title = 'Chiến Binh Titan 👑';
            tier = 'titan';
        } else if (streak >= 14) {
            title = 'Huy Hiệu Vàng 🥇';
            tier = 'gold';
        } else if (streak >= 7) {
            title = 'Huy Hiệu Bạc 🥈';
            tier = 'silver';
        } else if (streak >= 3) {
            title = 'Chiến Binh Kỷ Luật ⚡';
            tier = 'bronze';
        }

        return { count: streak, title, tier };
    }

    function updateStudentStreakUI() {
        const info = calculateStudentStreak();
        const badge = document.getElementById('studentStreakBadge');
        if (badge) {
            badge.innerText = `🔥 Chuỗi ${info.count} ngày (${info.title.split(' ')[0]})`;
            badge.title = `Chuỗi ${info.count} ngày kỷ luật liên tiếp - ${info.title}`;
        }
        const fcBadge = document.getElementById('fcStreakBadge');
        if (fcBadge) {
            fcBadge.innerText = `🔥 Chuỗi ${info.count} Ngày`;
        }
    }

    function showStreakDetailsModal() {
        const info = calculateStudentStreak();
        const modal = document.getElementById('modalStreakDetails');
        const countText = document.getElementById('streakModalCountText');
        const titleText = document.getElementById('streakModalBadgeTitle');
        if (countText) countText.innerText = `🔥 ${info.count} Ngày Kỷ Luật`;
        if (titleText) titleText.innerText = info.title;
        if (modal) modal.classList.remove('hidden');
    }

    function closeStreakDetailsModal() {
        const modal = document.getElementById('modalStreakDetails');
        if (modal) modal.classList.add('hidden');
    }

    window.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (typeof updateStudentStreakUI === 'function') updateStudentStreakUI();
            if (typeof renderMealCheckoffProgressUI === 'function') renderMealCheckoffProgressUI();
            if (typeof applyTravelWorkoutModeUI === 'function') applyTravelWorkoutModeUI();
        }, 600);
    });
    

// --- NEXT APP MODULE SECTION ---


    // =========================================================================
    // ENGINE PERIODIZATION: LỊCH XOAY VÒNG THEO BUỔI (ROLLING DAY SPLIT)
    // =========================================================================
    let workoutSplitMode = 'calendar'; // 'calendar' | 'rolling'

    function getActiveWorkoutDays() {
        if (workoutSplitMode === 'rolling') {
            const keys = Object.keys(weeklyWorkoutPlan).filter(k => k.startsWith('day_') || k.startsWith('d_'));
            if (keys.length === 0) {
                return [
                    { key: 'day_1', label: 'Buổi 1 (Day 1)' },
                    { key: 'day_2', label: 'Buổi 2 (Day 2)' },
                    { key: 'day_3', label: 'Buổi 3 (Day 3)' },
                    { key: 'day_4', label: 'Buổi 4 (Day 4)' }
                ];
            }
            keys.sort((a, b) => (parseInt(a.replace(/\D/g, '')) || 0) - (parseInt(b.replace(/\D/g, '')) || 0));
            return keys.map((k, i) => {
                const plan = weeklyWorkoutPlan[k];
                const customTitle = plan && plan.title ? ` • ${plan.title.split('(')[0].trim().slice(0, 16)}` : '';
                return {
                    key: k,
                    label: `Buổi ${i + 1}${customTitle}`
                };
            });
        }
        return DAYS_OF_WEEK;
    }

    function toggleWorkoutSplitMode() {
        if (workoutSplitMode === 'calendar') {
            workoutSplitMode = 'rolling';
            const hasRollingKeys = Object.keys(weeklyWorkoutPlan).some(k => k.startsWith('day_'));
            if (!hasRollingKeys) {
                const newPlan = {};
                let dayNum = 1;
                DAYS_OF_WEEK.forEach(d => {
                    const p = weeklyWorkoutPlan[d.key];
                    if (p && Array.isArray(p.items) && p.items.length > 0) {
                        newPlan[`day_${dayNum}`] = {
                            title: p.title || `Buổi ${dayNum}`,
                            items: JSON.parse(JSON.stringify(p.items))
                        };
                        dayNum++;
                    }
                });
                if (Object.keys(newPlan).length === 0) {
                    newPlan['day_1'] = { title: 'Buổi 1: Upper / Ngực & Lưng', items: [] };
                    newPlan['day_2'] = { title: 'Buổi 2: Lower / Đùi & Mông', items: [] };
                    newPlan['day_3'] = { title: 'Buổi 3: Rest / Nghỉ phục hồi', items: [] };
                    newPlan['day_4'] = { title: 'Buổi 4: Full Body / Toàn Thân', items: [] };
                }
                weeklyWorkoutPlan = newPlan;
            }
            currentSelectedDay = Object.keys(weeklyWorkoutPlan)[0] || 'day_1';
        } else {
            workoutSplitMode = 'calendar';
            const hasCalendarKeys = Object.keys(weeklyWorkoutPlan).some(k => ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].includes(k));
            if (!hasCalendarKeys) {
                const newPlan = {};
                DAYS_OF_WEEK.forEach(d => { newPlan[d.key] = { title: 'Nghỉ ngơi phục hồi', items: [] }; });
                const rollingKeys = Object.keys(weeklyWorkoutPlan).sort((a,b)=>(parseInt(a.replace(/\D/g,''))||0)-(parseInt(b.replace(/\D/g,''))||0));
                rollingKeys.slice(0, 7).forEach((k, idx) => {
                    const targetKey = DAYS_OF_WEEK[idx].key;
                    newPlan[targetKey] = weeklyWorkoutPlan[k];
                });
                weeklyWorkoutPlan = newPlan;
            }
            currentSelectedDay = 'mon';
        }

        applyWorkoutSplitModeUI();
        renderDaySelector();
        renderCurrentDayWorkout();
        if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();
        showToastNotification(
            workoutSplitMode === 'rolling'
                ? '🔄 Đã bật Chế độ Lịch Xoay Vòng (Day 1... Day N)! Học viên nghỉ ngày nào có thể tập tiếp buổi kế tiếp mà không lo mất bài.'
                : '📅 Đã chuyển về Lịch Thứ 2 – Chủ Nhật cố định theo tuần!',
            workoutSplitMode === 'rolling' ? '🔄' : '📅'
        );
    }

    function applyWorkoutSplitModeUI() {
        const textEl = document.getElementById('splitModeIndicatorText');
        const rollingGroup = document.getElementById('rollingSplitControlGroup');
        const bar = document.getElementById('daySelectorBar');

        if (textEl) {
            textEl.innerText = workoutSplitMode === 'rolling'
                ? '🔄 Lịch Xoay Vòng Theo Buổi (Day 1... Day N)'
                : '📅 Lịch Thứ 2 – CN (Cố định 7 ngày)';
        }
        if (rollingGroup) {
            rollingGroup.classList.toggle('hidden', workoutSplitMode !== 'rolling');
        }
        if (bar) {
            bar.className = 'flex items-stretch gap-1.5 overflow-x-auto pb-1 no-scrollbar no-print';
        }
    }

    function addRollingDay() {
        if (workoutSplitMode !== 'rolling') return;
        const keys = Object.keys(weeklyWorkoutPlan).filter(k => k.startsWith('day_'));
        const nextNum = keys.length + 1;
        const newKey = `day_${nextNum}`;
        weeklyWorkoutPlan[newKey] = {
            title: `Buổi ${nextNum}: Tập Bổ Trợ / Cardio`,
            items: []
        };
        currentSelectedDay = newKey;
        applyWorkoutSplitModeUI();
        renderDaySelector();
        renderCurrentDayWorkout();
        if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();
        showToastNotification(`Đã thêm Buổi ${nextNum} vào chu kỳ xoay vòng!`, '➕');
    }

    function removeRollingDay() {
        if (workoutSplitMode !== 'rolling') return;
        const keys = Object.keys(weeklyWorkoutPlan).filter(k => k.startsWith('day_'));
        if (keys.length <= 2) {
            showToastNotification('Chu kỳ xoay vòng cần tối thiểu 2 buổi!', '⚠️');
            return;
        }
        keys.sort((a,b)=>(parseInt(a.replace(/\D/g,''))||0)-(parseInt(b.replace(/\D/g,''))||0));
        const lastKey = keys[keys.length - 1];
        delete weeklyWorkoutPlan[lastKey];
        currentSelectedDay = keys[keys.length - 2];
        applyWorkoutSplitModeUI();
        renderDaySelector();
        renderCurrentDayWorkout();
        if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();
        showToastNotification(`Đã bớt buổi cuối cùng khỏi chu kỳ!`, '🗑️');
    }

    window.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (typeof applyWorkoutSplitModeUI === 'function') applyWorkoutSplitModeUI();
        }, 700);
    });
    

// --- NEXT APP MODULE SECTION ---


    // =========================================================================
    // ENGINE HUMAN-CENTRIC UX & NEXT-GEN COACHING FEATURES
    // =========================================================================
    let isFemaleLutealPhaseActive = false;
    let isFamilyMealPrepMode = false;
    let dailyBioReadiness = {
        doms: 'good',   // 'good' | 'mid' | 'low'
        sleep: 'good',  // 'good' | 'mid' | 'low'
        energy: 'good', // 'good' | 'mid' | 'low'
        autoRegApplied: false
    };
    let activeVoiceRecogInstance = null;
    let selectedFormCheckVideoFile = null;

    // 1. VÒNG TRÒN TIẾN ĐỘ (3 CHỈ SỐ SỐNG CÒN HÔM NAY - STRAVA CORAL LIGHT STUDIO)
    function buildActivityRingsWidgetHtml(stats) {
        const mealPct = Math.min(100, Math.round((stats.mealsDone / Math.max(1, stats.mealsTotal)) * 100));
        const waterPct = Math.min(100, Math.round((stats.waterCups / Math.max(1, stats.totalCups)) * 100));
        const workoutPct = stats.totalSets > 0 ? Math.min(100, Math.round((stats.doneSets / stats.totalSets) * 100)) : 100;

        // Đồng tâm 3 vòng SVG: Outer (r=44, C=276.46), Middle (r=33, C=207.35), Inner (r=22, C=138.23)
        const c1 = 276.46, o1 = +(c1 * (1 - mealPct / 100)).toFixed(1);
        const c2 = 207.35, o2 = +(c2 * (1 - waterPct / 100)).toFixed(1);
        const c3 = 138.23, o3 = +(c3 * (1 - workoutPct / 100)).toFixed(1);

        const allClosed = mealPct >= 100 && waterPct >= 100 && workoutPct >= 100;
        const avgPct = Math.round((mealPct + waterPct + workoutPct) / 3);

        return `
            <div id="appleActivityRingsBanner" class="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
                <div class="flex items-center gap-4 w-full">
                    <!-- 3 Vòng Tròn Đồng Tâm (Concentric Activity Rings) -->
                    <div class="relative w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 flex items-center justify-center">
                        <svg class="w-full h-full -rotate-90" viewBox="0 0 108 108">
                            <circle cx="54" cy="54" r="44" fill="none" stroke="#ffedd5" stroke-width="8" />
                            <circle cx="54" cy="54" r="33" fill="none" stroke="#e0f2fe" stroke-width="8" />
                            <circle cx="54" cy="54" r="22" fill="none" stroke="#d1fae5" stroke-width="8" />
                            <!-- Cam San Hô (Calo & Bữa ăn) • Xanh dương (Nước) • Xanh lá (Buổi tập) -->
                            <circle cx="54" cy="54" r="44" fill="none" stroke="#ea580c" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c1}" stroke-dashoffset="${o1}" />
                            <circle cx="54" cy="54" r="33" fill="none" stroke="#0ea5e9" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c2}" stroke-dashoffset="${o2}" />
                            <circle cx="54" cy="54" r="22" fill="none" stroke="#10b981" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c3}" stroke-dashoffset="${o3}" />
                        </svg>
                        <div class="ring-center-label absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span class="ring-center-label text-sm font-black text-slate-900">${avgPct}%</span>
                            <span class="ring-center-label text-[9px] font-bold text-slate-400 uppercase">Hôm nay</span>
                        </div>
                    </div>

                    <div class="space-y-2 flex-1 min-w-0">
                        <div class="flex items-center justify-between gap-2 flex-wrap">
                            <span class="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${allClosed ? 'bg-emerald-600 text-white' : 'bg-orange-50 text-orange-700 border border-orange-200'}">
                                ${allClosed ? '🏆 Đã khép kín cả 3 mục tiêu hôm nay!' : '🎯 3 Chỉ Số Sống Còn Hôm Nay'}
                            </span>
                            <span class="text-[11px] font-bold text-slate-500">Mục tiêu: ${stats.targetCal} kcal • ${stats.proG}g Đạm</span>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                            <div class="p-2.5 rounded-xl bg-orange-50/70 border border-orange-200/80">
                                <div class="flex items-center justify-between font-extrabold text-orange-800">
                                    <span>🔥 Bữa ăn</span>
                                    <span>${mealPct}%</span>
                                </div>
                                <div class="text-[11px] text-slate-700 font-semibold mt-0.5">${stats.mealsDone}/${stats.mealsTotal} bữa • ${stats.proG}g Đạm</div>
                            </div>
                            <div class="p-2.5 rounded-xl bg-sky-50/70 border border-sky-200/80">
                                <div class="flex items-center justify-between font-extrabold text-sky-800">
                                    <span>💧 Nước uống</span>
                                    <span>${waterPct}%</span>
                                </div>
                                <div class="text-[11px] text-slate-700 font-semibold mt-0.5">${stats.consumedLiters}/${stats.waterMin.toFixed(1)}L (${stats.waterCups}/${stats.totalCups} cốc)</div>
                            </div>
                            <div class="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                                <div class="flex items-center justify-between font-extrabold text-emerald-800">
                                    <span>🏋️ Buổi tập</span>
                                    <span>${workoutPct}%</span>
                                </div>
                                <div class="text-[11px] text-slate-700 font-semibold mt-0.5">${stats.doneSets}/${stats.totalSets} hiệp (${stats.dayLabel})</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 2. NÚT CHỌN NHANH (QUICK CHIPS) CHO CÂN NẶNG (#logWeight) & VÒNG EO (#measWaistInput)
    function getLatestBaseWeight() {
        const curInput = parseFloat(document.getElementById('logWeight')?.value);
        if (Number.isFinite(curInput) && curInput > 0) return curInput;
        if (Array.isArray(currentWeightLogs) && currentWeightLogs.length > 0) {
            return parseFloat(currentWeightLogs[currentWeightLogs.length - 1].weight) || 70;
        }
        return parseFloat(document.getElementById('weight')?.value) || 70;
    }

    function updateQuickWeightBaseLabel() {
        const lbl = document.getElementById('quickWeightBaseLabel');
        if (!lbl) return;
        const fromLogs = (Array.isArray(currentWeightLogs) && currentWeightLogs.length > 0)
            ? parseFloat(currentWeightLogs[currentWeightLogs.length - 1].weight)
            : NaN;
        const fromProfile = parseFloat(document.getElementById('weight')?.value);
        const baseW = Number.isFinite(fromLogs) && fromLogs > 0
            ? fromLogs
            : (Number.isFinite(fromProfile) && fromProfile > 0 ? fromProfile : NaN);
        lbl.innerText = Number.isFinite(baseW) ? `${baseW.toFixed(1)}kg` : '-- kg';
    }

    function adjustQuickWeightChip(delta) {
        const inp = document.getElementById('logWeight');
        if (!inp) return;
        const base = getLatestBaseWeight();
        const nextVal = Math.max(25, +(base + delta).toFixed(1));
        inp.value = nextVal.toFixed(1);
        updateQuickWeightBaseLabel();
        showToastNotification(`Đã chọn nhanh cân nặng: ${nextVal.toFixed(1)} kg (Bấm "+ Ghi nhận kg" để lưu)`, '⚖️');
    }

    function adjustQuickWaistChip(delta) {
        const inp = document.getElementById('measWaistInput');
        if (!inp) return;
        let base = parseFloat(inp.value);
        if (!Number.isFinite(base) || base <= 0) {
            if (typeof bodyMeasurementLogs !== 'undefined' && Array.isArray(bodyMeasurementLogs) && bodyMeasurementLogs.length > 0) {
                base = parseFloat(bodyMeasurementLogs[bodyMeasurementLogs.length - 1].waist) || 78;
            } else {
                base = parseFloat(document.getElementById('navyWaist')?.value) || 78;
            }
        }
        const nextVal = Math.max(45, +(base + delta).toFixed(1));
        inp.value = nextVal.toFixed(1);
        showToastNotification(`Đã chọn nhanh vòng eo: ${nextVal.toFixed(1)} cm`, '📏');
    }

    // 3. NHẬP LIỆU BẰNG GIỌNG NÓI (WEB SPEECH API) TRONG GYM FOCUS MODE
    function parseAndApplyVoiceSetTranscript(transcriptText, targetSetIdx = null) {
        const plan = weeklyWorkoutPlan[currentSelectedDay];
        if (!plan || !plan.items || !plan.items[currentFocusExIndex]) return null;
        const ex = plan.items[currentFocusExIndex];
        const logs = ensureExerciseSetLogs(ex);

        // Nếu không truyền targetSetIdx, tự động chọn hiệp đầu tiên chưa hoàn thành
        let sIdx = targetSetIdx;
        if (sIdx === null || sIdx === undefined || !logs[sIdx]) {
            sIdx = logs.findIndex(s => !s.done);
            if (sIdx === -1) sIdx = logs.length - 1;
        }
        if (!logs[sIdx]) return null;

        const normalized = String(transcriptText || '')
            .toLowerCase()
            .replace(/phẩy|chấm/g, '.')
            .replace(/rưỡi/g, '.5');

        const nums = normalized.match(/\d+(?:\.\d+)?/g);
        if (!nums || nums.length === 0) {
            showToastNotification(`Không nhận diện được số từ câu nói: "${transcriptText}"`, '⚠️');
            return null;
        }

        const weightVal = parseFloat(nums[0]);
        const repsVal = nums.length >= 2 ? parseInt(nums[1], 10) : (parseInt(logs[sIdx].reps) || 10);

        logs[sIdx].weight = String(weightVal);
        logs[sIdx].reps = String(repsVal);
        logs[sIdx].done = true;

        renderGymFocusModeUI();
        updateDayTotalVolumeBadgeOnly();
        saveWorkingDraftToLocal();
        startRestTimer(ex.rest || 60, `${ex.name} (Hiệp ${sIdx + 1}/${logs.length})`);
        if (typeof checkAndCelebrateLastWorkoutSet === 'function') checkAndCelebrateLastWorkoutSet();

        showToastNotification(`🎙️ Đã nhập bằng giọng nói Hiệp ${sIdx + 1}: ${weightVal}kg × ${repsVal} cái!`, '✅');
        return { setIdx: sIdx, weight: weightVal, reps: repsVal };
    }

    function startVoiceSetInput(targetSetIdx = null) {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        const banner = document.getElementById('voiceRecognitionStatusBanner');
        const textEl = document.getElementById('voiceRecognitionStatusText');

        if (!SpeechRec) {
            openAppInputPromptModal({
                title: '🎙️ Nhập Nhanh Kết Quả Hiệp Tập',
                desc: 'Trình duyệt hiện không hỗ trợ nhận diện giọng nói trực tiếp. Nhập nhanh theo cú pháp (VD: "60 ký 10 cái"):',
                defaultValue: '60 ký 10 cái',
                placeholder: 'VD: 60 ký 10 cái',
                confirmText: 'Áp dụng hiệp',
                onConfirm: (sample) => {
                    if (sample && sample.trim()) parseAndApplyVoiceSetTranscript(sample, targetSetIdx);
                }
            });
            return;
        }

        try {
            if (activeVoiceRecogInstance) {
                activeVoiceRecogInstance.stop();
            }
            const recog = new SpeechRec();
            activeVoiceRecogInstance = recog;
            recog.lang = 'vi-VN';
            recog.interimResults = false;
            recog.maxAlternatives = 1;

            if (banner) banner.classList.remove('hidden');
            if (textEl) textEl.innerText = `🎙️ Đang nghe Hiệp ${targetSetIdx !== null ? targetSetIdx + 1 : 'tiếp theo'}... Hãy nói: "60 ký 10 cái"`;

            recog.onresult = (event) => {
                const spoken = event.results?.[0]?.[0]?.transcript || '';
                if (banner) banner.classList.add('hidden');
                parseAndApplyVoiceSetTranscript(spoken, targetSetIdx);
            };
            recog.onerror = () => {
                if (banner) banner.classList.add('hidden');
                showToastNotification('Không nghe rõ hoặc chưa cấp quyền Micro!', '⚠️');
            };
            recog.onend = () => {
                if (banner) banner.classList.add('hidden');
            };
            recog.start();
        } catch (err) {
            if (banner) banner.classList.add('hidden');
        }
    }

    function stopVoiceSetInput() {
        if (activeVoiceRecogInstance) {
            try { activeVoiceRecogInstance.stop(); } catch (e) {}
            activeVoiceRecogInstance = null;
        }
        document.getElementById('voiceRecognitionStatusBanner')?.classList.add('hidden');
    }

    // 4. HIỆU ỨNG ĂN MỪNG VI MÔ (MICRO-CELEBRATIONS - CANVAS CONFETTI 1.5 GIÂY)
    function triggerMicroCelebration(titleText, subtitleTemplate) {
        const studentName = document.getElementById('clientName')?.value.trim() || 'bạn';
        const finalSub = String(subtitleTemplate || 'Chúc mừng {name} đã hoàn thành xuất sắc mục tiêu!').replace(/\{name\}/g, studentName);

        const banner = document.getElementById('microCelebrationBanner');
        const titleEl = document.getElementById('microCelebrationTitle');
        const subEl = document.getElementById('microCelebrationSubtitle');
        if (titleEl) titleEl.innerText = titleText || '🎉 Xuất sắc!';
        if (subEl) subEl.innerText = finalSub;
        if (banner) banner.classList.remove('hidden');

        const canvas = document.getElementById('microCelebrationConfettiCanvas');
        if (canvas && canvas.getContext) {
            canvas.width = window.innerWidth || 800;
            canvas.height = window.innerHeight || 600;
            canvas.classList.remove('hidden');
            const ctx = canvas.getContext('2d');
            const colors = ['#18181b', '#10b981', '#0ea5e9', '#f59e0b', '#f43f5e'];
            const particles = Array.from({ length: 55 }, (_, i) => ({
                x: (canvas.width * ((i * 17) % 100)) / 100,
                y: -10 - (i % 40),
                vx: ((i % 7) - 3) * 1.8,
                vy: 3.5 + (i % 5) * 1.3,
                size: 6 + (i % 5),
                color: colors[i % colors.length]
            }));

            const startTs = Date.now();
            function stepConfetti() {
                const elapsed = Date.now() - startTs;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                particles.forEach(p => {
                    p.x += p.vx;
                    p.y += p.vy;
                    ctx.fillStyle = p.color;
                    ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
                });
                if (elapsed < 1500) {
                    requestAnimationFrame(stepConfetti);
                } else {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    canvas.classList.add('hidden');
                }
            }
            requestAnimationFrame(stepConfetti);
        }

        setTimeout(() => {
            if (banner) banner.classList.add('hidden');
        }, 2600);
    }

    function checkAndCelebrateLastWorkoutSet() {
        const plan = weeklyWorkoutPlan[currentSelectedDay];
        if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) return;
        let total = 0, done = 0;
        plan.items.forEach(ex => {
            const effSets = getDeloadEffectiveSets(ex.sets);
            const l = ensureExerciseSetLogs(ex).slice(0, effSets);
            total += l.length;
            done += l.filter(s => s.done).length;
        });
        if (total > 0 && done === total) {
            triggerMicroCelebration(
                '🔥 HOÀN THÀNH 100% BUỔI TẬP HÔM NAY!',
                'Quá tuyệt vời {name} ơi! Bạn đã chinh phục trọn vẹn tất cả các hiệp tập hôm nay!'
            );
            setTimeout(() => {
                if (typeof openWorkoutCompleteSummaryModal === 'function') {
                    openWorkoutCompleteSummaryModal();
                }
            }, 650);
        }
        if (typeof renderMemberTodayActionCard === 'function') renderMemberTodayActionCard();
    }

    // 5. CHỈ SỐ SẴN SÀNG TẬP LUYỆN ĐẦU NGÀY (DAILY READINESS & AUTO-REGULATION)
    function setBioReadinessFactor(factor, level) {
        if (!dailyBioReadiness) dailyBioReadiness = { doms: 'good', sleep: 'good', energy: 'good', autoRegApplied: false };
        dailyBioReadiness[factor] = level;
        renderBioReadinessUI();
        saveWorkingDraftToLocal();
    }

    function renderBioReadinessUI() {
        const factors = ['doms', 'sleep', 'energy'];
        const prefixMap = { doms: 'bioDoms_', sleep: 'bioSleep_', energy: 'bioEnergy_' };
        factors.forEach(f => {
            ['good', 'mid', 'low'].forEach(lv => {
                const btn = document.getElementById(prefixMap[f] + lv);
                if (!btn) return;
                const isSel = (dailyBioReadiness[f] || 'good') === lv;
                if (isSel) {
                    const activeColor = lv === 'good' ? 'bg-zinc-900 text-white' : (lv === 'mid' ? 'bg-zinc-900 text-white' : 'bg-zinc-900 text-white');
                    btn.className = `px-2 py-1 rounded-lg text-[10px] font-extrabold ${activeColor} transition shadow-2xs`;
                } else {
                    btn.className = 'px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition';
                }
            });
        });

        const isLowSleepOrEnergy = dailyBioReadiness.sleep === 'low' || dailyBioReadiness.energy === 'low' || dailyBioReadiness.doms === 'low';
        const badge = document.getElementById('readinessScoreBadge');
        const banner = document.getElementById('bioReadinessAutoRegBanner');
        const btnHeader = document.getElementById('btnAutoRegulateSession');

        if (isLowSleepOrEnergy) {
            if (badge) {
                badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-zinc-100 text-black border border-zinc-300';
                badge.innerText = dailyBioReadiness.autoRegApplied
                    ? '🛡️ Đã bật Giảm tải 1 buổi (-1 Hiệp & RPE 7)'
                    : '⚠️ Cơ thể cần giảm tải nhẹ hôm nay (Khuyên RPE 7)';
            }
            if (banner) banner.classList.toggle('hidden', !!dailyBioReadiness.autoRegApplied);
            if (btnHeader) btnHeader.classList.remove('hidden');
        } else {
            if (badge) {
                badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-zinc-100 text-black';
                badge.innerText = 'Sẵn sàng 100% • Tập chuẩn giáo án';
            }
            if (banner) banner.classList.add('hidden');
            if (btnHeader) btnHeader.classList.add('hidden');
        }
    }

    function applyOneClickBioAutoRegulation() {
        const plan = weeklyWorkoutPlan[currentSelectedDay];
        if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) {
            showToastNotification('Chưa có bài tập nào trong buổi hôm nay để giảm tải!', '⚠️');
            return;
        }
        plan.items.forEach(ex => {
            const curSets = parseInt(ex.sets) || 3;
            ex.sets = Math.max(1, curSets - 1);
            ex.note = '🛡️ Auto-Reg: Trần RPE 7 (Giảm 1 hiệp do thiếu ngủ/mỏi cơ)';
            ensureExerciseSetLogs(ex);
        });
        dailyBioReadiness.autoRegApplied = true;
        renderBioReadinessUI();
        renderCurrentDayWorkout();
        renderDaySelector();
        saveWorkingDraftToLocal();

        if (typeof recordStudentAuditLog === 'function') {
            const cName = document.getElementById('clientName')?.value.trim() || 'Học viên';
            recordStudentAuditLog(cName, ['Kích hoạt Auto-Regulation giảm 1 hiệp/bài & lùi trần RPE 7 do thiếu ngủ/mệt mỏi']);
        }
        showToastNotification('🛡️ Đã kích hoạt Giảm Tải 1 Buổi: Giảm 1 hiệp mỗi bài & lùi trần RPE xuống 7, đồng thời ghi nhật ký báo cho PT!', '🛡️');
    }

    function toggleDailyAutoRegulation() {
        applyOneClickBioAutoRegulation();
    }

    // 6. THEO DÕI SINH LÝ & CHU KỲ NĂNG LƯỢNG NỮ (LUTEAL PHASE)
    function toggleFemaleLutealPhase(isChecked) {
        isFemaleLutealPhaseActive = !!isChecked;
        const chk = document.getElementById('chkFemaleLutealPhase');
        if (chk) chk.checked = isFemaleLutealPhaseActive;
        const banner = document.getElementById('femaleLutealAdviceBanner');
        if (banner) banner.classList.toggle('hidden', !isFemaleLutealPhaseActive);

        if (typeof renderWeightHistoryList === 'function') renderWeightHistoryList();
        saveWorkingDraftToLocal();
        if (isFemaleLutealPhaseActive) {
            showToastNotification('🌸 Đã bật Chế độ Sinh lý Nữ (Luteal Phase): Tắt cảnh báo chững cân ảo & ưu tiên thực phẩm giàu Sắt/Magie!', '🌸');
        }
    }

    // 7. QUAY / GỬI VIDEO CHECK FORM CHO PT (1-TAP FORM CHECK)
    function openFormCheckModalFromEx(exIdx, setIdx = null) {
        const plan = weeklyWorkoutPlan[currentSelectedDay];
        const ex = (plan && plan.items && plan.items[exIdx]) ? plan.items[exIdx] : { name: 'Squat / RDL', reps: '10', sets: 3 };
        const logs = ensureExerciseSetLogs(ex);
        const targetSIdx = (setIdx !== null && logs[setIdx]) ? setIdx : Math.max(0, logs.findIndex(s => s.done));
        const sLog = logs[targetSIdx >= 0 ? targetSIdx : 0] || { weight: 50, reps: 10 };
        const w = sLog.weight || extractSuggestedWeightFromNote(ex) || 50;
        const r = sLog.reps || ex.reps || 10;
        const sNum = (targetSIdx >= 0 ? targetSIdx : 0) + 1;

        const titleEl = document.getElementById('formCheckModalExTitle');
        const msgEl = document.getElementById('formCheckAutoMessageText');
        if (titleEl) titleEl.innerText = `📹 Check Form: ${ex.name}`;
        if (msgEl) {
            msgEl.value = `Anh Cường ơi check giúp em form bài ${ex.name} - Hiệp ${sNum} - ${w}kgx${r} nhé!`;
        }
        document.getElementById('formCheckVideoModal')?.classList.remove('hidden');
    }

    let _formCheckVideoObjectUrl = null;

    function revokeFormCheckVideoUrl() {
        if (_formCheckVideoObjectUrl) {
            try { URL.revokeObjectURL(_formCheckVideoObjectUrl); } catch (_e) {}
            _formCheckVideoObjectUrl = null;
        }
    }

    function closeFormCheckModal() {
        document.getElementById('formCheckVideoModal')?.classList.add('hidden');
        const videoEl = document.getElementById('formCheckVideoPreview');
        if (videoEl) {
            try { videoEl.pause(); } catch (_e) {}
            videoEl.removeAttribute('src');
            videoEl.classList.add('hidden');
        }
        selectedFormCheckVideoFile = null;
        revokeFormCheckVideoUrl();
    }

    function onFormCheckVideoSelected(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        revokeFormCheckVideoUrl();
        selectedFormCheckVideoFile = file;
        const videoEl = document.getElementById('formCheckVideoPreview');
        if (videoEl) {
            _formCheckVideoObjectUrl = URL.createObjectURL(file);
            videoEl.src = _formCheckVideoObjectUrl;
            videoEl.classList.remove('hidden');
        }
        showToastNotification('📹 Đã nạp clip tập luyện! Bấm Copy Nhãn hoặc Chia sẻ nhanh cho PT.', '📹');
    }

    function copyAndSendFormCheckZalo() {
        const msg = document.getElementById('formCheckAutoMessageText')?.value || '';
        copyTextSafe(msg, '📋 Đã copy nhãn Check Form! Hãy dán kèm clip vào Zalo của Coach nhé!');
    }

    async function shareFormCheckNative() {
        const msg = document.getElementById('formCheckAutoMessageText')?.value || '';
        if (navigator.share) {
            try {
                const shareData = { title: 'Check Form Bài Tập', text: msg };
                if (selectedFormCheckVideoFile && navigator.canShare && navigator.canShare({ files: [selectedFormCheckVideoFile] })) {
                    shareData.files = [selectedFormCheckVideoFile];
                }
                await navigator.share(shareData);
                return;
            } catch (e) {}
        }
        copyAndSendFormCheckZalo();
    }

    // 8. CHẾ ĐỘ "NẤU ĂN CHO CẢ GIA ĐÌNH" (FAMILY MEAL PREP MULTIPLIER)
    function toggleFamilyMealPrepMode() {
        isFamilyMealPrepMode = !isFamilyMealPrepMode;
        renderFamilyMealPrepUI();
        calculateAll();
        saveWorkingDraftToLocal();
        showToastNotification(
            isFamilyMealPrepMode
                ? '🍱 Đã bật Chế độ Nồi Ăn Chung Gia Đình: Không cần nấu 2 nồi riêng, chỉ cần gắp đúng số miếng/lạng chín ra bát của bạn!'
                : 'Đã chuyển về hiển thị khẩu phần cá nhân tiêu chuẩn.',
            '🍱'
        );
    }

    function onFamilyMealConfigChange() {
        if (!isFamilyMealPrepMode) isFamilyMealPrepMode = true;
        renderFamilyMealPrepUI();
        calculateAll();
        saveWorkingDraftToLocal();
    }

    function renderFamilyMealPrepUI() {
        const badge = document.getElementById('familyMealStatusBadge');
        const btn = document.getElementById('btnToggleFamilyMealMode');
        const count = parseInt(document.getElementById('familyMemberCountSelect')?.value) || 4;
        if (badge) {
            badge.className = isFamilyMealPrepMode
                ? 'text-[10px] px-2 py-0.5 rounded-full bg-zinc-900 text-white font-extrabold'
                : 'text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold';
            badge.innerText = isFamilyMealPrepMode
                ? `Đang bật: Nồi chung ${count} người`
                : 'Đang tắt (Khẩu phần cá nhân)';
        }
        if (btn) {
            btn.className = isFamilyMealPrepMode
                ? 'px-3 py-1.5 rounded-xl font-extrabold text-xs border border-zinc-900 bg-zinc-900 text-white transition shadow-2xs'
                : 'px-3 py-1.5 rounded-xl font-extrabold text-xs border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 transition shadow-2xs';
            btn.innerText = isFamilyMealPrepMode ? '✓ Đang bật Nồi Gia Đình' : '🍱 Bật Nồi Gia Đình';
        }
    }

    function buildFamilyMealCardInstructionHtml(mealIdx, mPro, mCarb, mFat, totalMeatRaw, mc) {
        if (!isFamilyMealPrepMode) return '';
        const famCount = Math.max(2, parseInt(document.getElementById('familyMemberCountSelect')?.value) || 4);
        const myMeatRaw = Math.max(80, Math.round((totalMeatRaw * (mc.pShare || 0.25)) / 5) * 5);
        const myMeatCooked = Math.round(myMeatRaw * 0.74);
        const familyPotRaw = Math.round((myMeatRaw * famCount) / 50) * 50;
        const piecesCount = Math.max(2, Math.round(myMeatCooked / 25));
        const riceBowls = +((mCarb / 42)).toFixed(1);

        return `
            <div class="p-2.5 rounded-xl bg-white border border-slate-300 text-[11px] text-slate-700 space-y-1 shadow-2xs">
                <div class="font-extrabold text-slate-800 flex items-center justify-between">
                    <span>🍱 Nồi ăn chung gia đình (${famCount} người):</span>
                    <span class="text-[10px] text-zinc-900 font-bold">Không cần nấu riêng</span>
                </div>
                <div>• <strong>Cả nhà nấu chung:</strong> ~<strong>${familyPotRaw}g thịt/cá sống</strong> (luộc/hấp/rang nhạt trước khi rim mặn).</div>
                <div class="text-black bg-zinc-50 border border-zinc-200 px-2 py-1 rounded-lg font-semibold">
                    👉 <strong>Gắp ra bát riêng của bạn:</strong> <strong>${piecesCount} miếng vừa ăn (~${myMeatCooked}g chín / ${(myMeatCooked/100).toFixed(1)} lạng chín)</strong> + <strong>${riceBowls} lưng bát cơm</strong> + 1 đĩa rau luộc.
                </div>
            </div>
        `;
    }

    function applyHumanCentricProfileState(p) {
        isFemaleLutealPhaseActive = !!p.isFemaleLutealPhaseActive;
        const chkLuteal = document.getElementById('chkFemaleLutealPhase');
        if (chkLuteal) chkLuteal.checked = isFemaleLutealPhaseActive;
        const lutealBanner = document.getElementById('femaleLutealAdviceBanner');
        if (lutealBanner) lutealBanner.classList.toggle('hidden', !isFemaleLutealPhaseActive);

        isFamilyMealPrepMode = !!p.isFamilyMealPrepMode;
        if (p.familyMemberCount && document.getElementById('familyMemberCountSelect')) {
            document.getElementById('familyMemberCountSelect').value = String(p.familyMemberCount);
        }
        renderFamilyMealPrepUI();

        if (p.dailyBioReadiness && typeof p.dailyBioReadiness === 'object') {
            dailyBioReadiness = {
                doms: p.dailyBioReadiness.doms || 'good',
                sleep: p.dailyBioReadiness.sleep || 'good',
                energy: p.dailyBioReadiness.energy || 'good',
                autoRegApplied: !!p.dailyBioReadiness.autoRegApplied
            };
        } else {
            dailyBioReadiness = { doms: 'good', sleep: 'good', energy: 'good', autoRegApplied: false };
        }
        renderBioReadinessUI();
        updateQuickWeightBaseLabel();
    }

    window.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            renderFamilyMealPrepUI();
            renderBioReadinessUI();
            updateQuickWeightBaseLabel();
            if (typeof renderMemberTodayActionCard === 'function') renderMemberTodayActionCard();
        }, 750);
    });
    

// --- NEXT APP MODULE SECTION ---


    // =========================================================================
    // ENGINE v12.0: UI/UX HAPTICS, SKELETON, DYNAMIC BAR, SWIPE, WORKOUT & TAB 6 BI
    // =========================================================================
    window.currentActiveMainTab = 'today';
    let currentPipExerciseKey = null;
    let focusSwipeTouchState = { startX: 0, startY: 0, currentX: 0, setIdx: null };
    let biActivityFeedFilter = 'all';
    let globalAutoLockExpiredPackages = (() => {
        try {
            const raw = localStorage.getItem('macro_auto_lock_expired_v12');
            return raw === null ? true : raw !== 'false';
        } catch (_e) { return true; }
    })();
    let lockedClientProfilesMap = (() => {
        try {
            const raw = localStorage.getItem('macro_locked_clients_v12');
            const parsed = raw ? JSON.parse(raw) : {};
            return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
        } catch (_e) { return {}; }
    })();
    let realtimeActivityFeedEvents = [];

    // 1. HAPTIC FEEDBACK (RUNG PHẢN HỒI XÚC GIÁC MOBILE)
    function triggerHapticFeedback(level = 'light') {
        try {
            if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                if (level === 'heavy') {
                    navigator.vibrate([200, 80, 200]);
                } else {
                    navigator.vibrate(50);
                }
            }
            window._lastHapticTriggered = { level, timestamp: Date.now() };
        } catch (e) {}
    }

    // 2. SKELETON LOADING CHO CLOUD SYNC
    function setCloudSyncSkeletonLoading(isLoading) {
        const targetIds = ['cardWeightTracker', 'weeklyVolumeMiniDashboard', 'cardWorkoutSchedule'];
        targetIds.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            if (isLoading) {
                el.classList.add('cloud-skeleton-active');
            } else {
                el.classList.remove('cloud-skeleton-active');
            }
        });
    }

    // 3.1. FLOATING DOCK MANAGER (XẾP TẦNG TỰ ĐỘNG CHỐNG ĐÈ NHAU HOÀN TOÀN TRÊN MOBILE & DESKTOP)
    function updateFloatingDockManager() {
        const restWidget = document.getElementById('gymRestTimerWidget');
        const pwaBanner = document.getElementById('pwaInstallBanner');
        const pipWidget = document.getElementById('floatingPipVideoWidget');
        const offlineBar = document.getElementById('offlineModeIndicator');
        const unsavedBar = document.getElementById('unsavedChangesFloatingBar');
        const swBanner = document.getElementById('swUpdateToastBanner');

        const mobileNavEl = document.getElementById('mobileBottomNavBar');
        const isMobileViewport = !!(mobileNavEl && window.getComputedStyle(mobileNavEl).display !== 'none') || window.innerWidth < 768;
        const isVisible = (el) => !!(el && !el.classList.contains('hidden'));

        const measuredNavH = isMobileViewport && mobileNavEl ? (mobileNavEl.offsetHeight || 68) : 0;
        const baseBottom = isMobileViewport ? Math.max(78, measuredNavH + 10) : 16;
        const gap = 10;

        if (isMobileViewport) {
            // Trên điện thoại màn hình hẹp: xếp tất cả khối nổi đang mở thành 1 cột dọc rõ ràng không bao giờ đè nhau hay đè thanh đáy
            let cursorBottom = baseBottom;
            let needsReflowCheck = false;
            const orderedMobileStack = [
                { el: offlineBar, fallbackH: 40 },
                { el: unsavedBar, fallbackH: 56 },
                { el: swBanner, fallbackH: 56 },
                { el: pwaBanner, fallbackH: 140 },
                { el: restWidget, fallbackH: 148 },
                { el: pipWidget, fallbackH: 152 }
            ];
            orderedMobileStack.forEach(({ el, fallbackH }) => {
                if (!el) return;
                if (isVisible(el)) {
                    el.style.bottom = `${cursorBottom}px`;
                    if (el === restWidget) {
                        el.style.left = '12px';
                        el.style.right = '12px';
                        el.style.width = 'auto';
                        el.style.maxWidth = 'calc(100vw - 24px)';
                    }
                    const h = el.offsetHeight;
                    if (!h) needsReflowCheck = true;
                    cursorBottom += (h || fallbackH) + gap;
                } else {
                    el.style.bottom = '';
                    if (el === restWidget) {
                        el.style.left = '';
                        el.style.right = '';
                        el.style.width = '';
                        el.style.maxWidth = '';
                    }
                }
            });
            if (needsReflowCheck && typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(() => {
                    if (!_isUpdatingFloatingDock) updateFloatingDockManager();
                });
            }
        } else {
            if (restWidget) {
                restWidget.style.left = '';
                restWidget.style.right = '';
                restWidget.style.width = '';
                restWidget.style.maxWidth = '';
            }
            // Trên Desktop: xếp riêng cột trái (Offline + PiP) và cột phải (PWA + Unsaved + Rest Timer)
            let rightCursor = baseBottom;
            [
                { el: pwaBanner, fallbackH: 130 },
                { el: unsavedBar, fallbackH: 52 },
                { el: restWidget, fallbackH: 140 }
            ].forEach(({ el, fallbackH }) => {
                if (!el) return;
                if (isVisible(el)) {
                    el.style.bottom = `${rightCursor}px`;
                    rightCursor += (el.offsetHeight || fallbackH) + gap;
                } else {
                    el.style.bottom = '';
                }
            });

            let leftCursor = baseBottom;
            [
                { el: offlineBar, fallbackH: 38 },
                { el: pipWidget, fallbackH: 150 }
            ].forEach(({ el, fallbackH }) => {
                if (!el) return;
                if (isVisible(el)) {
                    el.style.bottom = `${leftCursor}px`;
                    leftCursor += (el.offsetHeight || fallbackH) + gap;
                } else {
                    el.style.bottom = '';
                }
            });

            if (swBanner) {
                swBanner.style.bottom = isVisible(swBanner) ? `${baseBottom}px` : '';
            }
        }
    }

    let _isUpdatingFloatingDock = false;
    function initFloatingDockObserver() {
        updateFloatingDockManager();
        window.addEventListener('resize', () => updateFloatingDockManager());
        const targets = [
            'gymRestTimerWidget',
            'pwaInstallBanner',
            'floatingPipVideoWidget',
            'offlineModeIndicator',
            'unsavedChangesFloatingBar',
            'swUpdateToastBanner'
        ];
        if (typeof MutationObserver !== 'undefined') {
            const obs = new MutationObserver(() => {
                if (_isUpdatingFloatingDock) return;
                _isUpdatingFloatingDock = true;
                try {
                    updateFloatingDockManager();
                } finally {
                    _isUpdatingFloatingDock = false;
                }
            });
            targets.forEach(id => {
                const el = document.getElementById(id);
                if (el) obs.observe(el, { attributes: true, attributeFilter: ['class'] });
            });
        }
    }

    function quickAddWaterCupFromFloatingBar() {
        const nextCup = (typeof waterCupsConsumed !== 'undefined' ? waterCupsConsumed : 0) + 1;
        if (typeof toggleWaterCup === 'function') toggleWaterCup(nextCup);
        pushRealtimeActivityFeedEvent('nutrition', '💧', `Vừa uống thêm +1 cốc nước 250ml (Tổng ${nextCup} cốc hôm nay).`);
        showToastNotification(`💧 +1 cốc nước (250ml)! Tổng: ${nextCup} cốc hôm nay`, '💧');
    }

    // 4. VUỐT ĐỂ HOÀN THÀNH (SWIPE-TO-COMPLETE) TRONG GYM FOCUS MODE
    function onFocusSetCardTouchStart(e, setIdx) {
        const touch = e.touches ? e.touches[0] : e;
        focusSwipeTouchState = {
            startX: touch.clientX,
            startY: touch.clientY,
            currentX: touch.clientX,
            setIdx: setIdx
        };
    }

    function onFocusSetCardTouchMove(e, setIdx) {
        if (focusSwipeTouchState.setIdx !== setIdx) return;
        const touch = e.touches ? e.touches[0] : e;
        const deltaX = touch.clientX - focusSwipeTouchState.startX;
        const deltaY = Math.abs(touch.clientY - focusSwipeTouchState.startY);
        if (deltaX > 10 && deltaX > deltaY) {
            focusSwipeTouchState.currentX = touch.clientX;
            const card = document.getElementById(`focusSwipeSetCard_${setIdx}`);
            if (card) {
                card.style.transform = `translateX(${Math.min(110, deltaX)}px)`;
            }
        }
    }

    function onFocusSetCardTouchEnd(e, setIdx) {
        const card = document.getElementById(`focusSwipeSetCard_${setIdx}`);
        if (card) card.style.transform = '';
        const changedTouch = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0] : null;
        const endX = changedTouch ? changedTouch.clientX : focusSwipeTouchState.currentX;
        const deltaX = endX - focusSwipeTouchState.startX;

        if (focusSwipeTouchState.setIdx === setIdx && deltaX >= 65) {
            completeFocusSetBySwipe(setIdx);
        }
        focusSwipeTouchState = { startX: 0, startY: 0, currentX: 0, setIdx: null };
    }

    function completeFocusSetBySwipe(setIdx) {
        const plan = weeklyWorkoutPlan[currentSelectedDay];
        if (!plan || !plan.items || !plan.items[currentFocusExIndex]) return false;
        const ex = plan.items[currentFocusExIndex];
        const logs = ensureExerciseSetLogs(ex);
        if (!logs[setIdx]) return false;

        // Nếu ô weight đang trống thì tự động điền mức tạ gợi ý Auto-Progression
        if (!logs[setIdx].weight || logs[setIdx].weight === '') {
            const hint = getExerciseOverloadHint(ex);
            logs[setIdx].weight = String(getAutoProgressionPlaceholderWeight(ex, hint) || 50);
        }
        if (!logs[setIdx].reps || logs[setIdx].reps === '') {
            logs[setIdx].reps = String((ex.reps || '10').split('-')[0] || 10);
        }
        logs[setIdx].done = true;

        triggerHapticFeedback('light');
        renderGymFocusModeUI();
        updateDayTotalVolumeBadgeOnly();
        saveWorkingDraftToLocal();
        startRestTimer(ex.rest || 60, `${ex.name} (Hiệp ${setIdx + 1}/${logs.length})`);
        if (typeof checkAndCelebrateLastWorkoutSet === 'function') checkAndCelebrateLastWorkoutSet();
        showToastNotification(`👉 Đã vuốt hoàn thành Hiệp ${setIdx + 1} (${logs[setIdx].weight}kg × ${logs[setIdx].reps})!`, '✅');
        return true;
    }

    // 5. AUTO-PROGRESSION PLACEHOLDER & GHÉP NHÓM SUPERSET / GIANT-SET TRỰC QUAN
    function getAutoProgressionPlaceholderWeight(ex, hintObj) {
        if (typeof isBodyweightOrNon1RMExercise === 'function' && isBodyweightOrNon1RMExercise(ex)) return '';
        const hint = hintObj || (typeof getExerciseOverloadHint === 'function' ? getExerciseOverloadHint(ex) : {});
        if (hint && hint.nextWeight && hint.nextWeight > 0) return hint.nextWeight;
        if (hint && hint.lastWeight && hint.lastWeight > 0) return +(parseFloat(hint.lastWeight) + 2.5).toFixed(1);
        const noteMatch = String(ex?.note || '').match(/(\d+(?:\.\d+)?)\s*kg/i);
        if (noteMatch) return +(parseFloat(noteMatch[1]) + 2.5).toFixed(1);
        return '';
    }

    function toggleLinkSupersetWithNext(exIdx) {
        const plan = weeklyWorkoutPlan[currentSelectedDay];
        if (!plan || !plan.items || !plan.items[exIdx]) return;
        const ex = plan.items[exIdx];
        ex.linkedWithNext = !ex.linkedWithNext;
        if (ex.linkedWithNext) {
            ex.techniqueTag = '🔗 Superset A1-A2';
            if (plan.items[exIdx + 1]) {
                plan.items[exIdx + 1].techniqueTag = '🔗 Superset A1-A2';
            }
            triggerHapticFeedback('light');
            showToastNotification(`🔗 Đã ghép nhóm Superset bài #${exIdx + 1} và bài #${exIdx + 2} (Đường viền ngoặc chung)!`, '🔗');
        } else {
            ex.techniqueTag = '';
            showToastNotification(`Đã tách nhóm Superset ở bài #${exIdx + 1}.`, 'ℹ️');
        }
        renderCurrentDayWorkout();
        saveWorkingDraftToLocal();
    }

    // 6. BIỂU ĐỒ NHIỆT PHỤC HỒI CƠ BẮP 48H (100% REAL DATA TỪ LỊCH SỬ BUỔI TẬP)
    function parseSessionTimestampMs(entry) {
        if (!entry || typeof entry !== 'object') return 0;
        if (Number.isFinite(entry.timestampMs) && entry.timestampMs > 0) return entry.timestampMs;
        if (entry.timestamp) {
            const t = new Date(entry.timestamp).getTime();
            if (Number.isFinite(t) && t > 0) return t;
        }
        if (entry.dateIso) {
            const t = new Date(String(entry.dateIso).trim() + 'T12:00:00').getTime();
            if (Number.isFinite(t) && t > 0) return t;
        }
        if (typeof entry.date === 'string') {
            const vnMatch = entry.date.match(/(?:(\d{1,2}):(\d{2})\s+)?(\d{1,2})\/(\d{1,2})\/(\d{4})/);
            if (vnMatch) {
                const hh = parseInt(vnMatch[1] || '12', 10);
                const mm = parseInt(vnMatch[2] || '0', 10);
                const dd = parseInt(vnMatch[3], 10);
                const mo = parseInt(vnMatch[4], 10) - 1;
                const yyyy = parseInt(vnMatch[5], 10);
                const t = new Date(yyyy, mo, dd, hh, mm).getTime();
                if (Number.isFinite(t) && t > 0) return t;
            }
        }
        if (typeof entry.id === 'string' && entry.id.startsWith('sess_')) {
            const ts = parseInt(entry.id.slice(5), 10);
            if (Number.isFinite(ts) && ts > 1e12) return ts;
        }
        return 0;
    }

    function computeMuscleRecovery48hScores() {
        const scores = {};
        MUSCLE_GROUPS_48H_META.forEach(m => {
            scores[m.key] = { sets48h: 0, tonnage48h: 0, status: 'green', recoveryPct: 100 };
        });

        const nowMs = Date.now();
        const addExerciseLoad = (exName, exMuscle, setsCount, volumeKg) => {
            const text = `${exName || ''} ${exMuscle || ''}`.toLowerCase();
            if (!text.trim()) return;
            MUSCLE_GROUPS_48H_META.forEach(m => {
                if (m.keywords.some(kw => text.includes(kw))) {
                    scores[m.key].sets48h += Math.max(0, parseInt(setsCount, 10) || 0);
                    scores[m.key].tonnage48h += Math.max(0, parseFloat(volumeKg) || 0);
                }
            });
        };

        // 1. Quét lịch sử buổi tập thực tế (workoutSessionHistory) trong 48 giờ gần nhất
        if (typeof workoutSessionHistory !== 'undefined' && Array.isArray(workoutSessionHistory)) {
            workoutSessionHistory.forEach(entry => {
                const entryTime = parseSessionTimestampMs(entry);
                if (!entryTime) return;
                const hoursAgo = (nowMs - entryTime) / (1000 * 3600);
                if (hoursAgo < -1 || hoursAgo > 48) return;

                if (entry.exerciseMetrics && typeof entry.exerciseMetrics === 'object' && Object.keys(entry.exerciseMetrics).length > 0) {
                    Object.values(entry.exerciseMetrics).forEach(m => {
                        addExerciseLoad(m.name || m.key, m.muscle || '', m.setsCount || 0, m.tonnageKg || 0);
                    });
                } else if (typeof entry.summary === 'string' && entry.summary.trim()) {
                    const parts = entry.summary.split('•').map(s => s.trim()).filter(Boolean);
                    const totalSetsInSess = parseInt(String(entry.setsDone || '0').split('/')[0], 10) || 0;
                    const avgSets = parts.length > 0 ? Math.max(1, Math.round(totalSetsInSess / parts.length)) : 0;
                    const avgTon = parts.length > 0 ? Math.round((parseFloat(entry.tonnageKg) || 0) / parts.length) : 0;
                    parts.forEach(p => {
                        const exName = p.split(':')[0].trim();
                        addExerciseLoad(exName, '', avgSets, avgTon);
                    });
                }
            });
        }

        // 2. Quét thêm các hiệp chính đã tick hoàn thành thực tế trong buổi đang chọn hôm nay (chưa kịp bấm Lưu buổi tập)
        const activeDayPlan = (typeof weeklyWorkoutPlan !== 'undefined' && weeklyWorkoutPlan && typeof currentSelectedDay !== 'undefined')
            ? weeklyWorkoutPlan[currentSelectedDay]
            : null;
        if (activeDayPlan && Array.isArray(activeDayPlan.items)) {
            activeDayPlan.items.forEach(ex => {
                if (!Array.isArray(ex.setLogs)) return;
                let doneSets = 0;
                let doneVol = 0;
                ex.setLogs.forEach(sl => {
                    if (sl && sl.done && sl.setType !== 'W') {
                        doneSets++;
                        const w = parseFloat(sl.weight) || 0;
                        const r = parseInt(sl.reps, 10) || 0;
                        if (w > 0 && r > 0) doneVol += w * r;
                    }
                });
                if (doneSets > 0) {
                    addExerciseLoad(ex.name, ex.muscle, doneSets, doneVol);
                }
            });
        }

        Object.keys(scores).forEach(k => {
            const s = scores[k];
            if (s.sets48h >= 6 || s.tonnage48h >= 2500) {
                s.status = 'red';
                s.recoveryPct = 35;
            } else if (s.sets48h >= 2 || s.tonnage48h >= 800) {
                s.status = 'yellow';
                s.recoveryPct = 68;
            } else {
                s.status = 'green';
                s.recoveryPct = 100;
            }
        });
        return scores;
    }

    function renderMuscleRecoveryHeatmap() {
        const svgBox = document.getElementById('muscleHeatmapSvgContainer');
        const gridBox = document.getElementById('muscleRecoveryStatusGrid');
        const warnBanner = document.getElementById('muscleConflictWarningBanner');
        const statusNote = document.getElementById('muscleRecovery48hStatusNote');
        if (!svgBox || !gridBox) return;

        const scores = computeMuscleRecovery48hScores();
        const totalSets48h = Object.values(scores).reduce((sum, s) => sum + (s.sets48h || 0), 0);
        const totalTon48h = Math.round(Object.values(scores).reduce((sum, s) => sum + (s.tonnage48h || 0), 0));

        if (statusNote) {
            if (totalSets48h === 0) {
                statusNote.innerHTML = 'Chưa ghi nhận buổi tập thực tế nào trong 48 giờ qua — tất cả nhóm cơ sẵn sàng 100%.';
            } else {
                statusNote.innerHTML = `Dữ liệu thực tế 48 giờ qua: <strong class="text-slate-900">${totalSets48h} hiệp</strong> • <strong class="text-slate-900">${totalTon48h.toLocaleString('vi-VN')} kg</strong> tổng khối lượng tạ đã ghi nhận.`;
            }
        }

        const colorOf = (key) => {
            const st = scores[key]?.status || 'green';
            if (st === 'red') return '#ef4444';
            if (st === 'yellow') return '#f59e0b';
            return '#10b981';
        };

        svgBox.innerHTML = `
            <div class="text-center">
                <svg viewBox="0 0 120 150" class="w-24 h-28 mx-auto">
                    <circle cx="60" cy="16" r="10" fill="#64748b"/>
                    <ellipse cx="34" cy="36" rx="9" ry="7" fill="${colorOf('shoulders')}"/>
                    <ellipse cx="86" cy="36" rx="9" ry="7" fill="${colorOf('shoulders')}"/>
                    <rect x="43" y="29" width="34" height="20" rx="5" fill="${colorOf('chest')}"/>
                    <rect x="46" y="51" width="28" height="25" rx="4" fill="${colorOf('core')}"/>
                    <rect x="24" y="44" width="10" height="30" rx="4" fill="${colorOf('arms')}"/>
                    <rect x="86" y="44" width="10" height="30" rx="4" fill="${colorOf('arms')}"/>
                    <rect x="43" y="80" width="15" height="34" rx="5" fill="${colorOf('quads')}"/>
                    <rect x="62" y="80" width="15" height="34" rx="5" fill="${colorOf('quads')}"/>
                    <rect x="45" y="117" width="11" height="22" rx="4" fill="${colorOf('calves')}"/>
                    <rect x="64" y="117" width="11" height="22" rx="4" fill="${colorOf('calves')}"/>
                </svg>
                <span class="text-[10px] font-extrabold text-slate-600">Mặt Trước (Front)</span>
            </div>
            <div class="text-center">
                <svg viewBox="0 0 120 150" class="w-24 h-28 mx-auto">
                    <circle cx="60" cy="16" r="10" fill="#64748b"/>
                    <ellipse cx="34" cy="36" rx="9" ry="7" fill="${colorOf('shoulders')}"/>
                    <ellipse cx="86" cy="36" rx="9" ry="7" fill="${colorOf('shoulders')}"/>
                    <path d="M40,29 L80,29 L74,74 L46,74 Z" fill="${colorOf('back')}"/>
                    <rect x="24" y="44" width="10" height="30" rx="4" fill="${colorOf('arms')}"/>
                    <rect x="86" y="44" width="10" height="30" rx="4" fill="${colorOf('arms')}"/>
                    <rect x="42" y="76" width="36" height="14" rx="5" fill="${colorOf('hams_glutes')}"/>
                    <rect x="43" y="92" width="15" height="24" rx="4" fill="${colorOf('hams_glutes')}"/>
                    <rect x="62" y="92" width="15" height="24" rx="4" fill="${colorOf('hams_glutes')}"/>
                    <rect x="45" y="118" width="11" height="21" rx="4" fill="${colorOf('calves')}"/>
                    <rect x="64" y="118" width="11" height="21" rx="4" fill="${colorOf('calves')}"/>
                </svg>
                <span class="text-[10px] font-extrabold text-slate-600">Mặt Sau (Back)</span>
            </div>
        `;

        gridBox.innerHTML = MUSCLE_GROUPS_48H_META.map(m => {
            const sc = scores[m.key];
            const badgeCls = sc.status === 'red'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : (sc.status === 'yellow' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-white border-slate-200 text-slate-800');
            const dotCls = sc.status === 'red' ? '🔴' : (sc.status === 'yellow' ? '🟡' : '🟢');
            return `
                <div class="p-2 rounded-xl border ${badgeCls}">
                    <div class="font-extrabold text-[11px] truncate">${dotCls} ${m.label}</div>
                    <div class="text-[10px] opacity-85 mt-0.5 tabular-nums">Hồi phục: <strong>${sc.recoveryPct}%</strong> (${sc.sets48h} hiệp/48h)</div>
                </div>
            `;
        }).join('');

        const plan = weeklyWorkoutPlan[currentSelectedDay] || { items: [] };
        const conflictMuscles = [];
        plan.items.forEach(ex => {
            const text = `${ex.name || ''} ${ex.muscle || ''}`.toLowerCase();
            MUSCLE_GROUPS_48H_META.forEach(m => {
                if (scores[m.key].status === 'red' && m.keywords.some(kw => text.includes(kw))) {
                    if (!conflictMuscles.includes(m.label)) conflictMuscles.push(m.label);
                }
            });
        });

        if (warnBanner) {
            if (conflictMuscles.length > 0) {
                warnBanner.classList.remove('hidden');
                warnBanner.innerHTML = `⚠️ <strong>Cảnh báo Quá tải Nhóm cơ 48h:</strong> Nhóm cơ <strong>${conflictMuscles.join(', ')}</strong> đang ở vùng <strong>ĐỎ (Mỏi cơ cao trong 48h qua)</strong> nhưng vẫn xuất hiện trong lịch tập hôm nay! Khuyến nghị đổi sang ngày tập nhóm cơ Xanh để tránh quá tải.`;
            } else {
                warnBanner.classList.add('hidden');
            }
        }
    }

    // 7. VIDEO PIP (PICTURE-IN-PICTURE FLOATING BUBBLE)
    function minimizeDemoToFloatingPip() {
        const title = document.getElementById('demoModalExName')?.innerText || 'Bài tập';
        const cue = document.getElementById('demoModalCueText')?.innerText || '';
        const tempo = document.getElementById('demoModalTempoTag')?.innerText || 'Tempo: 2-1-1';
        const ytHref = document.getElementById('demoModalYoutubeShortsLink')?.getAttribute('href') || '#';
        const libEx = EXERCISE_LIBRARY.find(e => e.name === title || title.includes(e.name.split('(')[0].trim()));
        currentPipExerciseKey = libEx ? libEx.id : title;

        document.getElementById('pipWidgetExTitle').innerText = title;
        document.getElementById('pipWidgetTempoBadge').innerText = `⏱️ ${tempo}`;
        document.getElementById('pipWidgetCueText').innerText = cue.replace('💡 Chỉ dẫn kỹ thuật chuẩn:', '').trim();
        document.getElementById('pipWidgetYtLink').setAttribute('href', ytHref);
        const svgBox = document.getElementById('pipWidgetSvgBox');
        if (svgBox && typeof renderAnatomySVG === 'function') {
            svgBox.innerHTML = (libEx && libEx.anatomy)
                ? renderAnatomySVG(libEx.anatomy.view, libEx.anatomy.primary, libEx.anatomy.secondary)
                : generateAnatomySVG(libEx || 'chest_mid');
        }

        closeExerciseDemoModal();
        document.getElementById('floatingPipVideoWidget')?.classList.remove('hidden');
        triggerHapticFeedback('light');
        showToastNotification('📺 Đã thu nhỏ hướng dẫn kỹ thuật về góc màn hình (PIP Mode)! Bạn có thể vừa nhìn form vừa nhập tạ.', '📺');
    }

    function closeFloatingPipVideoWidget() {
        document.getElementById('floatingPipVideoWidget')?.classList.add('hidden');
    }

    function expandPipBackToModal() {
        closeFloatingPipVideoWidget();
        if (currentPipExerciseKey) {
            openExerciseDemoModal(currentPipExerciseKey);
        }
    }

    // 8. TAB 6: PT ANALYTICS & COACHING (BI DASHBOARD 7 SUB-TABS - 100% REAL DATA)
    window.addEventListener('DOMContentLoaded', () => {
        initFloatingDockObserver();
        if (typeof updateRestTimerSoundToggleUI === 'function') updateRestTimerSoundToggleUI();
        if (typeof initCustomFoodBankSystem === 'function') initCustomFoodBankSystem();
        setTimeout(() => {
            updateFloatingDockManager();
            renderMuscleRecoveryHeatmap();
            renderPtAnalyticsBiDashboard();
        }, 850);
    });
    

// --- NEXT APP MODULE SECTION ---


    // =========================================================================
    // KHO THỰC PHẨM TỰ TẠO (CUSTOM FOOD BANK) & BIỂU ĐỒ TIẾN BỘ BÀI TẬP (e1RM)
    // =========================================================================
    const CUSTOM_FOOD_STORAGE_KEY = 'macro_custom_foods_v12';
    let customFoodBank = {};
    let exerciseProgressionChartInstance = null;

    function loadCustomFoodBankFromStorage() {
        try {
            const raw = localStorage.getItem(CUSTOM_FOOD_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    customFoodBank = parsed;
                }
            }
        } catch (e) {
            console.warn('Load customFoodBank error:', e);
        }
        // Đồng bộ dự phòng từ IndexedDB nếu LocalStorage trống
        if (typeof idbGetItem === 'function') {
            idbGetItem(CUSTOM_FOOD_STORAGE_KEY).then(idbData => {
                if (idbData && typeof idbData === 'object' && Object.keys(idbData).length > Object.keys(customFoodBank).length) {
                    customFoodBank = { ...idbData, ...customFoodBank };
                    localStorage.setItem(CUSTOM_FOOD_STORAGE_KEY, JSON.stringify(customFoodBank));
                    injectCustomFoodsIntoFoodDbAndSelects();
                }
            }).catch(() => {});
        }
    }

    function saveCustomFoodBankToStorage() {
        try {
            localStorage.setItem(CUSTOM_FOOD_STORAGE_KEY, JSON.stringify(customFoodBank));
            if (typeof idbSetItem === 'function') {
                idbSetItem(CUSTOM_FOOD_STORAGE_KEY, customFoodBank);
            }
        } catch (e) {
            console.warn('Save customFoodBank error:', e);
        }
    }

    function mergeCustomFoodsFromCloud(cloudFoods) {
        if (!cloudFoods || typeof cloudFoods !== 'object') return;
        customFoodBank = { ...customFoodBank, ...cloudFoods };
        saveCustomFoodBankToStorage();
        injectCustomFoodsIntoFoodDbAndSelects();
    }

    function initCustomFoodBankSystem() {
        loadCustomFoodBankFromStorage();
        injectCustomFoodsIntoFoodDbAndSelects();
    }

    function formatCustomFoodOptionLabel(item) {
        const p = parseFloat(item.pro) || 0;
        const c = parseFloat(item.carb) || 0;
        const f = parseFloat(item.fat) || 0;
        if (item.category === 'protein') {
            return `⭐ ${item.name} (${p}g P, ${f}g F / 100g)`;
        }
        if (item.category === 'carb') {
            return `⭐ ${item.name} (${c}g C, ${p}g P / 100g)`;
        }
        if (item.category === 'veg') {
            const cal = Math.round(p * 4 + c * 4 + f * 9);
            return `⭐ ${item.name} (${cal} kcal, ${c}g C / 100g)`;
        }
        return `⭐ ${item.name} (${f}g Fat / 100g - Tự tạo)`;
    }

    function injectCustomFoodsIntoFoodDbAndSelects() {
        if (typeof FOOD_DB === 'undefined') return;

        // 1. Xóa các món custom cũ đã bị xóa khỏi FOOD_DB
        Object.keys(FOOD_DB).forEach(k => {
            if (FOOD_DB[k] && FOOD_DB[k].isCustom && !customFoodBank[k]) {
                delete FOOD_DB[k];
            }
        });

        // 2. Nạp toàn bộ món trong customFoodBank vào FOOD_DB, HOUSEHOLD_PORTION_SHORT_NAMES & customPrices
        const customKeys = Object.keys(customFoodBank);
        customKeys.forEach(key => {
            const item = customFoodBank[key];
            if (!item || !item.name) return;
            const pro = parseFloat(item.pro) || 0;
            const carb = parseFloat(item.carb) || 0;
            const fat = parseFloat(item.fat) || 0;
            const cal = Math.round(pro * 4 + carb * 4 + fat * 9);
            const cookedRatio = parseFloat(item.cookedRatio) || 1;
            const defaultPrice = parseInt(item.defaultPrice, 10) || 100000;

            FOOD_DB[key] = {
                name: item.name,
                pro: pro,
                carb: carb,
                fat: fat,
                fiber: item.category === 'veg' ? Math.max(2.0, +(carb * 0.35).toFixed(1)) : 0,
                cal: cal,
                cookedRatio: cookedRatio,
                unit: 'kg',
                defaultPrice: defaultPrice,
                category: item.category || 'protein',
                isCustom: true
            };

            if (typeof HOUSEHOLD_PORTION_SHORT_NAMES !== 'undefined') {
                HOUSEHOLD_PORTION_SHORT_NAMES[key] = item.name;
            }
            if (typeof customPrices !== 'undefined' && typeof customPrices[key] === 'undefined') {
                customPrices[key] = defaultPrice;
            }
        });

        // 3. Cập nhật badge đếm số món tự tạo trên nút "+ Tự thêm món ăn"
        const badgeEl = document.getElementById('customFoodCountBadge');
        if (badgeEl) {
            if (customKeys.length > 0) {
                badgeEl.innerText = customKeys.length;
                badgeEl.classList.remove('hidden');
            } else {
                badgeEl.classList.add('hidden');
            }
        }

        // 4. Chèn vào các thẻ <select> tương ứng theo nhóm
        const selectCategoryMap = {
            protein: ['meatSource1', 'meatSource2'],
            carb: ['carbSource1', 'carbSource2'],
            veg: ['vegSource1', 'vegSource2'],
            fat: ['fatSourceSelect']
        };

        Object.entries(selectCategoryMap).forEach(([cat, selectIds]) => {
            const catItems = customKeys.filter(k => (customFoodBank[k]?.category || 'protein') === cat);
            selectIds.forEach(selId => {
                const sel = document.getElementById(selId);
                if (!sel) return;
                const prevValue = sel.value;

                // Xóa các option custom cũ
                Array.from(sel.querySelectorAll('option[data-custom-food="1"]')).forEach(opt => opt.remove());

                // Chèn các option custom mới ngay trước option 'none' (hoặc cuối danh sách)
                const noneOpt = sel.querySelector('option[value="none"]');
                catItems.forEach(k => {
                    const item = customFoodBank[k];
                    const opt = document.createElement('option');
                    opt.value = k;
                    opt.setAttribute('data-custom-food', '1');
                    opt.textContent = formatCustomFoodOptionLabel(item);
                    if (noneOpt) {
                        sel.insertBefore(opt, noneOpt);
                    } else {
                        sel.appendChild(opt);
                    }
                });

                if (prevValue && Array.from(sel.options).some(o => o.value === prevValue)) {
                    sel.value = prevValue;
                }
            });
        });

        // 5. Cập nhật bảng đơn giá đi chợ ở Tab 4
        if (typeof renderPriceInputs === 'function') {
            renderPriceInputs();
        }
    }

    function onCustomFoodCategoryChange() {
        const cat = document.getElementById('cfCategorySelect')?.value || 'protein';
        const ratioInput = document.getElementById('cfCookedRatioInput');
        const proInput = document.getElementById('cfProInput');
        const carbInput = document.getElementById('cfCarbInput');
        const fatInput = document.getElementById('cfFatInput');
        const priceInput = document.getElementById('cfPriceInput');

        if (cat === 'protein') {
            if (ratioInput) ratioInput.value = '0.75';
            if (proInput) proInput.value = '23';
            if (carbInput) carbInput.value = '0';
            if (fatInput) fatInput.value = '2.5';
            if (priceInput) priceInput.value = '160000';
        } else if (cat === 'carb') {
            if (ratioInput) ratioInput.value = '2.5';
            if (proInput) proInput.value = '2.5';
            if (carbInput) carbInput.value = '28';
            if (fatInput) fatInput.value = '0.5';
            if (priceInput) priceInput.value = '35000';
        } else if (cat === 'veg') {
            if (ratioInput) ratioInput.value = '0.9';
            if (proInput) proInput.value = '2.2';
            if (carbInput) carbInput.value = '5';
            if (fatInput) fatInput.value = '0.2';
            if (priceInput) priceInput.value = '30000';
        } else if (cat === 'fat') {
            if (ratioInput) ratioInput.value = '1.0';
            if (proInput) proInput.value = '2';
            if (carbInput) carbInput.value = '8';
            if (fatInput) fatInput.value = '15';
            if (priceInput) priceInput.value = '95000';
        }
        updateCustomFoodPreviewKcal();
    }

    function updateCustomFoodPreviewKcal() {
        const p = parseFloat(document.getElementById('cfProInput')?.value) || 0;
        const c = parseFloat(document.getElementById('cfCarbInput')?.value) || 0;
        const f = parseFloat(document.getElementById('cfFatInput')?.value) || 0;
        const kcal = Math.round(p * 4 + c * 4 + f * 9);
        const badge = document.getElementById('cfPreviewKcalBadge');
        if (badge) {
            badge.innerText = `~${kcal} kcal / 100g`;
        }
    }

    function openCustomFoodModal() {
        const modal = document.getElementById('customFoodBankModal');
        if (!modal) return;
        renderCustomFoodBankListUI();
        updateCustomFoodPreviewKcal();
        modal.classList.remove('hidden');
        setTimeout(() => {
            document.getElementById('cfNameInput')?.focus();
        }, 60);
    }

    function closeCustomFoodModal() {
        const modal = document.getElementById('customFoodBankModal');
        if (modal) modal.classList.add('hidden');
    }

    function saveNewCustomFoodItem(e) {
        if (e) e.preventDefault();
        const name = (document.getElementById('cfNameInput')?.value || '').trim();
        if (!name) {
            showToastNotification('Vui lòng nhập tên món ăn!', '⚠️');
            return;
        }
        const category = document.getElementById('cfCategorySelect')?.value || 'protein';
        const pro = Math.max(0, parseFloat(document.getElementById('cfProInput')?.value) || 0);
        const carb = Math.max(0, parseFloat(document.getElementById('cfCarbInput')?.value) || 0);
        const fat = Math.max(0, parseFloat(document.getElementById('cfFatInput')?.value) || 0);
        const cookedRatio = Math.max(0.1, parseFloat(document.getElementById('cfCookedRatioInput')?.value) || 1);
        const defaultPrice = Math.max(0, parseInt(document.getElementById('cfPriceInput')?.value, 10) || 50000);

        const slug = name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 24);
        const foodKey = `custom_${category}_${slug || Date.now()}`;

        customFoodBank[foodKey] = {
            key: foodKey,
            name,
            category,
            pro,
            carb,
            fat,
            cookedRatio,
            defaultPrice,
            createdAt: new Date().toISOString()
        };

        if (typeof customPrices !== 'undefined') {
            customPrices[foodKey] = defaultPrice;
            localStorage.setItem('macro_prices_v11', JSON.stringify(customPrices));
        }

        saveCustomFoodBankToStorage();
        injectCustomFoodsIntoFoodDbAndSelects();
        renderCustomFoodBankListUI();

        // Nếu tick "Tự động chọn món này vào Thực đơn hiện tại"
        const autoSelect = document.getElementById('cfAutoSelectCheckbox')?.checked;
        if (autoSelect) {
            const targetSelectId = category === 'protein'
                ? 'meatSource1'
                : category === 'carb'
                    ? 'carbSource1'
                    : category === 'veg'
                        ? 'vegSource1'
                        : 'fatSourceSelect';
            const selEl = document.getElementById(targetSelectId);
            if (selEl) {
                selEl.value = foodKey;
            }
        }

        if (typeof calculateAll === 'function') calculateAll();
        if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();
        if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
            pushAllDataToCloud(false, { changedSections: ['nutrition'] });
        }

        document.getElementById('cfNameInput').value = '';
        showToastNotification(`🍱 Đã thêm "${name}" vào Kho Thực Phẩm & Bảng giá đi chợ Tab 4!`, '✅');
    }

    function applyCustomFoodToBuilder(foodKey) {
        const item = customFoodBank[foodKey];
        if (!item) return;
        const targetSelectId = item.category === 'protein'
            ? 'meatSource1'
            : item.category === 'carb'
                ? 'carbSource1'
                : item.category === 'veg'
                    ? 'vegSource1'
                    : 'fatSourceSelect';
        const selEl = document.getElementById(targetSelectId);
        if (selEl) {
            selEl.value = foodKey;
            if (typeof calculateAll === 'function') calculateAll();
            if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();
            closeCustomFoodModal();
            showToastNotification(`Đã chọn "${item.name}" vào thực đơn!`, '🥗');
        }
    }

    function deleteCustomFoodItem(foodKey) {
        const item = customFoodBank[foodKey];
        if (!item) return;
        delete customFoodBank[foodKey];
        if (typeof FOOD_DB !== 'undefined') delete FOOD_DB[foodKey];
        saveCustomFoodBankToStorage();
        injectCustomFoodsIntoFoodDbAndSelects();
        renderCustomFoodBankListUI();
        if (typeof calculateAll === 'function') calculateAll();
        if (typeof saveWorkingDraftToLocal === 'function') saveWorkingDraftToLocal();
        showToastNotification(`Đã xóa "${item.name}" khỏi Kho Thực Phẩm Tự Tạo.`, '🗑️');
    }

    function renderCustomFoodBankListUI() {
        const container = document.getElementById('customFoodBankListContainer');
        const totalEl = document.getElementById('customFoodModalTotalText');
        if (!container) return;

        const keys = Object.keys(customFoodBank);
        if (totalEl) totalEl.innerText = `${keys.length} món đã lưu`;

        if (keys.length === 0) {
            container.innerHTML = `
                <div class="p-3.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-400">
                    Chưa có món ăn tự tạo nào. Hãy điền thông số phía trên và bấm <strong>"Lưu vào Kho Thực Phẩm"</strong>!
                </div>
            `;
            return;
        }

        const catBadges = {
            protein: '<span class="px-2 py-0.5 rounded bg-zinc-100 text-black text-[10px] font-extrabold">🥩 Đạm</span>',
            carb: '<span class="px-2 py-0.5 rounded bg-zinc-100 text-black text-[10px] font-extrabold">🍚 Tinh bột</span>',
            veg: '<span class="px-2 py-0.5 rounded bg-zinc-100 text-black text-[10px] font-extrabold">🥦 Rau củ</span>',
            fat: '<span class="px-2 py-0.5 rounded bg-zinc-100 text-black text-[10px] font-extrabold">🥑 Chất béo</span>'
        };

        container.innerHTML = keys.map(k => {
            const item = customFoodBank[k];
            const badge = catBadges[item.category] || catBadges.protein;
            return `
                <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-2 flex-wrap">
                            ${badge}
                            <span class="font-extrabold text-xs text-slate-800 ">${escapeHtmlVi(item.name)}</span>
                            <span class="text-[10px] font-bold text-slate-500 ">• Hệ số Sống➔Chín: ×${item.cookedRatio}</span>
                        </div>
                        <div class="text-[11px] font-semibold text-slate-600 mt-0.5">
                            100g: <span class="text-zinc-900 font-bold">${item.pro}g P</span> •
                            <span class="text-zinc-900 font-bold">${item.carb}g C</span> •
                            <span class="text-zinc-900 font-bold">${item.fat}g F</span> •
                            <span class="text-zinc-900 font-extrabold">${Number(item.defaultPrice || 0).toLocaleString()}đ/kg</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button type="button" onclick="applyCustomFoodToBuilder('${k}')" class="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-extrabold transition">Chọn ngay</button>
                        <button type="button" onclick="deleteCustomFoodItem('${k}')" class="px-2 py-1 rounded-lg bg-zinc-100 hover:bg-orange-700 hover:text-white text-black text-[10px] font-extrabold transition" title="Xóa món">🗑️</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // =========================================================================
    // 2. BIỂU ĐỒ TIẾN BỘ TỪNG BÀI TẬP (EXERCISE PROGRESSION MINI-CHART)
    // =========================================================================
    function getAvailableProgressionExercises() {
        const map = {};

        // 1. Lấy từ lịch sử buổi tập đã lưu thực tế
        if (Array.isArray(workoutSessionHistory)) {
            workoutSessionHistory.forEach(sess => {
                if (sess.exerciseMetrics && typeof sess.exerciseMetrics === 'object') {
                    Object.values(sess.exerciseMetrics).forEach(m => {
                        if (m && m.key) {
                            map[m.key] = m.name || m.key;
                        }
                    });
                }
            });
        }

        // 2. Lấy từ bảng PR cá nhân thực tế đã ghi nhận
        if (exercisePrRecords && typeof exercisePrRecords === 'object') {
            Object.entries(exercisePrRecords).forEach(([k, pr]) => {
                if (pr && pr.name && (parseFloat(pr.bestWeight) > 0 || parseFloat(pr.best1RM) > 0)) {
                    map[k] = pr.name;
                }
            });
        }

        // 3. Lấy từ giáo án tuần hiện tại (chỉ những bài đang có trong lịch để người dùng có thể chọn xem)
        if (weeklyWorkoutPlan && typeof weeklyWorkoutPlan === 'object') {
            Object.values(weeklyWorkoutPlan).forEach(dayObj => {
                const exList = dayObj?.items || dayObj?.exercises || [];
                if (Array.isArray(exList)) {
                    exList.forEach(ex => {
                        if (ex && ex.name) {
                            const k = ex.id || (typeof normalizeExercisePrKey === 'function'
                                ? normalizeExercisePrKey(ex.name)
                                : ex.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
                            if (!map[k]) map[k] = ex.name;
                        }
                    });
                }
            });
        }

        return map;
    }

    function getExerciseProgressionSeries(exKey) {
        const exMap = getAvailableProgressionExercises();
        const targetKey = (exKey && exMap[exKey]) ? exKey : (Object.keys(exMap)[0] || '');
        const targetName = exMap[targetKey] || targetKey || 'Chưa có bài tập';
        const points = [];
        if (!targetKey) {
            return { key: '', name: targetName, points: [] };
        }

        const targetNorm = typeof normalizeExercisePrKey === 'function'
            ? normalizeExercisePrKey(targetName)
            : targetName.toLowerCase().replace(/[^a-z0-9]+/g, '_');

        // 1. Quét lịch sử buổi tập thực tế từ cũ -> mới
        if (Array.isArray(workoutSessionHistory)) {
            const chronological = [...workoutSessionHistory].reverse();
            chronological.forEach((sess, idx) => {
                const dateLabel = (sess.dateIso || (sess.date ? String(sess.date).split(' ').pop() : '')) || `Buổi #${idx + 1}`;
                let matchedMetric = null;
                if (sess.exerciseMetrics && typeof sess.exerciseMetrics === 'object') {
                    if (sess.exerciseMetrics[targetKey]) {
                        matchedMetric = sess.exerciseMetrics[targetKey];
                    } else {
                        matchedMetric = Object.values(sess.exerciseMetrics).find(m => {
                            if (!m) return false;
                            const mk = m.key || '';
                            const mn = typeof normalizeExercisePrKey === 'function'
                                ? normalizeExercisePrKey(m.name || mk)
                                : String(m.name || mk).toLowerCase().replace(/[^a-z0-9]+/g, '_');
                            return mk === targetKey || mn === targetNorm;
                        }) || null;
                    }
                }
                if (matchedMetric && (parseFloat(matchedMetric.e1RM) > 0 || parseFloat(matchedMetric.bestWeight) > 0)) {
                    points.push({
                        label: dateLabel,
                        e1RM: Math.round((parseFloat(matchedMetric.e1RM) || 0) * 10) / 10,
                        tonnageKg: Math.round(parseFloat(matchedMetric.tonnageKg) || 0),
                        bestWeight: parseFloat(matchedMetric.bestWeight) || 0,
                        bestReps: parseInt(matchedMetric.bestReps, 10) || 0,
                        setsCount: parseInt(matchedMetric.setsCount, 10) || 1
                    });
                } else if (sess.summary && typeof sess.summary === 'string') {
                    const parts = sess.summary.split('•').map(s => s.trim());
                    parts.forEach(p => {
                        const match = p.match(/^(.+?):\s*(\d+(?:\.\d+)?)kg[×x](\d+)/i);
                        if (match) {
                            const pKey = typeof normalizeExercisePrKey === 'function'
                                ? normalizeExercisePrKey(match[1])
                                : match[1].toLowerCase().replace(/[^a-z0-9]+/g, '_');
                            if (pKey === targetKey || pKey === targetNorm) {
                                const w = parseFloat(match[2]) || 0;
                                const r = parseFloat(match[3]) || 0;
                                const e1rm = Math.round(w * (1 + r / 30) * 10) / 10;
                                points.push({
                                    label: dateLabel,
                                    e1RM: e1rm,
                                    tonnageKg: Math.round(w * r * 3),
                                    bestWeight: w,
                                    bestReps: r,
                                    setsCount: 3
                                });
                            }
                        }
                    });
                }
            });
        }

        // 2. Quét thêm hiệp đã tích hoàn thành thực tế trong tuần hiện tại (chưa lưu thành buổi)
        if (weeklyWorkoutPlan && typeof weeklyWorkoutPlan === 'object') {
            Object.values(weeklyWorkoutPlan).forEach(dayObj => {
                const exList = dayObj?.items || dayObj?.exercises || [];
                if (!Array.isArray(exList)) return;
                exList.forEach(ex => {
                    const k = ex.id || (typeof normalizeExercisePrKey === 'function'
                        ? normalizeExercisePrKey(ex.name)
                        : (ex.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '_'));
                    const kNorm = typeof normalizeExercisePrKey === 'function'
                        ? normalizeExercisePrKey(ex.name)
                        : (ex.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '_');
                    if ((k === targetKey || kNorm === targetNorm) && Array.isArray(ex.setLogs) && ex.setLogs.length > 0) {
                        let bestE1rm = 0;
                        let bestW = 0;
                        let bestR = 0;
                        let ton = 0;
                        let count = 0;
                        ex.setLogs.forEach(st => {
                            if (!st || !st.done || st.setType === 'W') return;
                            const w = parseFloat(st.weight) || 0;
                            const r = parseFloat(st.reps) || 0;
                            if (w > 0 && r > 0) {
                                count++;
                                ton += w * r;
                                const e1 = Math.round(w * (1 + r / 30) * 10) / 10;
                                if (e1 > bestE1rm) {
                                    bestE1rm = e1;
                                    bestW = w;
                                    bestR = r;
                                }
                            }
                        });
                        if (bestE1rm > 0) {
                            points.push({
                                label: 'Hôm nay (Chưa lưu)',
                                e1RM: bestE1rm,
                                tonnageKg: Math.round(ton),
                                bestWeight: bestW,
                                bestReps: bestR,
                                setsCount: count
                            });
                        }
                    }
                });
            });
        }

        // 100% REAL DATA: Không dựng điểm ảo khi có 0 hoặc 1 buổi tập!
        return {
            key: targetKey,
            name: targetName,
            points: points.slice(-10)
        };
    }

    function openExerciseProgressionModal(exKey) {
        const modal = document.getElementById('exerciseProgressionModal');
        if (!modal) return;

        const exMap = getAvailableProgressionExercises();
        const selectEl = document.getElementById('progModalExerciseSelect');
        const keys = Object.keys(exMap);
        const activeKey = (exKey && exMap[exKey]) ? exKey : (keys[0] || '');

        if (selectEl) {
            if (keys.length === 0) {
                selectEl.innerHTML = `<option value="">Chưa có bài tập nào</option>`;
            } else {
                selectEl.innerHTML = keys.map(k => `<option value="${k}">${escapeHtmlVi(exMap[k])}</option>`).join('');
                selectEl.value = activeKey;
            }
        }

        modal.classList.remove('hidden');
        renderExerciseProgressionChart(activeKey);
    }

    function openExerciseProgressionModalFromFocus() {
        const activeDay = typeof currentSelectedDay !== 'undefined' ? currentSelectedDay : 'mon';
        const activeIdx = typeof currentFocusExIndex !== 'undefined' ? currentFocusExIndex : 0;
        const dayObj = weeklyWorkoutPlan ? weeklyWorkoutPlan[activeDay] : null;
        const exList = dayObj?.items || dayObj?.exercises || [];
        const ex = Array.isArray(exList) ? exList[activeIdx] : null;
        if (ex && ex.name) {
            const k = ex.id || (typeof normalizeExercisePrKey === 'function'
                ? normalizeExercisePrKey(ex.name)
                : ex.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
            openExerciseProgressionModal(k);
        } else {
            openExerciseProgressionModal();
        }
    }

    function closeExerciseProgressionModal() {
        const modal = document.getElementById('exerciseProgressionModal');
        if (modal) modal.classList.add('hidden');
    }

    function renderExerciseProgressionChart(exKey) {
        const series = getExerciseProgressionSeries(exKey);
        const pts = series.points || [];

        const titleEl = document.getElementById('progModalTitleText');
        if (titleEl) titleEl.innerText = pts.length > 0 ? `📈 Tiến Bộ: ${series.name}` : `📈 Tiến Bộ Bài Tập: ${series.name}`;

        const e1rmValEl = document.getElementById('progModalE1rmValue');
        const e1rmBadgeEl = document.getElementById('progModalE1rmGrowthBadge');
        const e1rmSubEl = document.getElementById('progModalE1rmSubtext');
        const tonValEl = document.getElementById('progModalTonnageValue');
        const tonBadgeEl = document.getElementById('progModalTonnageGrowthBadge');
        const tonSubEl = document.getElementById('progModalTonnageSubtext');
        const countBadgeEl = document.getElementById('progModalSessionsCountBadge');
        const sumValEl = document.getElementById('progModalSummaryGrowthValue');
        const sumNoteEl = document.getElementById('progModalSummaryNote');
        const tableWrapper = document.getElementById('progModalHistoryTableWrapper');
        const canvas = document.getElementById('exerciseProgressionChartCanvas');
        const canvasWrap = document.getElementById('progModalChartCanvasWrap');
        const emptyState = document.getElementById('progModalEmptyState');

        if (exerciseProgressionChartInstance) {
            exerciseProgressionChartInstance.destroy();
            exerciseProgressionChartInstance = null;
        }
        if (canvas && typeof Chart !== 'undefined' && typeof Chart.getChart === 'function') {
            const existingProgChart = Chart.getChart(canvas);
            if (existingProgChart) existingProgChart.destroy();
        }

        if (pts.length === 0) {
            if (e1rmValEl) e1rmValEl.innerText = '-- kg';
            if (e1rmBadgeEl) e1rmBadgeEl.innerText = 'Chưa có dữ liệu';
            if (e1rmSubEl) e1rmSubEl.innerText = 'Cần ghi nhận ít nhất 1 buổi tập thực tế';
            if (tonValEl) tonValEl.innerText = '-- kg';
            if (tonBadgeEl) tonBadgeEl.innerText = 'Chưa có dữ liệu';
            if (tonSubEl) tonSubEl.innerText = 'Tích hoàn thành hiệp & bấm Lưu buổi tập';
            if (countBadgeEl) countBadgeEl.innerText = '0 buổi';
            if (sumValEl) sumValEl.innerText = 'Chưa có dữ liệu';
            if (sumNoteEl) sumNoteEl.innerText = 'Biểu đồ chỉ hiển thị dữ liệu thực tế bạn đã tập và lưu';
            if (tableWrapper) {
                tableWrapper.innerHTML = `<div class="px-4 py-5 text-center text-slate-400 italic text-xs">Chưa có buổi tập nào được lưu cho bài này.</div>`;
            }
            if (canvasWrap) canvasWrap.classList.add('hidden');
            if (emptyState) emptyState.classList.remove('hidden');
            return;
        }

        if (canvasWrap) canvasWrap.classList.remove('hidden');
        if (emptyState) emptyState.classList.add('hidden');

        const firstPt = pts[0];
        const lastPt = pts[pts.length - 1];
        const hasComparison = pts.length >= 2;

        const e1rmGrowthPct = (hasComparison && firstPt.e1RM > 0)
            ? +(((lastPt.e1RM - firstPt.e1RM) / firstPt.e1RM) * 100).toFixed(1)
            : 0;
        const tonGrowthPct = (hasComparison && firstPt.tonnageKg > 0)
            ? +(((lastPt.tonnageKg - firstPt.tonnageKg) / firstPt.tonnageKg) * 100).toFixed(1)
            : 0;

        const e1rmSign = e1rmGrowthPct >= 0 ? '+' : '';
        const tonSign = tonGrowthPct >= 0 ? '+' : '';

        if (e1rmValEl) e1rmValEl.innerText = `${lastPt.e1RM} kg`;
        if (e1rmBadgeEl) {
            e1rmBadgeEl.innerText = hasComparison ? `${e1rmSign}${e1rmGrowthPct}% vs buổi đầu` : 'Mốc đầu tiên';
            e1rmBadgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-black bg-zinc-100 text-black';
        }
        if (e1rmSubEl) {
            e1rmSubEl.innerText = hasComparison
                ? `Buổi đầu: ${firstPt.e1RM} kg ➔ Hiện tại: ${lastPt.e1RM} kg`
                : `Ghi nhận đầu tiên: ${firstPt.e1RM} kg (${firstPt.label})`;
        }

        if (tonValEl) tonValEl.innerText = `${lastPt.tonnageKg.toLocaleString()} kg`;
        if (tonBadgeEl) {
            tonBadgeEl.innerText = hasComparison ? `${tonSign}${tonGrowthPct}% vs buổi đầu` : 'Mốc đầu tiên';
            tonBadgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-black bg-zinc-100 text-black';
        }
        if (tonSubEl) {
            tonSubEl.innerText = hasComparison
                ? `Buổi đầu: ${firstPt.tonnageKg.toLocaleString()} kg ➔ Hiện tại: ${lastPt.tonnageKg.toLocaleString()} kg`
                : `Tổng tạ buổi đầu: ${firstPt.tonnageKg.toLocaleString()} kg`;
        }

        if (countBadgeEl) countBadgeEl.innerText = `${pts.length} buổi tập`;
        if (sumValEl) {
            sumValEl.innerText = hasComparison
                ? `e1RM ${e1rmSign}${e1rmGrowthPct}% • Volume ${tonSign}${tonGrowthPct}%`
                : 'Đã có mốc khởi điểm';
        }
        if (sumNoteEl) {
            if (hasComparison) {
                const diffKg = +(lastPt.e1RM - firstPt.e1RM).toFixed(1);
                sumNoteEl.innerText = `Thay đổi ${diffKg >= 0 ? '+' : ''}${diffKg}kg 1RM ước tính so với buổi đầu tiên`;
            } else {
                sumNoteEl.innerText = 'Cần lưu thêm ít nhất 1 buổi nữa để so sánh xu hướng tăng trưởng';
            }
        }

        if (tableWrapper) {
            tableWrapper.innerHTML = [...pts].reverse().map((p) => `
                <div class="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-slate-50">
                    <div class="flex items-center gap-2">
                        <span class="px-2 py-0.5 rounded bg-zinc-50 text-black font-mono font-bold text-[10px]">${escapeHtmlVi(p.label)}</span>
                        <span class="font-bold text-slate-700">Best Set: ${p.bestWeight}kg × ${p.bestReps} reps (${p.setsCount} hiệp)</span>
                    </div>
                    <div class="flex items-center gap-3 text-[11px] font-extrabold tabular-nums">
                        <span class="text-zinc-900">e1RM: ${p.e1RM} kg</span>
                        <span class="text-zinc-900">Tonnage: ${p.tonnageKg.toLocaleString()} kg</span>
                    </div>
                </div>
            `).join('');
        }

        if (!canvas) return;
        if (typeof Chart === 'undefined') {
            if (typeof showToastNotification === 'function') {
                showToastNotification('Đang ngoại tuyến, biểu đồ tạm ẩn nhưng dữ liệu vẫn được lưu an toàn', '📡');
            }
            return;
        }
        const ctx = canvas.getContext('2d');
        const isDark = document.documentElement.classList.contains('dark');
        const textColor = isDark ? '#cbd5e1' : '#334155';
        const gridColor = isDark ? 'rgba(148, 163, 184, 0.15)' : 'rgba(148, 163, 184, 0.25)';

        exerciseProgressionChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: pts.map(p => p.label),
                datasets: [
                    {
                        label: 'Đường 1: Mức tạ ước tính 1RM - e1RM Epley (kg)',
                        data: pts.map(p => p.e1RM),
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99, 102, 241, 0.16)',
                        borderWidth: 3,
                        pointBackgroundColor: '#4f46e5',
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.3,
                        fill: true,
                        yAxisID: 'yE1rm'
                    },
                    {
                        label: 'Đường 2: Tổng Tonnage trong buổi (kg)',
                        data: pts.map(p => p.tonnageKg),
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.12)',
                        borderWidth: 3,
                        borderDash: [5, 4],
                        pointBackgroundColor: '#d97706',
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.3,
                        fill: false,
                        yAxisID: 'yTonnage'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: textColor,
                            font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '600' },
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            afterBody: function(context) {
                                const idx = context[0]?.dataIndex;
                                const pt = pts[idx];
                                if (!pt) return '';
                                return `Hiệp tốt nhất: ${pt.bestWeight}kg × ${pt.bestReps} reps (${pt.setsCount} sets)`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' } },
                        grid: { color: gridColor }
                    },
                    yE1rm: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'e1RM Epley (kg)',
                            color: '#6366f1',
                            font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '600' }
                        },
                        ticks: { color: '#6366f1', font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' } },
                        grid: { color: gridColor }
                    },
                    yTonnage: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Tổng Tonnage (kg)',
                            color: '#f59e0b',
                            font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: '600' }
                        },
                        ticks: { color: '#f59e0b', font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' } },
                        grid: { drawOnChartArea: false }
                    }
                }
            }
        });
    }
