// =========================================================================
// MACRO & WORKOUT PRO v12.0 — MODULE TAB 6 QUẢN TRỊ PT & BI ANALYTICS
// (PT Command Center, Ca dạy hôm nay, Roster & 6 Panel BI Dashboard)
// =========================================================================


    // =========================================================================
    // ENGINE QUẢN TRỊ ĐA HỌC VIÊN & PT COMMAND CENTER (v11.0)
    // =========================================================================
    function getScopedPtProfiles() {
        if (typeof getVisibleProfilesForCurrentUser === "function") return getVisibleProfilesForCurrentUser();
        return typeof getProfiles === "function" ? getProfiles() : {};
    }

    function getDaysSinceWorkoutDate(dateStr) {
        if (!dateStr) return 999;
        try {
            let d;
            if (dateStr.includes('-')) {
                d = new Date(dateStr + 'T00:00:00');
            } else if (dateStr.includes('/')) {
                const parts = dateStr.split(' ').pop().split('/');
                if (parts.length === 3) {
                    d = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
                }
            }
            if (!d || isNaN(d.getTime())) return 999;
            const now = new Date();
            const diffMs = now.getTime() - d.getTime();
            return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
        } catch (e) {
            return 999;
        }
    }

    function getPtAgendaSlotsSafe() {
        const raw = localStorage.getItem('macro_pt_agenda_slots_v11');
        if (!raw) {
            const profiles = getScopedPtProfiles();
            const names = Object.keys(profiles);
            if (names.length === 0) {
                return [];
            }
            const realSlots = names.slice(0, 3).map((clientName, idx) => {
                const p = profiles[clientName] || {};
                const wPlan = p.weeklyWorkoutPlan || {};
                const firstDayPlan = wPlan[p.currentSelectedDay || 0] || wPlan[0] || {};
                return {
                    id: 'slot_' + (idx + 1),
                    time: ['17:30', '18:45', '20:00'][idx] || '18:00',
                    clientName,
                    focusTopic: firstDayPlan.title || p.goal || 'Buổi tập 1-1',
                    note: p.injuryClinicalNotes || `Gói ${p.ptPackage?.usedSessions || 0}/${p.ptPackage?.totalSessions || 24} buổi`
                };
            });
            localStorage.setItem('macro_pt_agenda_slots_v11', JSON.stringify(realSlots));
            return realSlots;
        }
        try {
            return JSON.parse(raw) || [];
        } catch (e) {
            return [];
        }
    }

    function savePtAgendaSlotsSafe(slots) {
        localStorage.setItem('macro_pt_agenda_slots_v11', JSON.stringify(slots));
        renderPtAgendaSlotsUI();
    }

    function renderPtAgendaSlotsUI() {
        const container = document.getElementById('ptAgendaSlotsContainer');
        const badge = document.getElementById('ptAgendaCountBadge');
        if (!container) return;
        const slots = getPtAgendaSlotsSafe();
        if (badge) badge.innerText = `${slots.length} ca`;

        if (slots.length === 0) {
            container.innerHTML = `
                <div class="col-span-full p-4 bg-white rounded-xl border border-dashed border-slate-300 text-center text-slate-400">
                    Chưa có ca dạy nào được xếp hôm nay. Bấm "+ Thêm ca dạy hôm nay" để bắt đầu!
                </div>`;
            return;
        }

        container.innerHTML = slots.map(s => `
            <div class="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs hover:border-zinc-300 transition space-y-2 flex flex-col justify-between">
                <div>
                    <div class="flex items-center justify-between gap-1">
                        <span class="px-2 py-0.5 rounded-lg bg-zinc-100 text-black font-black text-xs">⏰ ${escapeHtmlVi(s.time)}</span>
                        <div class="flex items-center gap-1">
                            <button type="button" onclick="deletePtAgendaSlot('${s.id}')" class="text-slate-400 hover:text-zinc-900 text-xs p-1" title="Xóa ca này">🗑️</button>
                        </div>
                    </div>
                    <div class="mt-1.5 flex items-center gap-1.5">
                        <span class="text-sm font-extrabold text-slate-900 hover:text-zinc-900 cursor-pointer flex items-center gap-1" onclick="quickJumpToClientWorkout('${escapeHtmlVi(s.clientName)}')">
                            <span>👤</span> ${escapeHtmlVi(s.clientName)}
                        </span>
                    </div>
                    <div class="text-[11px] font-bold text-black mt-0.5">🎯 ${escapeHtmlVi(s.focusTopic || 'Tập theo giáo án')}</div>
                    ${s.note ? `<div class="text-[10px] text-slate-500 italic mt-0.5">📝 ${escapeHtmlVi(s.note)}</div>` : ''}
                </div>
                <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button type="button" onclick="quickJumpToClientWorkout('${escapeHtmlVi(s.clientName)}')" class="w-full py-1.5 bg-zinc-50 hover:bg-zinc-100 text-black font-extrabold rounded-lg text-[11px] transition flex items-center justify-center gap-1">
                        <span>🏋️ Mở lịch tập ngay</span>
                    </button>
                </div>
            </div>
        `).join('');
    }

    function openAddPtAgendaSlotModal() {
        const modal = document.getElementById('modalAddPtAgendaSlot');
        const sel = document.getElementById('agendaSlotClientSelect');
        const profiles = getScopedPtProfiles();
        const names = Object.keys(profiles);
        if (sel) {
            sel.innerHTML = '<option value="">-- Chọn từ danh sách học viên hiện có --</option>' +
                names.map(n => `<option value="${escapeHtmlVi(n)}">${escapeHtmlVi(n)}</option>`).join('');
        }
        if (modal) modal.classList.remove('hidden');
    }

    function closeAddPtAgendaSlotModal() {
        const modal = document.getElementById('modalAddPtAgendaSlot');
        if (modal) modal.classList.add('hidden');
    }

    function savePtAgendaSlot(e) {
        if (e) e.preventDefault();
        const time = (document.getElementById('agendaSlotTime')?.value || '').trim();
        const clientName = (document.getElementById('agendaSlotClientName')?.value || '').trim();
        const focusTopic = (document.getElementById('agendaSlotFocus')?.value || '').trim();
        const note = (document.getElementById('agendaSlotNote')?.value || '').trim();

        if (!time || !clientName) {
            showToastNotification('Vui lòng nhập khung giờ và tên học viên!', '⚠️');
            return;
        }

        const slots = getPtAgendaSlotsSafe();
        slots.push({
            id: 'slot_' + Date.now(),
            time,
            clientName,
            focusTopic,
            note
        });
        savePtAgendaSlotsSafe(slots);
        closeAddPtAgendaSlotModal();
        showToastNotification(`Đã thêm ca dạy của ${clientName} lúc ${time}!`, '🗓️');
    }

    function deletePtAgendaSlot(slotId) {
        let slots = getPtAgendaSlotsSafe();
        slots = slots.filter(s => s.id !== slotId);
        savePtAgendaSlotsSafe(slots);
        showToastNotification('Đã xóa ca dạy!', '🗑️');
    }

    function quickJumpToClientAgenda(name) {
        if (!name) return;
        const pList = document.getElementById('profileList');
        if (pList) {
            pList.value = name;
            if (typeof loadSelectedProfile === 'function') loadSelectedProfile();
        }
    }

    function quickJumpToClientWorkout(name) {
        if (!name) return;
        quickJumpToClientAgenda(name);
        if (typeof switchMainTab === 'function') switchMainTab('workout');
        if (typeof switchSubTab === 'function') switchSubTab('workout', 'w1');
        showToastNotification(`Đã nạp hồ sơ & mở Lịch tập của ${name}!`, '🏋️');
    }

    function openQuickCoachNoteModal(clientName) {
        const modal = document.getElementById('modalQuickCoachNote');
        const targetInput = document.getElementById('quickCoachNoteTargetClient');
        const contentInput = document.getElementById('quickCoachNoteContent');
        if (!modal || !targetInput || !contentInput) return;

        targetInput.value = clientName;
        const profiles = getScopedPtProfiles();
        const p = profiles[clientName] || {};
        contentInput.value = p.coachReviewNote || '';
        modal.classList.remove('hidden');
    }

    function closeQuickCoachNoteModal() {
        const modal = document.getElementById('modalQuickCoachNote');
        if (modal) modal.classList.add('hidden');
    }

    function saveQuickCoachNote() {
        const targetClient = document.getElementById('quickCoachNoteTargetClient')?.value.trim();
        const noteText = document.getElementById('quickCoachNoteContent')?.value.trim();
        if (!targetClient) return;

        const profiles = typeof getProfiles === 'function' ? getProfiles() : {};
        if (profiles[targetClient]) {
            if (typeof canCurrentUserAccessProfile === 'function' && !canCurrentUserAccessProfile(profiles[targetClient], targetClient)) {
                if (typeof showToastNotification === 'function') showToastNotification('⛔ Bạn chỉ được chỉnh sửa học viên do mình quản lý!', '🔒');
                return;
            }
            profiles[targetClient].coachReviewNote = noteText;
            if (typeof saveProfilesSafe === 'function') saveProfilesSafe(profiles);
        }

        const currentLoaded = document.getElementById('clientName')?.value.trim();
        if (currentLoaded === targetClient && document.getElementById('coachReviewNoteInput')) {
            document.getElementById('coachReviewNoteInput').value = noteText;
            if (typeof renderMemberTodayActionCard === 'function') renderMemberTodayActionCard();
        }

        closeQuickCoachNoteModal();
        renderPtCommandCenterUI();
        showToastNotification(`Đã lưu và ghim lời dặn cho ${targetClient}!`, '📌');
    }

    function filterPtRosterTable() {
        renderPtRosterTableUI();
    }

    function escapeHtmlVi(str) {
        return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function setPtRosterFilterChip(filterVal) {
        const sel = document.getElementById('rosterFilterSelect');
        if (sel) sel.value = filterVal || 'all';
        renderPtRosterTableUI();
    }

    function renderPtRosterTableUI() {
        const tbody = document.getElementById('ptRosterTableBody');
        const totalBadge = document.getElementById('ptRosterTotalBadge');
        const chipsBar = document.getElementById('ptRosterFilterChips');
        if (!tbody) return;

        const profiles = getScopedPtProfiles();
        const names = Object.keys(profiles);
        if (totalBadge) totalBadge.innerText = `${names.length} học viên`;

        const searchKeyword = (document.getElementById('rosterSearchInput')?.value || '').toLowerCase().trim();
        const filterStatus = document.getElementById('rosterFilterSelect')?.value || 'all';

        const counts = { all: names.length, low_sessions: 0, inactive: 0, injured: 0, fat_loss: 0, unpaid: 0 };

        const enriched = names.map(name => {
            const p = profiles[name] || {};
            const pkg = p.ptPackage || { totalSessions: 24, usedSessions: 0, paymentStatus: 'paid', attendanceLog: [] };
            const total = parseInt(pkg.totalSessions) || 24;
            const used = parseInt(pkg.usedSessions) || 0;
            const remaining = total - used;
            const att = Array.isArray(pkg.attendanceLog) ? pkg.attendanceLog : [];

            let lastDateStr = att.length > 0 ? att[att.length - 1] : null;
            if (!lastDateStr && Array.isArray(p.workoutSessionHistory) && p.workoutSessionHistory.length > 0) {
                lastDateStr = p.workoutSessionHistory[0].date;
            }
            const daysElapsed = getDaysSinceWorkoutDate(lastDateStr);

            const injuries = Array.isArray(p.selectedInjuries) ? p.selectedInjuries.filter(Boolean) : [];
            const isInjured = injuries.length > 0;
            const wCur = parseFloat(p.weight) || 0;
            const wTarget = parseFloat(p.targetWeight) || 0;
            const isFatLoss = p.goal === 'cut' || p.goal === 'fat_loss' || (wCur > 0 && wTarget > 0 && wTarget < wCur);
            const isLowSessions = remaining <= 3;
            const isInactive = daysElapsed > 3;
            const isUnpaid = pkg.paymentStatus !== 'paid';

            if (isLowSessions) counts.low_sessions++;
            if (isInactive) counts.inactive++;
            if (isInjured) counts.injured++;
            if (isFatLoss) counts.fat_loss++;
            if (isUnpaid) counts.unpaid++;

            return { name, p, pkg, total, used, remaining, daysElapsed, injuries, isInjured, isFatLoss, isLowSessions, isInactive, isUnpaid };
        });

        // Render 1-tap Smart Filter Chips (C5)
        if (chipsBar) {
            const chipDefs = [
                { key: 'all', icon: '📋', label: 'Tất cả', count: counts.all },
                { key: 'low_sessions', icon: '⚠️', label: 'Sắp hết gói', count: counts.low_sessions },
                { key: 'inactive', icon: '🔴', label: 'Bỏ tập >3 ngày', count: counts.inactive },
                { key: 'injured', icon: '🩹', label: 'Đang chấn thương', count: counts.injured },
                { key: 'fat_loss', icon: '🔥', label: 'Đang giảm mỡ', count: counts.fat_loss },
                { key: 'unpaid', icon: '💳', label: 'Chưa đóng đủ', count: counts.unpaid }
            ];
            chipsBar.innerHTML = chipDefs.map(c => `
                <button type="button" onclick="setPtRosterFilterChip('${c.key}')" class="pt-filter-chip ${filterStatus === c.key ? 'pt-filter-chip-active' : ''}">
                    <span>${c.icon} ${c.label}</span>
                    <span class="pt-filter-chip-count">${c.count}</span>
                </button>
            `).join('');
        }

        const rows = [];
        enriched.forEach(item => {
            const { name, p, pkg, total, used, remaining, daysElapsed, injuries, isInjured, isFatLoss, isLowSessions, isInactive, isUnpaid } = item;

            // Adherence
            const adh = p.weeklyAdherenceFlags || { macro: true, workout: true, water: true, sleep: true };
            const adhScore = Math.round(([adh.macro, adh.workout, adh.water, adh.sleep].filter(Boolean).length / 4) * 100);

            // Filter match
            const matchesSearch = !searchKeyword || name.toLowerCase().includes(searchKeyword) || (p.coachReviewNote || '').toLowerCase().includes(searchKeyword);
            let matchesFilter = true;
            if (filterStatus === 'urgent') {
                matchesFilter = isLowSessions || isInactive;
            } else if (filterStatus === 'low_sessions') {
                matchesFilter = isLowSessions;
            } else if (filterStatus === 'inactive') {
                matchesFilter = isInactive;
            } else if (filterStatus === 'injured') {
                matchesFilter = isInjured;
            } else if (filterStatus === 'fat_loss') {
                matchesFilter = isFatLoss;
            } else if (filterStatus === 'unpaid') {
                matchesFilter = isUnpaid;
            }

            if (!matchesSearch || !matchesFilter) return;

            const sessionBadge = isLowSessions
                ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-black bg-orange-50 text-orange-700 border border-orange-200">⚠️ Còn ${remaining}/${total} buổi</span>`
                : `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">${used}/${total} buổi</span>`;

            let lastWorkoutBadge;
            if (daysElapsed === 0) {
                lastWorkoutBadge = `<span class="text-emerald-700 font-extrabold">🟢 Hôm nay</span>`;
            } else if (daysElapsed === 1) {
                lastWorkoutBadge = `<span class="text-emerald-700 font-bold">🟢 Hôm qua</span>`;
            } else if (daysElapsed <= 3) {
                lastWorkoutBadge = `<span class="text-slate-700 font-medium">${daysElapsed} ngày trước</span>`;
            } else {
                lastWorkoutBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-50 text-rose-800 border border-rose-200">🔴 >3 ngày (${daysElapsed}d)</span>`;
            }

            let adhBadge;
            if (adhScore >= 75) {
                adhBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">${adhScore}% ⭐</span>`;
            } else if (adhScore >= 50) {
                adhBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">${adhScore}% ⚠️</span>`;
            } else {
                adhBadge = `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200">${adhScore}% 🔴</span>`;
            }

            let payBadge;
            if (pkg.paymentStatus === 'paid') {
                payBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">🟢 Đã đóng</span>`;
            } else if (pkg.paymentStatus === 'installment') {
                payBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">🟡 Trả góp</span>`;
            } else {
                payBadge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-50 text-rose-800 border border-rose-200">🔴 Chưa đóng</span>`;
            }

            const coachNoteSnippet = p.coachReviewNote ? escapeHtmlVi(p.coachReviewNote).slice(0, 45) + (p.coachReviewNote.length > 45 ? '...' : '') : '<span class="text-slate-400 italic">(Chưa có lời dặn)</span>';

            const genderText = p.gender === 'female' ? 'Nữ' : 'Nam';
            const ageText = p.age ? `${p.age}t` : '';
            const weightText = p.weight ? `${p.weight}kg` : '';
            const ownerBadge = (typeof isCurrentUserSuperAdmin === 'function' && isCurrentUserSuperAdmin() && p.ownerPt && p.ownerPt !== 'cuong8000') ? `<span class="px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[9px] font-extrabold">🏋️ PT: ${escapeHtmlVi(p.ownerPt)}</span>` : '';
            const statusTags = [
                ownerBadge,
                p.athleteTier === 'enhanced' ? `<span class="px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200 text-[9px] font-extrabold">🟣 Pro / High-Volume</span>` : `<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold">🟢 Natural</span>`,
                isInjured ? `<span class="px-1.5 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200 text-[9px] font-extrabold">🩹 ${injuries.length} chấn thương</span>` : '',
                isFatLoss ? `<span class="px-1.5 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200 text-[9px] font-extrabold">🔥 Giảm mỡ</span>` : ''
            ].filter(Boolean).join(' ');

            rows.push(`
                <tr class="hover:bg-slate-50 transition">
                    <td class="p-3">
                        <div class="font-extrabold text-slate-900 cursor-pointer hover:text-orange-600 flex items-center gap-1" onclick="quickJumpToClientAgenda('${escapeHtmlVi(name)}')">
                            <span>👤</span> ${escapeHtmlVi(name)}
                        </div>
                        <div class="text-[10px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1">${genderText} • ${ageText} • ${weightText} ${statusTags}</div>
                    </td>
                    <td class="p-3 text-center whitespace-nowrap">${sessionBadge}</td>
                    <td class="p-3 text-center whitespace-nowrap">${lastWorkoutBadge}</td>
                    <td class="p-3 text-center whitespace-nowrap">${adhBadge}</td>
                    <td class="p-3 text-center whitespace-nowrap">${payBadge}</td>
                    <td class="p-3 max-w-[200px]">
                        <div class="text-[11px] text-slate-700 truncate" title="${escapeHtmlVi(p.coachReviewNote || '')}">
                            ${coachNoteSnippet}
                        </div>
                    </td>
                    <td class="p-3 text-center whitespace-nowrap">
                        <div class="flex items-center justify-center gap-1">
                            <button type="button" onclick="quickJumpToClientWorkout('${escapeHtmlVi(name)}')" class="px-2.5 py-1 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition" title="Mở lịch tập của học viên">
                                🏋️ Lịch tập
                            </button>
                            <button type="button" onclick="openQuickCoachNoteModal('${escapeHtmlVi(name)}')" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] transition" title="Viết lời dặn ghim lên màn hình">
                                💬 Lời dặn
                            </button>
                            <button type="button" onclick="if(typeof copyMonthlyProgressReportToZalo==='function') copyMonthlyProgressReportToZalo('${escapeHtmlVi(name)}')" class="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg font-bold text-[11px] transition" title="Sao chép Báo cáo Tổng kết 30 ngày (Zalo)">
                                📅 Tháng
                            </button>
                        </div>
                    </td>
                </tr>
            `);
        });

        if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center text-slate-400">Không tìm thấy học viên nào phù hợp bộ lọc.</td></tr>`;
        } else {
            tbody.innerHTML = rows.join('');
        }
    }

    function renderPtCommandCenterUI() {
        const profiles = getScopedPtProfiles();
        const names = Object.keys(profiles);
        const now = new Date();
        const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        let monthSessionsCount = 0;
        let expiringOrLowCount = 0;
        let paidCount = 0;
        let activeRegularCount = 0;

        names.forEach(name => {
            const p = profiles[name] || {};
            const pkg = p.ptPackage || { totalSessions: 24, usedSessions: 0, paymentStatus: 'paid', attendanceLog: [] };
            const att = Array.isArray(pkg.attendanceLog) ? pkg.attendanceLog : [];

            att.forEach(d => {
                if (typeof d === 'string' && d.startsWith(currentYearMonth)) {
                    monthSessionsCount++;
                }
            });

            const total = parseInt(pkg.totalSessions) || 24;
            const used = parseInt(pkg.usedSessions) || 0;
            const remaining = total - used;

            let isExpiringSoon = false;
            if (pkg.expiryDate) {
                const exp = new Date(pkg.expiryDate);
                const daysToExp = Math.floor((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                if (daysToExp <= 7) isExpiringSoon = true;
            }
            if (remaining <= 3 || isExpiringSoon) {
                expiringOrLowCount++;
            }

            if (pkg.paymentStatus === 'paid') paidCount++;

            let lastDateStr = att.length > 0 ? att[att.length - 1] : null;
            if (!lastDateStr && Array.isArray(p.workoutSessionHistory) && p.workoutSessionHistory.length > 0) {
                lastDateStr = p.workoutSessionHistory[0].date;
            }
            const daysElapsed = getDaysSinceWorkoutDate(lastDateStr);
            if (daysElapsed <= 4) activeRegularCount++;
        });

        // Update KPIs
        const elMonth = document.getElementById('ptKpiMonthSessions');
        const elExpiring = document.getElementById('ptKpiExpiringCount');
        const elTotal = document.getElementById('ptKpiTotalClients');
        const elActive = document.getElementById('ptKpiActiveRatio');
        const elPayRate = document.getElementById('ptKpiPaymentRate');
        const elPayDetail = document.getElementById('ptKpiPaymentDetail');

        if (elMonth) elMonth.innerText = `${monthSessionsCount} buổi`;
        if (elExpiring) {
            elExpiring.innerText = `${expiringOrLowCount} học viên`;
            const card = document.getElementById('ptKpiExpiringCard');
            if (card) {
                if (expiringOrLowCount > 0) {
                    card.classList.add('border-zinc-300', 'ring-2', 'ring-zinc-400');
                } else {
                    card.classList.remove('border-zinc-300', 'ring-2', 'ring-zinc-400');
                }
            }
        }
        if (elTotal) elTotal.innerText = `${names.length}`;
        if (elActive) elActive.innerText = `${activeRegularCount}/${names.length} đang tập đều (≤4 ngày)`;
        if (elPayRate) {
            const rate = names.length > 0 ? Math.round((paidCount / names.length) * 100) : 0;
            elPayRate.innerText = `${rate}%`;
        }
        if (elPayDetail) elPayDetail.innerText = `${paidCount}/${names.length} đã đóng đủ`;

        // Render sub-sections
        renderPtAgendaSlotsUI();
        renderPtRosterTableUI();
    }

    // Tự động gọi render khi DOM sẵn sàng
    window.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            if (typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
        }, 500);
    });
    

