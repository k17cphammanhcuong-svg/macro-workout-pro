// =========================================================================
// MODULE: WORKOUT SCHEDULE ENGINE, 1RM MAPPING, ANATOMY SVG & MESOCYCLE
// Tách từ js/app.js (v13.9.0) — Chia sẻ global scope với các module cốt lõi
// =========================================================================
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

        function switchMainTab(activeTab, subKey) {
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
            window.currentActiveMainTab = activeTab;
            if (subKey && typeof SUB_TAB_CONFIG !== 'undefined' && SUB_TAB_CONFIG[activeTab] && typeof switchSubTab === 'function') {
                switchSubTab(activeTab, subKey, { silentScroll: true });
            } else if (typeof applySubTab === 'function') {
                applySubTab(activeTab);
                if (typeof requestAnimationFrame === 'function') {
                    requestAnimationFrame(() => {
                        try { applySubTab(activeTab); } catch (e) {}
                    });
                }
            }
            if (typeof applyMemberLeanUI === 'function') {
                applyMemberLeanUI(!!(currentUser && currentUser.role === 'member'));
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
                if (String(s.type || '').toLowerCase() === 'warmup') {
                    s.setType = 'W';
                } else if (!['S', 'W', 'D', 'F'].includes(s.setType)) {
                    s.setType = 'S';
                }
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
            const brandAppName = (typeof getBrandAppName === 'function') ? getBrandAppName() : 'Macro & Workout Pro';
            document.title = `${brandAppName} ${display} - Offline-First PWA`;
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
                dateInput.value = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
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
                            <span class="font-mono text-[11px] font-bold text-slate-500">${escapeHtml(item.date || '')}</span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${vasVal >= 7 ? 'bg-zinc-900 text-white' : (vasVal >= 4 ? 'bg-orange-600 text-white' : 'bg-zinc-100 text-zinc-900')}">VAS ${vasVal}/10</span>
                            <span class="font-bold text-slate-800">${escapeHtml(item.area || 'Tổng quát')}</span>
                            ${item.note ? `<span class="text-slate-500">— ${escapeHtml(item.note)}</span>` : ''}
                        </div>
                        <button type="button" onclick="deletePainHistoryEntry(${origIdx})" class="text-[11px] text-slate-400 hover:text-zinc-900 font-bold no-print">✕</button>
                    </div>
                `;
            }).join('');
        }

        function addPainHistoryEntry() {
            const dateVal = document.getElementById('painLogDate')?.value || ((typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10));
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
            const isCoreQuickTpl = !tplKey || tplKey === 'ppl' || tplKey === 'ul' || tplKey === 'fullbody' || tplKey.startsWith('custom_');
            if (!builtInProg && !customProg && !isCoreQuickTpl && typeof ensureWorkoutProgramsLoaded === 'function') {
                ensureWorkoutProgramsLoaded().then((ok) => {
                    if (ok && typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined' && EXCEL_WORKOUT_PROGRAMS[tplKey]) {
                        renderWorkoutProgramBanner(tplKey);
                    }
                });
            }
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
            } else if (tpl && tpl !== 'ppl' && tpl !== 'ul' && tpl !== 'fullbody' && !tpl.startsWith('custom_') && typeof ensureWorkoutProgramsLoaded === 'function') {
                showToastNotification('⏳ Đang nạp gói 20 giáo án chuẩn...', '📂');
                ensureWorkoutProgramsLoaded().then((ok) => {
                    if (ok && typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined' && EXCEL_WORKOUT_PROGRAMS[tpl]) {
                        applyWorkoutTemplate(tpl);
                    } else {
                        showToastNotification('⚠️ Không tải được gói giáo án mẫu (kiểm tra kết nối mạng).', '⚠️');
                    }
                });
                return;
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
            const skipAutoFill1RM = Boolean(tpl && typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined' && EXCEL_WORKOUT_PROGRAMS[tpl]?.skipAuto1RM);
            if (!skipAutoFill1RM) {
                // Tự động liên kết mức tạ 1RM của tài khoản vào toàn bộ bài tập trong giáo án vừa chọn
                autoFillWeightsFrom1RM({ silent: true, overwriteSets: true });
            } else {
                // Giữ trống mức tạ khởi điểm để người dùng/học viên tự nhập thực tế (không điền mức tạ giả định)
                Object.keys(weeklyWorkoutPlan || {}).forEach(dayKey => {
                    const dayObj = weeklyWorkoutPlan[dayKey];
                    if (!dayObj || !Array.isArray(dayObj.items)) return;
                    dayObj.items.forEach(item => {
                        const numSets = Math.max(1, parseInt(item.sets, 10) || 3);
                        const defaultReps = String(item.reps || '10').split('-')[0].replace(/[^0-9]/g, '') || '10';
                        item.setLogs = Array.from({ length: numSets }, () => ({
                            done: false,
                            weight: '',
                            reps: defaultReps,
                            setType: 'S'
                        }));
                    });
                });
            }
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
        // XUẤT LỊCH TẬP TUẦN SANG LỊCH ĐIỆN THOẠI (.ICS — GOOGLE / APPLE CALENDAR)
        // =========================================================================
        const ICS_WEEKDAY_META = {
            mon: { jsDay: 1, byDay: 'MO', label: 'Thứ 2', aliases: ['thu 2', 'thứ 2', 't2', 'mon', 'monday'] },
            tue: { jsDay: 2, byDay: 'TU', label: 'Thứ 3', aliases: ['thu 3', 'thứ 3', 't3', 'tue', 'tuesday'] },
            wed: { jsDay: 3, byDay: 'WE', label: 'Thứ 4', aliases: ['thu 4', 'thứ 4', 't4', 'wed', 'wednesday'] },
            thu: { jsDay: 4, byDay: 'TH', label: 'Thứ 5', aliases: ['thu 5', 'thứ 5', 't5', 'thu', 'thursday'] },
            fri: { jsDay: 5, byDay: 'FR', label: 'Thứ 6', aliases: ['thu 6', 'thứ 6', 't6', 'fri', 'friday'] },
            sat: { jsDay: 6, byDay: 'SA', label: 'Thứ 7', aliases: ['thu 7', 'thứ 7', 't7', 'sat', 'saturday'] },
            sun: { jsDay: 0, byDay: 'SU', label: 'Chủ Nhật', aliases: ['chu nhat', 'chủ nhật', 'cn', 'sun', 'sunday'] }
        };

        function parsePtAgendaTimeSlot(timeStr) {
            const raw = String(timeStr || '').trim();
            if (!raw) return null;
            const normalized = raw.replace(/[hH]/g, ':');
            const matches = normalized.match(/(\d{1,2})\s*:\s*(\d{2})/g);
            if (!matches || matches.length === 0) {
                const hourOnly = raw.match(/^(\d{1,2})\s*[hH]$/);
                if (!hourOnly) return null;
                const sh = parseInt(hourOnly[1], 10);
                if (sh < 0 || sh > 23) return null;
                return { startHour: sh, startMinute: 0, durationMinutes: 60 };
            }
            const [shStr, smStr] = matches[0].split(':').map(s => s.trim());
            const startHour = parseInt(shStr, 10);
            const startMinute = parseInt(smStr, 10);
            if (!Number.isFinite(startHour) || !Number.isFinite(startMinute) || startHour < 0 || startHour > 23 || startMinute < 0 || startMinute > 59) {
                return null;
            }
            let durationMinutes = 60;
            if (matches.length >= 2) {
                const [ehStr, emStr] = matches[1].split(':').map(s => s.trim());
                const endHour = parseInt(ehStr, 10);
                const endMinute = parseInt(emStr, 10);
                if (Number.isFinite(endHour) && Number.isFinite(endMinute) && endHour >= 0 && endHour <= 23 && endMinute >= 0 && endMinute <= 59) {
                    const diff = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
                    if (diff >= 20 && diff <= 240) {
                        durationMinutes = diff;
                    }
                }
            }
            return { startHour, startMinute, durationMinutes };
        }

        function resolveWorkoutDayAgendaTime(clientName, dayKey, dayTitle = '', agendaSlots = null) {
            const slots = Array.isArray(agendaSlots)
                ? agendaSlots
                : (typeof getPtAgendaSlotsSafe === 'function' ? getPtAgendaSlotsSafe() : []);
            const targetClient = String(clientName || '').trim().toLowerCase();
            if (targetClient && slots.length > 0) {
                const clientSlots = slots.filter(s => s && String(s.clientName || '').trim().toLowerCase() === targetClient);
                if (clientSlots.length > 0) {
                    const dayMeta = ICS_WEEKDAY_META[dayKey];
                    const titleLower = String(dayTitle || '').trim().toLowerCase();
                    let bestSlot = null;

                    if (dayMeta) {
                        bestSlot = clientSlots.find(s => {
                            if (s.dayKey && String(s.dayKey).trim().toLowerCase() === dayKey) return true;
                            const hay = `${s.focusTopic || ''} ${s.note || ''}`.toLowerCase();
                            return dayMeta.aliases.some(alias => hay.includes(alias));
                        });
                    }
                    if (!bestSlot && titleLower) {
                        bestSlot = clientSlots.find(s => {
                            const hay = `${s.focusTopic || ''} ${s.note || ''}`.toLowerCase();
                            return hay && (hay.includes(titleLower) || titleLower.includes(hay.trim()));
                        });
                    }
                    if (!bestSlot) {
                        bestSlot = clientSlots[0];
                    }

                    const parsed = parsePtAgendaTimeSlot(bestSlot?.time);
                    if (parsed) {
                        const hh = String(parsed.startHour).padStart(2, '0');
                        const mm = String(parsed.startMinute).padStart(2, '0');
                        return {
                            ...parsed,
                            source: 'pt_agenda',
                            label: `${hh}:${mm}`,
                            note: String(bestSlot.note || '').trim(),
                            focusTopic: String(bestSlot.focusTopic || '').trim()
                        };
                    }
                }
            }
            return {
                startHour: 18,
                startMinute: 0,
                durationMinutes: 60,
                source: 'default',
                label: '18:00',
                note: '',
                focusTopic: ''
            };
        }

        function escapeIcsText(str) {
            return String(str || '')
                .replace(/\\/g, '\\\\')
                .replace(/\r\n/g, '\n')
                .replace(/\r/g, '\n')
                .replace(/\n/g, '\\n')
                .replace(/;/g, '\\;')
                .replace(/,/g, '\\,');
        }

        function foldIcsLine(line) {
            const str = String(line || '');
            if (str.length <= 70) return str;
            const out = [];
            let current = '';
            let currentBytes = 0;
            for (const ch of str) {
                const chBytes = ch.charCodeAt(0) > 0x7ff ? 3 : (ch.charCodeAt(0) > 0x7f ? 2 : 1);
                if (currentBytes + chBytes > 72 && current.length > 0) {
                    out.push(current);
                    current = ' ' + ch;
                    currentBytes = 1 + chBytes;
                } else {
                    current += ch;
                    currentBytes += chBytes;
                }
            }
            if (current) out.push(current);
            return out.join('\r\n');
        }

        function formatIcsLocalDateTime(dateObj) {
            const y = dateObj.getFullYear();
            const m = String(dateObj.getMonth() + 1).padStart(2, '0');
            const d = String(dateObj.getDate()).padStart(2, '0');
            const hh = String(dateObj.getHours()).padStart(2, '0');
            const mm = String(dateObj.getMinutes()).padStart(2, '0');
            const ss = String(dateObj.getSeconds()).padStart(2, '0');
            return `${y}${m}${d}T${hh}${mm}${ss}`;
        }

        function formatIcsUtcStamp(dateObj) {
            const y = dateObj.getUTCFullYear();
            const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
            const d = String(dateObj.getUTCDate()).padStart(2, '0');
            const hh = String(dateObj.getUTCHours()).padStart(2, '0');
            const mm = String(dateObj.getUTCMinutes()).padStart(2, '0');
            const ss = String(dateObj.getUTCSeconds()).padStart(2, '0');
            return `${y}${m}${d}T${hh}${mm}${ss}Z`;
        }

        function getUpcomingDateForWeekday(targetJsDay, referenceDate = new Date()) {
            const base = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
            const diff = (targetJsDay - base.getDay() + 7) % 7;
            base.setDate(base.getDate() + diff);
            return base;
        }

        function buildWeeklyWorkoutIcsContent({ clientName = 'Học viên', workoutPlan = {}, splitMode = 'calendar', agendaSlots = null, referenceDate = new Date() } = {}) {
            const plan = (workoutPlan && typeof workoutPlan === 'object') ? workoutPlan : {};
            const isRolling = splitMode === 'rolling';
            const orderedKeys = isRolling
                ? Object.keys(plan).filter(k => plan[k] && Array.isArray(plan[k].items) && plan[k].items.length > 0)
                : ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].filter(k => plan[k] && Array.isArray(plan[k].items) && plan[k].items.length > 0);

            if (orderedKeys.length === 0) {
                return { icsContent: '', eventCount: 0, ptMatchedCount: 0, defaultTimeCount: 0, usedTimes: [] };
            }

            const nowStamp = formatIcsUtcStamp(referenceDate instanceof Date ? referenceDate : new Date());
            const calLines = [
                'BEGIN:VCALENDAR',
                'VERSION:2.0',
                `PRODID:-//${(typeof getBrandAppName === 'function' ? getBrandAppName() : 'Macro & Workout Pro').replace(/[\\;\r\n]/g, '')}//Workout Schedule ${(typeof APP_VERSION_DISPLAY !== 'undefined' && APP_VERSION_DISPLAY) ? APP_VERSION_DISPLAY : 'v13.10.0'}//VI`,
                'CALSCALE:GREGORIAN',
                'METHOD:PUBLISH',
                foldIcsLine(`X-WR-CALNAME:${escapeIcsText(`Lịch tập tuần — ${clientName}`)}`)
            ];

            let ptMatchedCount = 0;
            let defaultTimeCount = 0;
            const usedTimes = [];

            orderedKeys.forEach((dayKey, index) => {
                const dayObj = plan[dayKey];
                const items = Array.isArray(dayObj.items) ? dayObj.items : [];
                const dayMeta = ICS_WEEKDAY_META[dayKey];
                const dayLabel = dayMeta ? dayMeta.label : `Buổi ${index + 1}`;
                const sessionTitle = String(dayObj.title || dayLabel).trim() || dayLabel;
                const resolvedTime = resolveWorkoutDayAgendaTime(clientName, dayKey, sessionTitle, agendaSlots);

                if (resolvedTime.source === 'pt_agenda') ptMatchedCount++;
                else defaultTimeCount++;
                usedTimes.push({ dayKey, time: resolvedTime.label, source: resolvedTime.source });

                let eventDate;
                if (!isRolling && dayMeta) {
                    eventDate = getUpcomingDateForWeekday(dayMeta.jsDay, referenceDate);
                } else {
                    eventDate = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate() + index);
                }

                const startDt = new Date(
                    eventDate.getFullYear(),
                    eventDate.getMonth(),
                    eventDate.getDate(),
                    resolvedTime.startHour,
                    resolvedTime.startMinute,
                    0
                );
                const endDt = new Date(startDt.getTime() + resolvedTime.durationMinutes * 60 * 1000);

                const exerciseLines = items.map((ex, i) => {
                    const name = ex.name || ex.exercise || `Bài tập ${i + 1}`;
                    const sets = ex.sets || 3;
                    const reps = ex.reps || '8-12';
                    const weightNum = parseFloat(ex.weight);
                    const weightPart = (Number.isFinite(weightNum) && weightNum > 0) ? ` · ${weightNum}kg` : '';
                    return `${i + 1}. ${name} (${sets} hiệp × ${reps}${weightPart})`;
                });

                const descParts = [
                    `Học viên: ${clientName}`,
                    `Buổi tập: ${sessionTitle} (${items.length} bài)`,
                    resolvedTime.source === 'pt_agenda'
                        ? `Khung giờ: ${resolvedTime.label} (Theo Lịch dạy PT)`
                        : `Khung giờ: ${resolvedTime.label} (Mặc định)`,
                    '',
                    'Danh sách bài tập:',
                    ...exerciseLines
                ];
                if (resolvedTime.note) {
                    descParts.push('', `Ghi chú PT: ${resolvedTime.note}`);
                }

                const uidSafeClient = String(clientName || 'client').toLowerCase().replace(/[^a-z0-9]/g, '') || 'client';
                const uid = `mwp-${uidSafeClient}-${dayKey}-${startDt.getFullYear()}${String(startDt.getMonth() + 1).padStart(2, '0')}${String(startDt.getDate()).padStart(2, '0')}@macropro.app`;
                const summary = `🏋️ ${sessionTitle} (${clientName})`;

                calLines.push('BEGIN:VEVENT');
                calLines.push(foldIcsLine(`UID:${uid}`));
                calLines.push(`DTSTAMP:${nowStamp}`);
                calLines.push(`DTSTART:${formatIcsLocalDateTime(startDt)}`);
                calLines.push(`DTEND:${formatIcsLocalDateTime(endDt)}`);
                if (!isRolling && dayMeta) {
                    calLines.push(`RRULE:FREQ=WEEKLY;BYDAY=${dayMeta.byDay}`);
                }
                calLines.push(foldIcsLine(`SUMMARY:${escapeIcsText(summary)}`));
                calLines.push(foldIcsLine(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`));
                calLines.push('BEGIN:VALARM');
                calLines.push('TRIGGER:-PT30M');
                calLines.push('ACTION:DISPLAY');
                calLines.push(foldIcsLine(`DESCRIPTION:${escapeIcsText(`Sắp đến giờ tập: ${sessionTitle}`)}`));
                calLines.push('END:VALARM');
                calLines.push('END:VEVENT');
            });

            calLines.push('END:VCALENDAR');
            return {
                icsContent: calLines.join('\r\n') + '\r\n',
                eventCount: orderedKeys.length,
                ptMatchedCount,
                defaultTimeCount,
                usedTimes
            };
        }

        function exportWeeklyWorkoutToIcs() {
            const clientName = (document.getElementById('clientName')?.value || document.getElementById('profileList')?.value || 'Hoc vien').trim() || 'Hoc vien';
            const splitMode = (typeof workoutSplitMode !== 'undefined' && workoutSplitMode === 'rolling') ? 'rolling' : 'calendar';
            const agendaSlots = (typeof getPtAgendaSlotsSafe === 'function') ? getPtAgendaSlotsSafe() : [];
            const res = buildWeeklyWorkoutIcsContent({
                clientName,
                workoutPlan: weeklyWorkoutPlan,
                splitMode,
                agendaSlots
            });

            if (!res.eventCount) {
                showToastNotification('⚠️ Lịch tập tuần hiện đang trống — hãy thêm ít nhất 1 buổi tập trước khi xuất file .ics!', '⚠️');
                return;
            }

            const slug = clientName
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/đ/g, 'd').replace(/Đ/g, 'D')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '') || 'hoc-vien';

            const blob = new Blob([res.icsContent], { type: 'text/calendar;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `lich-tap-${slug}.ics`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(url), 1000);

            const timeSummary = res.ptMatchedCount > 0 && res.defaultTimeCount > 0
                ? `${res.ptMatchedCount} buổi theo Lịch dạy PT, ${res.defaultTimeCount} buổi mặc định 18:00`
                : (res.ptMatchedCount > 0 ? `đã khớp giờ theo Lịch dạy PT` : `nhắc mặc định lúc 18:00`);
            showToastNotification(`📅 Đã xuất ${res.eventCount} buổi tập ra tệp .ics (${timeSummary}) — mở tệp để thêm vào Google / Apple Calendar!`, '📅');
        }


