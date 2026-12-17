// =========================================================================
// MODULE: PROFILES, WEIGHT/BODY CHARTS, WEEKLY CHECK-IN & BEFORE/AFTER PHOTOS
// Tách từ js/app.js (v13.9.0) — Chia sẻ global scope với các module cốt lõi
// =========================================================================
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
                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                const ownerTag = (isSuperAdmin && p.ownerPt && String(p.ownerPt).toLowerCase() !== defaultRoot) ? ` [PT: ${p.ownerPt}]` : '';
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
                const sortedM = [...bodyMeasurementLogs].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
                const firstM = sortedM[0];
                const lastM = sortedM[sortedM.length - 1];
                if (parseFloat(firstM?.waist) > 0 && parseFloat(lastM?.waist) > 0) {
                    const waistDiff = +((lastM.waist || 0) - (firstM.waist || 0)).toFixed(1);
                    bodyMeasLine = `\n• Số đo vòng eo: ${firstM.waist} cm ➔ ${lastM.waist} cm (${waistDiff > 0 ? '+' + waistDiff : waistDiff} cm)`;
                }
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
                waterCupsDate: typeof getTodayLocalISODate === 'function' ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10),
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
                todayCheckedMealsDate: typeof getTodayLocalISODate === 'function' ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10),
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
                const defaultRoot = (typeof getDefaultRootAdminUsername === 'function') ? getDefaultRootAdminUsername() : 'admin';
                stateObj.ownerPt = (typeof currentUser !== 'undefined' && currentUser && currentUser.actualRole === 'pt')
                    ? currentUser.username
                    : defaultRoot;
            }
            if (typeof stampChangedProfileSections === 'function') {
                return stampChangedProfileSections(prevProf, stateObj);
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
            const todayWaterIso = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
            const profWaterDate = String(p.waterCupsDate || '').trim();
            if (profWaterDate && profWaterDate !== todayWaterIso) {
                waterCupsConsumed = 0;
            } else {
                waterCupsConsumed = Number.isFinite(parseInt(p.waterCupsConsumed)) ? parseInt(p.waterCupsConsumed) : 0;
            }
            if (typeof waterCupsDate !== 'undefined') waterCupsDate = todayWaterIso;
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
                const validBuiltIn = Boolean(
                    (typeof EXCEL_WORKOUT_PROGRAMS !== 'undefined' && EXCEL_WORKOUT_PROGRAMS[selectedWorkoutProgramKey])
                    || (typeof WORKOUT_PROGRAM_TIERS !== 'undefined' && WORKOUT_PROGRAM_TIERS[selectedWorkoutProgramKey])
                );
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
            if (typeof setTodayCheckedMeals === 'function') {
                const todayIso = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
                const profMealDate = String(p.todayCheckedMealsDate || '').trim();
                if (profMealDate && profMealDate !== todayIso) {
                    setTodayCheckedMeals([]);
                } else if (p.todayCheckedMeals !== undefined && p.todayCheckedMeals !== null) {
                    const normMeals = (typeof normalizeCheckedMealsList === 'function')
                        ? normalizeCheckedMealsList(p.todayCheckedMeals)
                        : (Array.isArray(p.todayCheckedMeals) ? p.todayCheckedMeals : []);
                    setTodayCheckedMeals(normMeals);
                }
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
                    const safeArg = escapeJsAttrArg(name);
                    return `<button type="button" onclick="quickSwitchRecentClient('${safeArg}')" class="px-2.5 py-1 rounded-lg border text-xs font-bold whitespace-nowrap shrink-0 transition ${isActive ? 'bg-zinc-900 text-white border-zinc-900 shadow-2xs' : 'bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border-slate-300'}">${isActive ? '● ' : ''}${escapeHtml(name)}</button>`;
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
            const backupPrefix = (typeof getBrandBackupFilePrefix === 'function') ? getBrandBackupFilePrefix() : 'Backup_HeThong_MacroPro';
            link.download = `${backupPrefix}_${appVerDisplay || 'latest'}_${dateTag}.json`;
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
        let bodyMeasurementLogs = [];
        let beforeAfterPhotoData = {
            before: null,
            after: null
        };

        async function addWeightLog() {
            const dateInput = document.getElementById('logDate').value || ((typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10));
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
                        <span class="text-slate-600">📅 ${escapeHtml(item.date)}</span>
                        <div class="flex items-center gap-2">
                            ${diffTag}
                            <strong class="text-zinc-900 font-extrabold">${escapeHtml(item.weight)} kg</strong>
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
                if (typeof ensureChartJsLoaded === 'function') {
                    ensureChartJsLoaded().then((ok) => {
                        if (ok) {
                            renderWeightChart();
                        } else if (typeof showToastNotification === 'function' && !window._offlineWeightChartNotified) {
                            window._offlineWeightChartNotified = true;
                            showToastNotification('Đang ngoại tuyến, biểu đồ tạm ẩn nhưng dữ liệu vẫn được lưu an toàn', '📡');
                        }
                    });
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
            const dateVal = document.getElementById('measDateInput')?.value || ((typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10));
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
                dateInput.value = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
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
                        <span class="text-slate-500 font-medium">📅 ${escapeHtml(item.date)}</span>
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

        const BODY_MEASUREMENT_SERIES_CONFIG = [
            { key: 'waist', label: 'Vòng Eo (cm)', shortLabel: 'Eo', color: '#ea580c', bg: 'rgba(234, 88, 12, 0.12)' },
            { key: 'hip', label: 'Vòng Mông (cm)', shortLabel: 'Mông', color: '#2563eb', bg: 'rgba(37, 99, 235, 0.10)' },
            { key: 'chest', label: 'Vòng Ngực (cm)', shortLabel: 'Ngực', color: '#059669', bg: 'rgba(5, 150, 105, 0.10)' },
            { key: 'arm', label: 'Bắp Tay (cm)', shortLabel: 'Tay', color: '#7c3aed', bg: 'rgba(124, 58, 237, 0.10)' },
            { key: 'thigh', label: 'Vòng Đùi (cm)', shortLabel: 'Đùi', color: '#db2777', bg: 'rgba(219, 39, 119, 0.10)' }
        ];

        const BODY_MEAS_SERIES_STORAGE_KEY = 'macro_body_meas_series_v13';

        function getVisibleBodyMeasSeries() {
            const validKeys = BODY_MEASUREMENT_SERIES_CONFIG.map(s => s.key);
            if (!Array.isArray(window.bodyMeasVisibleSeries) || window.bodyMeasVisibleSeries.length === 0) {
                let restored = null;
                try {
                    const raw = localStorage.getItem(BODY_MEAS_SERIES_STORAGE_KEY);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed)) {
                            const cleaned = parsed.filter(k => validKeys.includes(k));
                            if (cleaned.length > 0) restored = cleaned;
                        }
                    }
                } catch (_e) {}
                window.bodyMeasVisibleSeries = restored || ['waist', 'hip'];
            }
            return window.bodyMeasVisibleSeries.filter(k => validKeys.includes(k));
        }

        function syncBodyMeasSeriesToggleUI() {
            const activeSet = new Set(getVisibleBodyMeasSeries());
            document.querySelectorAll('#bodyMeasSeriesToggleGroup [data-meas-series]').forEach(btn => {
                const key = btn.getAttribute('data-meas-series');
                const active = activeSet.has(key);
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
                btn.className = active
                    ? 'inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[30px] px-2.5 py-1 rounded-lg border border-zinc-900 bg-zinc-900 text-white text-[11px] font-bold transition'
                    : 'inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900 text-[11px] font-semibold transition';
            });
        }

        function toggleBodyMeasSeries(seriesKey) {
            const validKeys = BODY_MEASUREMENT_SERIES_CONFIG.map(s => s.key);
            if (!validKeys.includes(seriesKey)) return;
            const current = getVisibleBodyMeasSeries();
            let next;
            if (current.includes(seriesKey)) {
                if (current.length <= 1) {
                    if (typeof showToastNotification === 'function') {
                        showToastNotification('Cần giữ bật ít nhất 1 đường số đo trên biểu đồ!', 'ℹ️');
                    }
                    return;
                }
                next = current.filter(k => k !== seriesKey);
            } else {
                next = [...current, seriesKey];
            }
            window.bodyMeasVisibleSeries = next;
            try { localStorage.setItem(BODY_MEAS_SERIES_STORAGE_KEY, JSON.stringify(next)); } catch (_e) {}
            syncBodyMeasSeriesToggleUI();
            renderBodyMeasurementsTrendChart();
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
            const seriesHint = document.getElementById('bodyMeasurementChartSeriesHint');
            syncBodyMeasSeriesToggleUI();
            if (!canvas) return;

            const activeKeys = getVisibleBodyMeasSeries();
            const activeConfigs = BODY_MEASUREMENT_SERIES_CONFIG.filter(cfg => activeKeys.includes(cfg.key));

            const allLogs = Array.isArray(bodyMeasurementLogs)
                ? bodyMeasurementLogs.filter(x => BODY_MEASUREMENT_SERIES_CONFIG.some(cfg => parseFloat(x?.[cfg.key]) > 0))
                : [];
            const rangeKey = window.bodyMeasChartRange || 'all';
            const logs = filterItemsByChartTimeframe(allLogs, l => l.date, rangeKey);
            if (logs.length < 2) {
                if (bodyMeasurementsTrendChartInstance) {
                    bodyMeasurementsTrendChartInstance.destroy();
                    bodyMeasurementsTrendChartInstance = null;
                }
                canvas.parentElement?.classList.add('hidden');
                if (seriesHint) seriesHint.classList.add('hidden');
                if (emptyHint) {
                    emptyHint.innerText = (allLogs.length >= 2 && rangeKey !== 'all')
                        ? `Chưa đủ 2 mốc số đo trong ${rangeKey === '30d' ? '30 ngày' : '90 ngày'} gần nhất — hãy chọn "Tất cả".`
                        : 'Nhập ít nhất 2 mốc số đo để vẽ đường xu hướng cơ thể (Eo, Mông, Ngực, Tay, Đùi).';
                    emptyHint.classList.remove('hidden');
                }
                return;
            }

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

            const missingSeriesLabels = [];
            let allPlottedValues = [];
            const datasets = activeConfigs.map(cfg => {
                const values = recentLogs.map(l => {
                    const v = parseFloat(l?.[cfg.key]);
                    return (Number.isFinite(v) && v > 0) ? v : null;
                });
                const validVals = values.filter(v => v !== null);
                if (validVals.length === 0) {
                    missingSeriesLabels.push(cfg.shortLabel);
                } else {
                    allPlottedValues = allPlottedValues.concat(validVals);
                }
                return {
                    label: cfg.label,
                    data: values,
                    borderColor: cfg.color,
                    backgroundColor: cfg.bg,
                    borderWidth: 2.5,
                    pointRadius: recentLogs.length > 18 ? 2.5 : 3.5,
                    pointBackgroundColor: cfg.color,
                    tension: 0.3,
                    spanGaps: true
                };
            });

            if (allPlottedValues.length === 0) {
                if (bodyMeasurementsTrendChartInstance) {
                    bodyMeasurementsTrendChartInstance.destroy();
                    bodyMeasurementsTrendChartInstance = null;
                }
                canvas.parentElement?.classList.add('hidden');
                if (seriesHint) seriesHint.classList.add('hidden');
                if (emptyHint) {
                    emptyHint.innerText = `Chưa có dữ liệu đo cho chỉ số đang chọn (${activeConfigs.map(c => c.shortLabel).join(', ')}). Hãy nhập số đo hoặc bật thêm chỉ số khác.`;
                    emptyHint.classList.remove('hidden');
                }
                return;
            }

            canvas.parentElement?.classList.remove('hidden');
            if (emptyHint) emptyHint.classList.add('hidden');
            if (seriesHint) {
                if (missingSeriesLabels.length > 0) {
                    seriesHint.innerText = `Chưa có số liệu đo cho: ${missingSeriesLabels.join(', ')} trong khung thời gian này.`;
                    seriesHint.classList.remove('hidden');
                } else {
                    seriesHint.classList.add('hidden');
                }
            }

            const yMinVal = Math.min(...allPlottedValues);
            const yMaxVal = Math.max(...allPlottedValues);
            const yPad = Math.max(2, Math.round((yMaxVal - yMinVal) * 0.15));

            if (typeof Chart === 'undefined') {
                if (typeof ensureChartJsLoaded === 'function') {
                    ensureChartJsLoaded().then((ok) => {
                        if (ok) renderBodyMeasurementsTrendChart();
                    });
                }
                return;
            }

            if (bodyMeasurementsTrendChartInstance) {
                bodyMeasurementsTrendChartInstance.destroy();
            }

            bodyMeasurementsTrendChartInstance = new Chart(canvas.getContext('2d'), {
                type: 'line',
                data: {
                    labels,
                    datasets
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: false },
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
                        y: {
                            suggestedMin: Math.max(0, Math.floor(yMinVal - yPad)),
                            suggestedMax: Math.ceil(yMaxVal + yPad),
                            grid: { color: '#e2e8f0' },
                            ticks: { font: { family: "'Plus Jakarta Sans', sans-serif", size: 11.5, weight: '500' }, color: '#64748b', callback: v => v + 'cm' }
                        }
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
                const sortedPain = [...painLogs].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
                const firstV = sortedPain[0]?.vas ?? 0;
                const lastV = sortedPain[sortedPain.length - 1]?.vas ?? 0;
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

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(`🔥 HÀNH TRÌNH LỘT XÁC • ${name.toUpperCase()}`, 32, 42);

            let statLine = `Cân nặng: ${document.getElementById('weight')?.value || 72}kg ➔ Đích: ${document.getElementById('targetWeight')?.value || 68}kg`;
            if (bodyMeasurementLogs.length >= 2) {
                const f = bodyMeasurementLogs[0];
                const l = bodyMeasurementLogs[bodyMeasurementLogs.length - 1];
                if (parseFloat(f?.waist) > 0 && parseFloat(l?.waist) > 0) {
                    statLine += `  |  Vòng Eo: ${f.waist}cm ➔ ${l.waist}cm`;
                }
                if (parseFloat(f?.hip) > 0 && parseFloat(l?.hip) > 0) {
                    statLine += `  |  Vòng Mông: ${f.hip}cm ➔ ${l.hip}cm`;
                }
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
                    if (/^https?:\/\//i.test(String(dataUrl))) {
                        img.crossOrigin = 'anonymous';
                    }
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

            const activeDaysList = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            const curDayLabel = activeDaysList.find(d => d.key === currentSelectedDay)?.label || currentSelectedDay;

            const text = `📋 PHÁC ĐỒ DINH DƯỠNG & TẬP LUYỆN - ${name.toUpperCase()}\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `🎯 Mục tiêu năng lượng: ${cal} kcal/ngày\n` +
                `🥩 Macro: ${pro}g Đạm • ${carb}g Tinh bột • ${fat}g Chất béo\n` +
                `🩺 Ngưỡng cường độ an toàn: ${rpeGuide}\n` +
                `💰 Chi phí đi chợ ước tính: ~${costDay}đ/ngày\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `🏋️ Lịch tập hôm nay (${curDayLabel} - ${weeklyWorkoutPlan[currentSelectedDay]?.title || 'Nghỉ'}):\n` +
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
                const tds = Array.from(tr.querySelectorAll('td'));
                const dataTds = (tds.length > 5 && tds[0]?.querySelector('input[type="checkbox"]')) ? tds.slice(1) : tds;
                rows.push(dataTds.map(td => td.innerText.trim()));
            });

            const activeDaysList = (typeof getActiveWorkoutDays === 'function') ? getActiveWorkoutDays() : DAYS_OF_WEEK;
            rows.push([]);
            rows.push([`2. LICH TAP LUYEN (${activeDaysList.length} NGAY)`]);
            rows.push(["Thu/Ngay", "Buoi tap", "Bai tap", "Nhom co", "Sets", "Reps", "Ghi chu", "Nghi (s)"]);

            activeDaysList.forEach(d => {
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

