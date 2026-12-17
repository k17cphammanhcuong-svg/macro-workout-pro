// =========================================================================
// MACRO & WORKOUT PRO v13.3.0 — MODULE FOCUS MODE, HỘP THOẠI NHẬP LIỆU & PHÍM TẮT
// (Tách gọn từ js/app.js theo N4 + N5 để dễ bảo trì & tối ưu tốc độ)
// =========================================================================

        // =========================================================================
        // CHẾ ĐỘ "ĐANG TẬP TẠI GYM" (FOCUS MODE TRÊN ĐIỆN THOẠI & AUTO-1RM)
        // =========================================================================
        let currentFocusExIndex = 0;
        let wakeLockSentinel = null;
        let focusWakeLockUserDisabled = false;
        let focusSessionStartTime = 0;
        let focusSessionElapsedInterval = null;

        const FOCUS_SET_TYPE_META = {
            S: { code: 'S', label: 'Hiệp chính', short: 'S', tip: 'Hiệp chính (Working Set) — Tính vào Volume tuần' },
            W: { code: 'W', label: 'Khởi động', short: 'W', tip: 'Hiệp khởi động (Warm-up) — KHÔNG tính vào Volume tuần' },
            D: { code: 'D', label: 'Drop-set', short: 'D', tip: 'Hiệp hạ tạ liên tiếp (Drop-set)' },
            F: { code: 'F', label: 'Thất bại', short: 'F', tip: 'Tập tới ngưỡng thất bại (Failure / RPE 10)' }
        };
        const FOCUS_SET_TYPE_ORDER = ['S', 'W', 'D', 'F'];

        function updateWakeLockBadgeUI(isOn) {
            const badge = document.getElementById('focusWakeLockBadge');
            if (!badge) return;
            if (isOn) {
                badge.innerText = '🔆 Giữ sáng: BẬT';
                badge.className = 'text-[10px] bg-orange-50 text-orange-700 border border-orange-200 px-2 py-0.5 rounded-md font-bold hover:bg-orange-100 transition';
            } else {
                badge.innerText = '🌙 Giữ sáng: TẮT';
                badge.className = 'text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-md font-bold hover:bg-slate-200 transition';
            }
        }

        async function requestGymWakeLock() {
            if (focusWakeLockUserDisabled) {
                updateWakeLockBadgeUI(false);
                return;
            }
            if ('wakeLock' in navigator) {
                try {
                    wakeLockSentinel = await navigator.wakeLock.request('screen');
                    updateWakeLockBadgeUI(true);
                    wakeLockSentinel.addEventListener('release', () => {
                        updateWakeLockBadgeUI(false);
                    });
                } catch (e) {
                    updateWakeLockBadgeUI(false);
                }
            } else {
                updateWakeLockBadgeUI(false);
            }
        }

        async function releaseGymWakeLock() {
            if (wakeLockSentinel) {
                try {
                    await wakeLockSentinel.release();
                } catch (e) {}
                wakeLockSentinel = null;
            }
            updateWakeLockBadgeUI(false);
        }

        async function toggleGymWakeLockManual() {
            if (wakeLockSentinel) {
                focusWakeLockUserDisabled = true;
                await releaseGymWakeLock();
                showToastNotification('Đã tắt chế độ giữ sáng màn hình.', '🌙');
            } else {
                focusWakeLockUserDisabled = false;
                if (!('wakeLock' in navigator)) {
                    showToastNotification('Trình duyệt hiện tại không hỗ trợ API giữ sáng màn hình.', 'ℹ️');
                    return;
                }
                await requestGymWakeLock();
                if (wakeLockSentinel) {
                    showToastNotification('🔆 Đã bật Giữ sáng màn hình trong lúc tập!', '✅');
                }
            }
        }

        function cycleFocusSetType(setIdx) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[currentFocusExIndex]) return;
            const ex = plan.items[currentFocusExIndex];
            const logs = ensureExerciseSetLogs(ex);
            if (!logs[setIdx]) return;
            const cur = FOCUS_SET_TYPE_ORDER.includes(logs[setIdx].setType) ? logs[setIdx].setType : 'S';
            const nextType = FOCUS_SET_TYPE_ORDER[(FOCUS_SET_TYPE_ORDER.indexOf(cur) + 1) % FOCUS_SET_TYPE_ORDER.length];
            logs[setIdx].setType = nextType;
            const meta = FOCUS_SET_TYPE_META[nextType];
            renderGymFocusModeUI();
            if (typeof renderWeeklyVolumeDashboard === 'function') renderWeeklyVolumeDashboard();
            updateDayTotalVolumeBadgeOnly();
            saveWorkingDraftToLocal();
            showToastNotification(`Hiệp ${setIdx + 1} ➔ [${meta.code}] ${meta.label}`, '🏷️');
        }

        document.addEventListener('visibilitychange', () => {
            const overlay = document.getElementById('gymFocusModeOverlay');
            if (document.visibilityState === 'visible' && overlay && !overlay.classList.contains('hidden')) {
                requestGymWakeLock();
            }
        });

        function calculateEpley1RM(weightKg, repsCount) {
            const w = parseFloat(weightKg) || 0;
            const r = parseInt(repsCount) || 0;
            if (w <= 0 || r <= 0) return 0;
            if (r === 1) return Math.round(w);
            // Chuẩn Epley chính xác nhất trong khoảng 2–12 reps; trên 12 reps giảm hệ số phóng đại tuyến tính để tránh thổi phồng 1RM
            const cappedR = Math.min(r, 30);
            const effectiveR = cappedR <= 12 ? cappedR : (12 + (cappedR - 12) * 0.35);
            return Math.round(w * (1 + effectiveR / 30));
        }

        function resolveBig3RmTargetForExercise(ex) {
            if (!ex) return null;
            const idStr = String(ex.id || '').toLowerCase();
            const nameStr = String(ex.name || '').toLowerCase();
            if (idStr === 'bench_press' || nameStr.includes('barbell bench press') || nameStr.includes('đẩy ngực ngang đòn')) {
                return { inputId: 'rmBench', label: 'Bench Press', current1RM: parseFloat(document.getElementById('rmBench')?.value) || 100 };
            }
            if (idStr === 'barbell_squat' || nameStr.includes('barbell back squat') || nameStr.includes('gánh tạ đòn')) {
                return { inputId: 'rmSquat', label: 'Back Squat', current1RM: parseFloat(document.getElementById('rmSquat')?.value) || 120 };
            }
            if (idStr === 'deadlift' || nameStr.includes('conventional / sumo deadlift') || nameStr.includes('kéo lưng đòn')) {
                return { inputId: 'rmDeadlift', label: 'Deadlift', current1RM: parseFloat(document.getElementById('rmDeadlift')?.value) || 150 };
            }
            return null;
        }

        function applyNewEstimated1RM(inputId, new1RMVal, liftLabel) {
            const inputEl = document.getElementById(inputId);
            if (!inputEl) return;
            const rounded = Math.round(parseFloat(new1RMVal) || 0);
            if (rounded <= 0) return;
            inputEl.value = rounded;

            const plan = weeklyWorkoutPlan[currentSelectedDay];
            const ex = plan?.items?.[currentFocusExIndex];
            if (ex) {
                const key = ex.id || ex.name;
                const prev = exercisePrRecords[key] || { bestWeight: 0, best1RM: 0 };
                exercisePrRecords[key] = {
                    ...prev,
                    name: ex.name,
                    best1RM: Math.max(rounded, prev.best1RM || 0),
                    updatedAt: new Date().toLocaleDateString('vi-VN')
                };
            }

            if (typeof autoFillWeightsFrom1RM === 'function') {
                autoFillWeightsFrom1RM({ silent: true, overwriteSets: true });
            }
            renderGymFocusModeUI();
            saveWorkingDraftToLocal();

            // Lưu trực tiếp 1RM, lịch tập đã cập nhật tạ & kỷ lục PR mới vào hồ sơ học viên hiện tại và đồng bộ nhánh workout lên Cloud
            const activeClientName = (document.getElementById('clientName')?.value || '').trim();
            if (activeClientName && typeof getProfiles === 'function' && typeof saveProfilesSafe === 'function') {
                const profiles = getProfiles();
                const prevProf = profiles[activeClientName] || null;
                if (prevProf && (typeof canCurrentUserAccessProfile !== 'function' || canCurrentUserAccessProfile(prevProf, activeClientName))) {
                    const nextProfData = {
                        ...prevProf,
                        [inputId]: rounded,
                        workoutPlan: JSON.parse(JSON.stringify(weeklyWorkoutPlan || prevProf.workoutPlan || {})),
                        exercisePrRecords: { ...(prevProf.exercisePrRecords || {}), ...(exercisePrRecords || {}) }
                    };
                    const stampedProf = (typeof stampChangedProfileSections === 'function')
                        ? stampChangedProfileSections(prevProf, nextProfData, ['workout'])
                        : { ...nextProfData, updatedAt: new Date().toISOString() };
                    profiles[activeClientName] = (typeof normalizeProfileSchema === 'function')
                        ? normalizeProfileSchema(stampedProf, activeClientName)
                        : stampedProf;
                    saveProfilesSafe(profiles);

                    if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function') {
                        pushAllDataToCloud(false, {
                            onlyCurrentProfile: true,
                            clientName: activeClientName,
                            changedSections: ['workout']
                        }).catch(() => {});
                    }
                }
            }

            showToastNotification(`🏆 Đã lưu & đồng bộ kỷ lục 1RM mới cho ${liftLabel}: ${rounded} kg!`, '🏆');
            if (typeof triggerMicroCelebration === 'function') {
                triggerMicroCelebration(`🏆 Kỷ lục 1RM Mới: ${liftLabel} ${rounded}kg!`, `Quá đỉnh {name} ơi! Bạn vừa chính thức phá kỷ lục sức mạnh cá nhân!`);
            }
        }

        function openGymFocusMode(startExIdx = 0) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) {
                const activeDaysList = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
                const activeDay = activeDaysList.find(d => weeklyWorkoutPlan[d.key]?.items?.length > 0);
                if (activeDay) {
                    selectWorkoutDay(activeDay.key);
                } else {
                    showToastNotification('Chưa có bài tập nào trong lịch để bắt đầu buổi tập!', '⚠️');
                    return;
                }
            }
            const activePlan = weeklyWorkoutPlan[currentSelectedDay];
            if (!activePlan || !activePlan.items || activePlan.items.length === 0) return;

            currentFocusExIndex = Math.max(0, Math.min(startExIdx, activePlan.items.length - 1));
            document.getElementById('gymRestTimerWidget')?.classList.add('hidden');
            // v12.8.0: Giữ nguyên Light Mode đồng nhất toàn hệ thống (không ép bật dark mode)
            document.documentElement.classList.remove('dark');
            const overlay = document.getElementById('gymFocusModeOverlay');
            if (overlay) overlay.classList.remove('hidden');

            focusWakeLockUserDisabled = false;
            requestGymWakeLock();

            if (!focusSessionStartTime) focusSessionStartTime = Date.now();
            if (focusSessionElapsedInterval) {
                clearInterval(focusSessionElapsedInterval);
                focusSessionElapsedInterval = null;
            }
            focusSessionElapsedInterval = setInterval(() => {
                if (document.visibilityState === 'hidden') return;
                const elapsedSec = Math.floor((Date.now() - focusSessionStartTime) / 1000);
                const el = document.getElementById('focusSessionElapsedText');
                if (el) el.innerText = formatTimerMMSS(elapsedSec);
            }, 1000);

            renderGymFocusModeUI();
        }

        function closeGymFocusMode() {
            releaseGymWakeLock();
            clearInterval(focusSessionElapsedInterval);
            focusSessionElapsedInterval = null;
            focusSessionStartTime = null;
            const overlay = document.getElementById('gymFocusModeOverlay');
            if (overlay) overlay.classList.add('hidden');
            renderCurrentDayWorkout();
        }

        function selectFocusExercise(idx) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items || idx < 0 || idx >= plan.items.length) return;
            currentFocusExIndex = idx;
            renderGymFocusModeUI();
        }

        function navigateFocusExercise(delta) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items || plan.items.length === 0) return;
            const nextIdx = currentFocusExIndex + delta;
            if (nextIdx < 0) {
                showToastNotification('Đang ở bài tập đầu tiên!', 'ℹ️');
                return;
            }
            if (nextIdx >= plan.items.length) {
                completeAndSaveFromFocusMode();
                return;
            }
            currentFocusExIndex = nextIdx;
            renderGymFocusModeUI();
        }

        function evaluateExerciseOverloadReadiness(ex, logs) {
            if (!ex || !Array.isArray(logs) || logs.length === 0) return { ready: false };
            const isWarmupFn = (typeof isWarmupSetLog === 'function')
                ? isWarmupSetLog
                : (s => !!s && (s.setType === 'W' || String(s.type || '').toLowerCase() === 'warmup'));
            const workingSets = logs.filter(s => s && !isWarmupFn(s));
            if (workingSets.length === 0) return { ready: false };
            if (!workingSets.every(s => !!s.done)) return { ready: false };

            const repsMatch = String(ex.reps || '8').match(/\d+/);
            const targetMinReps = repsMatch ? Math.max(1, parseInt(repsMatch[0], 10)) : 8;
            let topWeight = 0;
            for (const s of workingSets) {
                const w = parseFloat(s.weight);
                const r = parseInt(s.reps, 10);
                if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(r) || r < targetMinReps) {
                    return { ready: false };
                }
                if (w > topWeight) topWeight = w;
            }

            let incrementKg = 1;
            let recommendedNextWeight = +(topWeight + 1).toFixed(1);
            if (typeof computeSmartOverloadProgression === 'function') {
                const prog = computeSmartOverloadProgression(ex, topWeight, targetMinReps);
                incrementKg = prog.incrementKg;
                recommendedNextWeight = prog.nextWeight;
            } else {
                const nameLower = String(ex.name || '').toLowerCase();
                const isCompound = /squat|deadlift|bench|press|row|pull|rdl|lunge|hip thrust|leg press|barbell|đẩy ngực|gánh đùi|kéo lưng/.test(nameLower);
                incrementKg = topWeight < 15 ? 1 : ((isCompound && topWeight >= 40) ? 2.5 : 2);
                recommendedNextWeight = +(topWeight + incrementKg).toFixed(1);
            }

            return {
                ready: true,
                workingSetsCount: workingSets.length,
                targetMinReps,
                topWeight,
                incrementKg,
                recommendedNextWeight
            };
        }

        function renderGymFocusModeUI() {
            const activeDaysList = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const dayObj = activeDaysList.find(d => d.key === currentSelectedDay) || activeDaysList[0] || { key: currentSelectedDay, label: currentSelectedDay };
            const plan = weeklyWorkoutPlan[currentSelectedDay] || { title: '', items: [] };
            if (!plan.items || plan.items.length === 0) return;

            if (currentFocusExIndex >= plan.items.length) currentFocusExIndex = plan.items.length - 1;
            const ex = plan.items[currentFocusExIndex];
            const rawSets = parseInt(ex.sets) || 0;
            const effectiveSets = getDeloadEffectiveSets(rawSets);
            const allLogs = ensureExerciseSetLogs(ex);
            const logs = allLogs.slice(0, effectiveSets);

            let totalWorkingSetsAll = 0;
            let doneWorkingSetsAll = 0;
            let totalWarmupSetsAll = 0;
            let totalDayVolumeKg = 0;
            plan.items.forEach(item => {
                const effItemSets = getDeloadEffectiveSets(item.sets);
                const l = ensureExerciseSetLogs(item).slice(0, effItemSets);
                l.forEach(s => {
                    const isWarmup = (typeof isWarmupSetLog === 'function')
                        ? isWarmupSetLog(s)
                        : (s && (s.setType === 'W' || String(s.type || '').toLowerCase() === 'warmup'));
                    if (isWarmup) {
                        totalWarmupSetsAll += 1;
                    } else {
                        totalWorkingSetsAll += 1;
                        if (s && s.done) {
                            doneWorkingSetsAll += 1;
                            const w = parseFloat(s?.weight) || 0;
                            const r = parseFloat(s?.reps) || 0;
                            if (w > 0 && r > 0) totalDayVolumeKg += w * r;
                        }
                    }
                });
            });

            const pctDone = totalWorkingSetsAll > 0 ? Math.round((doneWorkingSetsAll / totalWorkingSetsAll) * 100) : 0;

            const dayTitleEl = document.getElementById('focusDayTitleText') || document.getElementById('focusModeDayBadge');
            const totalVolEl = document.getElementById('focusTotalVolumeText');
            const counterEl = document.getElementById('focusExerciseCounterLabel') || document.getElementById('focusModeExCounterBadge');
            const progTextEl = document.getElementById('focusOverallSetsProgressLabel') || document.getElementById('focusModeSessionProgressText');
            const progBarEl = document.getElementById('focusOverallProgressBar');
            const pillsEl = document.getElementById('focusExercisePillsBar') || document.getElementById('focusModeExercisePills');
            const badgesRowEl = document.getElementById('focusExerciseBadgesRow');
            const nameEl = document.getElementById('focusExerciseNameHeading') || document.getElementById('focusModeExName');
            const muscleEl = document.getElementById('focusExerciseMuscleTarget') || document.getElementById('focusModeMuscleBadge');
            const svgBoxEl = document.getElementById('focusExerciseSvgBox');
            const overloadEl = document.getElementById('focusExerciseOverloadBox') || document.getElementById('focusModeOverloadBanner');
            const new1RmBannerEl = document.getElementById('focusNew1RmBannerBox');
            const warnBoxEl = document.getElementById('focusExerciseWarningBox');
            const setsContainer = document.getElementById('focusModeSetsList') || document.getElementById('focusModeSetsListContainer');
            const prevBtn = document.getElementById('btnFocusPrevEx');
            const nextBtn = document.getElementById('btnFocusNextEx');

            const isExpressOn = typeof isExpressWorkoutMode !== 'undefined' && isExpressWorkoutMode;
            if (dayTitleEl) dayTitleEl.innerText = `${dayObj ? dayObj.label : ''} • ${plan.title || 'Buổi tập'}${isDeloadWeek ? ' (🌿 Deload)' : ''}${isExpressOn ? ' (⚡ Express)' : ''}`;
            if (totalVolEl) totalVolEl.innerText = `${Math.round(totalDayVolumeKg).toLocaleString('vi-VN')} kg`;
            if (counterEl) counterEl.innerText = `Bài tập ${currentFocusExIndex + 1} / ${plan.items.length}`;
            if (progTextEl) {
                progTextEl.innerText = `Hiệp chính: ${doneWorkingSetsAll}/${totalWorkingSetsAll} (${pctDone}%)${totalWarmupSetsAll > 0 ? ` • +${totalWarmupSetsAll}W` : ''}`;
            }
            if (progBarEl) progBarEl.style.width = `${pctDone}%`;

            if (pillsEl) {
                pillsEl.innerHTML = plan.items.map((item, idx) => {
                    const itemLogs = ensureExerciseSetLogs(item).slice(0, getDeloadEffectiveSets(item.sets));
                    const workingLogs = itemLogs.filter(s => s.setType !== 'W');
                    const allDone = workingLogs.length > 0 && workingLogs.every(s => s.done);
                    const isCurrent = idx === currentFocusExIndex;
                    return `<button type="button" onclick="selectFocusExercise(${idx})" class="px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition border ${isCurrent ? 'bg-orange-600 text-white border-orange-600 shadow-sm' : (allDone ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200')}">
                        ${allDone ? '✓ ' : ''}Bài ${idx + 1}
                    </button>`;
                }).join('');
            }

            if (badgesRowEl) {
                const exWarmups = logs.filter(s => s.setType === 'W').length;
                const exWorkings = logs.length - exWarmups;
                const isSupersetA1 = !!(ex.linkedWithNext && currentFocusExIndex < plan.items.length - 1);
                const isSupersetA2 = !!(currentFocusExIndex > 0 && plan.items[currentFocusExIndex - 1]?.linkedWithNext);
                const rawFocusRest = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
                const effFocusRest = (typeof getEffectiveRestSeconds === 'function')
                    ? getEffectiveRestSeconds(rawFocusRest, isSupersetA1)
                    : (isSupersetA1 ? 0 : rawFocusRest);
                const supersetPartnerBadge = isSupersetA1
                    ? `<span class="px-2 py-0.5 bg-violet-600 text-white text-[10px] font-extrabold rounded-md">🔗 SUPERSET A1 ➔ Xong tự nhảy A2 (0s nghỉ)</span>`
                    : (isSupersetA2
                        ? `<span class="px-2 py-0.5 bg-violet-50 text-violet-700 border border-violet-200 text-[10px] font-extrabold rounded-md">🔗 SUPERSET A2 • Xong mới đếm nghỉ</span>`
                        : '');
                const techBadge = ex.techniqueTag
                    ? `<span class="px-2 py-0.5 bg-zinc-900 text-white text-[10px] font-extrabold rounded-md">${escapeHtml(ex.techniqueTag)}</span>`
                    : '';
                const deloadBadge = isDeloadWeek
                    ? `<span class="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-extrabold rounded-md">🌿 Deload RPE 6 (-40% Sets • -15% Tạ)</span>`
                    : '';
                const expressBadge = isExpressOn
                    ? `<span class="px-2 py-0.5 bg-orange-600 text-white text-[10px] font-extrabold rounded-md">⚡ Express 30p (Tối đa 2 hiệp • Nghỉ 60s)</span>`
                    : '';
                badgesRowEl.innerHTML = `
                    ${deloadBadge}
                    ${expressBadge}
                    ${supersetPartnerBadge}
                    ${typeof buildEquipmentBadgeHtml === 'function' ? buildEquipmentBadgeHtml(ex, false) : ''}
                    <span class="px-2 py-0.5 bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-extrabold rounded-md">${exWorkings} hiệp chính${exWarmups > 0 ? ` + ${exWarmups}W` : ''}${(isDeloadWeek || isExpressOn) && effectiveSets !== rawSets ? ` (Gốc ${rawSets})` : ''} × ${escapeHtml(ex.reps)} reps</span>
                    <span class="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold rounded-md">⏱️ Nghỉ ${effFocusRest}s</span>
                    ${ex.note ? `<span class="px-2 py-0.5 bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-bold rounded-md">📌 ${escapeHtml(ex.note)}</span>` : ''}
                    ${ex.tempo ? `<span class="px-2 py-0.5 bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-extrabold rounded-md">⏱️ Tempo ${escapeHtml(ex.tempo)}</span>` : ''}
                    ${ex.rir ? `<span class="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black rounded-md">🎯 ${escapeHtml(ex.rir)}</span>` : ''}
                    ${techBadge}
                `;
            }

            if (nameEl) nameEl.innerText = ex.name;
            if (muscleEl) muscleEl.innerText = `🎯 Nhóm cơ: ${ex.muscle || 'Nhóm cơ mục tiêu'}`;

            // W3 (v13.5.0): Điền ghi chú riêng theo bài (nấc ghế / máy / cảm giác tạ)
            const setupNoteInput = document.getElementById('focusExerciseSetupNoteInput');
            if (setupNoteInput && document.activeElement !== setupNoteInput) {
                setupNoteInput.value = (typeof getExerciseSetupNote === 'function') ? getExerciseSetupNote(ex) : (ex.setupNote || '');
            }

            if (svgBoxEl && typeof renderAnatomySVG === 'function') {
                const libEx = EXERCISE_LIBRARY.find(e => e.id === ex.id || e.name === ex.name);
                const anat = ex.anatomy || (libEx && libEx.anatomy);
                svgBoxEl.innerHTML = anat
                    ? renderAnatomySVG(anat.view, anat.primary, anat.secondary)
                    : generateAnatomySVG(libEx || 'chest_mid');
            }

            const hint = getExerciseOverloadHint(ex);
            const overloadReadiness = evaluateExerciseOverloadReadiness(ex, logs);
            if (overloadEl) {
                if (isDeloadWeek) {
                    overloadEl.classList.remove('hidden');
                    overloadEl.innerHTML = `<div>🌿 <strong class="text-emerald-700">Tuần Giảm Tải (Deload RPE 6):</strong> Tập <span class="text-slate-900 font-extrabold">${effectiveSets} hiệp</span>${hint.nextWeight ? ` với mức tạ <span class="text-orange-600 font-extrabold">~${escapeHtml(hint.nextWeight)}kg × ${escapeHtml(ex.reps)}</span> (Giảm 15% tạ để phục hồi CNS &amp; khớp)` : ' (Giảm 40% số hiệp &amp; 15% mức tạ để phục hồi CNS &amp; khớp)'}</div>`;
                } else if (overloadReadiness && overloadReadiness.ready) {
                    overloadEl.classList.remove('hidden');
                    overloadEl.innerHTML = `<div class="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3 py-2 font-bold">🚀 <strong class="text-emerald-900">Đạt chuẩn tăng tải!</strong> Bạn đã hoàn thành đủ ${overloadReadiness.workingSetsCount}/${overloadReadiness.workingSetsCount} hiệp chính (≥ ${overloadReadiness.targetMinReps} reps @ ${overloadReadiness.topWeight}kg) ➔ Buổi sau thử lên <strong class="text-emerald-900 underline">${overloadReadiness.recommendedNextWeight}kg (+${overloadReadiness.incrementKg}kg)</strong>!</div>`;
                } else if (hint.hasHistory) {
                    overloadEl.classList.remove('hidden');
                    const baseRepsVal = parseInt(hint.lastReps, 10) || 8;
                    if (hint.injuryCapped) {
                        overloadEl.innerHTML = `<div class="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-3 py-2 font-bold">⚠️ <strong>An toàn chấn thương (0.85×):</strong> Khuyên giữ mức <span class="text-amber-950 font-black">${escapeHtml(hint.nextWeight)}kg × ${escapeHtml(hint.lastReps)}</span> (buổi trước: ${escapeHtml(hint.lastWeight)}kg — ưu tiên kỹ thuật &amp; RPE ≤ 7).</div>`;
                    } else if (hint.tier === 'light_isolation') {
                        overloadEl.innerHTML = `<div>⏮️ <strong class="text-slate-700">Buổi trước:</strong> <span class="text-slate-900 font-extrabold">${escapeHtml(hint.lastWeight)}kg × ${escapeHtml(hint.lastReps)}</span> &nbsp;➔&nbsp; 🎯 <strong class="text-orange-600">Ưu tiên tăng rep:</strong> <span class="text-orange-700 font-black">${escapeHtml(hint.lastWeight)}kg × ${baseRepsVal + 2}</span> (+2 rep) hoặc lên nhẹ <span class="text-orange-700 font-black">${escapeHtml(hint.nextWeight)}kg × ${escapeHtml(hint.lastReps)}</span> (+${hint.incrementKg || 1}kg)</div>`;
                    } else if (hint.tier === 'medium_progression') {
                        overloadEl.innerHTML = `<div>⏮️ <strong class="text-slate-700">Buổi trước:</strong> <span class="text-slate-900 font-extrabold">${escapeHtml(hint.lastWeight)}kg × ${escapeHtml(hint.lastReps)}</span> &nbsp;➔&nbsp; 🎯 <strong class="text-orange-600">Ưu tiên +1–2 rep:</strong> <span class="text-orange-700 font-black">${escapeHtml(hint.lastWeight)}kg × ${baseRepsVal + 1}–${baseRepsVal + 2}</span> trước khi lên <span class="text-orange-700 font-black">${escapeHtml(hint.nextWeight)}kg × ${escapeHtml(hint.lastReps)}</span> (+${hint.incrementKg || 2}kg)</div>`;
                    } else {
                        overloadEl.innerHTML = `<div>⏮️ <strong class="text-slate-700">Buổi trước:</strong> <span class="text-slate-900 font-extrabold">${escapeHtml(hint.lastWeight)}kg × ${escapeHtml(hint.lastReps)}</span> &nbsp;➔&nbsp; 🎯 <strong class="text-orange-600">Mục tiêu Tăng tải:</strong> <span class="text-orange-700 font-black">${escapeHtml(hint.nextWeight)}kg × ${escapeHtml(hint.lastReps)}</span> (+${hint.incrementKg || 2.5}kg) hoặc <span class="text-orange-700 font-black">${escapeHtml(hint.lastWeight)}kg × ${baseRepsVal + 1}</span></div>`;
                    }
                } else if (hint.lastWeight > 0) {
                    overloadEl.classList.remove('hidden');
                    overloadEl.innerHTML = `<div>🎯 <strong class="text-slate-700">Mức tạ khởi điểm gợi ý (theo 1RM):</strong> <span class="text-orange-600 font-extrabold">~${escapeHtml(hint.lastWeight)}kg × ${escapeHtml(ex.reps)}</span></div>`;
                } else {
                    overloadEl.innerHTML = `<div class="text-slate-600 font-medium">💡 Hãy nhập số kg và số lần thực tế cho từng hiệp bên dưới.</div>`;
                }
            }

            // Cảnh báo chấn thương nếu có (Light Mode rõ nét: Đỏ cho chống chỉ định, Hổ phách cho lưu ý)
            if (warnBoxEl && typeof getExerciseWarnings === 'function') {
                const warnings = getExerciseWarnings(ex.id || ex.name);
                if (warnings.length > 0) {
                    const hasContra = warnings.some(w => w.severity === 'contraindicated');
                    warnBoxEl.className = hasContra
                        ? 'bg-rose-50 border border-rose-300 text-rose-800 rounded-2xl p-3 text-xs font-semibold'
                        : 'bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3 text-xs font-semibold';
                    warnBoxEl.classList.remove('hidden');
                    warnBoxEl.innerHTML = warnings.map(w => `<div>${escapeHtml(w.message)}</div>`).join('');
                } else {
                    warnBoxEl.classList.add('hidden');
                }
            }

            if (!restTimerInterval) {
                const focusDisp = document.getElementById('focusInlineTimerDisplay');
                const focusStatus = document.getElementById('focusInlineTimerStatusText');
                const isSupersetA1Timer = !!(ex.linkedWithNext && currentFocusExIndex < plan.items.length - 1);
                const rawRestTimer = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
                const dispRest = (typeof getEffectiveRestSeconds === 'function') ? getEffectiveRestSeconds(rawRestTimer, isSupersetA1Timer) : (isSupersetA1Timer ? 0 : rawRestTimer);
                if (focusDisp) focusDisp.innerText = formatTimerMMSS(dispRest);
                if (focusStatus) {
                    focusStatus.innerText = dispRest === 0
                        ? (isSupersetA1Timer ? 'Superset A1 — 0s nghỉ, chuyển thẳng sang bài A2' : 'Không nghỉ giữa hiệp (0s)')
                        : `Mặc định nghỉ ${dispRest}s sau mỗi hiệp${isExpressOn ? ' (Express 30p)' : ''}`;
                }
            }

            // Tính toán Epley e1RM cho từng hiệp & Kiểm tra kỷ lục 1RM mới
            const big3Target = resolveBig3RmTargetForExercise(ex);
            let maxEstimated1RM = 0;

            if (setsContainer) {
                setsContainer.innerHTML = logs.map((sLog, sIdx) => {
                    const autoProgW = (typeof getAutoProgressionPlaceholderWeight === 'function') ? getAutoProgressionPlaceholderWeight(ex, hint) : (hint.nextWeight || '');
                    const wVal = sLog.weight !== '' ? sLog.weight : '';
                    const rVal = sLog.reps !== '' ? sLog.reps : (hint.lastReps || 10);
                    const calcW = wVal !== '' ? wVal : (autoProgW || hint.lastWeight || 0);
                    const isDone = !!sLog.done;
                    const isWarmup = (typeof isWarmupSetLog === 'function')
                        ? isWarmupSetLog(sLog)
                        : (sLog.setType === 'W' || String(sLog.type || '').toLowerCase() === 'warmup');
                    const setType = isWarmup ? 'W' : (FOCUS_SET_TYPE_META[sLog.setType] ? sLog.setType : 'S');
                    const typeMeta = FOCUS_SET_TYPE_META[setType];
                    const setE1RM = isWarmup ? 0 : calculateEpley1RM(calcW, rVal);
                    if (isDone && setE1RM > maxEstimated1RM) maxEstimated1RM = setE1RM;

                    const isSetNewRecord = isDone && !isWarmup && big3Target && setE1RM > big3Target.current1RM;
                    const cardToneClass = isDone
                        ? 'focus-set-card-done shadow-sm'
                        : (isWarmup ? 'focus-set-card-warmup' : 'bg-white border-slate-200');
                    const safeAutoProgW = escapeHtml(autoProgW);
                    const safeWVal = escapeHtml(wVal);
                    const safeRVal = escapeHtml(rVal);

                    return `
                        <div id="focusSwipeSetCard_${sIdx}" data-set-idx="${sIdx}"
                             ontouchstart="onFocusSetCardTouchStart(event, ${sIdx})"
                             ontouchmove="onFocusSetCardTouchMove(event, ${sIdx})"
                             ontouchend="onFocusSetCardTouchEnd(event, ${sIdx})"
                             class="focus-swipe-set-card p-3 sm:p-4 rounded-2xl border-2 transition-all ${cardToneClass}">
                            ${sIdx === 0 ? `<div class="flex items-center justify-between text-[10px] text-slate-500 mb-2 border-b border-slate-100 pb-1.5">
                                <span>👉 <em>Vuốt phải hoặc bấm nút để tích xong hiệp</em></span>
                                <span class="text-orange-600 font-extrabold">Gợi ý: ${safeAutoProgW}kg</span>
                            </div>` : ''}
                            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <button type="button" onclick="cycleFocusSetType(${sIdx})" translate="no" class="notranslate set-type-pill set-type-${setType}" title="${escapeHtml(typeMeta.tip)} — Chạm để đổi loại hiệp (S ➔ W ➔ D ➔ F)">
                                        <span>${escapeHtml(typeMeta.short)}${sIdx + 1}</span>
                                        <span class="text-[10px] opacity-80">• ${escapeHtml(typeMeta.label)}</span>
                                    </button>
                                    ${sIdx > 0 ? `<span class="text-[10px] text-orange-600 font-extrabold">🎯 ${safeAutoProgW}kg</span>` : ''}
                                    <span id="focusSetE1rmContainer_${sIdx}" class="inline-flex flex-wrap items-center gap-1.5">
                                        ${setE1RM > 0 ? `<span class="text-[11px] font-extrabold px-2 py-0.5 rounded-lg border ${isSetNewRecord ? 'bg-amber-100 text-amber-900 border-amber-300' : 'bg-slate-100 text-slate-700 border-slate-200'}">⚡ e1RM: ${setE1RM} kg</span>` : (isWarmup ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-sky-100 text-sky-700">Không tính Volume</span>` : '')}
                                        ${isSetNewRecord ? `<button type="button" onclick="applyNewEstimated1RM('${escapeJsAttrArg(big3Target.inputId)}', ${setE1RM}, '${escapeJsAttrArg(big3Target.label)}')" class="min-h-[36px] px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-black text-[11px] rounded-lg shadow-xs transition active:scale-95">🏆 Lưu 1RM (${setE1RM}kg)</button>` : ''}
                                    </span>
                                </div>
                                <div class="flex items-center gap-1.5 ml-auto">
                                    <button type="button" onclick="startVoiceSetInput(${sIdx})" class="min-w-[42px] min-h-[42px] px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-sm transition active:scale-95 inline-flex items-center justify-center" title="Nhập hiệp ${sIdx + 1} bằng giọng nói (VD: '60 ký 10 cái')">
                                        🎙️
                                    </button>
                                    <button type="button" onclick="openFormCheckModalFromEx(currentFocusExIndex, ${sIdx})" class="min-w-[42px] min-h-[42px] px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-sm transition active:scale-95 inline-flex items-center justify-center" title="Gửi Video Check Form hiệp ${sIdx + 1} cho PT">
                                        📹
                                    </button>
                                    <button type="button" onclick="toggleFocusSetDone(${sIdx})" class="min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl font-black text-xs sm:text-sm transition active:scale-95 shadow-xs ${isDone ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-orange-600 hover:bg-orange-700 text-white'}">
                                        ${isDone ? '✅ Đã xong' : '✓ Xong Hiệp ' + (sIdx + 1)}
                                    </button>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-2">
                                <!-- Chỉnh số KG tạ gọn ngang 2 cột dễ bấm 1 tay -->
                                <div class="bg-slate-50 border border-slate-200 rounded-xl p-1.5 sm:p-2 flex items-center justify-between gap-1">
                                    <button type="button" onclick="adjustFocusSetVal(${sIdx}, 'weight', -2.5)" class="w-10 sm:w-12 h-11 rounded-xl bg-white hover:bg-slate-100 active:bg-orange-600 active:text-white text-slate-800 border border-slate-300 font-black text-xs sm:text-sm transition flex-shrink-0">-2.5</button>
                                    <div class="text-center flex-1 min-w-0">
                                        <input type="number" step="0.5" value="${safeWVal}" placeholder="${safeAutoProgW}" data-suggested-weight="${safeAutoProgW}" oninput="onFocusSetDirectInput(${sIdx}, 'weight', this.value)" onchange="renderGymFocusModeUI()" class="notranslate auto-prog-placeholder w-full bg-transparent text-center font-black text-lg sm:text-2xl text-slate-900 focus:outline-none" />
                                        <div class="text-[10px] font-bold text-slate-500 uppercase -mt-1">Tạ (KG)</div>
                                    </div>
                                    <button type="button" onclick="adjustFocusSetVal(${sIdx}, 'weight', 2.5)" class="w-10 sm:w-12 h-11 rounded-xl bg-white hover:bg-slate-100 active:bg-orange-600 active:text-white text-slate-800 border border-slate-300 font-black text-xs sm:text-sm transition flex-shrink-0">+2.5</button>
                                </div>
                                <!-- Chỉnh số REPS gọn ngang 2 cột dễ bấm 1 tay -->
                                <div class="bg-slate-50 border border-slate-200 rounded-xl p-1.5 sm:p-2 flex items-center justify-between gap-1">
                                    <button type="button" onclick="adjustFocusSetVal(${sIdx}, 'reps', -1)" class="w-10 sm:w-12 h-11 rounded-xl bg-white hover:bg-slate-100 active:bg-orange-600 active:text-white text-slate-800 border border-slate-300 font-black text-base transition flex-shrink-0">-1</button>
                                    <div class="text-center flex-1 min-w-0">
                                        <input type="number" step="1" value="${safeRVal}" oninput="onFocusSetDirectInput(${sIdx}, 'reps', this.value)" onchange="renderGymFocusModeUI()" class="notranslate w-full bg-transparent text-center font-black text-lg sm:text-2xl text-slate-900 focus:outline-none" />
                                        <div class="text-[10px] font-bold text-slate-500 uppercase -mt-1">Lần (REPS)</div>
                                    </div>
                                    <button type="button" onclick="adjustFocusSetVal(${sIdx}, 'reps', 1)" class="w-10 sm:w-12 h-11 rounded-xl bg-white hover:bg-slate-100 active:bg-orange-600 active:text-white text-slate-800 border border-slate-300 font-black text-base transition flex-shrink-0">+1</button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
            }

            // Hiển thị Banner kỷ lục 1RM mới ở đầu bài tập nếu vượt #rmBench / #rmSquat / #rmDeadlift
            if (new1RmBannerEl) {
                if (big3Target && maxEstimated1RM > big3Target.current1RM) {
                    new1RmBannerEl.classList.remove('hidden');
                    new1RmBannerEl.innerHTML = `
                        <div>
                            <div class="font-extrabold text-amber-900 text-xs sm:text-sm">🔥 PHÁ KỶ LỤC 1RM MỚI (${escapeHtml(big3Target.label.toUpperCase())})!</div>
                            <div class="text-[11px] text-amber-800">e1RM thực tế (Epley): <strong class="text-slate-900">${maxEstimated1RM} kg</strong> (Kỷ lục cũ: ${big3Target.current1RM} kg)</div>
                        </div>
                        <button type="button" onclick="applyNewEstimated1RM('${escapeJsAttrArg(big3Target.inputId)}', ${maxEstimated1RM}, '${escapeJsAttrArg(big3Target.label)}')" class="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-xs rounded-xl shadow-xs transition whitespace-nowrap">
                            🏆 Cập nhật 1RM mới (${maxEstimated1RM} kg)
                        </button>
                    `;
                } else {
                    new1RmBannerEl.classList.add('hidden');
                    new1RmBannerEl.innerHTML = '';
                }
            }

            if (prevBtn) {
                prevBtn.disabled = currentFocusExIndex <= 0;
                prevBtn.classList.toggle('opacity-40', currentFocusExIndex <= 0);
            }
            if (nextBtn) {
                nextBtn.innerText = currentFocusExIndex >= plan.items.length - 1 ? 'Bài cuối • Lưu buổi tập ▶' : 'Bài tiếp ▶';
            }
        }

        function adjustFocusSetVal(setIdx, field, delta) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[currentFocusExIndex]) return;
            const ex = plan.items[currentFocusExIndex];
            const logs = ensureExerciseSetLogs(ex);
            if (!logs[setIdx]) return;

            const hint = getExerciseOverloadHint(ex);
            const fallback = field === 'weight' ? (hint.lastWeight || 0) : (parseInt(hint.lastReps) || 10);
            const cur = parseFloat(logs[setIdx][field]);
            const baseVal = isNaN(cur) ? fallback : cur;
            const nextVal = Math.max(0, +(baseVal + delta).toFixed(1));
            logs[setIdx][field] = String(nextVal);

            renderGymFocusModeUI();
            updateDayTotalVolumeBadgeOnly();
            saveWorkingDraftToLocal();
        }

        function onFocusSetDirectInput(setIdx, field, rawVal) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[currentFocusExIndex]) return;
            const ex = plan.items[currentFocusExIndex];
            const logs = ensureExerciseSetLogs(ex);
            if (!logs[setIdx]) return;
            logs[setIdx][field] = rawVal;

            // Cập nhật tức thì chỉ số e1RM (Epley) của hiệp đang gõ mà không làm mất con trỏ bàn phím
            const isWarmup = (typeof isWarmupSetLog === 'function')
                ? isWarmupSetLog(logs[setIdx])
                : (logs[setIdx].setType === 'W' || String(logs[setIdx].type || '').toLowerCase() === 'warmup');
            const hint = getExerciseOverloadHint(ex);
            const big3Target = resolveBig3RmTargetForExercise(ex);
            const wVal = logs[setIdx].weight !== '' ? logs[setIdx].weight : (hint.lastWeight || 0);
            const rVal = logs[setIdx].reps !== '' ? logs[setIdx].reps : (hint.lastReps || 10);
            const setE1RM = isWarmup ? 0 : calculateEpley1RM(wVal, rVal);
            const isSetNewRecord = !isWarmup && big3Target && setE1RM > big3Target.current1RM;

            const e1rmEl = document.getElementById(`focusSetE1rmContainer_${setIdx}`);
            if (e1rmEl) {
                e1rmEl.innerHTML = `
                    ${setE1RM > 0 ? `<span class="text-[11px] font-extrabold px-2 py-0.5 rounded-lg border ${isSetNewRecord ? 'bg-amber-100 text-amber-900 border-amber-300' : 'bg-slate-100 text-slate-700 border-slate-200'}">⚡ e1RM: ${setE1RM} kg</span>` : (isWarmup ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-sky-100 text-sky-700">Không tính vào Volume tuần</span>` : '')}
                    ${isSetNewRecord ? `<button type="button" onclick="applyNewEstimated1RM('${escapeJsAttrArg(big3Target.inputId)}', ${setE1RM}, '${escapeJsAttrArg(big3Target.label)}')" class="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-black text-[11px] rounded-lg shadow-xs transition active:scale-95">🏆 Lưu 1RM mới (${setE1RM}kg)</button>` : ''}
                `;
            }

            updateDayTotalVolumeBadgeOnly();
            saveWorkingDraftToLocal();
        }

        function toggleFocusSetDone(setIdx) {
            if (typeof triggerHapticFeedback === 'function') triggerHapticFeedback('light');
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            if (!plan || !plan.items[currentFocusExIndex]) return;
            const ex = plan.items[currentFocusExIndex];
            const logs = ensureExerciseSetLogs(ex);
            if (!logs[setIdx]) return;

            const hint = getExerciseOverloadHint(ex);
            if (logs[setIdx].weight === '') logs[setIdx].weight = hint.lastWeight > 0 ? String(hint.lastWeight) : '0';
            if (logs[setIdx].reps === '') logs[setIdx].reps = String(hint.lastReps || 10);

            logs[setIdx].done = !logs[setIdx].done;
            saveWorkingDraftToLocal();

            if (logs[setIdx].done) {
                const isSupersetA1 = !!(ex.linkedWithNext && currentFocusExIndex < plan.items.length - 1);
                const isSupersetA2 = !!(currentFocusExIndex > 0 && plan.items[currentFocusExIndex - 1]?.linkedWithNext);

                if (isSupersetA1) {
                    // F2: Xong hiệp A1 -> KHÔNG đếm nghỉ, nhảy thẳng sang bài A2 kế tiếp!
                    const nextEx = plan.items[currentFocusExIndex + 1];
                    currentFocusExIndex = currentFocusExIndex + 1;
                    renderGymFocusModeUI();
                    showToastNotification(`🔗 Superset A1 xong ➔ Vào ngay A2: ${nextEx?.name?.split('(')[0].trim() || 'Bài kế tiếp'} (0s nghỉ)!`, '🔥');
                    if (typeof checkAndCelebrateLastWorkoutSet === 'function') checkAndCelebrateLastWorkoutSet();
                    return;
                }

                const rawRestVal = (ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
                const effRestSec = (typeof getEffectiveRestSeconds === 'function') ? getEffectiveRestSeconds(rawRestVal, false) : rawRestVal;
                renderGymFocusModeUI();
                if (effRestSec > 0) {
                    startRestTimer(effRestSec, `${ex.name} (Hiệp ${setIdx + 1}/${logs.length})`);
                }

                if (isSupersetA2) {
                    // Nếu A1 vẫn còn hiệp chưa xong, tự quay lại A1 sẵn sàng sau khi hết giờ nghỉ
                    const prevEx = plan.items[currentFocusExIndex - 1];
                    const prevEff = getDeloadEffectiveSets(prevEx?.sets);
                    const prevLogs = ensureExerciseSetLogs(prevEx).slice(0, prevEff);
                    if (prevLogs.some(s => !s.done)) {
                        currentFocusExIndex = currentFocusExIndex - 1;
                        renderGymFocusModeUI();
                        showToastNotification(`⏱️ Xong cặp Superset! Đang đếm nghỉ ${effRestSec}s — Đã chuẩn bị sẵn bài A1 cho vòng tiếp!`, '🔗');
                    }
                }
                if (typeof checkAndCelebrateLastWorkoutSet === 'function') checkAndCelebrateLastWorkoutSet();
            } else {
                renderGymFocusModeUI();
            }
        }

        function toggleFocusInlineTimer() {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            const ex = plan?.items?.[currentFocusExIndex];
            const isSupersetA1 = !!(ex?.linkedWithNext && currentFocusExIndex < (plan?.items?.length || 0) - 1);
            const rawRestVal = (ex && ex.rest !== undefined && ex.rest !== null && ex.rest !== '') ? ex.rest : 60;
            const effRestSec = (typeof getEffectiveRestSeconds === 'function') ? getEffectiveRestSeconds(rawRestVal, isSupersetA1) : (isSupersetA1 ? 0 : rawRestVal);
            if (!restTimerInterval) {
                if (effRestSec <= 0) {
                    if (typeof showToastNotification === 'function') {
                        showToastNotification('🔗 Bài này thiết lập 0s nghỉ (Superset A1) — chuyển thẳng sang bài A2!', '🔥');
                    }
                    return;
                }
                startRestTimer(effRestSec, ex ? ex.name : 'Nghỉ giữa hiệp');
            } else {
                togglePauseRestTimer();
            }
        }

        function copySet1InFocusMode() {
            copySet1ToAllSets(currentFocusExIndex);
            renderGymFocusModeUI();
        }

        function saveFocusExerciseSetupNote(val) {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            const ex = plan?.items?.[currentFocusExIndex];
            if (!ex) return;
            if (typeof setExerciseSetupNote === 'function') {
                setExerciseSetupNote(ex, val);
            } else {
                ex.setupNote = String(val || '').trim();
                saveWorkingDraftToLocal();
            }
        }

        function addSetInFocusMode() {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            const ex = plan?.items?.[currentFocusExIndex];
            if (!ex) return;
            if (typeof isExpressWorkoutMode !== 'undefined' && isExpressWorkoutMode) {
                showToastNotification('⚡ Đang bật Express 30p (tối đa 2 hiệp/bài) — hãy tắt Express nếu muốn thêm hiệp!', '⚡');
                return;
            }
            const curSets = Math.max(1, parseInt(ex.sets) || 1);
            if (curSets >= 15) {
                showToastNotification('Đã đạt tối đa 15 hiệp cho bài này!', 'ℹ️');
                return;
            }
            const logs = ensureExerciseSetLogs(ex);
            const last = logs[logs.length - 1] || { weight: '', reps: '', setType: 'S' };
            ex.sets = curSets + 1;
            logs.push({ weight: last.weight || '', reps: last.reps || '', done: false, setType: 'S' });
            ex.setLogs = logs;
            renderGymFocusModeUI();
            saveWorkingDraftToLocal();
            showToastNotification(`➕ Đã thêm Hiệp ${ex.sets} cho "${ex.name.split('(')[0].trim()}"!`, '🏋️');
        }

        function removeLastSetInFocusMode() {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            const ex = plan?.items?.[currentFocusExIndex];
            if (!ex) return;
            if (typeof isExpressWorkoutMode !== 'undefined' && isExpressWorkoutMode) {
                showToastNotification('⚡ Đang bật Express 30p — hãy tắt Express để chỉnh số hiệp gốc!', '⚡');
                return;
            }
            const curSets = Math.max(1, parseInt(ex.sets) || 1);
            if (curSets <= 1) {
                showToastNotification('Cần giữ tối thiểu 1 hiệp tập!', 'ℹ️');
                return;
            }
            ex.sets = curSets - 1;
            const logs = ensureExerciseSetLogs(ex);
            if (logs.length > ex.sets) ex.setLogs = logs.slice(0, ex.sets);
            renderGymFocusModeUI();
            saveWorkingDraftToLocal();
            showToastNotification(`➖ Đã bớt hiệp cuối (còn ${ex.sets} hiệp).`, '🏋️');
        }

        function openFocusExerciseDemo() {
            const plan = weeklyWorkoutPlan[currentSelectedDay];
            const ex = plan?.items?.[currentFocusExIndex];
            if (!ex) return;
            openExerciseDemoModal(ex.id || ex.name, ex.muscle);
        }

        function quickSwapInFocusMode() {
            quickSwapSameMuscleExercise(currentFocusExIndex, true);
        }

        function completeAndSaveFromFocusMode() {
            const saved = completeAndSaveCurrentWorkoutSession({ fromFocusMode: true });
            if (saved) {
                closeGymFocusMode();
            }
        }


        // =========================================================================
        // N4 (v13.3.0): HỘP THOẠI NHẬP LIỆU LIGHT STUDIO (THAY THẾ PROMPT TRÌNH DUYỆT)
        // =========================================================================
        let _activeInputPromptCallback = null;

        function openAppInputPromptModal(opts = {}) {
            const modal = document.getElementById('appInputPromptModal');
            const titleEl = document.getElementById('appInputPromptTitle');
            const descEl = document.getElementById('appInputPromptDesc');
            const fieldEl = document.getElementById('appInputPromptField');
            const submitBtn = document.getElementById('btnAppInputPromptSubmit');
            if (!modal || !fieldEl) return;

            const inputType = opts.inputType || 'text';
            if (titleEl) titleEl.innerText = opts.title || 'Nhập thông tin';
            if (descEl) descEl.innerText = opts.desc || '';
            fieldEl.type = inputType;
            fieldEl.autocomplete = inputType === 'password' ? 'new-password' : 'off';
            fieldEl.value = opts.defaultValue != null ? String(opts.defaultValue) : '';
            fieldEl.placeholder = opts.placeholder || 'Nhập nội dung...';
            if (submitBtn) submitBtn.innerText = opts.confirmText || 'Xác nhận';
            _activeInputPromptCallback = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;

            modal.classList.remove('hidden');
            setTimeout(() => {
                fieldEl.focus();
                if (fieldEl.value) fieldEl.select();
            }, 30);
        }

        function closeAppInputPromptModal() {
            const modal = document.getElementById('appInputPromptModal');
            const fieldEl = document.getElementById('appInputPromptField');
            if (fieldEl) {
                fieldEl.value = '';
                fieldEl.type = 'text';
            }
            if (modal) modal.classList.add('hidden');
            _activeInputPromptCallback = null;
        }

        function submitAppInputPromptModal() {
            const fieldEl = document.getElementById('appInputPromptField');
            const val = fieldEl ? fieldEl.value : '';
            const cb = _activeInputPromptCallback;
            closeAppInputPromptModal();
            if (typeof cb === 'function') cb(val);
        }

        // =========================================================================
        // N4 (v13.3.0): PHÍM TẮT TOÀN CỤC (ESC ĐÓNG MODAL) & TRONG FOCUS MODE
        // =========================================================================
        document.addEventListener('keydown', (e) => {
            const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
            const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || (document.activeElement && document.activeElement.isContentEditable);

            if (e.key === 'Escape') {
                const modalClosers = [
                    ['appInputPromptModal', () => closeAppInputPromptModal()],
                    ['busyMachineSwapModal', () => typeof closeBusyMachineSwapModal === 'function' && closeBusyMachineSwapModal()],
                    ['customConfirmModal', () => typeof closeConfirmModal === 'function' && closeConfirmModal()],
                    ['workoutCompleteSummaryModal', () => typeof closeWorkoutCompleteSummaryModal === 'function' && closeWorkoutCompleteSummaryModal()],
                    ['dataManagerModal', () => typeof closeDataManagerModal === 'function' && closeDataManagerModal()],
                    ['exerciseDemoModal', () => typeof closeExerciseDemoModal === 'function' && closeExerciseDemoModal()],
                    ['plateWarmupModal', () => typeof closePlateWarmupModal === 'function' && closePlateWarmupModal()],
                    ['fitnessShareCardModal', () => typeof closeFitnessCardModal === 'function' && closeFitnessCardModal()],
                    ['glossaryOverviewModal', () => typeof closeGlossaryOverviewModal === 'function' && closeGlossaryOverviewModal()],
                    ['formCheckModal', () => typeof closeFormCheckModal === 'function' && closeFormCheckModal()],
                    ['customFoodModal', () => typeof closeCustomFoodModal === 'function' && closeCustomFoodModal()],
                    ['clientIntakeModal', () => typeof closeClientIntakeModal === 'function' && closeClientIntakeModal()],
                    ['iosInstallGuideModal', () => typeof closeIosInstallGuideModal === 'function' && closeIosInstallGuideModal()],
                    ['gymFocusModeOverlay', () => typeof closeGymFocusMode === 'function' && closeGymFocusMode()]
                ];
                for (const [id, closeFn] of modalClosers) {
                    const el = document.getElementById(id);
                    if (el && !el.classList.contains('hidden')) {
                        e.preventDefault();
                        closeFn();
                        return;
                    }
                }
                return;
            }

            const focusEl = document.getElementById('gymFocusModeOverlay');
            if (!isTyping && focusEl && !focusEl.classList.contains('hidden')) {
                if (e.key === ' ' || e.code === 'Space') {
                    e.preventDefault();
                    if (typeof toggleFocusInlineTimer === 'function') toggleFocusInlineTimer();
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    if (typeof navigateFocusExercise === 'function') navigateFocusExercise(-1);
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    if (typeof navigateFocusExercise === 'function') navigateFocusExercise(1);
                }
            }
        });
