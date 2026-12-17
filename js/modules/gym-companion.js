// =========================================================================
// MODULE: GYM COMPANION, REST TIMER, HEATMAP, PLATE CALC & A4 HANDOUT
// Tách từ js/app.js (v13.9.0) — Chia sẻ global scope với các module cốt lõi
// =========================================================================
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
            const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
            state.ownerPt = (prevProfile && prevProfile.ownerPt)
                ? prevProfile.ownerPt
                : (isCurrentUserPtOnly() ? currentUser.username : defaultRoot);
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
                const savedTime = p.savedAt ? ` • Lưu lúc: ${escapeHtml(p.savedAt)}` : '';
                const injCount = Array.isArray(p.selectedInjuries) ? p.selectedInjuries.length : 0;
                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                const ownerBadge = (isSuperAdmin && p.ownerPt && String(p.ownerPt).toLowerCase() !== defaultRoot)
                    ? `<span class="bg-sky-50 text-sky-700 border border-sky-200 text-[10px] px-1.5 py-0.5 rounded font-bold">🏋️ PT: ${escapeHtml(p.ownerPt)}</span>`
                    : '';

                const row = document.createElement('div');
                row.className = 'flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 hover:bg-zinc-50 border border-slate-200 transition';
                row.innerHTML = `
                    <div>
                        <div class="font-bold text-slate-800 text-xs flex flex-wrap items-center gap-1.5">
                            <span>👤 ${escapeHtml(pName)}</span>
                            ${ownerBadge}
                            ${injCount > 0 ? `<span class="bg-zinc-100 text-black text-[10px] px-1.5 py-0.5 rounded font-bold">🩺 ${injCount} bệnh lý</span>` : ''}
                        </div>
                        <div class="text-[11px] text-slate-500 mt-0.5">
                            Hiện tại: <strong>${escapeHtml(p.weight || 72)}kg</strong> ➔ Mục tiêu: <strong>${escapeHtml(p.targetWeight || 68)}kg</strong>${savedTime}
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button onclick="loadProfileFromManager('${escapeJsAttrArg(pName)}')" class="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg transition">
                            📂 Nạp dữ liệu
                        </button>
                        <button onclick="openConfirmModal('delete_single_profile', '${escapeJsAttrArg(pName)}')" class="px-2.5 py-1.5 bg-zinc-50 hover:bg-zinc-100 text-zinc-900 border border-zinc-200 font-bold rounded-lg transition">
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
            } else if (actionType === 'save_empty_workout_session') {
                titleEl.innerText = '⚠️ Chưa tích hoàn thành hiệp tập nào!';
                descEl.innerText = 'Bạn chưa đánh dấu xong hiệp chính nào trong buổi tập này. Nếu lưu ngay, buổi tập sẽ được ghi nhận với 0 hiệp và 0 kg Tonnage (không tự ghi đè kỷ lục PR). Bạn nên bấm Hủy để tích các hiệp đã tập trước.';
                btnExec.innerText = 'Vẫn lưu (0 hiệp / 0 kg)';
            }

            if (modal && modal.style) {
                modal.style.zIndex = '70';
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

            if (action === 'save_empty_workout_session') {
                const saved = completeAndSaveCurrentWorkoutSession({ allowEmptySession: true });
                if (saved && target && target.fromFocusMode && typeof closeGymFocusMode === 'function') {
                    closeGymFocusMode();
                }
                return;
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
                if (typeof isRootAdminUsername === 'function' ? isRootAdminUsername(acc.username) : false) {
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
                if (typeof isRootAdminUsername === 'function' ? isRootAdminUsername(acc.username) : false) {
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
                if (typeof bodyMeasurementLogs !== 'undefined') bodyMeasurementLogs = [];
                initDefaultWorkoutPlan();
                localStorage.removeItem(DRAFT_STORAGE_KEY);
                if (typeof idbSetItem === 'function') idbSetItem(DRAFT_STORAGE_KEY, null);
                onInjuryChange();
                calculateAll();
                renderDaySelector();
                renderCurrentDayWorkout();
                if (typeof renderBodyMeasurementsUI === 'function') renderBodyMeasurementsUI();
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
                if (typeof bodyMeasurementLogs !== 'undefined') bodyMeasurementLogs = [];
                document.getElementById('clientName').value = '';
                updateProfileDropdown();
                onInjuryChange();
                calculateAll();
                renderDaySelector();
                renderCurrentDayWorkout();
                if (typeof renderBodyMeasurementsUI === 'function') renderBodyMeasurementsUI();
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
            const parsedSec = parseInt(seconds, 10);
            const sec = Number.isFinite(parsedSec) ? parsedSec : 60;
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
            const parsed = (rawRest !== undefined && rawRest !== null && rawRest !== '') ? parseInt(rawRest, 10) : NaN;
            const r = Number.isFinite(parsed) ? Math.max(0, parsed) : 60;
            if (isExpressWorkoutMode) return Math.min(60, r);
            return r;
        }

        function estimateWorkoutDurationMinutes(items) {
            if (!Array.isArray(items) || items.length === 0) return 0;
            let totalSec = 5 * 60; // 5 phút khởi động chuẩn
            items.forEach((ex, idx) => {
                const effSets = getDeloadEffectiveSets(ex.sets);
                const isSupersetA1 = !!(ex.linkedWithNext && idx < items.length - 1);
                const rawRestVal = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
                const effRest = getEffectiveRestSeconds(rawRestVal, isSupersetA1);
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
            const activeTpl = (typeof selectedWorkoutProgramKey !== 'undefined' && selectedWorkoutProgramKey && typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined')
                ? EXCEL_WORKOUT_PROGRAMS[selectedWorkoutProgramKey]
                : null;
            if ((ex && ex.skipAuto1RM) || (activeTpl && activeTpl.skipAuto1RM)) {
                return 0;
            }
            if (typeof calculateExerciseWeightFrom1RM === 'function') {
                const res = calculateExerciseWeightFrom1RM(ex);
                if (res && res.weightKg > 0) return res.weightKg;
            }
            return 0;
        }

        function isWarmupSetLog(s) {
            if (!s || typeof s !== 'object') return false;
            const st = String(s.setType || '').trim().toUpperCase();
            const tp = String(s.type || '').trim().toLowerCase();
            return st === 'W' || st === 'WARMUP' || tp === 'warmup' || tp === 'w';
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
                if (!s) return;
                if (isWarmupSetLog(s)) {
                    s.setType = 'W';
                } else if (!['S', 'W', 'D', 'F'].includes(s.setType)) {
                    s.setType = 'S';
                }
            });
            return ex.setLogs;
        }

        function computeSmartOverloadProgression(ex, lastWeightVal, lastRepsVal) {
            const w = Math.max(0, Number(lastWeightVal) || 0);
            const r = Math.max(1, parseInt(lastRepsVal, 10) || 8);
            const libEx = (typeof EXERCISE_LIBRARY !== 'undefined' && Array.isArray(EXERCISE_LIBRARY) && ex)
                ? EXERCISE_LIBRARY.find(e => (ex.id && e.id === ex.id) || (ex.name && e.name === ex.name))
                : null;
            const nameAndId = `${String(ex?.name || '')} ${String(ex?.id || '')}`.toLowerCase();
            const libType = String(libEx?.type || ex?.type || '').toLowerCase();

            const isLightIsolationByName = /lateral\s*raise|bay\s*vai|rear\s*delt|vai\s*sau|face\s*pull|reverse\s*pec|curl|cuốn\s*tay|tricep|tay\s*sau|pushdown|kickback|fly|ép\s*ngực|pec\s*deck|wrist|cẳng\s*tay|calf|bắp\s*chân|crunch|ab\s*wheel|leg\s*raise|pullover|extension|shrug/i.test(nameAndId);
            const isDumbbellByName = /dumbbell|\bdb\b|_db|\(db\)|tạ\s*đơn|1\s*tay|single\s*arm|arnold|hammer|concentration|batwing/i.test(nameAndId);
            const isIsolation = libType === 'isolation' || isLightIsolationByName;
            const isHeavyBarbellOrCompound = !isIsolation && !isDumbbellByName && (
                /barbell|squat|deadlift|bench|leg\s*press|smith|hack\s*squat|hip\s*thrust|rdl|row|pulldown|overhead\s*press|ohp|gánh\s*tạ|đẩy\s*ngực|đạp\s*đùi|kéo\s*lưng|tạ\s*đòn/i.test(nameAndId) ||
                libType === 'compound'
            );

            // 1. Bài Isolation / tạ đơn nhẹ (< 15 kg): tăng +1 kg hoặc +2 rep cùng mức tạ
            if (w < 15) {
                const incrementKg = 1;
                return {
                    tier: 'light_isolation',
                    incrementKg,
                    nextWeight: +(w + incrementKg).toFixed(1),
                    repBonus: 2,
                    nextRepsAlt: r + 2,
                    preferRepsFirst: true,
                    isIsolation: true,
                    isDumbbell: isDumbbellByName
                };
            }

            // 2. Bài Compound / tạ đòn nặng (>= 40 kg và không phải tạ đơn / isolation nhẹ): tăng +2.5 kg hoặc +1 rep
            if (w >= 40 && isHeavyBarbellOrCompound) {
                const incrementKg = 2.5;
                return {
                    tier: 'heavy_compound',
                    incrementKg,
                    nextWeight: +(w + incrementKg).toFixed(1),
                    repBonus: 1,
                    nextRepsAlt: r + 1,
                    preferRepsFirst: false,
                    isIsolation: false,
                    isDumbbell: false
                };
            }

            // 3. Bài tạ đơn / Isolation mức trung bình (15 <= w < 40, hoặc bài tạ đơn / isolation >= 40):
            // tăng +2 kg (tạ đơn / isolation) hoặc +2.5 kg (barbell/compound nhẹ), ưu tiên tăng +1–2 rep trước khi lên tạ
            const incrementKg = (isDumbbellByName || isIsolation) ? 2 : 2.5;
            return {
                tier: 'medium_progression',
                incrementKg,
                nextWeight: +(w + incrementKg).toFixed(1),
                repBonus: 2,
                nextRepsAlt: r + 2,
                preferRepsFirst: true,
                isIsolation,
                isDumbbell: isDumbbellByName
            };
        }

        function getExerciseOverloadHint(ex) {
            const key = ex.id || ex.name;
            const rec = exercisePrRecords[key] || exercisePrRecords[ex.name];
            const activeWarns = (typeof getExerciseWarnings === 'function') ? getExerciseWarnings(key) : [];
            const hasInjuryWarning = Array.isArray(activeWarns) && activeWarns.length > 0;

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
                        incrementKg: 0,
                        repBonus: 0,
                        preferRepsFirst: false,
                        tier: 'deload',
                        badgeHtml: `<span class="inline-flex flex-wrap items-center gap-1.5 text-[10px] bg-zinc-50 text-black border border-zinc-300 px-2 py-0.5 rounded-md font-semibold">
                            <span class="bg-zinc-900 text-white px-1.5 py-0.2 rounded font-extrabold">🌿 Deload RPE 6</span>
                            <span>Giảm 15% tạ: <strong class="text-black ">${escapeHtml(deloadW)}kg × ${escapeHtml(rec.lastReps)}</strong> <span class="text-slate-500 ">(Chuẩn buổi trước: ${escapeHtml(rec.lastWeight)}kg)</span></span>
                        </span>`
                    };
                }

                if (hasInjuryWarning) {
                    const safeInjuryW = +(Math.round((rec.lastWeight * 0.85) * 2) / 2).toFixed(1);
                    return {
                        hasHistory: true,
                        lastWeight: rec.lastWeight,
                        lastReps: rec.lastReps,
                        bestWeight: rec.bestWeight || rec.lastWeight,
                        best1RM: rec.best1RM || Math.round(rec.lastWeight * (1 + (rec.lastReps || 8) / 30)),
                        nextWeight: safeInjuryW,
                        nextReps: rec.lastReps,
                        incrementKg: 0,
                        repBonus: 0,
                        preferRepsFirst: true,
                        injuryCapped: true,
                        tier: 'injury_safe',
                        badgeHtml: `<span class="inline-flex flex-wrap items-center gap-1.5 text-[10px] bg-amber-50 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-md font-semibold">
                            <span>⚠️ An toàn chấn thương (0.85×): giữ <strong>${escapeHtml(safeInjuryW)}kg × ${escapeHtml(rec.lastReps)}</strong></span>
                            <span class="text-amber-600">•</span>
                            <span class="text-amber-800">(Buổi trước: ${escapeHtml(rec.lastWeight)}kg — ưu tiên kỹ thuật &amp; RPE ≤ 7)</span>
                        </span>`
                    };
                }

                const prog = computeSmartOverloadProgression(ex, rec.lastWeight, rec.lastReps);
                const baseRepsNum = parseInt(rec.lastReps, 10) || 8;
                let suggestionHtml = '';
                if (prog.tier === 'light_isolation') {
                    suggestionHtml = `<span class="text-black font-bold">🎯 Ưu tiên tăng rep: <strong>${escapeHtml(rec.lastWeight)}kg × ${baseRepsNum + 2}</strong> (+2 rep) hoặc lên nhẹ <strong>${escapeHtml(prog.nextWeight)}kg × ${escapeHtml(rec.lastReps)}</strong> (+${prog.incrementKg}kg)</span>`;
                } else if (prog.tier === 'medium_progression') {
                    suggestionHtml = `<span class="text-black font-bold">🎯 Ưu tiên <strong>${escapeHtml(rec.lastWeight)}kg × ${baseRepsNum + 1}–${baseRepsNum + 2}</strong> (+1–2 rep) trước khi lên <strong>${escapeHtml(prog.nextWeight)}kg × ${escapeHtml(rec.lastReps)}</strong> (+${prog.incrementKg}kg)</span>`;
                } else {
                    suggestionHtml = `<span class="text-black font-bold">🎯 Gợi ý tăng tải: <strong>${escapeHtml(prog.nextWeight)}kg × ${escapeHtml(rec.lastReps)}</strong> (+${prog.incrementKg}kg) hoặc <strong>${escapeHtml(rec.lastWeight)}kg × ${baseRepsNum + 1}</strong></span>`;
                }

                return {
                    hasHistory: true,
                    lastWeight: rec.lastWeight,
                    lastReps: rec.lastReps,
                    bestWeight: rec.bestWeight || rec.lastWeight,
                    best1RM: rec.best1RM || Math.round(rec.lastWeight * (1 + (rec.lastReps || 8) / 30)),
                    nextWeight: prog.nextWeight,
                    nextReps: rec.lastReps,
                    incrementKg: prog.incrementKg,
                    repBonus: prog.repBonus,
                    preferRepsFirst: prog.preferRepsFirst,
                    tier: prog.tier,
                    badgeHtml: `<span class="inline-flex flex-wrap items-center gap-1.5 text-[10px] bg-zinc-50 text-black border border-zinc-200 px-2 py-0.5 rounded-md font-semibold">
                        <span>⏮️ Buổi trước: <strong class="text-black ">${escapeHtml(rec.lastWeight)}kg × ${escapeHtml(rec.lastReps)}</strong></span>
                        <span class="text-zinc-500">•</span>
                        ${suggestionHtml}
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
                        incrementKg: 0,
                        repBonus: 0,
                        preferRepsFirst: false,
                        tier: 'deload',
                        badgeHtml: `<span class="inline-flex flex-wrap items-center gap-1.5 text-[10px] bg-zinc-50 text-black border border-zinc-300 px-2 py-0.5 rounded-md font-semibold">
                            <span class="bg-zinc-900 text-white px-1.5 py-0.2 rounded font-extrabold">🌿 Deload RPE 6</span>
                            <span>Mức tạ gợi ý (-15%): <strong>~${escapeHtml(deloadEstW)}kg × ${escapeHtml(ex.reps)}</strong> <span class="text-slate-500">(Gốc: ~${escapeHtml(estW)}kg)</span></span>
                        </span>`
                    };
                }
                return {
                    hasHistory: false,
                    lastWeight: estW,
                    lastReps: baseR,
                    nextWeight: estW,
                    nextReps: baseR,
                    incrementKg: 0,
                    repBonus: 0,
                    preferRepsFirst: false,
                    tier: 'baseline',
                    badgeHtml: `<span class="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-md">
                        <span>🎯 Mức tạ khởi điểm gợi ý (theo 1RM): <strong>~${escapeHtml(estW)}kg × ${escapeHtml(ex.reps)}</strong></span>
                    </span>`
                };
            }
            return {
                hasHistory: false,
                lastWeight: 0,
                lastReps: baseR,
                nextWeight: '',
                nextReps: baseR,
                incrementKg: 0,
                repBonus: 0,
                preferRepsFirst: false,
                tier: 'none',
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
                const isSupersetA1 = !!(ex.linkedWithNext && exIdx < plan.items.length - 1);
                const rawRestVal = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
                const effRest = getEffectiveRestSeconds(rawRestVal, isSupersetA1);
                if (effRest > 0) {
                    startRestTimer(effRest, `${ex.name} (Hiệp ${setIdx + 1}/${logs.length})`);
                } else if (isSupersetA1 && typeof showToastNotification === 'function') {
                    const nextEx = plan.items[exIdx + 1];
                    showToastNotification(`🔗 Superset A1 xong ➔ Vào ngay A2: ${nextEx?.name?.split('(')[0].trim() || 'Bài kế tiếp'} (0s nghỉ)!`, '🔥');
                }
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
                const safeId = escapeJsAttrArg(cand.id);
                return `
                    <button type="button" onclick="applyBusyMachineSwap('${safeId}')" class="w-full text-left p-3 rounded-2xl border transition flex items-start justify-between gap-2.5 ${isSafe ? 'bg-slate-50 hover:bg-orange-50 border-slate-200 hover:border-orange-300' : 'bg-amber-50/60 hover:bg-amber-50 border-amber-200'}">
                        <div class="space-y-1 min-w-0">
                            <div class="flex flex-wrap items-center gap-1.5">
                                ${equipBadge}
                                ${isOtherMachine ? '<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold">✓ Khác máy đang bận</span>' : ''}
                                ${!isSafe ? '<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[9px] font-extrabold">⚠️ Lưu ý chấn thương</span>' : ''}
                            </div>
                            <div class="font-extrabold text-slate-900 text-xs leading-snug">${escapeHtml(cand.name)}</div>
                            <div class="text-[11px] text-slate-500">🎯 ${escapeHtml(cand.muscle)} • Gợi ý ${escapeHtml(cand.defaultSets)}×${escapeHtml(cand.defaultReps)}</div>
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
                    if (isWarmupSetLog(s)) return;
                    if (!s.done) return;
                    const w = parseFloat(s.weight) || 0;
                    const r = parseFloat(s.reps) || 0;
                    if (w > 0 && r > 0) {
                        totalVol += w * r;
                    }
                });
            });
            volBadge.innerText = `${Math.round(totalVol).toLocaleString('vi-VN')} kg`;
        }

        function completeAndSaveCurrentWorkoutSession(opts = {}) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) {
                showToastNotification('Ngày này là ngày nghỉ, không có bài tập để lưu!', '⚠️');
                return false;
            }

            let precheckDoneWorkingSets = 0;
            plan.items.forEach(ex => {
                const logs = ensureExerciseSetLogs(ex);
                logs.forEach(s => {
                    if (isWarmupSetLog(s)) return;
                    if (s && s.done) precheckDoneWorkingSets++;
                });
            });

            if (precheckDoneWorkingSets === 0 && !opts.allowEmptySession) {
                const confirmModalEl = document.getElementById('customConfirmModal');
                if (confirmModalEl && typeof openConfirmModal === 'function' && !opts.noConfirmModal) {
                    openConfirmModal('save_empty_workout_session', { fromFocusMode: !!opts.fromFocusMode });
                } else {
                    showToastNotification('⚠️ Bạn chưa tích hoàn thành hiệp chính nào! Hãy đánh dấu ít nhất 1 hiệp tập trước khi lưu để không làm sai lệch PR và Tonnage.', '⚠️');
                }
                return false;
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
                const effSets = (typeof getDeloadEffectiveSets === 'function') ? getDeloadEffectiveSets(ex.sets) : (parseInt(ex.sets) || 3);
                const logs = ensureExerciseSetLogs(ex).slice(0, effSets);
                let bestW = 0;
                let bestR = 0;
                let bestE1rm = 0;
                let exVol = 0;
                let exDoneSets = 0;

                logs.forEach(s => {
                    if (isWarmupSetLog(s)) return;
                    totalSetsCount++;
                    if (!s || !s.done) return;

                    completedSetsCount++;
                    exDoneSets++;
                    const hasExplicitWeight = s.weight !== '' && s.weight !== undefined && s.weight !== null;
                    const w = hasExplicitWeight ? (parseFloat(s.weight) || 0) : (extractSuggestedWeightFromNote(ex) || 0);
                    const r = parseInt(s.reps, 10) || parseInt(String(ex.reps || '10').split('-')[0], 10) || 10;
                    if (w > 0 && r > 0) {
                        exVol += w * r;
                        const setE1rm = (typeof calculateEpley1RM === 'function')
                            ? calculateEpley1RM(w, r)
                            : Math.round(w * (1 + r / 30));
                        if (setE1rm > bestE1rm) bestE1rm = setE1rm;
                        if (w > bestW || (w === bestW && r > bestR)) {
                            bestW = w;
                            bestR = r;
                        }
                    }
                });

                if (exDoneSets > 0 && bestW > 0) {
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
                        setsCount: exDoneSets
                    };
                    recordedExercises.push(`${ex.name.split('(')[0].trim()}: ${bestW}kg×${bestR}`);
                }
            });

            const elapsedMinutesReal = (typeof focusSessionStartTime !== 'undefined' && focusSessionStartTime)
                ? Math.max(1, Math.round((Date.now() - focusSessionStartTime) / 60000))
                : estimateWorkoutDurationMinutes(plan.items);

            const nowEpochMs = Date.now();
            const localDateIso = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date(nowEpochMs).toISOString().slice(0, 10);
            const sessionEntry = {
                id: 'sess_' + nowEpochMs,
                timestampMs: nowEpochMs,
                dateIso: localDateIso,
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
            return true;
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
                        const shortName = escapeHtml((r.name || k).split('(')[0].trim());
                        const safeKey = escapeJsAttrArg(k);
                        return `<span class="bg-white border border-zinc-300 text-slate-800 px-2.5 py-1 rounded-lg text-[11px] font-semibold shadow-sm inline-flex items-center gap-1.5">
                            <span><strong>${shortName}:</strong> Đỉnh <span class="text-zinc-900 font-extrabold">${escapeHtml(r.bestWeight)}kg</span> (Gần nhất: ${escapeHtml(r.lastWeight)}kg×${escapeHtml(r.lastReps)})</span>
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
                            const shortEx = escapeHtml((m.name || mk).split('(')[0].trim());
                            const safeMk = escapeJsAttrArg(mk);
                            return `<button type="button" onclick="openExerciseProgressionModal('${safeMk}')" class="px-2 py-0.5 bg-white hover:bg-zinc-50 text-black border border-zinc-200 rounded-md text-[10px] font-bold transition flex items-center gap-1" title="📈 Xem biểu đồ tiến bộ: ${shortEx}">📈 ${shortEx}</button>`;
                        }).join('') + `</div>`;
                    }
                }
                return `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="bg-zinc-900 text-white text-[10px] font-bold px-2 py-0.5 rounded">${escapeHtml(s.dayLabel)}</span>
                            <strong class="text-slate-800 text-xs">${escapeHtml(s.title)}</strong>
                            <span class="text-[11px] text-slate-400">🕒 ${escapeHtml(s.date)}</span>
                            ${s.durationMin > 0 ? `<span class="bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-extrabold px-2 py-0.5 rounded-full">⏱️ ${escapeHtml(s.durationMin)}p</span>` : ''}
                            ${s.newPrs > 0 ? `<span class="bg-zinc-100 text-black border border-zinc-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full">🏆 +${escapeHtml(s.newPrs)} PR mới</span>` : ''}
                        </div>
                        <div class="text-[11px] text-slate-600 mt-1">${escapeHtml(s.summary || 'Đã hoàn thành buổi tập')}</div>
                        ${exButtonsHtml}
                    </div>
                    <div class="flex items-center gap-2 self-end sm:self-center">
                        <button type="button" onclick="openExerciseProgressionModal()" class="px-2 py-1 bg-zinc-50 hover:bg-orange-600 text-black hover:text-white border border-zinc-200 rounded-lg text-[10px] font-extrabold transition whitespace-nowrap">📈 Xem biểu đồ tiến bộ</button>
                        <span class="text-[11px] bg-zinc-50 text-black border border-zinc-200 px-2.5 py-1 rounded-lg font-bold">✓ ${escapeHtml(s.setsDone)} hiệp</span>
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

                const titleSafe = escapeHtml(rec && rec.titles.length ? rec.titles.join(' + ') : '');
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

            if (points.length === 0) {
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
            if (typeof Chart === 'undefined') {
                if (typeof ensureChartJsLoaded === 'function') {
                    ensureChartJsLoaded().then((ok) => {
                        if (ok) renderStrengthProgressionChart();
                    });
                }
                return;
            }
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
                const workingLogs = logs.filter(s => !isWarmupSetLog(s));
                const doneLogs = workingLogs.filter(s => s && s.done);
                totalSets += workingLogs.length;
                doneSets += doneLogs.length;

                let bestW = 0, bestR = 0, bestE1RM = 0, exVol = 0;
                doneLogs.forEach(s => {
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
                const prevPr = (typeof exercisePrRecords !== 'undefined' && exercisePrRecords[exKey]) ? (parseFloat(exercisePrRecords[exKey].best1RM || exercisePrRecords[exKey].e1RM) || 0) : 0;
                if (bestE1RM > 0 && prevPr > 0 && bestE1RM > prevPr + 0.5) {
                    newPrCount += 1;
                    prList.push(`${ex.name.split('(')[0].trim()} (${bestW}kg×${bestR} • e1RM ${Math.round(bestE1RM)}kg)`);
                }

                exerciseLines.push({
                    name: ex.name.split('(')[0].trim(),
                    done: doneLogs.length,
                    total: workingLogs.length,
                    bestText: bestW > 0 ? `${bestW}kg × ${bestR}` : `${workingLogs.length}×${ex.reps}`,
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
                `💪 Gửi từ ${typeof getBrandCoachSignature === 'function' ? getBrandCoachSignature() : 'Macro & Workout Pro'}`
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
                const restDisp = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
                lines.push(`   • Nhóm cơ: ${ex.muscle} | ${ex.sets} hiệp × ${ex.reps} reps | Nghỉ: ${restDisp}s`);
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
                    const isSupersetA1Row = !!(origEx.linkedWithNext && idx < plan.items.length - 1);
                    const rawRestRow = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
                    const effRest = getEffectiveRestSeconds(rawRestRow, isSupersetA1Row);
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
                            ? `<div class="mt-1 text-[11px] font-semibold text-rose-800 bg-rose-50 border border-rose-300 px-2.5 py-1 rounded-lg">${escapeHtml(w.message)}</div>`
                            : `<div class="mt-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-300 px-2.5 py-1 rounded-lg">${escapeHtml(w.message)}</div>`
                        ).join('');
                    }

                    const setupNoteVal = getExerciseSetupNote(origEx);
                    const setupNoteHtml = setupNoteVal
                        ? `<div class="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-orange-50/70 border border-orange-200 px-2 py-0.5 rounded-md">📌 ${escapeHtml(setupNoteVal)}</div>`
                        : '';

                    const swapBtnHtml = (swapId && canEditWorkout)
                        ? `<button type="button" onclick="swapFlaggedExerciseInSchedule(${idx}, '${escapeJsAttrArg(swapId)}')" class="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold rounded-lg shadow-2xs no-print">🔄 Đổi bài êm khớp</button>`
                        : '';

                    const safeExKey = escapeJsAttrArg(ex.id || ex.name || '');
                    const safeExName = escapeJsAttrArg(ex.name || '');
                    const safeExNameHtml = escapeHtml(ex.name || '');
                    const safeExMuscleHtml = escapeHtml(ex.muscle || '');
                    const safeExRepsHtml = escapeHtml(ex.reps || '');
                    const safeExNoteHtml = escapeHtml(ex.note || '');
                    const safeExSetsHtml = escapeHtml(ex.sets ?? '');
                    const overloadHint = getExerciseOverloadHint(ex);
                    const techTag = ex.techniqueTag || '';
                    const deloadBadgeHtml = isDeloadWeek
                        ? `<span class="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-extrabold rounded-md">🌿 Deload RPE 6</span>`
                        : '';
                    const expressBadgeHtml = isExpressWorkoutMode
                        ? `<span class="px-2 py-0.5 bg-orange-600 text-white text-[10px] font-extrabold rounded-md">⚡ Express 30p</span>`
                        : '';
                    const techBadgeHtml = techTag
                        ? `<span class="px-2 py-0.5 bg-slate-800 text-white text-[10px] font-bold rounded-md">${escapeHtml(techTag)}</span>`
                        : '';
                    const tempoRirMeta = (ex.tempo || ex.rir)
                        ? `<span class="text-[10px] text-slate-400 font-semibold tabular-nums">${escapeHtml(ex.tempo || '3-0-1-0')} · ${escapeHtml(ex.rir || '1-2 RIR')}</span>`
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
                                    const safeDispW = escapeHtml(dispWeight);
                                    const safeAutoW = escapeHtml(autoProgW);
                                    const safeLogReps = escapeHtml(sLog.reps || '');
                                    const safeAutoReps = escapeHtml(autoProgReps);
                                    return `
                                    <div class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] transition ${sLog.done ? 'bg-zinc-100 border-zinc-300 text-black font-bold shadow-sm' : (isDeloadWeek ? 'bg-zinc-50 border-zinc-300 text-black' : 'bg-slate-50 border-slate-300 text-slate-700')}">
                                        <input type="checkbox" ${sLog.done ? 'checked' : ''} onchange="toggleWorkoutSetDone(${idx}, ${sIdx}, this.checked)" class="w-3.5 h-3.5 accent-zinc-900 cursor-pointer" title="Tích hoàn thành Hiệp ${sIdx + 1}">
                                        <span class="text-[10px] font-extrabold text-black">S${sIdx + 1}:</span>
                                        <input type="text" value="${safeDispW}" placeholder="${safeAutoW ? safeAutoW : 'kg'}" data-suggested-weight="${safeAutoW || ''}" title="${safeAutoW ? 'Gợi ý tăng tạ tự động tuần này: ' + safeAutoW + 'kg' : 'Nhập số kg'}" oninput="updateActualSetLogValue(${idx}, ${sIdx}, 'weight', this.value)" class="auto-prog-placeholder w-12 bg-white border border-slate-300 rounded px-1 py-0.5 text-center text-[10px] font-bold text-slate-800 outline-none">
                                        <span class="text-[9px] text-slate-400">×</span>
                                        <input type="text" value="${safeLogReps}" placeholder="${safeAutoReps}" oninput="updateActualSetLogValue(${idx}, ${sIdx}, 'reps', this.value)" class="auto-prog-placeholder w-10 bg-white border border-slate-300 rounded px-1 py-0.5 text-center text-[10px] font-semibold text-slate-700 outline-none">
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
                                <span>${safeExNameHtml}</span>
                                ${primaryActionButtonsHtml}
                            </div>
                            ${tempoRirMeta ? `<div class="mt-0.5">${tempoRirMeta}</div>` : ''}
                            ${setupNoteHtml}
                            ${warningHtml}
                            ${setChecklistHtml}
                        </td>
                        <td class="py-2.5 px-2 align-top text-slate-700 font-medium">${safeExMuscleHtml}</td>
                        <td class="py-2.5 px-2 align-top text-center">
                            ${isScaledSetsMode
                                ? `<div class="flex flex-col items-center">
                                    <span class="px-2.5 py-0.5 ${isExpressWorkoutMode ? 'bg-orange-50 text-orange-700 border-orange-300' : 'bg-zinc-100 text-black border-zinc-300'} border rounded font-extrabold text-xs">${numSets}</span>
                                    ${numSets !== rawSets ? `<span class="text-[10px] text-slate-400 line-through">Gốc: ${rawSets}</span>` : ''}
                                   </div>`
                                : `<input type="number" ${!canEditWorkout ? 'readonly' : ''} value="${safeExSetsHtml}" min="1" max="15" onchange="updateWorkoutItem(${idx}, 'sets', this.value); renderCurrentDayWorkout();" class="w-12 bg-white border border-slate-300 rounded p-1 text-center font-bold text-zinc-900">`
                            }
                        </td>
                        <td class="py-2.5 px-2 align-top text-center">
                            <input type="text" ${!canEditWorkout ? 'readonly' : ''} value="${safeExRepsHtml}" oninput="updateWorkoutItem(${idx}, 'reps', this.value)" class="w-16 bg-white border border-slate-300 rounded p-1 text-center font-semibold">
                        </td>
                        <td class="py-2.5 px-2 align-top text-center">
                            <input type="text" value="${safeExNoteHtml}" oninput="updateWorkoutItem(${idx}, 'note', this.value)" class="w-40 bg-white border ${isFlagged ? (hasContraindicated ? 'border-rose-400 text-rose-800 font-bold' : 'border-amber-400 text-amber-800 font-bold') : 'border-slate-300 text-slate-700'} rounded p-1 text-center">
                            ${isDeloadWeek ? `<div class="text-[10px] text-black font-extrabold mt-0.5">🌿 Deload RPE 6 (-15% tạ${overloadHint.nextWeight ? `: ~${escapeHtml(overloadHint.nextWeight)}kg` : ''})</div>` : ''}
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
                                    <span class="text-[11px] font-semibold text-slate-500">${safeExMuscleHtml}</span>
                                </div>
                                <h4 class="text-xs font-extrabold text-slate-900 mt-1 leading-snug">${safeExNameHtml}</h4>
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
                                <strong class="tabular-nums ${isExpressWorkoutMode ? 'text-orange-600' : 'text-zinc-900'}">${numSets} × ${safeExRepsHtml}</strong>
                                ${isScaledSetsMode && numSets !== rawSets ? `<span class="text-[9px] text-slate-400 block line-through">Gốc: ${rawSets}</span>` : ''}
                            </div>
                            <div>
                                <span class="text-[10px] text-slate-400 block">Mức tạ / Note</span>
                                <input type="text" value="${safeExNoteHtml}" oninput="updateWorkoutItem(${idx}, 'note', this.value)" class="w-full bg-white border border-slate-300 rounded px-1 py-0.5 text-center text-[11px] font-semibold text-slate-700 outline-none">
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
                            ? ex.setLogs.slice(0, effS).filter(log => isWarmupSetLog(log)).length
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

        let _html2canvasLoadPromise = null;
        function ensureHtml2CanvasLoaded() {
            if (typeof html2canvas !== 'undefined') return Promise.resolve(html2canvas);
            if (_html2canvasLoadPromise) return _html2canvasLoadPromise;
            _html2canvasLoadPromise = new Promise((resolve, reject) => {
                const existing = document.querySelector('script[data-vendor="html2canvas"]');
                if (existing) {
                    existing.addEventListener('load', () => resolve(window.html2canvas), { once: true });
                    existing.addEventListener('error', () => {
                        _html2canvasLoadPromise = null;
                        reject(new Error('Failed to load html2canvas'));
                    }, { once: true });
                    return;
                }
                const script = document.createElement('script');
                script.src = './assets/vendor/html2canvas.min.js';
                script.async = true;
                script.setAttribute('data-vendor', 'html2canvas');
                script.onload = () => {
                    if (typeof html2canvas !== 'undefined') resolve(html2canvas);
                    else {
                        _html2canvasLoadPromise = null;
                        reject(new Error('html2canvas unavailable after load'));
                    }
                };
                script.onerror = () => {
                    _html2canvasLoadPromise = null;
                    reject(new Error('Failed to load html2canvas'));
                };
                (document.head || document.body).appendChild(script);
            });
            return _html2canvasLoadPromise;
        }

        async function generateFitnessCardCanvas() {
            const cardEl = document.getElementById('fitnessGraphicCardCanvasArea');
            if (!cardEl) return null;
            if (typeof html2canvas === 'undefined') {
                try {
                    await ensureHtml2CanvasLoaded();
                } catch (_err) {
                    showToastNotification('Đang ngoại tuyến, công cụ xuất ảnh tạm chưa tải được nhưng dữ liệu vẫn được lưu an toàn', '📡');
                    return null;
                }
            }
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
                const dateStr = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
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
                    const restPrint = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
                    return `<div style="margin-bottom:2px; font-weight:600; color:#1e293b;">${esc(ex.sets)} hiệp × ${esc(ex.reps)} <span style="color:#64748b; font-weight:400;">(Nghỉ ${esc(restPrint)}s${ex.note ? ' • ' + esc(ex.note) : ''})</span></div>`;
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
                            <div style="font-size:10.5px; color:#475569; font-weight:600;">Hệ thống ${esc(typeof getBrandCoachSignature === 'function' ? getBrandCoachSignature() : 'Macro & Workout Pro')} • Thiết kế cá nhân hóa cho Học viên</div>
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

