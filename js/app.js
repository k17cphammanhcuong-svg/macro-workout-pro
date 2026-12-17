// =========================================================================
// MODULE: APP BOOTSTRAP (window.onload), MOBILE UX, BILINGUAL & BI EXTENSIONS
// Đã tái cấu trúc mô-đun hóa (v13.9.0) — Phần lõi gọn gàng & dễ bảo trì
// =========================================================================
        // =========================================================================
        // KHỞI CHẠY ỨNG DỤNG KHI TẢI TRANG
        // =========================================================================
        window.onload = async function() {
            if (typeof applyBrandConfigToDom === 'function') applyBrandConfigToDom();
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
            if (typeof initCustomMealPresetsUI === 'function') initCustomMealPresetsUI();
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
                    uniqueStudents.map(s => `<option value="${escapeHtml(s)}" ${s === curSelVal ? 'selected' : ''}>👤 ${escapeHtml(s)}</option>`).join('');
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
                        ${item.details.changes.map(c => `<div>• <strong>${escapeHtml(c)}</strong></div>`).join('')}
                       </div>`
                    : '';

                return `
                    <div class="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-zinc-300 transition space-y-1.5">
                        <div class="flex flex-wrap items-center justify-between gap-2">
                            <div class="flex items-center gap-2">
                                ${badge}
                                <span class="font-extrabold text-slate-800 text-xs">👤 ${escapeHtml(item.studentName)}</span>
                            </div>
                            <span class="text-[11px] text-slate-400 font-mono">🕒 ${escapeHtml(item.timeDisplay)}</span>
                        </div>
                        <div class="text-xs text-slate-700 font-medium leading-relaxed">
                            ${escapeHtml(item.summary)}
                        </div>
                        <div class="flex items-center gap-2 text-[11px] text-slate-500">
                            <span>Người thực hiện: <strong class="text-slate-700">${escapeHtml(item.actorName)}</strong> (${escapeHtml(item.actorRole)})</span>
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
        // v12.7.0+: Dịch thuật dùng Google Translate Online + thuộc tính notranslate (đã gỡ bỏ bộ dịch DOM thủ công)

        // `lastDetectedCloudData` is declared once in js/core/storage-sync.js
        const SUB_TAB_CONFIG = {
            nutrition: {
                items: [
                    { key: 'n4', num: '', icon: '', label: 'Thực đơn hôm nay', labelEn: 'Today Meal Plan', ids: ['cardMacroTargetSummary', 'cardMealByMealPlan'] },
                    { key: 'n_setup', num: '', icon: '', label: 'Thiết lập TDEE & Thực phẩm', labelEn: 'TDEE & Food Setup', ids: ['cardBodyMetrics', 'cardMacroSliders', 'cardMacroTargetSummary', 'cardFoodBuilder'] }
                ],
                grids: [['nutritionLeftTechCol', 'nutritionRightMainCol']]
            },
            injury: {
                items: [
                    { key: 'i1', num: '', icon: '', label: 'Sàng lọc & Phục hồi', labelEn: 'Screening & Prehab', ids: ['injuryCheckboxContainer', 'injuryNotesRpeBlock', 'injuryAffectedBlock', 'injuryPrehabProtocolBlock'] },
                    { key: 'i5', num: '', icon: '', label: 'Nhật ký đau', labelEn: 'Pain Trend Log', ids: ['painTrendLogBlock'] }
                ],
                grids: []
            },
            workout: {
                items: [
                    { key: 'w1', num: '', icon: '', label: 'Lịch tập', labelEn: 'Schedule', ids: ['activeInjuryBannerWorkout', 'cardWorkoutSchedule'] },
                    { key: 'w4', num: '', icon: '', label: 'Lịch sử & PR', labelEn: 'History & PR', ids: ['cardWorkoutSessionHistory'], autoOpen: ['cardWorkoutSessionHistory'] },
                    { key: 'w_tools', num: '', icon: '', label: () => `Thư viện & Công cụ (${(typeof EXERCISE_LIBRARY !== 'undefined' && EXERCISE_LIBRARY.length) || 90})`, labelEn: () => `Library & Tools (${(typeof EXERCISE_LIBRARY !== 'undefined' && EXERCISE_LIBRARY.length) || 90})`, ids: ['card1RMCalculator', 'weeklyVolumeMiniDashboard', 'cardExerciseLibrary'], autoOpen: ['cardExerciseLibrary'] }
                ],
                grids: []
            },
            cost: {
                items: [
                    { key: 'c2', num: '', icon: '', label: 'Cân nặng & Sức mạnh', labelEn: 'Weight & Strength', ids: ['cardWeightTracker', 'cardWorkoutHeatmap12W', 'cardStrengthProgressChart'] },
                    { key: 'c1', num: '', icon: '', label: 'Ảnh & Số đo', labelEn: 'Photos & Measurements', ids: ['cardCheckinBeforeAfter', 'cardBodyMeasurements'] },
                    { key: 'c4', num: '', icon: '', label: 'Đi chợ & Chi phí', labelEn: 'Shopping & Cost', ids: ['cardShoppingCost', 'cardPriceEditor'], autoOpen: ['cardShoppingCost'] }
                ],
                grids: [['costLeftCol', 'costRightCol']]
            },
            settings: {
                items: [
                    { key: 's3', num: '', icon: '', label: 'Tài khoản & Quyền', labelEn: 'Accounts & RBAC', ids: ['cardAccountsManager', 'cardPermissionsMatrix'] },
                    { key: 's1', num: '', icon: '', label: 'Thương hiệu & Cloud', labelEn: 'Brand & Cloud', ids: ['cardBrandWhiteLabel', 'cardCloudSync', 'cardAdminEmergencyBackup'] },
                    { key: 's4', num: '', icon: '', label: 'Nhật ký', labelEn: 'Audit Logs', ids: ['cardAuditLogs'] }
                ],
                grids: [['cardPermissionsMatrix', 'cardAccountsManager']]
            },
            analytics: {
                items: [
                    { key: 'a1', num: '', icon: '', label: 'Điều hành & Hoạt động', labelEn: 'Command & Live Feed', ids: ['cardPtCommandCenter', 'biPanel6RealtimeFeed'] },
                    { key: 'a4', num: '', icon: '', label: 'Kỷ luật & Sức khỏe', labelEn: 'Adherence & Health', ids: ['biPanel3AdherenceMatrix', 'biPanel5HealthWatch', 'biPanel4PrLeaderboard'] },
                    { key: 'a2', num: '', icon: '', label: 'Gói tập & Doanh thu', labelEn: 'Packages & Revenue', ids: ['biPanel1PackageLifecycle', 'biPanel2RevenueBurnRate'] }
                ],
                grids: []
            }
        };

        const SUB_TAB_LEGACY_ALIASES = {
            nutrition: { n1: 'n_setup', n2: 'n_setup', n3: 'n_setup', n4: 'n4' },
            injury: { i1: 'i1', i3: 'i1', i4: 'i1', i5: 'i5' },
            workout: { w1: 'w1', w2: 'w_tools', w3: 'w_tools', w4: 'w4', w5: 'w_tools' },
            cost: { c1: 'c1', c2: 'c2', c3: 'c1', c4: 'c4', c5: 'c4' },
            settings: { s1: 's1', s2: 's3', s3: 's3', s4: 's4' },
            analytics: { a1: 'a1', a2: 'a2', a3: 'a2', a4: 'a4', a5: 'a4', a6: 'a4', a7: 'a1' }
        };

        function resolveSubTabKey(tab, rawKey) {
            const aliases = SUB_TAB_LEGACY_ALIASES[tab];
            if (aliases && rawKey && aliases[rawKey]) return aliases[rawKey];
            return rawKey;
        }

        let activeSubTabs = (() => {
            const defaults = { nutrition: 'n4', injury: 'i1', workout: 'w1', cost: 'c2', settings: 's3', analytics: 'a1' };
            try {
                const saved = JSON.parse(localStorage.getItem('macro_subtabs_v125') || '{}');
                const merged = { ...defaults };
                Object.keys(defaults).forEach(t => {
                    if (saved && saved[t]) merged[t] = resolveSubTabKey(t, saved[t]);
                });
                return merged;
            } catch (e) {
                return defaults;
            }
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
            let activeKey = resolveSubTabKey(tab, activeSubTabs[tab]);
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

            const barEl = document.getElementById('subTabBar_' + tab);
            if (barEl) {
                barEl.classList.toggle('hidden', available.length <= 1);
            }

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
            const resolvedKey = resolveSubTabKey(tab, key);
            activeSubTabs[tab] = resolvedKey;
            try { localStorage.setItem('macro_subtabs_v125', JSON.stringify(activeSubTabs)); } catch (e) {}
            applySubTab(tab);

            // Biểu đồ Chart.js vẽ khi đang bị ẩn sẽ có kích thước 0 → vẽ lại khi mở tab con tương ứng
            if (tab === 'analytics') {
                if (typeof renderPtCommandCenterUI === 'function' && typeof renderPtAnalyticsBiDashboard === 'function') {
                    if (resolvedKey === 'a1') renderPtCommandCenterUI();
                    renderPtAnalyticsBiDashboard();
                } else if (typeof ensurePtAdminBundleLoaded === 'function') {
                    ensurePtAdminBundleLoaded().then((ok) => {
                        if (!ok) return;
                        if (resolvedKey === 'a1' && typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
                        if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();
                    });
                }
            }
            if (resolvedKey === 'c2') {
                if (typeof renderWorkoutHeatmap12W === 'function') renderWorkoutHeatmap12W();
                setTimeout(() => {
                    try { if (typeof renderWeightChart === 'function') renderWeightChart(); } catch (e) {}
                    try { if (typeof renderStrengthProgressionChart === 'function') renderStrengthProgressionChart(); } catch (e) {}
                    window.dispatchEvent(new Event('resize'));
                }, 30);
            }
            if (resolvedKey === 'c1') {
                setTimeout(() => {
                    try { if (typeof renderBodyMeasurementsTrendChart === 'function') renderBodyMeasurementsTrendChart(); } catch (e) {}
                    window.dispatchEvent(new Event('resize'));
                }, 30);
            }
            if (resolvedKey === 's1' && typeof renderBrandWhiteLabelSettingsUI === 'function') {
                renderBrandWhiteLabelSettingsUI();
            }
            if (resolvedKey === 's4' && typeof renderAuditLogsUI === 'function') {
                renderAuditLogsUI();
            }
            if (resolvedKey === 'w_tools' && typeof renderWeeklyVolumeDashboard === 'function') {
                try { renderWeeklyVolumeDashboard(); } catch (e) {}
            }
            if (resolvedKey === 'w1' && typeof renderDaySelector === 'function') {
                try { renderDaySelector(); } catch (e) {}
            }

            if (!opts.silentScroll) {
                const bar = document.getElementById('subTabBar_' + tab);
                const btn = document.getElementById('subTabBtn_' + resolvedKey);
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

        // Tự động mở đúng tab con rồi cuộn tới phần tử đích (thay thế hoàn toàn monkey-patch trên HTMLElement.prototype)
        function scrollToElementRevealingSubTab(elOrId, scrollOpts = { behavior: 'smooth' }) {
            const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
            if (!el) return;
            try { revealSubTabForElement(el); } catch (e) {}
            try {
                if (typeof el.scrollIntoView === 'function') {
                    el.scrollIntoView(scrollOpts);
                }
            } catch (e) {}
        }

        document.addEventListener('focusin', (e) => {
            if (e && e.target) {
                try { revealSubTabForElement(e.target); } catch (_err) {}
            }
        });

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
        const name = (document.getElementById('clientName')?.value || (typeof currentActiveProfileName === 'string' ? currentActiveProfileName : '') || '').trim() || 'default';
        const today = typeof getTodayLocalISODate === 'function' ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
        return `macro_checked_meals_${today}_${name}`;
    }

    function getTodayCheckedMeals() {
        try {
            const parsed = JSON.parse(localStorage.getItem(getTodayMealStorageKey()) || '[]');
            if (typeof normalizeCheckedMealsList === 'function') {
                return normalizeCheckedMealsList(parsed);
            }
            return Array.isArray(parsed) ? parsed.map(Number).filter(n => Number.isInteger(n) && n >= 0) : [];
        } catch (e) {
            return [];
        }
    }

    function setTodayCheckedMeals(arr) {
        try {
            const clean = typeof normalizeCheckedMealsList === 'function'
                ? normalizeCheckedMealsList(arr)
                : (Array.isArray(arr) ? arr.map(Number).filter(n => Number.isInteger(n) && n >= 0) : []);
            localStorage.setItem(getTodayMealStorageKey(), JSON.stringify(clean));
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
        const todayDate = typeof getTodayLocalISODate === 'function' ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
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
                todayCheckedMealsDate: todayDate,
                waterCupsConsumed: waterCupsNow,
                disciplineStreakLog: typeof getStudentStreakLog === 'function' ? getStudentStreakLog() : (prevProf.disciplineStreakLog || []),
                weeklyAdherenceFlags: nextFlags
            }, ['nutrition', 'workout'])
            : { ...prevProf, todayCheckedMeals: checked, todayCheckedMealsDate: todayDate, waterCupsConsumed: waterCupsNow, weeklyAdherenceFlags: nextFlags, updatedAt: new Date().toISOString() };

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
        const idx = Number(mealIdx);
        if (!Number.isInteger(idx) || idx < 0) return;
        window._mealCheckRevision = (Number(window._mealCheckRevision) || 0) + 1;
        let checked = getTodayCheckedMeals();
        if (checked.includes(idx)) {
            checked = checked.filter(i => i !== idx);
        } else {
            checked.push(idx);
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
            return { count: 0, title: 'Chưa có chuỗi ngày tập', tier: 'none' };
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
        const isVoiceSupersetA1 = !!(ex.linkedWithNext && currentFocusExIndex < plan.items.length - 1);
        const rawVoiceRest = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
        const effVoiceRest = (typeof getEffectiveRestSeconds === 'function') ? getEffectiveRestSeconds(rawVoiceRest, isVoiceSupersetA1) : (isVoiceSupersetA1 ? 0 : rawVoiceRest);
        if (effVoiceRest > 0) {
            startRestTimer(effVoiceRest, `${ex.name} (Hiệp ${sIdx + 1}/${logs.length})`);
        }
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

    function persistAccountLockSettingsLocal() {
        try {
            localStorage.setItem('macro_locked_clients_v12', JSON.stringify(lockedClientProfilesMap || {}));
            localStorage.setItem('macro_auto_lock_expired_v12', globalAutoLockExpiredPackages ? 'true' : 'false');
        } catch (_e) {}
    }

    function isProfileLockedForMember(profileObj, profileName = '') {
        if (!profileObj || typeof profileObj !== 'object') return false;
        const pkg = (typeof normalizePtPackage === 'function') ? normalizePtPackage(profileObj.ptPackage) : (profileObj.ptPackage || {});
        const totalSess = Math.max(1, parseInt(pkg.totalSessions ?? profileObj.ptTotalSessions) || 24);
        const usedSess = Math.max(0, parseInt(pkg.usedSessions ?? profileObj.ptUsedSessions) || 0);
        const remSess = Math.max(0, totalSess - usedSess);
        const autoLockEnabled = (typeof memberPermissions === 'object' && memberPermissions.autoLockExpiredPackages !== undefined)
            ? !!memberPermissions.autoLockExpiredPackages
            : !!globalAutoLockExpiredPackages;
        return !!(profileObj.isAccountLocked || (profileName && lockedClientProfilesMap[profileName])) || (autoLockEnabled && remSess === 0);
    }

    function enforceMemberAccountLockOverlay() {
        const overlay = document.getElementById('expiredPackageLockOverlay');
        const closeBtn = document.getElementById('btnCloseExpiredLockPreview');
        const logoutBtn = document.getElementById('btnLogoutFromExpiredLock');
        if (!overlay) return false;

        const isRealMember = !!(typeof currentUser !== 'undefined' && currentUser && currentUser.actualRole === 'member');
        if (!isRealMember) {
            if (closeBtn) closeBtn.classList.remove('hidden');
            if (logoutBtn) logoutBtn.classList.add('hidden');
            return false;
        }

        const profiles = typeof getProfiles === 'function' ? getProfiles() : {};
        const targetName = String(currentUser.assignedProfile || document.getElementById('clientName')?.value || '').trim();
        const prof = targetName ? profiles[targetName] : null;
        if (prof && isProfileLockedForMember(prof, targetName)) {
            const titleEl = document.getElementById('expiredLockStudentTitle');
            if (titleEl) titleEl.innerText = `Tài khoản tạm dừng — liên hệ Huấn luyện viên để kích hoạt (${targetName})`;
            if (closeBtn) closeBtn.classList.add('hidden');
            if (logoutBtn) logoutBtn.classList.remove('hidden');
            overlay.classList.remove('hidden');
            return true;
        }

        overlay.classList.add('hidden');
        return false;
    }

    function closeExpiredPackageLockOverlay() {
        const isRealMember = !!(typeof currentUser !== 'undefined' && currentUser && currentUser.actualRole === 'member');
        if (isRealMember) {
            const profiles = typeof getProfiles === 'function' ? getProfiles() : {};
            const targetName = String(currentUser.assignedProfile || document.getElementById('clientName')?.value || '').trim();
            if (targetName && profiles[targetName] && isProfileLockedForMember(profiles[targetName], targetName)) {
                showToastNotification('🔒 Tài khoản đang tạm dừng — vui lòng liên hệ Huấn luyện viên để kích hoạt!', '🔒');
                return;
            }
        }
        document.getElementById('expiredPackageLockOverlay')?.classList.add('hidden');
    }

    function copyRenewalRequestFromLockScreen() {
        copyTextSafe('Chào Huấn luyện viên, tài khoản của mình đang ở trạng thái tạm dừng. Nhờ Huấn luyện viên hỗ trợ kích hoạt lại lộ trình giúp mình nhé!', '💬 Đã copy tin nhắn liên hệ Huấn luyện viên kích hoạt tài khoản!');
    }

    function pushRealtimeActivityFeedEvent(category, icon, actionDesc) {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const sName = document.getElementById('clientName')?.value?.trim() || 'Học viên';
        realtimeActivityFeedEvents.unshift({
            time: timeStr,
            student: `HV ${sName}`,
            category: category || 'workout',
            icon: icon || '⚡',
            text: `${timeStr} - HV ${sName}: ${actionDesc}`
        });
        if (typeof renderBiRealtimeActivityFeed === 'function') {
            renderBiRealtimeActivityFeed();
        }
    }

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

        // Nếu ô weight đang trống thì dùng mức gợi ý thật (hoặc 0 nếu chưa có lịch sử, tuyệt đối không bịa 50kg)
        if (!logs[setIdx].weight || logs[setIdx].weight === '') {
            const hint = getExerciseOverloadHint(ex);
            const suggested = getAutoProgressionPlaceholderWeight(ex, hint);
            logs[setIdx].weight = suggested !== '' ? String(suggested) : '0';
        }
        if (!logs[setIdx].reps || logs[setIdx].reps === '') {
            logs[setIdx].reps = String((ex.reps || '10').split('-')[0].replace(/[^0-9]/g, '') || 10);
        }
        logs[setIdx].done = true;

        const isSupersetA1 = !!(ex.linkedWithNext && currentFocusExIndex < plan.items.length - 1);
        triggerHapticFeedback('light');
        if (isSupersetA1) {
            const nextEx = plan.items[currentFocusExIndex + 1];
            currentFocusExIndex = currentFocusExIndex + 1;
            renderGymFocusModeUI();
            updateDayTotalVolumeBadgeOnly();
            saveWorkingDraftToLocal();
            if (typeof checkAndCelebrateLastWorkoutSet === 'function') checkAndCelebrateLastWorkoutSet();
            showToastNotification(`🔗 Superset A1 xong ➔ Vào ngay A2: ${nextEx?.name?.split('(')[0].trim() || 'Bài kế tiếp'} (0s nghỉ)!`, '🔥');
            return true;
        }
        renderGymFocusModeUI();
        updateDayTotalVolumeBadgeOnly();
        saveWorkingDraftToLocal();
        const rawSwipeRest = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
        const effSwipeRest = (typeof getEffectiveRestSeconds === 'function') ? getEffectiveRestSeconds(rawSwipeRest, false) : rawSwipeRest;
        if (effSwipeRest > 0) {
            startRestTimer(effSwipeRest, `${ex.name} (Hiệp ${setIdx + 1}/${logs.length})`);
        }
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
            if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();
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
                        <button type="button" onclick="applyCustomFoodToBuilder('${escapeJsAttrArg(k)}')" class="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-extrabold transition">Chọn ngay</button>
                        <button type="button" onclick="deleteCustomFoodItem('${escapeJsAttrArg(k)}')" class="px-2 py-1 rounded-lg bg-zinc-100 hover:bg-orange-700 hover:text-white text-black text-[10px] font-extrabold transition" title="Xóa món">🗑️</button>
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
                selectEl.innerHTML = keys.map(k => `<option value="${escapeHtml(k)}">${escapeHtml(exMap[k])}</option>`).join('');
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
            if (typeof ensureChartJsLoaded === 'function') {
                ensureChartJsLoaded().then((ok) => {
                    if (ok) {
                        openExerciseProgressionModal(exKey);
                    } else if (typeof showToastNotification === 'function') {
                        showToastNotification('Đang ngoại tuyến, biểu đồ tạm ẩn nhưng dữ liệu vẫn được lưu an toàn', '📡');
                    }
                });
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

    // =========================================================================
    // v13.13.0: ĐỒNG BỘ customMealPresets VỚI HỒ SƠ HIỆN TẠI (READ / WRITE)
    // =========================================================================
    (function wireCustomMealPresetsProfileHooks() {
        if (typeof collectCurrentScreenState === 'function' && !collectCurrentScreenState._withMealPresets) {
            const _origCollectCurrentScreenState = collectCurrentScreenState;
            const wrappedCollectCurrentScreenState = function () {
                const stateObj = _origCollectCurrentScreenState.apply(this, arguments);
                if (stateObj && typeof stateObj === 'object' && typeof getCurrentCustomMealPresets === 'function') {
                    const presets = getCurrentCustomMealPresets();
                    const prevProfs = (typeof _inMemoryProfilesCache === 'object' && _inMemoryProfilesCache) ? _inMemoryProfilesCache : {};
                    const cName = stateObj.clientName || document.getElementById('profileList')?.value || '';
                    const prevProf = (cName && prevProfs[cName]) ? prevProfs[cName] : null;
                    const enriched = { ...stateObj, customMealPresets: presets };
                    if (typeof stampChangedProfileSections === 'function') {
                        return stampChangedProfileSections(prevProf, enriched);
                    }
                    return enriched;
                }
                return stateObj;
            };
            wrappedCollectCurrentScreenState._withMealPresets = true;
            collectCurrentScreenState = wrappedCollectCurrentScreenState;
            if (typeof window !== 'undefined') window.collectCurrentScreenState = wrappedCollectCurrentScreenState;
        }

        if (typeof applyStateToScreen === 'function' && !applyStateToScreen._withMealPresets) {
            const _origApplyStateToScreen = applyStateToScreen;
            const wrappedApplyStateToScreen = function (p) {
                const res = _origApplyStateToScreen.apply(this, arguments);
                if (typeof setCurrentCustomMealPresets === 'function') {
                    setCurrentCustomMealPresets(p && p.customMealPresets ? p.customMealPresets : []);
                }
                return res;
            };
            wrappedApplyStateToScreen._withMealPresets = true;
            applyStateToScreen = wrappedApplyStateToScreen;
            if (typeof window !== 'undefined') window.applyStateToScreen = wrappedApplyStateToScreen;
        }

        if (typeof clearActiveProfileSelection === 'function' && !clearActiveProfileSelection._withMealPresets) {
            const _origClearActiveProfile = clearActiveProfileSelection;
            const wrappedClearActiveProfile = function () {
                const res = _origClearActiveProfile.apply(this, arguments);
                if (typeof setCurrentCustomMealPresets === 'function' && typeof loadDraftCustomMealPresets === 'function') {
                    setCurrentCustomMealPresets(loadDraftCustomMealPresets());
                }
                return res;
            };
            wrappedClearActiveProfile._withMealPresets = true;
            clearActiveProfileSelection = wrappedClearActiveProfile;
            if (typeof window !== 'undefined') window.clearActiveProfileSelection = wrappedClearActiveProfile;
        }
    })();


