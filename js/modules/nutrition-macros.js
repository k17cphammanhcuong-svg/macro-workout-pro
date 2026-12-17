// =========================================================================
// MODULE: NUTRITION, BMR/TDEE/MACRO ENGINE, MEALS & SHOPPING LIST
// Tách từ js/app.js (v13.9.0) — Chia sẻ global scope với các module cốt lõi
// =========================================================================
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
                    <input type="number" step="500" value="${getFoodPriceSafe(key, 0)}" 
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

        let waterCupsDate = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : '';

        function ensureWaterCupsDateFresh() {
            const todayIso = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
            if (waterCupsDate && waterCupsDate !== todayIso) {
                waterCupsConsumed = 0;
            }
            waterCupsDate = todayIso;
            return todayIso;
        }

        function renderWaterCupsTracker(minLiters) {
            ensureWaterCupsDateFresh();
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
            ensureWaterCupsDateFresh();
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
            waterCupsDate = (typeof getTodayLocalISODate === 'function') ? getTodayLocalISODate() : new Date().toISOString().slice(0, 10);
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

        function evaluateMaleCalorieSafetyWarning({ gender, targetCal }) {
            const numericCal = Math.round(Number(targetCal) || 0);
            return {
                showWarning: String(gender || '').toLowerCase() === 'male' && numericCal > 0 && numericCal < 1500,
                thresholdKcal: 1500,
                currentKcal: numericCal
            };
        }

        function calculateMacroPercentages(proCals, fatCals, carbGrams) {
            const safeProCals = Math.max(0, Number(proCals) || 0);
            const safeFatCals = Math.max(0, Number(fatCals) || 0);
            const safeCarbGrams = Math.max(0, Number(carbGrams) || 0);
            if (safeCarbGrams <= 0) {
                const pfSum = safeProCals + safeFatCals;
                if (pfSum <= 0) return { proPct: 0, fatPct: 0, carbPct: 0 };
                const proPct = Math.max(0, Math.min(100, Math.round((safeProCals / pfSum) * 100)));
                const fatPct = Math.max(0, 100 - proPct);
                return { proPct, fatPct, carbPct: 0 };
            }
            const safeCarbCals = safeCarbGrams * 4;
            const totalCals = Math.max(1, safeProCals + safeFatCals + safeCarbCals);
            const proPct = Math.max(0, Math.min(100, Math.round((safeProCals / totalCals) * 100)));
            const fatPct = Math.max(0, Math.min(100 - proPct, Math.round((safeFatCals / totalCals) * 100)));
            const carbPct = Math.max(0, 100 - proPct - fatPct);
            return { proPct, fatPct, carbPct };
        }

        function calculateWeightGoalProjection({ weight, targetWeight, tdee, goal, plateauAdj = 0 }) {
            const w = Number(weight) || 0;
            const tw = Number(targetWeight) || w;
            const weightDiff = +(tw - w).toFixed(1);
            const safeTdee = Math.max(0, Math.round(Number(tdee) || 0));
            const safeGoal = Number(goal) || 0;
            const safePlateau = Number(plateauAdj) || 0;
            const intendedDailyDelta = safeGoal + safePlateau;
            const rawAvgTargetCal = safeTdee + intendedDailyDelta;
            const effectiveAvgCal = Math.max(1200, rawAvgTargetCal);
            const actualDailyDelta = effectiveAvgCal - safeTdee;
            const hitCalorieFloor = rawAvgTargetCal < 1200;
            const floorSlowedDeficit = hitCalorieFloor && intendedDailyDelta < 0 && actualDailyDelta > intendedDailyDelta;
            const dailyCalDiff = Math.abs(actualDailyDelta);
            const directionMismatch = (weightDiff > 0 && actualDailyDelta < 0) || (weightDiff < 0 && actualDailyDelta > 0);
            const estWeeks = (Math.abs(weightDiff) >= 0.2 && dailyCalDiff >= 10 && !directionMismatch)
                ? Math.max(1, Math.round((Math.abs(weightDiff) * 7700) / (dailyCalDiff * 7)))
                : null;
            const ratePerWeek = dailyCalDiff >= 10
                ? ((dailyCalDiff * 7) / 7700).toFixed(2)
                : '0.00';

            return {
                weightDiff,
                intendedDailyDelta,
                rawAvgTargetCal,
                effectiveAvgCal,
                actualDailyDelta,
                dailyCalDiff,
                hitCalorieFloor,
                floorSlowedDeficit,
                directionMismatch,
                estWeeks,
                ratePerWeek
            };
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

            const goalProj = calculateWeightGoalProjection({
                weight,
                targetWeight,
                tdee,
                goal,
                plateauAdj
            });
            const { weightDiff, effectiveAvgCal, actualDailyDelta, dailyCalDiff, hitCalorieFloor, floorSlowedDeficit, directionMismatch, estWeeks, ratePerWeek } = goalProj;

            let goalTextHtml = '';
            if (Math.abs(weightDiff) < 0.2) {
                goalTextHtml = `✅ Đang ở mức <strong>Cân nặng mục tiêu (${targetWeight} kg)</strong>. Chế độ: <strong>Giữ cân / Recomp</strong>.`;
            } else if (dailyCalDiff < 10) {
                const actionText = weightDiff > 0 ? `Tăng thêm <strong class="text-zinc-900">+${weightDiff} kg</strong>` : `Giảm đi <strong class="text-zinc-900">${weightDiff} kg</strong>`;
                if (floorSlowedDeficit) {
                    goalTextHtml = `📌 Đích mong muốn: ${actionText} (Hiện tại: <strong>${weight}kg</strong> ➔ Đích: <strong>${targetWeight}kg</strong>).<br><span class="text-amber-700 font-semibold">🛡️ Đã chạm sàn an toàn 1.200 kcal/ngày (TDEE hiện tại ~${tdee.toLocaleString()} kcal nên không thể cắt sâu hơn). Hãy tăng vận động (NEAT/Cardio) thay vì giảm dưới 1.200 kcal.</span>`;
                } else {
                    goalTextHtml = `📌 Đích mong muốn: ${actionText} (Hiện tại: <strong>${weight}kg</strong> ➔ Đích: <strong>${targetWeight}kg</strong>).<br>⚖️ Mức calo thực áp dụng đang ngang <strong>Giữ cân (0 kcal/ngày)</strong> — hãy chọn mức thâm hụt hoặc dư thừa calo nếu muốn tính thời gian đạt đích.`;
                }
            } else {
                const actionText = weightDiff > 0 ? `Tăng thêm <strong class="text-zinc-900">+${weightDiff} kg</strong>` : `Giảm đi <strong class="text-zinc-900">${weightDiff} kg</strong>`;
                const deltaSign = actualDailyDelta > 0 ? '+' : '';
                goalTextHtml = directionMismatch
                    ? `⚠️ Lệch hướng mục tiêu: Cân đích cần ${actionText} nhưng mức calo thực áp dụng đang là <strong>${deltaSign}${actualDailyDelta} kcal/ngày</strong>.`
                    : `📌 Lộ trình: ${actionText} (Hiện tại: <strong>${weight}kg</strong> ➔ Đích: <strong>${targetWeight}kg</strong>).<br>⏱️ Chênh lệch thực tế <strong>${deltaSign}${actualDailyDelta} kcal/ngày</strong> (~<strong>${ratePerWeek} kg/tuần</strong>) ➔ Dự kiến hoàn thành sau <strong>~${estWeeks} tuần</strong>.`;
                if (floorSlowedDeficit) {
                    const intendedSign = (goal + plateauAdj) > 0 ? '+' : '';
                    goalTextHtml += `<br><span class="text-amber-700 font-semibold">🛡️ Đã chạm sàn an toàn 1.200 kcal/ngày (thâm hụt thực tế ${deltaSign}${actualDailyDelta} kcal/ngày thay vì ${intendedSign}${goal + plateauAdj} kcal/ngày), nên tốc độ giảm cân chậm và an toàn hơn so với mục tiêu gốc.</span>`;
                }
            }

            const maleSafetyAlert = (typeof evaluateMaleCalorieSafetyWarning === 'function')
                ? evaluateMaleCalorieSafetyWarning({ gender, targetCal })
                : { showWarning: gender === 'male' && targetCal < 1500, thresholdKcal: 1500, currentKcal: targetCal };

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

            const { proPct, fatPct, carbPct } = calculateMacroPercentages(proCals, fatCals, carbGrams);

            if (isMacroCalOverflow) {
                goalTextHtml += `<br><span class="text-orange-700 font-bold">⚠️ Đạm + Béo (${(proCals + fatCals).toLocaleString()} kcal) đang vượt mục tiêu ${targetCal.toLocaleString()} kcal (Tinh bột = 0g). Hãy hạ nhẹ g/kg Đạm hoặc Béo để cân bằng quỹ calo.</span>`;
            }
            document.getElementById('weightGoalSummary').innerHTML = goalTextHtml;
            document.getElementById('progressGoalSummaryBox').innerHTML = goalTextHtml;

            const maleAlertBox = document.getElementById('maleCalorieSafetyAlert');
            if (maleAlertBox) {
                if (maleSafetyAlert.showWarning) {
                    maleAlertBox.classList.remove('hidden');
                    const kcalValEl = document.getElementById('maleCalorieSafetyAlertValue');
                    if (kcalValEl) kcalValEl.innerText = `${maleSafetyAlert.currentKcal.toLocaleString('vi-VN')} kcal`;
                } else {
                    maleAlertBox.classList.add('hidden');
                }
            }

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

            document.getElementById('builderCarbTarget').innerText = socialDed.hasSocialMeal ? `${compensatedCarbGrams} (Đã trừ ${socialDed.carb}g ăn ngoài)` : carbGrams;
            const netStarchCarbs = Math.max(0, compensatedCarbGrams - vegCarbs);

            const carb1Key = document.getElementById('carbSource1').value;
            const carb2Key = document.getElementById('carbSource2').value;

            let cRatio1 = 0.7, cRatio2 = 0.3;
            if (carb1Key !== 'none' && carb2Key === 'none') { cRatio1 = 1.0; cRatio2 = 0; }
            else if (carb1Key === 'none' && carb2Key !== 'none') { cRatio1 = 0; cRatio2 = 1.0; }
            else if (carb1Key === 'none' && carb2Key === 'none') { cRatio1 = 0; cRatio2 = 0; }

            const defaultCarbObj = { name: 'Không dùng', carb: 25, pro: 0, fat: 0, defaultPrice: 15000 };
            const hasValidCarb1 = !!(carb1Key && carb1Key !== 'none' && FOOD_DB[carb1Key]);
            const hasValidCarb2 = !!(carb2Key && carb2Key !== 'none' && FOOD_DB[carb2Key]);
            const carb1Obj = hasValidCarb1 ? getFoodDbItemSafe(carb1Key, defaultCarbObj) : { ...defaultCarbObj, carb: 1, pro: 0, fat: 0 };
            const carb2Obj = hasValidCarb2 ? getFoodDbItemSafe(carb2Key, defaultCarbObj) : { ...defaultCarbObj, carb: 1, pro: 0, fat: 0 };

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

            // Khấu trừ Đạm ẩn & Béo ẩn từ 2 nguồn tinh bột để tổng Calo thực đơn khớp sát targetCal
            const carbHiddenProRaw =
                (hasValidCarb1 ? (carb1Grams / 100) * (Number(carb1Obj.pro) || 0) : 0) +
                (hasValidCarb2 ? (carb2Grams / 100) * (Number(carb2Obj.pro) || 0) : 0);
            const carbHiddenFatRaw =
                (hasValidCarb1 ? (carb1Grams / 100) * (Number(carb1Obj.fat) || 0) : 0) +
                (hasValidCarb2 ? (carb2Grams / 100) * (Number(carb2Obj.fat) || 0) : 0);
            const carbHiddenPro = Math.max(0, Math.round(carbHiddenProRaw));
            const carbHiddenFat = Math.max(0, Math.round(carbHiddenFatRaw));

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
            const remainProForMeat = Math.max(0, compensatedProGrams - fixedPro - carbHiddenProRaw);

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

            const naturalFat = Math.round(
                (wholeEggs * FOOD_DB.whole_egg.fat) +
                (wheyScoops * FOOD_DB.whey_scoop.fat) +
                subFatG +
                ((meat1Grams / 100) * (Number(meat1Obj.fat) || 0)) +
                ((meat2Grams / 100) * (Number(meat2Obj.fat) || 0)) +
                carbHiddenFatRaw
            );
            const fatSourceSelect = document.getElementById('fatSourceSelect').value;
            const addedFat = fatSourceSelect === 'none' ? 0 : Math.max(0, compensatedFatGrams - naturalFat);

            document.getElementById('naturalFatGrams').innerText = naturalFat;
            document.getElementById('addedFat').innerText = addedFat;

            // Ghi chú minh bạch lượng Đạm/Béo ẩn đã tự động khấu trừ từ tinh bột
            const foodStepCard1 = document.getElementById('foodStepCard_1');
            if (foodStepCard1 && typeof document.createElement === 'function') {
                let hiddenNoteEl = document.getElementById('carbHiddenMacroNote');
                if (!hiddenNoteEl && typeof foodStepCard1.appendChild === 'function') {
                    hiddenNoteEl = document.createElement('div');
                    hiddenNoteEl.id = 'carbHiddenMacroNote';
                    hiddenNoteEl.className = 'text-[11px] text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5';
                    foodStepCard1.appendChild(hiddenNoteEl);
                }
                if (hiddenNoteEl) {
                    if (carbHiddenPro > 0 || carbHiddenFat > 0) {
                        hiddenNoteEl.classList.remove('hidden');
                        hiddenNoteEl.innerHTML = `ℹ️ <strong>Tự động khấu trừ macro ẩn từ tinh bột:</strong> Đã trừ <strong>${carbHiddenPro}g Đạm</strong>${carbHiddenFat > 0 ? ` và cộng <strong>${carbHiddenFat}g Béo tự nhiên</strong>` : ''} từ nguồn tinh bột để tổng Calo thực đơn khớp sát <strong>${targetCal.toLocaleString()} kcal</strong>.`;
                    } else {
                        hiddenNoteEl.classList.add('hidden');
                        hiddenNoteEl.innerHTML = '';
                    }
                }
            }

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
                effectiveAvgCal,
                actualDailyDelta,
                hitCalorieFloor,
                estWeeks,
                ratePerWeek,
                proGrams,
                carbGrams,
                fatGrams,
                proPct,
                fatPct,
                carbPct,
                carbHiddenPro,
                carbHiddenFat,
                naturalFat,
                remainProForMeat: Math.round(remainProForMeat),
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
                const safeShopKeyJs = escapeJsAttrArg(shopKey);
                tr.innerHTML = `
                    <td class="py-2 px-1.5 text-center no-print">
                        <input type="checkbox" ${isBought ? 'checked' : ''} onchange="toggleShoppingCheckItem('${safeShopKeyJs}')" class="w-4 h-4 accent-orange-600 rounded cursor-pointer" title="Tích khi đã mua món này">
                    </td>
                    <td class="py-2 px-2 text-slate-500 font-medium">${escapeHtml(item.group)}</td>
                    <td class="py-2 px-2 text-slate-800 font-bold shop-item-label">${escapeHtml(item.label)}</td>
                    <td class="py-2 px-2 text-center font-semibold text-black bg-zinc-50 shop-item-label">${escapeHtml(item.weekQty)}</td>
                    <td class="py-2 px-2 text-right text-slate-500">${escapeHtml(item.unitPrice)}</td>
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
            if (typeof renderCustomMealPresetsUI === 'function') {
                renderCustomMealPresetsUI();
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
            const socialPartySlotIdx = !socialDed.hasSocialMeal
                ? -1
                : (socialTargetSlot === 'lunch' ? Math.min(1, mealConfigs.length - 1) : (mealConfigs.length - 1));

            if (socialPartySlotIdx >= 0 && mealConfigs.length > 1) {
                const isDinnerSlot = socialTargetSlot !== 'lunch';
                let sumP = 0, sumC = 0, sumF = 0, sumV = 0;
                mealConfigs.forEach((mc, mIdx) => {
                    if (mIdx !== socialPartySlotIdx) {
                        sumP += mc.pShare;
                        sumC += mc.cShare;
                        sumF += mc.fShare;
                        sumV += mc.vShare;
                    }
                });
                const nonPartyCount = Math.max(1, mealConfigs.length - 1);
                mealConfigs.forEach((mc, mIdx) => {
                    if (mIdx !== socialPartySlotIdx) {
                        mc.pShare = sumP > 0 ? (mc.pShare / sumP) : (1 / nonPartyCount);
                        mc.cShare = sumC > 0 ? (mc.cShare / sumC) : (1 / nonPartyCount);
                        mc.fShare = sumF > 0 ? (mc.fShare / sumF) : (1 / nonPartyCount);
                        mc.vShare = sumV > 0 ? (mc.vShare / sumV) : (1 / nonPartyCount);
                        mc.tag = isDinnerSlot
                            ? 'Dành bụng tối: Đã bù trừ Macro phần còn lại'
                            : 'Dành bụng trưa: Đã bù trừ Macro phần còn lại';
                    } else {
                        mc.pShare = 0;
                        mc.cShare = 0;
                        mc.fShare = 0;
                        mc.vShare = 0;
                        mc.title = isDinnerSlot
                            ? `🍻 Bữa ${mIdx + 1} • Đi Nhậu / Tiệc Tùng Tối (Đã Bù Trừ)`
                            : `☀️ Bữa ${mIdx + 1} • Liên Hoan / Ăn Ngoài Trưa (Đã Bù Trừ)`;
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
                const isSocialPartyCard = (socialPartySlotIdx >= 0 && idx === socialPartySlotIdx);
                const mPro = isSocialPartyCard ? Math.round(socialDed.pro || 0) : Math.round(ctx.proGrams * mc.pShare);
                const mCarb = isSocialPartyCard ? Math.round(socialDed.carb || 0) : Math.round(ctx.carbGrams * mc.cShare);
                const mFat = isSocialPartyCard ? Math.round(socialDed.fat || 0) : Math.round(ctx.fatGrams * mc.fShare);
                const mCal = isSocialPartyCard ? Math.round(socialDed.cal || ((mPro * 4) + (mCarb * 4) + (mFat * 9))) : ((mPro * 4) + (mCarb * 4) + (mFat * 9));
                const curSwap = mealSwaps[idx] || {};
                let mealDefaultProteinKey = null;
                let mealDefaultCarbKey = null;
                let mealActualProteinKey = null;

                const items = [];
                const householdFormulaParts = [];

                if (isSocialPartyCard) {
                    const partyLabel = socialTargetSlot === 'lunch' ? 'tiệc trưa' : 'tiệc tối';
                    items.push(`🍻 <strong>${escapeHtmlVi(socialDed.names.join(' + '))}</strong> (~${mCal} kcal | P:${mPro}g • C:${mCarb}g • F:${mFat}g)`);
                    items.push(`💡 <em>Nhờ các bữa còn lại đã tự động cân đối lại Macro ngày, bạn có thể tự tin tham gia ${partyLabel} mà không lo vượt Calo!</em>`);
                }

                // Phân bổ trứng vào bữa sáng và Whey vào bữa tập
                const hasBreakfastEggs = !isSocialPartyCard && idx === 0 && (ctx.wholeEggs > 0 || ctx.eggWhites > 0);
                if (hasBreakfastEggs) {
                    const eggParts = [];
                    if (ctx.wholeEggs > 0) eggParts.push(`${ctx.wholeEggs} trứng nguyên quả`);
                    if (ctx.eggWhites > 0) eggParts.push(`${ctx.eggWhites} lòng trắng`);
                    items.push(`🥚 <strong>${eggParts.join(' + ')}</strong>`);
                }

                const isWorkoutMeal = !isSocialPartyCard && (mc.title.includes('tập') || (idx === mealConfigs.length - 2 && mealsCount >= 4));
                const slotSupplements = getSupplementsForMealSlot(idx, mealConfigs.length, isWorkoutMeal, timingMode, ctx.wheyScoops);
                if (isWorkoutMeal && ctx.wheyScoops > 0 && !hasWheySuppTag) {
                    items.push(`🥤 <strong>${ctx.wheyScoops} muỗng Whey Protein</strong>`);
                }

                // Phân bổ thịt/cá vào các bữa (hỗ trợ C4 Đổi món 1 chạm giữ nguyên Đạm)
                if (!isSocialPartyCard && totalMeatRaw > 0) {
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
                            items.push(`🥩 <strong>${mealMeatRaw}g sống</strong> (~${cookedG}g chín) ${escapeHtmlVi(primaryMeatObj.name || '')}${swapBadgeP}`);
                        }
                    }
                }

                if (!isSocialPartyCard && idx === mealConfigs.length - 1 && ctx.subFixedKey && ctx.subFixedWeight > 0) {
                    const subFoodName = FOOD_DB[ctx.subFixedKey]?.name || ctx.subFixedKey;
                    if (isHouseholdPortionMode) {
                        items.push(formatHouseholdPortion(ctx.subFixedKey, ctx.subFixedWeight, { detailedHtml: true }));
                    } else {
                        items.push(`🧀 <strong>${ctx.subFixedWeight}g ${escapeHtmlVi(subFoodName || '')}</strong>`);
                    }
                }

                // Phân bổ Tinh bột (hỗ trợ C4 Đổi món 1 chạm giữ nguyên Carb)
                if (!isSocialPartyCard && totalCarbG > 0) {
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
                            items.push(`🍚 <strong>${mealCarbFoodG}g ${escapeHtmlVi(chosenCarbObj.name || '')}</strong>${swapBadgeC}`);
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
                            items.push(`🥦 <strong>${mealVegG}g ${escapeHtmlVi(chosenVegName || '')}</strong>`);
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
                    dishSuggestion: isSocialPartyCard ? null : dishSuggestion,
                    supplements: slotSupplements.map(s => ({ key: s.key, displayLabel: s.displayLabel, timingLabel: s.timingLabel, badgeClass: s.badgeClass })),
                    items: [...items]
                });

                const zaloHeaderLine = `${mc.title} (~${mCal} kcal | ${mPro}P-${mCarb}C-${mFat}F):`;
                const zaloDishLine = (isFriendlyMealMode && dishSuggestion && !isSocialPartyCard) ? `\n   🍽️ Gợi ý món: ${dishSuggestion.dish}` : '';
                const zaloHhLine = (isHouseholdPortionMode && householdSummaryLine) ? `\n   ✋ Ước lượng nhanh: ${householdSummaryLine}` : '';
                const zaloSuppLine = slotSupplements.length > 0
                    ? `\n   💊 Bổ sung tùy chọn: ${slotSupplements.map(s => `${s.displayLabel} (${s.timingLabel})`).join(' + ')}`
                    : '';
                zaloLines.push(zaloHeaderLine + zaloDishLine + zaloHhLine + `\n   • ` + items.map(x => x.replace(/<[^>]+>/g, '')).join('\n   • ') + zaloSuppLine);

                const isMealDone = checkedMeals.includes(idx);

                const hasActiveSwap = !!(curSwap.proteinKey || curSwap.carbKey);
                const isSwapOpen = window._openMealSwapIdx === idx;
                const activePKey = curSwap.proteinKey || mealDefaultProteinKey || 'chicken_breast';
                const activeCKey = curSwap.carbKey || mealDefaultCarbKey || 'white_rice';

                const dishSuggestionBoxHtml = (isFriendlyMealMode && dishSuggestion && !isSocialPartyCard) ? `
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
        // v13.13.0: THẺ "BỮA ĂN HAY DÙNG" (1-TAP MEAL PRESETS — TỐI ĐA 8 COMBO)
        // Đồng bộ theo từng hồ sơ (localStorage + IndexedDB + Firebase Cloud)
        // =========================================================================
        const CUSTOM_MEAL_PRESETS_DRAFT_STORAGE_KEY = 'macro_custom_meal_presets_draft_v1';
        let currentCustomMealPresets = [];
        let activeCustomMealPresetId = '';
        let _customMealPresetsCloudTimer = null;

        function _escapePresetAttrHtml(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function _normalizePresetsSafe(rawList) {
            if (typeof normalizeCustomMealPresets === 'function') {
                return normalizeCustomMealPresets(rawList);
            }
            return Array.isArray(rawList) ? rawList.slice(0, 8) : [];
        }

        function loadDraftCustomMealPresets() {
            if (typeof localStorage === 'undefined') return [];
            try {
                const raw = localStorage.getItem(CUSTOM_MEAL_PRESETS_DRAFT_STORAGE_KEY);
                if (!raw) return [];
                return _normalizePresetsSafe(JSON.parse(raw));
            } catch (_e) {
                return [];
            }
        }

        function saveDraftCustomMealPresets(list) {
            if (typeof localStorage === 'undefined') return;
            try {
                localStorage.setItem(CUSTOM_MEAL_PRESETS_DRAFT_STORAGE_KEY, JSON.stringify(_normalizePresetsSafe(list)));
            } catch (_e) {}
        }

        function getCurrentCustomMealPresets() {
            return JSON.parse(JSON.stringify(_normalizePresetsSafe(currentCustomMealPresets)));
        }

        function setCurrentCustomMealPresets(rawList, { render = true } = {}) {
            currentCustomMealPresets = _normalizePresetsSafe(rawList);
            syncActiveCustomMealPresetFromForm();
            if (render) renderCustomMealPresetsUI();
            return getCurrentCustomMealPresets();
        }

        function captureCurrentMealPresetConfigFromForm() {
            const getVal = (id, fallback = '') => {
                const el = document.getElementById(id);
                return (el && el.value !== undefined && el.value !== null) ? String(el.value) : String(fallback);
            };
            return {
                dayType: getVal('dayType', 'normal'),
                mealsCount: getVal('mealsCount', '4'),
                customWholeEggs: getVal('customWholeEggs', '2'),
                customEggWhites: getVal('customEggWhites', '4'),
                customWhey: getVal('customWhey', '0'),
                subProteinFixed: getVal('subProteinFixed', 'none'),
                meatSource1: getVal('meatSource1', 'chicken_breast'),
                meatSource2: getVal('meatSource2', 'none'),
                meatSplitRatio: getVal('meatSplitRatio', '50'),
                carbSource1: getVal('carbSource1', 'white_rice'),
                carbSource2: getVal('carbSource2', 'none'),
                veggieTotalSelect: getVal('veggieTotalSelect', '400'),
                vegSource1: getVal('vegSource1', 'broccoli'),
                vegSource2: getVal('vegSource2', 'cucumber'),
                fatSourceSelect: getVal('fatSourceSelect', 'good_fat')
            };
        }

        function isMealPresetConfigMatchingCurrentForm(cfg) {
            if (!cfg || typeof cfg !== 'object') return false;
            const cur = captureCurrentMealPresetConfigFromForm();
            const keys = (typeof CUSTOM_MEAL_PRESET_CONFIG_KEYS !== 'undefined' && Array.isArray(CUSTOM_MEAL_PRESET_CONFIG_KEYS))
                ? CUSTOM_MEAL_PRESET_CONFIG_KEYS
                : Object.keys(cur);
            return keys.every((k) => {
                if (cfg[k] === undefined) return true;
                return String(cur[k]) === String(cfg[k]);
            });
        }

        function syncActiveCustomMealPresetFromForm() {
            const list = Array.isArray(currentCustomMealPresets) ? currentCustomMealPresets : [];
            const matched = list.find((p) => p && isMealPresetConfigMatchingCurrentForm(p.config));
            activeCustomMealPresetId = matched ? matched.id : '';
            return activeCustomMealPresetId;
        }

        function _shortFoodLabelForPreset(foodKey) {
            if (!foodKey || foodKey === 'none') return '';
            const item = (typeof getFoodDbItemSafe === 'function')
                ? getFoodDbItemSafe(foodKey)
                : ((typeof FOOD_DB === 'object' && FOOD_DB) ? FOOD_DB[foodKey] : null);
            const rawName = item && item.name ? String(item.name) : String(foodKey);
            return rawName.split('(')[0].split('/')[0].trim();
        }

        function inferMealPresetIcon(cfg) {
            const m1 = String(cfg?.meatSource1 || '').toLowerCase();
            if (m1.includes('chicken') || m1.includes('duck')) return '🍗';
            if (m1.includes('beef') || m1.includes('pork')) return '🥩';
            if (m1.includes('salmon') || m1.includes('tilapia') || m1.includes('basa') || m1.includes('tuna') || m1.includes('fish')) return '🐟';
            if (m1.includes('shrimp') || m1.includes('squid')) return '🦐';
            if (m1 === 'none' && (Number(cfg?.customWholeEggs) > 0 || Number(cfg?.customEggWhites) > 0)) return '🥚';
            if (cfg?.dayType === 'rest') return '🥗';
            if (cfg?.dayType === 'training') return '⚡';
            return '🍽️';
        }

        function buildSuggestedMealPresetName(cfg) {
            const dayPrefix = cfg?.dayType === 'training'
                ? 'Ngày tập'
                : (cfg?.dayType === 'rest' ? 'Ngày nghỉ' : 'Thực đơn');
            const parts = [];
            const m1 = _shortFoodLabelForPreset(cfg?.meatSource1);
            const c1 = _shortFoodLabelForPreset(cfg?.carbSource1);
            const v1 = _shortFoodLabelForPreset(cfg?.vegSource1);
            if (m1) parts.push(m1);
            if (c1) parts.push(c1);
            else if (v1) parts.push(v1);
            if (Number(cfg?.customWholeEggs) > 0 && parts.length < 3) parts.push('Trứng');
            const summary = parts.length > 0 ? parts.join(' + ') : `${cfg?.mealsCount || 4} bữa`;
            return `${dayPrefix}: ${summary}`.slice(0, 40);
        }

        function buildMealPresetCompactMeta(cfg) {
            const dayTag = cfg?.dayType === 'training'
                ? 'Ngày tập'
                : (cfg?.dayType === 'rest' ? 'Ngày nghỉ' : 'Tiêu chuẩn');
            const meals = `${cfg?.mealsCount || 4} bữa`;
            const m1 = _shortFoodLabelForPreset(cfg?.meatSource1);
            const c1 = _shortFoodLabelForPreset(cfg?.carbSource1);
            const extras = [m1, c1].filter(Boolean);
            return `${dayTag} • ${meals}${extras.length ? ' • ' + extras.join(' + ') : ''}`;
        }

        function persistCustomMealPresetsToActiveProfileAndCloud() {
            const cleanList = getCurrentCustomMealPresets();
            saveDraftCustomMealPresets(cleanList);
            if (typeof saveWorkingDraftToLocal === 'function') {
                try { saveWorkingDraftToLocal(); } catch (_e) {}
            }

            const cName = (document.getElementById('clientName')?.value || '').trim()
                || (typeof currentActiveProfileName !== 'undefined' ? String(currentActiveProfileName || '').trim() : '');
            if (!cName || typeof getProfiles !== 'function' || typeof saveProfilesSafe !== 'function') return;

            const profiles = getProfiles();
            const prevProf = profiles[cName];
            if (!prevProf) return;
            if (typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(prevProf, cName)) return;

            const updated = (typeof stampChangedProfileSections === 'function')
                ? stampChangedProfileSections(prevProf, { ...prevProf, customMealPresets: cleanList }, ['nutrition'])
                : { ...prevProf, customMealPresets: cleanList, nutritionUpdatedAt: Date.now(), updatedAt: new Date().toISOString() };

            profiles[cName] = (typeof normalizeProfileSchema === 'function') ? normalizeProfileSchema(updated, cName) : updated;
            saveProfilesSafe(profiles);

            if (_customMealPresetsCloudTimer) clearTimeout(_customMealPresetsCloudTimer);
            _customMealPresetsCloudTimer = setTimeout(() => {
                _customMealPresetsCloudTimer = null;
                if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pushAllDataToCloud === 'function' && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
                    pushAllDataToCloud(false, {
                        onlyCurrentProfile: true,
                        clientName: cName,
                        changedSections: ['nutrition']
                    }).catch(() => {});
                }
            }, 1500);
        }

        function saveCurrentConfigAsCustomMealPreset(rawName, customIcon) {
            const maxLimit = (typeof MAX_CUSTOM_MEAL_PRESETS === 'number') ? MAX_CUSTOM_MEAL_PRESETS : 8;
            if (!Array.isArray(currentCustomMealPresets)) currentCustomMealPresets = [];
            if (currentCustomMealPresets.length >= maxLimit) {
                if (typeof showToastNotification === 'function') {
                    showToastNotification(`⚠️ Đã đạt tối đa ${maxLimit} bữa ăn hay dùng! Hãy xóa bớt hoặc bấm 🔄 cập nhật vào 1 thẻ sẵn có.`, '⚠️');
                }
                return null;
            }
            const cleanName = String(rawName || '').trim().slice(0, 40);
            if (!cleanName) {
                if (typeof showToastNotification === 'function') {
                    showToastNotification('⚠️ Vui lòng nhập tên cho combo bữa ăn!', '⚠️');
                }
                return null;
            }
            const cfg = captureCurrentMealPresetConfigFromForm();
            const icon = (customIcon && String(customIcon).trim())
                ? Array.from(String(customIcon).trim()).slice(0, 4).join('')
                : inferMealPresetIcon(cfg);
            const nowTs = Date.now();
            const newPreset = {
                id: `preset_${nowTs}`,
                name: cleanName,
                icon,
                updatedAt: nowTs,
                config: cfg
            };
            // Bảo đảm id duy nhất nếu tạo liên tiếp trong cùng millisecond
            while (currentCustomMealPresets.some((p) => p.id === newPreset.id)) {
                newPreset.id = `preset_${nowTs}_${Math.floor(Math.random() * 1000)}`;
            }
            currentCustomMealPresets = _normalizePresetsSafe([newPreset, ...currentCustomMealPresets]);
            activeCustomMealPresetId = newPreset.id;
            persistCustomMealPresetsToActiveProfileAndCloud();
            renderCustomMealPresetsUI();
            if (typeof showToastNotification === 'function') {
                showToastNotification(`${newPreset.icon} Đã lưu "${newPreset.name}" vào Bữa ăn hay dùng!`, '⭐');
            }
            return newPreset;
        }

        function openSaveCustomMealPresetPrompt() {
            const maxLimit = (typeof MAX_CUSTOM_MEAL_PRESETS === 'number') ? MAX_CUSTOM_MEAL_PRESETS : 8;
            if (Array.isArray(currentCustomMealPresets) && currentCustomMealPresets.length >= maxLimit) {
                if (typeof showToastNotification === 'function') {
                    showToastNotification(`⚠️ Đã đủ ${maxLimit}/${maxLimit} bữa ăn hay dùng! Hãy xóa bớt hoặc bấm 🔄 để cập nhật đè lên thẻ có sẵn.`, '⚠️');
                }
                return;
            }
            const cfg = captureCurrentMealPresetConfigFromForm();
            const suggested = buildSuggestedMealPresetName(cfg);
            const icon = inferMealPresetIcon(cfg);
            if (typeof openAppInputPromptModal === 'function') {
                openAppInputPromptModal({
                    title: `${icon} Lưu vào "Bữa ăn hay dùng" (${(currentCustomMealPresets?.length || 0) + 1}/${maxLimit})`,
                    desc: 'Đặt tên ngắn gọn (tối đa 40 ký tự) để lần sau áp dụng lại toàn bộ thực phẩm hiện tại chỉ bằng 1 chạm:',
                    defaultValue: suggested,
                    placeholder: 'VD: Ngày tập: Ức gà + Cơm + Trứng',
                    confirmText: '⭐ Lưu combo 1 chạm',
                    onConfirm: (val) => {
                        saveCurrentConfigAsCustomMealPreset(val, icon);
                    }
                });
            } else {
                saveCurrentConfigAsCustomMealPreset(suggested, icon);
            }
        }

        function applyCustomMealPresetById(presetId) {
            if (typeof hasPermission === 'function' && !hasPermission('editFoodSelection')) {
                if (typeof showToastNotification === 'function') {
                    showToastNotification('🔒 PT đã khóa quyền đổi thực phẩm cho tài khoản này!', '🔒');
                }
                return false;
            }
            const preset = (Array.isArray(currentCustomMealPresets) ? currentCustomMealPresets : [])
                .find((p) => p && p.id === presetId);
            if (!preset || !preset.config) return false;

            const cfg = preset.config;
            const applyField = (id, val) => {
                if (val === undefined || val === null) return;
                const el = document.getElementById(id);
                if (!el) return;
                const strVal = String(val);
                if (el.tagName === 'SELECT' && el.options && el.options.length > 0) {
                    const hasOpt = Array.from(el.options).some((o) => String(o.value) === strVal);
                    if (!hasOpt) return;
                }
                el.value = strVal;
            };

            const keys = (typeof CUSTOM_MEAL_PRESET_CONFIG_KEYS !== 'undefined' && Array.isArray(CUSTOM_MEAL_PRESET_CONFIG_KEYS))
                ? CUSTOM_MEAL_PRESET_CONFIG_KEYS
                : Object.keys(cfg);
            keys.forEach((k) => applyField(k, cfg[k]));

            if (typeof syncSupplementWheyFromInput === 'function') {
                try { syncSupplementWheyFromInput(); } catch (_e) {}
            }
            if (typeof saveMealQuickSwaps === 'function') {
                try { saveMealQuickSwaps({}); } catch (_e) {}
            }
            activeCustomMealPresetId = preset.id;

            if (typeof calculateAll === 'function') calculateAll();
            if (typeof saveWorkingDraftToLocal === 'function') {
                try { saveWorkingDraftToLocal(); } catch (_e) {}
            }
            // Đồng bộ cấu hình mới áp dụng lên hồ sơ hiện tại (nếu có quyền sửa hồ sơ hoặc học viên được phép đổi món)
            const cName = (document.getElementById('clientName')?.value || '').trim();
            if (cName && typeof getProfiles === 'function' && typeof saveProfilesSafe === 'function') {
                const profiles = getProfiles();
                const prevProf = profiles[cName];
                if (prevProf && (typeof canCurrentUserAccessProfile !== 'function' || canCurrentUserAccessProfile(prevProf, cName))) {
                    const nextNutritionPatch = { ...prevProf, ...cfg, customMealPresets: getCurrentCustomMealPresets() };
                    const updated = (typeof stampChangedProfileSections === 'function')
                        ? stampChangedProfileSections(prevProf, nextNutritionPatch, ['nutrition'])
                        : { ...nextNutritionPatch, nutritionUpdatedAt: Date.now(), updatedAt: new Date().toISOString() };
                    profiles[cName] = (typeof normalizeProfileSchema === 'function') ? normalizeProfileSchema(updated, cName) : updated;
                    saveProfilesSafe(profiles);
                }
            }

            renderCustomMealPresetsUI();
            if (typeof showToastNotification === 'function') {
                showToastNotification(`${preset.icon} Đã áp dụng 1 chạm: ${preset.name}!`, '⚡');
            }
            return true;
        }

        function renameCustomMealPresetById(presetId) {
            const idx = (Array.isArray(currentCustomMealPresets) ? currentCustomMealPresets : [])
                .findIndex((p) => p && p.id === presetId);
            if (idx < 0) return false;
            const target = currentCustomMealPresets[idx];
            if (typeof openAppInputPromptModal === 'function') {
                openAppInputPromptModal({
                    title: `✏️ Đổi tên combo "${target.name}"`,
                    desc: 'Nhập tên mới ngắn gọn (tối đa 40 ký tự):',
                    defaultValue: target.name,
                    placeholder: 'VD: Ngày nghỉ: Thịt lợn nạc + Súp lơ',
                    confirmText: '💾 Lưu tên mới',
                    onConfirm: (val) => {
                        const cleanName = String(val || '').trim().slice(0, 40);
                        if (!cleanName) return;
                        currentCustomMealPresets[idx] = {
                            ...currentCustomMealPresets[idx],
                            name: cleanName,
                            updatedAt: Date.now()
                        };
                        persistCustomMealPresetsToActiveProfileAndCloud();
                        renderCustomMealPresetsUI();
                        if (typeof showToastNotification === 'function') {
                            showToastNotification(`✏️ Đã đổi tên thành "${cleanName}"!`, '✅');
                        }
                    }
                });
                return true;
            }
            return false;
        }

        function overwriteCustomMealPresetById(presetId) {
            const idx = (Array.isArray(currentCustomMealPresets) ? currentCustomMealPresets : [])
                .findIndex((p) => p && p.id === presetId);
            if (idx < 0) return false;
            const cfg = captureCurrentMealPresetConfigFromForm();
            currentCustomMealPresets[idx] = {
                ...currentCustomMealPresets[idx],
                icon: inferMealPresetIcon(cfg),
                updatedAt: Date.now(),
                config: cfg
            };
            activeCustomMealPresetId = currentCustomMealPresets[idx].id;
            persistCustomMealPresetsToActiveProfileAndCloud();
            renderCustomMealPresetsUI();
            if (typeof showToastNotification === 'function') {
                showToastNotification(`🔄 Đã cập nhật "${currentCustomMealPresets[idx].name}" theo cấu hình thực phẩm hiện tại!`, '✅');
            }
            return true;
        }

        function deleteCustomMealPresetById(presetId) {
            const list = Array.isArray(currentCustomMealPresets) ? currentCustomMealPresets : [];
            const target = list.find((p) => p && p.id === presetId);
            if (!target) return false;
            currentCustomMealPresets = list.filter((p) => p && p.id !== presetId);
            if (activeCustomMealPresetId === presetId) activeCustomMealPresetId = '';
            persistCustomMealPresetsToActiveProfileAndCloud();
            renderCustomMealPresetsUI();
            if (typeof showToastNotification === 'function') {
                showToastNotification(`🗑️ Đã xóa combo "${target.name}" khỏi Bữa ăn hay dùng.`, '🗑️');
            }
            return true;
        }

        function renderCustomMealPresetsUI() {
            if (typeof document === 'undefined') return;
            const maxLimit = (typeof MAX_CUSTOM_MEAL_PRESETS === 'number') ? MAX_CUSTOM_MEAL_PRESETS : 8;
            const list = _normalizePresetsSafe(currentCustomMealPresets);
            currentCustomMealPresets = list;
            syncActiveCustomMealPresetFromForm();

            const countBadge = document.getElementById('customMealPresetsCountBadge');
            if (countBadge) {
                countBadge.textContent = `${list.length}/${maxLimit}`;
            }

            const saveBtn = document.getElementById('btnSaveCustomMealPreset');
            if (saveBtn) {
                const isFull = list.length >= maxLimit;
                saveBtn.className = isFull
                    ? 'px-3 py-1.5 bg-slate-200 text-slate-600 rounded-xl text-[11px] font-bold transition whitespace-nowrap'
                    : 'px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-[11px] font-extrabold transition shadow-xs whitespace-nowrap';
                saveBtn.title = isFull
                    ? `Đã đạt tối đa ${maxLimit} combo — hãy xóa bớt hoặc bấm 🔄 để cập nhật thẻ sẵn có`
                    : 'Lưu toàn bộ lựa chọn thực phẩm hiện tại thành 1 thẻ dùng lại nhanh';
            }

            const grid = document.getElementById('customMealPresetsGrid');
            const emptyBox = document.getElementById('customMealPresetsEmptyState');
            if (grid) {
                if (list.length === 0) {
                    grid.innerHTML = '';
                    grid.classList.add('hidden');
                    if (emptyBox) emptyBox.classList.remove('hidden');
                } else {
                    if (emptyBox) emptyBox.classList.add('hidden');
                    grid.classList.remove('hidden');
                    grid.innerHTML = list.map((preset) => {
                        const isActive = preset.id === activeCustomMealPresetId;
                        const safeId = _escapePresetAttrHtml(preset.id);
                        const safeName = _escapePresetAttrHtml(preset.name);
                        const safeIcon = _escapePresetAttrHtml(preset.icon || '🍽️');
                        const safeMeta = _escapePresetAttrHtml(buildMealPresetCompactMeta(preset.config));
                        return `
                            <div class="meal-preset-card ${isActive ? 'meal-preset-card-active' : ''}" data-custom-preset-id="${safeId}">
                                <button type="button" onclick="applyCustomMealPresetById('${safeId}')" class="w-full min-w-0 text-left flex items-start gap-2.5" aria-label="Áp dụng combo ${safeName}">
                                    <span class="w-8 h-8 rounded-xl ${isActive ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-800'} flex items-center justify-center text-base flex-shrink-0 mt-0.5">${safeIcon}</span>
                                    <span class="min-w-0 flex-1 block">
                                        <span class="block text-xs font-extrabold ${isActive ? 'text-orange-900' : 'text-slate-800'} truncate">${safeName}</span>
                                        <span class="block text-[11px] text-slate-500 truncate mt-0.5">${safeMeta}</span>
                                    </span>
                                </button>
                                <div class="flex items-center justify-between gap-2 pt-1.5 border-t ${isActive ? 'border-orange-200/80' : 'border-slate-100'}">
                                    <button type="button" onclick="applyCustomMealPresetById('${safeId}')" class="text-[10px] font-extrabold ${isActive ? 'text-orange-700' : 'text-slate-500 hover:text-orange-600'} transition">
                                        ${isActive ? '✓ Đang áp dụng' : '⚡ Chạm để áp dụng'}
                                    </button>
                                    <div class="flex items-center gap-1 flex-shrink-0">
                                        <button type="button" onclick="event.stopPropagation(); overwriteCustomMealPresetById('${safeId}')" class="meal-preset-icon-btn" title="Cập nhật thẻ này theo lựa chọn thực phẩm hiện tại" aria-label="Cập nhật combo ${safeName}">🔄</button>
                                        <button type="button" onclick="event.stopPropagation(); renameCustomMealPresetById('${safeId}')" class="meal-preset-icon-btn" title="Đổi tên combo" aria-label="Đổi tên combo ${safeName}">✏️</button>
                                        <button type="button" onclick="event.stopPropagation(); deleteCustomMealPresetById('${safeId}')" class="meal-preset-icon-btn meal-preset-icon-btn-danger" title="Xóa combo" aria-label="Xóa combo ${safeName}">✕</button>
                                    </div>
                                </div>
                            </div>
                        `;
                    }).join('');
                }
            }

            // Thanh 1-chạm gọn ngay trong tab "Thực đơn hôm nay" (tự hiện khi đã có ít nhất 1 combo đã lưu)
            const quickStrip = document.getElementById('todayQuickMealPresetsStrip');
            const quickBar = document.getElementById('todayQuickMealPresetsBar');
            if (quickStrip && quickBar) {
                if (list.length === 0) {
                    quickStrip.classList.add('hidden');
                    quickBar.innerHTML = '';
                } else {
                    quickStrip.classList.remove('hidden');
                    quickBar.innerHTML = list.map((preset) => {
                        const isActive = preset.id === activeCustomMealPresetId;
                        const safeId = _escapePresetAttrHtml(preset.id);
                        const safeName = _escapePresetAttrHtml(preset.name);
                        const safeIcon = _escapePresetAttrHtml(preset.icon || '🍽️');
                        return `
                            <button type="button" data-quick-preset-id="${safeId}" onclick="applyCustomMealPresetById('${safeId}')" class="px-2.5 py-1.5 rounded-xl text-[11px] transition flex items-center gap-1.5 ${isActive ? 'font-extrabold border border-orange-600 bg-orange-50 text-orange-700 shadow-2xs' : 'font-bold border border-slate-300 bg-white hover:bg-slate-100 text-slate-700'}">
                                <span>${safeIcon}</span>
                                <span class="truncate max-w-[170px]">${safeName}</span>
                            </button>
                        `;
                    }).join('');
                }
            }
        }

        function initCustomMealPresetsUI() {
            const cName = (document.getElementById('clientName')?.value || '').trim();
            if (cName && typeof getProfiles === 'function') {
                const prof = getProfiles()[cName];
                if (prof && Array.isArray(prof.customMealPresets)) {
                    setCurrentCustomMealPresets(prof.customMealPresets);
                    return;
                }
            }
            setCurrentCustomMealPresets(loadDraftCustomMealPresets());
        }


