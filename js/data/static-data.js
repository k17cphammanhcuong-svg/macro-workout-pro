// =========================================================================
// MACRO & WORKOUT PRO v13.6.6 — DỮ LIỆU TĨNH & HẰNG SỐ HỆ THỐNG
// (APP_VERSION, TABS, DAYS_OF_WEEK, PERMISSION_DEFINITIONS, Thực phẩm, Thực đơn thân thiện & Supplement Tags, 117 Bài tập chuẩn 7 thiết bị, 20 Giáo án)
// =========================================================================

        const APP_VERSION = '13.12.1';
        const APP_VERSION_DISPLAY = `v${APP_VERSION}`;
        const APP_BUILD_DATE = '2026-12-10';
        const APP_VERSION_TAG = `${APP_VERSION_DISPLAY} · CBum Powerbuilding x FST-7, Rest/Weight Audit`;

        const TABS = ['today', 'nutrition', 'injury', 'workout', 'cost', 'settings', 'analytics'];

        const DAYS_OF_WEEK = [
            { key: 'mon', label: 'Thứ 2' },
            { key: 'tue', label: 'Thứ 3' },
            { key: 'wed', label: 'Thứ 4' },
            { key: 'thu', label: 'Thứ 5' },
            { key: 'fri', label: 'Thứ 6' },
            { key: 'sat', label: 'Thứ 7' },
            { key: 'sun', label: 'Chủ Nhật' }
        ];

        const PERMISSION_DEFINITIONS = [
            { key: 'editBodyMetrics', label: 'Chỉnh sửa Chỉ số Cơ thể, Mục tiêu & Tỷ lệ Macro (Tab 1)', desc: 'Nếu tắt: Học viên chỉ được xem chỉ số do PT thiết lập.' },
            { key: 'editFoodSelection', label: 'Tự đổi Món ăn tương đương trong Thực đơn (Tab 1)', desc: 'Cho phép học viên tự đổi Ức gà sang Thịt bò/Cá mà vẫn giữ nguyên lượng Macro.' },
            { key: 'editInjuries', label: 'Chỉnh sửa Hồ sơ Bệnh lý & Chấn thương (Tab 2)', desc: 'Khuyên tắt để tránh học viên tự ý bỏ tích cảnh báo chấn thương.' },
            { key: 'editWorkoutPlan', label: 'Thêm / Xóa bài tập hoặc đổi Lịch mẫu (Tab 3)', desc: 'Nếu tắt: Học viên chỉ xem lịch tập và ghi chú mức tạ.' },
            { key: 'logDailyWeight', label: 'Cập nhật Cân nặng hằng tuần lên Biểu đồ (Tab 4)', desc: 'Cho phép học viên tự nhập cân nặng mới (tự động đồng bộ lên Cloud).' },
            { key: 'editFoodPrices', label: 'Tùy chỉnh Bảng đơn giá thực phẩm (Tab 4)', desc: 'Cho phép học viên chỉnh giá thực phẩm theo chợ địa phương.' },
            { key: 'switchClientProfiles', label: 'Xem danh sách & Chuyển đổi giữa các Hồ sơ khác', desc: 'Khuyên tắt để học viên chỉ nhìn thấy hồ sơ cá nhân của mình.' }
        ];

        const FITNESS_TERMS_GLOSSARY = {
            RPE: {
                badge: 'RPE 8',
                title: 'Độ nặng cảm nhận (Rate of Perceived Exertion)',
                plain: 'RPE 8 = Mức tạ mà khi tập xong hiệp, bạn cảm thấy chỉ cố thêm được tối đa 2 cái nữa là hết sức.',
                example: '💡 Mẹo dễ nhớ tại phòng tập: RPE 10 = Hết sạch sức (không đẩy nổi thêm cái nào) • RPE 9 = Còn cố thêm được 1 cái • RPE 8 = Còn cố thêm được 2 cái • RPE 7 = Còn dư sức 3 cái.'
            },
            TDEE: {
                badge: 'TDEE',
                title: 'Tổng năng lượng tiêu hao 1 ngày',
                plain: 'TDEE = Tổng lượng Calo cơ thể bạn đốt cháy trong cả ngày (bao gồm hít thở, đi lại, làm việc và tập Gym).',
                example: '💡 Quy tắc vàng: Muốn giảm mỡ ➔ Ăn ít hơn TDEE khoảng 300–500 kcal/ngày. Muốn tăng cơ tăng cân ➔ Ăn nhiều hơn TDEE khoảng 250–300 kcal/ngày.'
            },
            BMR: {
                badge: 'BMR',
                title: 'Năng lượng trao đổi chất cơ bản',
                plain: 'BMR = Lượng Calo tối thiểu cơ thể tự đốt để duy trì sự sống (tim đập, phổi thở, não hoạt động) ngay cả khi bạn nằm nghỉ cả ngày.',
                example: '💡 Lưu ý an toàn: Không bao giờ nên ăn kiêng cắt giảm Calo xuống thấp hơn mức BMR trong thời gian dài vì sẽ gây mệt mỏi và mất cơ.'
            },
            LBM: {
                badge: 'LBM (Katch-McArdle)',
                title: 'Khối lượng cơ thể nạc (Không tính mỡ)',
                plain: 'LBM (Lean Body Mass) = Tổng cân nặng của bạn trừ đi số kg mỡ thừa (bao gồm cơ bắp, xương, nước).',
                example: '💡 Công thức Katch-McArdle tính lượng Calo tiêu hao dựa trên khối lượng nạc LBM giúp người tập tạ có thực đơn chuẩn xác hơn nhiều so với người ít vận động.'
            },
            MRV: {
                badge: 'Cận MRV',
                title: 'Ngưỡng số hiệp tối đa có thể phục hồi',
                plain: 'Cận MRV (Maximum Recoverable Volume) = Mức số hiệp tập trong 1 tuần (17–22 Sets/nhóm cơ) sát giới hạn mà cơ thể bạn còn kịp phục hồi.',
                example: '💡 Nếu tập vượt quá MRV (>22 hiệp/nhóm cơ/tuần), cơ bắp không kịp sửa chữa sẽ dẫn tới đau mỏi khớp kéo dài và chững tạ.'
            },
            TONNAGE: {
                badge: 'Tonnage tích lũy',
                title: 'Tổng khối lượng tạ đã nâng (Volume Load)',
                plain: 'Tonnage = Tổng số Kg tạ bạn đã nâng được trong cả buổi tập (Tính bằng: Số Kg tạ × Số lần đẩy × Số hiệp).',
                example: '💡 Ví dụ: Đẩy ngực 60kg × 10 cái × 4 hiệp = 2,400 kg Tonnage. Con số này tăng dần qua các tháng chứng tỏ cơ bắp bạn đang lớn và khỏe hơn!'
            },
            '1RM': {
                badge: '1RM',
                title: 'Sức mạnh tối đa 1 lần nâng (One-Rep Max)',
                plain: '1RM = Mức tạ nặng nhất mà bạn chỉ có thể nâng đúng kỹ thuật được duy nhất 1 cái.',
                example: '💡 Bạn không cần phải thử nâng tạ quá nặng nguy hiểm: Chỉ cần nhập mức tạ bạn đẩy được 8–10 cái vào chế độ Focus Mode, ứng dụng sẽ tự tính 1RM cho bạn!'
            }
        };

        const INJURY_CONDITIONS = [
            {
                id: 'lower_back',
                region: 'Cột sống',
                name: 'Đau / Thoát vị đĩa đệm Lưng dưới (L4-L5, S1)',
                rpeCap: 'RPE 6.5 - 7.5 (Tránh tập tới Failure)',
                generalAdvice: 'Giữ cột sống trung lập, gồng chặt Core 360 độ, ưu tiên dùng Lifting Straps để tránh lệch trục lưng khi kéo nặng.',
                prehabProtocol: [
                    { name: 'McGill Curl-Up', sets: '2 × 10 giây/bên', cue: 'Kê tay dưới thắt lưng, chỉ nhấc đầu-vai nhẹ để kích hoạt Core không gập cột sống.' },
                    { name: 'Side Plank (Kỳ đà nghiêng)', sets: '2 × 25-30 giây/bên', cue: 'Giữ hông thẳng hàng vai-gối, ổn định cơ vuông thắt lưng (QL).' },
                    { name: 'Bird-Dog (Chó chim chậm)', sets: '2 × 8 lần/bên', cue: 'Duỗi tay-chân đối diện, giữ lưng phẳng tuyệt đối không võng.' }
                ],
                specificWarnings: {
                    deadlift: '🚨 Nén dọc cột sống lớn: Khuyên đổi sang RDL tạ vừa hoặc Seated Cable Row (RPE 6.5-7), dùng Straps.',
                    barbell_squat: '🚨 Áp lực nén thắt lưng: Giữ RPE ≤ 7, tránh cụp mông (Butt Wink), hoặc đổi sang Leg Press.',
                    barbell_row: '🚨 Lực cắt ngang thắt lưng cao: Khuyên đổi sang Seated Cable Row hoặc tì ngực ghế dốc.',
                    romanian_deadlift: '🚨 Kiểm soát bản lề hông: Chỉ hạ tạ tới ngang cẳng chân, dừng ngay nếu căng tức thắt lưng.',
                    overhead_press: '🚨 Tránh ưỡn võng lưng dưới khi đẩy qua đầu: Khuyên ngồi đẩy trên ghế có tựa lưng.'
                },
                safeSwaps: {
                    deadlift: 'seated_cable_row',
                    barbell_squat: 'leg_press',
                    barbell_row: 'seated_cable_row'
                }
            },
            {
                id: 'knee_pain',
                region: 'Khớp chi dưới',
                name: 'Đau khớp gối / Viêm gân bánh chè / Sụn chêm',
                rpeCap: 'RPE 7 - 7.5 (Tăng Tempo chậm 3-1-1)',
                generalAdvice: 'Khởi động kỹ khớp hông & cổ chân, hướng mũi gối trùng hướng mũi chân, hạ tạ chậm 3 giây.',
                prehabProtocol: [
                    { name: 'Spanish Squat Isometric (Giữ tĩnh dây kháng lực)', sets: '3 × 30-45 giây', cue: 'Giảm đau gân bánh chè tức thì, giữ cẳng chân thẳng đứng góc 60-70°.' },
                    { name: 'Terminal Knee Extension (TKE Band)', sets: '2 × 15 lần/chân', cue: 'Kích hoạt cơ đùi trong VMO bảo vệ xương bánh chè.' },
                    { name: 'Glute Bridge (Đẩy hông kích hoạt mông)', sets: '2 × 15 lần', cue: 'Siết mông 2 giây trên đỉnh để giảm tải cho khớp gối.' }
                ],
                specificWarnings: {
                    barbell_squat: '🚨 Lực nén khớp chè-đùi lớn: Dùng Box Squat hoặc giới hạn biên độ không đau, RPE ≤ 7.',
                    leg_press: '🚨 Đặt bàn chân cao hơn trên bàn đạp để chuyển tải sang Mông & Đùi sau, không khóa gối.',
                    bulgarian_split_squat: '🚨 Đặt chân trước xa hơn để giảm góc gập gối nhọn, giữ thân người hơi đổ về trước.',
                    leg_curl_ext: '🚨 Đá đùi (Leg Extension) tạo lực cắt khớp gối lớn: Ưu tiên Móc đùi sau (Seated Leg Curl).'
                },
                safeSwaps: {
                    barbell_squat: 'romanian_deadlift',
                    bulgarian_split_squat: 'hip_thrust'
                }
            },
            {
                id: 'shoulder_pain',
                region: 'Khớp chi trên',
                name: 'Đau khớp vai / Viêm chóp xoay (Rotator Cuff)',
                rpeCap: 'RPE 7 - 7.5 (Khép khuỷu tay 45 độ)',
                generalAdvice: 'Luôn khép và hạ xương bả vai, khép góc khuỷu tay 45 độ so với thân người, dùng tay cầm trung tính.',
                prehabProtocol: [
                    { name: 'Band External Rotation (Xoay ngoài khớp vai)', sets: '2 × 15 lần/tay', cue: 'Kẹp khăn nhỏ ở khuỷu tay, xoay chậm kích hoạt cơ dưới gai (Infraspinatus).' },
                    { name: 'Band Pull-Apart (Kéo dây mở ngực)', sets: '2 × 15 lần', cue: 'Hạ vai xa tai, ép nhẹ 2 xương bả vai vào nhau.' },
                    { name: 'Wall Slide (Trượt tay áp tường)', sets: '2 × 10 lần', cue: 'Giữ lưng dưới và cẳng tay áp sát tường, mở biên độ vai an toàn.' }
                ],
                specificWarnings: {
                    bench_press: '🚨 Rủi ro cọ xát khớp vai nếu mở khuỷu tay 90°: Khép khuỷu tay góc 45°, dừng cách ngực 2cm.',
                    incline_db_press: '🚨 Xoay nhẹ cổ tay 45 độ (Neutral Grip), chỉ để ghế dốc 15-30 độ.',
                    chest_dips: '🚨 RỦI RO CAO CHO BAO KHỚP VAI TRƯỚC: Khuyên đổi sang Cable Chest Fly.',
                    overhead_press: '🚨 Hẹp khoang dưới mỏm cùng vai: Chuyển sang đẩy tạ đơn tay cầm trung tính hoặc Face Pull.',
                    lateral_raise: '🚨 Nâng tạ trong mặt phẳng xương bả vai (chếch về trước 20 độ) và dừng ngang vai.',
                    pull_up: '🚨 Dùng tay cầm song song (Neutral Grip), tránh thả lỏng khớp vai đột ngột ở đáy.'
                },
                safeSwaps: {
                    chest_dips: 'cable_fly',
                    overhead_press: 'face_pull'
                }
            },
            {
                id: 'wrist_elbow',
                region: 'Khớp chi trên',
                name: 'Đau cổ tay / Viêm lồi cầu khuỷu tay (Tennis Elbow)',
                rpeCap: 'RPE 7.5 - 8 (Bắt buộc dùng Straps & EZ-Bar)',
                generalAdvice: 'Tránh cầm thanh đòn thẳng gây xoắn cổ tay; sử dụng Lifting Straps trong các bài kéo lưng.',
                prehabProtocol: [
                    { name: 'Tyler Twist / Eccentric Wrist Extension', sets: '2 × 15 lần/tay', cue: 'Hạ cổ tay chậm 3 giây với tạ nhẹ 1-2kg để phục hồi gân khuỷu.' },
                    { name: 'Wrist Circles & Forearm Stretch', sets: '2 × 30 giây/tay', cue: 'Giãn nhẹ nhóm gấp-duỗi cẳng tay trước khi cầm tạ.' },
                    { name: 'Hammer Grip Isometric Hold', sets: '2 × 20 giây', cue: 'Cầm tạ đơn nhẹ tư thế búa giữ tĩnh giảm đau gân.' }
                ],
                specificWarnings: {
                    barbell_curl: '🚨 Thanh đòn thẳng gây quá tải cổ tay: Bắt buộc chuyển sang thanh EZ-Bar hoặc tạ đơn.',
                    deadlift: '🚨 Dùng Double Overhand kết hợp Lifting Straps thay vì Mixed Grip.',
                    pull_up: '🚨 Dùng Lifting Straps để giảm áp lực bóp chặt của cẳng tay.',
                    barbell_row: '🚨 Bắt buộc quấn Lifting Straps để giải phóng áp lực khớp khuỷu tay.',
                    tricep_pushdown: '🚨 Dùng dây thừng (Rope) thay vì thanh sắt thẳng.'
                },
                safeSwaps: {
                    barbell_curl: 'incline_db_curl'
                }
            },
            {
                id: 'neck_cervical',
                region: 'Cột sống',
                name: 'Đau cổ / Thoái hóa đốt sống cổ (C4–C7, Tech Neck)',
                rpeCap: 'RPE 7 - 7.5 (Giữ cằm thu nhẹ, không gồng cầu vai)',
                generalAdvice: 'Tránh các bài đè tạ trực tiếp lên gáy/cổ hoặc nhún vai quá nặng; luôn giữ cổ thẳng trục với cột sống ngực.',
                prehabProtocol: [
                    { name: 'Chin Tuck (Thu cằm hai cằm)', sets: '2 × 12 lần (giữ 3s)', cue: 'Kéo nhẹ đầu về sau trên mặt phẳng ngang, giảm chèn ép đĩa đệm cổ.' },
                    { name: 'Thoracic Extension trên Foam Roller', sets: '2 × 10 lần', cue: 'Mở cột sống ngực để giải phóng áp lực bù trừ lên đốt sống cổ.' },
                    { name: 'Scapular Depression (Hạ xương bả vai)', sets: '2 × 12 lần', cue: 'Kéo vai xuống xa tai, thả lỏng cơ thang trên (Upper Trap).' }
                ],
                specificWarnings: {
                    barbell_squat: '🚨 Thanh đòn đặt cao dễ đè đốt sống cổ C7: Dùng Safety Bar hoặc chuyển sang Leg Press / Goblet Squat.',
                    overhead_press: '🚨 Ngửa cổ quá mức khi đẩy qua đầu gây chèn ép C4-C7: Giữ cằm thu nhẹ, ưu tiên ngồi có tựa lưng.',
                    shrugs: '🚨 Kéo tải nặng cơ thang trên dễ gây co cứng cổ: Tránh Shrug nặng, thay bằng Face Pull.'
                },
                safeSwaps: {
                    barbell_squat: 'leg_press',
                    overhead_press: 'face_pull'
                }
            },
            {
                id: 'hip_impingement',
                region: 'Khớp chi dưới',
                name: 'Đau khớp háng / Chèn ép khớp háng (FAI / Piriformis)',
                rpeCap: 'RPE 7 - 7.5 (Không ép gập háng quá sâu)',
                generalAdvice: 'Điều chỉnh độ rộng chân & góc mở mũi chân (15–30°) sao cho không cấn háng trước; tránh Squat ATG quá sâu.',
                prehabProtocol: [
                    { name: '90/90 Hip Switches (Xoay khớp háng 90/90)', sets: '2 × 8 lần/bên', cue: 'Mở biên độ xoay trong và xoay ngoài khớp háng nhẹ nhàng.' },
                    { name: 'Banded Hip Distraction (Kéo giãn bao khớp háng)', sets: '2 × 45 giây/bên', cue: 'Dùng dây band kéo nhẹ đầu xương đùi tạo không gian khớp.' },
                    { name: 'Clamshell / Monster Walk với Mini-Band', sets: '2 × 15 lần/bên', cue: 'Kích hoạt cơ mông nhỡ (Glute Medius) ổn định chỏm xương đùi.' }
                ],
                specificWarnings: {
                    barbell_squat: '🚨 Gập háng quá sâu (>110°) gây cấn khớp háng (FAI): Dùng Box Squat song song hoặc đổi sang Hip Thrust.',
                    leg_press: '🚨 Không hạ bàn đạp quá sâu làm cuộn xương chậu khỏi ghế.',
                    bulgarian_split_squat: '🚨 Rút ngắn biên độ hạ gối nếu thấy cấn mặt trước háng.'
                },
                safeSwaps: {
                    barbell_squat: 'hip_thrust'
                }
            },
            {
                id: 'ankle_foot',
                region: 'Khớp chi dưới',
                name: 'Đau cổ chân / Bàn chân bẹt / Viêm cân gan chân',
                rpeCap: 'RPE 7.5 (Kê gót khi Squat, tránh bật nhảy Plyo)',
                generalAdvice: 'Mang giày đế phẳng ổn định hoặc kê miếng nâng gót 1-2cm khi Squat; tránh nhảy bật tốc độ cao.',
                prehabProtocol: [
                    { name: 'Knee-to-Wall Ankle Dorsiflexion', sets: '2 × 12 lần/chân', cue: 'Đẩy gối chạm tường nhưng không nhấc gót, tăng biên độ cổ chân.' },
                    { name: 'Short Foot Exercise (Vòm bàn chân)', sets: '2 × 10 lần (giữ 5s)', cue: 'Rút nhẹ lòng bàn chân tạo vòm tự nhiên mà không co quắp ngón chân.' },
                    { name: 'Slow Calf Raise Isometric', sets: '2 × 25 giây', cue: 'Giữ tĩnh bắp chân tăng sức bền gân Achilles & cân gan chân.' }
                ],
                specificWarnings: {
                    barbell_squat: '🚨 Cổ chân cứng làm đổ thân người về trước: Kê gót 1.5–2cm hoặc chuyển sang Leg Press.',
                    bulgarian_split_squat: '🚨 Nếu đau cổ chân sau khi gác lên ghế, chuyển sang Split Squat 2 chân chạm sàn hoặc Leg Press.'
                },
                safeSwaps: {
                    barbell_squat: 'leg_press'
                }
            },
            {
                id: 'hamstring_adductor',
                region: 'Khớp chi dưới',
                name: 'Căng cơ gân kheo / Cơ háng (Hamstring & Adductor Strain)',
                rpeCap: 'RPE 6.5 - 7 (Tránh kéo giãn sâu dưới tải nặng)',
                generalAdvice: 'Hạn chế bài kéo giãn gân kheo tối đa dưới tải nặng (RDL/Stiff-leg sâu); ưu tiên co cơ đồng tâm & giữ tĩnh.',
                prehabProtocol: [
                    { name: 'Isometric Hamstring Bridge (Giữ tĩnh gót chân)', sets: '3 × 20-30 giây', cue: 'Đặt gót lên bục thấp, nâng hông nhẹ giữ tĩnh giảm đau gân kheo.' },
                    { name: 'Copenhagen Plank (Gối kê ghế - bản dễ)', sets: '2 × 20 giây/bên', cue: 'Tăng sức bền cơ khép háng (Adductor) an toàn.' },
                    { name: 'Glute Kickback chậm không tạ', sets: '2 × 12 lần/bên', cue: 'Tái kích hoạt mông để giảm quá tải bù trừ cho đùi sau.' }
                ],
                specificWarnings: {
                    romanian_deadlift: '🚨 Kéo căng gân kheo dưới tải nặng dễ tái rách sợi cơ: Đổi sang Hip Thrust hoặc Seated Leg Curl nhẹ.',
                    deadlift: '🚨 Giảm biên độ (Block Pull) hoặc chuyển sang Hip Thrust đến khi hết đau khi căng đùi sau.'
                },
                safeSwaps: {
                    romanian_deadlift: 'hip_thrust',
                    deadlift: 'hip_thrust'
                }
            },
            {
                id: 'postpartum_diastasis',
                region: 'Toàn thân & Nội khoa',
                name: 'Sau sinh / Tách cơ bụng (Diastasis Recti / Sàn chậu)',
                rpeCap: 'RPE 6.5 - 7 (Thở ra khi dùng lực, cấm nín thở rặn)',
                generalAdvice: 'Cấm tuyệt đối gập bụng Sit-up/Crunch, nâng 2 chân nặng, Plank dài nếu bụng bị phồng tam giác (Coning). Luôn thở ra kèm kích hoạt sàn chậu.',
                prehabProtocol: [
                    { name: '360° Diaphragmatic Breathing + Kegel', sets: '2 × 10 nhịp thở chậm', cue: 'Hít mở sườn 360°, thở ra nhẹ như thổi nến kèm rút nhẹ sàn chậu.' },
                    { name: 'Heel Slides (Trượt gót nằm ngửa)', sets: '2 × 10 lần/chân', cue: 'Giữ bụng phẳng không phồng nhọn ở đường giữa (Linea Alba).' },
                    { name: 'Dead Bug biến thể chạm gót', sets: '2 × 8 lần/bên', cue: 'Thở ra mỗi lần hạ chân, lưng dưới dán nhẹ xuống thảm.' }
                ],
                specificWarnings: {
                    hanging_leg_raise: '🚨 Áp lực ổ bụng cực lớn làm tách rộng đường trắng giữa bụng: CẤM, thay bằng Dead Bug / Bird-Dog.',
                    plank_ab_wheel: '🚨 Tránh Ab Wheel & Plank nặng nếu thấy bụng phồng nhọn (Coning).',
                    deadlift: '🚨 Không nín thở Valsalva; thở ra đều khi kéo tạ lên với mức tạ kiểm soát.'
                },
                safeSwaps: {
                    hanging_leg_raise: 'hip_thrust'
                }
            },
            {
                id: 'scoliosis_posture',
                region: 'Cột sống',
                name: 'Vẹo cột sống nhẹ / Lệch vai–hông (Ưu tiên Đơn chi)',
                rpeCap: 'RPE 7.5 (Ưu tiên tạ đơn / cáp Unilateral từng bên)',
                generalAdvice: 'Ưu tiên các bài tập từng bên (Dumbbell / Cable 1 tay, 1 chân) để cân bằng 2 bên cơ thể; tập bên yếu trước và lấy số rep bên yếu làm chuẩn.',
                prehabProtocol: [
                    { name: 'Dead Hang (Treo xà giãn cột sống)', sets: '2 × 25-30 giây', cue: 'Thả lỏng nhẹ hông giúp giảm nén giữa các đốt sống.' },
                    { name: 'Suitcase Carry (Xách tạ đơn 1 tay)', sets: '2 × 25m/bên', cue: 'Giữ thân người thẳng đứng không nghiêng, cân bằng cơ lõi 2 bên.' },
                    { name: 'Single-Arm Band Row', sets: '2 × 12 lần/tay', cue: 'Tập bên yếu trước để đồng bộ cảm nhận cơ xô-lưng giữa.' }
                ],
                specificWarnings: {
                    barbell_squat: '🚨 Thanh đòn dài dễ làm bên khỏe gánh lệch tải: Ưu tiên Bulgarian Split Squat hoặc Leg Press 1 chân.',
                    barbell_row: '🚨 Chuyển sang Single-Arm Dumbbell Row hoặc Seated Cable Row để cân chỉnh 2 bên lưng.'
                },
                safeSwaps: {
                    barbell_row: 'seated_cable_row'
                }
            },
            {
                id: 'cardio_bp',
                region: 'Toàn thân & Nội khoa',
                name: 'Cao huyết áp / Tiền sử Tim mạch / Tiền đình',
                rpeCap: 'RPE 6.5 - 7 (Cấm nín thở Valsalva lâu)',
                generalAdvice: 'Không nín thở rặn quá 2 giây; thở đều liên tục, tránh các bài dốc ngược đầu, nghỉ tối thiểu 120–150s giữa hiệp nặng.',
                prehabProtocol: [
                    { name: 'Đi bộ / Đạp xe nhẹ nâng nhịp tim dần', sets: '5 - 7 phút (Zone 1-2)', cue: 'Làm ấm hệ tim mạch từ từ, tránh tăng huyết áp đột ngột.' },
                    { name: 'Box Breathing (Thở đều 4-4-4)', sets: '1 - 2 phút', cue: 'Ổn định nhịp tim và tập phản xạ không nín thở khi nâng tạ.' },
                    { name: 'Xoay khớp toàn thân đứng thẳng', sets: '2 phút', cue: 'Tránh cúi gập đầu xuống thấp đột ngột gây chóng mặt tiền đình.' }
                ],
                specificWarnings: {
                    deadlift: '🚨 Tăng huyết áp nội sọ cao nếu nín thở kéo nặng: Giới hạn RPE ≤ 6.5 và thở đều.',
                    barbell_squat: '🚨 Tập mức tạ vừa phải (RPE 6.5-7), kéo dài thời gian nghỉ giữa hiệp lên 150s.',
                    leg_press: '🚨 Ghế nằm dốc đẩy chân nặng làm máu dồn về tim mạnh: Không nín thở, không ép gối quá sát ngực.'
                },
                safeSwaps: {
                    deadlift: 'seated_cable_row'
                }
            },
            {
                id: 'digestive_gerd',
                region: 'Toàn thân & Nội khoa',
                name: 'Đau dạ dày / Trào ngược dạ dày (GERD)',
                rpeCap: 'RPE 7.5 - 8 (Tránh tập sát giờ ăn < 90p)',
                generalAdvice: 'Tránh siết đai lưng cứng quá chặt gây trào ngược; chia nhỏ bữa ăn thành 4-5 bữa và uống từng ngụm nước nhỏ khi tập.',
                prehabProtocol: [
                    { name: 'Khởi động tư thế đứng / ngồi thẳng', sets: '5 phút', cue: 'Tránh nằm phẳng ngay sau khi ăn hoặc uống nhiều nước.' },
                    { name: 'Thở bụng chậm thả lỏng cơ hoành', sets: '2 × 8 nhịp', cue: 'Giảm áp lực chèn ép cơ thắt thực quản dưới.' }
                ],
                specificWarnings: {
                    hanging_leg_raise: '🚨 Gập bụng ngay sau khi uống nhiều nước dễ gây trào ngược: Tập cách bữa ăn ít nhất 90 phút.',
                    plank_ab_wheel: '🚨 Tránh nín thở ép ổ bụng quá mức nếu đang có triệu chứng trào ngược.'
                },
                safeSwaps: {}
            }
        ];

        const FOOD_DB = {
            chicken_breast: { name: 'Ức gà phi-lê', pro: 23, fat: 1.5, cookedRatio: 0.74, unit: 'kg', defaultPrice: 90000 },
            chicken_thigh:  { name: 'Má đùi gà lọc xương', pro: 20, fat: 8.0, cookedRatio: 0.72, unit: 'kg', defaultPrice: 95000 },
            pork_lean:      { name: 'Thịt thăn/mông lợn nạc', pro: 21, fat: 4.5, cookedRatio: 0.73, unit: 'kg', defaultPrice: 145000 },
            beef_lean:      { name: 'Thịt bắp/thăn bò', pro: 21, fat: 5.0, cookedRatio: 0.72, unit: 'kg', defaultPrice: 270000 },
            tilapia:        { name: 'Cá rô phi / Cá basa phi-lê', pro: 20, fat: 2.5, cookedRatio: 0.76, unit: 'kg', defaultPrice: 85000 },
            salmon:         { name: 'Cá hồi phi-lê', pro: 20, fat: 13.0, cookedRatio: 0.78, unit: 'kg', defaultPrice: 480000 },
            shrimp:         { name: 'Tôm bóc nõn tươi', pro: 19, fat: 1.5, cookedRatio: 0.75, unit: 'kg', defaultPrice: 240000 },
            duck_breast:    { name: 'Ức vịt lọc da', pro: 22, fat: 5.5, cookedRatio: 0.72, unit: 'kg', defaultPrice: 115000 },
            squid:          { name: 'Mực tươi / Bạch tuộc', pro: 18, fat: 1.2, cookedRatio: 0.70, unit: 'kg', defaultPrice: 210000 },
            tuna_can:       { name: 'Cá ngừ ngâm nước', pro: 24, fat: 1.0, cookedRatio: 1.0, unit: 'kg', defaultPrice: 220000 },

            whole_egg:      { name: 'Trứng gà nguyên quả', pro: 6, fat: 5, unit: 'quả', defaultPrice: 3500 },
            egg_white:      { name: 'Lòng trắng trứng', pro: 3.6, fat: 0, unit: 'lòng trắng', defaultPrice: 2000 },
            whey_scoop:     { name: 'Whey Protein (1 muỗng)', pro: 25, fat: 1.5, unit: 'muỗng', defaultPrice: 28000 },
            tofu:           { name: 'Đậu phụ trắng', pro: 8, fat: 4.5, unit: 'kg', defaultPrice: 35000 },
            greek_yogurt:   { name: 'Sữa chua Hy Lạp', pro: 10, fat: 2.0, unit: 'kg', defaultPrice: 180000 },

            white_rice:     { name: 'Cơm trắng nấu chín', carb: 28, pro: 2.7, fat: 0.3, unit: 'kg cơm chín', defaultPrice: 12000 },
            brown_rice:     { name: 'Cơm gạo lứt chín', carb: 23, pro: 2.6, fat: 0.9, unit: 'kg cơm chín', defaultPrice: 18000 },
            noodles:        { name: 'Bún / Phở tươi', carb: 25, pro: 1.8, fat: 0.2, unit: 'kg', defaultPrice: 22000 },
            pho_banh:       { name: 'Bánh phở / Hủ tiếu', carb: 26, pro: 2.0, fat: 0.2, unit: 'kg', defaultPrice: 24000 },
            sweet_potato:   { name: 'Khoai lang luộc', carb: 20, pro: 1.6, fat: 0.1, unit: 'kg', defaultPrice: 30000 },
            oats:           { name: 'Yến mạch cán dẹt khô', carb: 66, pro: 13.0, fat: 6.5, unit: 'kg', defaultPrice: 75000 },
            banana:         { name: 'Chuối tiêu chín', carb: 23, pro: 1.1, fat: 0.3, unit: 'kg', defaultPrice: 25000 },
            whole_bread:    { name: 'Bánh mì nguyên cám', carb: 45, pro: 11.0, fat: 3.5, unit: 'kg', defaultPrice: 80000 },
            corn:           { name: 'Ngô ngọt / Bắp luộc', carb: 19, pro: 3.3, fat: 1.2, unit: 'kg', defaultPrice: 28000 },
            potato:         { name: 'Khoai tây luộc/đút lò', carb: 17, pro: 2.0, fat: 0.1, unit: 'kg', defaultPrice: 26000 },

            broccoli:       { name: 'Bông cải xanh (Súp lơ)', carb: 4, fiber: 2.6, cal: 34, unit: 'kg', defaultPrice: 55000 },
            bok_choy:       { name: 'Cải ngọt / Cải thìa', carb: 2, fiber: 1.5, cal: 18, unit: 'kg', defaultPrice: 28000 },
            morning_glory:  { name: 'Rau muống', carb: 3, fiber: 2.1, cal: 20, unit: 'kg', defaultPrice: 22000 },
            cabbage:        { name: 'Bắp cải trắng/tím', carb: 4, fiber: 2.5, cal: 25, unit: 'kg', defaultPrice: 25000 },
            cucumber:       { name: 'Dưa chuột / Cà chua', carb: 3, fiber: 1.0, cal: 16, unit: 'kg', defaultPrice: 28000 },
            mushroom:       { name: 'Nấm đùi gà / Kim châm', carb: 4, fiber: 2.0, cal: 30, unit: 'kg', defaultPrice: 65000 },

            good_fat:       { name: 'Dầu oliu / Hạt chia / Hạt điều', unit: '100g Fat', defaultPrice: 25000 }
        };

        // =========================================================================
        // M4 (v13.1.0): DANH MỤC 7 THIẾT BỊ CHUẨN PHÒNG TẬP + BODYWEIGHT
        // =========================================================================
        const EQUIPMENT_META = {
            smith:        { key: 'smith',        label: 'Smith Machine',        short: 'Smith',        icon: '🏗️', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
            cable:        { key: 'cable',        label: 'Cable Crossover',      short: 'Cable',        icon: '🪢', badgeClass: 'bg-sky-50 text-sky-700 border-sky-200' },
            leg_press:    { key: 'leg_press',    label: 'Leg Press',            short: 'Leg Press',    icon: '🦵', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
            lat_pulldown: { key: 'lat_pulldown', label: 'Lat Pulldown',         short: 'Lat Pull',     icon: '⬇️', badgeClass: 'bg-teal-50 text-teal-700 border-teal-200' },
            leg_ext_curl: { key: 'leg_ext_curl', label: 'Leg Ext / Curl',       short: 'Leg Ext/Curl', icon: '⚙️', badgeClass: 'bg-violet-50 text-violet-700 border-violet-200' },
            free_weights: { key: 'free_weights', label: 'Free Weights & Racks', short: 'Free Weights', icon: '🏋️', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
            bodyweight:   { key: 'bodyweight',   label: 'Bodyweight / LISS',    short: 'Bodyweight',   icon: '🧘', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
        };

        const EXERCISE_LIBRARY = [
            { id: 'bench_press', cat: 'chest', equipment: 'free_weights', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa, Vai trước, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '6-8', defaultRest: 120, cue: 'Khép bả vai, gồng chặt core, hạ thanh đòn chạm ngang ngực dưới.', svgType: 'chest_mid', rmRef: 'bench', rmRatio: 0.8, anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'incline_db_press', cat: 'chest', equipment: 'free_weights', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên, Vai trước', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Ghế dốc 30 độ, hạ tạ sâu mở căng cơ ngực trên.', svgType: 'chest_upper', rmRef: 'bench', rmRatio: 0.32, anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'chest_dips', cat: 'chest', equipment: 'free_weights', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới, Tay sau', type: 'Compound', defaultSets: 3, defaultReps: '8-12', defaultRest: 90, cue: 'Hơi đổ người về trước 30 độ để dồn lực vào cơ ngực dưới.', svgType: 'chest_lower', anatomy: { view: 'front', primary: ['chest'], secondary: ['triceps', 'shoulders'] } },
            { id: 'cable_fly', cat: 'chest', equipment: 'cable', name: 'Cable Chest Fly (Ép ngực cáp)', muscle: 'Cô lập cơ ngực', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Giữ khuỷu tay hơi cong cố định, ép sát hai bàn tay trước ngực.', svgType: 'chest_iso', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders'] } },

            { id: 'deadlift', cat: 'back', equipment: 'free_weights', name: 'Conventional / Sumo Deadlift (Kéo lưng đòn)', muscle: 'Toàn bộ chuỗi sau, Lưng dưới, Đùi sau', type: 'Compound', defaultSets: 4, defaultReps: '5-6', defaultRest: 150, cue: 'Dùng straps hỗ trợ cầm nắm, gồng chặt bụng (bracing), giữ thanh đòn sát ống quyển.', svgType: 'back_full', rmRef: 'deadlift', rmRatio: 0.8, anatomy: { view: 'back', primary: ['lats', 'glutes', 'hamstrings'], secondary: ['core', 'quads'] } },
            { id: 'pull_up', cat: 'back', equipment: 'lat_pulldown', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô (Lats), Tay trước', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Hạ vai xuống trước khi kéo, hướng khuỷu tay kéo sát vào mạng sườn.', svgType: 'back_lats', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'barbell_row', cat: 'back', equipment: 'free_weights', name: 'Bent-Over Barbell Row (Gập người kéo tạ đòn)', muscle: 'Lưng giữa, Xô, Lưng dưới', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Gập hông 45 độ, giữ lưng thẳng tự nhiên, kéo đòn về phía rốn.', svgType: 'back_mid', rmRef: 'deadlift', rmRatio: 0.5, anatomy: { view: 'back', primary: ['lats'], secondary: ['shoulders', 'biceps'] } },
            { id: 'seated_cable_row', cat: 'back', equipment: 'cable', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa (Rhomboids, Traps)', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Ép chặt hai bả vai vào nhau ở cuối nhịp kéo, kiểm soát nhịp nhả tạ.', svgType: 'back_mid', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'face_pull', cat: 'back', equipment: 'cable', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Cơ xoay vai (Rotator Cuff)', type: 'Isolation', defaultSets: 3, defaultReps: '15', defaultRest: 60, cue: 'Bài tập Vàng giúp phục hồi và bảo vệ khớp vai: Kéo dây tách sang hai bên tai.', svgType: 'shoulders_rear', anatomy: { view: 'back', primary: ['shoulders'], secondary: ['lats', 'biceps'] } },

            { id: 'barbell_squat', cat: 'legs', equipment: 'free_weights', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước (Quads), Mông, Core', type: 'Compound', defaultSets: 4, defaultReps: '6-8', defaultRest: 150, cue: 'Hít sâu gồng bụng, mở gối theo hướng mũi chân, xuống sâu tối thiểu song song sàn.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.8, anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'core'] } },
            { id: 'romanian_deadlift', cat: 'legs', equipment: 'free_weights', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau (Hamstrings), Mông', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 120, cue: 'Đẩy hông ra sau tối đa cho tới khi căng đùi sau, thanh đòn trượt sát đùi.', svgType: 'legs_hams', rmRef: 'deadlift', rmRatio: 0.6, anatomy: { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['lats', 'calves'] } },
            { id: 'leg_press', cat: 'legs', equipment: 'leg_press', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước, Mông', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 90, cue: 'Không khóa khớp gối ở đỉnh, giữ lưng dưới ép chặt vào đệm ghế.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 1.5, anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'calves'] } },
            { id: 'bulgarian_split_squat', cat: 'legs', equipment: 'free_weights', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Cơ mông lớn', type: 'Compound', defaultSets: 3, defaultReps: '10/chân', defaultRest: 90, cue: 'Hơi đổ thân người về trước để kích hoạt tối đa cơ mông và đùi.', svgType: 'legs_glutes', anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'leg_curl_ext', cat: 'legs', equipment: 'leg_ext_curl', name: 'Leg Extension / Leg Curl Combo (Đá đùi / Móc đùi máy)', muscle: 'Cô lập Đùi trước / Đùi sau', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Giữ 1 giây ở điểm co cơ tối đa, hạ tạ chậm 2-3 giây.', svgType: 'legs_iso', anatomy: { view: 'front', primary: ['quads'], secondary: ['hamstrings', 'calves'] } },
            { id: 'calf_raise', cat: 'legs', equipment: 'smith', name: 'Standing Smith / DB Calf Raise (Nhón bắp chân đứng)', muscle: 'Bắp chân (Calves)', type: 'Isolation', defaultSets: 4, defaultReps: '15-20', defaultRest: 60, cue: 'Kê mũi chân lên bánh tạ dưới máy Smith hoặc cầm tạ đơn, hạ sâu gót và nhón cao giữ 1 giây.', svgType: 'legs_calves', anatomy: { view: 'back', primary: ['calves'], secondary: ['hamstrings'] } },

            { id: 'overhead_press', cat: 'shoulders', equipment: 'free_weights', name: 'Overhead Press - OHP (Đẩy vai đứng/ngồi)', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '6-8', defaultRest: 120, cue: 'Siết chặt mông và bụng để cố định cột sống, đẩy thẳng thanh đòn qua đầu.', svgType: 'shoulders_front', rmRef: 'bench', rmRatio: 0.55, anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps', 'core'] } },
            { id: 'lateral_raise', cat: 'shoulders', equipment: 'free_weights', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Cơ vai giữa (Side Delts)', type: 'Isolation', defaultSets: 4, defaultReps: '12-15', defaultRest: 60, cue: 'Nâng khuỷu tay ngang vai theo mặt phẳng xương bả vai.', svgType: 'shoulders_side', anatomy: { view: 'front', primary: ['shoulders'], secondary: [] } },
            { id: 'reverse_pec_deck', cat: 'shoulders', equipment: 'cable', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau (Rear Delts)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Đặt ròng rọc ngang vai trên khung Cable Crossover, nắm chéo dây không cần tay cầm và kéo mở cánh tay ra sau bằng vai sau.', svgType: 'shoulders_rear', anatomy: { view: 'back', primary: ['shoulders'], secondary: ['lats'] } },

            { id: 'barbell_curl', cat: 'arms', equipment: 'free_weights', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước (Biceps)', type: 'Isolation', defaultSets: 3, defaultReps: '8-12', defaultRest: 60, cue: 'Cố định khuỷu tay sát sườn, không đung đưa lưng lấy đà.', svgType: 'arms_biceps', anatomy: { view: 'front', primary: ['biceps'], secondary: ['shoulders'] } },
            { id: 'incline_db_curl', cat: 'arms', equipment: 'free_weights', name: 'Incline Dumbbell Curl (Cuốn tạ đơn ghế dốc)', muscle: 'Đầu dài cơ nhị đầu (Long Head)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Để cánh tay buông thẳng ra sau thân người giúp kéo giãn tối đa tay trước.', svgType: 'arms_biceps', anatomy: { view: 'front', primary: ['biceps'], secondary: ['shoulders'] } },
            { id: 'tricep_pushdown', cat: 'arms', equipment: 'cable', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau (Triceps)', type: 'Isolation', defaultSets: 3, defaultReps: '10-15', defaultRest: 60, cue: 'Khóa cố định khớp vai, chỉ gập-duỗi khớp khuỷu tay hết biên độ.', svgType: 'arms_triceps', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },
            { id: 'overhead_tricep_ext', cat: 'arms', equipment: 'cable', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Hạ tạ sâu sau gáy để kéo giãn đầu dài cơ tam đầu.', svgType: 'arms_triceps', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },
            { id: 'hanging_leg_raise', cat: 'arms', equipment: 'free_weights', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng (Abs & Core)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Cuộn xương chậu hướng lên ngực thay vì chỉ nâng đùi.', svgType: 'core_abs', defaultTempo: '2-1-1-1', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['quads'] } },
            { id: 'plank_ab_wheel', cat: 'arms', equipment: 'bodyweight', name: 'Ab Wheel Rollout / Weighted Plank (Con lăn bụng / Plank)', muscle: 'Toàn bộ Core chống võng lưng', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Giữ lưng trên hơi gù (hollow body), siết chặt mông và bụng.', svgType: 'core_abs', defaultTempo: '3-1-3-0', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders', 'lats'] } },

            // CÁC BÀI TẬP BỔ SUNG CHUYÊN SÂU THỰC CHIẾN (AN TOÀN KHỚP, KÍCH HOẠT SÂU, REHAB & METCON):
            { id: 'db_batwing_row', cat: 'back', equipment: 'free_weights', name: 'Dumbbell Batwing Row (Chống gù & khóa lưng dưới)', muscle: 'Lưng giữa (Rhomboids), Traps', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Nằm sấp trên ghế dốc, kéo 2 tạ đơn lên đỉnh và giữ chặt 2 giây (chống ăn gian lưng dưới).', svgType: 'back_mid', rmRef: 'bench', rmRatio: 0.25, defaultTempo: '2-1-2-1', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['shoulders', 'biceps'] } },
            { id: 'db_pullover', cat: 'back', equipment: 'free_weights', name: 'Dumbbell Pullover (Mở lồng ngực & Xô)', muscle: 'Cơ xô (Lats), Ngực, Răng cưa', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Nằm ngang ghế, hạ tạ sâu qua đầu để kéo giãn tối đa lồng ngực và cơ xô.', svgType: 'back_lats', defaultTempo: '3-1-1-0', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['chest', 'triceps'] } },
            { id: 'hip_thrust', cat: 'legs', equipment: 'free_weights', name: 'Barbell / DB Hip Thrust (Đẩy hông kích hoạt mông)', muscle: 'Cơ mông lớn (Gluteus Maximus)', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Tựa lưng vào ghế, siết chặt cơ mông ở đỉnh đẩy trong 2 giây, không võng thắt lưng.', svgType: 'legs_glutes', rmRef: 'squat', rmRatio: 0.9, defaultTempo: '2-0-1-2', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'kas_glute_bridge', cat: 'legs', equipment: 'free_weights', name: 'Kas Glute Bridge (Cầu mông cô lập biên độ ngắn)', muscle: 'Cơ mông cô lập', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Biên độ ngắn tập trung hoàn toàn vào khóa hông và siết cơ mông tối đa.', svgType: 'legs_glutes', defaultTempo: '2-0-1-2', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings'] } },
            { id: 'cable_lateral_raise', cat: 'shoulders', equipment: 'cable', name: 'Behind-the-Back Cable Lateral Raise (Bay vai ngang cáp)', muscle: 'Vai giữa (Lateral Delts)', type: 'Isolation', defaultSets: 4, defaultReps: '12-15', defaultRest: 60, cue: 'Đặt ròng rọc ngang cổ tay, luồn dây ra sau lưng giữ sức căng liên tục từ đáy đến đỉnh.', svgType: 'shoulders_side', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['shoulders'], secondary: [] } },
            { id: 'chest_supported_row', cat: 'back', equipment: 'free_weights', name: 'Incline Bench DB Chest-Supported Row (Nằm sấp ghế dốc kéo tạ đơn)', muscle: 'Lưng giữa, Cầu vai giữa, Xô', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Nằm sấp tựa ngực lên ghế dốc 30-45 độ kéo 2 tạ đơn, loại bỏ hoàn toàn tải trọng lên thắt lưng L4-L5.', svgType: 'back_mid', rmRef: 'bench', rmRatio: 0.45, defaultTempo: '2-0-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['shoulders', 'biceps'] } },
            { id: 'hack_squat', cat: 'legs', equipment: 'smith', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước (Quads)', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 120, cue: 'Kê gót chân lên bánh tạ 2.5-5kg, bước nhẹ chân về trước trên máy Smith để lưng thẳng đứng, ép tối đa đùi trước an toàn cột sống.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.85, defaultTempo: '3-0-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'calves'] } },
            { id: 'hammer_curl', cat: 'arms', equipment: 'free_weights', name: 'Dumbbell Hammer Curl (Cuốn tạ búa dày cánh tay)', muscle: 'Cánh tay quay (Brachioradialis), Bắp tay ngoài', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Giữ lòng bàn tay hướng vào nhau suốt chuyển động, cổ tay thẳng tuyệt đối.', svgType: 'arms_biceps', defaultTempo: '2-0-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: ['shoulders'] } },
            { id: 'cable_woodchopper', cat: 'arms', equipment: 'cable', name: 'Cable Woodchopper (Kéo cáp chéo bổ củi)', muscle: 'Cơ liên sườn (Obliques) & Core chống xoay', type: 'Isolation', defaultSets: 3, defaultReps: '12-15/bên', defaultRest: 60, cue: 'Xoay thân trên bằng cơ bụng chéo, giữ hông tương đối ổn định.', svgType: 'core_abs', defaultTempo: '2-1-1-1', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders'] } },
            { id: 'deadbug', cat: 'arms', equipment: 'bodyweight', name: 'Deadbug / Bọ chết (Ổn định thắt lưng L4-L5 & Kích hoạt Core sâu)', muscle: 'Cơ bụng sâu (Transverse Abdominis), Ổn định thắt lưng', type: 'Isolation', defaultSets: 3, defaultReps: '10-12/bên', defaultRest: 45, cue: 'Ép chặt thắt lưng xuống sàn không để có khe hở, duỗi tay và chân đối diện thật chậm.', svgType: 'core_abs', defaultTempo: '3-1-2-1', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['quads'] } },
            { id: 'bird_dog', cat: 'back', equipment: 'bodyweight', name: 'Bird-Dog (Quỳ 4 điểm duỗi tay chân cân bằng cột sống)', muscle: 'Lưng dưới, Mông, Core chống xoay', type: 'Isolation', defaultSets: 3, defaultReps: '10/bên', defaultRest: 45, cue: 'Giữ cột sống trung tính, duỗi thẳng tay và chân đối diện, không võng thắt lưng.', svgType: 'back_lower', defaultTempo: '3-1-2-1', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['glutes', 'lats'], secondary: ['core', 'shoulders'] } },
            { id: 'pallof_press', cat: 'arms', equipment: 'cable', name: 'Pallof Press (Đẩy dây cáp chống xoay)', muscle: 'Core sâu, Chống xoay cột sống (Anti-Rotation)', type: 'Isolation', defaultSets: 3, defaultReps: '12/bên', defaultRest: 45, cue: 'Gồng cứng bụng, đẩy tay cầm cáp ra xa ngực và giữ cố định không để cáp kéo vặn người.', svgType: 'core_abs', defaultTempo: '2-2-2-0', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders'] } },
            { id: 'incline_db_bench', cat: 'chest', equipment: 'free_weights', name: 'Incline Dumbbell Bench Press (Đẩy ngực trên với tạ đơn)', muscle: 'Ngực trên (Clavicular Pec), Vai trước', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Ghế dốc 30 độ, hạ tạ kiểm soát mở rộng lồng ngực, ép ngực trên khi đẩy lên.', svgType: 'chest_upper', rmRef: 'bench', rmRatio: 0.38, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'db_rdl', cat: 'legs', equipment: 'free_weights', name: 'Dumbbell Romanian Deadlift (RDL 2 tạ đơn)', muscle: 'Đùi sau (Hamstrings), Mông', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 90, cue: 'Cúi đẩy hông ra sau tối đa, giữ thanh tạ đơn trượt sát đùi, đầu gối mở nhẹ.', svgType: 'legs_hams', rmRef: 'deadlift', rmRatio: 0.55, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['lats'] } },
            { id: 'nordic_curl', cat: 'legs', equipment: 'bodyweight', name: 'Nordic Hamstring Curl (Gập đùi sau sàn)', muscle: 'Đùi sau lệch tâm (Eccentric Hamstrings)', type: 'Compound', defaultSets: 3, defaultReps: '6-8', defaultRest: 90, cue: 'Cố định gót chân, hạ thân người về phía trước cực kỳ chậm rãi bằng sức mạnh đùi sau.', svgType: 'legs_hams', defaultTempo: '4-0-1-0', defaultRir: '0-1 RIR', anatomy: { view: 'back', primary: ['hamstrings'], secondary: ['glutes', 'calves'] } },
            { id: 'sissy_squat', cat: 'legs', equipment: 'bodyweight', name: 'Bodyweight Sissy Squat (Squat ngả người căng đùi trước)', muscle: 'Đùi trước (Rectus Femoris)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Ngả thân trên ra sau, đẩy gối về trước tối đa để kéo giãn đùi trước.', svgType: 'legs_quads', defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['core', 'calves'] } },
            { id: 'kb_swing', cat: 'legs', equipment: 'free_weights', name: 'Dumbbell Swing (Vung tạ đơn phát lực hông)', muscle: 'Chuỗi sau, Mông, Đùi sau, Tim mạch MetCon', type: 'Compound', defaultSets: 4, defaultReps: '15-20', defaultRest: 45, cue: 'Nắm chặt 1 đầu tạ đơn, phát lực bùng nổ từ khớp hông (Hip Hinge), không dùng lực tay nâng tạ.', svgType: 'legs_hams', defaultTempo: '1-0-1-0', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['glutes', 'hamstrings'], secondary: ['lats', 'shoulders'] } },
            { id: 'farmers_walk', cat: 'back', equipment: 'free_weights', name: "Farmer's Walk (Xách tạ đơn đi bộ)", muscle: 'Cầu vai, Cẳng tay & Lực nắm (Grip), Core ổn định', type: 'Compound', defaultSets: 3, defaultReps: '40 bước', defaultRest: 60, cue: 'Xách 2 quả tạ nặng 2 bên, thẳng lưng, ưỡn ngực, bước đi ngắn và vững vàng.', svgType: 'back_full', defaultTempo: 'N/A', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['lats', 'shoulders'], secondary: ['core', 'glutes', 'calves'] } },
            { id: 'inverted_row', cat: 'back', equipment: 'smith', name: 'Smith / Rack Inverted Row (Kéo xà nghiêng tự thân)', muscle: 'Lưng giữa, Xô, Tay trước', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Cố định thanh đòn Smith/Rack ngang hông-ngực, gót chân chạm sàn, kéo ngực chạm thanh đòn.', svgType: 'back_mid', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'single_leg_calf_raise', cat: 'legs', equipment: 'free_weights', name: 'Single-Leg Standing DB Calf Raise (Nhón bắp chân 1 chân)', muscle: 'Bắp chân đơn bên', type: 'Isolation', defaultSets: 3, defaultReps: '15/chân', defaultRest: 45, cue: 'Đứng 1 chân trên bánh tạ/bục thấp, tay giữ khung Rack, hạ sâu gót chân và nhón cao giữ đỉnh 2 giây.', svgType: 'legs_calves', defaultTempo: '2-2-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['calves'], secondary: [] } },
            { id: 'db_floor_press', cat: 'chest', equipment: 'free_weights', name: 'Dumbbell Floor Press (Nằm sàn đẩy tạ đơn bảo vệ vai)', muscle: 'Ngực giữa, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Nằm sàn hạn chế biên độ khớp vai, loại bỏ nguy cơ chấn thương vai khi đẩy nặng.', svgType: 'chest_mid', rmRef: 'bench', rmRatio: 0.35, defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['chest', 'triceps'], secondary: ['shoulders'] } },
            { id: 'pushup', cat: 'chest', equipment: 'bodyweight', name: 'Standard / Diamond Push-Up (Hít đất)', muscle: 'Ngực, Tay sau, Core', type: 'Compound', defaultSets: 3, defaultReps: '15-20', defaultRest: 60, cue: 'Gồng chặt cơ mông và bụng, hạ ngực cách sàn 2cm.', svgType: 'chest_mid', defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['triceps', 'shoulders', 'core'] } },
            { id: 'glute_bridge', cat: 'legs', equipment: 'bodyweight', name: 'Bodyweight / Band Glute Bridge (Nâng mông trên thảm)', muscle: 'Cơ mông, Đùi sau', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Nằm ngửa gập gối, nhấn gót chân đẩy hông lên siết mông 2 giây.', svgType: 'legs_glutes', defaultTempo: '2-0-1-2', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'goblet_squat', cat: 'legs', equipment: 'free_weights', name: 'Dumbbell Goblet Squat (Squat ôm tạ đơn trước ngực)', muscle: 'Đùi trước, Mông, Core', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 75, cue: 'Ôm tạ đơn sát ngực giúp giữ lưng thẳng đứng tự nhiên, dễ xuống sâu hơn barbell.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.45, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'core'] } },
            { id: 'renegade_row', cat: 'back', equipment: 'free_weights', name: 'Dumbbell Renegade Row (Plank kéo tạ đơn 2 bên)', muscle: 'Lưng, Core chống xoay, Tay trước', type: 'Compound', defaultSets: 3, defaultReps: '10/bên', defaultRest: 60, cue: 'Vào tư thế chống đẩy trên 2 tạ đơn, giữ hông không lắc lư khi kéo tạ lên sườn.', svgType: 'back_mid', defaultTempo: '2-1-1-1', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['core', 'biceps', 'shoulders'] } },
            { id: 'thruster', cat: 'shoulders', equipment: 'free_weights', name: 'Dumbbell Thruster (Squat kết hợp đẩy vai liên hoàn)', muscle: 'Toàn thân, Đùi, Vai, Đốt calo MetCon', type: 'Compound', defaultSets: 4, defaultReps: '12-15', defaultRest: 60, cue: 'Xuống squat sâu rồi dùng lực đạp chân đẩy thẳng tạ đơn qua đầu trong 1 nhịp mượt mà.', svgType: 'shoulders_front', defaultTempo: '2-0-1-0', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['quads', 'shoulders'], secondary: ['glutes', 'triceps', 'core'] } },
            { id: 'pendulum_squat', cat: 'legs', equipment: 'smith', name: 'Smith Machine Narrow-Stance Squat (Squat Smith chân hẹp ép đùi trước)', muscle: 'Đùi trước (Quads)', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Đặt chân hẹp hơn vai và hơi chếch về trước trên máy Smith, xuống sâu kiểm soát để cô lập hoàn toàn cơ đùi trước.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.8, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes'] } },
            { id: 'skull_crusher', cat: 'arms', equipment: 'free_weights', name: 'EZ-Bar Lying Skull Crusher (Hạ tạ đòn tay sau trán)', muscle: 'Tay sau (Triceps)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Nằm ngửa ghế phẳng, hạ thanh đòn về phía trán hoặc đỉnh đầu rồi duỗi thẳng tay sau.', svgType: 'arms_triceps', defaultTempo: '2-1-1-0', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },

            // NHÓM BỔ SUNG CHUẨN HÓA: ISOLATION, MÔNG/ĐÙI NỮ, HOME GYM & REHAB (CHUẨN 7 THIẾT BỊ)
            { id: 'pec_deck_fly', cat: 'chest', equipment: 'cable', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Cô lập Ngực giữa & Rãnh ngực', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Đặt ròng rọc ngang vai trên khung Cable Crossover, mở ngực sâu khi trả dây và ép sát 2 bàn tay trước ngực giữ 1 giây.', svgType: 'chest_iso', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders'] } },
            { id: 'leg_extension', cat: 'legs', equipment: 'leg_ext_curl', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước (Quadriceps)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Duỗi thẳng gối hết biên độ, giữ đỉnh co cơ 1 giây, hạ tạ có kiểm soát.', svgType: 'legs_iso', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: [] } },
            { id: 'seated_leg_curl', cat: 'legs', equipment: 'leg_ext_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau (Hamstrings)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Ép chặt đùi vào đệm, móc gót chân sâu hết mức về phía mông.', svgType: 'legs_hams', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['hamstrings'], secondary: ['calves'] } },
            { id: 'concentration_curl', cat: 'arms', equipment: 'free_weights', name: 'Dumbbell Concentration Curl (Cuốn tạ đơn tì đùi cô lập)', muscle: 'Đỉnh cơ tay trước (Biceps Peak)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12/tay', defaultRest: 45, cue: 'Tì chặt cùi chỏ vào mặt trong đùi, cuốn tạ lên xoay ngửa cổ tay tối đa.', svgType: 'arms_biceps', defaultTempo: '2-0-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'cable_tricep_kickback', cat: 'arms', equipment: 'cable', name: 'Cable / DB Tricep Kickback (Đá tay sau cô lập)', muscle: 'Đầu dài & Đầu ngoài Tay sau', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 45, cue: 'Giữ bắp tay song song mặt sàn, duỗi thẳng cẳng tay ra sau và siết 1 giây.', svgType: 'arms_triceps', defaultTempo: '2-0-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },
            { id: 'seated_calf_raise', cat: 'legs', equipment: 'smith', name: 'Smith Machine Seated Calf Raise (Ngồi ghế đặt đòn Smith nhón bắp chân)', muscle: 'Bắp chân sâu (Soleus)', type: 'Isolation', defaultSets: 4, defaultReps: '15-20', defaultRest: 45, cue: 'Ngồi ghế phẳng dưới máy Smith, kê mũi chân lên bánh tạ và lót đệm lên đùi đỡ thanh đòn, hạ sâu gót 2 giây rồi nhón cao.', svgType: 'legs_calves', defaultTempo: '2-2-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['calves'], secondary: [] } },
            { id: 'cable_crunch', cat: 'arms', equipment: 'cable', name: 'Kneeling Cable Crunch (Quỳ gập bụng kéo cáp)', muscle: 'Cơ bụng 6 múi (Rectus Abdominis)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Cố định hông, cuộn đốt sống ngực hướng cùi chỏ về phía đầu gối.', svgType: 'core_abs', defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: [] } },
            { id: 'hip_adduction', cat: 'legs', equipment: 'cable', name: 'Standing Cable Hip Adduction (Khép đùi trong bằng dây cáp)', muscle: 'Cơ khép đùi trong (Adductors)', type: 'Isolation', defaultSets: 3, defaultReps: '15-20/bên', defaultRest: 45, cue: 'Đeo dây cổ chân vào ròng rọc thấp, đứng ngang khung cáp, khép chân chéo qua trước chân trụ để cô lập cơ đùi trong.', svgType: 'legs_quads', defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes'] } },
            { id: 'curtsy_lunge', cat: 'legs', equipment: 'free_weights', name: 'Dumbbell Curtsy Lunge (Chùng chân chéo kích hoạt mông nhỡ)', muscle: 'Cơ mông nhỡ (Glute Medius), Đùi trước', type: 'Compound', defaultSets: 3, defaultReps: '10-12/chân', defaultRest: 60, cue: 'Bước chân sau chéo qua bên kia, giữ hông cân bằng để kéo căng cơ mông ngoài.', svgType: 'legs_glutes', defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['quads', 'hamstrings'] } },
            { id: 'db_shoulder_press', cat: 'shoulders', equipment: 'free_weights', name: 'Seated Dumbbell Shoulder Press (Ngồi đẩy vai tạ đơn)', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 75, cue: 'Hạ tạ đơn ngang tai, đẩy thẳng lên trên không chạm mạnh hai tạ vào nhau.', svgType: 'shoulders_front', rmRef: 'bench', rmRatio: 0.28, defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps', 'core'] } },
            { id: 'pike_pushup', cat: 'shoulders', equipment: 'bodyweight', name: 'Pike Push-Up (Hít đất chữ V tập vai tại nhà)', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Nâng cao hông tạo hình chữ V ngược, hạ đỉnh đầu xuống giữa hai bàn tay.', svgType: 'shoulders_front', defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps', 'chest', 'core'] } },
            { id: 'chair_tricep_dip', cat: 'arms', equipment: 'bodyweight', name: 'Chair / Bench Tricep Dip (Chống đẩy tay sau mép ghế)', muscle: 'Tay sau (Triceps), Vai trước', type: 'Compound', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Trượt lưng sát mép ghế, hạ khuỷu tay vuông góc 90 độ rồi đẩy thẳng lên.', svgType: 'arms_triceps', defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders', 'chest'] } },
            { id: 'mountain_climber', cat: 'arms', equipment: 'bodyweight', name: 'Mountain Climber (Leo núi tại chỗ đốt mỡ & Core)', muscle: 'Toàn bộ Core, Tim mạch MetCon', type: 'Compound', defaultSets: 3, defaultReps: '30-40 giây', defaultRest: 45, cue: 'Giữ vai thẳng trên cổ tay ở tư thế Plank, kéo gối luân phiên nhanh về phía ngực.', svgType: 'core_abs', defaultTempo: '1-0-1-0', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders', 'quads'] } },
            { id: 'cardio_treadmill', cat: 'cardio', equipment: 'bodyweight', name: 'Brisk Walk / Low-Impact Zone 2 Cardio (Đi bộ nhanh đốt mỡ Zone 2)', muscle: 'Tim mạch Zone 2, Phục hồi chủ động, Đốt mỡ', type: 'Compound', defaultSets: 1, defaultReps: '20-30 phút', defaultRest: 0, cue: 'Đi bộ nhanh quanh phòng/ngoài trời hoặc bước tại chỗ nhịp đều, giữ nhịp tim 60-70% HRmax (vẫn nói được từng câu ngắn), không gây mỏi khớp.', svgType: 'legs_calves', defaultTempo: 'N/A', defaultRir: 'RPE 5-6', anatomy: { view: 'back', primary: ['calves', 'glutes'], secondary: ['hamstrings', 'quads'] } },
            { id: 'band_pull_apart', cat: 'back', equipment: 'bodyweight', name: 'Resistance Band Pull-Apart (Kéo dây kháng lực mở vai chống gù)', muscle: 'Vai sau, Cơ trám (Rhomboids), Cầu vai giữa', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Giữ thẳng hai tay ngang ngực, kéo căng dây chạm ngực bằng cách ép chặt hai bả vai.', svgType: 'shoulders_rear', defaultTempo: '2-1-1-2', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['shoulders', 'lats'], secondary: [] } },
            { id: 'wall_slide', cat: 'shoulders', equipment: 'bodyweight', name: 'Scapular Wall Slide (Trượt tường mở khớp vai & trị cổ rùa)', muscle: 'Cầu vai dưới (Lower Traps), Cơ xoay vai', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 45, cue: 'Áp sát lưng, đầu và cùi chỏ vào tường, trượt chậm hai tay lên xuống hình chữ W-Y.', svgType: 'shoulders_rear', defaultTempo: '3-1-3-1', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['shoulders'], secondary: ['lats', 'core'] } },
            { id: 'cat_cow_thoracic', cat: 'back', equipment: 'bodyweight', name: 'Cat-Cow & Thoracic Extension (Di động cột sống ngực)', muscle: 'Cột sống ngực, Cơ dựng sống lưng', type: 'Isolation', defaultSets: 3, defaultReps: '12-15 nhịp', defaultRest: 30, cue: 'Hít sâu mở ngực võng nhẹ lưng trên, thở ra cuộn tròn bả vai đẩy cao lưng.', svgType: 'back_mid', defaultTempo: '3-1-3-1', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['core', 'glutes'] } },
            { id: 'clamshell_band', cat: 'legs', equipment: 'bodyweight', name: 'Banded Clamshell (Mở gối vỏ sò kích hoạt mông nhỡ & ổn định hông)', muscle: 'Cơ mông nhỡ (Gluteus Medius), Xoay ngoài hông', type: 'Isolation', defaultSets: 3, defaultReps: '15-20/bên', defaultRest: 45, cue: 'Nằm nghiêng đeo dây kháng lực trên gối, giữ hai bàn chân chạm nhau và mở cao gối trên.', svgType: 'legs_glutes', defaultTempo: '2-1-1-2', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['core'] } },

            // =========================================================================
            // M2 (v13.1.0): 18 BÀI TẬP CHUYÊN SÂU KHAI THÁC TỐI ĐA 7 THIẾT BỊ PHÒNG TẬP
            // =========================================================================
            // --- SMITH MACHINE (6 bài) ---
            { id: 'smith_incline_press', cat: 'chest', equipment: 'smith', name: 'Smith Machine Incline Bench Press (Đẩy ngực trên máy Smith)', muscle: 'Ngực trên (Clavicular Pec), Vai trước, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Đặt ghế dốc 30 độ sao cho thanh Smith hạ chạm vùng xương đòn/ngực trên, khóa bả vai ổn định tối đa.', svgType: 'chest_upper', rmRef: 'bench', rmRatio: 0.72, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'smith_flat_press', cat: 'chest', equipment: 'smith', name: 'Smith Machine Flat / Close-Grip Press (Đẩy ngực ngang / Hẹp tay Smith)', muscle: 'Ngực giữa, Tay sau (Triceps)', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Nắm rộng hơn vai để đánh ngực giữa hoặc nắm hẹp ngang vai để dồn lực tối đa vào cơ tay sau an toàn.', svgType: 'chest_mid', rmRef: 'bench', rmRatio: 0.78, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['chest', 'triceps'], secondary: ['shoulders'] } },
            { id: 'smith_shoulder_press', cat: 'shoulders', equipment: 'smith', name: 'Smith Machine Seated Overhead Press (Ngồi đẩy vai máy Smith)', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Chỉnh ghế dựng góc 75-80 độ, hạ thanh đòn ngang cằm và đẩy thẳng lên không khóa cứng khớp khuỷu.', svgType: 'shoulders_front', rmRef: 'bench', rmRatio: 0.55, defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps'] } },
            { id: 'smith_rdl', cat: 'legs', equipment: 'smith', name: 'Smith Machine Romanian Deadlift (RDL máy Smith)', muscle: 'Đùi sau (Hamstrings), Mông lớn', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Đứng hơi lùi nhẹ, đẩy hông sâu ra sau giữ lưng phẳng, thanh Smith khóa quỹ đạo giúp cảm nhận đùi sau rõ rệt.', svgType: 'legs_hams', rmRef: 'deadlift', rmRatio: 0.62, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['lats'] } },
            { id: 'smith_hip_thrust', cat: 'legs', equipment: 'smith', name: 'Smith Machine Hip Thrust (Đẩy hông máy Smith)', muscle: 'Cơ mông lớn (Gluteus Maximus), Đùi sau', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 90, cue: 'Đặt đệm mút quanh thanh Smith, tựa bả vai lên ghế phẳng, siết chặt mông 2 giây ở đỉnh đẩy, set-up cực nhanh.', svgType: 'legs_glutes', rmRef: 'squat', rmRatio: 0.95, defaultTempo: '2-0-1-2', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'smith_split_squat', cat: 'legs', equipment: 'smith', name: 'Smith Machine Bulgarian Split Squat (Chùng chân 1 bên máy Smith)', muscle: 'Đùi trước, Cơ mông lớn', type: 'Compound', defaultSets: 3, defaultReps: '10-12/chân', defaultRest: 90, cue: 'Kê mu bàn chân sau lên ghế phẳng dưới máy Smith, giữ thăng bằng cực tốt để ép tải nặng cho từng bên mông–đùi.', svgType: 'legs_glutes', rmRef: 'squat', rmRatio: 0.5, defaultTempo: '3-1-1-0', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'core'] } },

            // --- CABLE MACHINE / CABLE CROSSOVER (6 bài) ---
            { id: 'cable_fly_low_high', cat: 'chest', equipment: 'cable', name: 'Low-to-High Cable Crossover Fly (Ép cáp dưới lên ngực trên)', muscle: 'Ngực trên (Upper Chest), Rãnh ngực', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Đặt 2 ròng rọc ở mức thấp nhất, bước lên 1 bước, kéo vòng cung hướng lên ngang tầm mắt để ép rãnh ngực trên.', svgType: 'chest_upper', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders'] } },
            { id: 'cable_fly_high_low', cat: 'chest', equipment: 'cable', name: 'High-to-Low Cable Crossover Fly (Ép cáp trên xuống ngực dưới)', muscle: 'Ngực dưới (Lower Chest), Ngực giữa', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Đặt 2 ròng rọc cao trên đầu, hơi đổ thân về trước và ép hai tay chạm nhau trước vùng bụng dưới.', svgType: 'chest_lower', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders'] } },
            { id: 'cable_bayesian_curl', cat: 'arms', equipment: 'cable', name: 'Bayesian Single-Arm Cable Curl (Cuốn cáp sau thân đầu dài tay trước)', muscle: 'Đầu dài Tay trước (Long Head Biceps)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12/tay', defaultRest: 60, cue: 'Đứng quay lưng lại khung cáp ròng rọc thấp, bước lên 1 bước để cánh tay ngả sau thân kéo giãn tối đa cơ nhị đầu.', svgType: 'arms_biceps', defaultTempo: '3-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'cable_cross_tricep_ext', cat: 'arms', equipment: 'cable', name: 'Cross-Body Single-Arm Cable Tricep Extension (Duỗi cáp chéo 1 tay)', muscle: 'Tay sau (Triceps) — Êm khớp khuỷu', type: 'Isolation', defaultSets: 3, defaultReps: '12-15/tay', defaultRest: 60, cue: 'Đặt ròng rọc ngang vai, nắm trực tiếp cục chặn dây cáp kéo chéo xuống ngang hông theo góc tự nhiên bảo vệ khuỷu tay.', svgType: 'arms_triceps', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['triceps'], secondary: [] } },
            { id: 'cable_pull_through', cat: 'legs', equipment: 'cable', name: 'Cable Pull-Through (Kéo cáp dây thừng qua háng tập Mông–Đùi sau)', muscle: 'Cơ mông lớn, Đùi sau, Lưng dưới', type: 'Compound', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Quay lưng lại ròng rọc thấp, luồn dây thừng qua 2 chân, gập hông sâu ra sau rồi đẩy hông siết chặt cơ mông.', svgType: 'legs_glutes', rmRef: 'deadlift', rmRatio: 0.35, defaultTempo: '2-1-1-2', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['glutes', 'hamstrings'], secondary: ['lats'] } },
            { id: 'cable_upright_row', cat: 'shoulders', equipment: 'cable', name: 'Cable Upright Row / Cable Y-Raise (Kéo cáp vai giữa & Cầu vai)', muscle: 'Vai giữa (Side Delts), Cầu vai trên', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Dùng dây thừng hoặc thanh thẳng ở ròng rọc thấp, dẫn lực bằng khuỷu tay ngang vai (tránh nhún cổ gây chèn ép vai).', svgType: 'shoulders_side', defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['lats'] } },

            // --- LAT PULLDOWN MACHINE (3 bài) ---
            { id: 'lat_pulldown_wide', cat: 'back', equipment: 'lat_pulldown', name: 'Wide-Grip Lat Pulldown (Kéo cáp xô tay rộng)', muscle: 'Cơ xô trên (Upper Lats), Cơ tròn lớn', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Nắm thanh rộng hơn vai 1.5 lần, hơi ngả lưng 15 độ, kéo thanh đòn về ngực trên và hạ vai kiểm soát.', svgType: 'back_lats', rmRef: 'deadlift', rmRatio: 0.45, defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'lat_pulldown_close', cat: 'back', equipment: 'lat_pulldown', name: 'Close / Neutral-Grip Lat Pulldown (Kéo cáp xô tay hẹp V-Bar)', muscle: 'Cơ xô dưới (Lower Lats), Lưng giữa', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 90, cue: 'Dùng tay cầm chữ V (Neutral grip), hướng khuỷu tay sát thân người kéo sâu xuống ngang ngực dưới.', svgType: 'back_lats', rmRef: 'deadlift', rmRatio: 0.48, defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps'] } },
            { id: 'lat_pulldown_single_arm', cat: 'back', equipment: 'lat_pulldown', name: 'Single-Arm Kneeling Lat Pulldown (Quỳ kéo xô 1 tay sửa lệch cơ)', muscle: 'Cô lập Cơ xô đơn bên (Unilateral Lats)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12/bên', defaultRest: 60, cue: 'Dùng tay cầm đơn trên máy Lat Pulldown hoặc cáp cao, kéo khuỷu tay vòng xuống sát hông để co tối đa cơ xô.', svgType: 'back_lats', defaultTempo: '2-1-1-2', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps'] } },

            // --- LEG PRESS / LEG EXTENSION / LEG CURL (3 biến thể chuyên sâu) ---
            { id: 'leg_press_high_foot', cat: 'legs', equipment: 'leg_press', name: 'High-Foot 45° Leg Press (Đạp đùi đặt chân cao ưu tiên Mông–Đùi sau)', muscle: 'Cơ mông lớn, Đùi sau (Hamstrings)', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 90, cue: 'Đặt 2 bàn chân cao gần mép trên bàn đạp và rộng hơn vai nhẹ, nhấn lực qua gót chân để dồn tối đa vào mông & đùi sau.', svgType: 'legs_glutes', rmRef: 'squat', rmRatio: 1.45, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['glutes', 'hamstrings'], secondary: ['quads'] } },
            { id: 'leg_press_single_leg', cat: 'legs', equipment: 'leg_press', name: 'Single-Leg 45° Leg Press (Đạp đùi 1 chân sửa lệch cơ)', muscle: 'Đùi trước, Cơ mông đơn bên', type: 'Compound', defaultSets: 3, defaultReps: '10-12/chân', defaultRest: 75, cue: 'Tập từng chân trên máy Leg Press, giữ mông và lưng dưới dính chặt đệm ghế, tập chân yếu trước.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.7, defaultTempo: '3-1-1-0', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['hamstrings'] } },
            { id: 'leg_press_calf_raise', cat: 'legs', equipment: 'leg_press', name: 'Leg Press Calf Press (Đẩy mũi chân tập bắp chân trên máy Leg Press)', muscle: 'Bắp chân ngoài (Gastrocnemius)', type: 'Isolation', defaultSets: 4, defaultReps: '15-20', defaultRest: 45, cue: 'Đặt 1/3 mũi bàn chân ở mép dưới bàn đạp Leg Press, đầu gối hơi chùng nhẹ (không khóa cứng), giãn sâu gót 2s rồi đẩy mạnh.', svgType: 'legs_calves', rmRef: 'squat', rmRatio: 1.0, defaultTempo: '2-2-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['calves'], secondary: [] } },

            // =========================================================================
            // M3 (v13.1.0): NHÓM CẲNG TAY (FOREARMS — 5 BÀI) & CARDIO NHẸ (LISS — 4 BÀI)
            // =========================================================================
            // --- CẲNG TAY & LỰC NẮM (5 bài) ---
            { id: 'reverse_ez_curl', cat: 'forearms', equipment: 'free_weights', name: 'Reverse EZ-Bar / Barbell Curl (Cuốn đòn úp tay cẳng tay trên)', muscle: 'Cơ cánh tay quay (Brachioradialis), Cẳng tay ngoài', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Nắm úp lòng bàn tay xuống (pronated grip) trên thanh EZ-Bar hoặc đòn thẳng, giữ cổ tay thẳng và cuốn kiểm soát.', svgType: 'arms_biceps', rmRef: 'bench', rmRatio: 0.25, defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'seated_wrist_curl', cat: 'forearms', equipment: 'free_weights', name: 'Seated Dumbbell / Barbell Wrist Curl (Ngồi gập cổ tay cẳng tay trong)', muscle: 'Cơ gấp cổ tay (Wrist Flexors — Mặt trong cẳng tay)', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Ngồi ghế phẳng đặt cẳng tay tựa trên đùi, lòng bàn tay ngửa lên, thả tạ lăn nhẹ xuống ngón tay rồi cuốn chặt lên.', svgType: 'arms_biceps', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'reverse_wrist_curl', cat: 'forearms', equipment: 'free_weights', name: 'Seated Reverse Wrist Curl (Gập ngược cổ tay ngừa đau khuỷu tay)', muscle: 'Cơ duỗi cổ tay (Wrist Extensors — Mặt ngoài cẳng tay)', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Đặt cẳng tay tựa đùi với lòng bàn tay úp xuống, chọn tạ đơn nhẹ hoặc đòn nhẹ, nâng mu bàn tay lên giúp cân bằng khớp khuỷu.', svgType: 'arms_biceps', defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'behind_back_cable_wrist_curl', cat: 'forearms', equipment: 'cable', name: 'Behind-the-Back Cable / Barbell Wrist Curl (Cuốn cổ tay sau lưng)', muscle: 'Cơ gấp cổ tay & Độ dày cẳng tay', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Đứng quay lưng lại ròng rọc thấp (hoặc cầm đòn sau mông), cuốn cổ tay lên giữ đỉnh 1 giây với sức căng liên tục.', svgType: 'arms_biceps', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'dead_hang_grip', cat: 'forearms', equipment: 'free_weights', name: 'Dead Hang / Plate Pinch Hold (Treo xà khung Rack / Kẹp bánh tạ)', muscle: 'Lực nắm (Grip Strength), Cẳng tay, Giải nén cột sống', type: 'Isolation', defaultSets: 3, defaultReps: '30-60 giây', defaultRest: 60, cue: 'Treo thẳng tay trên thanh xà khung Rack (không dùng Straps) hoặc kẹp chặt 2 bánh tạ sắt bằng đầu ngón tay giữ tối đa.', svgType: 'back_lats', defaultTempo: 'N/A', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['lats', 'biceps'], secondary: ['shoulders'] } },

            // --- CARDIO NHẸ (LISS / ZONE 2 / PHỤC HỒI CHỦ ĐỘNG — 4 bài mới + cardio_treadmill = 5 bài) ---
            { id: 'cardio_brisk_walk_zone2', cat: 'cardio', equipment: 'bodyweight', name: 'Brisk Outdoor / Indoor Walk Zone 2 (Đi bộ nhanh nhịp tim Zone 2)', muscle: 'Tim mạch Zone 2 (60-70% HRmax), Đốt mỡ bền vững', type: 'Compound', defaultSets: 1, defaultReps: '25-40 phút', defaultRest: 0, cue: 'Đi bộ bước dài, đánh tay tự nhiên, giữ nhịp thở đều nói chuyện được từng câu ngắn — không ảnh hưởng phục hồi cơ bắp sau tập tạ.', svgType: 'legs_calves', defaultTempo: 'N/A', defaultRir: 'RPE 5', anatomy: { view: 'back', primary: ['calves', 'glutes'], secondary: ['hamstrings', 'quads'] } },
            { id: 'cardio_low_stepup_liss', cat: 'cardio', equipment: 'bodyweight', name: 'Low-Impact Bench / Box Step-Up LISS (Bước bục thấp nhịp đều)', muscle: 'Tim mạch nhẹ LISS, Mông đùi bền bỉ', type: 'Compound', defaultSets: 1, defaultReps: '15-25 phút', defaultRest: 0, cue: 'Dùng ghế thấp hoặc bục 25-35cm, bước lên xuống luân phiên nhịp chậm đều (không nhảy) giúp tăng NEAT & đốt mỡ an toàn khớp gối.', svgType: 'legs_glutes', defaultTempo: 'N/A', defaultRir: 'RPE 5-6', anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['calves'] } },
            { id: 'cardio_light_carry_liss', cat: 'cardio', equipment: 'free_weights', name: 'Light Dumbbell Carry Conditioning (Đi bộ xách tạ nhẹ Zone 2)', muscle: 'Tim mạch nhẹ, Core ổn định, Cẳng tay', type: 'Compound', defaultSets: 6, defaultReps: '45-60 giây', defaultRest: 45, cue: 'Cầm 2 tạ đơn nhẹ (15-20% trọng lượng cơ thể mỗi tay), đi bộ thẳng lưng vòng quanh phòng tập nhịp đều để đốt calo nhẹ nhàng.', svgType: 'back_full', defaultTempo: 'N/A', defaultRir: 'RPE 6', anatomy: { view: 'back', primary: ['lats', 'core'], secondary: ['glutes', 'calves'] } },
            { id: 'cardio_shadow_mobility_liss', cat: 'cardio', equipment: 'bodyweight', name: 'Light Jump Rope / Shadow Boxing & Mobility Flow (Phục hồi tuần hoàn)', muscle: 'Tim mạch nhẹ, Linh hoạt khớp vai–hông, Active Recovery', type: 'Compound', defaultSets: 1, defaultReps: '15-20 phút', defaultRest: 0, cue: 'Luân phiên 2 phút đấm gió/nhảy dây nhịp nhẹ + 1 phút giãn cơ động mở vai–hông, lý tưởng cho ngày nghỉ (Active Recovery).', svgType: 'core_abs', defaultTempo: 'N/A', defaultRir: 'RPE 5', anatomy: { view: 'front', primary: ['core', 'shoulders'], secondary: ['calves', 'quads'] } }
        ];

            const CONTRAINDICATED_PAIRS = {
                lower_back: ['deadlift'],
                spine_disc: ['deadlift'],
                shoulder_pain: ['chest_dips'],
                cardio_bp: ['deadlift']
            };

        const EXERCISE_1RM_LOOKUP = {
            // Nhóm NGỰC / VAI TRƯỚC / TAY SAU (Dẫn xuất từ Bench Press 1RM)
            bench_press:           { ref: 'bench', ratio: 0.80 },  // Barbell Bench Press
            db_bench_press:        { ref: 'bench', ratio: 0.34, isDumbbell: true },  // DB Bench Press mỗi bên
            incline_db_press:      { ref: 'bench', ratio: 0.30, isDumbbell: true },  // Incline DB Press mỗi bên
            incline_db_bench:      { ref: 'bench', ratio: 0.30, isDumbbell: true },  // Incline DB Bench mỗi bên
            db_floor_press:        { ref: 'bench', ratio: 0.30, isDumbbell: true },  // DB Floor Press mỗi bên
            db_pullover:           { ref: 'bench', ratio: 0.25 },                   // DB Pullover (1 quả)
            smith_incline_press:   { ref: 'bench', ratio: 0.72 },  // Smith Incline Bench Press
            smith_flat_press:      { ref: 'bench', ratio: 0.78 },  // Smith Flat / Close-Grip Press
            smith_shoulder_press:  { ref: 'bench', ratio: 0.55 },  // Smith Seated OHP
            chest_dips:            { ref: 'bench', ratio: 0.50 },  // Dips xà kép
            pec_deck_fly:          { ref: 'bench', ratio: 0.25 },  // Pec Deck / Cable Crossover Fly
            cable_fly:             { ref: 'bench', ratio: 0.15 },  // Cable Crossover Fly (mỗi bên)
            cable_fly_low_high:    { ref: 'bench', ratio: 0.14 },  // Low-to-High Cable Fly
            cable_fly_high_low:    { ref: 'bench', ratio: 0.16 },  // High-to-Low Cable Fly
            landmine_press:        { ref: 'bench', ratio: 0.35 },  // Landmine Press
            overhead_press:        { ref: 'bench', ratio: 0.55 },  // OHP Đẩy vai đòn
            db_shoulder_press:     { ref: 'bench', ratio: 0.25, isDumbbell: true },  // DB Shoulder Press mỗi bên
            arnold_press:          { ref: 'bench', ratio: 0.24, isDumbbell: true },  // Arnold Press mỗi bên
            thruster:              { ref: 'bench', ratio: 0.22, isDumbbell: true },  // DB Thruster mỗi bên
            lateral_raise:         { ref: 'bench', ratio: 0.11, isDumbbell: true },  // Bay vai ngang mỗi bên
            cable_lateral_raise:   { ref: 'bench', ratio: 0.10 },  // Bay vai cáp
            cable_upright_row:     { ref: 'bench', ratio: 0.30 },  // Kéo cáp đứng vai
            reverse_pec_deck:      { ref: 'bench', ratio: 0.15 },  // Cross-Body Cable Rear Delt Fly
            skull_crusher:         { ref: 'bench', ratio: 0.25 },  // EZ Bar Skull Crusher
            tricep_pushdown:       { ref: 'bench', ratio: 0.25 },  // Duỗi cáp tay sau
            overhead_tricep_ext:   { ref: 'bench', ratio: 0.20 },  // Duỗi tay sau qua đầu
            cable_cross_tricep_ext:{ ref: 'bench', ratio: 0.14 },  // Duỗi cáp chéo 1 tay
            cable_tricep_kickback: { ref: 'bench', ratio: 0.12 },  // Đá cáp tay sau 1 tay
            barbell_curl:          { ref: 'bench', ratio: 0.32 },  // Cuốn tạ đòn tay trước
            incline_db_curl:       { ref: 'bench', ratio: 0.14, isDumbbell: true },  // Cuốn tạ đơn ghế dốc mỗi bên
            hammer_curl:           { ref: 'bench', ratio: 0.15, isDumbbell: true },  // Cuốn tạ búa mỗi bên
            concentration_curl:    { ref: 'bench', ratio: 0.12, isDumbbell: true },  // Cuốn tạ đơn tập trung mỗi bên
            preacher_curl:         { ref: 'bench', ratio: 0.25 },  // Cuốn bắp tay ghế dốc / EZ-Bar
            cable_bayesian_curl:   { ref: 'bench', ratio: 0.14 },  // Bayesian Cable Curl
            reverse_ez_curl:       { ref: 'bench', ratio: 0.24 },  // Cuốn đòn úp tay cẳng tay
            seated_wrist_curl:     { ref: 'bench', ratio: 0.12, isDumbbell: true },  // Cuốn cổ tay tạ đơn
            reverse_wrist_curl:    { ref: 'bench', ratio: 0.10, isDumbbell: true },  // Cuốn ngược cổ tay
            behind_back_cable_wrist_curl: { ref: 'bench', ratio: 0.15 },             // Cuốn cổ tay cáp sau lưng
            cable_woodchopper:     { ref: 'bench', ratio: 0.18 },  // Xoay eo cáp Woodchopper
            pallof_press:          { ref: 'bench', ratio: 0.15 },  // Đẩy cáp chống xoay Pallof

            // Nhóm LƯNG / XÔ / CHUỖI SAU (Dẫn xuất từ Deadlift 1RM)
            deadlift:              { ref: 'deadlift', ratio: 0.80 }, // Deadlift truyền thống
            sumo_deadlift:         { ref: 'deadlift', ratio: 0.80 }, // Sumo Deadlift
            block_pull:            { ref: 'deadlift', ratio: 0.85 }, // Rack Pull / Block Pull
            romanian_deadlift:     { ref: 'deadlift', ratio: 0.60 }, // Romanian Deadlift (RDL)
            smith_rdl:             { ref: 'deadlift', ratio: 0.62 }, // Smith Machine RDL
            db_rdl:                { ref: 'deadlift', ratio: 0.20, isDumbbell: true }, // DB RDL mỗi bên
            barbell_row:           { ref: 'deadlift', ratio: 0.50 }, // Bent-Over BB Row
            pendlay_row:           { ref: 'deadlift', ratio: 0.45 }, // Pendlay / DB Chest Supported Row
            chest_supported_row:   { ref: 'deadlift', ratio: 0.42 }, // Máy/ghế tựa ngực kéo lưng
            single_arm_db_row:     { ref: 'deadlift', ratio: 0.22, isDumbbell: true }, // Chèo tạ đơn 1 tay
            db_batwing_row:        { ref: 'deadlift', ratio: 0.16, isDumbbell: true }, // DB Batwing Row mỗi bên
            renegade_row:          { ref: 'deadlift', ratio: 0.12, isDumbbell: true }, // Renegade Row mỗi bên
            seated_cable_row:      { ref: 'deadlift', ratio: 0.45 }, // Ngồi kéo cáp lưng
            pull_up:               { ref: 'deadlift', ratio: 0.45 }, // Pull-Ups / Lat Pulldown
            lat_pulldown_wide:     { ref: 'deadlift', ratio: 0.45 }, // Wide-Grip Lat Pulldown
            lat_pulldown_close:    { ref: 'deadlift', ratio: 0.48 }, // Close/Neutral Lat Pulldown
            lat_pulldown_single_arm:{ ref: 'deadlift', ratio: 0.22 }, // Single-Arm Lat Pulldown
            straight_arm_pulldown: { ref: 'deadlift', ratio: 0.20 }, // Kéo cáp tay thẳng
            face_pull:             { ref: 'deadlift', ratio: 0.18 }, // Face Pull dây thừng
            back_extension:        { ref: 'deadlift', ratio: 0.22 }, // Back Extension có tạ
            cable_pull_through:    { ref: 'deadlift', ratio: 0.30 }, // Cable Pull-Through
            cable_crunch:          { ref: 'deadlift', ratio: 0.25 }, // Gập bụng kéo cáp
            good_morning:          { ref: 'deadlift', ratio: 0.35 }, // Good Mornings
            kb_swing:              { ref: 'deadlift', ratio: 0.18 }, // Kettlebell/DB Swing
            farmer_walk_core:      { ref: 'deadlift', ratio: 0.25, isDumbbell: true }, // Farmer Walk mỗi bên
            farmers_walk:          { ref: 'deadlift', ratio: 0.25, isDumbbell: true }, // Farmer Walk mỗi bên

            // Nhóm ĐÙI / MÔNG / BẮP CHÂN (Dẫn xuất từ Squat 1RM)
            barbell_squat:         { ref: 'squat', ratio: 0.80 },  // Barbell Back Squat
            box_squat:             { ref: 'squat', ratio: 0.75 },  // Box Squat
            hack_squat:            { ref: 'squat', ratio: 0.85 },  // Hack Squat máy
            pendulum_squat:        { ref: 'squat', ratio: 0.65 },  // Pendulum Squat
            goblet_squat:          { ref: 'squat', ratio: 0.25 },  // Goblet Squat (1 quả)
            leg_press:             { ref: 'squat', ratio: 1.50 },  // 45° Leg Press
            leg_press_high_foot:   { ref: 'squat', ratio: 1.45 },  // High-Foot Leg Press
            leg_press_single_leg:  { ref: 'squat', ratio: 0.70 },  // Single-Leg Press
            leg_press_calf_raise:  { ref: 'squat', ratio: 1.00 },  // Leg Press Calf Press
            hip_thrust:            { ref: 'squat', ratio: 0.85 },  // Barbell Hip Thrust
            kas_glute_bridge:      { ref: 'squat', ratio: 0.80 },  // Kas Glute Bridge
            smith_hip_thrust:      { ref: 'squat', ratio: 0.90 },  // Smith Machine Hip Thrust
            smith_split_squat:     { ref: 'squat', ratio: 0.50 },  // Smith Bulgarian Split Squat
            glute_kickback:        { ref: 'squat', ratio: 0.15 },  // Cable Glute Kickback
            hip_abduction:         { ref: 'squat', ratio: 0.25 },  // Hip Abduction
            hip_adduction:         { ref: 'squat', ratio: 0.25 },  // Hip Adduction
            bulgarian_split_squat: { ref: 'squat', ratio: 0.22, isDumbbell: true },  // Bulgarian Split Squat mỗi bên
            poliquin_split_squat:  { ref: 'squat', ratio: 0.20, isDumbbell: true },  // Poliquin Split Squat mỗi bên
            curtsy_lunge:          { ref: 'squat', ratio: 0.18, isDumbbell: true },  // Curtsy Lunge mỗi bên
            box_step_up:           { ref: 'squat', ratio: 0.18, isDumbbell: true },  // Box Step-Up mỗi bên
            leg_curl_ext:          { ref: 'squat', ratio: 0.35 },  // Leg Extension / Leg Curl
            seated_leg_curl:       { ref: 'squat', ratio: 0.35 },  // Seated / Lying Leg Curl
            leg_extension:         { ref: 'squat', ratio: 0.40 },  // Seated Leg Extension
            calf_raise:            { ref: 'squat', ratio: 0.50 },  // Standing Calf Raise
            seated_calf_raise:     { ref: 'squat', ratio: 0.40 }   // Seated Calf Raise
        };

        const SOCIAL_FOODS_DB = {
            // Nhóm 1: Tiệc tùng / Đi nhậu / Tiếp khách & Đồ uống
            bia_nhau_combo: { group: '🍻 Tiệc tùng & Nhậu', name: 'Combo 3-5 Lon Bia + Đồ nhắm mồi tiệc', cal: 950, pro: 40, carb: 75, fat: 45 },
            lau_bo_ga: { group: '🍻 Tiệc tùng & Nhậu', name: '1 Suất Lẩu bò / Lẩu gà lá é + rau mì', cal: 680, pro: 45, carb: 55, fat: 28 },
            bbq_nuong: { group: '🍻 Tiệc tùng & Nhậu', name: '1 Bữa Tiệc nướng BBQ / Buffet thịt', cal: 780, pro: 55, carb: 30, fat: 48 },
            oc_nhau_via_he: { group: '🍻 Tiệc tùng & Nhậu', name: '1 Bữa Ốc / Hải sản vỉa hè + 2 bia', cal: 620, pro: 42, carb: 35, fat: 25 },
            bia_3_lon: { group: '🍻 Tiệc tùng & Nhậu', name: '3 Lon Bia (330ml/lon)', cal: 450, pro: 3, carb: 39, fat: 0 },
            bia_5_lon: { group: '🍻 Tiệc tùng & Nhậu', name: '5 Lon Bia tiếp khách', cal: 750, pro: 5, carb: 65, fat: 0 },
            ca_phe_sua_da: { group: '☕ Đồ uống', name: '1 Ly Cà phê sữa đá truyền thống', cal: 180, pro: 3, carb: 28, fat: 6 },
            ca_phe_muoi: { group: '☕ Đồ uống', name: '1 Ly Cà phê muối béo ngậy', cal: 220, pro: 3, carb: 32, fat: 9 },
            tra_sua_M: { group: '☕ Đồ uống', name: '1 Ly Trà sữa Full Topping Trân châu', cal: 420, pro: 3, carb: 80, fat: 10 },

            // Nhóm 2: Món ăn ngoài & Điểm tâm Việt Nam
            pho_bo: { group: '🍜 Món nước & Cơm Việt', name: '1 Tô Phở bò tái nạm chín', cal: 450, pro: 25, carb: 60, fat: 12 },
            bun_bo_hue: { group: '🍜 Món nước & Cơm Việt', name: '1 Tô Bún bò Huế chả cua', cal: 530, pro: 28, carb: 62, fat: 18 },
            com_tam_suon: { group: '🍜 Món nước & Cơm Việt', name: '1 Đĩa Cơm tấm sườn bì chả', cal: 620, pro: 32, carb: 75, fat: 20 },
            banh_mi_thit: { group: '🍜 Món nước & Cơm Việt', name: '1 Ổ Bánh mì thịt nguội / pate chả', cal: 420, pro: 16, carb: 52, fat: 16 },
            xoi_man: { group: '🍜 Món nước & Cơm Việt', name: '1 Gói Xôi mặn thập cẩm lạp xưởng', cal: 490, pro: 15, carb: 68, fat: 17 },
            bun_cha_hn: { group: '🍜 Món nước & Cơm Việt', name: '1 Suất Bún chả Hà Nội', cal: 550, pro: 26, carb: 64, fat: 20 },
            hu_tieu_nam_vang: { group: '🍜 Món nước & Cơm Việt', name: '1 Tô Hủ tiếu Nam Vang', cal: 430, pro: 22, carb: 58, fat: 11 },
            mi_quang: { group: '🍜 Món nước & Cơm Việt', name: '1 Tô Mì Quảng tôm thịt', cal: 480, pro: 24, carb: 60, fat: 15 },
            com_ga_xoi_mo: { group: '🍜 Món nước & Cơm Việt', name: '1 Đĩa Cơm gà xối mỡ giòn', cal: 680, pro: 30, carb: 78, fat: 26 },
            bun_dau_mam_tom: { group: '🍜 Món nước & Cơm Việt', name: '1 Mẹt Bún đậu mắm tôm thập cẩm', cal: 650, pro: 32, carb: 65, fat: 28 },
            banh_cuon: { group: '🍜 Món nước & Cơm Việt', name: '1 Đĩa Bánh cuốn chả lụa', cal: 380, pro: 14, carb: 58, fat: 10 },
            mi_goi_trung: { group: '🍜 Món nước & Cơm Việt', name: '1 Tô Mì tôm bò + 1 Trứng gà', cal: 430, pro: 14, carb: 54, fat: 17 },

            // Nhóm 3: Fastfood & Tráng miệng
            pizza_2_mieng: { group: '🍕 Fastfood', name: '2 Miếng Pizza cỡ vừa', cal: 540, pro: 22, carb: 62, fat: 22 },
            ga_ran_2_mieng: { group: '🍕 Fastfood', name: '2 Miếng Gà rán giòn KFC/Lotte', cal: 520, pro: 34, carb: 24, fat: 32 },
            banh_ngot_1_mieng: { group: '🍕 Fastfood', name: '1 Miếng Bánh ngọt / Tiramisu', cal: 340, pro: 5, carb: 42, fat: 17 }
        };

        const HOUSEHOLD_PORTION_SHORT_NAMES = {
            chicken_breast: 'Ức gà chín',
            chicken_thigh: 'Má đùi gà chín',
            pork_lean: 'Thịt lợn nạc chín',
            beef_lean: 'Thịt bò chín',
            tilapia: 'Cá phi-lê chín',
            salmon: 'Cá hồi chín',
            shrimp: 'Tôm nõn chín',
            duck_breast: 'Ức vịt chín',
            squid: 'Mực chín',
            tuna_can: 'Cá ngừ ngâm nước',
            tofu: 'Đậu phụ trắng',
            greek_yogurt: 'Sữa chua Hy Lạp',
            white_rice: 'Cơm trắng',
            brown_rice: 'Cơm gạo lứt',
            noodles: 'Bún/Phở tươi',
            pho_banh: 'Bánh phở',
            sweet_potato: 'Khoai lang luộc',
            potato: 'Khoai tây luộc',
            oats: 'Yến mạch',
            banana: 'Chuối chín',
            whole_bread: 'Bánh mì nguyên cám',
            corn: 'Ngô luộc',
            broccoli: 'Bông cải',
            bok_choy: 'Cải ngọt',
            morning_glory: 'Rau muống',
            cabbage: 'Bắp cải',
            cucumber: 'Dưa chuột/Cà chua',
            mushroom: 'Nấm',
            good_fat: 'Dầu oliu/Hạt'
        };

        // =========================================================================
        // D1-D4 (v13.4.0): THỰC ĐƠN THÂN THIỆN ĐỜI THƯỜNG & TAG TÙY CHỌN SUPPLEMENT
        // =========================================================================
        const FRIENDLY_MEAL_PRESETS = {
            family_vn: {
                key: 'family_vn',
                icon: '🏠',
                label: 'Cơm nhà VN (3 bữa)',
                desc: 'Ăn chung mâm cơm gia đình — không cần nấu 2 nồi riêng, ước lượng bằng Bát cơm & Lòng bàn tay.',
                mealsCount: '3',
                mealTimingMode: 'even',
                isFriendlyMealMode: true,
                isHouseholdPortionMode: true,
                isFamilyMealPrepMode: true,
                meatSource1: 'pork_lean',
                meatSource2: 'tilapia',
                carbSource1: 'white_rice',
                carbSource2: 'sweet_potato',
                vegSource1: 'bok_choy',
                vegSource2: 'morning_glory',
                customWholeEggs: 2,
                customEggWhites: 0
            },
            office_busy: {
                key: 'office_busy',
                icon: '🏢',
                label: 'Văn phòng bận (3+1 bữa)',
                desc: 'Sáng nhanh 5p • Trưa dễ gọi cơm quán/hộp chuẩn Macro • Xế chiều gọn nhẹ • Tối nhẹ bụng.',
                mealsCount: '4',
                mealTimingMode: 'afternoon',
                isFriendlyMealMode: true,
                isHouseholdPortionMode: true,
                isFamilyMealPrepMode: false,
                meatSource1: 'chicken_breast',
                meatSource2: 'beef_lean',
                carbSource1: 'white_rice',
                carbSource2: 'whole_bread',
                vegSource1: 'broccoli',
                vegSource2: 'cucumber',
                customWholeEggs: 2,
                customEggWhites: 0
            },
            eatclean_15m: {
                key: 'eatclean_15m',
                icon: '🍳',
                label: 'Eat Clean 15p (4 bữa)',
                desc: 'Toàn món áp chảo / luộc / nồi chiên không dầu 15 phút là xong, ít dầu mỡ, ít rửa bát.',
                mealsCount: '4',
                mealTimingMode: 'afternoon',
                isFriendlyMealMode: true,
                isHouseholdPortionMode: true,
                isFamilyMealPrepMode: false,
                meatSource1: 'chicken_breast',
                meatSource2: 'salmon',
                carbSource1: 'sweet_potato',
                carbSource2: 'oats',
                vegSource1: 'broccoli',
                vegSource2: 'mushroom',
                customWholeEggs: 2,
                customEggWhites: 2
            },
            athlete_pro: {
                key: 'athlete_pro',
                icon: '🏋️',
                label: 'VĐV / Cân gram (Chi tiết)',
                desc: 'Chế độ chuẩn PT/VĐV: hiển thị gram sống/chín tiểu ly & tối ưu Nutrient Timing quanh buổi tập.',
                mealsCount: '4',
                mealTimingMode: 'afternoon',
                isFriendlyMealMode: false,
                isHouseholdPortionMode: false,
                isFamilyMealPrepMode: false,
                meatSource1: 'chicken_breast',
                meatSource2: 'beef_lean',
                carbSource1: 'white_rice',
                carbSource2: 'sweet_potato',
                vegSource1: 'broccoli',
                vegSource2: 'bok_choy',
                customWholeEggs: 2,
                customEggWhites: 4
            }
        };

        const SUPPLEMENT_TAGS_META = {
            whey_1: {
                key: 'whey_1',
                icon: '🥛',
                label: 'Whey Protein (1 muỗng)',
                short: 'Whey 1 muỗng',
                slot: 'workout',
                wheyScoops: 1,
                badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
                timingLabel: 'Sau tập / Bữa phụ',
                tip: 'Pha 1 muỗng (~25g Đạm) với 250ml nước mát — tự động giảm bớt lượng thịt trong ngày cho dễ ăn!'
            },
            whey_2: {
                key: 'whey_2',
                icon: '🥛',
                label: 'Whey Protein (2 muỗng)',
                short: 'Whey 2 muỗng',
                slot: 'workout_split',
                wheyScoops: 2,
                badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                timingLabel: 'Sáng + Sau tập',
                tip: 'Chia 2 lần (1 muỗng sáng/phụ + 1 muỗng sau tập, ~50g Đạm) — tự trừ 50g Đạm khỏi phần thịt.'
            },
            creatine: {
                key: 'creatine',
                icon: '⚡',
                label: 'Creatine 5g/ngày',
                short: 'Creatine 5g',
                slot: 'workout',
                badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
                timingLabel: 'Sau tập / Bữa chính',
                tip: 'Uống đều 5g Creatine Monohydrate mỗi ngày cùng bữa ăn & uống thêm +500ml nước lọc để tăng sức mạnh.'
            },
            omega_d3: {
                key: 'omega_d3',
                icon: '🐟',
                label: 'Omega-3 + Vitamin D3',
                short: 'Omega-3 + D3',
                slot: 'breakfast',
                badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                timingLabel: 'Ngay sau bữa Sáng',
                tip: 'Uống 1–2 viên dầu cá Omega-3 + 2000 IU D3 ngay sau bữa có chất béo tốt để hấp thu tối đa.'
            },
            pre_caffeine: {
                key: 'pre_caffeine',
                icon: '☕',
                label: 'Cà phê đen / Pre-Workout',
                short: 'Cà phê / Pre',
                slot: 'preworkout',
                badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
                timingLabel: 'Trước tập 30 phút',
                tip: '1 ly cà phê đen không đường hoặc 1/2–1 muỗng Pre trước tập 30p (⚠️ Tránh dùng sau 17h để không mất ngủ).'
            },
            electrolytes: {
                key: 'electrolytes',
                icon: '💧',
                label: 'Điện giải / EAA trong tập',
                short: 'Điện giải / EAA',
                slot: 'workout',
                badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
                timingLabel: 'Nhấp trong lúc tập',
                tip: 'Pha 500–700ml nước + gói điện giải/EAA uống rải đều suốt buổi tập giúp chống chuột rút & giữ sức bền.'
            }
        };

        const VIETNAMESE_DISH_SUGGESTIONS = {
            chicken_breast: [
                { dish: 'Gà áp chảo tỏi tiêu / Nồi chiên 180°C (12p)', tip: 'Ướp chút tiêu, tỏi băm & xì dầu nhạt — mềm ẩm không bị khô bã.' },
                { dish: 'Ức gà luộc xé phay chấm muối tiêu chanh', tip: 'Luộc sôi nhỏ lửa 12p rồi ngâm nước nóng 5p giúp thịt cực mềm.' },
                { dish: 'Gà kho gừng nhạt kiểu cơm nhà ít dầu', tip: 'Rim với gừng sợi + nước mắm nhạt (không đường), cực đưa cơm.' }
            ],
            chicken_thigh: [
                { dish: 'Má đùi gà bỏ da nướng nồi chiên (180°C/15p)', tip: 'Mềm mọng dễ ăn hơn ức gà, chấm tương ớt hoặc xì dầu tỏi.' },
                { dish: 'Gà rim sả ớt nhạt ít dầu', tip: 'Dùng 1 thìa cà phê dầu ăn, thơm mùi sả ăn rất bắt cơm.' }
            ],
            pork_lean: [
                { dish: 'Thịt thăn heo luộc thái mỏng chấm mắm gừng', tip: 'Nấu chung nồi với gia đình, gắp đúng phần nạc thái mỏng.' },
                { dish: 'Thịt nạc rang cháy cạnh ít dầu (không đường)', tip: 'Áp chảo xém cạnh rồi rưới 1 thìa nước mắm tỏi ớt thơm lừng.' },
                { dish: 'Thịt nạc băm hấp nấm / nấu canh rau củ', tip: 'Mềm dễ tiêu, cực hợp bữa tối nhẹ bụng kiểu Việt.' }
            ],
            beef_lean: [
                { dish: 'Bò áp chảo tiêu đen tái vừa (3p/mặt)', tip: 'Áp chảo lửa lớn nhanh tay để thịt ngọt mềm, không bị dai.' },
                { dish: 'Bò xào hành tây / bông cải ít dầu', tip: 'Xào nhanh với 1 thìa dầu oliu + tỏi đập dập.' },
                { dish: 'Bò nhúng nước dùng nóng ăn kèm bún/phở', tip: 'Đổi gió cực ngon, dễ tiêu hóa trước hoặc sau tập.' }
            ],
            tilapia: [
                { dish: 'Cá phi-lê hấp gừng hành kiểu cơm nhà', tip: 'Hấp 10p với gừng hành & 1 thìa xì dầu — thanh đạm, 0 dầu mỡ.' },
                { dish: 'Cá phi-lê nướng nồi chiên sốt chanh tỏi', tip: 'Lót giấy nến nướng 180°C/12p, mặt ngoài hơi xém cực thơm.' },
                { dish: 'Cá sốt cà chua nhạt ít dầu', tip: 'Sốt từ cà chua tươi băm nhỏ, ăn cùng cơm trắng rất dễ vào.' }
            ],
            salmon: [
                { dish: 'Cá hồi áp chảo da giòn + tiêu chanh', tip: 'Không cần thêm dầu vì cá hồi đã có sẵn Omega-3 tự nhiên.' },
                { dish: 'Cá hồi nướng nồi chiên không dầu (180°C/10p)', tip: 'Rắc muối hồng + tiêu đen, 10 phút có ngay bữa ăn nhà hàng.' }
            ],
            shrimp: [
                { dish: 'Tôm hấp sả gừng giữ vị ngọt tự nhiên', tip: 'Siêu nhanh 5 phút, đạm sạch dễ tiêu, chấm muối tiêu chanh.' },
                { dish: 'Tôm rim tỏi nhạt (không đường)', tip: 'Đảo lửa vừa với tỏi băm và chút nước mắm ngon.' }
            ],
            duck_breast: [
                { dish: 'Ức vịt bỏ da áp chảo sốt tiêu đen', tip: 'Bỏ lớp mỡ da, áp chảo lửa vừa giữ độ mềm ngọt như bò.' }
            ],
            squid: [
                { dish: 'Mực hấp gừng sả chấm mắm gừng', tip: 'Hấp nhanh 5–7p giữ độ giòn ngọt, ít béo siêu sạch.' }
            ],
            tuna_can: [
                { dish: 'Salad cá ngừ trộn dưa chuột & cà chua', tip: 'Mở hộp chắt nước, trộn ngay trong 3 phút — cứu cánh dân văn phòng!' }
            ],
            tofu: [
                { dish: 'Đậu phụ non hấp xì dầu hành lá / sốt cà chua', tip: 'Thanh đạm, nhẹ bụng, đạm thực vật dễ tiêu cho bữa tối.' }
            ],
            eggs_breakfast: [
                { dish: 'Trứng ốp la / trứng luộc lòng đào nhanh 5p', tip: 'Dùng chảo chống dính xịt ít dầu, ăn kèm bánh mì nguyên cám hoặc cơm.' },
                { dish: 'Trứng bác cà chua hành lá kiểu Việt', tip: 'Đánh tan trứng xào nhanh với cà chua chín — mềm ngon cực dễ ăn sáng.' }
            ],
            office_lunch_tip: '🏢 Mẹo ăn cơm quán buổi trưa: Chọn món thịt luộc / gà nướng bỏ da / cá hấp, hạn chế đồ chiên rán & dặn quán lấy vừa đúng phần cơm.'
        };

        const EXCEL_ADDITIONAL_EXERCISES = [
            { id: 'hip_thrust', cat: 'legs', equipment: 'free_weights', name: 'Barbell / DB Hip Thrust (Đẩy hông tạ đòn/đơn)', muscle: 'Cơ mông lớn (Gluteus Maximus), Đùi sau', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Tựa lưng ghế ngang bả vai, tạ ngang hông, đẩy siết mông tối đa ở đỉnh 1-2s, mắt nhìn thẳng.', svgType: 'legs_glutes', rmRef: 'squat', rmRatio: 1.0, anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'good_morning', cat: 'legs', equipment: 'free_weights', name: 'BB / Zercher / Goblet Good Morning (Gập hông)', muscle: 'Chuỗi cơ sau, Đùi sau, Mông, Lưng dưới', type: 'Compound', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Gồng chặt core, đẩy hông ra sau giữ lưng thẳng tự nhiên, kích hoạt sâu chuỗi cơ sau.', svgType: 'legs_hams', rmRef: 'deadlift', rmRatio: 0.35, anatomy: { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['lats', 'core'] } },
            { id: 'box_squat', cat: 'legs', equipment: 'free_weights', name: 'Barbell Box Squat (Gánh tạ chạm bục)', muscle: 'Đùi trước, Mông, Chuỗi sau', type: 'Compound', defaultSets: 5, defaultReps: '6-8', defaultRest: 120, cue: 'Ngồi kiểm soát chạm nhẹ bục (không thả lỏng lưng), đạp mạnh gót chân vươn thẳng lên.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.8, anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'goblet_squat', cat: 'legs', equipment: 'free_weights', name: 'DB Heel-Elevated Goblet Squat (Squat tạ đơn kê cao gót)', muscle: 'Đùi trước (Quads), Mông', type: 'Compound', defaultSets: 4, defaultReps: '15', defaultRest: 60, cue: 'Ôm tạ đơn trước ngực, kê cao gót chân lên bánh tạ giúp xuống sâu tối đa và dồn lực vào cơ đùi trước.', svgType: 'legs_quads', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'core'] } },
            { id: 'sumo_deadlift', cat: 'legs', equipment: 'free_weights', name: 'Sumo Deadlift / DB Sumo Squat', muscle: 'Mông, Đùi trong, Đùi sau, Lưng', type: 'Compound', defaultSets: 5, defaultReps: '6-8', defaultRest: 120, cue: 'Đứng chân rộng, mũi chân mở 45 độ trùng hướng gối, giữ lưng thẳng, đạp sàn kéo tạ sát ống quyển.', svgType: 'legs_glutes', rmRef: 'deadlift', rmRatio: 0.85, anatomy: { view: 'back', primary: ['glutes', 'hamstrings'], secondary: ['quads', 'lats'] } },
            { id: 'poliquin_split_squat', cat: 'legs', equipment: 'free_weights', name: 'Poliquin / DB Split Squat (Chùng chân tại chỗ)', muscle: 'Đùi trước, Cơ mông, Khớp gối', type: 'Compound', defaultSets: 4, defaultReps: '12/12', defaultRest: 30, cue: 'Hạ trọng tâm kiểm soát, giữ thăng bằng chân trụ, không để gối sụp vào trong.', svgType: 'legs_quads', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'calves'] } },
            { id: 'sissy_squat', cat: 'legs', equipment: 'bodyweight', name: 'Sissy Squats / Unilateral Leg Press', muscle: 'Cô lập Đùi trước (Quads Stretch)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Đẩy gối về trước và ngả lưng nhẹ để kéo căng tối đa cơ tứ đầu đùi.', svgType: 'legs_quads', anatomy: { view: 'front', primary: ['quads'], secondary: ['core', 'calves'] } },
            { id: 'hip_abduction', cat: 'legs', equipment: 'cable', name: 'Standing Cable Hip Abduction (Đá ngang dây cáp mông nhỡ)', muscle: 'Cơ mông nhỡ (Gluteus Medius)', type: 'Isolation', defaultSets: 4, defaultReps: '15-20/bên', defaultRest: 45, cue: 'Đeo dây cổ chân vào ròng rọc thấp, đứng ngang khung cáp, đá chân ngang chéo sau 15° để làm đầy hõm mông hai bên.', svgType: 'legs_glutes', anatomy: { view: 'back', primary: ['glutes'], secondary: [] } },
            { id: 'glute_kickback', cat: 'legs', equipment: 'cable', name: 'Cable Glute Kickback / Cable Pull Through', muscle: 'Cô lập Cơ mông trên & Mông lớn', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Đá cáp chéo ra sau 45 độ hoặc kéo cáp qua háng, siết cứng cơ mông ở đỉnh.', svgType: 'legs_glutes', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings'] } },
            { id: 'glute_bridge_frog', cat: 'legs', equipment: 'free_weights', name: 'DB Glute Bridge / Frog Pumps (Đẩy hông sàn)', muscle: 'Kích hoạt & Bơm máu Cơ mông', type: 'Isolation', defaultSets: 3, defaultReps: '20-30', defaultRest: 45, cue: 'Nằm sàn đẩy hông siết mông ở đỉnh 1-2s, không ưỡn cong thắt lưng quá mức.', svgType: 'legs_glutes', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings'] } },
            { id: 'box_step_up', cat: 'legs', equipment: 'free_weights', name: 'DB Box Step-up / Walking Lunges', muscle: 'Đùi trước, Cơ mông lớn', type: 'Compound', defaultSets: 3, defaultReps: '12-15/chân', defaultRest: 45, cue: 'Dồn trọng tâm vào gót chân trụ trên bục, hạn chế dùng lực nhún từ chân dưới.', svgType: 'legs_glutes', anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'calves'] } },
            { id: 'kb_swing', cat: 'legs', equipment: 'free_weights', name: 'Dumbbell Swing (Vung tạ đơn phát lực hông)', muscle: 'Chuỗi cơ sau, Mông, Thể lực tim mạch', type: 'Compound', defaultSets: 3, defaultReps: '15-20', defaultRest: 60, cue: 'Dùng lực bật bản lề hông (Hip Hinge) bùng nổ để vung tạ đơn ngang ngực, không dùng tay nâng.', svgType: 'legs_hams', anatomy: { view: 'back', primary: ['glutes', 'hamstrings'], secondary: ['lats', 'shoulders'] } },
            { id: 'block_pull', cat: 'back', equipment: 'free_weights', name: 'Block Pull / Rack Pull (Kéo tạ đòn trên khung Rack)', muscle: 'Độ dày toàn bộ Lưng, Chuỗi cơ sau', type: 'Compound', defaultSets: 5, defaultReps: '6-8', defaultRest: 120, cue: 'Thanh đòn đặt trên chốt an toàn khung Rack ngang gối, gồng chặt core, kéo khóa hông siết chặt lưng trên.', svgType: 'back_full', rmRef: 'deadlift', rmRatio: 0.9, anatomy: { view: 'back', primary: ['lats', 'glutes'], secondary: ['hamstrings', 'shoulders'] } },
            { id: 'pendlay_row', cat: 'back', equipment: 'free_weights', name: 'Pendlay Row / Incline Bench DB Row (Chèo tạ đòn / Tạ đơn)', muscle: 'Lưng giữa, Xô, Cơ trám (Rhomboids)', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 75, cue: 'Triệt tiêu quán tính đung đưa lưng, kéo cùi chỏ mạnh ra sau và ép chặt hai bả vai.', svgType: 'back_mid', rmRef: 'deadlift', rmRatio: 0.5, anatomy: { view: 'back', primary: ['lats'], secondary: ['shoulders', 'biceps'] } },
            { id: 'single_arm_db_row', cat: 'back', equipment: 'free_weights', name: 'Single-Arm DB Row / Batwing Row (Chèo tạ đơn)', muscle: 'Cơ xô (Lats), Lưng giữa', type: 'Compound', defaultSets: 3, defaultReps: '10-12/bên', defaultRest: 45, cue: 'Giữ lưng thẳng song song sàn, kéo tạ theo đường vòng cung sát sườn về phía hông.', svgType: 'back_lats', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'straight_arm_pulldown', cat: 'back', equipment: 'cable', name: 'Straight Arm Cable Pulldown / DB Pullover', muscle: 'Cô lập Cơ xô (Lats) & Mở rộng lồng ngực', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Giữ khuỷu tay hơi cong cố định, dùng cơ xô ép thẳng cánh tay xuống sát đùi trên khung cáp cao.', svgType: 'back_lats', anatomy: { view: 'back', primary: ['lats'], secondary: ['triceps', 'core'] } },
            { id: 'back_extension', cat: 'back', equipment: 'cable', name: 'Cable Pull-Through / Back Extension (Lưng dưới & Chuỗi sau)', muscle: 'Lưng dưới (Erector Spinae), Cơ mông', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 60, cue: 'Gập tại khớp hông với dây cáp thấp qua háng (hoặc ghế 45° nếu có), siết chặt mông khi đứng thẳng.', svgType: 'back_full', anatomy: { view: 'back', primary: ['glutes', 'lats'], secondary: ['hamstrings'] } },
            { id: 'trx_y_pull', cat: 'back', equipment: 'smith', name: 'Smith Inverted Row / Cable Y-Raise (Kéo xà Smith / Cáp chữ Y)', muscle: 'Lưng trên, Bả vai, Cơ xoay vai', type: 'Isolation', defaultSets: 3, defaultReps: '15', defaultRest: 45, cue: 'Kích hoạt nhóm cơ giữ ổn định xương bả vai bằng thanh Smith hoặc cáp thấp chéo tay chữ Y.', svgType: 'back_mid', anatomy: { view: 'back', primary: ['shoulders', 'lats'], secondary: ['biceps'] } },
            { id: 'db_bench_press', cat: 'chest', equipment: 'free_weights', name: 'Dumbbell Flat Bench Press (Đẩy ngực ngang tạ đơn)', muscle: 'Ngực giữa, Tay sau, Vai trước', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 75, cue: 'Hạ tạ mở rộng lồng ngực với cùi chỏ khép góc 45 độ an toàn cho khớp vai.', svgType: 'chest_mid', rmRef: 'bench', rmRatio: 0.35, anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'push_up', cat: 'chest', equipment: 'bodyweight', name: 'Push-Ups / Drop-set Push-Ups (Hít đất)', muscle: 'Ngực, Tay sau, Core', type: 'Compound', defaultSets: 3, defaultReps: 'Failure', defaultRest: 60, cue: 'Giữ thân người thẳng như tấm ván từ đầu tới gót chân, hạ ngực sát sàn.', svgType: 'chest_mid', anatomy: { view: 'front', primary: ['chest'], secondary: ['triceps', 'shoulders', 'core'] } },
            { id: 'arnold_press', cat: 'shoulders', equipment: 'free_weights', name: 'Seated DB Shoulder Press / Arnold Press / Z-Press', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Ngồi thẳng lưng hoặc quỳ gối, đẩy tạ qua đầu có kiểm soát, không ưỡn võng thắt lưng.', svgType: 'shoulders_front', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps', 'core'] } },
            { id: 'landmine_press', cat: 'shoulders', equipment: 'free_weights', name: 'Landmine Press / Trap-3 Raise / Upright Row', muscle: 'Vai trước, Vai giữa, Cầu vai dưới (Trap 3)', type: 'Compound', defaultSets: 3, defaultReps: '12-15', defaultRest: 45, cue: 'Đẩy thanh đòn gài góc khung Rack theo góc chéo tự nhiên giúp giảm áp lực cọ xát khớp vai.', svgType: 'shoulders_front', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['chest', 'triceps'] } },
            { id: 'skull_crusher', cat: 'arms', equipment: 'free_weights', name: 'EZ-Bar / Incline DB Skull Crushers (Tay sau)', muscle: 'Đầu dài & Đầu ngoài cơ Tay sau (Triceps)', type: 'Isolation', defaultSets: 3, defaultReps: '8-12', defaultRest: 60, cue: 'Cố định cánh tay vuông góc, hạ tạ về phía trán hoặc sau đầu rồi duỗi mạnh.', svgType: 'arms_triceps', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },
            { id: 'preacher_curl', cat: 'arms', equipment: 'free_weights', name: 'Incline Bench / EZ-Bar Preacher Curl (Cuốn tay trước tựa ghế dốc 45°)', muscle: 'Đầu ngắn cơ Tay trước (Biceps Peak)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Tựa ngực và bắp tay lên mặt lưng ghế dốc 45°, cuốn tạ đơn hoặc EZ-Bar hết biên độ và hạ chậm 3 giây.', svgType: 'arms_biceps', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'farmer_walk_core', cat: 'arms', equipment: 'free_weights', name: 'DB Farmer Walk / Suitcase Carry / Pallof Press (Core & Lực nắm)', muscle: 'Toàn bộ Core chống xoay, Cẳng tay, Khung chậu', type: 'Isolation', defaultSets: 3, defaultReps: '40-60m / 15 reps', defaultRest: 45, cue: 'Gồng cứng thành bụng 360 độ, giữ cột sống và khung chậu cân bằng tuyệt đối.', svgType: 'core_abs', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders', 'quads'] } }
        ];

        const EXCEL_INJURY_RULES = {
            lower_back: {
                warnings: {
                    good_morning: '🚨 Áp lực mô-men xoắn lên L4-L5 rất lớn: Khuyên đổi sang Glute Bridge hoặc Hip Thrust.',
                    block_pull: '🚨 Tải trọng dọc cột sống cao: Bắt buộc đeo Lifting Straps, gồng chặt Core và giữ RPE ≤ 7.',
                    sumo_deadlift: '🚨 Giữ lưng thẳng trung lập, nếu đau thắt lưng hãy đổi sang Hip Thrust.',
                    box_squat: '🚨 Tuyệt đối không thả rơi mông đập xuống bục gây chấn động đĩa đệm.',
                    pendlay_row: '🚨 Chuyển sang biến thể Seal Row / Chest-Supported Row (Tì ngực ghế) để giải phóng lưng dưới.',
                    kb_swing: '🚨 Chuyển động giật bản lề hông tốc độ cao dễ gây co thắt lưng dưới: Đổi sang Cable Pull Through.'
                },
                swaps: {
                    good_morning: 'hip_thrust',
                    block_pull: 'seated_cable_row',
                    sumo_deadlift: 'hip_thrust',
                    pendlay_row: 'seated_cable_row',
                    kb_swing: 'glute_kickback'
                }
            },
            knee_pain: {
                warnings: {
                    sissy_squat: '🚨 RỦI RO RẤT CAO CHO GÂN BÁNH CHÈ: Bắt buộc đổi sang Hip Thrust hoặc RDL.',
                    goblet_squat: '🚨 Kê cao gót làm tăng lực đẩy gối về trước: Chỉ xuống biên độ không đau (RPE ≤ 7).',
                    poliquin_split_squat: '🚨 Tránh đẩy gối vượt quá xa mũi chân nếu đang viêm gân bánh chè.',
                    box_step_up: '🚨 Chọn bục thấp vừa phải, nhấn lực vào gót chân để kích hoạt mông thay vì khớp gối.'
                },
                swaps: {
                    sissy_squat: 'hip_thrust',
                    poliquin_split_squat: 'hip_thrust',
                    goblet_squat: 'box_squat'
                }
            },
            shoulder_pain: {
                warnings: {
                    arnold_press: '🚨 Xoay khớp vai dưới tải nặng dễ gây cọ xát chóp xoay: Khuyên đổi sang Landmine Press.',
                    db_bench_press: '🚨 Khép khuỷu tay góc 45 độ, không hạ tạ quá sâu dưới mặt phẳng thân người.',
                    push_up: '🚨 Khép cùi chỏ sát sườn, tránh mở khuỷu tay chữ T.'
                },
                swaps: {
                    arnold_press: 'landmine_press'
                }
            },
            wrist_elbow: {
                warnings: {
                    skull_crusher: '🚨 Áp lực lớn lên gân cơ tam đầu & khuỷu tay: Khuyên đổi sang Cable Tricep Pushdown với dây thừng.',
                    preacher_curl: '🚨 Không duỗi khóa trắng khớp khuỷu ở điểm dưới cùng của ghế Scott.',
                    block_pull: '🚨 Bắt buộc dùng Lifting Straps để bảo vệ cổ tay và khuỷu tay.'
                },
                swaps: {
                    skull_crusher: 'tricep_pushdown'
                }
            }
        };

        const EXCEL_WORKOUT_PROGRAMS = {
            powerbuilding_531: {
                title: '🏋️ Powerbuilding 5/3/1 (Sức mạnh + Cơ)',
                desc: 'Mục tiêu: Đẩy tạ nặng Squat, Bench, Deadlift, OHP theo chu kỳ % 1RM (Tuần 1 80%, Tuần 2 85%, Tuần 3 90%, Tuần 4 Deload 60%) + Bơm cơ phì đại (Hypertrophy accessories).',
                warmup: '🔥 Khởi động: Làm ấm khớp vai, háng và lưng dưới 5-8 phút. Thực hiện 2-3 hiệp nhẹ tăng dần trước khi vào hiệp chính.',
                schedule: {
                    day_1: { title: 'Buổi 1: Heavy Squat (5/3/1 Wave) & Phụ Trợ Đùi Trước', items: [
                        { id: 'barbell_squat', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước, Mông', sets: 4, reps: '5-5-5-3', note: '5/3/1 Wave • RPE 8.5', rest: 150, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước (Quads)', sets: 3, reps: '8-10', note: 'Phì đại cơ đùi', rest: 90, tempo: '3-0-1-0', rir: '1 RIR' },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: 'Cân bằng đơn bên', rest: 90, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước (Quadriceps)', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Standing Calf Raise (Nhón bắp chân)', muscle: 'Bắp chân (Calves)', sets: 3, reps: '15-20', note: 'Giãn sâu gót', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise (Treo người nâng chân)', muscle: 'Cơ bụng (Core)', sets: 3, reps: '12-15', note: 'Khóa chặt xương chậu', rest: 60, tempo: '2-1-1-1', rir: '2 RIR' }
                    ]},
                    day_2: { title: 'Buổi 2: Heavy Bench Press (5/3/1 Wave) & Phụ Trợ Ngực / Tay Sau', items: [
                        { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa, Vai trước, Tay sau', sets: 4, reps: '5-5-5-3', note: '5/3/1 Wave • RPE 8.5', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'incline_db_bench', name: 'Incline Dumbbell Bench Press (Đẩy ngực dốc lên tạ đơn)', muscle: 'Ngực trên', sets: 3, reps: '8-10', note: 'Mở rộng lồng ngực', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'chest_dips', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới, Tay sau', sets: 3, reps: '8-12', note: 'Đổ người 30 độ', rest: 90, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Cô lập Ngực giữa', sets: 3, reps: '12-15', note: 'Ép sát cùi chỏ', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise (Bay vai ngang kéo cáp)', muscle: 'Vai giữa (Side Delts)', sets: 3, reps: '12-15', note: 'Sức căng liên tục', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau (Triceps)', sets: 3, reps: '10-12', note: 'Khóa khớp khuỷu tay', rest: 60, tempo: '2-0-1-1', rir: '1 RIR' }
                    ]},
                    day_3: { title: 'Buổi 3: Heavy Deadlift (5/3/1 Wave) & Độ Dày Lưng Xô / Đùi Sau', items: [
                        { id: 'deadlift', name: 'Conventional / Sumo Deadlift (Kéo lưng đòn)', muscle: 'Chuỗi sau, Lưng dưới, Đùi sau', sets: 4, reps: '5-5-3-3', note: '5/3/1 Wave • RPE 9', rest: 180, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'chest_supported_row', name: 'Chest-Supported Dumbbell / T-Bar Row', muscle: 'Độ dày Lưng giữa, Traps', sets: 4, reps: '8-10', note: 'An toàn đĩa đệm L4-L5', rest: 90, tempo: '2-0-1-1', rir: '1-2 RIR' },
                        { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô (Lats)', sets: 3, reps: '8-12', note: 'Mở rộng xô', rest: 90, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau (Hamstrings)', sets: 3, reps: '12-15', note: 'Cô lập gân kheo', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Khớp xoay vai', sets: 3, reps: '15', note: 'Bảo vệ khớp vai', rest: 60, tempo: '2-1-1-2', rir: '2 RIR' },
                        { id: 'barbell_curl', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước (Biceps)', sets: 3, reps: '8-10', note: 'Khóa cùi chỏ sát sườn', rest: 60, tempo: '2-0-1-1', rir: '1 RIR' }
                    ]},
                    day_4: { title: 'Buổi 4: Overhead Press (OHP 5/3/1) & Cánh Tay / Core', items: [
                        { id: 'overhead_press', name: 'Overhead Press - OHP (Đẩy vai đứng)', muscle: 'Vai trước, Vai giữa, Core', sets: 4, reps: '5-5-5-3', note: '5/3/1 Wave • RPE 8.5', rest: 120, tempo: '2-1-1-0', rir: '1-2 RIR' },
                        { id: 'db_batwing_row', name: 'Dumbbell Batwing Row (Chống gù & khóa lưng dưới)', muscle: 'Lưng giữa, Rhomboids', sets: 3, reps: '10-12', note: 'Giữ đỉnh 2 giây', rest: 75, tempo: '2-1-2-1', rir: '1-2 RIR' },
                        { id: 'reverse_pec_deck', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau (Rear Delts)', sets: 3, reps: '12-15', note: 'Dày vai sau 3D', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', sets: 3, reps: '10-12', note: 'Giãn đầu dài', rest: 60, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa cổ tay trung tính)', muscle: 'Cánh tay quay & Bắp tay ngoài', sets: 3, reps: '10-12', note: 'Dày cánh tay', rest: 60, tempo: '2-0-1-1', rir: '1-2 RIR' },
                        { id: 'cable_woodchopper', name: 'Cable Woodchopper (Kéo cáp chéo bổ củi)', muscle: 'Cơ liên sườn & Core chống xoay', sets: 3, reps: '12-15/bên', note: 'Gồng bụng xoay hông', rest: 60, tempo: '2-1-1-1', rir: '2 RIR' }
                    ]}
                }
            },

            home_dumbbell_bw: {
                title: '🏠 Home Gym (Tạ đơn & Bodyweight)',
                desc: 'Dành riêng cho học viên tập tại nhà hoặc phòng trọ chỉ với thảm và bộ tạ đơn tháo lắp 20kg. Tối ưu thời gian chịu tải (TUT) với nhịp độ Tempo 3-1-1-0.',
                warmup: '🔥 Khởi động: Xoay cổ tay, gối, khớp háng và 20 cái Jumping Jacks làm nóng người.',
                schedule: {
                    day_1: { title: 'Buổi 1: Home Upper A (Ngực, Lưng Xô & Tay Tại Nhà)', items: [
                        { id: 'db_floor_press', name: 'Dumbbell Floor Press (Nằm sàn đẩy tạ đơn)', muscle: 'Ngực giữa, Tay sau', sets: 4, reps: '10-12', note: 'Nằm thảm đẩy tạ đơn', rest: 75, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'db_batwing_row', name: 'Dumbbell Batwing Row (Kéo tạ đơn tựa ghế/giường)', muscle: 'Lưng giữa, Rhomboids', sets: 4, reps: '10-12', note: 'Ép bả vai giữ 2s', rest: 75, tempo: '2-1-2-1', rir: '1 RIR' },
                        { id: 'db_pullover', name: 'Dumbbell Pullover (Mở lồng ngực & Xô với tạ đơn)', muscle: 'Cơ xô, Ngực trên', sets: 3, reps: '12-15', note: 'Nằm vắt ngang mép giường', rest: 60, tempo: '3-1-1-0', rir: '2 RIR' },
                        { id: 'chair_tricep_dip', name: 'Chair / Bench Tricep Dip (Chống đẩy tay sau mép ghế)', muscle: 'Tay sau (Triceps)', sets: 3, reps: '12-15', note: 'Hạ sâu gập khuỷu tay 90 độ', rest: 60, tempo: '2-1-1-0', rir: '1-2 RIR' },
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa)', muscle: 'Tay trước', sets: 3, reps: '12-15', note: 'Cuốn kiểm soát', rest: 60, tempo: '2-0-1-1', rir: '1-2 RIR' }
                    ]},
                    day_2: { title: 'Buổi 2: Home Lower A (Đùi, Mông & Core Chống Gù Tại Nhà)', items: [
                        { id: 'goblet_squat', name: 'Dumbbell Goblet Squat (Squat ôm tạ đơn trước ngực)', muscle: 'Đùi trước, Mông', sets: 4, reps: '12-15', note: 'Ôm tạ đơn 10-15kg sát ngực', rest: 75, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat mép giường khách sạn', muscle: 'Đùi trước, Mông', sets: 3, reps: '10-12/chân', note: 'Kê chân sau lên giường/ghế', rest: 75, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'db_rdl', name: 'Dumbbell Romanian Deadlift (RDL với 2 tạ đơn)', muscle: 'Đùi sau, Mông', sets: 4, reps: '12-15', note: 'Đẩy hông về sau tối đa', rest: 75, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'glute_bridge', name: 'Bodyweight / Band Glute Bridge (Cầu mông sàn)', muscle: 'Cơ mông', sets: 3, reps: '15-20', note: 'Siết mông 2 giây ở đỉnh', rest: 45, tempo: '2-0-1-2', rir: '2 RIR' },
                        { id: 'single_leg_calf_raise', name: 'Single-Leg Standing Calf Raise (Nhón bắp chân 1 chân)', muscle: 'Bắp chân', sets: 3, reps: '15/chân', note: 'Đứng bậc thềm', rest: 45, tempo: '2-2-1-1', rir: '1 RIR' },
                        { id: 'deadbug', name: 'Deadbug (Bọ chết kích hoạt Core sâu)', muscle: 'Core sâu, Thắt lưng L4-L5', sets: 3, reps: '12/bên', note: 'Dán chặt thắt lưng xuống thảm', rest: 45, tempo: '3-1-2-1', rir: '2 RIR' }
                    ]},
                    day_3: { title: 'Buổi 3: Home Upper B (Chống Đẩy Biến Thể & Vai Tại Nhà)', items: [
                        { id: 'pushup', name: 'Elevated Feet Push-Up (Hít đất kê chân lên giường)', muscle: 'Ngực trên, Vai trước', sets: 4, reps: '12-15', note: 'Tăng tải trọng lên ngực trên', rest: 60, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'db_shoulder_press', name: 'Seated Dumbbell Shoulder Press (Ngồi đẩy vai tạ đơn)', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '10-12', note: 'Thẳng lưng không võng', rest: 60, tempo: '2-1-1-0', rir: '1-2 RIR' },
                        { id: 'renegade_row', name: 'Dumbbell Renegade Row (Plank kéo tạ đơn)', muscle: 'Lưng, Core chống xoay', sets: 3, reps: '10/bên', note: 'Khóa chặt hông không lắc', rest: 60, tempo: '2-1-1-1', rir: '2 RIR' },
                        { id: 'lateral_raise', name: 'Dumbbell Lateral Raise (Bay vai ngang tạ đơn)', muscle: 'Vai giữa', sets: 4, reps: '15-20', note: 'Tempo chậm 2-1-1-1', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'concentration_curl', name: 'Dumbbell Concentration Curl (Cuốn tạ đơn tì đùi)', muscle: 'Tay trước', sets: 3, reps: '12/tay', note: 'Siết đỉnh tay trước', rest: 45, tempo: '2-0-1-1', rir: '1 RIR' },
                        { id: 'plank_ab_wheel', name: 'Elbow Plank to Push-up (Plank lên xuống)', muscle: 'Toàn bộ Core', sets: 3, reps: '10-12', note: 'Thân người thẳng tắp', rest: 45, tempo: '2-0-2-0', rir: '2 RIR' }
                    ]},
                    day_4: { title: 'Buổi 4: Rest / Khôi Phục & Kéo Giãn Thảm', items: [] }
                }
            },

            rehab_posture: {
                title: '🩺 Phục hồi & Sửa dáng (Gù/Võng lưng)',
                desc: 'Thiết kế chuẩn y học phục hồi dành riêng cho dân văn phòng ngồi nhiều (>8h/ngày), đau mỏi thắt lưng L4-L5, võng lưng dưới (Anterior Pelvic Tilt) và gù lưng trên.',
                warmup: '🔥 Khởi động: Kéo giãn cơ gập hông (Hip Flexor Stretch) 2 phút mỗi bên + Cat-Cow (Mèo-Bò) 15 nhịp.',
                schedule: {
                    day_1: { title: 'Buổi 1: Posture Core & Chống Võng Lưng Dưới (APT Rehab)', items: [
                        { id: 'deadbug', name: 'Deadbug (Bọ chết ổn định xương chậu)', muscle: 'Core sâu (Transverse Abdominis)', sets: 4, reps: '12/bên', note: 'Khóa thắt lưng dán sát sàn', rest: 45, tempo: '3-1-2-1', rir: '2 RIR' },
                        { id: 'kas_glute_bridge', name: 'Kas Glute Bridge (Kích hoạt cơ mông yếu)', muscle: 'Cơ mông lớn (Gluteus Max)', sets: 4, reps: '15', note: 'Xoay ngược xương chậu (PPT) siết mông', rest: 45, tempo: '2-0-1-2', rir: '2 RIR' },
                        { id: 'bird_dog', name: 'Bird-Dog (Quỳ duỗi tay chân chéo)', muscle: 'Lưng dưới, Mông, Core', sets: 3, reps: '10/bên', note: 'Không võng lưng, giữ 2s', rest: 45, tempo: '3-1-2-1', rir: '2 RIR' },
                        { id: 'clamshell_band', name: 'Banded Clamshell (Mở gối vỏ sò kích hoạt mông nhỡ)', muscle: 'Mông nhỡ, Ổn định khớp háng', sets: 3, reps: '15/bên', note: 'Giữ hông không ngả ra sau', rest: 45, tempo: '2-1-1-2', rir: '2 RIR' },
                        { id: 'pallof_press', name: 'Cable / Band Pallof Press (Chống xoay cột sống)', muscle: 'Core chống vặn', sets: 3, reps: '12/bên', note: 'Giữ thẳng trục cơ thể', rest: 45, tempo: '2-2-2-0', rir: '2 RIR' }
                    ]},
                    day_2: { title: 'Buổi 2: Upper Back & Mở Khớp Vai Chống Cổ Rùa / Gù Lưng', items: [
                        { id: 'db_batwing_row', name: 'Dumbbell Batwing Row (Ép chặt cơ trám Rhomboids)', muscle: 'Cơ trám, Cầu vai giữa', sets: 4, reps: '12', note: 'Nằm ghế dốc ép bả vai 2s', rest: 60, tempo: '2-1-2-1', rir: '1-2 RIR' },
                        { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Khớp xoay Rotator Cuff', sets: 3, reps: '15', note: 'Mở rộng 2 cánh tay xoay ngoài', rest: 45, tempo: '2-1-1-2', rir: '2 RIR' },
                        { id: 'band_pull_apart', name: 'Resistance Band Pull-Apart (Kéo dây kháng lực mở vai)', muscle: 'Vai sau, Cơ trám', sets: 3, reps: '15-20', note: 'Ép bả vai chống gù', rest: 45, tempo: '2-1-1-2', rir: '2 RIR' },
                        { id: 'wall_slide', name: 'Scapular Wall Slide (Trượt tường mở khớp vai & trị cổ rùa)', muscle: 'Cầu vai dưới, Cơ xoay vai', sets: 3, reps: '12-15', note: 'Tựa sát lưng & cùi chỏ vào tường', rest: 45, tempo: '3-1-3-1', rir: '2 RIR' },
                        { id: 'db_pullover', name: 'Dumbbell Pullover (Mở khớp vai & Kéo giãn ngực)', muscle: 'Lồng ngực, Xô', sets: 3, reps: '12', note: 'Kéo giãn sâu thở đều', rest: 60, tempo: '3-1-1-0', rir: '2 RIR' }
                    ]},
                    day_3: { title: 'Buổi 3: Posterior Chain Rehab (Chuỗi Cơ Sau & Cột Sống Ngực)', items: [
                        { id: 'cat_cow_thoracic', name: 'Cat-Cow & Thoracic Extension (Di động cột sống ngực)', muscle: 'Cột sống ngực, Lưng trên', sets: 3, reps: '12-15 nhịp', note: 'Mở đốt sống ngực mềm mại', rest: 30, tempo: '3-1-3-1', rir: '2 RIR' },
                        { id: 'db_rdl', name: 'Dumbbell Romanian Deadlift (RDL nhẹ kiểm soát)', muscle: 'Đùi sau, Mông', sets: 3, reps: '10-12', note: 'Tập trung cơ đùi sau gồng tải', rest: 60, tempo: '3-1-1-0', rir: '2 RIR' },
                        { id: 'goblet_squat', name: 'Goblet Squat (Squat giữ lưng thẳng tự nhiên)', muscle: 'Đùi trước, Hông, Mông', sets: 3, reps: '12', note: 'Xuống vừa phải không gập lưng', rest: 60, tempo: '3-1-1-0', rir: '2 RIR' },
                        { id: 'farmers_walk', name: "Farmer's Walk (Xách tạ đơn đi bộ thẳng lưng)", muscle: 'Trục cột sống, Cổ vai, Core', sets: 3, reps: '50 bước', note: 'Ưỡn ngực thu cằm bước đều', rest: 60, tempo: 'N/A', rir: '1 RIR' },
                        { id: 'single_leg_calf_raise', name: 'Standing Calf Raise (Nhón bắp chuối bậc thang)', muscle: 'Bắp chân', sets: 3, reps: '15/chân', note: 'Nhón đỉnh giữ 2 giây', rest: 45, tempo: '2-2-1-1', rir: '2 RIR' }
                    ]}
                }
            },

            fatloss_circuit: {
                title: '🔥 Đốt mỡ nhanh MetCon (35p/buổi)',
                desc: 'Ghép chuỗi 5 bài liên hoàn (Circuit Training), thời gian nghỉ ngắn (30-45s) giữ nhịp tim vùng Fat-Burn, đẩy cao chỉ số tiêu thụ oxy sau tập (EPOC).',
                warmup: '🔥 Khởi động năng động: 3 phút Jumping Jacks + Xoay khớp toàn thân làm nóng.',
                schedule: {
                    day_1: { title: 'Buổi 1: High Calorie MetCon Circuit A (Đốt Mỡ Toàn Thân)', items: [
                        { id: 'thruster', name: 'Dumbbell Thruster (Squat kết hợp đẩy vai liên hoàn)', muscle: 'Toàn thân, Đùi, Vai', sets: 4, reps: '15', note: 'Động tác liên tục không nghỉ', rest: 30, tempo: '2-0-1-0', rir: '1 RIR' },
                        { id: 'renegade_row', name: 'Dumbbell Renegade Row (Plank kéo tạ 2 bên)', muscle: 'Lưng, Core chống vặn', sets: 4, reps: '12/bên', note: 'Siết bụng giữ thăng bằng', rest: 30, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'kb_swing', name: 'Kettlebell / DB Swing (Vung tạ phát lực hông)', muscle: 'Mông, Đùi sau, Tim mạch', sets: 4, reps: '20', note: 'Bùng nổ khớp hông liên hồi', rest: 30, tempo: '1-0-1-0', rir: '1-2 RIR' },
                        { id: 'pushup', name: 'Standard Push-Up (Hít đất nhanh có kiểm soát)', muscle: 'Ngực, Tay sau, Core', sets: 4, reps: '15', note: 'Giữ thân thẳng', rest: 30, tempo: '2-0-1-0', rir: '1 RIR' },
                        { id: 'mountain_climber', name: 'Mountain Climber (Leo núi tại chỗ đốt mỡ & Core)', muscle: 'Core, Bụng dưới, Tim mạch', sets: 4, reps: '35 giây', note: 'Rút gối nhanh đốt calo', rest: 60, tempo: '1-0-1-0', rir: '1 RIR' }
                    ]},
                    day_2: { title: 'Buổi 2: Low-Impact Fat Loss Circuit B (Đốt Mỡ Ít Va Đập Khớp)', items: [
                        { id: 'goblet_squat', name: 'Dumbbell Goblet Squat (Squat ôm tạ nhịp nhanh)', muscle: 'Đùi trước, Mông', sets: 4, reps: '15', note: 'Xuống kiểm soát đạp nhanh', rest: 30, tempo: '2-0-1-0', rir: '1-2 RIR' },
                        { id: 'db_batwing_row', name: 'Dumbbell Batwing Row (Kéo lưng tạ đơn)', muscle: 'Lưng giữa, Xô', sets: 4, reps: '12', note: 'Kéo sâu ép cơ lưng', rest: 30, tempo: '2-0-1-1', rir: '1-2 RIR' },
                        { id: 'db_rdl', name: 'Dumbbell Romanian Deadlift (RDL nhịp vừa)', muscle: 'Đùi sau, Mông', sets: 4, reps: '12', note: 'Căng gân kheo đẩy hông', rest: 30, tempo: '2-1-1-0', rir: '1-2 RIR' },
                        { id: 'db_floor_press', name: 'Dumbbell Floor Press (Nằm sàn đẩy ngực nhanh)', muscle: 'Ngực, Tay sau', sets: 4, reps: '12', note: 'Đẩy dứt khoát', rest: 30, tempo: '2-0-1-0', rir: '1-2 RIR' },
                        { id: 'cable_woodchopper', name: 'Cable Woodchopper (Kéo cáp bổ củi)', muscle: 'Core xoay, Liên sườn', sets: 4, reps: '15/bên', note: 'Xoay liên hoàn', rest: 60, tempo: '1-0-1-0', rir: '2 RIR' }
                    ]},
                    day_3: { title: 'Buổi 3: Tabata Core Burnout & Cardio Zone 2 (35 Phút)', items: [
                        { id: 'farmers_walk', name: "Farmer's Walk (Xách tạ đơn đi bộ bền)", muscle: 'Toàn thân, Cổ tay, Core', sets: 3, reps: '60 bước', note: 'Đi liên tục không đặt tạ', rest: 45, tempo: 'N/A', rir: '1 RIR' },
                        { id: 'box_step_up', name: 'DB Box Step-up / Walking Lunges', muscle: 'Đùi trước, Mông', sets: 3, reps: '12/chân', note: 'Nhịp bước đều liên tục', rest: 30, tempo: '2-0-1-0', rir: '1-2 RIR' },
                        { id: 'deadbug', name: 'Deadbug (Bọ chết siết bụng)', muscle: 'Core sâu', sets: 3, reps: '15/bên', note: 'Siết cứng thành bụng', rest: 30, tempo: '2-1-1-1', rir: '2 RIR' },
                        { id: 'glute_bridge', name: 'Single-Leg Glute Bridge (Cầu mông 1 chân)', muscle: 'Cơ mông', sets: 3, reps: '12/chân', note: 'Siết mông đẩy căng', rest: 30, tempo: '2-0-1-1', rir: '2 RIR' },
                        { id: 'cardio_treadmill', name: 'Brisk Walk / Low-Impact Zone 2 Cardio (Đi bộ nhanh / Bước bục LISS)', muscle: 'Tim mạch, Đốt mỡ thừa', sets: 1, reps: '20 phút', note: 'Nhịp tim Zone 2 (60-70% HRmax) — Đi bộ nhanh / Bước bục thấp', rest: 0, tempo: 'N/A', rir: 'RPE 5' }
                    ]}
                }
            },

            cbum_pb_fst7_4d: {
                title: 'CBum Powerbuilding x FST-7 (4 Buổi/Tuần)',
                desc: 'Giữ sức mạnh tạ nặng (Compound), bảo vệ lưng dưới với máy/ghế tựa, kết hợp FST-7 & Superset tối ưu đốt mỡ và tạo nét (50-55 phút/buổi).',
                warmup: '🔥 4 Buổi/Tuần (Upper / Lower — 50–55 phút/buổi): Tạ khởi điểm để trống để bạn tự nhập mức thực tế; giữ kiểm soát nhịp hạ và bảo vệ lưng dưới.',
                skipAuto1RM: true,
                schedule: {
                    mon: { title: 'Buổi 1: Thân trên A (Ngực & Lưng dày)', items: [
                        { id: 'bench_press', name: 'Flat Barbell Bench Press', muscle: 'Ngực, Vai trước, Tay sau', sets: 3, reps: '5-6', note: 'Tạ nặng giữ sức mạnh (~85% 1RM).', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'chest_supported_row', name: 'Chest-Supported Dumbbell Row (Nằm sấp ghế dốc)', muscle: 'Lưng giữa, Xô', sets: 3, reps: '8-10', note: 'Tựa ngực bảo vệ lưng dưới. Drop-set ở hiệp 3.', rest: 75, tempo: '2-1-1-1', rir: '0-1 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'incline_db_press', name: 'Smith Machine Incline Press (Ghế dốc 30°)', muscle: 'Ngực trên, Vai trước', sets: 3, reps: '8-10', note: 'Cài chốt an toàn, đẩy sát ngưỡng thất bại.', rest: 75, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'pec_deck_fly', name: 'Cable Crossover (Ép ngực cáp)', muscle: 'Ngực giữa, Cô lập ngực', sets: 7, reps: '10-12', note: 'Chuỗi FST-7: Ép sát 1s ở đỉnh, nghỉ ngắn 35s bơm máu.', rest: 35, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise (1 tay)', muscle: 'Vai giữa', sets: 3, reps: '12-15', note: 'Kiểm soát nhịp hạ chậm.', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' }
                    ]},
                    tue: { title: 'Buổi 2: Thân dưới A (Ưu tiên Đùi trước)', items: [
                        { id: 'leg_extension', name: 'Leg Extension (Máy đá đùi trước)', muscle: 'Đùi trước (Quads)', sets: 2, reps: '15', note: 'Khởi động bôi trơn khớp gối trước khi vào tạ nặng.', rest: 60, tempo: '2-1-1-1', rir: '2-3 RIR' },
                        { id: 'barbell_squat', name: 'Barbell Back Squat', muscle: 'Đùi trước, Mông', sets: 3, reps: '5-6', note: 'Dùng lifting straps giữ thanh đòn nếu cần, gồng chặt core.', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'leg_press', name: 'Unilateral Leg Press (Đạp đùi 1 chân)', muscle: 'Đùi trước, Mông', sets: 3, reps: '8-10/chân', note: 'Ép sát lưng dưới vào đệm ghế.', rest: 60, tempo: '3-0-1-0', rir: '1 RIR' },
                        { id: 'seated_leg_curl', name: 'Lying/Seated Leg Curl (Máy móc đùi sau)', muscle: 'Đùi sau (Hamstrings)', sets: 3, reps: '10-12', note: 'Siết chặt đỉnh động tác.', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Leg Press Calf Raise (Nhún bắp chuối trên máy Leg Press)', muscle: 'Bắp chân (Calves)', sets: 3, reps: '12-15', note: 'Dừng 1s ở điểm giãn tối đa.', rest: 45, tempo: '2-2-1-1', rir: '1 RIR' }
                    ]},
                    wed: { title: 'Nghỉ ngơi phục hồi (Rest / Cardio nhẹ Zone 2)', items: [] },
                    thu: { title: 'Buổi 3: Thân trên B (Vai, Lưng rộng & Tay)', items: [
                        { id: 'overhead_press', name: 'Smith Machine Seated Shoulder Press', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '6-8', note: 'Hạ thanh đòn ngang cằm, không khóa khớp khuỷu tay.', rest: 90, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'pull_up', name: 'Close-Grip Underhand Lat Pulldown (Kéo xô cầm ngửa)', muscle: 'Lưng xô (Lats)', sets: 3, reps: '8-10', note: 'Drop-set ở hiệp 3.', rest: 75, tempo: '2-1-1-1', rir: '0-1 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'straight_arm_pulldown', name: 'Straight-Arm Cable Pulldown (Kéo cáp thẳng tay)', muscle: 'Cô lập cơ xô (Lats)', sets: 3, reps: '12-15', note: 'Giữ tay thẳng, cô lập cơ xô.', rest: 60, tempo: '3-1-1-1', rir: '1 RIR' },
                        { id: 'lateral_raise', name: 'Dumbbell Lateral Raise', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'Dẫn động bằng khuỷu tay.', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'barbell_curl', name: 'Superset: Low Pulley Cable Curl (Cuốn cáp tay trước)', muscle: 'Tay trước (Biceps)', sets: 3, reps: '10-12', note: 'Tập liên tiếp không nghỉ sang bài kéo cáp tay sau.', rest: 0, tempo: '2-0-1-1', rir: '1 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'tricep_pushdown', name: 'Superset: Cable Rope Pushdown (Kéo cáp tay sau)', muscle: 'Tay sau (Triceps)', sets: 3, reps: '10-12', note: 'Hoàn thành cặp Superset với bài cuốn cáp tay trước.', rest: 60, tempo: '2-0-1-1', rir: '1 RIR', techniqueTag: '🔗 Superset A1-A2' }
                    ]},
                    fri: { title: 'Buổi 4: Thân dưới B (Ưu tiên Đùi sau & Lưng dưới)', items: [
                        { id: 'deadlift', name: 'Barbell Deadlift', muscle: 'Đùi sau, Mông, Lưng dưới', sets: 3, reps: '4-5', note: 'Dùng lifting straps, giữ lại 1-2 reps dự trữ, không tập tới thất bại.', rest: 120, tempo: '2-1-1-0', rir: '1-2 RIR' },
                        { id: 'seated_leg_curl', name: 'Leg Curl (Máy móc đùi sau)', muscle: 'Đùi sau (Hamstrings)', sets: 3, reps: '10-12', note: 'Drop-set ở hiệp 3.', rest: 60, tempo: '2-1-1-1', rir: '0-1 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'leg_press', name: 'Leg Press (Đặt chân cao & rộng)', muscle: 'Đùi sau, Mông', sets: 3, reps: '10-12', note: 'Tập trung vào đùi sau và mông.', rest: 75, tempo: '3-0-1-0', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Smith Machine Calf Raise (Kê mũi chân lên bục)', muscle: 'Bắp chân (Calves)', sets: 3, reps: '12-15', note: 'Kiểm soát nhịp lên xuống.', rest: 45, tempo: '2-2-1-1', rir: '1 RIR' },
                        { id: 'cable_crunch', name: 'Cable Rope Crunch (Gập bụng dây thừng)', muscle: 'Cơ bụng (Abs)', sets: 3, reps: '12-15', note: 'Thở ra hết hơi khi cuộn bụng.', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' }
                    ]},
                    sat: { title: 'Nghỉ ngơi / Cardio nhẹ Zone 2', items: [] },
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            cbum_8day: {
                title: '🏆 FST-7 / CBUM Split (8 buổi - Giữ nguyên)',
                desc: 'Đối tượng: Nam Nâng Cao / Thể hình • Trọng tâm: Cắt nét, dày cơ, cân đối (Tri-set, Drop-set) theo chu kỳ 8 buổi lệch nhịp.',
                warmup: '🔥 Chu kỳ 8 Buổi Lệch Nhịp: Buổi 1 đến Buổi 8 xoay vòng liên tục, không bị gò bó vào Thứ trong tuần.',
                schedule: {
                    day_1: { title: 'Buổi 1 (Day 1): Quads & Calves (Đùi trước & Bắp chân)', items: [
                        { id: 'leg_curl_ext', name: 'Leg Extensions (Đá đùi trước)', muscle: 'Đùi trước (Quads)', sets: 2, reps: '20', note: 'Warm-up / High Reps', rest: 60, tempo: '2-1-1-1', rir: '2 RIR' },
                        { id: 'barbell_squat', name: 'Smith Machine / Barbell Squats', muscle: 'Đùi trước, Mông', sets: 3, reps: '6-10', note: 'Heavy Working Sets', rest: 120, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước (Quads)', sets: 3, reps: '8-10', note: 'Căng đùi sâu', rest: 90, tempo: '3-0-1-0', rir: '1 RIR' },
                        { id: 'sissy_squat', name: 'Bodyweight Sissy Squat', muscle: 'Kéo căng Đùi trước', sets: 3, reps: '12-15', note: 'Burnout đùi trước', rest: 60, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Smith Machine Seated Calf Raise (Nhón bắp chân ngồi máy Smith)', muscle: 'Bắp chân (Calves)', sets: 3, reps: '10-12', note: 'Nhón đỉnh giữ 2s', rest: 60, tempo: '2-2-1-1', rir: '1 RIR' }
                    ]},
                    day_2: { title: 'Buổi 2 (Day 2): Chest & Triceps (Ngực & Tay sau - FST-7)', items: [
                        { id: 'incline_db_bench', name: 'Incline Dumbbell Bench Press (Đẩy ngực trên)', muscle: 'Ngực trên, Vai trước', sets: 3, reps: '8-10', note: 'Heavy Press', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'cable_fly', name: 'Cable Chest Fly (Ép ngực cáp)', muscle: 'Cô lập cơ ngực', sets: 3, reps: '10-12', note: 'Stretch Focus', rest: 75, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'chest_dips', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới, Tay sau', sets: 3, reps: '8-10', note: 'Đổ người về trước', rest: 90, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'skull_crusher', name: 'EZ Bar Skull Crushers (Hạ tạ tay sau trán)', muscle: 'Tay sau (Triceps)', sets: 3, reps: '8-10', note: 'Heavy Triceps', rest: 75, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'pushup', name: 'Pushups (Hít đất cạn lực)', muscle: 'Ngực, Tay sau', sets: 2, reps: 'To Failure', note: 'Burnout Finisher', rest: 60, tempo: '2-0-1-0', rir: '0 RIR' }
                    ]},
                    day_3: { title: 'Buổi 3 (Day 3): Back & Biceps (Lưng Xô & Tay trước)', items: [
                        { id: 'pull_up', name: 'Close Grip Underhand Lat Pulldowns', muscle: 'Xô dưới (Lower Lats)', sets: 3, reps: '10-12', note: 'Kéo sát ngực dưới', rest: 75, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'chest_supported_row', name: 'Chest-Supported Dumbbell Rows', muscle: 'Độ dày Lưng trên', sets: 3, reps: '8-10', note: 'Tựa ngực ghế nghiêng', rest: 90, tempo: '2-0-1-1', rir: '1-2 RIR' },
                        { id: 'db_batwing_row', name: 'Dumbbell Batwing Row (Khóa lưng giữa)', muscle: 'Lưng giữa, Rhomboids', sets: 3, reps: '10-12', note: 'Giữ 2s ở đỉnh', rest: 75, tempo: '2-1-2-1', rir: '1 RIR' },
                        { id: 'db_pullover', name: 'Dumbbell Pullover (Kéo giãn xô)', muscle: 'Cơ xô (Lats)', sets: 3, reps: '10-12', note: 'Lat Stretch & Squeeze', rest: 60, tempo: '3-1-1-0', rir: '2 RIR' },
                        { id: 'barbell_curl', name: 'Standing Barbell Bicep Curl', muscle: 'Tay trước (Biceps)', sets: 3, reps: '8-10', note: 'Peak Contraction', rest: 60, tempo: '2-0-1-1', rir: '1 RIR' }
                    ]},
                    day_4: { title: 'Buổi 4 (Day 4): Rest & Recovery (Nghỉ ngơi phục hồi cơ)', items: [] },
                    day_5: { title: 'Buổi 5 (Day 5): Shoulders & Upper Chest (Vai & Ngực Trên)', items: [
                        { id: 'overhead_press', name: 'Seated Dumbbell Shoulder Press', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '6-10', note: 'Compound Heavy Press', rest: 120, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise (Bay vai ngang kéo cáp)', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'Sức căng liên tục', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'face_pull', name: 'Cable Face Pulls (Kéo cáp về mặt)', muscle: 'Vai sau (Rear Delts)', sets: 3, reps: '15', note: 'Bảo vệ khớp vai', rest: 60, tempo: '2-1-1-2', rir: '2 RIR' },
                        { id: 'incline_db_bench', name: 'Incline Smith / DB Machine Press', muscle: 'Ngực trên', sets: 3, reps: '8-10', note: 'Độ dày ngực trên', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' }
                    ]},
                    day_6: { title: 'Buổi 6 (Day 6): Hamstrings & Back Thickness (Đùi sau & Lưng dày)', items: [
                        { id: 'leg_curl_ext', name: 'Seated Leg Curls (Móc đùi sau ngồi)', muscle: 'Đùi sau (Hamstrings)', sets: 3, reps: '12-15', note: 'Warm-up đùi sau', rest: 60, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'db_rdl', name: 'Dumbbell Romanian Deadlifts (RDL 2 tạ đơn)', muscle: 'Đùi sau, Mông', sets: 4, reps: '8-10', note: 'Deep Hip Hinge', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'hip_thrust', name: 'Barbell / DB Hip Thrust (Đẩy hông)', muscle: 'Cơ mông lớn', sets: 3, reps: '10-12', note: 'Khóa hông đỉnh 2s', rest: 90, tempo: '2-0-1-2', rir: '1 RIR' },
                        { id: 'deadlift', name: 'Conventional / Rack Pull Deadlift', muscle: 'Chuỗi sau, Lưng dày', sets: 3, reps: '6-8', note: 'Heavy Posterior Chain', rest: 120, tempo: '2-1-1-0', rir: '1 RIR' }
                    ]},
                    day_7: { title: 'Buổi 7 (Day 7): Arms & Core Specialist (Chuyên Sâu Tay & Bụng)', items: [
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curls (Cuốn tạ búa)', muscle: 'Tay trước & Cẳng tay', sets: 3, reps: '10-12', note: 'Cổ tay trung tính', rest: 60, tempo: '2-0-1-1', rir: '1-2 RIR' },
                        { id: 'incline_db_curl', name: 'Incline Dumbbell Curls (Cuốn tạ dốc)', muscle: 'Đầu dài Biceps', sets: 3, reps: '10-12', note: 'Kéo giãn tối đa', rest: 60, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'tricep_pushdown', name: 'Cable Rope Pushdowns', muscle: 'Tay sau (Triceps)', sets: 3, reps: '12-15', note: 'Tách thừng ở đáy', rest: 60, tempo: '2-0-1-1', rir: '1 RIR' },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension', muscle: 'Đầu dài Triceps', sets: 3, reps: '10-12', note: 'Hạ sâu sau gáy', rest: 60, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raises / Deadbug', muscle: 'Cơ bụng (Abs)', sets: 3, reps: '15', note: 'Ổn định thắt lưng', rest: 60, tempo: '2-1-1-1', rir: '2 RIR' }
                    ]},
                    day_8: { title: 'Buổi 8 (Day 8): Complete Rest & Active Recovery (Nghỉ Hoàn Toàn)', items: [] }
                }
            },

            fullbody_women: {
                title: '✨ Nữ: Săn chắc Toàn thân (4 buổi)',
                desc: 'Đối tượng: Nữ tập toàn thân • Trọng tâm: Săn chắc toàn diện, phát triển mông đùi, lưng thon gọn.',
                warmup: '🧘‍♀️ Khởi động chung: Plank (3x60s) • Glute Bridge (3x30) • Shoulder Stretch Band (3x15).',
                schedule: {
                    mon: { title: 'Ngày tập 1: Sức mạnh Mông, Đùi & Lưng Xô', items: [
                        { id: 'barbell_squat', name: 'BB / DB / KB Squat', muscle: 'Mông, Đùi trước', sets: 4, reps: '8-12', note: '80% | Hạ song song sàn', rest: 75 },
                        { id: 'romanian_deadlift', name: 'BB / DB / KB Romanian Deadlift (RDL)', muscle: 'Mông, Đùi sau', sets: 3, reps: '10-12', note: '70% | Lưng thẳng', rest: 70 },
                        { id: 'hip_thrust', name: 'BB / DB / KB Hip Thrust', muscle: 'Cơ mông lớn', sets: 3, reps: '12-15', note: 'Siết mông đỉnh 1-2s', rest: 60 },
                        { id: 'pull_up', name: 'Lat Pull Down (Kéo xô máy)', muscle: 'Lưng xô (Lats)', sets: 3, reps: '12-15', note: 'Hạ vai siết xô', rest: 60 },
                        { id: 'glute_kickback', name: 'Cable Glute Kickback (Đá cáp mông sau)', muscle: 'Cô lập Mông trên', sets: 3, reps: '15/chân', note: 'Siết đỉnh 1s', rest: 45 },
                        { id: 'deadbug', name: 'Deadbug (Bọ chết siết bụng phẳng)', muscle: 'Core sâu', sets: 3, reps: '12/bên', note: 'Ép lưng sát thảm', rest: 45 }
                    ]},
                    tue: { title: 'Ngày tập 2: Ngực, Lưng giữa, Vai & Cơ đùi cô lập', items: [
                        { id: 'db_bench_press', name: 'DB Bench Press (Đẩy ngực tạ đơn)', muscle: 'Ngực, Tay sau', sets: 3, reps: '10-12', note: '70%', rest: 60 },
                        { id: 'seated_cable_row', name: 'Cable Seated Row (Ngồi kéo cáp)', muscle: 'Lưng giữa, Xô', sets: 3, reps: '12', note: 'Ép chặt bả vai', rest: 60 },
                        { id: 'arnold_press', name: 'Dumbbell Seated Shoulder Press', muscle: 'Cơ vai', sets: 3, reps: '12', note: '60%', rest: 60 },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Đá đùi trước máy)', muscle: 'Cô lập Đùi trước', sets: 3, reps: '12-15', note: '60%', rest: 45 },
                        { id: 'seated_leg_curl', name: 'Seated Leg Curl (Móc đùi sau máy)', muscle: 'Cô lập Đùi sau', sets: 3, reps: '12-15', note: '60%', rest: 45 },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp thon tay sau)', muscle: 'Tay sau', sets: 3, reps: '12-15', note: 'Thon gọn cánh tay', rest: 45 }
                    ]},
                    wed: { title: 'Nghỉ ngơi phục hồi (Rest Day)', items: [] },
                    thu: { title: 'Ngày tập 3: Deadlift biến thể, Chân đơn & Vai Core', items: [
                        { id: 'block_pull', name: 'BB / KB Deadlift (Rack Pull / Block Pull)', muscle: 'Chuỗi cơ sau, Mông, Lưng', sets: 3, reps: '8-10', note: '80%', rest: 90 },
                        { id: 'poliquin_split_squat', name: 'DB Split Squat (Chùng chân tạ đơn)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: '70%', rest: 60 },
                        { id: 'hip_abduction', name: 'Standing Cable Hip Abduction (Đá ngang dây cáp mông nhỡ)', muscle: 'Cơ mông nhỡ', sets: 3, reps: '15-20', note: 'Làm đầy hõm mông', rest: 45 },
                        { id: 'lateral_raise', name: 'DB Lateral Raise (Bay vai ngang)', muscle: 'Vai giữa', sets: 3, reps: '12-15', note: '60%', rest: 45 },
                        { id: 'farmer_walk_core', name: 'Pallof Press (Đẩy cáp chống xoay)', muscle: 'Core bụng', sets: 3, reps: '15/bên', note: 'Siết eo thon', rest: 45 }
                    ]},
                    fri: { title: 'Ngày tập 4: Lưng Xô đơn, Ngực dốc & Chân tổng hợp', items: [
                        { id: 'single_arm_db_row', name: 'DB One Arm Row (Chèo tạ đơn 1 tay)', muscle: 'Cơ xô (Lats)', sets: 3, reps: '12/bên', note: '70%', rest: 60 },
                        { id: 'incline_db_press', name: 'DB Incline Bench Press (Đẩy ngực trên)', muscle: 'Ngực trên, Core', sets: 3, reps: '10-12', note: '70%', rest: 60 },
                        { id: 'leg_press', name: 'Leg Press (Đạp đùi máy)', muscle: 'Đùi trước, Mông', sets: 3, reps: '12-15', note: '70%', rest: 60 },
                        { id: 'kas_glute_bridge', name: 'Kas Glute Bridge (Cầu mông cô lập)', muscle: 'Cơ mông lớn', sets: 3, reps: '12-15', note: 'Siết mông 2s', rest: 60 },
                        { id: 'face_pull', name: 'Face Pull (Kéo cáp dây thừng ngang mặt)', muscle: 'Vai sau, Lưng trên', sets: 3, reps: '15-20', note: 'Chống gù lưng', rest: 45 },
                        { id: 'cable_crunch', name: 'Kneeling Cable Crunch (Gập bụng dây cáp)', muscle: 'Cơ bụng', sets: 3, reps: '15', note: 'Siết cơ bụng', rest: 45 }
                    ]},
                    sat: { title: 'Nghỉ ngơi', items: [] },
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            max_glutes: {
                title: '🍑 Nữ: Chuyên sâu Mông (Không tập Vai)',
                desc: 'Đối tượng: Nữ chuyên sâu Mông • Trọng tâm: Tối đa hóa kích thước cơ mông, lưng chữ V tạo eo thon, hoàn toàn không tập vai trước/giữa.',
                warmup: '🍑 Khởi động: Plank (2x60s) • Glute Bridge (1x30) • Dead Bug (1x30).',
                schedule: {
                    mon: { title: 'Ngày 1: Sức mạnh Mông & Đùi sau (Hinge Focus)', items: [
                        { id: 'hip_thrust', name: 'Barbell Hip Thrust (Đẩy hông tạ đòn)', muscle: 'Cơ mông lớn', sets: 4, reps: '8-10', note: 'RPE 9', rest: 105 },
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL', muscle: 'Mông, Đùi sau', sets: 3, reps: '10-12', note: 'RPE 8-9', rest: 90 },
                        { id: 'good_morning', name: 'Good Mornings', muscle: 'Chuỗi cơ sau, Mông', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'seated_leg_curl', name: 'Seated Leg Curl (Máy móc đùi sau)', muscle: 'Đùi sau (Hamstrings)', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'back_extension', name: 'Hyperextension (Ghế 45 độ cuộn lưng siết mông)', muscle: 'Mông, Lưng dưới', sets: 3, reps: '15-20', note: 'Ưu tiên mông', rest: 60 }
                    ]},
                    tue: { title: 'Ngày 2: Độ rộng Xô & Độ dày Lưng giữa (Tạo eo đồng hồ cát)', items: [
                        { id: 'pull_up', name: 'Lat Pulldown (Tay cầm V-bar)', muscle: 'Cơ xô (Lats)', sets: 4, reps: '8-10', note: 'RPE 8', rest: 90 },
                        { id: 'single_arm_db_row', name: 'Single-Arm Dumbbell Row', muscle: 'Lưng xô', sets: 3, reps: '10-12', note: 'RPE 8', rest: 60 },
                        { id: 'seated_cable_row', name: 'Seated Cable Row', muscle: 'Độ dày Lưng giữa', sets: 3, reps: '12-15', note: 'RPE 8', rest: 75 },
                        { id: 'straight_arm_pulldown', name: 'Straight Arm Pulldown (Ép cáp thẳng tay vào xô)', muscle: 'Cô lập Cơ xô', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'deadbug', name: 'Deadbug (Bọ chết siết eo sâu)', muscle: 'Core sâu', sets: 3, reps: '12/bên', note: 'Khóa phẳng bụng', rest: 45 }
                    ]},
                    wed: { title: 'Ngày 3: Sức mạnh Mông & Đùi trước Đơn bên', items: [
                        { id: 'leg_press', name: 'Leg Press (Đặt chân cao ưu tiên Mông)', muscle: 'Mông, Đùi', sets: 3, reps: '8-10', note: 'RPE 9', rest: 90 },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Đổ người kích hoạt Mông)', muscle: 'Cơ mông lớn, Đùi trước', sets: 3, reps: '10-12/chân', note: 'RPE 9', rest: 75 },
                        { id: 'curtsy_lunge', name: 'Dumbbell Curtsy Lunge (Chùng chân chéo vào mông nhỡ)', muscle: 'Mông nhỡ, Đùi', sets: 3, reps: '10-12/chân', note: 'RPE 8', rest: 60 },
                        { id: 'hip_adduction', name: 'Standing Cable Hip Adduction (Khép đùi trong dây cáp)', muscle: 'Đùi trong, Khớp háng', sets: 3, reps: '15-20', note: 'RPE 8', rest: 45 },
                        { id: 'glute_bridge_frog', name: 'Dumbbell Glute Bridge / Frog Pumps', muscle: 'Cơ mông lớn', sets: 3, reps: '20-25', note: 'RPE 9', rest: 60 }
                    ]},
                    thu: { title: 'Nghỉ ngơi phục hồi (Rest Day)', items: [] },
                    fri: { title: 'Ngày 4: Cơ Ngực, Độ dày Lưng cân bằng & Core', items: [
                        { id: 'db_bench_press', name: 'Dumbbell Flat Bench Press (Đẩy ngực ngang tạ đơn)', muscle: 'Cơ ngực', sets: 3, reps: '8-10', note: 'RPE 8-9', rest: 90 },
                        { id: 'incline_db_press', name: 'Incline Dumbbell Press', muscle: 'Ngực trên', sets: 3, reps: '10-12', note: 'RPE 8', rest: 75 },
                        { id: 'pendlay_row', name: 'Chest-Supported Row (Tì ngực kéo lưng)', muscle: 'Lưng giữa', sets: 3, reps: '12-15', note: 'RPE 8-9', rest: 75 },
                        { id: 'db_pullover', name: 'Dumbbell Pullover (Mở lồng ngực & Xô)', muscle: 'Xô, Ngực', sets: 3, reps: '12', note: 'RPE 8', rest: 60 },
                        { id: 'pallof_press', name: 'Cable Pallof Press (Đẩy cáp siết eo chống xoay)', muscle: 'Core chống xoay', sets: 3, reps: '12/bên', note: 'Eo thon gọn', rest: 45 }
                    ]},
                    sat: { title: 'Ngày 5: Cô lập & Bơm Mông Cực Đại (Glute Pump)', items: [
                        { id: 'kas_glute_bridge', name: 'Kas Glute Bridge (Cầu mông biên độ ngắn)', muscle: 'Cơ mông lớn', sets: 3, reps: '12-15', note: 'Siết đỉnh 2s', rest: 60 },
                        { id: 'glute_kickback', name: 'Cable Glute Kickback (Đá mông cáp 45 độ)', muscle: 'Cơ mông trên & mông nhỡ', sets: 3, reps: '15-20/chân', note: 'RPE 9', rest: 45 },
                        { id: 'hip_abduction', name: 'Standing Cable Hip Abduction (Đá ngang dây cáp mông nhỡ)', muscle: 'Mông nhỡ', sets: 3, reps: '20-25', note: 'RPE 9.5', rest: 45 },
                        { id: 'box_step_up', name: 'DB Box Step-up (Bước lên bục cao dồn gót)', muscle: 'Mông lớn, Đùi', sets: 3, reps: '12/chân', note: 'RPE 8.5', rest: 60 },
                        { id: 'clamshell_band', name: 'Banded Clamshell (Mở gối dây kháng lực)', muscle: 'Mông nhỡ cô lập', sets: 3, reps: '20/bên', note: 'Burnout khóa mông', rest: 45 }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            fullbody_lv3: {
                title: '⚡ Toàn thân Nâng cao (5 buổi)',
                desc: 'Đối tượng: Học viên Coaching Trung - Nâng cao (LV3) • Trọng tâm: Sức mạnh nền tảng toàn thân kết hợp Unilateral cân bằng cơ.',
                warmup: '⚡ Khởi động kỹ khớp hông, khớp vai và kích hoạt Core trước các bài Compound nặng.',
                schedule: {
                    mon: { title: 'Day 1: Chuỗi cơ sau (Posterior Chain & Lats)', items: [
                        { id: 'deadlift', name: 'Conventional Deadlift', muscle: 'Chuỗi cơ sau, Lưng, Đùi sau', sets: 4, reps: '6-8', note: 'RPE 8', rest: 120 },
                        { id: 'hip_thrust', name: 'Barbell Hip Thrust', muscle: 'Cơ mông lớn', sets: 3, reps: '10-12', note: 'RPE 8', rest: 90 },
                        { id: 'pull_up', name: 'Lat Pull Down / Pull-Ups', muscle: 'Cơ xô (Lats)', sets: 3, reps: '12', note: 'RPE 7.5', rest: 75 },
                        { id: 'face_pull', name: 'Rope Face Pull', muscle: 'Vai sau', sets: 3, reps: '15', note: 'RPE 7', rest: 45 },
                        { id: 'barbell_curl', name: 'Barbell / EZ-Bar Bicep Curl', muscle: 'Tay trước', sets: 3, reps: '10-12', note: 'RPE 8', rest: 60 }
                    ]},
                    tue: { title: 'Day 2: Đùi trước & Đẩy ngực dốc', items: [
                        { id: 'barbell_squat', name: 'Barbell Back Squat', muscle: 'Đùi trước, Mông', sets: 4, reps: '6-8', note: 'RPE 8', rest: 120 },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', muscle: 'Đùi trước, Mông', sets: 3, reps: '10-12/chân', note: 'RPE 7.5', rest: 60 },
                        { id: 'incline_db_press', name: 'DB Incline Bench Press', muscle: 'Ngực trên, Vai trước', sets: 3, reps: '10-12', note: 'RPE 7.5', rest: 75 },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Ngực giữa', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown', muscle: 'Tay sau', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 }
                    ]},
                    wed: { title: 'Day 3: Bản lề hông RDL & Lưng giữa', items: [
                        { id: 'romanian_deadlift', name: 'BB Romanian Deadlift (RDL)', muscle: 'Đùi sau, Mông', sets: 4, reps: '8-10', note: 'RPE 7.5', rest: 90 },
                        { id: 'single_arm_db_row', name: 'Single-Arm DB Row', muscle: 'Lưng xô', sets: 3, reps: '12/bên', note: 'RPE 7.5', rest: 60 },
                        { id: 'seated_cable_row', name: 'Seated Cable Row', muscle: 'Lưng giữa', sets: 3, reps: '10-12', note: 'Ép bả vai', rest: 60 },
                        { id: 'seated_leg_curl', name: 'Seated Leg Curl (Cuốn đùi sau)', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: 'RPE 7.5', rest: 60 },
                        { id: 'calf_raise', name: 'Standing Calf Raise', muscle: 'Bắp chân', sets: 3, reps: '15-20', note: 'Giữ đỉnh 1s', rest: 45 }
                    ]},
                    thu: { title: 'Nghỉ ngơi phục hồi (Rest Day)', items: [] },
                    fri: { title: 'Day 4: Ngực phẳng, Poliquin Squat & Vai', items: [
                        { id: 'db_bench_press', name: 'DB Bench Press', muscle: 'Ngực giữa', sets: 4, reps: '8-10', note: 'RPE 8', rest: 90 },
                        { id: 'poliquin_split_squat', name: 'Poliquin Split Squat', muscle: 'Đùi trước', sets: 3, reps: '12/chân', note: 'RPE 7.5', rest: 60 },
                        { id: 'db_shoulder_press', name: 'Seated DB Shoulder Press', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '10-12', note: 'RPE 8', rest: 75 },
                        { id: 'lateral_raise', name: 'Dumbbell Lateral Raise', muscle: 'Vai giữa', sets: 3, reps: '15', note: 'RPE 8', rest: 60 },
                        { id: 'leg_extension', name: 'Seated Leg Extension', muscle: 'Đùi trước cô lập', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 }
                    ]},
                    sat: { title: 'Day 5: Mông, Đùi sau, Tay & Core', items: [
                        { id: 'good_morning', name: 'BB Good Morning', muscle: 'Chuỗi sau, Đùi sau, Mông', sets: 3, reps: '10-12', note: 'RPE 7.5', rest: 90 },
                        { id: 'kas_glute_bridge', name: 'Kas Glute Bridge / Hip Thrust', muscle: 'Cô lập Mông', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'chest_supported_row', name: 'Chest-Supported Row', muscle: 'Lưng trên, Rhomboids', sets: 3, reps: '10-12', note: 'RPE 8', rest: 75 },
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curl', muscle: 'Tay trước', sets: 3, reps: '10-12', note: 'RPE 8', rest: 60 },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise', muscle: 'Cơ bụng dưới', sets: 3, reps: '15', note: 'RPE 7.5', rest: 45 }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            gluteus_core_lv7: {
                title: '🔥 Nữ: Mông & Siết Eo Core Nâng cao',
                desc: 'Đối tượng: Học viên Nữ Nâng cao (LV7 - 5 buổi) • Trọng tâm: Độ tròn 3D của Mông - Khung chậu - Siết eo Core sâu.',
                warmup: '🔥 Kích hoạt sâu cơ mông nhỡ, cơ gập hông (Psoas) và ổn định khung chậu.',
                schedule: {
                    mon: { title: 'Day 1: Box Squat, Goblet nâng gót & Core sâu', items: [
                        { id: 'box_squat', name: 'Barbell Box Squat', muscle: 'Đùi trước, Mông', sets: 4, reps: '6-8', note: 'RPE 8', rest: 120 },
                        { id: 'poliquin_split_squat', name: 'DB Stance Split Squat', muscle: 'Đùi, Mông', sets: 3, reps: '12/chân', note: 'RPE 8', rest: 60 },
                        { id: 'goblet_squat', name: 'DB Heel Elevated Goblet Squat', muscle: 'Đùi trước (Quads)', sets: 3, reps: '12-15', note: 'RPE 7.5', rest: 60 },
                        { id: 'hip_abduction', name: 'Standing Cable Hip Abduction (Đá ngang dây cáp mông nhỡ)', muscle: 'Cơ mông nhỡ', sets: 3, reps: '15-20', note: 'RPE 8.5', rest: 45 },
                        { id: 'deadbug', name: 'Deadbug (Bọ chết khóa phẳng bụng)', muscle: 'Core sâu', sets: 3, reps: '12/bên', note: 'RPE 7.5', rest: 45 }
                    ]},
                    tue: { title: 'Day 2: Kéo xà trợ lực, Vai & Siết eo chống xoay', items: [
                        { id: 'pull_up', name: 'Power Band Support Pull Up / Lat Pulldown', muscle: 'Cơ xô, Lưng trên', sets: 4, reps: '8-12', note: 'RPE 8', rest: 90 },
                        { id: 'arnold_press', name: 'DB OHP Drop Set', muscle: 'Cơ vai', sets: 3, reps: '12-10-8', note: 'RPE 8', rest: 75 },
                        { id: 'seated_cable_row', name: 'Seated Cable Row', muscle: 'Lưng giữa', sets: 3, reps: '10-12', note: 'Ép bả vai', rest: 60 },
                        { id: 'push_up', name: 'Push Up Drop Set', muscle: 'Ngực, Tay sau, Core', sets: 3, reps: '12-15', note: 'RPE 7.5', rest: 60 },
                        { id: 'pallof_press', name: 'Cable Pallof Press (Chống xoay siết eo)', muscle: 'Core sâu', sets: 3, reps: '12/bên', note: 'Giữ đỉnh 2s', rest: 45 }
                    ]},
                    wed: { title: 'Day 3: Zercher Hinge, Sumo Deadlift & Hip Thrust', items: [
                        { id: 'sumo_deadlift', name: 'Sumo Deadlift', muscle: 'Mông, Đùi trong, Lưng', sets: 4, reps: '6-8', note: 'RPE 8.5', rest: 120 },
                        { id: 'hip_thrust', name: 'Barbell Hip Thrust', muscle: 'Cơ mông lớn', sets: 3, reps: '10-12', note: 'RPE 8.5', rest: 90 },
                        { id: 'good_morning', name: 'Zercher / BB Good Morning', muscle: 'Chuỗi cơ sau, Core', sets: 3, reps: '12', note: 'RPE 7', rest: 60 },
                        { id: 'glute_kickback', name: 'Cable Glute Kickback', muscle: 'Cơ mông trên', sets: 3, reps: '15/chân', note: 'RPE 8.5', rest: 45 },
                        { id: 'cable_crunch', name: 'Kneeling Cable Crunch', muscle: 'Cơ bụng trên & giữa', sets: 3, reps: '15', note: 'Cuộn bụng sâu', rest: 45 }
                    ]},
                    thu: { title: 'Nghỉ ngơi phục hồi (Rest Day)', items: [] },
                    fri: { title: 'Day 4: Đẩy ngực Dropset, Lưng Xô & Vai Core', items: [
                        { id: 'db_bench_press', name: 'DB Bench Press Dropset', muscle: 'Cơ ngực', sets: 3, reps: '10-10-8', note: 'RPE 8', rest: 75 },
                        { id: 'landmine_press', name: 'BB Lever Press (Landmine Press)', muscle: 'Vai, Ngực trên', sets: 3, reps: '12/bên', note: 'RPE 7.5', rest: 60 },
                        { id: 'single_arm_db_row', name: 'Single-Arm DB Row', muscle: 'Cơ xô', sets: 3, reps: '12/bên', note: 'RPE 8', rest: 60 },
                        { id: 'face_pull', name: 'Rope Face Pull', muscle: 'Vai sau, Chống gù', sets: 3, reps: '15', note: 'RPE 7.5', rest: 45 },
                        { id: 'cable_woodchopper', name: 'Cable Woodchopper (Chặt củi siết cơ liên sườn)', muscle: 'Cơ liên sườn, Eo', sets: 3, reps: '12/bên', note: 'RPE 8', rest: 45 }
                    ]},
                    sat: { title: 'Day 5: Đùi sau Dropset, Bulgarian Split Squat & Core', items: [
                        { id: 'bulgarian_split_squat', name: 'DB Bulgarian Split Squat', muscle: 'Mông, Đùi trước', sets: 3, reps: '10/chân', note: 'RPE 8.5', rest: 75 },
                        { id: 'seated_leg_curl', name: 'Seated Leg Curl (Drop Set)', muscle: 'Đùi sau (Hamstrings)', sets: 3, reps: '12-12-10', note: 'RPE 8.5', rest: 60 },
                        { id: 'curtsy_lunge', name: 'Dumbbell Curtsy Lunge', muscle: 'Mông nhỡ, Đùi', sets: 3, reps: '12/chân', note: 'RPE 8', rest: 60 },
                        { id: 'glute_bridge_frog', name: 'Frog Pumps / Kas Glute Bridge', muscle: 'Bơm máu Mông', sets: 3, reps: '20', note: 'RPE 8.5', rest: 45 },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise (Nâng chân bụng dưới)', muscle: 'Bụng dưới, Core', sets: 3, reps: '12-15', note: 'RPE 8', rest: 45 }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            hypertrophy_hip_lv2: {
                title: '🍑 Nữ: Tăng cơ Mông - Đùi Volume cao',
                desc: 'Đối tượng: Học viên Nữ Trung cấp (LV2 - 5 buổi) • Trọng tâm: Phát triển cơ mông & thân dưới Volume cao cân đối.',
                warmup: '🔥 Thực hiện kỹ bài kích hoạt mông nhỡ (Clamshell / Band Abduction) đầu mỗi buổi.',
                schedule: {
                    mon: { title: 'Day 1: Squat Kim Tự Tháp & Đùi trước - Mông', items: [
                        { id: 'barbell_squat', name: 'Squat (Kim tự tháp tăng tạ giảm rep)', muscle: 'Đùi trước, Mông', sets: 4, reps: '8, 8, 6, 6', note: 'RPE 8.5', rest: 120 },
                        { id: 'poliquin_split_squat', name: 'Split Squat', muscle: 'Đùi trước, Mông', sets: 3, reps: '12/chân', note: 'RPE 8', rest: 60 },
                        { id: 'leg_press', name: 'Leg Press (High Reps)', muscle: 'Đùi trước, Mông', sets: 3, reps: '15', note: 'RPE 7.5', rest: 75 },
                        { id: 'leg_extension', name: 'Seated Leg Extension', muscle: 'Cô lập Đùi trước', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'calf_raise', name: 'Standing Calf Raise', muscle: 'Bắp chân', sets: 3, reps: '15-20', note: 'Giữ đỉnh 1s', rest: 45 }
                    ]},
                    tue: { title: 'Day 2: Ngực bằng, Lưng Pendlay & Bước bục Mông', items: [
                        { id: 'bench_press', name: 'BB / DB Bench Press', muscle: 'Ngực giữa, Tay sau', sets: 3, reps: '8-10', note: 'RPE 8', rest: 90 },
                        { id: 'pendlay_row', name: 'Pendlay Row / Chest-Supported Row', muscle: 'Lưng giữa, Xô', sets: 3, reps: '10', note: 'RPE 8', rest: 90 },
                        { id: 'box_step_up', name: 'DB Box Step-up', muscle: 'Mông, Đùi trước', sets: 3, reps: '12/chân', note: 'RPE 8', rest: 60 },
                        { id: 'pull_up', name: 'Lat Pulldown (Kéo xô máy)', muscle: 'Cơ xô', sets: 3, reps: '12', note: 'RPE 8', rest: 60 },
                        { id: 'face_pull', name: 'Rope Face Pull', muscle: 'Vai sau, Lưng trên', sets: 3, reps: '15', note: 'RPE 7.5', rest: 45 }
                    ]},
                    wed: { title: 'Day 3: Deadlift Sức mạnh, RDL & Hip Thrust', items: [
                        { id: 'deadlift', name: 'Conventional Deadlift', muscle: 'Toàn bộ chuỗi sau', sets: 4, reps: '6, 6, 5, 5', note: 'RPE 8.5', rest: 150 },
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift (RDL)', muscle: 'Đùi sau, Mông', sets: 3, reps: '10', note: 'RPE 8.5', rest: 90 },
                        { id: 'hip_thrust', name: 'Barbell Hip Thrust', muscle: 'Cơ mông lớn', sets: 3, reps: '10-12', note: 'RPE 8.5', rest: 90 },
                        { id: 'seated_leg_curl', name: 'Seated Leg Curl', muscle: 'Đùi sau cô lập', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'hip_abduction', name: 'Standing Cable Hip Abduction (Đá ngang dây cáp mông nhỡ)', muscle: 'Cơ mông nhỡ', sets: 3, reps: '15-20', note: 'RPE 8.5', rest: 45 }
                    ]},
                    thu: { title: 'Day 4: Lưng Xô, Vai & Sumo Squat', items: [
                        { id: 'barbell_row', name: 'BB Bent Over Row', muscle: 'Lưng giữa, Xô', sets: 3, reps: '10', note: 'RPE 8', rest: 90 },
                        { id: 'sumo_deadlift', name: 'DB Sumo Squat / Sumo Deadlift', muscle: 'Mông, Đùi trong', sets: 3, reps: '12-15', note: 'RPE 8', rest: 75 },
                        { id: 'db_shoulder_press', name: 'Seated DB Shoulder Press', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '10-12', note: 'RPE 8', rest: 60 },
                        { id: 'lateral_raise', name: 'Dumbbell Lateral Raise', muscle: 'Vai giữa', sets: 3, reps: '15', note: 'RPE 7.5', rest: 60 },
                        { id: 'hip_adduction', name: 'Standing Cable Hip Adduction (Khép đùi trong dây cáp)', muscle: 'Đùi trong', sets: 3, reps: '15-20', note: 'RPE 8', rest: 45 }
                    ]},
                    fri: { title: 'Day 5: Nghỉ ngơi phục hồi (Rest Day)', items: [] },
                    sat: { title: 'Day 6: KB Swing, Bulgarian Split Squat & Glute Pump', items: [
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', muscle: 'Cơ mông, Đùi trước', sets: 3, reps: '10/chân', note: 'RPE 8.5', rest: 75 },
                        { id: 'hip_thrust', name: 'BB / DB Hip Thrust', muscle: 'Cơ mông lớn', sets: 3, reps: '12', note: 'RPE 8.5', rest: 90 },
                        { id: 'kb_swing', name: 'Kettlebell Swing', muscle: 'Bản lề hông, Mông', sets: 3, reps: '15-20', note: 'RPE 8', rest: 60 },
                        { id: 'glute_kickback', name: 'Cable Glute Kickback', muscle: 'Mông trên', sets: 3, reps: '15/chân', note: 'RPE 8.5', rest: 45 },
                        { id: 'deadbug', name: 'Deadbug / Plank Core', muscle: 'Core sâu', sets: 3, reps: '12/bên', note: 'RPE 7.5', rest: 45 }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            hypertrophy_men_lv2: {
                title: '💪 Nam: Tăng cơ Phì đại (5 buổi)',
                desc: 'Đối tượng: Nam tăng cơ Hypertrophy (LV2 - 5 buổi/tuần) • Trọng tâm: Myo-Reps, Drop-set, Tempo 4010 phát triển dày cơ toàn diện.',
                warmup: '⏱️ Tuân thủ nghiêm ngặt nhịp độ Tempo 4010 và kiểm soát biên độ.',
                schedule: {
                    mon: { title: 'Day 1: Lưng Dày Block Pull, Xô Myo-Reps & Tay trước', items: [
                        { id: 'block_pull', name: 'Block Pull / Rack Pull', muscle: 'Độ dày toàn bộ Lưng', sets: 4, reps: '8', note: 'RPE 8', rest: 120 },
                        { id: 'pull_up', name: 'Chin-up / Lat Pull Down (Myo-Reps)', muscle: 'Cơ xô, Tay trước', sets: 3, reps: '10-12 + Myo', note: 'RPE 9', rest: 90 },
                        { id: 'seated_cable_row', name: 'Seated Cable Row', muscle: 'Lưng giữa', sets: 3, reps: '10-12', note: 'Ép chặt bả vai', rest: 75 },
                        { id: 'face_pull', name: 'Rope Face Pull', muscle: 'Vai sau, Cơ xoay vai', sets: 3, reps: '15', note: 'RPE 8', rest: 60 },
                        { id: 'barbell_curl', name: 'EZ-Bar Biceps Curl (Tempo 4010)', muscle: 'Tay trước (Biceps)', sets: 3, reps: '12', note: 'RPE 8.5', rest: 60 }
                    ]},
                    tue: { title: 'Day 2: Ngực Nặng Bench Press, Dips & Tay sau', items: [
                        { id: 'bench_press', name: 'BB Bench Press', muscle: 'Ngực giữa, Vai, Tay sau', sets: 4, reps: '6-8', note: 'RPE 8.5', rest: 120 },
                        { id: 'chest_dips', name: 'Chest Dips (Xà kép)', muscle: 'Ngực dưới, Tay sau', sets: 3, reps: '10-12', note: 'RPE 8', rest: 75 },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Cô lập Ngực giữa', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 60 },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise', muscle: 'Vai giữa', sets: 3, reps: '12-15', note: 'Sức căng liên tục', rest: 60 },
                        { id: 'skull_crusher', name: 'EZ-Bar Skull Crusher', muscle: 'Tay sau (Triceps)', sets: 3, reps: '10-12', note: 'RPE 8.5', rest: 75 }
                    ]},
                    wed: { title: 'Day 3: Box Squat, RDL & Đùi Cô Lập', items: [
                        { id: 'box_squat', name: 'BB Box Squat / Back Squat', muscle: 'Đùi trước, Mông', sets: 4, reps: '6-8', note: 'RPE 8.5', rest: 120 },
                        { id: 'romanian_deadlift', name: 'BB Romanian Deadlift (RDL)', muscle: 'Đùi sau, Mông', sets: 3, reps: '8-10', note: 'RPE 8', rest: 90 },
                        { id: 'leg_press', name: '45° Leg Press', muscle: 'Đùi trước, Mông', sets: 3, reps: '10-12', note: 'RPE 8', rest: 90 },
                        { id: 'leg_extension', name: 'Seated Leg Extension', muscle: 'Đùi trước cô lập', sets: 3, reps: '12-15', note: 'RPE 8.5', rest: 60 },
                        { id: 'calf_raise', name: 'Standing Calf Raise', muscle: 'Bắp chân', sets: 4, reps: '15-20', note: 'RPE 8.5', rest: 60 }
                    ]},
                    thu: { title: 'Nghỉ ngơi phục hồi (Rest Day)', items: [] },
                    fri: { title: 'Day 4: Ngực Dốc Kim Tự Tháp, Seal Row & Vai', items: [
                        { id: 'incline_db_press', name: 'DB Incline Bench Press', muscle: 'Ngực trên', sets: 4, reps: '6, 8, 10, 12', note: 'RPE 8.5', rest: 90 },
                        { id: 'pendlay_row', name: 'Seal Row / Chest-Supported Row', muscle: 'Lưng Xô', sets: 4, reps: '10-12', note: 'RPE 8', rest: 75 },
                        { id: 'overhead_press', name: 'BB Overhead Press (OHP)', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '8-10', note: 'RPE 8', rest: 90 },
                        { id: 'straight_arm_pulldown', name: 'Straight Arm Pulldown', muscle: 'Cô lập Cơ xô', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown', muscle: 'Tay sau', sets: 3, reps: '12-15', note: 'RPE 8.5', rest: 60 }
                    ]},
                    sat: { title: 'Day 5: Chân Đơn Unilateral, Tay & Core', items: [
                        { id: 'poliquin_split_squat', name: 'DB Split Squat / Bulgarian Split Squat', muscle: 'Đùi trước, Mông', sets: 3, reps: '10-12/chân', note: 'RPE 8', rest: 75 },
                        { id: 'seated_leg_curl', name: 'Seated Leg Curl', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
                        { id: 'arnold_press', name: 'DB Arnold Press (Drop-set)', muscle: 'Cơ vai 3D', sets: 3, reps: '10-12', note: 'RPE 8.5', rest: 75 },
                        { id: 'incline_db_curl', name: 'Incline Dumbbell Curl', muscle: 'Đầu dài tay trước', sets: 3, reps: '10-12', note: 'RPE 8.5', rest: 60 },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise', muscle: 'Cơ bụng (Core)', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            fullbody_lower: {
                title: '🔥 Toàn thân & Chân + Cardio (Superset)',
                desc: 'Đối tượng: Trung cấp (4 buổi Superset + Cardio) • Trọng tâm: Cân đối thân trên & ưu tiên thân dưới Superset tiết kiệm thời gian.',
                warmup: '🔥 Khởi động: Plank (2x60s) • Cat Camel (2x15) • Glute Bridge (2x20).',
                schedule: {
                    mon: { title: 'Buổi 1: Ngực Dumbbell, RDL & Kéo xô (Superset)', items: [
                        { id: 'db_bench_press', name: 'A1. DB Bench Press', muscle: 'Ngực giữa', sets: 3, reps: '10', note: 'Superset A • RPE 8', rest: 30 },
                        { id: 'romanian_deadlift', name: 'A2. BB Romanian Deadlift', muscle: 'Đùi sau, Mông', sets: 3, reps: '10-12', note: 'Superset A • RPE 8', rest: 75 },
                        { id: 'pull_up', name: 'B1. Lat Pull Down', muscle: 'Cơ xô (Lats)', sets: 3, reps: '12', note: 'Superset B • RPE 7.5', rest: 30 },
                        { id: 'poliquin_split_squat', name: 'B2. DB Split Squats', muscle: 'Đùi trước, Mông', sets: 3, reps: '12/chân', note: 'Superset B • RPE 8', rest: 75 },
                        { id: 'plank_ab_wheel', name: 'C. Ab Wheel / Plank Core', muscle: 'Core bụng', sets: 3, reps: '12', note: 'RPE 8', rest: 45 }
                    ]},
                    tue: { title: 'Buổi 2: Back Squat, Chèo tạ 1 tay & Vai Arnold', items: [
                        { id: 'barbell_squat', name: 'A1. Back Squats', muscle: 'Đùi trước, Mông', sets: 4, reps: '8', note: 'Superset A • RPE 8', rest: 45 },
                        { id: 'single_arm_db_row', name: 'A2. 1 Arm DB Row', muscle: 'Cơ xô, Lưng giữa', sets: 4, reps: '12/bên', note: 'Superset A • RPE 8', rest: 90 },
                        { id: 'arnold_press', name: 'B1. Arnold Press', muscle: 'Cơ vai', sets: 3, reps: '10-12', note: 'Superset B • RPE 8', rest: 30 },
                        { id: 'seated_leg_curl', name: 'B2. Seated Leg Curl', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: 'Superset B • RPE 8', rest: 60 },
                        { id: 'calf_raise', name: 'C. Standing Calf Raise', muscle: 'Bắp chân', sets: 3, reps: '15-20', note: 'RPE 8', rest: 45 }
                    ]},
                    wed: { title: 'Buổi 3: Nghỉ ngơi & Phục hồi chủ động', items: [] },
                    thu: { title: 'Buổi 4: Conventional Deadlift, Incline Press & Lunges', items: [
                        { id: 'deadlift', name: 'A1. Conventional Deadlift', muscle: 'Chuỗi cơ sau', sets: 3, reps: '6-8', note: 'Superset A • RPE 8', rest: 45 },
                        { id: 'incline_db_press', name: 'A2. Incline DB Bench Press', muscle: 'Ngực trên', sets: 3, reps: '8-10', note: 'Superset A • RPE 8', rest: 90 },
                        { id: 'box_step_up', name: 'B1. Walking Lunges / Step-up', muscle: 'Đùi, Mông', sets: 3, reps: '12/chân', note: 'Superset B • RPE 8', rest: 30 },
                        { id: 'seated_cable_row', name: 'B2. Seated Cable Row', muscle: 'Lưng giữa', sets: 3, reps: '12', note: 'Superset B • RPE 8', rest: 75 },
                        { id: 'face_pull', name: 'C. Rope Face Pull', muscle: 'Vai sau', sets: 3, reps: '15', note: 'Bảo vệ vai', rest: 45 }
                    ]},
                    fri: { title: 'Buổi 5: Bulgarian Split Squat, Hip Thrust & Cardio Zone 2', items: [
                        { id: 'bulgarian_split_squat', name: 'A1. Bulgarian Split Squat', muscle: 'Mông, Đùi trước', sets: 3, reps: '10-12/bên', note: 'Superset A • RPE 8.5', rest: 30 },
                        { id: 'chest_supported_row', name: 'A2. Chest-Supported DB Row', muscle: 'Lưng xô', sets: 3, reps: '12', note: 'Superset A • RPE 8', rest: 75 },
                        { id: 'hip_thrust', name: 'B1. Barbell / DB Hip Thrust', muscle: 'Cơ mông lớn', sets: 3, reps: '12', note: 'Superset B • RPE 8', rest: 30 },
                        { id: 'lateral_raise', name: 'B2. Dumbbell Lateral Raise', muscle: 'Vai giữa', sets: 3, reps: '15', note: 'Superset B • RPE 8', rest: 60 },
                        { id: 'cardio_treadmill', name: 'C. Brisk Walk / Low-Impact Zone 2 Cardio (Đi bộ nhanh / Bước bục LISS)', muscle: 'Tim mạch, Đốt mỡ', sets: 1, reps: '15 phút', note: 'Nhịp tim Zone 2 (60-70% HRmax) — Đi bộ nhanh / Bước bục thấp', rest: 0 }
                    ]},
                    sat: { title: 'Nghỉ hoàn toàn', items: [] },
                    sun: { title: 'Chủ Nhật: Nghỉ ngơi', items: [] }
                }
            },

            women_lv1_2026: {
                title: '🌱 Nữ: Mới bắt đầu (5 buổi cơ bản)',
                desc: 'Đối tượng: Nữ mới bắt đầu (Beginner LV1 - 5 buổi/tuần) • Trọng tâm: Chuẩn hóa kỹ thuật, săn chắc Mông đùi, Lưng thon.',
                warmup: '🧘‍♀️ Khởi động: Plank (2x45s) • Deep Lunges Rotation (2x8/8) • Hip Abductors (2x15).',
                schedule: {
                    mon: { title: 'Day 1: Bản lề hông RDL, Hip Thrust & Phụ trợ', items: [
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift (RDL)', muscle: 'Đùi sau, Mông', sets: 3, reps: '8-10', note: 'RPE 7.5', rest: 90 },
                        { id: 'hip_thrust', name: 'Barbell / DB Hip Thrust', muscle: 'Cơ mông lớn', sets: 3, reps: '12', note: 'RPE 7.5', rest: 60 },
                        { id: 'box_step_up', name: 'Lunges / Box Step-up (Chùng chân)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: 'RPE 7.5', rest: 60 },
                        { id: 'pull_up', name: 'Lat Pulldown (Kéo cáp xô)', muscle: 'Cơ xô (Lats)', sets: 3, reps: '12', note: 'RPE 7', rest: 60 },
                        { id: 'deadbug', name: 'Deadbug (Bọ chết kích hoạt Core)', muscle: 'Core sâu', sets: 3, reps: '10/bên', note: 'Ép sát thắt lưng', rest: 45 }
                    ]},
                    tue: { title: 'Day 2: Squat chuẩn form, Vai Arnold & Lưng giữa', items: [
                        { id: 'goblet_squat', name: 'Goblet Squat / Barbell Squat', muscle: 'Đùi trước, Mông', sets: 3, reps: '10', note: 'RPE 7.5', rest: 90 },
                        { id: 'db_rdl', name: 'B-Stance Dumbbell RDL', muscle: 'Mông, Đùi sau', sets: 3, reps: '10/chân', note: 'RPE 7.5', rest: 60 },
                        { id: 'arnold_press', name: 'Seated DB Shoulder Press / Arnold Press', muscle: 'Cơ vai', sets: 3, reps: '12', note: 'RPE 7', rest: 60 },
                        { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp)', muscle: 'Lưng giữa', sets: 3, reps: '12', note: 'Ép bả vai', rest: 60 },
                        { id: 'glute_bridge', name: 'Bodyweight / Band Glute Bridge', muscle: 'Cơ mông', sets: 3, reps: '15', note: 'Siết đỉnh 2s', rest: 45 }
                    ]},
                    wed: { title: 'Day 3: DB Bench Press, Bent Over Row & Đùi cô lập', items: [
                        { id: 'db_bench_press', name: 'DB Bench Press (Đẩy ngực tạ đơn)', muscle: 'Cơ ngực', sets: 3, reps: '10-12', note: 'RPE 7', rest: 60 },
                        { id: 'db_batwing_row', name: 'DB Batwing Row / Chest-Supported Row', muscle: 'Lưng giữa, Xô', sets: 3, reps: '10-12', note: 'RPE 7', rest: 60 },
                        { id: 'leg_press', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước, Mông', sets: 3, reps: '12', note: 'RPE 7.5', rest: 60 },
                        { id: 'seated_leg_curl', name: 'Seated Leg Curl (Máy móc đùi sau)', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: 'RPE 7', rest: 60 },
                        { id: 'face_pull', name: 'Rope Face Pull (Kéo dây thừng mở vai)', muscle: 'Vai sau, Chống gù', sets: 3, reps: '15', note: 'RPE 7', rest: 45 }
                    ]},
                    thu: { title: 'Nghỉ ngơi phục hồi (Rest Day)', items: [] },
                    fri: { title: 'Day 4: Block Pull, Walking Lunges & Cô lập Mông', items: [
                        { id: 'block_pull', name: 'Block Pull / Rack Pull', muscle: 'Chuỗi cơ sau, Lưng', sets: 3, reps: '8', note: 'RPE 8', rest: 90 },
                        { id: 'box_step_up', name: 'DB Walking Lunges', muscle: 'Đùi, Mông', sets: 3, reps: '10/chân', note: 'RPE 7.5', rest: 60 },
                        { id: 'hip_abduction', name: 'Standing Cable Hip Abduction (Đá ngang dây cáp mông nhỡ)', muscle: 'Mông nhỡ', sets: 3, reps: '15-20', note: 'RPE 8', rest: 45 },
                        { id: 'single_arm_db_row', name: 'Single-Arm DB Row', muscle: 'Cơ xô', sets: 3, reps: '10/bên', note: 'RPE 7.5', rest: 60 },
                        { id: 'bird_dog', name: 'Bird-Dog (Cân bằng cột sống & Core)', muscle: 'Core, Lưng dưới', sets: 3, reps: '10/bên', note: 'Giữ 2s', rest: 45 }
                    ]},
                    sat: { title: 'Day 5: Bulgarian Split Squat, Vai & Tay thon gọn', items: [
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', muscle: 'Mông, Đùi trước', sets: 3, reps: '10/chân', note: 'RPE 8', rest: 75 },
                        { id: 'glute_kickback', name: 'Cable Glute Kickback (Đá mông cáp)', muscle: 'Cơ mông lớn', sets: 3, reps: '15/chân', note: 'RPE 8', rest: 45 },
                        { id: 'db_shoulder_press', name: 'DB Overhead Press (OHP)', muscle: 'Cơ vai', sets: 3, reps: '10', note: 'RPE 7.5', rest: 60 },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Thon gọn bắp tay sau)', muscle: 'Tay sau', sets: 3, reps: '12-15', note: 'RPE 7.5', rest: 45 },
                        { id: 'cable_crunch', name: 'Kneeling Cable Crunch / Plank', muscle: 'Cơ bụng', sets: 3, reps: '12-15', note: 'RPE 7.5', rest: 45 }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            // =====================================================================
            // P2 (v13.0.0): 4 GIÁO ÁN CHUYÊN SÂU HỆ NATURAL (TỐI ƯU TẦN SUẤT 2X/TUẦN & CNS)
            // =====================================================================
            nat_upper_lower_4d: {
                title: '🟢 [NATURAL] Science-Based Upper / Lower (4 buổi)',
                desc: 'Dành riêng cho người tập tự nhiên (Natural): Tần suất 2x/nhóm cơ/tuần (tối ưu chu kỳ tổng hợp đạm 48h), 12–16 hiệp chính/nhóm cơ/tuần, chọn bài có độ ổn định cao, quản lý mệt mỏi hệ thần kinh CNS chặt (1–2 RIR).',
                warmup: '🔥 Khởi động (5–7p): Xoay khớp vai/hông + 2 hiệp khởi động tăng dần (đánh dấu W trong Focus Mode) trước bài Compound đầu tiên.',
                schedule: {
                    mon: { title: 'Upper A (Ngực & Lưng ưu tiên Sức mạnh)', items: [
                        { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên, Vai trước', sets: 3, reps: '6-8', note: '1-2 RIR • Ổn định tối đa', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'chest_supported_row', name: 'Incline Bench DB Chest-Supported Row (Nằm sấp ghế dốc kéo tạ đơn)', muscle: 'Lưng giữa, Xô', sets: 3, reps: '8-10', note: 'Không đốt CNS lưng dưới', rest: 120, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Cô lập Ngực giữa', sets: 3, reps: '10-12', note: 'Giãn sâu ngực', rest: 75, tempo: '3-1-1-1', rir: '1 RIR' },
                        { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô (Lats)', sets: 3, reps: '8-10', note: 'Ép xô xuống hông', rest: 90, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise (Bay vai ngang kéo cáp)', muscle: 'Vai giữa', sets: 3, reps: '12-15', note: 'Sức căng liên tục', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', sets: 3, reps: '10-12', note: 'Kéo giãn đầu dài', rest: 60, tempo: '2-1-1-0', rir: '1 RIR' }
                    ]},
                    tue: { title: 'Lower A (Ưu tiên Đùi trước & Bắp chân)', items: [
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước (Quads)', sets: 3, reps: '6-8', note: 'Xuống sâu hết biên độ', rest: 150, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 3, reps: '8-10', note: 'Đẩy hông ra sau tối đa', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước (Quadriceps)', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1 giây', rest: 75, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau (Hamstrings)', sets: 3, reps: '10-12', note: 'Kiểm soát pha thả', rest: 75, tempo: '3-0-1-1', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Standing Calf Raise (Nhón bắp chân)', muscle: 'Bắp chân (Calves)', sets: 4, reps: '12-15', note: 'Dừng đáy 2 giây', rest: 60, tempo: '2-2-1-1', rir: '1 RIR' },
                        { id: 'cable_crunch', name: 'Kneeling Cable Crunch (Quỳ gập bụng kéo cáp)', muscle: 'Cơ bụng 6 múi', sets: 3, reps: '12-15', note: 'Cuộn cột sống ngực', rest: 60, tempo: '2-1-1-1', rir: '1-2 RIR' }
                    ]},
                    wed: { title: 'Nghỉ phục hồi CNS & Đi bộ 8,000 bước', items: [] },
                    thu: { title: 'Upper B (Vai, Xô & Tay ưu tiên Phì đại)', items: [
                        { id: 'db_shoulder_press', name: 'Seated Dumbbell Shoulder Press (Ngồi đẩy vai tạ đơn)', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '8-10', note: 'Ghế dốc 75 độ', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa, Xô', sets: 3, reps: '10-12', note: 'Giãn bả vai tối đa', rest: 90, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'db_bench_press', name: 'Dumbbell Flat Bench Press (Đẩy ngực ngang tạ đơn)', muscle: 'Ngực giữa, Tay sau', sets: 3, reps: '8-10', note: 'Kiểm soát biên độ sâu', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'reverse_pec_deck', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau', sets: 3, reps: '12-15', note: 'Quét rộng sang ngang', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'incline_db_curl', name: 'Incline Dumbbell Curl (Cuốn tạ đơn ghế dốc)', muscle: 'Đầu dài tay trước', sets: 3, reps: '10-12', note: 'Khóa khuỷu tay sau thân', rest: 60, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau', sets: 3, reps: '10-12', note: 'Ép chặt đầu ngoài', rest: 60, tempo: '2-0-1-1', rir: '1 RIR' }
                    ]},
                    fri: { title: 'Lower B (Ưu tiên Đùi sau, Mông & Ổn định hông)', items: [
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 3, reps: '10-12', note: 'Làm ấm gối trước Squat', rest: 75, tempo: '3-0-1-1', rir: '1 RIR' },
                        { id: 'leg_press', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước, Mông', sets: 3, reps: '8-10', note: 'Không nhấc mông khỏi ghế', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'hip_thrust', name: 'Barbell / DB Hip Thrust (Đẩy hông kích hoạt mông)', muscle: 'Cơ mông lớn', sets: 3, reps: '8-12', note: 'Siết đỉnh 2 giây', rest: 90, tempo: '2-0-1-2', rir: '1-2 RIR' },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: 'Ổn định hông đơn bên', rest: 90, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'seated_calf_raise', name: 'Smith Machine Seated Calf Raise (Nhón bắp chân ngồi máy Smith)', muscle: 'Bắp chân sâu (Soleus)', sets: 3, reps: '15-20', note: 'Dừng đáy 2 giây', rest: 60, tempo: '2-2-1-1', rir: '1 RIR' },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng', sets: 3, reps: '12-15', note: 'Cuộn xương chậu', rest: 60, tempo: '2-1-1-1', rir: '1-2 RIR' }
                    ]},
                    sat: { title: 'Nghỉ ngơi / Cardio Zone 2 (30p)', items: [] },
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            nat_ppl_ul_5d: {
                title: '🟢 [NATURAL] Hybrid PPL × Upper-Lower (5 buổi)',
                desc: 'Dành cho Natural muốn tập 5 buổi/tuần: Kết hợp Push–Pull–Legs (đầu tuần) + Upper–Lower (cuối tuần) để chạm đúng tần suất 2x/nhóm cơ/tuần mà vẫn có 2 ngày nghỉ phục hồi CNS hoàn toàn.',
                warmup: '🔥 Khởi động 5–7p xoay khớp + 2 hiệp khởi động tăng dần trước bài Compound đầu buổi.',
                schedule: {
                    mon: { title: 'Push (Ngực – Vai – Tay sau)', items: [
                        { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa, Vai trước, Tay sau', sets: 3, reps: '6-8', note: '1-2 RIR', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên', sets: 3, reps: '8-10', note: 'Ghế dốc 30 độ', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'cable_fly', name: 'Cable Chest Fly (Ép ngực cáp)', muscle: 'Cô lập ngực', sets: 3, reps: '12-15', note: 'Siết rãnh ngực', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise (Bay vai ngang kéo cáp)', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'Vai rộng 3D', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', sets: 3, reps: '10-12', note: 'Giãn sâu', rest: 60, tempo: '2-1-1-0', rir: '1 RIR' }
                    ]},
                    tue: { title: 'Pull (Lưng – Xô – Vai sau – Tay trước)', items: [
                        { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô (Lats)', sets: 3, reps: '8-10', note: '1-2 RIR', rest: 120, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'chest_supported_row', name: 'Chest-Supported Row (Kéo tạ tựa ngực)', muscle: 'Lưng giữa, Traps', sets: 3, reps: '8-10', note: 'Khóa thân trên', rest: 90, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'straight_arm_pulldown', name: 'Straight Arm Pulldown / DB Pullover', muscle: 'Cô lập xô', sets: 3, reps: '12-15', note: 'Thẳng khuỷu tay', rest: 60, tempo: '3-1-1-1', rir: '1 RIR' },
                        { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Rotator Cuff', sets: 3, reps: '15', note: 'Bảo vệ vai', rest: 60, tempo: '2-1-1-2', rir: '2 RIR' },
                        { id: 'preacher_curl', name: 'Incline Bench / EZ-Bar Preacher Curl (Cuốn tay trước tựa ghế dốc)', muscle: 'Tay trước', sets: 3, reps: '10-12', note: 'Không giật người', rest: 60, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa)', muscle: 'Cánh tay quay', sets: 2, reps: '10-12', note: 'Dày bắp tay ngoài', rest: 60, tempo: '2-0-1-1', rir: '1 RIR' }
                    ]},
                    wed: { title: 'Legs (Đùi trước – Đùi sau – Bắp chân)', items: [
                        { id: 'barbell_squat', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước, Mông', sets: 3, reps: '6-8', note: '1-2 RIR', rest: 150, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 3, reps: '8-10', note: 'Giữ lưng trung tính', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 75, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: 'Cô lập gân kheo', rest: 75, tempo: '3-0-1-1', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Standing Calf Raise (Nhón bắp chân)', muscle: 'Bắp chân', sets: 4, reps: '12-15', note: 'Dừng đáy 2s', rest: 60, tempo: '2-2-1-1', rir: '1 RIR' }
                    ]},
                    thu: { title: 'Nghỉ phục hồi CNS (Rest Day)', items: [] },
                    fri: { title: 'Upper (Cân bằng Ngực – Lưng – Vai – Tay)', items: [
                        { id: 'db_bench_press', name: 'Dumbbell Flat Bench Press (Đẩy ngực ngang tạ đơn)', muscle: 'Ngực giữa', sets: 3, reps: '8-10', note: '1-2 RIR', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa', sets: 3, reps: '10-12', note: 'Ép bả vai', rest: 90, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'overhead_press', name: 'Overhead Press - OHP (Đẩy vai đứng/ngồi)', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '8-10', note: '1-2 RIR', rest: 90, tempo: '2-1-1-0', rir: '1-2 RIR' },
                        { id: 'lateral_raise', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Vai giữa', sets: 3, reps: '12-15', note: 'Kiểm soát', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'incline_db_curl', name: 'Incline Dumbbell Curl (Cuốn tạ đơn ghế dốc)', muscle: 'Tay trước', sets: 3, reps: '10-12', note: '1 RIR', rest: 60, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau', sets: 3, reps: '10-12', note: '1 RIR', rest: 60, tempo: '2-0-1-1', rir: '1 RIR' }
                    ]},
                    sat: { title: 'Lower (Chân Mông + Core)', items: [
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước', sets: 3, reps: '8-10', note: 'An toàn lưng dưới', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'hip_thrust', name: 'Barbell / DB Hip Thrust (Đẩy hông kích hoạt mông)', muscle: 'Cơ mông lớn', sets: 3, reps: '8-12', note: 'Siết đỉnh 2s', rest: 90, tempo: '2-0-1-2', rir: '1-2 RIR' },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: 'Cân bằng 2 bên', rest: 90, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'seated_calf_raise', name: 'Smith Machine Seated Calf Raise (Nhón bắp chân ngồi máy Smith)', muscle: 'Bắp chân sâu', sets: 3, reps: '15-20', note: 'Dừng đáy 2s', rest: 60, tempo: '2-2-1-1', rir: '1 RIR' },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng', sets: 3, reps: '12-15', note: 'Core', rest: 60, tempo: '2-1-1-1', rir: '1-2 RIR' }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            nat_torso_limbs_4d: {
                title: '🟢 [NATURAL] Torso / Limbs (4 buổi — Ưu tiên Tay & Vai)',
                desc: 'Giải quyết điểm yếu kinh điển của người tập Natural bị Tay & Vai nhỏ: Đưa Tay trước, Tay sau & Vai lên ĐẦU buổi Limbs lúc cơ thể sung sức nhất (tươi CNS 100%) thay vì tập cuối buổi khi đã cạn pin.',
                warmup: '🔥 Khởi động cổ tay, khuỷu tay, khớp vai 5 phút. Tập trung kết nối cơ-não (Mind-Muscle Connection) ở các buổi Limbs.',
                schedule: {
                    mon: { title: 'Torso A (Ngực – Lưng – Bụng)', items: [
                        { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên', sets: 4, reps: '8-10', note: '1-2 RIR', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô (Lats)', sets: 4, reps: '8-10', note: 'Mở rộng xô', rest: 90, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Cô lập ngực', sets: 3, reps: '12-15', note: 'Siết đỉnh 1s', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'chest_supported_row', name: 'Chest-Supported Row (Kéo tạ tựa ngực)', muscle: 'Lưng giữa', sets: 3, reps: '8-12', note: 'Ép bả vai', rest: 90, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'cable_crunch', name: 'Kneeling Cable Crunch (Quỳ gập bụng kéo cáp)', muscle: 'Cơ bụng', sets: 3, reps: '12-15', note: 'Cuộn bụng', rest: 60, tempo: '2-1-1-1', rir: '1-2 RIR' }
                    ]},
                    tue: { title: 'Limbs A (Tay – Vai tươi pin + Đùi trước)', items: [
                        { id: 'preacher_curl', name: 'Incline Bench / EZ-Bar Preacher Curl (Cuốn tay trước tựa ghế dốc)', muscle: 'Tay trước', sets: 3, reps: '8-10', note: 'Tập ĐẦU buổi lúc khỏe nhất', rest: 75, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'skull_crusher', name: 'EZ-Bar Lying Skull Crusher (Hạ tạ đòn tay sau trán)', muscle: 'Tay sau', sets: 3, reps: '8-10', note: 'Ưu tiên độ dày tay sau', rest: 75, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise (Bay vai ngang kéo cáp)', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'Vai 3D', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước', sets: 3, reps: '8-10', note: '1-2 RIR', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Standing Calf Raise (Nhón bắp chân)', muscle: 'Bắp chân', sets: 3, reps: '12-15', note: 'Giãn sâu', rest: 60, tempo: '2-2-1-1', rir: '1 RIR' }
                    ]},
                    wed: { title: 'Nghỉ phục hồi (Rest Day)', items: [] },
                    thu: { title: 'Torso B (Lưng dày – Ngực – Core)', items: [
                        { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa, Xô', sets: 4, reps: '8-10', note: '1-2 RIR', rest: 90, tempo: '2-1-1-1', rir: '1-2 RIR' },
                        { id: 'db_bench_press', name: 'Dumbbell Flat Bench Press (Đẩy ngực ngang tạ đơn)', muscle: 'Ngực giữa', sets: 4, reps: '8-10', note: '1-2 RIR', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'straight_arm_pulldown', name: 'Straight Arm Pulldown / DB Pullover', muscle: 'Cô lập xô', sets: 3, reps: '12-15', note: 'Mở rộng xô', rest: 60, tempo: '3-1-1-1', rir: '1 RIR' },
                        { id: 'chest_dips', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới, Tay sau', sets: 3, reps: '8-12', note: 'Đổ người 30 độ', rest: 90, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng', sets: 3, reps: '12-15', note: 'Core', rest: 60, tempo: '2-1-1-1', rir: '1-2 RIR' }
                    ]},
                    fri: { title: 'Limbs B (Vai – Tay + Đùi sau & Mông)', items: [
                        { id: 'incline_db_curl', name: 'Incline Dumbbell Curl (Cuốn tạ đơn ghế dốc)', muscle: 'Đầu dài tay trước', sets: 3, reps: '10-12', note: 'Căng đầu dài', rest: 60, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', sets: 3, reps: '10-12', note: 'Căng đầu dài', rest: 60, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa)', muscle: 'Cánh tay quay', sets: 2, reps: '10-12', note: 'Dày cánh tay', rest: 60, tempo: '2-0-1-1', rir: '1 RIR' },
                        { id: 'reverse_pec_deck', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau', sets: 3, reps: '12-15', note: 'Vai sau 3D', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 3, reps: '8-10', note: '1-2 RIR', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: '1 RIR', rest: 75, tempo: '3-0-1-1', rir: '1 RIR' }
                    ]},
                    sat: { title: 'Nghỉ ngơi / Cardio nhẹ', items: [] },
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            nat_hit_lowvol_4d: {
                title: '🟢 [NATURAL] HIT / Low-Volume Heavy Duty (4 buổi — 2 Top Sets)',
                desc: 'Trường phái Cường độ cao — Khối lượng thấp (High-Intensity Low-Volume) siêu hợp cho Natural bận rộn hoặc hồi phục chậm: Chỉ 2 hiệp cực chất mỗi bài (Hiệp 1 Top Set 6–8 reps @ 0–1 RIR + Hiệp 2 Back-off -15% tạ 10–12 reps). Buổi tập chỉ ~45 phút, hồi phục cực nhanh.',
                warmup: '🔥 BẮT BUỘC khởi động kỹ 2–3 hiệp nhẹ tăng dần (đánh dấu W trong Focus Mode) trước khi vào Top Set 0–1 RIR!',
                schedule: {
                    mon: { title: 'Upper A (HIT — 2 Hiệp Chất Lượng / Bài)', items: [
                        { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên', sets: 2, reps: '6-8 / 10-12', note: 'S1 Top Set (0-1 RIR) • S2 Back-off', rest: 180, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'chest_supported_row', name: 'Chest-Supported Row (Kéo tạ tựa ngực)', muscle: 'Lưng giữa', sets: 2, reps: '6-8 / 10-12', note: 'Top Set + Back-off', rest: 150, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Ngực giữa', sets: 2, reps: '8-10', note: 'Tới sát thất bại (F)', rest: 120, tempo: '3-1-1-1', rir: '0 RIR' },
                        { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô', sets: 2, reps: '8-10', note: 'Kiểm soát pha hạ 3s', rest: 120, tempo: '3-1-1-1', rir: '0-1 RIR' },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise (Bay vai ngang kéo cáp)', muscle: 'Vai giữa', sets: 2, reps: '10-12', note: '0 RIR', rest: 90, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau', sets: 2, reps: '8-10', note: '0 RIR', rest: 90, tempo: '2-1-1-1', rir: '0 RIR' }
                    ]},
                    tue: { title: 'Lower A (HIT — Tối đa Kích thích Đùi & Mông)', items: [
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước', sets: 2, reps: '6-8 / 10-12', note: 'S1 Top Set • S2 Back-off', rest: 180, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 2, reps: '6-8 / 10', note: 'Top Set + Back-off', rest: 180, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước', sets: 2, reps: '10-12', note: '0 RIR', rest: 120, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 2, reps: '10-12', note: '0 RIR', rest: 120, tempo: '3-0-1-1', rir: '0 RIR' },
                        { id: 'calf_raise', name: 'Standing Calf Raise (Nhón bắp chân)', muscle: 'Bắp chân', sets: 2, reps: '10-12', note: 'Dừng đáy 2s • 0 RIR', rest: 90, tempo: '2-2-1-1', rir: '0 RIR' }
                    ]},
                    wed: { title: 'Nghỉ phục hồi CNS hoàn toàn', items: [] },
                    thu: { title: 'Upper B (HIT — Vai, Xô & Tay)', items: [
                        { id: 'db_shoulder_press', name: 'Seated Dumbbell Shoulder Press (Ngồi đẩy vai tạ đơn)', muscle: 'Vai', sets: 2, reps: '6-8 / 10-12', note: 'Top Set + Back-off', rest: 150, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa', sets: 2, reps: '8-10', note: '0-1 RIR', rest: 120, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'db_bench_press', name: 'Dumbbell Flat Bench Press (Đẩy ngực ngang tạ đơn)', muscle: 'Ngực giữa', sets: 2, reps: '8-10', note: '0-1 RIR', rest: 150, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'reverse_pec_deck', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau', sets: 2, reps: '10-12', note: '0 RIR', rest: 90, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'preacher_curl', name: 'Incline Bench / EZ-Bar Preacher Curl (Cuốn tay trước tựa ghế dốc)', muscle: 'Tay trước', sets: 2, reps: '8-10', note: '0 RIR', rest: 90, tempo: '3-1-1-0', rir: '0 RIR' },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Tay sau', sets: 2, reps: '8-10', note: '0 RIR', rest: 90, tempo: '2-1-1-0', rir: '0 RIR' }
                    ]},
                    fri: { title: 'Lower B (HIT — Chân, Mông & Bụng)', items: [
                        { id: 'leg_press', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước, Mông', sets: 2, reps: '8-10 / 12-15', note: 'Top Set + Back-off', rest: 180, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'hip_thrust', name: 'Barbell / DB Hip Thrust (Đẩy hông kích hoạt mông)', muscle: 'Cơ mông lớn', sets: 2, reps: '8-10', note: 'Siết đỉnh 2s • 0 RIR', rest: 150, tempo: '2-0-1-2', rir: '0-1 RIR' },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 2, reps: '8-10/chân', note: '1 RIR', rest: 120, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'seated_calf_raise', name: 'Smith Machine Seated Calf Raise (Nhón bắp chân ngồi máy Smith)', muscle: 'Bắp chân sâu', sets: 2, reps: '12-15', note: '0 RIR', rest: 90, tempo: '2-2-1-1', rir: '0 RIR' },
                        { id: 'cable_crunch', name: 'Kneeling Cable Crunch (Quỳ gập bụng kéo cáp)', muscle: 'Cơ bụng', sets: 2, reps: '10-12', note: '0 RIR', rest: 90, tempo: '2-1-1-1', rir: '0 RIR' }
                    ]},
                    sat: { title: 'Nghỉ phục hồi hoàn toàn', items: [] },
                    sun: { title: 'Nghỉ phục hồi hoàn toàn', items: [] }
                }
            },

            // =====================================================================
            // P2 (v13.0.0) & Store-Ready (v13.4.1): 3 GIÁO ÁN CHUYÊN SÂU PRO / HIGH-VOLUME (VĐV CHUYÊN NGHIỆP)
            // =====================================================================
            enh_classic_bro_5d: {
                title: '🟣 [PRO / HIGH-VOLUME] Classic Pro Bro-Split (5 buổi)',
                desc: 'Dành cho VĐV Chuyên Nghiệp (Pro / High-Volume — khả năng phục hồi & chịu tải cao): Tấn công triệt để 1 nhóm cơ lớn/buổi (16–20 sets/buổi) ở đa góc độ + Drop-set hiệp cuối. ⚠️ Người tập phổ thông nếu muốn dùng: giảm 1 hiệp mỗi bài và không đẩy Drop-set liên tục.',
                warmup: '🔥 Khởi động khớp mục tiêu 6–8 phút + 2–3 hiệp bơm máu làm ấm nhóm cơ chính của ngày.',
                schedule: {
                    mon: { title: 'Thứ 2: CHEST DAY (Ngực toàn diện — 18 Sets)', items: [
                        { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên', sets: 4, reps: '8-10', note: '0-1 RIR • Hiệp cuối Drop-set', rest: 90, tempo: '3-1-1-0', rir: '0-1 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa', sets: 4, reps: '6-8', note: 'Sức mạnh & Độ dày', rest: 120, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'chest_dips', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới', sets: 4, reps: '10-12', note: 'Đổ người 30 độ', rest: 75, tempo: '2-1-1-0', rir: '0-1 RIR' },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Cô lập ngực', sets: 3, reps: '12-15', note: 'Siết đỉnh 1s + Partial reps', rest: 60, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'cable_fly', name: 'Cable Chest Fly (Ép ngực cáp)', muscle: 'Rãnh ngực', sets: 3, reps: '15', note: 'Bơm máu kết thúc', rest: 45, tempo: '2-0-1-1', rir: '0 RIR' }
                    ]},
                    tue: { title: 'Thứ 3: BACK DAY (Độ rộng Xô & Độ dày Lưng — 20 Sets)', items: [
                        { id: 'pull_up', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô (Lats)', sets: 4, reps: '8-12', note: 'Mở rộng xô tối đa', rest: 90, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'barbell_row', name: 'Bent-Over Barbell Row (Gập người kéo tạ đòn)', muscle: 'Lưng giữa, Xô', sets: 4, reps: '8-10', note: 'Xây độ dày lưng', rest: 120, tempo: '2-0-1-1', rir: '1 RIR' },
                        { id: 'chest_supported_row', name: 'Chest-Supported Row (Kéo tạ tựa ngực)', muscle: 'Lưng giữa, Traps', sets: 4, reps: '10-12', note: 'Hiệp cuối Drop-set', rest: 75, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa', sets: 4, reps: '10-12', note: 'Ép bả vai sâu', rest: 75, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'straight_arm_pulldown', name: 'Straight Arm Pulldown / DB Pullover', muscle: 'Cô lập xô', sets: 4, reps: '12-15', note: 'Bơm máu xô kết thúc', rest: 60, tempo: '3-1-1-1', rir: '0 RIR' }
                    ]},
                    wed: { title: 'Thứ 4: LEG DAY (Đùi trước – Đùi sau – Bắp chân — 22 Sets)', items: [
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 4, reps: '12-15', note: 'Làm nóng khớp gối + Bơm đùi sau', rest: 60, tempo: '3-0-1-1', rir: '0-1 RIR' },
                        { id: 'barbell_squat', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước, Mông', sets: 4, reps: '6-8', note: 'Compound chủ lực', rest: 150, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước', sets: 4, reps: '10-12', note: 'Hiệp cuối Drop-set', rest: 120, tempo: '3-1-1-0', rir: '0 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 4, reps: '8-10', note: 'Giãn sâu gân kheo', rest: 120, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước', sets: 3, reps: '15', note: 'Siết cháy Quads', rest: 60, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'calf_raise', name: 'Standing Calf Raise (Nhón bắp chân)', muscle: 'Bắp chân', sets: 3, reps: '15-20', note: 'Dừng đáy 2s', rest: 45, tempo: '2-2-1-1', rir: '0 RIR' }
                    ]},
                    thu: { title: 'Thứ 5: SHOULDER DAY (Vai 3D Toàn Diện — 18 Sets)', items: [
                        { id: 'db_shoulder_press', name: 'Seated Dumbbell Shoulder Press (Ngồi đẩy vai tạ đơn)', muscle: 'Vai trước, Vai giữa', sets: 4, reps: '8-10', note: 'Đẩy nặng kiểm soát', rest: 120, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'lateral_raise', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'Hiệp cuối Drop-set 2 nấc', rest: 60, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'cable_lateral_raise', name: 'Cable Lateral Raise (Bay vai ngang kéo cáp)', muscle: 'Vai giữa', sets: 4, reps: '12-15/bên', note: 'Căng liên tục', rest: 45, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'reverse_pec_deck', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau', sets: 3, reps: '15', note: 'Vai sau 3D', rest: 60, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Rotator Cuff', sets: 3, reps: '15-20', note: 'Ổn định khớp vai', rest: 45, tempo: '2-1-1-2', rir: '1 RIR' }
                    ]},
                    fri: { title: 'Thứ 6: ARM DAY & CORE (Tay trước + Tay sau — 20 Sets)', items: [
                        { id: 'barbell_curl', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước', sets: 4, reps: '8-10', note: 'Khóa khuỷu tay', rest: 75, tempo: '2-0-1-1', rir: '0-1 RIR' },
                        { id: 'skull_crusher', name: 'EZ-Bar Lying Skull Crusher (Hạ tạ đòn tay sau trán)', muscle: 'Tay sau', sets: 4, reps: '8-10', note: 'Độ dày tay sau', rest: 75, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'incline_db_curl', name: 'Incline Dumbbell Curl (Cuốn tạ đơn ghế dốc)', muscle: 'Đầu dài tay trước', sets: 3, reps: '10-12', note: 'Giãn tối đa', rest: 60, tempo: '3-1-1-0', rir: '0 RIR' },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', sets: 3, reps: '10-12', note: 'Giãn đầu dài', rest: 60, tempo: '2-1-1-0', rir: '0 RIR' },
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa)', muscle: 'Cánh tay quay', sets: 3, reps: '12', note: 'Dày bắp tay ngoài', rest: 60, tempo: '2-0-1-1', rir: '0 RIR' },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau', sets: 3, reps: '12-15', note: 'Drop-set hiệp cuối', rest: 45, tempo: '2-0-1-1', rir: '0 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'behind_back_cable_wrist_curl', name: 'Behind-the-Back Cable / Barbell Wrist Curl (Cuốn cổ tay sau lưng)', muscle: 'Cẳng tay & Lực nắm', sets: 3, reps: '15-20', note: 'Hoàn thiện cẳng tay', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' }
                    ]},
                    sat: { title: 'Cardio Nhẹ Zone 2 (30-40p) + Phục Hồi Chủ Động', items: [
                        { id: 'cardio_brisk_walk_zone2', name: 'Brisk Outdoor / Indoor Walk Zone 2 (Đi bộ nhanh nhịp tim Zone 2)', muscle: 'Tim mạch Zone 2, Đốt mỡ bền vững', sets: 1, reps: '30-40 phút', note: 'Nhịp tim 60-70% HRmax, êm khớp', rest: 0, tempo: 'N/A', rir: 'RPE 5' }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            enh_highvol_ppl_6d: {
                title: '🟣 [PRO / HIGH-VOLUME] High-Volume PPL Pro (6 buổi)',
                desc: 'Dành cho VĐV Chuyên Nghiệp (Pro / High-Volume — chịu tải 20–24 sets/nhóm cơ/tuần): Tách biệt Push A (Ngực) / Push B (Vai), Pull A (Độ dày) / Pull B (Độ rộng xô), Legs A (Quads) / Legs B (Hamstrings & Mông). ⚠️ Người tập phổ thông nên chuyển sang bản PPL × UL 5 buổi.',
                warmup: '🔥 Khởi động 5–8p + uống đủ nước/điện giải trong buổi (Intra-workout Carbs + Electrolytes).',
                schedule: {
                    mon: { title: 'Push A (Ưu tiên Ngực — 19 Sets)', items: [
                        { id: 'incline_db_press', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên', sets: 4, reps: '8-10', note: '0-1 RIR', rest: 90, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa', sets: 4, reps: '6-8', note: 'Nặng kiểm soát', rest: 120, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Cô lập ngực', sets: 4, reps: '12-15', note: 'Siết đỉnh 1s', rest: 60, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'cable_lateral_raise', name: 'Behind-the-Back Cable Lateral Raise (Bay vai ngang cáp)', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'Vai rộng 3D', rest: 45, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', sets: 3, reps: '10-12', note: '0 RIR', rest: 60, tempo: '2-1-1-0', rir: '0 RIR' }
                    ]},
                    tue: { title: 'Pull A (Ưu tiên Độ dày Lưng — 20 Sets)', items: [
                        { id: 'barbell_row', name: 'Bent-Over Barbell Row (Gập người kéo tạ đòn)', muscle: 'Lưng giữa, Xô', sets: 4, reps: '8-10', note: '1 RIR', rest: 120, tempo: '2-0-1-1', rir: '1 RIR' },
                        { id: 'chest_supported_row', name: 'Incline Bench DB Chest-Supported Row (Nằm sấp ghế dốc kéo tạ đơn)', muscle: 'Lưng giữa, Traps', sets: 4, reps: '10-12', note: 'Ép bả vai', rest: 90, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'lat_pulldown_wide', name: 'Wide-Grip Lat Pulldown (Kéo cáp xô tay rộng)', muscle: 'Cơ xô', sets: 3, reps: '10-12', note: '0-1 RIR', rest: 90, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'reverse_pec_deck', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau', sets: 3, reps: '15', note: '0 RIR', rest: 60, tempo: '2-1-1-1', rir: '0 RIR' },
                        { id: 'barbell_curl', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước', sets: 3, reps: '8-10', note: '0-1 RIR', rest: 60, tempo: '2-0-1-1', rir: '0-1 RIR' },
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa)', muscle: 'Cánh tay quay', sets: 3, reps: '10-12', note: '0 RIR', rest: 60, tempo: '2-0-1-1', rir: '0 RIR' }
                    ]},
                    wed: { title: 'Legs A (Ưu tiên Đùi trước Quads — 21 Sets)', items: [
                        { id: 'barbell_squat', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước, Mông', sets: 4, reps: '6-8', note: '1 RIR', rest: 150, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước', sets: 4, reps: '10-12', note: '0-1 RIR', rest: 120, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'leg_press', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước', sets: 3, reps: '12-15', note: 'Đặt chân thấp cô lập Quads', rest: 90, tempo: '3-0-1-0', rir: '0 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước', sets: 3, reps: '15', note: 'Drop-set hiệp cuối', rest: 60, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 3, reps: '12-15', note: 'Cân bằng khớp gối', rest: 60, tempo: '3-0-1-1', rir: '0-1 RIR' },
                        { id: 'calf_raise', name: 'Standing Smith / DB Calf Raise (Nhón bắp chân đứng)', muscle: 'Bắp chân', sets: 4, reps: '15', note: 'Dừng đáy 2s', rest: 45, tempo: '2-2-1-1', rir: '0 RIR' }
                    ]},
                    thu: { title: 'Push B (Ưu tiên Vai 3D & Ngực trên — 19 Sets)', items: [
                        { id: 'smith_shoulder_press', name: 'Smith Machine Seated Overhead Press (Ngồi đẩy vai máy Smith)', muscle: 'Vai trước, Vai giữa', sets: 4, reps: '8-10', note: '0-1 RIR', rest: 120, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'smith_incline_press', name: 'Smith Machine Incline Bench Press (Đẩy ngực trên máy Smith)', muscle: 'Ngực trên', sets: 4, reps: '8-10', note: '0-1 RIR', rest: 90, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'chest_dips', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới, Tay sau', sets: 3, reps: '10-12', note: '0-1 RIR', rest: 75, tempo: '2-1-1-0', rir: '0-1 RIR' },
                        { id: 'lateral_raise', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'Drop-set hiệp cuối', rest: 45, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'skull_crusher', name: 'EZ-Bar Lying Skull Crusher (Hạ tạ đòn tay sau trán)', muscle: 'Tay sau', sets: 4, reps: '10-12', note: '0 RIR', rest: 60, tempo: '3-1-1-0', rir: '0 RIR' }
                    ]},
                    fri: { title: 'Pull B (Ưu tiên Độ rộng Xô — 20 Sets)', items: [
                        { id: 'lat_pulldown_close', name: 'Close / Neutral-Grip Lat Pulldown (Kéo cáp xô tay hẹp V-Bar)', muscle: 'Cơ xô (Lats)', sets: 4, reps: '8-10', note: 'Mở rộng xô dưới', rest: 90, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'single_arm_db_row', name: 'Single-Arm DB Row / Batwing Row (Chèo tạ đơn)', muscle: 'Xô dưới, Lưng giữa', sets: 4, reps: '10-12/bên', note: 'Kéo về hông', rest: 75, tempo: '2-1-1-1', rir: '0-1 RIR' },
                        { id: 'straight_arm_pulldown', name: 'Straight Arm Cable Pulldown / DB Pullover', muscle: 'Cô lập xô', sets: 4, reps: '12-15', note: '0 RIR', rest: 60, tempo: '3-1-1-1', rir: '0 RIR' },
                        { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Rotator Cuff', sets: 3, reps: '15', note: '1 RIR', rest: 60, tempo: '2-1-1-2', rir: '1 RIR' },
                        { id: 'cable_bayesian_curl', name: 'Bayesian Single-Arm Cable Curl (Cuốn cáp sau thân đầu dài)', muscle: 'Tay trước', sets: 3, reps: '10-12/tay', note: 'Giãn sâu đầu dài', rest: 60, tempo: '3-1-1-1', rir: '0 RIR' },
                        { id: 'reverse_ez_curl', name: 'Reverse EZ-Bar / Barbell Curl (Cuốn đòn úp tay cẳng tay trên)', muscle: 'Cẳng tay & Cánh tay quay', sets: 2, reps: '12-15', note: 'Dày cẳng tay', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' }
                    ]},
                    sat: { title: 'Legs B (Ưu tiên Đùi sau & Mông — 20 Sets)', items: [
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 4, reps: '8-10', note: '1 RIR', rest: 120, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'smith_hip_thrust', name: 'Smith Machine Hip Thrust (Đẩy hông máy Smith)', muscle: 'Cơ mông lớn', sets: 4, reps: '8-12', note: 'Siết đỉnh 2s', rest: 90, tempo: '2-0-1-2', rir: '0-1 RIR' },
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 4, reps: '12-15', note: 'Drop-set hiệp cuối', rest: 60, tempo: '3-0-1-1', rir: '0 RIR', techniqueTag: '🔥 Drop Set hiệp cuối' },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: '0-1 RIR', rest: 90, tempo: '2-1-1-0', rir: '0-1 RIR' },
                        { id: 'seated_calf_raise', name: 'Smith Machine Seated Calf Raise (Nhón bắp chân ngồi máy Smith)', muscle: 'Bắp chân sâu', sets: 3, reps: '15-20', note: 'Dừng đáy 2s', rest: 45, tempo: '2-2-1-1', rir: '0 RIR' },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng', sets: 2, reps: '15', note: 'Core', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            },

            enh_arnold_split_6d: {
                title: '🟣 [PRO / HIGH-VOLUME] Arnold Split Superset (6 buổi — Ngực+Lưng / Vai+Tay / Chân)',
                desc: 'Giáo án huyền thoại Arnold Schwarzenegger cho VĐV Chuyên Nghiệp (Pro / High-Volume): Ghép sẵn các cặp Superset đối kháng (Ngực–Lưng, Tay trước–Tay sau) tích hợp thẳng vào Focus Mode (xong A1 tự nhảy A2 0s nghỉ!). Tối đa độ bơm máu & độ dày toàn thân.',
                warmup: '🔥 Khởi động kỹ khớp vai/cùi chỏ/gối 6–8 phút. Trong Focus Mode: bấm Xong hiệp A1 sẽ tự nhảy sang A2 (0s nghỉ), xong A2 mới đếm ngược nghỉ!',
                schedule: {
                    mon: { title: 'Ngực + Lưng A (Superset Đối Kháng)', items: [
                        { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa', sets: 4, reps: '8-10', note: 'Superset A1 ➔ Nhảy thẳng A2', rest: 0, tempo: '3-1-1-0', rir: '1 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'lat_pulldown_wide', name: 'Wide-Grip Lat Pulldown (Kéo cáp xô tay rộng)', muscle: 'Cơ xô (Lats)', sets: 4, reps: '8-12', note: 'Superset A2 ➔ Nghỉ 90s sau cặp', rest: 90, tempo: '2-1-1-1', rir: '1 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'smith_incline_press', name: 'Smith Machine Incline Bench Press (Đẩy ngực trên máy Smith)', muscle: 'Ngực trên', sets: 4, reps: '10-12', note: 'Superset B1 ➔ 0s nghỉ', rest: 0, tempo: '3-1-1-0', rir: '0-1 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'chest_supported_row', name: 'Incline Bench DB Chest-Supported Row (Nằm sấp ghế dốc kéo tạ đơn)', muscle: 'Lưng giữa', sets: 4, reps: '10-12', note: 'Superset B2 ➔ Nghỉ 90s', rest: 90, tempo: '2-1-1-1', rir: '0-1 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'pec_deck_fly', name: 'Seated / Standing Cable Crossover Fly (Ép ngực cáp chữ thập)', muscle: 'Ngực giữa', sets: 3, reps: '12-15', note: 'Superset C1 ➔ 0s nghỉ', rest: 0, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'straight_arm_pulldown', name: 'Straight Arm Cable Pulldown / DB Pullover', muscle: 'Cô lập xô', sets: 3, reps: '12-15', note: 'Superset C2 ➔ Nghỉ 60s', rest: 60, tempo: '3-1-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2' }
                    ]},
                    tue: { title: 'Vai + Tay A (Superset Bơm Máu Cực Đại)', items: [
                        { id: 'db_shoulder_press', name: 'Seated Dumbbell Shoulder Press (Ngồi đẩy vai tạ đơn)', muscle: 'Vai', sets: 4, reps: '8-10', note: '0-1 RIR', rest: 90, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'cable_lateral_raise', name: 'Behind-the-Back Cable Lateral Raise (Bay vai ngang cáp)', muscle: 'Vai giữa', sets: 4, reps: '12-15', note: 'Superset A1 ➔ 0s nghỉ', rest: 0, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'reverse_pec_deck', name: 'Cross-Body Cable Rear Delt Fly (Kéo cáp chéo vai sau)', muscle: 'Vai sau', sets: 4, reps: '15', note: 'Superset A2 ➔ Nghỉ 60s', rest: 60, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'barbell_curl', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước', sets: 4, reps: '8-10', note: 'Superset B1 ➔ 0s nghỉ', rest: 0, tempo: '2-0-1-1', rir: '0-1 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'skull_crusher', name: 'EZ-Bar Lying Skull Crusher (Hạ tạ đòn tay sau trán)', muscle: 'Tay sau', sets: 4, reps: '8-10', note: 'Superset B2 ➔ Nghỉ 75s', rest: 75, tempo: '3-1-1-0', rir: '0-1 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'incline_db_curl', name: 'Incline Dumbbell Curl (Cuốn tạ đơn ghế dốc)', muscle: 'Tay trước', sets: 3, reps: '12', note: 'Superset C1 ➔ 0s nghỉ', rest: 0, tempo: '3-1-1-0', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'tricep_pushdown', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau', sets: 3, reps: '12-15', note: 'Superset C2 ➔ Nghỉ 60s', rest: 60, tempo: '2-0-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2' }
                    ]},
                    wed: { title: 'Chân & Bụng A (Quads & Hamstrings)', items: [
                        { id: 'barbell_squat', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước, Mông', sets: 4, reps: '8-10', note: '1 RIR', rest: 150, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'romanian_deadlift', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau, Mông', sets: 4, reps: '8-10', note: '1 RIR', rest: 120, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước', sets: 4, reps: '12-15', note: 'Superset A1 ➔ 0s nghỉ', rest: 0, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'seated_leg_curl', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau', sets: 4, reps: '12-15', note: 'Superset A2 ➔ Nghỉ 75s', rest: 75, tempo: '3-0-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'leg_press_calf_raise', name: 'Leg Press Calf Press (Đẩy mũi chân bắp chân máy Leg Press)', muscle: 'Bắp chân', sets: 4, reps: '15-20', note: 'Dừng đáy 2s', rest: 45, tempo: '2-2-1-1', rir: '0 RIR' },
                        { id: 'cable_crunch', name: 'Kneeling Cable Crunch (Quỳ gập bụng kéo cáp)', muscle: 'Cơ bụng', sets: 3, reps: '15', note: 'Core', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' }
                    ]},
                    thu: { title: 'Ngực + Lưng B (Superset Đa Góc Độ)', items: [
                        { id: 'db_bench_press', name: 'Dumbbell Flat Bench Press (Đẩy ngực ngang tạ đơn)', muscle: 'Ngực giữa', sets: 4, reps: '8-10', note: 'Superset A1 ➔ 0s nghỉ', rest: 0, tempo: '3-1-1-0', rir: '0-1 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'barbell_row', name: 'Bent-Over Barbell Row (Gập người kéo tạ đòn)', muscle: 'Lưng giữa', sets: 4, reps: '8-10', note: 'Superset A2 ➔ Nghỉ 90s', rest: 90, tempo: '2-0-1-1', rir: '1 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'chest_dips', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới', sets: 4, reps: '10-12', note: 'Superset B1 ➔ 0s nghỉ', rest: 0, tempo: '2-1-1-0', rir: '0-1 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'seated_cable_row', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa', sets: 4, reps: '10-12', note: 'Superset B2 ➔ Nghỉ 75s', rest: 75, tempo: '2-1-1-1', rir: '0-1 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'cable_fly_low_high', name: 'Low-to-High Cable Crossover Fly (Ép cáp dưới lên ngực trên)', muscle: 'Ngực trên', sets: 3, reps: '15', note: '0 RIR', rest: 60, tempo: '2-1-1-1', rir: '0 RIR' }
                    ]},
                    fri: { title: 'Vai + Tay & Cẳng Tay B (Superset Chi Tiết)', items: [
                        { id: 'arnold_press', name: 'Seated DB Shoulder Press / Arnold Press / Z-Press', muscle: 'Vai 3D', sets: 4, reps: '10-12', note: 'Xoay cổ tay chuẩn Arnold', rest: 90, tempo: '2-1-1-0', rir: '0-1 RIR' },
                        { id: 'lateral_raise', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Vai giữa', sets: 4, reps: '15', note: 'Superset A1 ➔ 0s nghỉ', rest: 0, tempo: '2-1-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'face_pull', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau', sets: 4, reps: '15', note: 'Superset A2 ➔ Nghỉ 60s', rest: 60, tempo: '2-1-1-2', rir: '1 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'preacher_curl', name: 'Incline Bench / EZ-Bar Preacher Curl (Cuốn tay trước tựa ghế dốc)', muscle: 'Tay trước', sets: 4, reps: '10-12', note: 'Superset B1 ➔ 0s nghỉ', rest: 0, tempo: '3-1-1-0', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'overhead_tricep_ext', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Tay sau', sets: 4, reps: '10-12', note: 'Superset B2 ➔ Nghỉ 75s', rest: 75, tempo: '2-1-1-0', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2' },
                        { id: 'hammer_curl', name: 'Dumbbell Hammer Curl (Cuốn tạ búa)', muscle: 'Cánh tay quay', sets: 3, reps: '12', note: 'Superset C1 ➔ 0s nghỉ', rest: 0, tempo: '2-0-1-1', rir: '0 RIR', techniqueTag: '🔗 Superset A1-A2', linkedWithNext: true },
                        { id: 'seated_wrist_curl', name: 'Seated Dumbbell / Barbell Wrist Curl (Ngồi gập cổ tay cẳng tay trong)', muscle: 'Cẳng tay & Lực nắm', sets: 3, reps: '15-20', note: 'Superset C2 ➔ Nghỉ 45s', rest: 45, tempo: '2-1-1-1', rir: '1 RIR', techniqueTag: '🔗 Superset A1-A2' }
                    ]},
                    sat: { title: 'Chân & Mông B (Smith Squat & Mông)', items: [
                        { id: 'hack_squat', name: 'Smith Machine Heel-Elevated Squat (Squat máy Smith kê gót)', muscle: 'Đùi trước', sets: 4, reps: '10-12', note: '0-1 RIR', rest: 120, tempo: '3-1-1-0', rir: '0-1 RIR' },
                        { id: 'smith_hip_thrust', name: 'Smith Machine Hip Thrust (Đẩy hông máy Smith)', muscle: 'Cơ mông lớn', sets: 4, reps: '10-12', note: 'Siết đỉnh 2s', rest: 90, tempo: '2-0-1-2', rir: '0-1 RIR' },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: '0-1 RIR', rest: 90, tempo: '2-1-1-0', rir: '0-1 RIR' },
                        { id: 'seated_calf_raise', name: 'Smith Machine Seated Calf Raise (Nhón bắp chân ngồi máy Smith)', muscle: 'Bắp chân sâu', sets: 4, reps: '15-20', note: 'Dừng đáy 2s', rest: 45, tempo: '2-2-1-1', rir: '0 RIR' },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng', sets: 3, reps: '15', note: 'Core', rest: 45, tempo: '2-1-1-1', rir: '1 RIR' }
                    ]},
                    sun: { title: 'Nghỉ ngơi hoàn toàn (Rest Day)', items: [] }
                }
            }
        };

        // =========================================================================
        // P1 (v13.0.0) + M1-M4 (v13.1.0) + Store-Ready (v13.4.1): CẤU HÌNH HỆ TẬP LUYỆN NATURAL ⇄ PRO / HIGH-VOLUME & PHÂN LOẠI 23 GIÁO ÁN
        // =========================================================================
        const ATHLETE_TIER_CONFIG = {
            natural: {
                key: 'natural',
                badge: '🟢 NATURAL',
                label: 'Natural (Phổ thông / Tiêu chuẩn)',
                optimalMin: 10,
                optimalMax: 18,
                nearMrvMax: 20,
                overloadAbove: 20,
                barScaleMax: 24,
                deloadCycleWeeks: 6,
                proteinHint: '1.8 – 2.2 g/kg',
                rirHint: '1 – 2 RIR (Tránh cháy CNS)',
                summary: 'Tối ưu tần suất 2x/nhóm cơ/tuần (tổng hợp đạm 48h), Volume tối ưu 10–18 hiệp chính/tuần, nhắc Deload mỗi 5–6 tuần. Gợi ý: 2–3 buổi Cardio nhẹ Zone 2 (20–30p) + 1–2 bài Cẳng tay cuối buổi kéo.'
            },
            enhanced: {
                key: 'enhanced',
                badge: '🟣 PRO / HIGH-VOLUME',
                label: 'Pro / High-Volume (VĐV Chuyên Nghiệp)',
                optimalMin: 16,
                optimalMax: 24,
                nearMrvMax: 28,
                overloadAbove: 28,
                barScaleMax: 32,
                deloadCycleWeeks: 8,
                proteinHint: '2.2 – 2.8 g/kg',
                rirHint: '0 – 1 RIR + Drop-set / Superset',
                summary: 'Dành cho VĐV Chuyên Nghiệp chịu tải lớn 16–24+ hiệp chính/nhóm cơ/tuần, tối ưu FST-7 / Bro-Split / Arnold Split, nhắc Deload mỗi 7–8 tuần. Bắt buộc duy trì Cardio nhẹ Zone 2 (30p × 3–5 buổi) bảo vệ tim mạch.'
            }
        };

        const WORKOUT_PROGRAM_TIERS = {
            // 4 giáo án Natural mới (100% tương thích 7 thiết bị phòng tập)
            nat_upper_lower_4d: { tier: 'natural', freq: '4 buổi/tuần (2x/nhóm cơ)', vol: '12–16 sets/tuần', rir: '1–2 RIR', note: '🟢 Chuẩn Natural khoa học (100% 7 thiết bị phòng tập): Bảo toàn CNS, dễ tăng tạ đều. Có thể thêm 25p Đi bộ Zone 2 ngày nghỉ & 2 hiệp Cẳng tay cuối buổi Upper.' },
            nat_ppl_ul_5d:      { tier: 'natural', freq: '5 buổi/tuần (2x/nhóm cơ)', vol: '12–16 sets/tuần', rir: '1–2 RIR', note: '🟢 Chuẩn Natural 5 buổi: Đủ tần suất 2x/tuần với 2 ngày nghỉ trọn vẹn (có thể chèn Cardio nhẹ Zone 2 25p ngày nghỉ).' },
            nat_torso_limbs_4d: { tier: 'natural', freq: '4 buổi/tuần (2x/nhóm cơ)', vol: '12–16 sets/tuần', rir: '1 RIR', note: '🟢 Chuẩn Natural cải thiện Tay/Vai/Cẳng tay: Đẩy nhóm cơ tay lên đầu buổi Limbs khi còn 100% năng lượng.' },
            nat_hit_lowvol_4d:  { tier: 'natural', freq: '4 buổi/tuần (~45p/buổi)', vol: '8–12 sets/tuần', rir: '0–1 RIR', note: '🟢 Chuẩn Natural HIT: Chỉ 2 hiệp chất lượng tối đa/bài (Top Set + Back-off), cực hợp đi kèm 20–30p Đi bộ nhanh Zone 2.' },
            // 5 giáo án Pro / High-Volume + Powerbuilding FST-7
            cbum_pb_fst7_4d:    { tier: 'hybrid', freq: '4 buổi/tuần (Upper/Lower · 50–55p)', vol: '14–18 sets/tuần', rir: '0–2 RIR + FST-7 & Superset', note: '🔵 Powerbuilding × FST-7 (4 buổi Upper/Lower): Giữ sức mạnh tạ nặng (Bench/Squat/Deadlift), bảo vệ lưng dưới bằng ghế tựa & máy, kết hợp chuỗi 7 hiệp FST-7 (nghỉ 35s) và Superset tay tối ưu đốt mỡ tạo nét.' },
            cbum_8day:          { tier: 'enhanced', freq: 'Rolling 8 buổi (FST-7)', vol: '18–24 sets/chu kỳ', rir: '0–1 RIR', note: '🟣 Thiết kế cho Pro / High-Volume (VĐV Chuyên Nghiệp — vòng 7 hiệp FST-7 chuẩn Smith/Cable/Leg Press). ⚠️ Người tập phổ thông hãy rút xuống 3–4 hiệp & giữ 1–2 RIR.' },
            enh_classic_bro_5d: { tier: 'enhanced', freq: '5 buổi/tuần + Cardio Zone 2', vol: '18–22 sets/buổi', rir: '0–1 RIR', note: '🟣 Thiết kế cho Pro / High-Volume (VĐV Chuyên Nghiệp — tích hợp sẵn bài Cẳng tay ngày Arm Day & Đi bộ Zone 2 Thứ 7). ⚠️ Người tập phổ thông hãy bớt 1 hiệp mỗi bài.' },
            enh_highvol_ppl_6d: { tier: 'enhanced', freq: '6 buổi/tuần (2x Volume cao)', vol: '20–24 sets/tuần', rir: '0–1 RIR', note: '🟣 Thiết kế cho Pro / High-Volume (VĐV Chuyên Nghiệp) khai thác tối đa Smith Machine, Cable Crossover, Lat Pulldown & Cẳng tay. ⚠️ Người tập phổ thông ưu tiên chuyển bản 5 buổi.' },
            enh_arnold_split_6d:{ tier: 'enhanced', freq: '6 buổi/tuần (Superset)', vol: '20–24 sets/tuần', rir: '0–1 RIR', note: '🟣 Thiết kế cho Pro / High-Volume (VĐV Chuyên Nghiệp): Tích hợp sẵn Superset đối kháng A1–A2 + Cẳng tay trong Focus Mode. ⚠️ Người tập phổ thông giảm từ 4 xuống 3 hiệp mỗi bài.' },
            // Các giáo án Hybrid (cả 2 nhóm có ghi chú điều chỉnh)
            ppl:                { tier: 'hybrid', freq: '6 buổi/tuần (2x/nhóm cơ)', vol: '14–20 sets/tuần', rir: '1–2 RIR', note: '🔵 Hybrid chuẩn 7 thiết bị: Phổ thông giữ 3 hiệp/bài (1–2 RIR) & nghỉ đủ 7–8h • VĐV Pro / High-Volume nâng 4 hiệp + Drop-set hiệp cuối.' },
            ul:                 { tier: 'natural', freq: '4 buổi/tuần (2x/nhóm cơ)', vol: '12–16 sets/tuần', rir: '1–2 RIR', note: '🟢 Rất phù hợp cho Natural: Cân bằng Sức mạnh (A) & Phì đại (B), 3 ngày nghỉ/tuần lý tưởng cho Cardio nhẹ LISS.' },
            fullbody:           { tier: 'natural', freq: '3 buổi/tuần (3x/nhóm cơ)', vol: '10–14 sets/tuần', rir: '1–2 RIR', note: '🟢 Tối ưu cho Natural mới hoặc bận rộn: Kích thích tổng hợp đạm 3 lần/tuần.' },
            powerbuilding_531:  { tier: 'hybrid', freq: '4 buổi/tuần (Wave 5/3/1)', vol: '14–18 sets/tuần', rir: '1–2 RIR', note: '🔵 Hybrid: Phổ thông giữ nguyên số hiệp phụ trợ & Deload đúng tuần 4 • VĐV Pro / High-Volume có thể tăng thêm 1–2 hiệp phụ trợ cô lập & Cẳng tay (Grip).' },
            hypertrophy_men_lv2:{ tier: 'hybrid', freq: '5 buổi/tuần (Phì đại)', vol: '16–20 sets/tuần', rir: '1–2 RIR', note: '🔵 Hybrid: Phổ thông theo dõi sát điểm Readiness & Deload tuần 6 • VĐV Pro / High-Volume có thể thêm Drop-set trên Smith/Cable/Leg Ext.' },
            fullbody_lv3:       { tier: 'hybrid', freq: '5 buổi/tuần (Nâng cao)', vol: '16–20 sets/tuần', rir: '1–2 RIR', note: '🔵 Hybrid: Phù hợp cả người tập kinh nghiệm (>1 năm) lẫn VĐV Pro / High-Volume giai đoạn giữ nền sức mạnh.' },
            fullbody_lower:     { tier: 'natural', freq: '4–5 buổi + Cardio LISS', vol: '12–16 sets/tuần', rir: '1–2 RIR', note: '🟢 Natural cắt mỡ: Kết hợp Superset & Cardio nhẹ Zone 2 (Đi bộ nhanh / Bước bục thấp) giữ cơ tối ưu khi thâm hụt Calo.' },
            home_dumbbell_bw:   { tier: 'natural', freq: '4 buổi tại nhà', vol: '12–15 sets/tuần', rir: '1–2 RIR', note: '🟢 Natural Home Gym: Tập trung Tempo chậm 3-1-1-0 với tạ đơn & bodyweight.' },
            rehab_posture:      { tier: 'natural', freq: '3 buổi phục hồi', vol: '10–12 sets/tuần', rir: '2–3 RIR', note: '🟢 Phục hồi & Sửa dáng: Cường độ êm ái, phù hợp đi kèm Cardio nhẹ Zone 2 & Dead Hang giải nén cột sống.' },
            fatloss_circuit:    { tier: 'natural', freq: '3 buổi MetCon + LISS', vol: '12–14 sets/tuần', rir: '2 RIR', note: '🟢 Natural đốt mỡ nhanh: Mạch liên hoàn tăng nhịp tim + Đi bộ nhanh/Bước bục Zone 2 không cần máy chạy.' },
            women_lv1_2026:     { tier: 'natural', freq: '5 buổi cơ bản', vol: '12–15 sets/tuần', rir: '2 RIR', note: '🟢 Natural Nữ mới bắt đầu: Làm quen form chuẩn & nền tảng cơ mông–đùi bằng Free Weights, Smith & Cable.' },
            fullbody_women:     { tier: 'natural', freq: '4 buổi săn chắc', vol: '12–16 sets/tuần', rir: '1–2 RIR', note: '🟢 Natural Nữ săn chắc toàn thân: Cân đối thân trên thon gọn & thân dưới săn chắc.' },
            max_glutes:         { tier: 'natural', freq: '4–5 buổi chuyên Mông', vol: '16–18 sets Mông', rir: '1–2 RIR', note: '🟢 Natural Nữ chuyên sâu Mông: Tối ưu Smith/BB Hip Thrust, RDL & Cable Hip Abduction (không cần máy chuyên dụng hiếm).' },
            hypertrophy_hip_lv2:{ tier: 'hybrid', freq: '5 buổi Mông–Đùi cao', vol: '18–20 sets Mông', rir: '1 RIR', note: '🔵 Hybrid Nữ chuyên sâu: Người tập phổ thông ưu tiên ăn đủ Đạm 2g/kg & ngủ ≥7.5h; VĐV Wellness Pro / High-Volume có thể tăng thêm 1 hiệp cô lập Cable.' },
            gluteus_core_lv7:   { tier: 'natural', freq: '5 buổi Mông & Core', vol: '16–18 sets Mông', rir: '1–2 RIR', note: '🟢 Natural Nữ nâng cao: Mông tròn kết hợp Core sâu không làm dày eo.' }
        };

        const TECHNIQUE_TAGS = [
            '',
            '🔗 Superset A1-A2',
            '🔥 Drop Set hiệp cuối',
            '⚡ Rest-Pause (Nghỉ 15s)',
            '⏱️ Tempo chậm 3-1-1'
        ];

        const MUSCLE_VOLUME_GROUPS = [
            { key: 'chest', label: 'Ngực', icon: '🦍' },
            { key: 'back', label: 'Lưng - Xô', icon: '🦅' },
            { key: 'quads', label: 'Đùi trước', icon: '🦵' },
            { key: 'hams_glutes', label: 'Mông & Đùi sau', icon: '🍑' },
            { key: 'shoulders', label: 'Vai', icon: '🥥' },
            { key: 'biceps', label: 'Tay trước', icon: '💪' },
            { key: 'triceps', label: 'Tay sau', icon: '⚡' },
            { key: 'core_calves', label: 'Bụng & Bắp chân', icon: '🔥' }
        ];

        // v12.7.0: Đã loại bỏ từ điển dịch DOM thủ công (~110KB), chuyển sang Google Translate Online + notranslate
        const FULL_APP_TRANSLATIONS = {};
        const I18N_DICT = { vi: {}, en: {} };

        EXCEL_ADDITIONAL_EXERCISES.forEach(newEx => {
            if (!EXERCISE_LIBRARY.some(ex => ex.id === newEx.id)) {
                EXERCISE_LIBRARY.push(newEx);
            }
        });

        // M4 (v13.1.0): Đảm bảo mọi bài tập đều có thẻ thiết bị hợp lệ + Helper tra cứu thiết bị
        EXERCISE_LIBRARY.forEach(ex => {
            if (!ex.equipment || !EQUIPMENT_META[ex.equipment]) {
                ex.equipment = 'free_weights';
            }
        });

        function getExerciseEquipmentKey(exOrId) {
            if (!exOrId) return 'free_weights';
            if (typeof exOrId === 'object' && exOrId.equipment && EQUIPMENT_META[exOrId.equipment]) {
                return exOrId.equipment;
            }
            const id = typeof exOrId === 'string' ? exOrId : (exOrId.id || '');
            const name = typeof exOrId === 'object' ? (exOrId.name || '') : exOrId;
            const libMatch = EXERCISE_LIBRARY.find(e => (id && e.id === id) || (name && e.name === name));
            if (libMatch && libMatch.equipment && EQUIPMENT_META[libMatch.equipment]) {
                return libMatch.equipment;
            }
            const low = String(name || id).toLowerCase();
            if (low.includes('smith')) return 'smith';
            if (low.includes('leg press')) return 'leg_press';
            if (low.includes('lat pull')) return 'lat_pulldown';
            if (low.includes('leg ext') || low.includes('leg curl')) return 'leg_ext_curl';
            if (low.includes('cable') || low.includes('cáp') || low.includes('face pull') || low.includes('pallof') || low.includes('pushdown')) return 'cable';
            if (low.includes('walk') || low.includes('cardio') || low.includes('liss') || low.includes('push-up') || low.includes('plank') || low.includes('deadbug') || low.includes('band') || low.includes('wall slide') || low.includes('cat-cow')) return 'bodyweight';
            return 'free_weights';
        }

        function getExerciseEquipmentMeta(exOrId) {
            const key = getExerciseEquipmentKey(exOrId);
            return EQUIPMENT_META[key] || EQUIPMENT_META.free_weights;
        }

        function buildEquipmentBadgeHtml(exOrId, compact = true) {
            const meta = getExerciseEquipmentMeta(exOrId);
            if (!meta) return '';
            const text = compact ? meta.short : meta.label;
            return `<span class="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded border ${meta.badgeClass}" title="Thiết bị: ${meta.label}">${meta.icon} ${text}</span>`;
        }

        INJURY_CONDITIONS.forEach(cond => {
            const extra = EXCEL_INJURY_RULES[cond.id];
            if (extra) {
                Object.assign(cond.specificWarnings, extra.warnings);
                if (!cond.safeSwaps) cond.safeSwaps = {};
                Object.assign(cond.safeSwaps, extra.swaps);
            }
        });

    const TRAVEL_EXERCISE_MAPPINGS = {
        barbell_bench: { name: 'Dumbbell Floor Press / Push-Ups (Hít đất sàn)', cue: 'Nằm trên sàn/thảm đẩy tạ đơn hoặc hít đất mở rộng tay ngang vai.' },
        incline_barbell_bench: { name: 'Feet-Elevated Push-Ups / Incline DB Press', cue: 'Kê 2 chân lên mép giường/ghế khách sạn hít đất dốc xuống kích hoạt ngực trên.' },
        cable_fly: { name: 'Dumbbell Floor Fly / Resistance Band Chest Fly', cue: 'Nằm sàn dang tạ đơn 2 bên hoặc móc dây kháng lực vào tay nắm cửa phòng.' },
        deadlift: { name: 'Dumbbell Romanian Deadlift & Single-Arm Row', cue: 'Cúi hông đẩy đùi sau với 2 tạ đơn, giữ lưng thẳng tự nhiên.' },
        pull_up: { name: 'Doorframe Towel Row / Dumbbell Pullover', cue: 'Kẹp khăn tắm vào khe cửa phòng khách sạn để kéo xô hoặc nằm pullover 1 tạ đơn.' },
        barbell_row: { name: 'Bent-Over Dumbbell Row (Kéo tạ đơn 2 bên)', cue: 'Cúi người 45 độ, kéo 2 tạ đơn về hông, ép chặt bả vai.' },
        seated_cable_row: { name: 'Single-Arm Dumbbell Row (Kéo tạ đơn tựa gối)', cue: 'Chống 1 tay lên ghế hoặc mép giường kéo tạ đơn từng bên.' },
        face_pull: { name: 'Bent-Over Dumbbell Rear Delt Raise (Bay vai sau)', cue: 'Cúi gập người bay tạ đơn 2 bên kích hoạt vai sau.' },
        barbell_squat: { name: 'Dumbbell Goblet Squat / 1.5 Tempo Squats', cue: 'Ôm 1 quả tạ đơn trước ngực, xuống sâu kiểm soát 3 giây rồi nhấp 1 nhịp.' },
        romanian_deadlift: { name: 'Dumbbell Romanian Deadlift (RDL 2 tạ đơn)', cue: 'Đẩy hông ra sau tối đa, trượt tạ đơn sát ống quyển.' },
        leg_press: { name: 'Bulgarian Split Squat Mép Giường Khách Sạn', cue: 'Kê chân sau lên mép giường/ghế, hạ sâu đùi trước góc 90 độ.' },
        bulgarian_split_squat: { name: 'Bulgarian Split Squat với Tạ Đơn / Bodyweight', cue: 'Kê chân sau lên giường khách sạn, giữ thân thẳng.' },
        leg_curl_ext: { name: 'Bodyweight Sissy Squat & Lying DB Hamstring Curl', cue: 'Kẹp quả tạ đơn giữa 2 bàn chân nằm gập đùi sau trên thảm.' },
        calf_raise: { name: 'Single-Leg Stair Calf Raise (Nhón bắp chân 1 chân)', cue: 'Đứng 1 chân trên bậc thềm hoặc ngưỡng cửa nhón cao tối đa.' },
        overhead_press: { name: 'Seated Dumbbell Shoulder Press (Đẩy vai ngồi)', cue: 'Ngồi thẳng lưng trên ghế khách sạn đẩy 2 tạ đơn qua đầu.' },
        lateral_raise: { name: 'Dumbbell Lateral Raise (Bay vai ngang)', cue: 'Bay vai ngang với tạ đơn hoặc 2 chai nước 1.5L.' },
        reverse_pec_deck: { name: 'Bent-Over Rear Delt Fly (Bay vai sau cúi người)', cue: 'Cúi người bay vai sau với tạ đơn nhẹ.' },
        barbell_curl: { name: 'Dumbbell Bicep & Hammer Curl (Cuốn tạ đơn/búa)', cue: 'Cuốn tạ đơn xoay cổ tay hoặc cuốn búa luân phiên 2 bên.' },
        incline_db_curl: { name: 'Seated Dumbbell Curl (Cuốn tạ đơn ngồi ghế)', cue: 'Ngồi tựa lưng ghế khách sạn cuốn tạ đơn chậm rãi.' },
        tricep_pushdown: { name: 'Chair / Bed Tricep Dips (Chống đẩy tay sau mép ghế)', cue: 'Chống 2 tay vào mép giường/ghế khách sạn hạ người gập tay sau.' },
        overhead_tricep_ext: { name: 'Seated Dumbbell Overhead Tricep Extension', cue: 'Dùng 2 tay ôm 1 quả tạ đơn duỗi qua đầu.' },
        hanging_leg_raise: { name: 'Lying Floor Leg Raise & Flutter Kicks (Nâng chân sàn)', cue: 'Nằm ngửa trên thảm khách sạn nâng chân cuộn bụng dưới.' },
        plank_ab_wheel: { name: 'High-to-Low Plank & Hollow Body Hold', cue: 'Plank lên xuống kết hợp gồng chặt bụng giữ 45 giây.' }
    };

    const MUSCLE_GROUPS_48H_META = [
        { key: 'chest', label: 'Ngực (Chest)', keywords: ['ngực', 'chest', 'bench', 'fly', 'push-up', 'dips'] },
        { key: 'back', label: 'Lưng / Xô (Back)', keywords: ['lưng', 'xô', 'back', 'row', 'pull', 'lat', 'deadlift'] },
        { key: 'shoulders', label: 'Vai (Shoulders)', keywords: ['vai', 'shoulder', 'delt', 'ohp', 'lateral'] },
        { key: 'arms', label: 'Tay (Biceps/Triceps)', keywords: ['tay', 'bicep', 'tricep', 'curl', 'pushdown', 'skull'] },
        { key: 'quads', label: 'Đùi trước (Quads)', keywords: ['đùi trước', 'quads', 'squat', 'leg press', 'lunge', 'extension'] },
        { key: 'hams_glutes', label: 'Đùi sau & Mông', keywords: ['đùi sau', 'mông', 'glute', 'hamstring', 'rdl', 'hip thrust', 'leg curl'] },
        { key: 'core', label: 'Bụng / Core', keywords: ['bụng', 'core', 'abs', 'plank', 'crunch'] },
        { key: 'calves', label: 'Bắp chân (Calves)', keywords: ['bắp chân', 'calf', 'calves'] }
    ];