// =========================================================================
// 6 PANEL BI ANALYTICS (PACKAGE LIFECYCLE, REVENUE/BURN, ADHERENCE, PR, HEALTH, LIVE FEED)
// =========================================================================

    async function syncAndRefreshPtAnalytics() {
        const btn = document.getElementById('btnAnalyticsSyncRefresh');
        const origHtml = btn ? btn.innerHTML : '';
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '⏳ <span>Đang đồng bộ...</span>';
        }
        try {
            // 1. Lưu nhanh trạng thái hồ sơ đang mở trên màn hình vào kho localStorage (nếu có tên học viên)
            const activeName = document.getElementById('clientName')?.value?.trim();
            if (activeName && typeof collectCurrentScreenState === 'function' && typeof getProfiles === 'function' && typeof saveProfilesSafe === 'function') {
                const profiles = getProfiles();
                const existingP = profiles[activeName];
                if (!existingP || typeof canCurrentUserAccessProfile !== 'function' || canCurrentUserAccessProfile(existingP, activeName)) {
                    const nextState = {
                        ...(existingP || {}),
                        ...collectCurrentScreenState(),
                        clientName: activeName,
                        ownerPt: existingP?.ownerPt || (typeof isCurrentUserPtOnly === 'function' && isCurrentUserPtOnly() ? currentUser?.username : 'cuong8000'),
                        uid: existingP?.uid || ''
                    };
                    const changedSecs = (typeof detectChangedSectionsBetween === 'function')
                        ? detectChangedSectionsBetween(existingP, nextState, false)
                        : [];
                    profiles[activeName] = (changedSecs.length > 0 && typeof stampChangedProfileSections === 'function')
                        ? stampChangedProfileSections(existingP, nextState, changedSecs)
                        : (existingP ? { ...existingP, ...nextState } : nextState);
                    saveProfilesSafe(profiles);
                }
                if (typeof updateProfileDropdown === 'function') updateProfileDropdown();
            }

            // 2. Nếu đã cấu hình Cloud Endpoint (Firebase), kéo dữ liệu mới nhất của toàn bộ học viên về
            let cloudPulled = false;
            if (typeof cloudEndpointUrl !== 'undefined' && cloudEndpointUrl && typeof pullAllDataFromCloud === 'function') {
                cloudPulled = await pullAllDataFromCloud(true);
            }

            // 3. Render lại toàn bộ 7 Sub-tabs trong Tab 6 từ dữ liệu thật
            if (typeof renderPtCommandCenterUI === 'function') renderPtCommandCenterUI();
            if (typeof renderPtAnalyticsBiDashboard === 'function') renderPtAnalyticsBiDashboard();

            const totalProfiles = Object.keys(getScopedPtProfiles()).length;
            const msg = cloudPulled
                ? `✅ Đã đồng bộ Cloud & làm mới 7 bảng Quản Trị PT (${totalProfiles} hồ sơ thật)!`
                : `✅ Đã đồng bộ & làm mới 7 bảng Quản Trị PT (${totalProfiles} hồ sơ thật)!`;
            if (typeof showToastNotification === 'function') showToastNotification(msg, '🔄');
        } catch (err) {
            console.error(err);
            if (typeof showToastNotification === 'function') showToastNotification('⚠️ Lỗi khi đồng bộ dữ liệu Quản Trị PT', '⚠️');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = origHtml || '🔄 <span data-i18n="btn_sync_refresh">Đồng bộ & Làm mới</span>';
            }
        }
    }

    function computeRealClientMetrics(name, p) {
        const pkg = (typeof normalizePtPackage === 'function') ? normalizePtPackage(p.ptPackage) : (p.ptPackage || {});
        const totalSess = Math.max(1, parseInt(pkg.totalSessions ?? p.ptTotalSessions) || 24);
        const usedSess = Math.max(0, parseInt(pkg.usedSessions ?? p.ptUsedSessions) || 0);
        const remSess = Math.max(0, totalSess - usedSess);
        const paymentStatus = pkg.paymentStatus || p.ptPaymentStatus || 'paid';

        // Học phí: ưu tiên p.packageFeeVnd, nếu chưa gán riêng thì tính theo đơn giá 500.000đ/buổi thật của gói
        const unitSessionPriceVnd = parseInt(p.sessionUnitPriceVnd) || 500000;
        const feeTotal = parseInt(p.packageFeeVnd) || (totalSess * unitSessionPriceVnd);
        const feePaid = paymentStatus === 'paid'
            ? feeTotal
            : (paymentStatus === 'installment' ? (parseInt(p.packageFeePaidVnd) || Math.round(feeTotal * 0.5)) : 0);
        const feeDebt = Math.max(0, feeTotal - feePaid);

        // Burn rate (buổi/tuần) tính từ attendanceLog và workoutSessionHistory thực tế
        const attLog = Array.isArray(pkg.attendanceLog) ? pkg.attendanceLog : [];
        const sessHist = Array.isArray(p.workoutSessionHistory) ? p.workoutSessionHistory : [];
        const nowMs = Date.now();

        let sessionsLast28d = 0;
        attLog.forEach(dStr => {
            const d = new Date(dStr + 'T00:00:00');
            if (!isNaN(d.getTime()) && (nowMs - d.getTime()) <= 28 * 86400000 && (nowMs - d.getTime()) >= -86400000) {
                sessionsLast28d++;
            }
        });

        let burnRate = 0;
        if (sessionsLast28d > 0) {
            burnRate = +(Math.max(0.5, sessionsLast28d / 4)).toFixed(1);
        } else if (pkg.startDate && usedSess > 0) {
            const st = new Date(pkg.startDate + 'T00:00:00');
            const weeksElapsed = (!isNaN(st.getTime()) && nowMs > st.getTime())
                ? Math.max(1, (nowMs - st.getTime()) / (7 * 86400000))
                : 4;
            burnRate = +(usedSess / weeksElapsed).toFixed(1);
        } else if (sessHist.length > 0) {
            burnRate = +(Math.min(7, sessHist.length)).toFixed(1);
        }

        // Tonnage thực tế từ workoutSessionHistory + các hiệp đã tick trong weeklyWorkoutPlan
        let weeklyTonnage = 0;
        sessHist.forEach(s => {
            weeklyTonnage += (parseInt(s.tonnageKg) || 0);
        });
        if (weeklyTonnage === 0 && p.weeklyWorkoutPlan && typeof p.weeklyWorkoutPlan === 'object') {
            Object.values(p.weeklyWorkoutPlan).forEach(dayObj => {
                if (dayObj && Array.isArray(dayObj.items)) {
                    dayObj.items.forEach(ex => {
                        if (Array.isArray(ex.setLogs)) {
                            ex.setLogs.forEach(sl => {
                                if (sl && sl.done) {
                                    const w = parseFloat(sl.weight) || 0;
                                    const r = parseInt(sl.reps) || 0;
                                    if (w > 0 && r > 0) weeklyTonnage += Math.round(w * r);
                                }
                            });
                        }
                    });
                }
            });
        }

        // Kỷ lục PR thực tế từ exercisePrRecords hoặc chỉ số Big 3 (rmSquat, rmBench, rmDeadlift)
        const prMap = (p.exercisePrRecords && typeof p.exercisePrRecords === 'object') ? p.exercisePrRecords : {};
        const prEntries = Object.values(prMap).filter(rec => rec && (parseFloat(rec.bestWeight) > 0 || parseFloat(rec.best1RM) > 0));
        let prCount = prEntries.length;
        let bestPrLabel = 'Chưa ghi nhận PR';
        if (prEntries.length > 0) {
            prEntries.sort((a, b) => (parseFloat(b.best1RM) || parseFloat(b.bestWeight) || 0) - (parseFloat(a.best1RM) || parseFloat(a.bestWeight) || 0));
            const top = prEntries[0];
            const shortName = String(top.name || 'Bài tập').split('(')[0].trim();
            bestPrLabel = `${shortName}: ${top.bestWeight || top.lastWeight}kg (1RM ~${top.best1RM || top.bestWeight}kg)`;
        } else {
            const sq = parseFloat(p.rmSquat) || 0;
            const bp = parseFloat(p.rmBench) || 0;
            const dl = parseFloat(p.rmDeadlift) || 0;
            const big3 = [
                { name: 'Squat', val: sq },
                { name: 'Bench Press', val: bp },
                { name: 'Deadlift', val: dl }
            ].filter(x => x.val > 0).sort((a, b) => b.val - a.val);
            if (big3.length > 0) {
                prCount = big3.length;
                bestPrLabel = `${big3[0].name} ${big3[0].val}kg`;
            }
        }

        // Chỉ số sinh học & chấn thương thật
        const bio = p.dailyBioReadiness || {};
        const bioSleep = bio.sleep || 'good';
        const bioDoms = bio.doms || 'good';
        const rawInjuries = Array.isArray(p.selectedInjuries) ? p.selectedInjuries : [];
        const injuries = rawInjuries.map(id => {
            if (typeof INJURY_CONDITIONS !== 'undefined' && Array.isArray(INJURY_CONDITIONS)) {
                const found = INJURY_CONDITIONS.find(c => c.id === id);
                if (found) return found.name.split('(')[0].trim();
            }
            return id;
        });

        // Ma trận Kỷ luật 7 ngày (T2 -> CN của tuần hiện tại) dựa trên attendanceLog, disciplineStreakLog, workoutSessionHistory & weeklyAdherenceFlags
        const streakSet = new Set(Array.isArray(p.disciplineStreakLog) ? p.disciplineStreakLog : []);
        const attSet = new Set(attLog);
        const flags = p.weeklyAdherenceFlags || {};
        const flagScore = ['macro', 'workout', 'water', 'sleep'].filter(k => flags[k] !== false).length;

        const now = new Date();
        const dayOfWeek = now.getDay(); // 0=CN, 1=T2..
        const diffToMon = (dayOfWeek === 0 ? -6 : 1 - dayOfWeek);
        const monDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);

        const adherence7d = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(monDate.getFullYear(), monDate.getMonth(), monDate.getDate() + i);
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const vnStr = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
            const hasSessionOnDay = attSet.has(iso) || streakSet.has(iso) || sessHist.some(s => String(s.date || '').includes(vnStr) || String(s.date || '').includes(iso));

            if (hasSessionOnDay) {
                adherence7d.push('green');
            } else if (d.getTime() > nowMs) {
                // Ngày chưa tới trong tuần: căn cứ theo điểm tuân thủ hiện tại
                adherence7d.push(flagScore >= 3 ? 'green' : 'yellow');
            } else {
                adherence7d.push(flagScore >= 4 ? 'green' : (flagScore >= 2 ? 'yellow' : 'red'));
            }
        }

        const isExpiredDate = pkg.expiryDate ? (new Date(pkg.expiryDate + 'T23:59:59').getTime() < nowMs) : false;
        let status = 'active';
        if (p.packageLifecycleState) {
            status = p.packageLifecycleState;
        } else if (remSess === 0 || isExpiredDate) {
            status = 'expired';
        } else if (remSess <= 3) {
            status = 'expiring';
        }

        const isLocked = !!lockedClientProfilesMap[name] || (globalAutoLockExpiredPackages && remSess === 0);

        return {
            name,
            totalSess,
            usedSess,
            remSess,
            paymentStatus,
            status,
            feeTotal,
            feePaid,
            feeDebt,
            burnRate,
            isLocked,
            weeklyTonnage,
            prCount,
            bestPrLabel,
            bioSleep,
            bioDoms,
            injuries,
            adherence7d
        };
    }

    function getSynthesizedBiClientsDataset() {
        const rawProfiles = getScopedPtProfiles();
        const names = Object.keys(rawProfiles);
        return names.map(name => computeRealClientMetrics(name, rawProfiles[name] || {}));
    }

    function renderPtAnalyticsBiDashboard() {
        const clients = getSynthesizedBiClientsDataset();

        // --- PANEL 6.2: DONUT CHART & PACKAGE LIFECYCLE ---
        const cActive = clients.filter(c => c.status === 'active').length;
        const cExpiring = clients.filter(c => c.status === 'expiring').length;
        const cExpired = clients.filter(c => c.status === 'expired').length;
        const cHold = clients.filter(c => c.status === 'hold').length;
        const totalC = Math.max(1, clients.length);

        const donutBox = document.getElementById('biPackageDonutBox');
        if (donutBox) {
            const C = 251.3; // 2 * pi * 40
            const s1 = clients.length > 0 ? (cActive / totalC) * C : 0;
            const s2 = clients.length > 0 ? (cExpiring / totalC) * C : 0;
            const s3 = clients.length > 0 ? (cExpired / totalC) * C : 0;
            const s4 = clients.length > 0 ? (cHold / totalC) * C : 0;
            donutBox.innerHTML = `
                <div class="relative w-32 h-32 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" class="w-32 h-32 -rotate-90">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" stroke-width="12"/>
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#10b981" stroke-width="12" stroke-dasharray="${s1} ${C}" stroke-dashoffset="0"/>
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#f59e0b" stroke-width="12" stroke-dasharray="${s2} ${C}" stroke-dashoffset="-${s1}"/>
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#f43f5e" stroke-width="12" stroke-dasharray="${s3} ${C}" stroke-dashoffset="-${s1 + s2}"/>
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#0ea5e9" stroke-width="12" stroke-dasharray="${s4} ${C}" stroke-dashoffset="-${s1 + s2 + s3}"/>
                    </svg>
                    <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span class="text-lg font-black text-slate-800">${clients.length}</span>
                        <span class="text-[9px] font-bold text-slate-400 uppercase">Học viên</span>
                    </div>
                </div>
            `;
        }

        const legendBox = document.getElementById('biPackageLifecycleLegend');
        if (legendBox) {
            legendBox.innerHTML = `
                <div class="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-200"><span class="font-bold text-zinc-900">🟢 Đang Active (&gt;3 buổi)</span><strong class="text-slate-800">${cActive} HV</strong></div>
                <div class="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-200"><span class="font-bold text-zinc-900">🟡 Sắp hết hạn (&le;3 buổi)</span><strong class="text-slate-800">${cExpiring} HV</strong></div>
                <div class="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-200"><span class="font-bold text-zinc-900">🔴 Đã hết hạn (0 buổi)</span><strong class="text-slate-800">${cExpired} HV</strong></div>
                <div class="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-200"><span class="font-bold text-zinc-900">🔵 Bảo lưu tạm thời</span><strong class="text-slate-800">${cHold} HV</strong></div>
            `;
        }

        const urgentList = document.getElementById('biUrgentRenewalList');
        if (urgentList) {
            const urgentClients = clients.filter(c => c.remSess <= 3);
            if (clients.length === 0) {
                urgentList.innerHTML = `<div class="p-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-400 text-xs">Chưa có hồ sơ học viên nào được lưu. Hãy nhập tên học viên và bấm "💾 Lưu" để thống kê vòng đời gói tập.</div>`;
            } else if (urgentClients.length === 0) {
                urgentList.innerHTML = `<div class="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-center text-black font-bold text-xs">✅ Tất cả ${clients.length} học viên đều còn trên 3 buổi tập!</div>`;
            } else {
                urgentList.innerHTML = urgentClients.map(c => `
                    <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div>
                            <div class="font-extrabold text-slate-800">${escapeHtmlVi(c.name)} <span class="text-[10px] px-1.5 py-0.5 rounded ${c.remSess === 0 ? 'bg-zinc-900 text-white' : 'bg-zinc-900 text-white'} font-black">Còn ${c.remSess}/${c.totalSess} buổi</span></div>
                            <div class="text-[10px] text-slate-500">Tốc độ tập: ${c.burnRate} buổi/tuần</div>
                        </div>
                        <button type="button" onclick="toggleClientAppLock('${c.name.replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition ${c.isLocked ? 'bg-orange-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-zinc-100'} hover:bg-orange-700">
                            ${c.isLocked ? '🔒 Đang Tạm Dừng' : '🔓 Tạm Dừng TK'}
                        </button>
                    </div>
                `).join('');
            }
        }

        // --- PANEL 6.3: REVENUE & BURN RATE CASHFLOW FORECAST ---
        const totalCollected = clients.reduce((s, c) => s + c.feePaid, 0);
        const totalDebt = clients.reduce((s, c) => s + c.feeDebt, 0);
        const projectedRenewalRev = clients.filter(c => c.remSess <= 6).reduce((s, c) => s + c.feeTotal, 0);

        const finCards = document.getElementById('biFinancialSummaryCards');
        if (finCards) {
            finCards.innerHTML = `
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div class="text-[10px] text-slate-500 font-bold uppercase">💵 Đã thu (Theo hồ sơ)</div>
                    <div class="text-sm sm:text-base font-black text-zinc-900 mt-0.5">${(totalCollected / 1e6).toFixed(1)} Tr</div>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div class="text-[10px] text-slate-500 font-bold uppercase">⏳ Đang nợ (Trả góp/Chưa TT)</div>
                    <div class="text-sm sm:text-base font-black text-zinc-900 mt-0.5">${(totalDebt / 1e6).toFixed(1)} Tr</div>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 col-span-2 sm:col-span-1">
                    <div class="text-[10px] text-slate-500 font-bold uppercase">📈 Dự thu gia hạn (≤6 buổi)</div>
                    <div class="text-sm sm:text-base font-black text-zinc-900 mt-0.5">+${(projectedRenewalRev / 1e6).toFixed(1)} Tr</div>
                </div>
            `;
        }

        const burnTbody = document.getElementById('biBurnRateTableBody');
        if (burnTbody) {
            if (clients.length === 0) {
                burnTbody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-slate-400">Chưa có dữ liệu học viên. Hãy lưu hồ sơ học viên để dự báo Burn Rate & ngày hết gói.</td></tr>`;
            } else {
                burnTbody.innerHTML = clients.map(c => {
                    let dateStr = 'Chưa có lịch điểm danh';
                    if (c.remSess === 0) {
                        dateStr = 'Đã hết buổi';
                    } else if (c.burnRate > 0) {
                        const weeksLeft = c.remSess / c.burnRate;
                        const daysLeft = Math.round(weeksLeft * 7);
                        const renewDate = new Date(Date.now() + daysLeft * 86400000);
                        dateStr = `${String(renewDate.getDate()).padStart(2, '0')}/${String(renewDate.getMonth() + 1).padStart(2, '0')}/${renewDate.getFullYear()}`;
                    }
                    return `
                        <tr>
                            <td class="p-2 font-extrabold text-slate-800">${escapeHtmlVi(c.name)}</td>
                            <td class="p-2 text-center font-bold">${c.remSess}/${c.totalSess}</td>
                            <td class="p-2 text-center text-zinc-900 font-extrabold">${c.burnRate} buổi/tuần</td>
                            <td class="p-2 text-center"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold">📅 ${dateStr}</span></td>
                            <td class="p-2 text-right font-extrabold text-zinc-900">+${(c.feeTotal / 1e6).toFixed(1)} Tr</td>
                        </tr>
                    `;
                }).join('');
            }
        }

        // --- PANEL 6.4: 7-DAY ADHERENCE MATRIX ---
        const matrixBody = document.getElementById('biAdherenceMatrixBody');
        if (matrixBody) {
            if (clients.length === 0) {
                matrixBody.innerHTML = `<tr><td colspan="10" class="p-4 text-center text-slate-400">Chưa có hồ sơ học viên để hiển thị Ma trận Kỷ luật 7 ngày.</td></tr>`;
            } else {
                matrixBody.innerHTML = clients.map(c => {
                    const greenCount = c.adherence7d.filter(x => x === 'green').length;
                    const pct = Math.round((greenCount / 7) * 100);
                    const cellsHtml = c.adherence7d.map((st) => {
                        const cellCls = st === 'green'
                            ? 'bg-zinc-900 text-white'
                            : (st === 'yellow' ? 'bg-zinc-900 text-slate-950' : 'bg-zinc-900 text-white');
                        const label = st === 'green' ? '✓ 100%' : (st === 'yellow' ? 'Lệch Macro' : 'Nghỉ/Lố');
                        return `<td class="p-1.5 text-center"><span class="inline-block w-full py-1 px-1.5 rounded-lg text-[10px] font-extrabold ${cellCls}">${label}</span></td>`;
                    }).join('');
                    return `
                        <tr>
                            <td class="p-2.5 font-extrabold text-slate-800 whitespace-nowrap">${escapeHtmlVi(c.name)}</td>
                            ${cellsHtml}
                            <td class="p-2.5 text-center font-black ${pct >= 80 ? 'text-zinc-900' : (pct >= 50 ? 'text-zinc-900' : 'text-zinc-900')}">${pct}%</td>
                            <td class="p-2.5 text-center">
                                <button type="button" onclick="openBiZaloCareForStudent('${c.name.replace(/'/g, "\\'")}', 'adherence')" class="px-2.5 py-1 bg-slate-100 hover:bg-orange-600 hover:text-white text-slate-700 rounded-lg text-[10px] font-extrabold transition">💬 Nhắc kỷ luật</button>
                            </td>
                        </tr>
                    `;
                }).join('');
            }
        }

        // --- PANEL 6.5: TONNAGE & PR LEADERBOARD ---
        const sortedByTonnage = [...clients].sort((a, b) => b.weeklyTonnage - a.weeklyTonnage);
        const podiumEl = document.getElementById('biTop3TonnagePodium');
        if (podiumEl) {
            if (sortedByTonnage.length === 0) {
                podiumEl.innerHTML = `<div class="col-span-full p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-400 text-xs">Chưa có dữ liệu Tonnage từ lịch sử buổi tập của học viên.</div>`;
            } else {
                const medals = ['🥇 TOP 1 TONNAGE', '🥈 TOP 2 TONNAGE', '🥉 TOP 3 TONNAGE'];
                podiumEl.innerHTML = sortedByTonnage.slice(0, 3).map((c, i) => `
                    <div class="p-3 rounded-2xl bg-slate-50 border ${i === 0 ? 'border-zinc-300 ring-1 ring-zinc-400' : 'border-slate-200'} space-y-1">
                        <div class="text-[10px] font-black text-zinc-900 uppercase">${medals[i]}</div>
                        <div class="font-extrabold text-slate-900 truncate">${escapeHtmlVi(c.name)}</div>
                        <div class="text-base font-black text-zinc-900">${c.weeklyTonnage.toLocaleString('vi-VN')} kg</div>
                        <div class="text-[10px] text-slate-500">🏆 ${c.prCount} kỷ lục PR đã lưu</div>
                    </div>
                `).join('');
            }
        }

        const prListEl = document.getElementById('biPrBreakersList');
        if (prListEl) {
            if (sortedByTonnage.length === 0) {
                prListEl.innerHTML = `<div class="p-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-400 text-xs">Chưa có kỷ lục PR nào được ghi nhận.</div>`;
            } else {
                prListEl.innerHTML = sortedByTonnage.slice(0, 5).map(c => `
                    <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
                        <span class="font-extrabold text-slate-800">🔥 ${escapeHtmlVi(c.name)}</span>
                        <span class="px-2 py-0.5 rounded bg-zinc-100 text-black font-extrabold text-[11px]">🏆 ${escapeHtmlVi(c.bestPrLabel)}</span>
                    </div>
                `).join('');
            }
        }

        // --- PANEL 6.6: HEALTH & RECOVERY WATCH (RED ALERTS) ---
        const redAlerts = clients.filter(c => c.bioSleep === 'low' || c.bioDoms === 'low' || c.injuries.length > 0);
        const redBadge = document.getElementById('biRedAlertCountBadge');
        if (redBadge) redBadge.innerText = `${redAlerts.length} Báo động đỏ`;

        const redListEl = document.getElementById('biHealthWatchRedAlertList');
        if (redListEl) {
            if (clients.length === 0) {
                redListEl.innerHTML = `<div class="p-3 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-400 text-xs">Chưa có hồ sơ học viên để quét cảnh báo sức khỏe.</div>`;
            } else if (redAlerts.length === 0) {
                redListEl.innerHTML = `<div class="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-center text-black font-bold text-xs">✅ Toàn bộ ${clients.length} học viên đang có trạng thái Phục hồi & Xương khớp ổn định!</div>`;
            } else {
                redListEl.innerHTML = redAlerts.map(c => {
                    const reasons = [];
                    if (c.bioSleep === 'low') reasons.push('😴 Thiếu ngủ < 5h');
                    if (c.bioDoms === 'low') reasons.push('🔥 DOMS đau cơ căng thẳng');
                    if (c.injuries.length > 0) reasons.push(`🩺 Chấn thương (${c.injuries.join(', ')})`);
                    return `
                        <div class="p-3 rounded-xl bg-zinc-50 border border-zinc-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                                <div class="font-extrabold text-black flex items-center gap-1.5">
                                    <span>🚨 ${escapeHtmlVi(c.name)}</span>
                                </div>
                                <div class="text-[11px] text-black font-semibold mt-0.5">${escapeHtmlVi(reasons.join(' • '))}</div>
                            </div>
                            <button type="button" onclick="openBiZaloCareForStudent('${c.name.replace(/'/g, "\\'")}', 'recovery')" class="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl text-[11px] whitespace-nowrap shadow-2xs">
                                💬 Mở Zalo Khuyên Giảm Tải
                            </button>
                        </div>
                    `;
                }).join('');
            }
        }

        // --- PANEL 6.7: REAL-TIME ACTIVITY FEED ---
        renderBiRealtimeActivityFeed();
    }

    function toggleClientAppLock(clientName) {
        lockedClientProfilesMap[clientName] = !lockedClientProfilesMap[clientName];
        triggerHapticFeedback('light');
        renderPtAnalyticsBiDashboard();
        if (lockedClientProfilesMap[clientName]) {
            showToastNotification(`🔒 Đã chuyển tài khoản "${clientName}" sang trạng thái tạm dừng (liên hệ HLV kích hoạt).`, '🔒');
        } else {
            showToastNotification(`🔓 Đã kích hoạt lại tài khoản cho "${clientName}".`, '🔓');
        }
    }

    function toggleGlobalAutoLockExpired(isChecked) {
        globalAutoLockExpiredPackages = !!isChecked;
        renderPtAnalyticsBiDashboard();
        showToastNotification(isChecked ? '🔒 Đã bật tự động tạm dừng tài khoản khi hết số buổi hướng dẫn (0 buổi)!' : 'Đã tắt tự động tạm dừng tài khoản.', '🔒');
    }

    function previewExpiredStudentLockScreen(studentName) {
        const clients = getSynthesizedBiClientsDataset();
        const targetName = studentName || (clients.find(c => c.remSess <= 3)?.name) || document.getElementById('clientName')?.value?.trim() || 'Học viên';
        const titleEl = document.getElementById('expiredLockStudentTitle');
        if (titleEl) titleEl.innerText = `Tài khoản tạm dừng — liên hệ Huấn luyện viên để kích hoạt (${targetName})`;
        document.getElementById('expiredPackageLockOverlay')?.classList.remove('hidden');
    }

    function closeExpiredPackageLockOverlay() {
        document.getElementById('expiredPackageLockOverlay')?.classList.add('hidden');
    }

    function copyRenewalRequestFromLockScreen() {
        copyTextSafe('Chào Huấn luyện viên, tài khoản của mình đang ở trạng thái tạm dừng. Nhờ Huấn luyện viên hỗ trợ kích hoạt lại lộ trình giúp mình nhé!', '💬 Đã copy tin nhắn liên hệ Huấn luyện viên kích hoạt tài khoản!');
    }

    function openBiZaloCareForStudent(studentName, mode = 'recovery') {
        const box = document.getElementById('biQuickZaloCareBox');
        const lbl = document.getElementById('biQuickZaloTargetLabel');
        const txt = document.getElementById('biQuickZaloCareTextarea');
        if (!box || !txt) return;
        box.classList.remove('hidden');
        if (lbl) lbl.innerText = `💬 Tin nhắn Zalo chuẩn bị gửi cho ${studentName}:`;
        if (mode === 'recovery') {
            txt.value = `Chào ${studentName}, anh thấy hôm nay trên App báo mình đang có cảnh báo phục hồi / chấn thương. Buổi tập hôm nay anh đã bật chế độ Auto-Regulation giảm 1 hiệp mỗi bài và hạ mức tạ về RPE 7 để cơ thể hồi phục an toàn nhé!`;
        } else {
            txt.value = `Chào ${studentName} ơi, anh kiểm tra Ma trận Kỷ luật tuần này thấy mình có ngày chưa tích đủ bữa ăn & lịch tập. Hôm nay nhớ quay lại đúng lộ trình Macro và báo anh nhé!`;
        }
        triggerHapticFeedback('light');
    }

    function copyBiZaloRecoveryCareMsg() {
        const msg = document.getElementById('biQuickZaloCareTextarea')?.value || '';
        copyTextSafe(msg, '📋 Đã copy lời khuyên giảm tải! Hãy dán vào Zalo học viên.');
    }

    function shareBiLeaderboardToGroup() {
        const clients = getSynthesizedBiClientsDataset().sort((a, b) => b.weeklyTonnage - a.weeklyTonnage);
        if (clients.length === 0) {
            showToastNotification('Chưa có hồ sơ học viên nào để chia sẻ Bảng Vàng.', 'ℹ️');
            return;
        }
        const lines = [
            '🏆 BẢNG VÀNG VINH DANH TONNAGE & KỶ LỤC PR TUẦN NÀY 🏆',
            '━━━━━━━━━━━━━━━━━━━━',
            ...clients.slice(0, 3).map((c, i) => `${i === 0 ? '🥇' : (i === 1 ? '🥈' : '🥉')} TOP ${i + 1}: ${c.name} — Tổng Tonnage: ${c.weeklyTonnage.toLocaleString('vi-VN')}kg (${c.bestPrLabel})`),
            '━━━━━━━━━━━━━━━━━━━━',
            '🔥 Chúc mừng các chiến binh đã bứt phá giới hạn tuần qua!'
        ];
        copyTextSafe(lines.join('\n'), '🏆 Đã copy Bảng Vàng Vinh Danh! Dán ngay vào Group Zalo chung để truyền lửa cho học viên!');
    }

    function filterBiActivityFeed(cat) {
        biActivityFeedFilter = cat || 'all';
        ['all', 'workout', 'nutrition'].forEach(k => {
            const btn = document.getElementById('btnFeedFilter_' + k);
            if (!btn) return;
            btn.className = (k === biActivityFeedFilter)
                ? 'px-3 py-1.5 rounded-xl font-extrabold bg-zinc-900 text-white text-[11px]'
                : 'px-3 py-1.5 rounded-xl font-bold bg-slate-100 text-slate-700 text-[11px]';
        });
        renderBiRealtimeActivityFeed();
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
        renderBiRealtimeActivityFeed();
    }

    function getRealActivityFeedEvents() {
        const combined = [...realtimeActivityFeedEvents];

        // 1. Lấy từ Nhật ký chỉnh sửa thực tế của học viên (studentAuditLogs)
        try {
            const rawLogs = localStorage.getItem('macro_student_audit_logs_v11');
            const auditLogs = rawLogs ? JSON.parse(rawLogs) : [];
            if (Array.isArray(auditLogs)) {
                auditLogs.slice(0, 15).forEach(log => {
                    const desc = `${log.action || 'Cập nhật'}: ${log.detail || ''}`;
                    const isNutri = /nước|ăn|bữa|calo|macro|cân/i.test(desc);
                    combined.push({
                        time: (log.timestamp || '').split(' ')[0] || 'Hôm nay',
                        student: `HV ${log.profile || log.actor || 'Học viên'}`,
                        category: isNutri ? 'nutrition' : 'workout',
                        icon: isNutri ? '🥗' : '🏋️',
                        text: desc
                    });
                });
            }
        } catch (e) {}

        // 2. Lấy từ Lịch sử buổi tập (workoutSessionHistory) và Điểm danh (attendanceLog) của các hồ sơ thật
        const rawProfiles = getScopedPtProfiles();
        Object.keys(rawProfiles).forEach(name => {
            const p = rawProfiles[name] || {};
            if (Array.isArray(p.workoutSessionHistory)) {
                p.workoutSessionHistory.slice(0, 5).forEach(sess => {
                    combined.push({
                        time: sess.date || 'Lịch sử',
                        student: `HV ${name}`,
                        category: 'workout',
                        icon: '🏆',
                        text: `Hoàn thành ${sess.dayLabel || ''} (${sess.title || 'Buổi tập'}): ${sess.setsDone || 0} hiệp • Tổng Tonnage ${(parseInt(sess.tonnageKg) || 0).toLocaleString('vi-VN')}kg${sess.newPrs ? ` • ${sess.newPrs} PR mới!` : ''}`
                    });
                });
            }
            const attLog = p.ptPackage && Array.isArray(p.ptPackage.attendanceLog) ? p.ptPackage.attendanceLog : [];
            attLog.slice(-3).reverse().forEach(dateIso => {
                combined.push({
                    time: dateIso,
                    student: `HV ${name}`,
                    category: 'workout',
                    icon: '✅',
                    text: `Điểm danh hoàn thành buổi tập Coaching 1-1 ngày ${dateIso} (${p.ptPackage.usedSessions || 0}/${p.ptPackage.totalSessions || 24} buổi).`
                });
            });
        });

        return combined;
    }

    function simulateRealtimeStudentEvent() {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const rawProfiles = getScopedPtProfiles();
        const names = Object.keys(rawProfiles);
        const sName = document.getElementById('clientName')?.value?.trim() || names[0] || 'Học viên';
        realtimeActivityFeedEvents.unshift({
            time: timeStr,
            student: `HV ${sName}`,
            category: 'workout',
            icon: '🔥',
            text: `${timeStr} - HV ${sName} vừa đồng bộ hoạt động mới lên hệ thống Quản Trị PT.`
        });
        triggerHapticFeedback('light');
        renderBiRealtimeActivityFeed();
        showToastNotification('⚡ Đã ghi nhận hoạt động mới trên Live Activity Feed!', '⚡');
    }

    function renderBiRealtimeActivityFeed() {
        const listEl = document.getElementById('biRealtimeActivityFeedList');
        if (!listEl) return;
        const allEvents = getRealActivityFeedEvents();
        const filtered = biActivityFeedFilter === 'all'
            ? allEvents
            : allEvents.filter(e => e.category === biActivityFeedFilter);

        if (filtered.length === 0) {
            listEl.innerHTML = `
                <div class="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-400 text-xs">
                    Chưa có hoạt động thực tế nào được ghi nhận. Khi học viên lưu buổi tập, điểm danh, uống nước hoặc cập nhật chỉ số, sự kiện sẽ tự động hiển thị tại đây!
                </div>
            `;
            return;
        }

        listEl.innerHTML = filtered.slice(0, 20).map(ev => `
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <span class="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-base flex-shrink-0">${ev.icon}</span>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2">
                        <span class="font-extrabold text-slate-800 text-xs">${escapeHtmlVi(ev.student)}</span>
                        <span class="text-[10px] font-mono font-bold text-zinc-900 bg-zinc-50 px-2 py-0.5 rounded">${escapeHtmlVi(ev.time)}</span>
                    </div>
                    <p class="text-[11px] text-slate-600 font-medium mt-0.5 leading-snug">${escapeHtmlVi(ev.text)}</p>
                </div>
            </div>
        `).join('');
    }

