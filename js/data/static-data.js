// =========================================================================
// MACRO & WORKOUT PRO v12.5.0 — DỮ LIỆU TĨNH & HẰNG SỐ HỆ THỐNG
// (APP_VERSION, TABS, DAYS_OF_WEEK, PERMISSION_DEFINITIONS, Thực phẩm, Bài tập, 13 Giáo án, Thuật ngữ, Song ngữ VI/EN)
// =========================================================================

        const APP_VERSION = 'v12.5.0';
        const APP_BUILD_DATE = '2026-12-02';
        const APP_VERSION_TAG = `${APP_VERSION} · Clean Studio`;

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

            white_rice:     { name: 'Cơm trắng nấu chín', carb: 28, unit: 'kg cơm chín', defaultPrice: 12000 },
            brown_rice:     { name: 'Cơm gạo lứt chín', carb: 23, unit: 'kg cơm chín', defaultPrice: 18000 },
            noodles:        { name: 'Bún / Phở tươi', carb: 25, unit: 'kg', defaultPrice: 22000 },
            pho_banh:       { name: 'Bánh phở / Hủ tiếu', carb: 26, unit: 'kg', defaultPrice: 24000 },
            sweet_potato:   { name: 'Khoai lang luộc', carb: 20, unit: 'kg', defaultPrice: 30000 },
            oats:           { name: 'Yến mạch cán dẹt khô', carb: 66, unit: 'kg', defaultPrice: 75000 },
            banana:         { name: 'Chuối tiêu chín', carb: 23, unit: 'kg', defaultPrice: 25000 },
            whole_bread:    { name: 'Bánh mì nguyên cám', carb: 45, unit: 'kg', defaultPrice: 80000 },
            corn:           { name: 'Ngô ngọt / Bắp luộc', carb: 19, unit: 'kg', defaultPrice: 28000 },
            potato:         { name: 'Khoai tây luộc/đút lò', carb: 17, unit: 'kg', defaultPrice: 26000 },

            broccoli:       { name: 'Bông cải xanh (Súp lơ)', carb: 4, fiber: 2.6, cal: 34, unit: 'kg', defaultPrice: 55000 },
            bok_choy:       { name: 'Cải ngọt / Cải thìa', carb: 2, fiber: 1.5, cal: 18, unit: 'kg', defaultPrice: 28000 },
            morning_glory:  { name: 'Rau muống', carb: 3, fiber: 2.1, cal: 20, unit: 'kg', defaultPrice: 22000 },
            cabbage:        { name: 'Bắp cải trắng/tím', carb: 4, fiber: 2.5, cal: 25, unit: 'kg', defaultPrice: 25000 },
            cucumber:       { name: 'Dưa chuột / Cà chua', carb: 3, fiber: 1.0, cal: 16, unit: 'kg', defaultPrice: 28000 },
            mushroom:       { name: 'Nấm đùi gà / Kim châm', carb: 4, fiber: 2.0, cal: 30, unit: 'kg', defaultPrice: 65000 },

            good_fat:       { name: 'Dầu oliu / Hạt chia / Hạt điều', unit: '100g Fat', defaultPrice: 25000 }
        };

        const EXERCISE_LIBRARY = [
            { id: 'bench_press', cat: 'chest', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa, Vai trước, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '6-8', defaultRest: 120, cue: 'Khép bả vai, gồng chặt core, hạ thanh đòn chạm ngang ngực dưới.', svgType: 'chest_mid', rmRef: 'bench', rmRatio: 0.8, anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'incline_db_press', cat: 'chest', name: 'Incline Dumbbell Press (Đẩy ngực trên tạ đơn)', muscle: 'Ngực trên, Vai trước', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Ghế dốc 30 độ, hạ tạ sâu mở căng cơ ngực trên.', svgType: 'chest_upper', rmRef: 'bench', rmRatio: 0.32, anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'chest_dips', cat: 'chest', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới, Tay sau', type: 'Compound', defaultSets: 3, defaultReps: '8-12', defaultRest: 90, cue: 'Hơi đổ người về trước 30 độ để dồn lực vào cơ ngực dưới.', svgType: 'chest_lower', anatomy: { view: 'front', primary: ['chest'], secondary: ['triceps', 'shoulders'] } },
            { id: 'cable_fly', cat: 'chest', name: 'Cable Chest Fly (Ép ngực cáp)', muscle: 'Cô lập cơ ngực', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Giữ khuỷu tay hơi cong cố định, ép sát hai bàn tay trước ngực.', svgType: 'chest_iso', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders'] } },

            { id: 'deadlift', cat: 'back', name: 'Conventional / Sumo Deadlift (Kéo lưng đòn)', muscle: 'Toàn bộ chuỗi sau, Lưng dưới, Đùi sau', type: 'Compound', defaultSets: 4, defaultReps: '5-6', defaultRest: 150, cue: 'Dùng straps hỗ trợ cầm nắm, gồng chặt bụng (bracing), giữ thanh đòn sát ống quyển.', svgType: 'back_full', rmRef: 'deadlift', rmRatio: 0.8, anatomy: { view: 'back', primary: ['lats', 'glutes', 'hamstrings'], secondary: ['core', 'quads'] } },
            { id: 'pull_up', cat: 'back', name: 'Pull-Ups / Lat Pulldown (Kéo xà đơn / Kéo cáp xô)', muscle: 'Cơ xô (Lats), Tay trước', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Hạ vai xuống trước khi kéo, hướng khuỷu tay kéo sát vào mạng sườn.', svgType: 'back_lats', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'barbell_row', cat: 'back', name: 'Bent-Over Barbell Row (Gập người kéo tạ đòn)', muscle: 'Lưng giữa, Xô, Lưng dưới', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Gập hông 45 độ, giữ lưng thẳng tự nhiên, kéo đòn về phía rốn.', svgType: 'back_mid', rmRef: 'deadlift', rmRatio: 0.5, anatomy: { view: 'back', primary: ['lats'], secondary: ['shoulders', 'biceps'] } },
            { id: 'seated_cable_row', cat: 'back', name: 'Seated Cable Row (Ngồi kéo cáp lưng giữa)', muscle: 'Lưng giữa (Rhomboids, Traps)', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Ép chặt hai bả vai vào nhau ở cuối nhịp kéo, kiểm soát nhịp nhả tạ.', svgType: 'back_mid', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'face_pull', cat: 'back', name: 'Rope Face Pull (Kéo cáp dây thừng về mặt)', muscle: 'Vai sau, Cơ xoay vai (Rotator Cuff)', type: 'Isolation', defaultSets: 3, defaultReps: '15', defaultRest: 60, cue: 'Bài tập Vàng giúp phục hồi và bảo vệ khớp vai: Kéo dây tách sang hai bên tai.', svgType: 'shoulders_rear', anatomy: { view: 'back', primary: ['shoulders'], secondary: ['lats', 'biceps'] } },

            { id: 'barbell_squat', cat: 'legs', name: 'Barbell Back Squat (Gánh tạ đòn)', muscle: 'Đùi trước (Quads), Mông, Core', type: 'Compound', defaultSets: 4, defaultReps: '6-8', defaultRest: 150, cue: 'Hít sâu gồng bụng, mở gối theo hướng mũi chân, xuống sâu tối thiểu song song sàn.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.8, anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'core'] } },
            { id: 'romanian_deadlift', cat: 'legs', name: 'Romanian Deadlift - RDL (Deadlift chân thẳng)', muscle: 'Đùi sau (Hamstrings), Mông', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 120, cue: 'Đẩy hông ra sau tối đa cho tới khi căng đùi sau, thanh đòn trượt sát đùi.', svgType: 'legs_hams', rmRef: 'deadlift', rmRatio: 0.6, anatomy: { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['lats', 'calves'] } },
            { id: 'leg_press', cat: 'legs', name: '45° Leg Press (Đạp đùi máy)', muscle: 'Đùi trước, Mông', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 90, cue: 'Không khóa khớp gối ở đỉnh, giữ lưng dưới ép chặt vào đệm ghế.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 1.5, anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'calves'] } },
            { id: 'bulgarian_split_squat', cat: 'legs', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Cơ mông lớn', type: 'Compound', defaultSets: 3, defaultReps: '10/chân', defaultRest: 90, cue: 'Hơi đổ thân người về trước để kích hoạt tối đa cơ mông và đùi.', svgType: 'legs_glutes', anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'leg_curl_ext', cat: 'legs', name: 'Leg Extension / Seated Leg Curl (Đá đùi / Móc đùi)', muscle: 'Cô lập Đùi trước / Đùi sau', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Giữ 1 giây ở điểm co cơ tối đa, hạ tạ chậm 2-3 giây.', svgType: 'legs_iso', anatomy: { view: 'front', primary: ['quads'], secondary: ['hamstrings', 'calves'] } },
            { id: 'calf_raise', cat: 'legs', name: 'Standing Calf Raise (Nhón bắp chân)', muscle: 'Bắp chân (Calves)', type: 'Isolation', defaultSets: 4, defaultReps: '15-20', defaultRest: 60, cue: 'Xuống hết biên độ giãn gót chân và nhón cao tối đa giữ 1 giây.', svgType: 'legs_calves', anatomy: { view: 'back', primary: ['calves'], secondary: ['hamstrings'] } },

            { id: 'overhead_press', cat: 'shoulders', name: 'Overhead Press - OHP (Đẩy vai đứng/ngồi)', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '6-8', defaultRest: 120, cue: 'Siết chặt mông và bụng để cố định cột sống, đẩy thẳng thanh đòn qua đầu.', svgType: 'shoulders_front', rmRef: 'bench', rmRatio: 0.55, anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps', 'core'] } },
            { id: 'lateral_raise', cat: 'shoulders', name: 'Dumbbell / Cable Lateral Raise (Bay vai ngang)', muscle: 'Cơ vai giữa (Side Delts)', type: 'Isolation', defaultSets: 4, defaultReps: '12-15', defaultRest: 60, cue: 'Nâng khuỷu tay ngang vai theo mặt phẳng xương bả vai.', svgType: 'shoulders_side', anatomy: { view: 'front', primary: ['shoulders'], secondary: [] } },
            { id: 'reverse_pec_deck', cat: 'shoulders', name: 'Reverse Pec Deck / Rear Delt Fly (Ép ngực ngược)', muscle: 'Vai sau (Rear Delts)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Mở rộng cánh tay ra sau bằng vai sau, tránh nhún cầu vai.', svgType: 'shoulders_rear', anatomy: { view: 'back', primary: ['shoulders'], secondary: ['lats'] } },

            { id: 'barbell_curl', cat: 'arms', name: 'Barbell / EZ-Bar Bicep Curl (Cuốn tạ đòn tay trước)', muscle: 'Tay trước (Biceps)', type: 'Isolation', defaultSets: 3, defaultReps: '8-12', defaultRest: 60, cue: 'Cố định khuỷu tay sát sườn, không đung đưa lưng lấy đà.', svgType: 'arms_biceps', anatomy: { view: 'front', primary: ['biceps'], secondary: ['shoulders'] } },
            { id: 'incline_db_curl', cat: 'arms', name: 'Incline Dumbbell Curl (Cuốn tạ đơn ghế dốc)', muscle: 'Đầu dài cơ nhị đầu (Long Head)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Để cánh tay buông thẳng ra sau thân người giúp kéo giãn tối đa tay trước.', svgType: 'arms_biceps', anatomy: { view: 'front', primary: ['biceps'], secondary: ['shoulders'] } },
            { id: 'tricep_pushdown', cat: 'arms', name: 'Cable Tricep Pushdown (Duỗi cáp tay sau)', muscle: 'Tay sau (Triceps)', type: 'Isolation', defaultSets: 3, defaultReps: '10-15', defaultRest: 60, cue: 'Khóa cố định khớp vai, chỉ gập-duỗi khớp khuỷu tay hết biên độ.', svgType: 'arms_triceps', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },
            { id: 'overhead_tricep_ext', cat: 'arms', name: 'Overhead Cable Tricep Extension (Duỗi tay sau qua đầu)', muscle: 'Đầu dài tay sau', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Hạ tạ sâu sau gáy để kéo giãn đầu dài cơ tam đầu.', svgType: 'arms_triceps', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },
            { id: 'hanging_leg_raise', cat: 'arms', name: 'Hanging Leg Raise / Cable Crunch (Treo người nâng chân)', muscle: 'Cơ bụng (Abs & Core)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Cuộn xương chậu hướng lên ngực thay vì chỉ nâng đùi.', svgType: 'core_abs', defaultTempo: '2-1-1-1', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['quads'] } },
            { id: 'plank_ab_wheel', cat: 'arms', name: 'Ab Wheel Rollout / Weighted Plank (Con lăn bụng)', muscle: 'Toàn bộ Core chống võng lưng', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Giữ lưng trên hơi gù (hollow body), siết chặt mông và bụng.', svgType: 'core_abs', defaultTempo: '3-1-3-0', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders', 'lats'] } },

            // CÁC BÀI TẬP BỔ SUNG CHUYÊN SÂU THỰC CHIẾN (AN TOÀN KHỚP, KÍCH HOẠT SÂU, REHAB & METCON):
            { id: 'db_batwing_row', cat: 'back', name: 'Dumbbell Batwing Row (Chống gù & khóa lưng dưới)', muscle: 'Lưng giữa (Rhomboids), Traps', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Nằm sấp trên ghế dốc, kéo 2 tạ đơn lên đỉnh và giữ chặt 2 giây (chống ăn gian lưng dưới).', svgType: 'back_mid', rmRef: 'bench', rmRatio: 0.25, defaultTempo: '2-1-2-1', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['shoulders', 'biceps'] } },
            { id: 'db_pullover', cat: 'back', name: 'Dumbbell Pullover (Mở lồng ngực & Xô)', muscle: 'Cơ xô (Lats), Ngực, Răng cưa', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Nằm ngang ghế, hạ tạ sâu qua đầu để kéo giãn tối đa lồng ngực và cơ xô.', svgType: 'back_lats', defaultTempo: '3-1-1-0', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['chest', 'triceps'] } },
            { id: 'hip_thrust', cat: 'legs', name: 'Barbell / DB Hip Thrust (Đẩy hông kích hoạt mông)', muscle: 'Cơ mông lớn (Gluteus Maximus)', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Tựa lưng vào ghế, siết chặt cơ mông ở đỉnh đẩy trong 2 giây, không võng thắt lưng.', svgType: 'legs_glutes', rmRef: 'squat', rmRatio: 0.9, defaultTempo: '2-0-1-2', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'kas_glute_bridge', cat: 'legs', name: 'Kas Glute Bridge (Cầu mông cô lập biên độ ngắn)', muscle: 'Cơ mông cô lập', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Biên độ ngắn tập trung hoàn toàn vào khóa hông và siết cơ mông tối đa.', svgType: 'legs_glutes', defaultTempo: '2-0-1-2', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings'] } },
            { id: 'cable_lateral_raise', cat: 'shoulders', name: 'Cable Lateral Raise (Bay vai ngang kéo cáp sức căng liên tục)', muscle: 'Vai giữa (Lateral Delts)', type: 'Isolation', defaultSets: 4, defaultReps: '12-15', defaultRest: 60, cue: 'Cáp giữ sức căng liên tục từ đáy đến đỉnh, không thả rơi tự do.', svgType: 'shoulders_side', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['shoulders'], secondary: [] } },
            { id: 'chest_supported_row', cat: 'back', name: 'Chest-Supported Row (Kéo tạ tựa ngực an toàn đĩa đệm)', muscle: 'Lưng giữa, Cầu vai giữa, Xô', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Tựa ngực lên ghế nghiêng loại bỏ hoàn toàn tải trọng lên cột sống thắt lưng L4-L5.', svgType: 'back_mid', rmRef: 'bench', rmRatio: 0.45, defaultTempo: '2-0-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['shoulders', 'biceps'] } },
            { id: 'hack_squat', cat: 'legs', name: 'Hack Squat / Pendulum Squat (Squat máy an toàn cột sống)', muscle: 'Đùi trước (Quads)', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 120, cue: 'Máy khóa góc lưng cố định, cho phép đùi trước chịu tải tối đa mà không gây áp lực lưng.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.85, defaultTempo: '3-0-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'calves'] } },
            { id: 'hammer_curl', cat: 'arms', name: 'Dumbbell Hammer Curl (Cuốn tạ búa dày cánh tay)', muscle: 'Cánh tay quay (Brachioradialis), Bắp tay ngoài', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Giữ lòng bàn tay hướng vào nhau suốt chuyển động, cổ tay thẳng tuyệt đối.', svgType: 'arms_biceps', defaultTempo: '2-0-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: ['shoulders'] } },
            { id: 'cable_woodchopper', cat: 'arms', name: 'Cable Woodchopper (Kéo cáp chéo bổ củi)', muscle: 'Cơ liên sườn (Obliques) & Core chống xoay', type: 'Isolation', defaultSets: 3, defaultReps: '12-15/bên', defaultRest: 60, cue: 'Xoay thân trên bằng cơ bụng chéo, giữ hông tương đối ổn định.', svgType: 'core_abs', defaultTempo: '2-1-1-1', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders'] } },
            { id: 'deadbug', cat: 'arms', name: 'Deadbug / Bọ chết (Ổn định thắt lưng L4-L5 & Kích hoạt Core sâu)', muscle: 'Cơ bụng sâu (Transverse Abdominis), Ổn định thắt lưng', type: 'Isolation', defaultSets: 3, defaultReps: '10-12/bên', defaultRest: 45, cue: 'Ép chặt thắt lưng xuống sàn không để có khe hở, duỗi tay và chân đối diện thật chậm.', svgType: 'core_abs', defaultTempo: '3-1-2-1', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['quads'] } },
            { id: 'bird_dog', cat: 'back', name: 'Bird-Dog (Quỳ 4 điểm duỗi tay chân cân bằng cột sống)', muscle: 'Lưng dưới, Mông, Core chống xoay', type: 'Isolation', defaultSets: 3, defaultReps: '10/bên', defaultRest: 45, cue: 'Giữ cột sống trung tính, duỗi thẳng tay và chân đối diện, không võng thắt lưng.', svgType: 'back_lower', defaultTempo: '3-1-2-1', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['glutes', 'lats'], secondary: ['core', 'shoulders'] } },
            { id: 'pallof_press', cat: 'arms', name: 'Pallof Press (Đẩy dây cáp chống xoay)', muscle: 'Core sâu, Chống xoay cột sống (Anti-Rotation)', type: 'Isolation', defaultSets: 3, defaultReps: '12/bên', defaultRest: 45, cue: 'Gồng cứng bụng, đẩy tay cầm cáp ra xa ngực và giữ cố định không để cáp kéo vặn người.', svgType: 'core_abs', defaultTempo: '2-2-2-0', defaultRir: '2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders'] } },
            { id: 'incline_db_bench', cat: 'chest', name: 'Incline Dumbbell Bench Press (Đẩy ngực trên với tạ đơn)', muscle: 'Ngực trên (Clavicular Pec), Vai trước', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Ghế dốc 30 độ, hạ tạ kiểm soát mở rộng lồng ngực, ép ngực trên khi đẩy lên.', svgType: 'chest_upper', rmRef: 'bench', rmRatio: 0.38, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'db_rdl', cat: 'legs', name: 'Dumbbell Romanian Deadlift (RDL 2 tạ đơn)', muscle: 'Đùi sau (Hamstrings), Mông', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 90, cue: 'Cúi đẩy hông ra sau tối đa, giữ thanh tạ đơn trượt sát đùi, đầu gối mở nhẹ.', svgType: 'legs_hams', rmRef: 'deadlift', rmRatio: 0.55, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['lats'] } },
            { id: 'nordic_curl', cat: 'legs', name: 'Nordic Hamstring Curl (Gập đùi sau sàn)', muscle: 'Đùi sau lệch tâm (Eccentric Hamstrings)', type: 'Compound', defaultSets: 3, defaultReps: '6-8', defaultRest: 90, cue: 'Cố định gót chân, hạ thân người về phía trước cực kỳ chậm rãi bằng sức mạnh đùi sau.', svgType: 'legs_hams', defaultTempo: '4-0-1-0', defaultRir: '0-1 RIR', anatomy: { view: 'back', primary: ['hamstrings'], secondary: ['glutes', 'calves'] } },
            { id: 'sissy_squat', cat: 'legs', name: 'Bodyweight Sissy Squat (Squat ngả người căng đùi trước)', muscle: 'Đùi trước (Rectus Femoris)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Ngả thân trên ra sau, đẩy gối về trước tối đa để kéo giãn đùi trước.', svgType: 'legs_quads', defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['core', 'calves'] } },
            { id: 'kb_swing', cat: 'legs', name: 'Kettlebell / Dumbbell Swing (Vung tạ chuông phát lực hông)', muscle: 'Chuỗi sau, Mông, Đùi sau, Tim mạch MetCon', type: 'Compound', defaultSets: 4, defaultReps: '15-20', defaultRest: 45, cue: 'Phát lực bùng nổ từ khớp hông (Hip Hinge), không dùng lực cánh tay nâng tạ.', svgType: 'legs_hams', defaultTempo: '1-0-1-0', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['glutes', 'hamstrings'], secondary: ['lats', 'shoulders'] } },
            { id: 'farmers_walk', cat: 'back', name: "Farmer's Walk (Xách tạ đơn đi bộ)", muscle: 'Cầu vai, Cổ tay nắm (Grip), Core ổn định', type: 'Compound', defaultSets: 3, defaultReps: '40 bước', defaultRest: 60, cue: 'Xách 2 quả tạ nặng 2 bên, thẳng lưng, ưỡn ngực, bước đi ngắn và vững vàng.', svgType: 'back_full', defaultTempo: 'N/A', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['lats', 'shoulders'], secondary: ['core', 'glutes', 'calves'] } },
            { id: 'inverted_row', cat: 'back', name: 'Inverted Bodyweight Row (Kéo xà nghiêng tự thân)', muscle: 'Lưng giữa, Xô, Tay trước', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Cố định thanh đòn ngang ngực, gót chân chạm sàn, kéo ngực chạm thanh đòn.', svgType: 'back_mid', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'single_leg_calf_raise', cat: 'legs', name: 'Single-Leg Standing Calf Raise (Nhón bắp chân 1 chân)', muscle: 'Bắp chân đơn bên', type: 'Isolation', defaultSets: 3, defaultReps: '15/chân', defaultRest: 45, cue: 'Đứng 1 chân trên bậc thang, hạ sâu gót chân và nhón cao giữ đỉnh 2 giây.', svgType: 'legs_calves', defaultTempo: '2-2-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['calves'], secondary: [] } },
            { id: 'db_floor_press', cat: 'chest', name: 'Dumbbell Floor Press (Nằm sàn đẩy tạ đơn bảo vệ vai)', muscle: 'Ngực giữa, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Nằm sàn hạn chế biên độ khớp vai, loại bỏ nguy cơ chấn thương vai khi đẩy nặng.', svgType: 'chest_mid', rmRef: 'bench', rmRatio: 0.35, defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['chest', 'triceps'], secondary: ['shoulders'] } },
            { id: 'pushup', cat: 'chest', name: 'Standard / Diamond Push-Up (Hít đất)', muscle: 'Ngực, Tay sau, Core', type: 'Compound', defaultSets: 3, defaultReps: '15-20', defaultRest: 60, cue: 'Gồng chặt cơ mông và bụng, hạ ngực cách sàn 2cm.', svgType: 'chest_mid', defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['triceps', 'shoulders', 'core'] } },
            { id: 'glute_bridge', cat: 'legs', name: 'Bodyweight / Band Glute Bridge (Nâng mông trên thảm)', muscle: 'Cơ mông, Đùi sau', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Nằm ngửa gập gối, nhấn gót chân đẩy hông lên siết mông 2 giây.', svgType: 'legs_glutes', defaultTempo: '2-0-1-2', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'goblet_squat', cat: 'legs', name: 'Dumbbell Goblet Squat (Squat ôm tạ đơn trước ngực)', muscle: 'Đùi trước, Mông, Core', type: 'Compound', defaultSets: 4, defaultReps: '10-12', defaultRest: 75, cue: 'Ôm tạ đơn sát ngực giúp giữ lưng thẳng đứng tự nhiên, dễ xuống sâu hơn barbell.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.45, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'core'] } },
            { id: 'renegade_row', cat: 'back', name: 'Dumbbell Renegade Row (Plank kéo tạ đơn 2 bên)', muscle: 'Lưng, Core chống xoay, Tay trước', type: 'Compound', defaultSets: 3, defaultReps: '10/bên', defaultRest: 60, cue: 'Vào tư thế chống đẩy trên 2 tạ đơn, giữ hông không lắc lư khi kéo tạ lên sườn.', svgType: 'back_mid', defaultTempo: '2-1-1-1', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['core', 'biceps', 'shoulders'] } },
            { id: 'thruster', cat: 'shoulders', name: 'Dumbbell Thruster (Squat kết hợp đẩy vai liên hoàn)', muscle: 'Toàn thân, Đùi, Vai, Đốt calo MetCon', type: 'Compound', defaultSets: 4, defaultReps: '12-15', defaultRest: 60, cue: 'Xuống squat sâu rồi dùng lực đạp chân đẩy thẳng tạ đơn qua đầu trong 1 nhịp mượt mà.', svgType: 'shoulders_front', defaultTempo: '2-0-1-0', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['quads', 'shoulders'], secondary: ['glutes', 'triceps', 'core'] } },
            { id: 'pendulum_squat', cat: 'legs', name: 'Pendulum Squat (Squat con lắc cô lập đùi trước an toàn khớp)', muscle: 'Đùi trước (Quads)', type: 'Compound', defaultSets: 4, defaultReps: '8-10', defaultRest: 90, cue: 'Cung chuyển động con lắc giúp lưng luôn thẳng đứng và giải tỏa hoàn toàn áp lực lên thắt lưng.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.8, defaultTempo: '3-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes'] } },
            { id: 'skull_crusher', cat: 'arms', name: 'EZ-Bar Lying Skull Crusher (Hạ tạ đòn tay sau trán)', muscle: 'Tay sau (Triceps)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 75, cue: 'Nằm ngửa ghế phẳng, hạ thanh đòn về phía trán hoặc đỉnh đầu rồi duỗi thẳng tay sau.', svgType: 'arms_triceps', defaultTempo: '2-1-1-0', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },

            // NHÓM BỔ SUNG CHUẨN HÓA: ISOLATION, MÔNG/ĐÙI NỮ, HOME GYM & REHAB
            { id: 'pec_deck_fly', cat: 'chest', name: 'Pec Deck Machine Fly (Máy ép ngực cô lập)', muscle: 'Cô lập Ngực giữa & Rãnh ngực', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Mở ngực tối đa khi trả tạ, ép hai cùi chỏ sát vào nhau ở đỉnh 1 giây.', svgType: 'chest_iso', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders'] } },
            { id: 'leg_extension', cat: 'legs', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước (Quadriceps)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Duỗi thẳng gối hết biên độ, giữ đỉnh co cơ 1 giây, hạ tạ có kiểm soát.', svgType: 'legs_iso', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: [] } },
            { id: 'seated_leg_curl', cat: 'legs', name: 'Seated / Lying Leg Curl (Máy móc đùi sau cô lập)', muscle: 'Đùi sau (Hamstrings)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Ép chặt đùi vào đệm, móc gót chân sâu hết mức về phía mông.', svgType: 'legs_hams', defaultTempo: '2-1-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['hamstrings'], secondary: ['calves'] } },
            { id: 'concentration_curl', cat: 'arms', name: 'Dumbbell Concentration Curl (Cuốn tạ đơn tì đùi cô lập)', muscle: 'Đỉnh cơ tay trước (Biceps Peak)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12/tay', defaultRest: 45, cue: 'Tì chặt cùi chỏ vào mặt trong đùi, cuốn tạ lên xoay ngửa cổ tay tối đa.', svgType: 'arms_biceps', defaultTempo: '2-0-1-1', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'cable_tricep_kickback', cat: 'arms', name: 'Cable / DB Tricep Kickback (Đá tay sau cô lập)', muscle: 'Đầu dài & Đầu ngoài Tay sau', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 45, cue: 'Giữ bắp tay song song mặt sàn, duỗi thẳng cẳng tay ra sau và siết 1 giây.', svgType: 'arms_triceps', defaultTempo: '2-0-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },
            { id: 'seated_calf_raise', cat: 'legs', name: 'Seated Calf Raise (Máy nhón bắp chân ngồi - Cơ dép Soleus)', muscle: 'Bắp chân sâu (Soleus)', type: 'Isolation', defaultSets: 4, defaultReps: '15-20', defaultRest: 45, cue: 'Hạ sâu gót chân giãn gân gót 2 giây, nhón cao hết mức.', svgType: 'legs_calves', defaultTempo: '2-2-1-1', defaultRir: '1 RIR', anatomy: { view: 'back', primary: ['calves'], secondary: [] } },
            { id: 'cable_crunch', cat: 'arms', name: 'Kneeling Cable Crunch (Quỳ gập bụng kéo cáp)', muscle: 'Cơ bụng 6 múi (Rectus Abdominis)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Cố định hông, cuộn đốt sống ngực hướng cùi chỏ về phía đầu gối.', svgType: 'core_abs', defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['core'], secondary: [] } },
            { id: 'hip_adduction', cat: 'legs', name: 'Hip Adduction Machine (Máy ép đùi trong)', muscle: 'Cơ khép đùi trong (Adductors)', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Thẳng lưng, ép hai đùi khép sát vào nhau và mở ra chậm rãi.', svgType: 'legs_quads', defaultTempo: '2-1-1-1', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes'] } },
            { id: 'curtsy_lunge', cat: 'legs', name: 'Dumbbell Curtsy Lunge (Chùng chân chéo kích hoạt mông nhỡ)', muscle: 'Cơ mông nhỡ (Glute Medius), Đùi trước', type: 'Compound', defaultSets: 3, defaultReps: '10-12/chân', defaultRest: 60, cue: 'Bước chân sau chéo qua bên kia, giữ hông cân bằng để kéo căng cơ mông ngoài.', svgType: 'legs_glutes', defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['quads', 'hamstrings'] } },
            { id: 'db_shoulder_press', cat: 'shoulders', name: 'Seated Dumbbell Shoulder Press (Ngồi đẩy vai tạ đơn)', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 75, cue: 'Hạ tạ đơn ngang tai, đẩy thẳng lên trên không chạm mạnh hai tạ vào nhau.', svgType: 'shoulders_front', rmRef: 'bench', rmRatio: 0.28, defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps', 'core'] } },
            { id: 'pike_pushup', cat: 'shoulders', name: 'Pike Push-Up (Hít đất chữ V tập vai tại nhà)', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Nâng cao hông tạo hình chữ V ngược, hạ đỉnh đầu xuống giữa hai bàn tay.', svgType: 'shoulders_front', defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps', 'chest', 'core'] } },
            { id: 'chair_tricep_dip', cat: 'arms', name: 'Chair / Bench Tricep Dip (Chống đẩy tay sau mép ghế)', muscle: 'Tay sau (Triceps), Vai trước', type: 'Compound', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Trượt lưng sát mép ghế, hạ khuỷu tay vuông góc 90 độ rồi đẩy thẳng lên.', svgType: 'arms_triceps', defaultTempo: '2-1-1-0', defaultRir: '1-2 RIR', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders', 'chest'] } },
            { id: 'mountain_climber', cat: 'arms', name: 'Mountain Climber (Leo núi tại chỗ đốt mỡ & Core)', muscle: 'Toàn bộ Core, Tim mạch MetCon', type: 'Compound', defaultSets: 3, defaultReps: '30-40 giây', defaultRest: 45, cue: 'Giữ vai thẳng trên cổ tay ở tư thế Plank, kéo gối luân phiên nhanh về phía ngực.', svgType: 'core_abs', defaultTempo: '1-0-1-0', defaultRir: '1 RIR', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders', 'quads'] } },
            { id: 'cardio_treadmill', cat: 'legs', name: 'Incline Treadmill Walk / Zone 2 Cardio (Đi bộ dốc đốt mỡ)', muscle: 'Tim mạch, Bắp chân, Mông đùi', type: 'Compound', defaultSets: 1, defaultReps: '15-20 phút', defaultRest: 0, cue: 'Độ dốc 8-12%, tốc độ 4.5-5.5 km/h, không vịn tay vào máy để tối ưu đốt mỡ Zone 2.', svgType: 'legs_calves', defaultTempo: 'N/A', defaultRir: 'RPE 6', anatomy: { view: 'back', primary: ['calves', 'glutes'], secondary: ['hamstrings', 'quads'] } },
            { id: 'band_pull_apart', cat: 'back', name: 'Resistance Band Pull-Apart (Kéo dây kháng lực mở vai chống gù)', muscle: 'Vai sau, Cơ trám (Rhomboids), Cầu vai giữa', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Giữ thẳng hai tay ngang ngực, kéo căng dây chạm ngực bằng cách ép chặt hai bả vai.', svgType: 'shoulders_rear', defaultTempo: '2-1-1-2', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['shoulders', 'lats'], secondary: [] } },
            { id: 'wall_slide', cat: 'shoulders', name: 'Scapular Wall Slide (Trượt tường mở khớp vai & trị cổ rùa)', muscle: 'Cầu vai dưới (Lower Traps), Cơ xoay vai', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 45, cue: 'Áp sát lưng, đầu và cùi chỏ vào tường, trượt chậm hai tay lên xuống hình chữ W-Y.', svgType: 'shoulders_rear', defaultTempo: '3-1-3-1', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['shoulders'], secondary: ['lats', 'core'] } },
            { id: 'cat_cow_thoracic', cat: 'back', name: 'Cat-Cow & Thoracic Extension (Di động cột sống ngực)', muscle: 'Cột sống ngực, Cơ dựng sống lưng', type: 'Isolation', defaultSets: 3, defaultReps: '12-15 nhịp', defaultRest: 30, cue: 'Hít sâu mở ngực võng nhẹ lưng trên, thở ra cuộn tròn bả vai đẩy cao lưng.', svgType: 'back_mid', defaultTempo: '3-1-3-1', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['lats'], secondary: ['core', 'glutes'] } },
            { id: 'clamshell_band', cat: 'legs', name: 'Banded Clamshell (Mở gối vỏ sò kích hoạt mông nhỡ & ổn định hông)', muscle: 'Cơ mông nhỡ (Gluteus Medius), Xoay ngoài hông', type: 'Isolation', defaultSets: 3, defaultReps: '15-20/bên', defaultRest: 45, cue: 'Nằm nghiêng đeo dây kháng lực trên gối, giữ hai bàn chân chạm nhau và mở cao gối trên.', svgType: 'legs_glutes', defaultTempo: '2-1-1-2', defaultRir: '2 RIR', anatomy: { view: 'back', primary: ['glutes'], secondary: ['core'] } }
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
            db_bench_press:        { ref: 'bench', ratio: 0.35 },  // DB Bench Press mỗi bên
            incline_db_press:      { ref: 'bench', ratio: 0.32 },  // Incline DB Press mỗi bên
            chest_dips:            { ref: 'bench', ratio: 0.50 },  // Dips xà kép
            push_up:               { ref: 'bench', ratio: 0.40 },  // Pushups
            cable_fly:             { ref: 'bench', ratio: 0.15 },  // Cable Fly / Pec Deck
            landmine_press:        { ref: 'bench', ratio: 0.35 },  // Landmine Press
            overhead_press:        { ref: 'bench', ratio: 0.55 },  // OHP Đẩy vai đòn
            arnold_press:          { ref: 'bench', ratio: 0.25 },  // Arnold Press / DB Shoulder Press
            lateral_raise:         { ref: 'bench', ratio: 0.10 },  // Bay vai ngang
            reverse_pec_deck:      { ref: 'bench', ratio: 0.15 },  // Bay vai sau máy
            skull_crusher:         { ref: 'bench', ratio: 0.25 },  // EZ Bar Skull Crusher
            tricep_pushdown:       { ref: 'bench', ratio: 0.25 },  // Duỗi cáp tay sau
            overhead_tricep_ext:   { ref: 'bench', ratio: 0.20 },  // Duỗi tay sau qua đầu
            barbell_curl:          { ref: 'bench', ratio: 0.35 },  // Cuốn tạ đòn tay trước
            incline_db_curl:       { ref: 'bench', ratio: 0.15 },  // Cuốn tạ đơn ghế dốc
            preacher_curl:         { ref: 'bench', ratio: 0.25 },  // Cuốn bắp tay Preacher

            // Nhóm LƯNG / XÔ / CHUỖI SAU (Dẫn xuất từ Deadlift 1RM)
            deadlift:              { ref: 'deadlift', ratio: 0.80 }, // Deadlift truyền thống
            sumo_deadlift:         { ref: 'deadlift', ratio: 0.80 }, // Sumo Deadlift
            block_pull:            { ref: 'deadlift', ratio: 0.85 }, // Rack Pull / Block Pull
            romanian_deadlift:     { ref: 'deadlift', ratio: 0.60 }, // Romanian Deadlift (RDL)
            barbell_row:           { ref: 'deadlift', ratio: 0.50 }, // Bent-Over BB Row
            pendlay_row:           { ref: 'deadlift', ratio: 0.45 }, // Pendlay / Chest Supported Row
            single_arm_db_row:     { ref: 'deadlift', ratio: 0.25 }, // Chèo tạ đơn 1 tay
            seated_cable_row:      { ref: 'deadlift', ratio: 0.45 }, // Ngồi kéo cáp lưng
            pull_up:               { ref: 'deadlift', ratio: 0.45 }, // Pull-Ups / Lat Pulldown
            straight_arm_pulldown: { ref: 'deadlift', ratio: 0.20 }, // Kéo cáp tay thẳng
            face_pull:             { ref: 'deadlift', ratio: 0.20 }, // Face Pull dây thừng
            back_extension:        { ref: 'deadlift', ratio: 0.25 }, // Hyperextension
            good_morning:          { ref: 'deadlift', ratio: 0.35 }, // Good Mornings
            kb_swing:              { ref: 'deadlift', ratio: 0.20 }, // Kettlebell Swing
            farmer_walk_core:      { ref: 'deadlift', ratio: 0.30 }, // Pallof / Farmer Walk

            // Nhóm ĐÙI / MÔNG / BẮP CHÂN (Dẫn xuất từ Squat 1RM)
            barbell_squat:         { ref: 'squat', ratio: 0.80 },  // Barbell Back Squat
            box_squat:             { ref: 'squat', ratio: 0.75 },  // Box Squat
            goblet_squat:          { ref: 'squat', ratio: 0.25 },  // Goblet Squat
            sissy_squat:           { ref: 'squat', ratio: 0.15 },  // Sissy Squats
            leg_press:             { ref: 'squat', ratio: 1.50 },  // 45° Leg Press
            hip_thrust:            { ref: 'squat', ratio: 0.85 },  // Barbell Hip Thrust
            glute_bridge_frog:     { ref: 'squat', ratio: 0.30 },  // Glute Bridge
            glute_kickback:        { ref: 'squat', ratio: 0.15 },  // Cable Glute Kickback
            hip_abduction:         { ref: 'squat', ratio: 0.35 },  // Hip Abduction Machine
            bulgarian_split_squat: { ref: 'squat', ratio: 0.25 },  // Bulgarian Split Squat
            poliquin_split_squat:  { ref: 'squat', ratio: 0.25 },  // Poliquin Split Squat
            box_step_up:           { ref: 'squat', ratio: 0.20 },  // Box Step-Up / Lunges
            leg_curl_ext:          { ref: 'squat', ratio: 0.35 },  // Leg Extension / Leg Curl
            calf_raise:            { ref: 'squat', ratio: 0.50 }   // Calf Raise nhón bắp chuối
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

        const EXCEL_ADDITIONAL_EXERCISES = [
            { id: 'hip_thrust', cat: 'legs', name: 'Barbell / DB Hip Thrust (Đẩy hông tạ đòn/đơn)', muscle: 'Cơ mông lớn (Gluteus Maximus), Đùi sau', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 90, cue: 'Tựa lưng ghế ngang bả vai, tạ ngang hông, đẩy siết mông tối đa ở đỉnh 1-2s, mắt nhìn thẳng.', svgType: 'legs_glutes', rmRef: 'squat', rmRatio: 1.0, anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'good_morning', cat: 'legs', name: 'BB / Zercher / Goblet Good Morning (Gập hông)', muscle: 'Chuỗi cơ sau, Đùi sau, Mông, Lưng dưới', type: 'Compound', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Gồng chặt core, đẩy hông ra sau giữ lưng thẳng tự nhiên, kích hoạt sâu chuỗi cơ sau.', svgType: 'legs_hams', rmRef: 'deadlift', rmRatio: 0.35, anatomy: { view: 'back', primary: ['hamstrings', 'glutes'], secondary: ['lats', 'core'] } },
            { id: 'box_squat', cat: 'legs', name: 'Barbell Box Squat (Gánh tạ chạm bục)', muscle: 'Đùi trước, Mông, Chuỗi sau', type: 'Compound', defaultSets: 5, defaultReps: '6-8', defaultRest: 120, cue: 'Ngồi kiểm soát chạm nhẹ bục (không thả lỏng lưng), đạp mạnh gót chân vươn thẳng lên.', svgType: 'legs_quads', rmRef: 'squat', rmRatio: 0.8, anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'core'] } },
            { id: 'goblet_squat', cat: 'legs', name: 'DB / KB Heel Elevated Goblet Squat (Squat kê cao gót)', muscle: 'Đùi trước (Quads), Mông', type: 'Compound', defaultSets: 4, defaultReps: '15', defaultRest: 60, cue: 'Ôm tạ trước ngực, kê cao gót chân giúp xuống sâu tối đa và dồn lực vào cơ đùi trước.', svgType: 'legs_quads', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'core'] } },
            { id: 'sumo_deadlift', cat: 'legs', name: 'Sumo Deadlift / DB Sumo Squat', muscle: 'Mông, Đùi trong, Đùi sau, Lưng', type: 'Compound', defaultSets: 5, defaultReps: '6-8', defaultRest: 120, cue: 'Đứng chân rộng, mũi chân mở 45 độ trùng hướng gối, giữ lưng thẳng, đạp sàn kéo tạ sát ống quyển.', svgType: 'legs_glutes', rmRef: 'deadlift', rmRatio: 0.85, anatomy: { view: 'back', primary: ['glutes', 'hamstrings'], secondary: ['quads', 'lats'] } },
            { id: 'poliquin_split_squat', cat: 'legs', name: 'Poliquin / DB Split Squat (Chùng chân tại chỗ)', muscle: 'Đùi trước, Cơ mông, Khớp gối', type: 'Compound', defaultSets: 4, defaultReps: '12/12', defaultRest: 30, cue: 'Hạ trọng tâm kiểm soát, giữ thăng bằng chân trụ, không để gối sụp vào trong.', svgType: 'legs_quads', anatomy: { view: 'front', primary: ['quads'], secondary: ['glutes', 'calves'] } },
            { id: 'sissy_squat', cat: 'legs', name: 'Sissy Squats / Unilateral Leg Press', muscle: 'Cô lập Đùi trước (Quads Stretch)', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Đẩy gối về trước và ngả lưng nhẹ để kéo căng tối đa cơ tứ đầu đùi.', svgType: 'legs_quads', anatomy: { view: 'front', primary: ['quads'], secondary: ['core', 'calves'] } },
            { id: 'hip_abduction', cat: 'legs', name: 'Hip Abduction Machine (Máy banh cơ mông nhỡ)', muscle: 'Cơ mông nhỡ (Gluteus Medius)', type: 'Isolation', defaultSets: 4, defaultReps: '20-25', defaultRest: 45, cue: 'Ngồi hơi nghiêng người về trước, mở đùi tối đa làm đầy hõm mông hai bên.', svgType: 'legs_glutes', anatomy: { view: 'back', primary: ['glutes'], secondary: [] } },
            { id: 'glute_kickback', cat: 'legs', name: 'Cable Glute Kickback / Cable Pull Through', muscle: 'Cô lập Cơ mông trên & Mông lớn', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 45, cue: 'Đá cáp chéo ra sau 45 độ hoặc kéo cáp qua háng, siết cứng cơ mông ở đỉnh.', svgType: 'legs_glutes', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings'] } },
            { id: 'glute_bridge_frog', cat: 'legs', name: 'DB Glute Bridge / Frog Pumps (Đẩy hông sàn)', muscle: 'Kích hoạt & Bơm máu Cơ mông', type: 'Isolation', defaultSets: 3, defaultReps: '20-30', defaultRest: 45, cue: 'Nằm sàn đẩy hông siết mông ở đỉnh 1-2s, không ưỡn cong thắt lưng quá mức.', svgType: 'legs_glutes', anatomy: { view: 'back', primary: ['glutes'], secondary: ['hamstrings'] } },
            { id: 'box_step_up', cat: 'legs', name: 'DB Box Step-up / Walking Lunges', muscle: 'Đùi trước, Cơ mông lớn', type: 'Compound', defaultSets: 3, defaultReps: '12-15/chân', defaultRest: 45, cue: 'Dồn trọng tâm vào gót chân trụ trên bục, hạn chế dùng lực nhún từ chân dưới.', svgType: 'legs_glutes', anatomy: { view: 'front', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'calves'] } },
            { id: 'kb_swing', cat: 'legs', name: 'Kettlebell Swing / Push Sled (Vung tạ chuông / Đẩy xe)', muscle: 'Chuỗi cơ sau, Mông, Thể lực tim mạch', type: 'Compound', defaultSets: 3, defaultReps: '20 / 40m', defaultRest: 60, cue: 'Dùng lực bật bản lề hông (Hip Hinge) bùng nổ để vung tạ ngang ngực, không dùng tay nâng.', svgType: 'legs_hams', anatomy: { view: 'back', primary: ['glutes', 'hamstrings'], secondary: ['lats', 'shoulders'] } },
            { id: 'block_pull', cat: 'back', name: 'Block Pull / Rack Pull (Kéo tạ đòn trên bục)', muscle: 'Độ dày toàn bộ Lưng, Chuỗi cơ sau', type: 'Compound', defaultSets: 5, defaultReps: '6-8', defaultRest: 120, cue: 'Thanh đòn đặt trên bục ngang gối, gồng chặt core, kéo khóa hông siết chặt lưng trên.', svgType: 'back_full', rmRef: 'deadlift', rmRatio: 0.9, anatomy: { view: 'back', primary: ['lats', 'glutes'], secondary: ['hamstrings', 'shoulders'] } },
            { id: 'pendlay_row', cat: 'back', name: 'Pendlay Row / Seal Row / Chest-Supported Row', muscle: 'Lưng giữa, Xô, Cơ trám (Rhomboids)', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 75, cue: 'Triệt tiêu quán tính đung đưa lưng, kéo cùi chỏ mạnh ra sau và ép chặt hai bả vai.', svgType: 'back_mid', rmRef: 'deadlift', rmRatio: 0.5, anatomy: { view: 'back', primary: ['lats'], secondary: ['shoulders', 'biceps'] } },
            { id: 'single_arm_db_row', cat: 'back', name: 'Single-Arm DB Row / Batwing Row (Chèo tạ đơn)', muscle: 'Cơ xô (Lats), Lưng giữa', type: 'Compound', defaultSets: 3, defaultReps: '10-12/bên', defaultRest: 45, cue: 'Giữ lưng thẳng song song sàn, kéo tạ theo đường vòng cung sát sườn về phía hông.', svgType: 'back_lats', anatomy: { view: 'back', primary: ['lats'], secondary: ['biceps', 'shoulders'] } },
            { id: 'straight_arm_pulldown', cat: 'back', name: 'Straight Arm Pulldown / DB Pullover', muscle: 'Cô lập Cơ xô (Lats) & Mở rộng lồng ngực', type: 'Isolation', defaultSets: 3, defaultReps: '12-15', defaultRest: 60, cue: 'Giữ khuỷu tay hơi cong cố định, dùng cơ xô ép thẳng cánh tay xuống sát đùi.', svgType: 'back_lats', anatomy: { view: 'back', primary: ['lats'], secondary: ['triceps', 'core'] } },
            { id: 'back_extension', cat: 'back', name: 'Hyperextension / Back Extension (Ghế 45 độ)', muscle: 'Lưng dưới (Erector Spinae), Cơ mông', type: 'Isolation', defaultSets: 3, defaultReps: '15-20', defaultRest: 60, cue: 'Gập tại khớp hông, cuộn nhẹ lưng trên và siết chặt mông khi nâng thân người lên.', svgType: 'back_full', anatomy: { view: 'back', primary: ['glutes', 'lats'], secondary: ['hamstrings'] } },
            { id: 'trx_y_pull', cat: 'back', name: 'TRX Ring Y Pull / Inverted Row / Scapular Pull', muscle: 'Lưng trên, Bả vai, Cơ xoay vai', type: 'Isolation', defaultSets: 3, defaultReps: '15', defaultRest: 45, cue: 'Kích hoạt nhóm cơ giữ ổn định xương bả vai, cải thiện tư thế gù lưng.', svgType: 'back_mid', anatomy: { view: 'back', primary: ['shoulders', 'lats'], secondary: ['biceps'] } },
            { id: 'db_bench_press', cat: 'chest', name: 'Dumbbell Bench Press / Seated Chest Press Machine', muscle: 'Ngực giữa, Tay sau, Vai trước', type: 'Compound', defaultSets: 4, defaultReps: '8-12', defaultRest: 75, cue: 'Hạ tạ mở rộng lồng ngực với cùi chỏ khép góc 45 độ an toàn cho khớp vai.', svgType: 'chest_mid', rmRef: 'bench', rmRatio: 0.35, anatomy: { view: 'front', primary: ['chest'], secondary: ['shoulders', 'triceps'] } },
            { id: 'push_up', cat: 'chest', name: 'Push-Ups / Drop-set Push-Ups (Hít đất)', muscle: 'Ngực, Tay sau, Core', type: 'Compound', defaultSets: 3, defaultReps: 'Failure', defaultRest: 60, cue: 'Giữ thân người thẳng như tấm ván từ đầu tới gót chân, hạ ngực sát sàn.', svgType: 'chest_mid', anatomy: { view: 'front', primary: ['chest'], secondary: ['triceps', 'shoulders', 'core'] } },
            { id: 'arnold_press', cat: 'shoulders', name: 'Seated DB Shoulder Press / Arnold Press / Z-Press', muscle: 'Vai trước, Vai giữa, Tay sau', type: 'Compound', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Ngồi thẳng lưng hoặc quỳ gối, đẩy tạ qua đầu có kiểm soát, không ưỡn võng thắt lưng.', svgType: 'shoulders_front', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['triceps', 'core'] } },
            { id: 'landmine_press', cat: 'shoulders', name: 'Landmine Press / Trap-3 Raise / Upright Row', muscle: 'Vai trước, Vai giữa, Cầu vai dưới (Trap 3)', type: 'Compound', defaultSets: 3, defaultReps: '12-15', defaultRest: 45, cue: 'Đẩy thanh đòn theo góc chéo tự nhiên giúp giảm áp lực cọ xát khớp vai.', svgType: 'shoulders_front', anatomy: { view: 'front', primary: ['shoulders'], secondary: ['chest', 'triceps'] } },
            { id: 'skull_crusher', cat: 'arms', name: 'EZ-Bar / Incline DB Skull Crushers (Tay sau)', muscle: 'Đầu dài & Đầu ngoài cơ Tay sau (Triceps)', type: 'Isolation', defaultSets: 3, defaultReps: '8-12', defaultRest: 60, cue: 'Cố định cánh tay vuông góc, hạ tạ về phía trán hoặc sau đầu rồi duỗi mạnh.', svgType: 'arms_triceps', anatomy: { view: 'back', primary: ['triceps'], secondary: ['shoulders'] } },
            { id: 'preacher_curl', cat: 'arms', name: 'EZ-Bar / Machine Preacher Curl (Cuốn tay trước ghế Scott)', muscle: 'Đầu ngắn cơ Tay trước (Biceps Peak)', type: 'Isolation', defaultSets: 3, defaultReps: '10-12', defaultRest: 60, cue: 'Tì chặt bắp tay trên đệm nghiêng, cuốn tạ hết biên độ và hạ chậm 3-4 giây.', svgType: 'arms_biceps', anatomy: { view: 'front', primary: ['biceps'], secondary: [] } },
            { id: 'farmer_walk_core', cat: 'arms', name: 'KB Farmer Walk / Suitcase DL / Pallof Press / Dead Bug', muscle: 'Toàn bộ Core chống xoay, Cẳng tay, Khung chậu', type: 'Isolation', defaultSets: 3, defaultReps: '40-60m / 15 reps', defaultRest: 45, cue: 'Gồng cứng thành bụng 360 độ, giữ cột sống và khung chậu cân bằng tuyệt đối.', svgType: 'core_abs', anatomy: { view: 'front', primary: ['core'], secondary: ['shoulders', 'quads'] } }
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
                        { id: 'hack_squat', name: 'Hack Squat / Pendulum Squat (Squat máy an toàn cột sống)', muscle: 'Đùi trước (Quads)', sets: 3, reps: '8-10', note: 'Phì đại cơ đùi', rest: 90, tempo: '3-0-1-0', rir: '1 RIR' },
                        { id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat (Chùng chân một bên)', muscle: 'Đùi trước, Mông', sets: 3, reps: '10/chân', note: 'Cân bằng đơn bên', rest: 90, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'leg_extension', name: 'Seated Leg Extension (Máy đá đùi trước cô lập)', muscle: 'Đùi trước (Quadriceps)', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Standing Calf Raise (Nhón bắp chân)', muscle: 'Bắp chân (Calves)', sets: 3, reps: '15-20', note: 'Giãn sâu gót', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
                        { id: 'hanging_leg_raise', name: 'Hanging Leg Raise (Treo người nâng chân)', muscle: 'Cơ bụng (Core)', sets: 3, reps: '12-15', note: 'Khóa chặt xương chậu', rest: 60, tempo: '2-1-1-1', rir: '2 RIR' }
                    ]},
                    day_2: { title: 'Buổi 2: Heavy Bench Press (5/3/1 Wave) & Phụ Trợ Ngực / Tay Sau', items: [
                        { id: 'bench_press', name: 'Barbell Bench Press (Đẩy ngực ngang đòn)', muscle: 'Ngực giữa, Vai trước, Tay sau', sets: 4, reps: '5-5-5-3', note: '5/3/1 Wave • RPE 8.5', rest: 120, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'incline_db_bench', name: 'Incline Dumbbell Bench Press (Đẩy ngực dốc lên tạ đơn)', muscle: 'Ngực trên', sets: 3, reps: '8-10', note: 'Mở rộng lồng ngực', rest: 90, tempo: '3-1-1-0', rir: '1-2 RIR' },
                        { id: 'chest_dips', name: 'Chest Dips (Xà kép tập ngực)', muscle: 'Ngực dưới, Tay sau', sets: 3, reps: '8-12', note: 'Đổ người 30 độ', rest: 90, tempo: '2-1-1-0', rir: '1 RIR' },
                        { id: 'pec_deck_fly', name: 'Pec Deck Machine Fly (Máy ép ngực cô lập)', muscle: 'Cô lập Ngực giữa', sets: 3, reps: '12-15', note: 'Ép sát cùi chỏ', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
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
                        { id: 'reverse_pec_deck', name: 'Reverse Pec Deck / Rear Delt Fly (Ép ngực ngược)', muscle: 'Vai sau (Rear Delts)', sets: 3, reps: '12-15', note: 'Dày vai sau 3D', rest: 60, tempo: '2-1-1-1', rir: '1 RIR' },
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
                        { id: 'cardio_treadmill', name: 'Đi bộ dốc Incline Walking (Cardio Zone 2)', muscle: 'Tim mạch, Đốt mỡ thừa', sets: 1, reps: '20 phút', note: 'Dốc 8-10%, Tốc độ 4.5km/h', rest: 0, tempo: 'N/A', rir: 'RPE 5' }
                    ]}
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
                        { id: 'hack_squat', name: 'Hack Squat / Pendulum Squat (Squat máy an toàn)', muscle: 'Đùi trước (Quads)', sets: 3, reps: '8-10', note: 'Căng đùi sâu', rest: 90, tempo: '3-0-1-0', rir: '1 RIR' },
                        { id: 'sissy_squat', name: 'Bodyweight Sissy Squat', muscle: 'Kéo căng Đùi trước', sets: 3, reps: '12-15', note: 'Burnout đùi trước', rest: 60, tempo: '3-1-1-0', rir: '1 RIR' },
                        { id: 'calf_raise', name: 'Seated Calf Raises (Nhón bắp chuối ngồi)', muscle: 'Bắp chân (Calves)', sets: 3, reps: '10-12', note: 'Nhón đỉnh giữ 2s', rest: 60, tempo: '2-2-1-1', rir: '1 RIR' }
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
                        { id: 'hip_abduction', name: 'Hip Abduction Machine (Máy mở mông nhỡ)', muscle: 'Cơ mông nhỡ', sets: 3, reps: '15-20', note: 'Làm đầy hõm mông', rest: 45 },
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
                        { id: 'hip_adduction', name: 'Hip Adduction Machine (Máy ép đùi trong)', muscle: 'Đùi trong, Khớp háng', sets: 3, reps: '15-20', note: 'RPE 8', rest: 45 },
                        { id: 'glute_bridge_frog', name: 'Dumbbell Glute Bridge / Frog Pumps', muscle: 'Cơ mông lớn', sets: 3, reps: '20-25', note: 'RPE 9', rest: 60 }
                    ]},
                    thu: { title: 'Nghỉ ngơi phục hồi (Rest Day)', items: [] },
                    fri: { title: 'Ngày 4: Cơ Ngực, Độ dày Lưng cân bằng & Core', items: [
                        { id: 'db_bench_press', name: 'Seated Chest Press Machine / DB Press', muscle: 'Cơ ngực', sets: 3, reps: '8-10', note: 'RPE 8-9', rest: 90 },
                        { id: 'incline_db_press', name: 'Incline Dumbbell Press', muscle: 'Ngực trên', sets: 3, reps: '10-12', note: 'RPE 8', rest: 75 },
                        { id: 'pendlay_row', name: 'Chest-Supported Row (Tì ngực kéo lưng)', muscle: 'Lưng giữa', sets: 3, reps: '12-15', note: 'RPE 8-9', rest: 75 },
                        { id: 'db_pullover', name: 'Dumbbell Pullover (Mở lồng ngực & Xô)', muscle: 'Xô, Ngực', sets: 3, reps: '12', note: 'RPE 8', rest: 60 },
                        { id: 'pallof_press', name: 'Cable Pallof Press (Đẩy cáp siết eo chống xoay)', muscle: 'Core chống xoay', sets: 3, reps: '12/bên', note: 'Eo thon gọn', rest: 45 }
                    ]},
                    sat: { title: 'Ngày 5: Cô lập & Bơm Mông Cực Đại (Glute Pump)', items: [
                        { id: 'kas_glute_bridge', name: 'Kas Glute Bridge (Cầu mông biên độ ngắn)', muscle: 'Cơ mông lớn', sets: 3, reps: '12-15', note: 'Siết đỉnh 2s', rest: 60 },
                        { id: 'glute_kickback', name: 'Cable Glute Kickback (Đá mông cáp 45 độ)', muscle: 'Cơ mông trên & mông nhỡ', sets: 3, reps: '15-20/chân', note: 'RPE 9', rest: 45 },
                        { id: 'hip_abduction', name: 'Hip Abduction Machine (Máy banh mông nhỡ)', muscle: 'Mông nhỡ', sets: 3, reps: '20-25', note: 'RPE 9.5', rest: 45 },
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
                        { id: 'pec_deck_fly', name: 'Pec Deck Machine Fly (Ép ngực máy)', muscle: 'Ngực giữa', sets: 3, reps: '12-15', note: 'RPE 8', rest: 60 },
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
                        { id: 'hip_abduction', name: 'Hip Abduction Machine', muscle: 'Cơ mông nhỡ', sets: 3, reps: '15-20', note: 'RPE 8.5', rest: 45 },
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
                        { id: 'hip_abduction', name: 'Hip Abduction Machine', muscle: 'Cơ mông nhỡ', sets: 3, reps: '15-20', note: 'RPE 8.5', rest: 45 }
                    ]},
                    thu: { title: 'Day 4: Lưng Xô, Vai & Sumo Squat', items: [
                        { id: 'barbell_row', name: 'BB Bent Over Row', muscle: 'Lưng giữa, Xô', sets: 3, reps: '10', note: 'RPE 8', rest: 90 },
                        { id: 'sumo_deadlift', name: 'DB Sumo Squat / Sumo Deadlift', muscle: 'Mông, Đùi trong', sets: 3, reps: '12-15', note: 'RPE 8', rest: 75 },
                        { id: 'db_shoulder_press', name: 'Seated DB Shoulder Press', muscle: 'Vai trước, Vai giữa', sets: 3, reps: '10-12', note: 'RPE 8', rest: 60 },
                        { id: 'lateral_raise', name: 'Dumbbell Lateral Raise', muscle: 'Vai giữa', sets: 3, reps: '15', note: 'RPE 7.5', rest: 60 },
                        { id: 'hip_adduction', name: 'Hip Adduction Machine (Máy ép đùi trong)', muscle: 'Đùi trong', sets: 3, reps: '15-20', note: 'RPE 8', rest: 45 }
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
                        { id: 'pec_deck_fly', name: 'Pec Deck Machine Fly', muscle: 'Cô lập Ngực giữa', sets: 3, reps: '12-15', note: 'Giữ đỉnh 1s', rest: 60 },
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
                        { id: 'cardio_treadmill', name: 'C. Incline Treadmill Walk (Cardio Zone 2)', muscle: 'Tim mạch, Đốt mỡ', sets: 1, reps: '15 phút', note: 'Dốc 8-10%', rest: 0 }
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
                        { id: 'hip_abduction', name: 'Hip Abduction Machine (Máy mở mông nhỡ)', muscle: 'Mông nhỡ', sets: 3, reps: '15-20', note: 'RPE 8', rest: 45 },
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
            }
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

        const FULL_APP_TRANSLATIONS = {"🏠 Hôm Nay": "🏠 Today", "🥗 Dinh Dưỡng": "🥗 Nutrition", "🩺 Chấn Thương": "🩺 Injuries", "🏋️ Lịch Tập": "🏋️ Workout", "📈 Tiến Độ": "📈 Progress", "⚙️ Cài Đặt": "⚙️ Settings", "📊 Quản Trị PT": "📊 PT Analytics", "Hôm Nay": "Today", "Dinh Dưỡng": "Nutrition", "Chấn Thương": "Injuries", "Lịch Tập": "Workout", "Tiến Độ": "Progress", "Cài Đặt": "Settings", "Quản Trị PT": "PT Analytics", "Thêm": "More", "Tiến độ": "Progress", "7 Bảng": "7 Panels", "Copy Zalo": "Copy Zalo", "Đồng bộ": "Sync", "🧰 Menu": "🧰 Menu", "👤 Học viên:": "👤 Client:", "💾 Lưu": "💾 Save", "🧹 Mới": "🧹 New", "🗑️ Xóa": "🗑️ Delete", "🔥 Chế độ Đang tập (Gym)": "🔥 Gym Focus Mode", "📸 Thẻ Check-in": "📸 Check-in Card", "🌐 Ngôn ngữ / Language": "🌐 Language (EN / VI)", "🌙 Giao diện Sáng / Tối": "🌙 Light / Dark Mode", "📊 Xuất file Excel (.csv)": "📊 Export Excel (.csv)", "🖨️ In Phiếu Học viên (PDF)": "🖨️ Print Client Sheet (PDF)", "📥 Sao lưu JSON": "📥 Backup JSON", "📤 Khôi phục JSON": "📤 Restore JSON", "🗂️ Kho dữ liệu": "🗂️ Data Vault", "🚪 Đăng xuất": "🚪 Log Out", "☰ Danh Mục Mở Rộng": "☰ Extended Menu", "Chọn nhanh bằng một tay trên điện thoại": "Quick one-handed mobile navigation", "Sàng lọc bệnh lý, giới hạn RPE & đổi bài tập an toàn": "Screen injuries, cap RPE & swap exercises safely", "Sàng lọc bệnh lý, giới hạn RPE &amp; đổi bài tập an toàn": "Screen injuries, cap RPE &amp; swap exercises safely", "Đồng bộ Cloud Firebase, Phân quyền & Nhật ký Audit": "Firebase Cloud sync, permissions & audit logs", "Đồng bộ Cloud Firebase, Phân quyền &amp; Nhật ký Audit": "Firebase Cloud sync, permissions &amp; audit logs", "Ca dạy hôm nay, Roster học viên, Doanh thu & BI Analytics": "Today sessions, client roster, revenue & BI analytics", "Ca dạy hôm nay, Roster học viên, Doanh thu &amp; BI Analytics": "Today sessions, client roster, revenue &amp; BI analytics", "Hệ Thống Huấn Luyện PT Cá Nhân Hóa": "Personalized PT Coaching System", "Đăng nhập để xem thực đơn & lịch tập hôm nay": "Sign in to view your meal & workout schedule today", "Đăng nhập để xem thực đơn &amp; lịch tập hôm nay": "Sign in to view your meal &amp; workout schedule today", "Tên đăng nhập (hoặc Email)": "Username (or Email)", "Mật khẩu": "Password", "🔐 Đăng Nhập Vào Ứng Dụng": "🔐 Sign In to Application", "Sai tên đăng nhập hoặc mật khẩu. Vui lòng thử lại!": "Invalid username or password. Please try again!", "Đường dẫn Cloud Endpoint (Firebase / Google Script):": "Cloud Endpoint URL (Firebase / Google Script):", "Tải dữ liệu từ Cloud": "Pull Data from Cloud", "Dán URL Firebase hoặc Google Script do PT cung cấp để tự động tải tài khoản & giáo án về điện thoại:": "Paste Firebase or Google Script URL from PT to automatically sync account & plan to your phone:", "Dán URL Firebase hoặc Google Script do PT cung cấp để tự động tải tài khoản &amp; giáo án về điện thoại:": "Paste Firebase or Google Script URL from PT to automatically sync account &amp; plan to your phone:", "1.1 Chỉ số TDEE": "1.1 Body &amp; TDEE", "1.2 Mục tiêu Macro": "1.2 Macro Targets", "1.3 Chọn Thực phẩm": "1.3 Food Builder", "1.4 Thực đơn Bữa": "1.4 Meal Plan", "2.1 Sàng lọc": "2.1 Screening", "2.2 Ghi chú & RPE": "2.2 Clinical & RPE", "2.2 Ghi chú &amp; RPE": "2.2 Clinical &amp; RPE", "2.3 Bài cần lưu ý": "2.3 Flagged Exercises", "3.1 Lịch tập": "3.1 Schedule", "3.2 Tính 1RM": "3.2 1RM Calc", "3.3 Volume Tuần": "3.3 Volume Radar", "3.4 Lịch sử & PR": "3.4 History & PR", "3.4 Lịch sử &amp; PR": "3.4 History &amp; PR", "3.5 Thư viện": "3.5 Library", "4.1 Check-in": "4.1 Check-in", "4.2 Cân nặng": "4.2 Weight Chart", "4.3 Số đo 3 vòng": "4.3 Measurements", "4.4 Chi phí 7 ngày": "4.4 7-Day Cost", "4.5 Đơn giá": "4.5 Unit Prices", "5.1 Đồng bộ Cloud": "5.1 Cloud Sync", "5.2 Phân quyền": "5.2 Permissions", "5.3 Tài khoản": "5.3 Accounts", "5.4 Nhật ký": "5.4 Audit Logs", "6.1 Điều hành & Ca dạy": "6.1 Command & Agenda", "6.1 Điều hành &amp; Ca dạy": "6.1 Command &amp; Agenda", "6.2 Vòng đời Gói": "6.2 Package Lifecycle", "6.3 Tài chính & Burn": "6.3 Finance & Burn", "6.3 Tài chính &amp; Burn": "6.3 Finance &amp; Burn", "6.4 Ma trận Kỷ luật": "6.4 Adherence Matrix", "6.5 Bảng vàng PR": "6.5 PR Leaderboard", "6.6 Radar Sức khỏe": "6.6 Health Watch", "6.7 Live Feed": "6.7 Live Feed", "Chỉ số TDEE": "Body &amp; TDEE", "Mục tiêu Macro": "Macro Targets", "Chọn Thực phẩm": "Food Builder", "Thực đơn Bữa": "Meal Plan", "Sàng lọc": "Screening", "Ghi chú & RPE": "Clinical & RPE", "Ghi chú &amp; RPE": "Clinical &amp; RPE", "Bài cần lưu ý": "Flagged Exercises", "Lịch tập": "Schedule", "Tính 1RM": "1RM Calc", "Volume Tuần": "Volume Radar", "Lịch sử & PR": "History & PR", "Lịch sử &amp; PR": "History &amp; PR", "Thư viện": "Library", "Check-in": "Check-in", "Cân nặng": "Weight", "Cân nặng (kg)": "Weight (kg)", "Cân nặng (kg) *": "Weight (kg) *", "Cân nặng mục tiêu": "Target Weight", "Cân nặng mục tiêu (kg)": "Target Weight (kg)", "Chiều cao": "Height", "Chiều cao (cm)": "Height (cm)", "Chiều cao (cm) *": "Height (cm) *", "Số đo 3 vòng": "Measurements", "Chi phí 7 ngày": "7-Day Cost", "Đơn giá": "Unit Prices", "Đồng bộ Cloud": "Cloud Sync", "Phân quyền": "Permissions", "Tài khoản": "Accounts", "Nhật ký": "Audit Logs", "Điều hành & Ca dạy": "Command & Agenda", "Điều hành &amp; Ca dạy": "Command &amp; Agenda", "Vòng đời Gói": "Package Lifecycle", "Tài chính & Burn": "Finance & Burn", "Tài chính &amp; Burn": "Finance &amp; Burn", "Ma trận Kỷ luật": "Adherence Matrix", "Bảng vàng PR": "PR Leaderboard", "Radar Sức khỏe": "Health Watch", "Live Feed": "Live Feed", "Giới tính": "Gender", "Giới tính sinh học *": "Biological Sex *", "Nam": "Male", "Nữ": "Female", "Tuổi": "Age", "Tuổi (năm)": "Age (years)", "Mục tiêu": "Goal", "Mục tiêu Calo": "Calorie Goal", "Mức độ vận động": "Activity Level", "Loại ngày": "Day Type", "Loại ngày tập": "Training Day Type", "Đạm / kg thể trọng": "Protein / kg bodyweight", "Chất béo / kg thể trọng": "Fat / kg bodyweight", "Số bữa ăn": "Number of Meals", "Số bữa ăn trong ngày": "Meals per day", "Nguồn đạm chính 1": "Primary Protein 1", "Nguồn đạm chính 2": "Primary Protein 2", "Tỷ lệ chia đạm": "Protein Split Ratio", "Chọn nguồn Đạm (Protein)": "Select Protein Sources", "Chọn nguồn Tinh bột (Carbs)": "Select Carb Sources", "Chọn nguồn Rau củ & Chất xơ": "Select Veggie & Fiber Sources", "Chọn nguồn Rau củ &amp; Chất xơ": "Select Veggie &amp; Fiber Sources", "Chọn nguồn Chất béo (Fats)": "Select Fat Sources", "Thứ 2": "Monday", "Thứ 3": "Tuesday", "Thứ 4": "Wednesday", "Thứ 5": "Thursday", "Thứ 6": "Friday", "Thứ 7": "Saturday", "Chủ Nhật": "Sunday", "Lưu": "Save", "Lưu nhanh": "Quick Save", "💾 Lưu nhanh": "💾 Quick Save", "Đã lưu": "Saved", "Đã tự động lưu": "Auto-saved", "Đang lưu...": "Saving...", "Làm mới": "Refresh", "Đóng": "Close", "Đóng ✕": "Close ✕", "Hủy": "Cancel", "Hủy bỏ": "Cancel", "Xác nhận": "Confirm", "Áp dụng": "Apply", "Tải lại": "Reload", "Quay lại": "Back", "Tiếp tục": "Continue", "Hoàn tất": "Complete", "Cập nhật": "Update", "Chi tiết": "Details", "Tìm kiếm": "Search", "Tất cả": "All", "Thêm bài tập": "Add Exercise", "Lịch mẫu": "Templates", "Xóa trắng form": "Reset form", "Đồng bộ & Làm mới": "Sync & Refresh", "Đồng bộ &amp; Làm mới": "Sync &amp; Refresh", "Thêm ca dạy hôm nay": "Add Today Slot", "➕ Thêm ca dạy hôm nay": "➕ Add Today Slot", "📋 Khảo sát đầu vào": "📋 Intake Survey", "ⓘ Giải thích thuật ngữ": "ⓘ Glossary", "✨ Giao diện Học viên Tinh gọn": "✨ Lean Client Experience", "🕒 Tự động": "🕒 Auto", "🌅 Sáng/Trưa": "🌅 Morning/Noon", "🌇 Chiều/Tối": "🌇 Evening/Night", "Tự động": "Auto", "Sáng/Trưa": "Morning/Noon", "Chiều/Tối": "Evening/Night", "💧 +1 Cốc": "💧 +1 Glass", "🔥 Bắt đầu buổi tập hôm nay": "🔥 Start Today&#x27;s Workout", "Tích chọn bữa ăn đã hoàn thành:": "Check off completed meals:", "Mục tiêu hôm nay": "Today&#x27;s Targets", "Lộ trình ăn uống & tập luyện cá nhân hóa": "Personalized nutrition & workout roadmap", "Lộ trình ăn uống &amp; tập luyện cá nhân hóa": "Personalized nutrition &amp; workout roadmap", "Cần nạp": "Remaining", "Đã hoàn thành": "Completed", "Đã uống": "Water Consumed", "Cốc nước": "Glasses of water", "Bảng Đối Chiếu Sai Lệch Dữ Liệu (Cloud vs. Máy Cục Bộ)": "Data Discrepancy Reconciliation Table (Cloud vs. Local)", "⚖️ Bảng Đối Chiếu Sai Lệch Dữ Liệu (Cloud vs. Máy Cục Bộ)": "⚖️ Data Discrepancy Reconciliation Table (Cloud vs. Local)", "Phát hiện sự chênh lệch giữa dữ liệu trên Cloud Database và dữ liệu đang lưu trên thiết bị. Vui lòng chọn dữ liệu cần đồng bộ:": "Discrepancy detected between Cloud Database and device storage. Please select data to sync:", "Dữ liệu Cloud Database": "Cloud Database Data", "☁️ Dữ liệu Cloud Database": "☁️ Cloud Database Data", "Dữ liệu Trên Máy (Local)": "Local Machine Data", "💻 Dữ liệu Trên Máy (Local)": "💻 Local Machine Data", "Mức Độ Sai Lệch": "Discrepancy Status", "⚠️ Mức Độ Sai Lệch": "⚠️ Discrepancy Status", "Bảng Đối Chiếu Chi Tiết Từng Hạng Mục & Hồ Sơ": "Detailed Item & Profile Comparison Table", "Bảng Đối Chiếu Chi Tiết Từng Hạng Mục &amp; Hồ Sơ": "Detailed Item &amp; Profile Comparison Table", "📋 Bảng Đối Chiếu Chi Tiết Từng Hạng Mục & Hồ Sơ": "📋 Detailed Item & Profile Comparison Table", "📋 Bảng Đối Chiếu Chi Tiết Từng Hạng Mục &amp; Hồ Sơ": "📋 Detailed Item &amp; Profile Comparison Table", "Hạng mục / Hồ sơ": "Item / Profile", "Đánh giá Sai lệch & Đề xuất": "Discrepancy Assessment & Proposal", "Đánh giá Sai lệch &amp; Đề xuất": "Discrepancy Assessment &amp; Proposal", "Bỏ qua (Giữ nguyên hiện tại)": "Skip (Keep Current Data)", "❌ Bỏ qua (Giữ nguyên hiện tại)": "❌ Skip (Keep Current Data)", "Sử dụng dữ liệu Cloud (Kéo về máy)": "Use Cloud Data (Pull to Local)", "☁️ Sử dụng dữ liệu Cloud (Kéo về máy)": "☁️ Use Cloud Data (Pull to Local)", "Sử dụng dữ liệu Trên Máy (Đẩy lên Cloud)": "Use Local Data (Push to Cloud)", "💻 Sử dụng dữ liệu Trên Máy (Đẩy lên Cloud)": "💻 Use Local Data (Push to Cloud)", "Hợp nhất thông minh 2 chiều (Khuyên dùng)": "Smart 2-Way Merge (Recommended)", "🔀 Hợp nhất thông minh 2 chiều (Khuyên dùng)": "🔀 Smart 2-Way Merge (Recommended)", "Chỉ có trên Máy": "Local Only", "Chỉ có trên Cloud": "Cloud Only", "Cloud mới hơn Máy": "Cloud Newer", "Máy mới hơn Cloud": "Local Newer", "Lệch nội dung": "Content Diverged", "Đối chiếu Cloud & Máy": "Reconcile Cloud & Local", "Đối chiếu Cloud &amp; Máy": "Reconcile Cloud &amp; Local", "⚖️ Đối chiếu Cloud & Máy": "⚖️ Reconcile Cloud & Local", "⚖️ Đối chiếu Cloud &amp; Máy": "⚖️ Reconcile Cloud &amp; Local", "Không có mục sai lệch nào. Dữ liệu đang khớp hoàn toàn!": "No discrepancies found. Data is completely synchronized!", "Phát hiện sự chênh lệch giữa hai nguồn dữ liệu.": "Discrepancy detected between the two data sources.", "Macro & Workout Pro v11.0 - Cloud Sync & Phân Quyền Bảo Mật": "Macro & Workout Pro v11.0 - Cloud Sync & Phân Quyền Bảo Mật", "Macro &amp; Workout Pro v11.0 - Cloud Sync &amp; Phân Quyền Bảo Mật": "Macro &amp; Workout Pro v11.0 - Cloud Sync &amp; Phân Quyền Bảo Mật", "Đăng Nhập Hệ Thống": "Đăng Nhập Hệ Thống", "Huấn luyện Thể hình, Dinh dưỡng Đa lượng & Theo dõi Từ xa": "Huấn luyện Thể hình, Dinh dưỡng Đa lượng & Theo dõi Từ xa", "Huấn luyện Thể hình, Dinh dưỡng Đa lượng &amp; Theo dõi Từ xa": "Huấn luyện Thể hình, Dinh dưỡng Đa lượng &amp; Theo dõi Từ xa", "Tài khoản (ID)": "Tài khoản (ID)", "☁️ Cấu hình Mã kết nối Đám mây (Firebase / Google Sheets)": "☁️ Cấu hình Mã kết nối Đám mây (Firebase / Google Sheets)", "Hoặc nạp tệp dữ liệu (.json) trực tiếp từ thiết bị:": "Hoặc nạp tệp dữ liệu (.json) trực tiếp từ thiết bị:", "📤 Nạp file Data (.json)": "📤 Nạp file Data (.json)", "Cài Đặt App Macro & Workout": "Cài Đặt App Macro & Workout", "Cài Đặt App Macro &amp; Workout": "Cài Đặt App Macro &amp; Workout", "Mở toàn màn hình như App Store & dùng offline 100% khi mất mạng ở phòng gym!": "Mở toàn màn hình như App Store & dùng offline 100% khi mất mạng ở phòng gym!", "Mở toàn màn hình như App Store &amp; dùng offline 100% khi mất mạng ở phòng gym!": "Mở toàn màn hình như App Store &amp; dùng offline 100% khi mất mạng ở phòng gym!", "🍎 Hướng dẫn cài đặt trên iPhone / iPad": "🍎 Hướng dẫn cài đặt trên iPhone / iPad", "Mở trang web này bằng trình duyệt": "Mở trang web này bằng trình duyệt", "trên thiết bị iOS của bạn.": "trên thiết bị iOS của bạn.", "Nhấn vào biểu tượng": "Nhấn vào biểu tượng", "Chia sẻ (Share ⎋)": "Chia sẻ (Share ⎋)", "ở thanh công cụ phía dưới màn hình Safari.": "ở thanh công cụ phía dưới màn hình Safari.", "Cuộn xuống và chọn mục": "Cuộn xuống và chọn mục", "\"Thêm vào Màn hình chính\" (Add to Home Screen ➕)": "\"Thêm vào Màn hình chính\" (Add to Home Screen ➕)", "&quot;Thêm vào Màn hình chính&quot; (Add to Home Screen ➕)": "&quot;Thêm vào Màn hình chính&quot; (Add to Home Screen ➕)", "Nhấn": "Nhấn", "Thêm (Add)": "Thêm (Add)", "ở góc trên bên phải là ứng dụng sẽ xuất hiện ngoài màn hình chính như app native!": "ở góc trên bên phải là ứng dụng sẽ xuất hiện ngoài màn hình chính như app native!", "☁️ Chưa kết nối": "☁️ Chưa kết nối", "Tiếng Việt": "Tiếng Việt", "🎟️ Gói Coaching: 18/24 buổi": "🎟️ Gói Coaching: 18/24 sessions", "Đã TT": "Đã TT", "📋 Copy tin nhắn nhắc gia hạn Zalo": "📋 Copy tin nhắn nhắc gia hạn Zalo", "-- Chọn học viên đã lưu --": "-- Chọn clients đã lưu --", "🎟️ Quản lý Gói Coaching 1-1 & Điểm danh tự động": "🎟️ Quản lý Gói Coaching 1-1 & Điểm danh tự động", "🎟️ Quản lý Gói Coaching 1-1 &amp; Điểm danh tự động": "🎟️ Quản lý Gói Coaching 1-1 &amp; Điểm danh tự động", "(Còn 6 buổi)": "(Còn 6 sessions)", "Đã tập (Buổi)": "Đã tập (Buổi)", "Tổng gói (Buổi)": "Tổng gói (Buổi)", "Ngày bắt đầu": "Ngày bắt đầu", "Hạn sử dụng": "Hạn sử dụng", "Thanh toán": "Thanh toán", "✅ Đã thanh toán": "✅ Đã thanh toán", "⏳ Trả góp / Cọc": "⏳ Trả góp / Cọc", "⚠️ Chưa thanh toán": "⚠️ Chưa thanh toán", "Nhật ký điểm danh (": "Nhật ký điểm danh (", "ngày):": "ngày):", "* Tự động cộng +1 buổi (tối đa 1 lần/ngày) khi bấm \"💾 Lưu buổi tập\"": "* Tự động cộng +1 sessions (tối đa 1 reps/ngày) khi bấm \"💾 Lưu sessions tập\"", "* Tự động cộng +1 buổi (tối đa 1 lần/ngày) khi bấm &quot;💾 Lưu buổi tập&quot;": "* Tự động cộng +1 sessions (tối đa 1 reps/ngày) khi bấm &quot;💾 Lưu sessions tập&quot;", "An toàn": "An toàn", "7 ngày": "7 ngày", "0đ": "0đ", "Buổi Sáng / Trưa": "Buổi Sáng / Trưa", "🔬 Mở bảng chỉ số kỹ thuật": "🔬 Mở bảng chỉ số kỹ thuật", "1. Chỉ số & Mục tiêu": "1. Chỉ số & Mục tiêu", "1. Chỉ số &amp; Mục tiêu": "1. Chỉ số &amp; Mục tiêu", "🔒 Chỉ xem": "🔒 Chỉ xem", "Cân nặng hiện tại (kg)": "Cân nặng hiện tại (kg)", "Theo dõi Sinh lý & Chu kỳ Nữ (Luteal Phase)": "Theo dõi Sinh lý & Chu kỳ Nữ (Luteal Phase)", "Theo dõi Sinh lý &amp; Chu kỳ Nữ (Luteal Phase)": "Theo dõi Sinh lý &amp; Chu kỳ Nữ (Luteal Phase)", "Chống báo động giả chững cân do tích nước 1–2kg & bảo vệ khớp": "Chống báo động giả chững cân do tích nước 1–2kg & bảo vệ khớp", "Chống báo động giả chững cân do tích nước 1–2kg &amp; bảo vệ khớp": "Chống báo động giả chững cân do tích nước 1–2kg &amp; bảo vệ khớp", "Đang trong kỳ / Tiền kinh nguyệt": "Đang trong kỳ / Tiền kinh nguyệt", "Chế độ Sinh lý Nữ đang bật:": "Chế độ Sinh lý Nữ đang bật:", "Giai đoạn hoàng thể / kỳ kinh nguyệt thường gây giữ nước tự nhiên (+1 đến 2kg). Hệ thống đã": "Giai đoạn hoàng thể / kỳ kinh nguyệt thường gây giữ nước tự nhiên (+1 đến 2kg). Hệ thống đã", "tắt báo động giả Chững cân (Plateau)": "tắt báo động giả Chững cân (Plateau)", "trên biểu đồ.": "trên biểu đồ.", "Gợi ý Dinh dưỡng & Tập luyện:": "Gợi ý Dinh dưỡng & Tập luyện:", "Gợi ý Dinh dưỡng &amp; Tập luyện:": "Gợi ý Dinh dưỡng &amp; Tập luyện:", "Ưu tiên thực phẩm giàu": "Ưu tiên thực phẩm giàu", "Sắt & Magie": "Sắt & Magie", "Sắt &amp; Magie": "Sắt &amp; Magie", "(thịt bò nạc, cá hồi, rau bina, hạt điều/hạnh nhân, chuối) giảm chuột rút; giữ mức tạ kiểm soát": "(thịt bò nạc, cá hồi, rau bina, hạt điều/hạnh nhân, chuối) giảm chuột rút; giữ mức tạ kiểm soát", "thay vì ép phá kỷ lục PR tuần này.": "thay vì ép phá kỷ lục PR tuần này.", "Trống = Công thức Mifflin-St Jeor": "Trống = Công thức Mifflin-St Jeor", "💪 Khối lượng nạc (LBM": "💪 Khối lượng nạc (LBM", "💧 Mỡ:": "💧 Mỡ:", "📏 Đo Cổ - Eo - Mông (US Navy)": "📏 Đo Cổ - Eo - Mông (US Navy)", "▼ Mở thước đo": "▼ Mở thước đo", "Nhập số đo vòng Cổ, Eo (ngang rốn) và Mông (nếu là Nữ) bằng cm để tự động tính % Body Fat:": "Nhập số đo vòng Cổ, Eo (ngang rốn) và Mông (nếu là Nữ) bằng cm để tự động tính % Body Fat:", "Vòng Cổ (cm)": "Vòng Cổ (cm)", "Vòng Eo (cm)": "Vòng Eo (cm)", "Vòng Mông (Nữ)": "Vòng Mông (Nữ)", "Ước tính US Navy:": "Ước tính US Navy:", "🎯 Cân nặng mục tiêu (kg)": "🎯 Cân nặng mục tiêu (kg)", "Dự báo thời gian hoàn thành": "Dự báo thời gian hoàn thành", "Ít vận động (Làm văn phòng, ít tập)": "Ít vận động (Làm văn phòng, ít tập)", "Vận động nhẹ (Tập 1-3 buổi/tuần)": "Vận động nhẹ (Tập 1-3 sessions/tuần)", "Vận động vừa (Tập 3-5 buổi/tuần)": "Vận động vừa (Tập 3-5 sessions/tuần)", "Năng động (Tập nặng 6-7 buổi/tuần)": "Năng động (Tập nặng 6-7 sessions/tuần)", "Cường độ rất cao (Tập nặng + Lao động)": "Cường độ rất cao (Tập nặng + Lao động)", "Siết cơ / Giảm mỡ nhanh (-500 kcal/ngày)": "Siết cơ / Giảm mỡ nhanh (-500 kcal/ngày)", "Giảm mỡ tiêu chuẩn (-300 kcal/ngày)": "Giảm mỡ tiêu chuẩn (-300 kcal/ngày)", "Giữ cân / Recomp (+0 kcal)": "Giữ cân / Recomp (+0 kcal)", "Tăng cơ nạc / Lean Bulk (+300 kcal/ngày)": "Tăng cơ nạc / Lean Bulk (+300 kcal/ngày)", "Xả cơ / Tăng cân nhanh (+500 kcal/ngày)": "Xả cơ / Tăng cân nhanh (+500 kcal/ngày)", "Chế độ ngày tập (Carb Cycling)": "Chế độ ngày tập (Carb Cycling)", "Tiêu chuẩn (Cân bằng)": "Tiêu chuẩn (Cân bằng)", "Ngày tập nặng (+150 kcal / Tăng Carb)": "Ngày tập nặng (+150 kcal / Tăng Carb)", "Ngày nghỉ (-150 kcal / Giảm Carb)": "Ngày nghỉ (-150 kcal / Giảm Carb)", "-150 kcal Tinh bột": "-150 kcal Tinh bột", "↺ Đặt lại": "↺ Đặt lại", "2. Tỷ lệ Macro": "2. Tỷ lệ Macro", "g/kg cân nặng": "g/kg weight", "Protein (Đạm):": "Protein (Đạm):", "Khuyến nghị: 1.6 - 2.5g": "Khuyến nghị: 1.6 - 2.5g", "Fat (Chất béo):": "Fat (Chất béo):", "Khuyến nghị: 0.6 - 1.2g": "Khuyến nghị: 0.6 - 1.2g", "Lưu ý Dạ dày (từ Tab 2):": "Lưu ý Dạ dày (từ Tab 2):", "💧 Lượng nước khuyến nghị:": "💧 Lượng nước khuyến nghị:", "Lít/ngày": "Lít/ngày", "🥤 Tiến độ uống nước (": "🥤 Tiến độ uống nước (", "250ml/cốc": "250ml/cốc", "0 / 2.8 Lít (0/11 cốc)": "0 / 2.8 Lít (0/11 cốc)", "Năng lượng & Macro Mục tiêu": "Năng lượng & Macro Mục tiêu", "Năng lượng &amp; Macro Mục tiêu": "Năng lượng &amp; Macro Mục tiêu", "Trao đổi chất": "Trao đổi chất", "TDEE (Tổng tiêu hao)": "TDEE (Tổng tiêu hao)", "Calo Mục tiêu": "Calo Mục tiêu", "Protein (Đạm)": "Protein (Đạm)", "Carbs (Tinh bột)": "Carbs (Tinh bột)", "Fat (Béo)": "Fat (Béo)", "Chất xơ": "Chất xơ", "Rau củ": "Rau củ", "g rau/ngày": "g rau/ngày", "3. Chọn Thực phẩm & Quy đổi Sống ⇄ Chín": "3. Chọn Thực phẩm & Quy đổi Sống ⇄ Chín", "3. Chọn Thực phẩm &amp; Quy đổi Sống ⇄ Chín": "3. Chọn Thực phẩm &amp; Quy đổi Sống ⇄ Chín", "Tự động quy đổi khối lượng Sống & Chín, hỗ trợ đổi món tương đương & ước lượng Bàn tay / Chén bát": "Tự động quy đổi khối lượng Sống & Chín, hỗ trợ đổi món tương đương & ước lượng Bàn tay / Chén bát", "Tự động quy đổi khối lượng Sống &amp; Chín, hỗ trợ đổi món tương đương &amp; ước lượng Bàn tay / Chén bát": "Tự động quy đổi khối lượng Sống &amp; Chín, hỗ trợ đổi món tương đương &amp; ước lượng Bàn tay / Chén bát", "+ Tự thêm món ăn": "+ Tự thêm món ăn", "Số bữa:": "Số bữa:", "3 bữa/ngày": "3 bữa/ngày", "4 bữa/ngày": "4 bữa/ngày", "5 bữa/ngày": "5 bữa/ngày", "Trung bình mỗi bữa (": "Trung bình mỗi bữa (", "bữa/ngày):": "bữa/ngày):", "g Đạm": "g Đạm", "g Tinh bột": "g Tinh bột", "g Béo": "g Béo", "🍜 Cứu Nguy Ăn Ngoài (Hôm nay lỡ ăn Phở, Cơm tấm, Trà sữa, Tiệc...)": "🍜 Cứu Nguy Ăn Ngoài (Hôm nay lỡ ăn Phở, Cơm tấm, Trà sữa, Tiệc...)", "Đang bù trừ": "Đang bù trừ", "Bấm để chọn món ăn ngoài": "Bấm để chọn món ăn ngoài", "tự động trừ Calo & Macro đã nạp": "tự động trừ Calo & Macro đã nạp", "tự động trừ Calo &amp; Macro đã nạp": "tự động trừ Calo &amp; Macro đã nạp", "và": "và", "co gọn định lượng Ức gà / Cơm trắng": "co gọn định lượng Ức gà / Cơm trắng", "🎯 Bữa ăn ngoài / Bị lố:": "🎯 Bữa ăn ngoài / Bị lố:", "🌙 Tối nay đi tiệc / Nhậu (Dành bụng: Cắt Carb/Fat bữa Sáng & Trưa)": "🌙 Tối nay đi tiệc / Nhậu (Dành bụng: Cắt Carb/Fat bữa Sáng & Trưa)", "🌙 Tối nay đi tiệc / Nhậu (Dành bụng: Cắt Carb/Fat bữa Sáng &amp; Trưa)": "🌙 Tối nay đi tiệc / Nhậu (Dành bụng: Cắt Carb/Fat bữa Sáng &amp; Trưa)", "☀️ Trưa nay liên hoan / Tiếp khách (Cắt Carb/Fat bữa Sáng & Tối)": "☀️ Trưa nay liên hoan / Tiếp khách (Cắt Carb/Fat bữa Sáng & Tối)", "☀️ Trưa nay liên hoan / Tiếp khách (Cắt Carb/Fat bữa Sáng &amp; Tối)": "☀️ Trưa nay liên hoan / Tiếp khách (Cắt Carb/Fat bữa Sáng &amp; Tối)", "⚖️ Bù trừ đều vào tất cả các bữa trong ngày": "⚖️ Bù trừ đều vào tất cả các bữa trong ngày", "Món ăn ngoài 1 (hoặc Combo nhậu/tiệc):": "Món ăn ngoài 1 (hoặc Combo nhậu/tiệc):", "-- Không ăn ngoài (0 kcal) --": "-- Không ăn ngoài (0 kcal) --", "Món 2 / Đồ uống kèm:": "Món 2 / Đồ uống kèm:", "-- Không thêm món thứ 2 (0 kcal) --": "-- Không thêm món thứ 2 (0 kcal) --", "🥩 Đạm": "🥩 Đạm", "🥦 Rau & Béo": "🥦 Rau & Béo", "🥦 Rau &amp; Béo": "🥦 Rau &amp; Béo", "🥩 A. Nguồn Protein (Đạm)": "🥩 A. Nguồn Protein (Đạm)", "Mục tiêu:": "Mục tiêu:", "g Đạm/ngày": "g Đạm/ngày", "Trứng nguyên quả (0 = Không)": "Trứng nguyên quả (0 = Không)", "Lòng trắng trứng (0 = Không)": "Lòng trắng trứng (0 = Không)", "Whey Protein (0 = Không)": "Whey Protein (0 = Không)", "Đậu phụ / Sữa chua Hy Lạp": "Đậu phụ / Sữa chua Hy Lạp", "-- Không có (0g) --": "-- Không có (0g) --", "150g Đậu phụ trắng (12g P)": "150g Đậu phụ trắng (12g P)", "300g Đậu phụ trắng (24g P)": "300g Đậu phụ trắng (24g P)", "100g Sữa chua Hy Lạp (10g P)": "100g Sữa chua Hy Lạp (10g P)", "Đạm tươi sống 1 (": "Đạm tươi sống 1 (", "🔄 Đổi món": "🔄 Đổi món", "Ức gà phi-lê (23g P / 100g)": "Ức gà phi-lê (23g P / 100g)", "Má đùi gà lọc xương (20g P / 100g)": "Má đùi gà lọc xương (20g P / 100g)", "Thịt thăn/mông lợn nạc (21g P / 100g)": "Thịt thăn/mông lợn nạc (21g P / 100g)", "Thịt bắp/thăn bò (21g P / 100g)": "Thịt bắp/thăn bò (21g P / 100g)", "Cá rô phi / Cá basa phi-lê (20g P / 100g)": "Cá rô phi / Cá basa phi-lê (20g P / 100g)", "Cá hồi phi-lê (20g P / 100g)": "Cá hồi phi-lê (20g P / 100g)", "Tôm bóc nõn tươi (19g P / 100g)": "Tôm bóc nõn tươi (19g P / 100g)", "Ức vịt lọc da (22g P / 100g)": "Ức vịt lọc da (22g P / 100g)", "Mực tươi / Bạch tuộc (18g P / 100g)": "Mực tươi / Bạch tuộc (18g P / 100g)", "Cá ngừ ngâm nước (24g P / 100g)": "Cá ngừ ngâm nước (24g P / 100g)", "Tỷ lệ 1 / 2": "Tỷ lệ 1 / 2", "Đạm tươi sống 2 (": "Đạm tươi sống 2 (", "-- Không có (Chỉ ăn Nguồn 1) --": "-- Không có (Chỉ ăn Nguồn 1) --", "👉 Nguồn 1:": "👉 Nguồn 1:", "g sống": "g sống", "Ức gà": "Ức gà", "⚖️ Cân khi chín: ~": "⚖️ Cân khi chín: ~", "0g chín": "0g chín", "👉 Nguồn 2:": "👉 Nguồn 2:", "Thịt lợn nạc": "Thịt lợn nạc", "🔄 Bảng đổi món Đạm tương đương (Cùng lượng Protein)": "🔄 Bảng đổi món Đạm tương đương (Cùng lượng Protein)", "🍚 B. Nguồn Tinh Bột": "🍚 B. Nguồn Tinh Bột", "Tinh bột 1 (Chính - 70%)": "Tinh bột 1 (Chính - 70%)", "Cơm trắng nấu chín (28g C/100g)": "Cơm trắng nấu chín (28g C/100g)", "Cơm gạo lứt chín (23g C/100g)": "Cơm gạo lứt chín (23g C/100g)", "Bún / Phở tươi (25g C/100g)": "Bún / Phở tươi (25g C/100g)", "Bánh phở / Hủ tiếu (26g C/100g)": "Bánh phở / Hủ tiếu (26g C/100g)", "Khoai lang luộc (20g C/100g)": "Khoai lang luộc (20g C/100g)", "Yến mạch cán dẹt khô (66g C/100g)": "Yến mạch cán dẹt khô (66g C/100g)", "Tinh bột 2 (Phụ - 30%)": "Tinh bột 2 (Phụ - 30%)", "Chuối tiêu chín (23g C/100g)": "Chuối tiêu chín (23g C/100g)", "Bánh mì nguyên cám (45g C/100g)": "Bánh mì nguyên cám (45g C/100g)", "Ngô ngọt / Bắp luộc (19g C/100g)": "Ngô ngọt / Bắp luộc (19g C/100g)", "Khoai tây luộc/đút lò (17g C/100g)": "Khoai tây luộc/đút lò (17g C/100g)", "Cơm trắng": "Cơm trắng", "⚖️ Quy đổi: ~0g gạo khô": "⚖️ Quy đổi: ~0g gạo khô", "⚖️ Quy đổi: ~0g khoai sống": "⚖️ Quy đổi: ~0g khoai sống", "🥦 C. Nguồn Rau Củ": "🥦 C. Nguồn Rau Củ", "Không ăn rau (0g)": "Không ăn rau (0g)", "300g rau/ngày": "300g rau/ngày", "400g rau/ngày": "400g rau/ngày", "500g rau/ngày": "500g rau/ngày", "600g rau/ngày": "600g rau/ngày", "Rau củ 1": "Rau củ 1", "Bông cải xanh / Súp lơ (2.6g Xơ/100g)": "Bông cải xanh / Súp lơ (2.6g Xơ/100g)", "Cải ngọt / Cải thìa (1.5g Xơ/100g)": "Cải ngọt / Cải thìa (1.5g Xơ/100g)", "Rau muống (2.1g Xơ/100g)": "Rau muống (2.1g Xơ/100g)", "Bắp cải trắng/tím (2.5g Xơ/100g)": "Bắp cải trắng/tím (2.5g Xơ/100g)", "Rau củ 2": "Rau củ 2", "-- Không có (Chỉ ăn Rau 1) --": "-- Không có (Chỉ ăn Rau 1) --", "Dưa chuột / Cà chua (1.0g Xơ/100g)": "Dưa chuột / Cà chua (1.0g Xơ/100g)", "Nấm đùi gà / Kim châm (2.0g Xơ/100g)": "Nấm đùi gà / Kim châm (2.0g Xơ/100g)", "Bắp cải luộc/salad (2.5g Xơ/100g)": "Bắp cải luộc/salad (2.5g Xơ/100g)", "👉 Chuẩn bị:": "👉 Chuẩn bị:", "Bông cải": "Bông cải", "Dưa chuột": "Dưa chuột", "Cung cấp ~": "Cung cấp ~", "g chất xơ.": "g chất xơ.", "🥑 D. Chất béo bổ sung:": "🥑 D. Chất béo bổ sung:", "Đã trừ": "Đã trừ", "g Fat tự nhiên. Cần thêm": "g Fat tự nhiên. Cần thêm", "Bổ sung Dầu oliu / Hạt chia / Hạt điều": "Bổ sung Dầu oliu / Hạt chia / Hạt điều", "-- Không bổ sung thêm (0đ) --": "-- Không bổ sung thêm (0đ) --", "4. Thực Đơn Chi Tiết Từng Bữa": "4. Thực Đơn Chi Tiết Từng Bữa", "Tự động ưu tiên Tinh bột & Đạm quanh giờ tập • Hỗ trợ quy đổi Bàn tay & Bát ăn cơm không cần cân tiểu ly": "Tự động ưu tiên Tinh bột & Đạm quanh giờ tập • Hỗ trợ quy đổi Bàn tay & Bát ăn cơm không cần cân tiểu ly", "Tự động ưu tiên Tinh bột &amp; Đạm quanh giờ tập • Hỗ trợ quy đổi Bàn tay &amp; Bát ăn cơm không cần cân tiểu ly": "Tự động ưu tiên Tinh bột &amp; Đạm quanh giờ tập • Hỗ trợ quy đổi Bàn tay &amp; Bát ăn cơm không cần cân tiểu ly", "⚖️ Đơn vị: Gram chuẩn ⇄ ✋ Ước lượng Bàn tay / Chén bát": "⚖️ Đơn vị: Gram chuẩn ⇄ ✋ Ước lượng Bàn tay / Chén bát", "🏋️ Tập Chiều (16h - 19h)": "🏋️ Tập Chiều (16h - 19h)", "🌅 Tập Sáng (6h - 9h)": "🌅 Tập Sáng (6h - 9h)", "🌙 Tập Tối (19h - 21h)": "🌙 Tập Tối (19h - 21h)", "⚖️ Chia đều các bữa / Ngày nghỉ": "⚖️ Chia đều các bữa / Ngày nghỉ", "Copy Thực đơn": "Copy Thực đơn", "In Phiếu A4": "In Phiếu A4", "Chế độ \"Nấu Ăn Chung Cả Gia Đình\" (Family Meal Multiplier)": "Chế độ \"Nấu Ăn Chung Cả Gia Đình\" (Family Meal Multiplier)", "Chế độ &quot;Nấu Ăn Chung Cả Gia Đình&quot; (Family Meal Multiplier)": "Chế độ &quot;Nấu Ăn Chung Cả Gia Đình&quot; (Family Meal Multiplier)", "Đang tắt (Khẩu phần cá nhân)": "Đang tắt (Khẩu phần cá nhân)", "Nấu chung 1 nồi thịt luộc/rang nhạt hoặc cá hấp với cả nhà — App sẽ chỉ rõ bạn cần gắp mấy miếng / mấy lạng chín ra bát riêng!": "Nấu chung 1 nồi thịt luộc/rang nhạt hoặc cá hấp với cả nhà — App sẽ chỉ rõ bạn cần gắp mấy miếng / mấy lạng chín ra bát riêng!", "Số người ăn:": "Số người ăn:", "👨‍👩‍👦 2 người": "👨‍👩‍👦 2 người", "👨‍👩‍👦 3 người": "👨‍👩‍👦 3 người", "👨‍👩‍👧‍👦 4 người (Chuẩn)": "👨‍👩‍👧‍👦 4 người (Chuẩn)", "👨‍👩‍👧‍👦 5 người": "👨‍👩‍👧‍👦 5 người", "👨‍👩‍👧‍👦 6 người": "👨‍👩‍👧‍👦 6 người", "✋ Chế độ Không Cần Cân Tiểu Ly": "✋ Chế độ Không Cần Cân Tiểu Ly", "Mẹo ước lượng nhanh bằng Bàn tay & Bát ăn cơm gia đình:": "Mẹo ước lượng nhanh bằng Bàn tay & Bát ăn cơm gia đình:", "Mẹo ước lượng nhanh bằng Bàn tay &amp; Bát ăn cơm gia đình:": "Mẹo ước lượng nhanh bằng Bàn tay &amp; Bát ăn cơm gia đình:", "🥩 Thịt / Cá (Đạm)": "🥩 Thịt / Cá (Đạm)", "1 lòng bàn tay": "1 lòng bàn tay", "(dày cỡ bộ bài) ≈": "(dày cỡ bộ bài) ≈", "100g thịt chín": "100g thịt chín", "🍚 Cơm / Bún (Tinh bột)": "🍚 Cơm / Bún (Tinh bột)", "1 lưng bát ăn cơm": "1 lưng bát ăn cơm", "gia đình ≈": "gia đình ≈", "130g cơm chín": "130g cơm chín", "🥦 Rau củ quả": "🥦 Rau củ quả", "1 nắm tay đầy": "1 nắm tay đầy", "100g rau củ": "100g rau củ", "🥑 Chất béo tốt": "🥑 Chất béo tốt", "1 muỗng canh / 1 đốt ngón cái": "1 muỗng canh / 1 đốt ngón cái", "10g dầu/hạt": "10g dầu/hạt", "Tiến Độ Tuân Thủ Dinh Dưỡng Hôm Nay:": "Tiến Độ Tuân Thủ Dinh Dưỡng Hôm Nay:", "0/4 bữa": "0/4 bữa", "🩺 Sàng Lọc Chấn Thương & Giới Hạn RPE": "🩺 Sàng Lọc Chấn Thương & Giới Hạn RPE", "🩺 Sàng Lọc Chấn Thương &amp; Giới Hạn RPE": "🩺 Sàng Lọc Chấn Thương &amp; Giới Hạn RPE", "Đánh dấu tình trạng của học viên để tự động hạ trần RPE và Báo Đỏ (🚨) các bài tập rủi ro": "Đánh dấu tình trạng của clients để tự động hạ trần RPE và Báo Đỏ (🚨) các exercises rủi ro", "📝 Ghi chú lâm sàng & Chỉ định PT:": "📝 Ghi chú lâm sàng & Chỉ định PT:", "📝 Ghi chú lâm sàng &amp; Chỉ định PT:": "📝 Ghi chú lâm sàng &amp; Chỉ định PT:", "🎯 Ngưỡng RPE Đề Xuất:": "🎯 Ngưỡng RPE Đề Xuất:", "RPE 8 - 9 (Tiêu chuẩn)": "RPE 8 - 9 (Tiêu chuẩn)", "Tự động giới hạn trần RPE và gợi ý đổi bài tập thay thế an toàn.": "Tự động giới hạn trần RPE và gợi ý đổi exercises thay thế an toàn.", "📋 Bài tập cần lưu ý theo hồ sơ hiện tại:": "📋 Bài tập cần lưu ý theo hồ sơ hiện tại:", "Khối Lượng Tập Luyện Tuần (Sets / Nhóm cơ)": "Khối Lượng Tập Luyện Tuần (Sets / Nhóm cơ)", "10-16 Sets (Tối ưu)": "10-16 Sets (Tối ưu)", "17-22 Sets (Cận MRV": "17-22 Sets (Cận MRV", ">22 Sets (Quá tải)": ">22 Sets (Quá tải)", "&gt;22 Sets (Quá tải)": "&gt;22 Sets (Quá tải)", "Tổng tuần: 0 Sets": "Tổng tuần: 0 Sets", "🚨 CẢNH BÁO QUÁ TẢI (> 22 SETS/TUẦN)!": "🚨 CẢNH BÁO QUÁ TẢI (> 22 SETS/TUẦN)!", "🚨 CẢNH BÁO QUÁ TẢI (&gt; 22 SETS/TUẦN)!": "🚨 CẢNH BÁO QUÁ TẢI (&gt; 22 SETS/TUẦN)!", "🚨 CẢNH BÁO AN TOÀN TỪ HỒ SƠ CHẤN THƯƠNG": "🚨 CẢNH BÁO AN TOÀN TỪ HỒ SƠ CHẤN THƯƠNG", "⚡ Bảng tính 1RM, Lắp Bánh Tạ & Hiệp Khởi Động": "⚡ Bảng tính 1RM, Lắp Bánh Tạ & Hiệp Khởi Động", "⚡ Bảng tính 1RM, Lắp Bánh Tạ &amp; Hiệp Khởi Động": "⚡ Bảng tính 1RM, Lắp Bánh Tạ &amp; Hiệp Khởi Động", "Tự động điền mức tạ vào lịch tập • Tính số bánh tạ lắp mỗi bên đòn & gợi ý hiệp khởi động": "Tự động điền mức tạ vào workout plan • Tính số bánh tạ lắp mỗi bên đòn & gợi ý sets khởi động", "Tự động điền mức tạ vào lịch tập • Tính số bánh tạ lắp mỗi bên đòn &amp; gợi ý hiệp khởi động": "Tự động điền mức tạ vào workout plan • Tính số bánh tạ lắp mỗi bên đòn &amp; gợi ý sets khởi động", "Mở công cụ tạ": "Mở công cụ tạ", "💿 Tính bánh tạ & Hiệp khởi động": "💿 Tính bánh tạ & Hiệp khởi động", "💿 Tính bánh tạ &amp; Hiệp khởi động": "💿 Tính bánh tạ &amp; Hiệp khởi động", "🏋️ Lịch Tập 7 Ngày & Trợ Lý Sàn Tập": "🏋️ Lịch Tập 7 Ngày & Trợ Lý Sàn Tập", "🏋️ Lịch Tập 7 Ngày &amp; Trợ Lý Sàn Tập": "🏋️ Lịch Tập 7 Ngày &amp; Trợ Lý Sàn Tập", "Hỗ trợ đổi bài khi máy bận (🔀), ghép cặp Superset (🔗), gợi ý tăng tạ Progressive Overload & lưu lịch sử buổi tập": "Hỗ trợ đổi bài khi máy bận (🔀), ghép cặp Superset (🔗), gợi ý tăng tạ Progressive Overload & lưu lịch sử sessions tập", "Hỗ trợ đổi bài khi máy bận (🔀), ghép cặp Superset (🔗), gợi ý tăng tạ Progressive Overload &amp; lưu lịch sử buổi tập": "Hỗ trợ đổi bài khi máy bận (🔀), ghép cặp Superset (🔗), gợi ý tăng tạ Progressive Overload &amp; lưu lịch sử sessions tập", "Mẫu nhanh:": "Mẫu nhanh:", "📂 + 13 Giáo án chuyên sâu theo mục tiêu...": "📂 + 13 Giáo án chuyên sâu theo mục tiêu...", "🏋️ Powerbuilding 5/3/1 (Sức mạnh + Cơ)": "🏋️ Powerbuilding 5/3/1 (Sức mạnh + Cơ)", "🏠 Home Gym (Tạ đơn & Bodyweight)": "🏠 Home Gym (Tạ đơn & Bodyweight)", "🏠 Home Gym (Tạ đơn &amp; Bodyweight)": "🏠 Home Gym (Tạ đơn &amp; Bodyweight)", "🩺 Phục hồi & Sửa dáng (Gù/Võng lưng)": "🩺 Phục hồi & Sửa dáng (Gù/Võng lưng)", "🩺 Phục hồi &amp; Sửa dáng (Gù/Võng lưng)": "🩺 Phục hồi &amp; Sửa dáng (Gù/Võng lưng)", "🔥 Đốt mỡ nhanh MetCon (35p/buổi)": "🔥 Đốt mỡ nhanh MetCon (35p/sessions)", "🏆 FST-7 / CBUM Split (8 buổi - Giữ nguyên)": "🏆 FST-7 / CBUM Split (8 sessions - Giữ nguyên)", "💪 Nam: Tăng cơ Phì đại (5 buổi)": "💪 Nam: Tăng cơ Phì đại (5 sessions)", "⚡ Toàn thân Nâng cao (5 buổi)": "⚡ Toàn thân Nâng cao (5 sessions)", "🔥 Toàn thân & Chân + Cardio (Superset)": "🔥 Toàn thân & Chân + Cardio (Superset)", "🔥 Toàn thân &amp; Chân + Cardio (Superset)": "🔥 Toàn thân &amp; Chân + Cardio (Superset)", "🌱 Nữ: Mới bắt đầu (5 buổi cơ bản)": "🌱 Nữ: Mới bắt đầu (5 sessions cơ bản)", "✨ Nữ: Săn chắc Toàn thân (4 buổi)": "✨ Nữ: Săn chắc Toàn thân (4 sessions)", "🍑 Nữ: Chuyên sâu Mông (Không tập Vai)": "🍑 Nữ: Chuyên sâu Mông (Không tập Vai)", "🍑 Nữ: Tăng cơ Mông - Đùi Volume cao": "🍑 Nữ: Tăng cơ Mông - Đùi Volume cao", "🔥 Nữ: Mông & Siết Eo Core Nâng cao": "🔥 Nữ: Mông & Siết Eo Core Nâng cao", "🔥 Nữ: Mông &amp; Siết Eo Core Nâng cao": "🔥 Nữ: Mông &amp; Siết Eo Core Nâng cao", "Xóa ngày": "Xóa ngày", "🧳 Chế độ Công tác: TẮT": "🧳 Chế độ Công tác: TẮT", "🌿 Tuần Giảm Tải (Deload): TẮT": "🌿 Tuần Giảm Tải (Deload): TẮT", "Chế Độ Đi Công Tác / Khách Sạn / Tại Nhà Đang Bật": "Chế Độ Đi Công Tác / Khách Sạn / Tại Nhà Đang Bật", "Tạ đơn (Dumbbell)": "Tạ đơn (Dumbbell)", "Dây kháng lực": "Dây kháng lực", "Bodyweight tại phòng khách sạn": "Bodyweight tại phòng khách sạn", "Chế Độ Tuần Giảm Tải Phục Hồi CNS & Khớp (RPE 6) Đang Bật": "Chế Độ Tuần Giảm Tải Phục Hồi CNS & Khớp (RPE 6) Đang Bật", "Chế Độ Tuần Giảm Tải Phục Hồi CNS &amp; Khớp (RPE 6) Đang Bật": "Chế Độ Tuần Giảm Tải Phục Hồi CNS &amp; Khớp (RPE 6) Đang Bật", "nhân số hiệp (Sets) với 0.6": "nhân số sets (Sets) với 0.6", "giảm 15% mức tạ gợi ý": "giảm 15% mức tạ gợi ý", "và gắn nhãn": "và gắn nhãn", "trên toàn bộ lịch tập. Cấu trúc gốc của": "trên toàn bộ workout plan. Cấu trúc gốc của", "Biểu Đồ Nhiệt Phục Hồi Cơ Bắp (Dựa trên Tonnage & Volume 48h qua)": "Biểu Đồ Nhiệt Phục Hồi Cơ Bắp (Dựa trên Tonnage & Volume 48h qua)", "Biểu Đồ Nhiệt Phục Hồi Cơ Bắp (Dựa trên Tonnage &amp; Volume 48h qua)": "Biểu Đồ Nhiệt Phục Hồi Cơ Bắp (Dựa trên Tonnage &amp; Volume 48h qua)", "Đỏ: Mỏi cao (<24-48h • Tránh tập nặng)": "Đỏ: Mỏi cao (<24-48h • Tránh tập nặng)", "Đỏ: Mỏi cao (&lt;24-48h • Tránh tập nặng)": "Đỏ: Mỏi cao (&lt;24-48h • Tránh tập nặng)", "Vàng: Đang hồi phục (65%)": "Vàng: Đang hồi phục (65%)", "Xanh: Phục hồi 100% (Sẵn sàng PR)": "Xanh: Phục hồi 100% (Sẵn sàng PR)", "Chỉ số Sẵn sàng Tập luyện Đầu ngày (Bio-Feedback 3 giây)": "Chỉ số Sẵn sàng Tập luyện Đầu ngày (Bio-Feedback 3 giây)", "Sẵn sàng 100% • Tập chuẩn giáo án": "Sẵn sàng 100% • Tập chuẩn giáo án", "Chạm chọn nhanh cảm nhận cơ thể hôm nay để hệ thống tự động điều chỉnh khối lượng (Auto-Regulation)": "Chạm chọn nhanh cảm nhận cơ thể hôm nay để hệ thống tự động điều chỉnh khối lượng (Auto-Regulation)", "💪 Đau cơ (DOMS):": "💪 Đau cơ (DOMS):", "😊 Êm ái": "😊 Êm ái", "😐 Hơi mỏi": "😐 Hơi mỏi", "😣 Đau căng": "😣 Đau căng", "😴 Giấc ngủ:": "😴 Giấc ngủ:", "😴 >7h Sâu": "😴 >7h Sâu", "😴 &gt;7h Sâu": "😴 &gt;7h Sâu", "😵 <5h Thiếu ngủ": "😵 <5h Thiếu ngủ", "😵 &lt;5h Thiếu ngủ": "😵 &lt;5h Thiếu ngủ", "⚡ Năng lượng:": "⚡ Năng lượng:", "⚡ Sung sức": "⚡ Sung sức", "🔋 Vừa phải": "🔋 Vừa phải", "🪫 Mệt rã rời": "🪫 Mệt rã rời", "Phát hiện cơ thể thiếu ngủ / mệt mỏi:": "Phát hiện cơ thể thiếu ngủ / mệt mỏi:", "Hệ thống khuyên bật": "Hệ thống khuyên bật", "Giảm tải 1 buổi (Auto-Regulation)": "Giảm tải 1 sessions (Auto-Regulation)", "📅 Lịch Thứ 2 – CN (Cố định 7 ngày)": "📅 Lịch Thứ 2 – CN (Cố định 7 ngày)", "⇄ Đổi Chế Độ": "⇄ Đổi Chế Độ", "🔄 Lịch Xoay Vòng (Nghỉ không lo mất bài)": "🔄 Lịch Xoay Vòng (Nghỉ không lo mất bài)", "+ Thêm Buổi": "+ Thêm Buổi", "- Bớt Buổi": "- Bớt Buổi", "✕ Đóng": "✕ Đóng", "⋯ Tiện ích": "⋯ Tiện ích", "📈 Gợi ý tăng tạ (Overload)": "📈 Gợi ý tăng tạ (Overload)", "📋 Copy lịch tập gửi Zalo": "📋 Copy workout plan gửi Zalo", "📸 Xuất Thẻ ảnh Check-in": "📸 Xuất Thẻ ảnh Check-in", "🖨️ In Phiếu Lịch Tập A4": "🖨️ In Phiếu Lịch Tập A4", "🔄 Reset tích hiệp ngày này": "🔄 Reset tích sets ngày này", "Thứ tự": "Thứ tự", "Bài tập, Đổi bài máy bận & Nhật ký Hiệp (Progressive Overload)": "Bài tập, Đổi bài máy bận & Nhật ký Hiệp (Progressive Overload)", "Bài tập, Đổi bài máy bận &amp; Nhật ký Hiệp (Progressive Overload)": "Bài tập, Đổi bài máy bận &amp; Nhật ký Hiệp (Progressive Overload)", "Nhóm cơ": "Nhóm cơ", "Mức tạ / Kỹ thuật (RPE)": "Mức tạ / Kỹ thuật (RPE)", "Nghỉ (s)": "Nghỉ (s)", "Xóa": "Xóa", "Ngực": "Ngực", "Lưng - Xô": "Lưng - Xô", "Chân - Mông": "Chân - Mông", "Nhật Ký Buổi Tập Đã Lưu & Kỷ Lục Mức Tạ (PRs)": "Nhật Ký Buổi Tập Đã Lưu & Kỷ Lục Mức Tạ (PRs)", "Nhật Ký Buổi Tập Đã Lưu &amp; Kỷ Lục Mức Tạ (PRs)": "Nhật Ký Buổi Tập Đã Lưu &amp; Kỷ Lục Mức Tạ (PRs)", "Theo dõi tổng khối lượng tạ đã nâng (Tonnage), đối chiếu mức tạ buổi trước và gợi ý tăng tải": "Theo dõi tổng khối lượng tạ đã nâng (Tonnage), đối chiếu mức tạ sessions trước và gợi ý tăng tải", "0 buổi đã lưu": "0 sessions đã lưu", "Tổng số buổi đã hoàn thành": "Tổng số sessions đã hoàn thành", "0 buổi": "0 sessions", "Tổng sản lượng tạ (Tonnage tích lũy)": "Tổng sản lượng tạ (Tonnage tích lũy)", "Số bài tập đã ghi nhận Kỷ lục (PR)": "Số exercises đã ghi nhận Kỷ lục (PR)", "0 bài tập": "0 exercises", "🏆 Kỷ lục Mức tạ & Biểu đồ tiến bộ theo từng bài (Bấm \"📈 Xem biểu đồ tiến bộ\"):": "🏆 Kỷ lục Mức tạ & Biểu đồ tiến bộ theo từng bài (Bấm \"📈 Xem biểu đồ tiến bộ\"):", "🏆 Kỷ lục Mức tạ &amp; Biểu đồ tiến bộ theo từng bài (Bấm &quot;📈 Xem biểu đồ tiến bộ&quot;):": "🏆 Kỷ lục Mức tạ &amp; Biểu đồ tiến bộ theo từng bài (Bấm &quot;📈 Xem biểu đồ tiến bộ&quot;):", "📜 Lịch sử các buổi tập gần đây:": "📜 Lịch sử các sessions tập gần đây:", "🗑️ Xóa lịch sử tập": "🗑️ Xóa lịch sử tập", "📚 Thư Viện Bài Tập Chuẩn Y Khoa (": "📚 Thư Viện Bài Tập Chuẩn Y Khoa (", "Bài Tập Thực Chiến, Tempo & RIR)": "Bài Tập Thực Chiến, Tempo & RIR)", "Bài Tập Thực Chiến, Tempo &amp; RIR)": "Bài Tập Thực Chiến, Tempo &amp; RIR)", "Chạm để mở danh sách": "Chạm để mở danh sách", "bài tập phân loại theo nhóm cơ và thêm nhanh vào lịch tập": "exercises phân loại theo nhóm cơ và thêm nhanh vào workout plan", "Mở thư viện (": "Mở thư viện (", "Tất cả (": "Tất cả (", "🚨 Bài Báo Đỏ": "🚨 Bài Báo Đỏ", "📈 Biểu Đồ Cân Nặng & Xu Hướng Thực (Moving Average)": "📈 Biểu Đồ Cân Nặng & Xu Hướng Thực (Moving Average)", "📈 Biểu Đồ Cân Nặng &amp; Xu Hướng Thực (Moving Average)": "📈 Biểu Đồ Cân Nặng &amp; Xu Hướng Thực (Moving Average)", "Loại bỏ nhiễu tích nước hàng ngày bằng đường Trung bình trượt & tự động đánh giá tốc độ tiến độ": "Loại bỏ nhiễu tích nước hàng ngày bằng đường Trung bình trượt & tự động đánh giá tốc độ tiến độ", "Loại bỏ nhiễu tích nước hàng ngày bằng đường Trung bình trượt &amp; tự động đánh giá tốc độ tiến độ": "Loại bỏ nhiễu tích nước hàng ngày bằng đường Trung bình trượt &amp; tự động đánh giá tốc độ tiến độ", "Xóa tất cả": "Xóa tất cả", "Xu hướng Trung bình trượt": "Xu hướng Trung bình trượt", "👆 Chạm chỉnh nhanh từ mốc gần nhất (": "👆 Chạm chỉnh nhanh từ mốc gần nhất (", "Lịch sử cân gần nhất (So sánh chênh lệch):": "Lịch sử cân gần nhất (So sánh chênh lệch):", "Tổng thay đổi: 0.0 kg": "Tổng thay đổi: 0.0 kg", "💰 Chi phí Thực phẩm & Danh sách Đi chợ 7 Ngày": "💰 Chi phí Thực phẩm & Danh sách Đi chợ 7 Ngày", "💰 Chi phí Thực phẩm &amp; Danh sách Đi chợ 7 Ngày": "💰 Chi phí Thực phẩm &amp; Danh sách Đi chợ 7 Ngày", "Tổng hợp khối lượng thực phẩm sống cần mua cho cả tuần": "Tổng hợp khối lượng thực phẩm sống cần mua cho cả tuần", "Chi phí / Ngày": "Chi phí / Ngày", "đ": "đ", "đ / bữa": "đ / bữa", "Chi phí / Tuần (7 ngày)": "Chi phí / Tuần (7 ngày)", "Ngân sách tuần": "Ngân sách tuần", "Chi phí / Tháng (30 ngày)": "Chi phí / Tháng (30 ngày)", "Ngân sách tháng": "Ngân sách tháng", "Nhóm": "Nhóm", "Thực phẩm (1 ngày)": "Thực phẩm (1 ngày)", "Đi chợ 7 ngày": "Đi chợ 7 ngày", "Thành tiền/ngày": "Thành tiền/ngày", "🏷️ Bảng sửa đơn giá thực phẩm (VNĐ)": "🏷️ Bảng sửa unit price thực phẩm (VNĐ)", "Chạm để điều chỉnh đơn giá thực phẩm theo chợ địa phương": "Chạm để điều chỉnh unit price thực phẩm theo chợ địa phương", "Sửa đơn giá": "Sửa unit price", "📏 Theo Dõi Số Đo 3 Vòng & Chu Vi Cơ": "📏 Theo Dõi Số Đo 3 Vòng & Chu Vi Cơ", "📏 Theo Dõi Số Đo 3 Vòng &amp; Chu Vi Cơ": "📏 Theo Dõi Số Đo 3 Vòng &amp; Chu Vi Cơ", "Đánh giá giảm mỡ bụng & tăng cơ ngay cả khi cân nặng giữ nguyên": "Đánh giá giảm mỡ bụng & tăng cơ ngay cả khi weight giữ nguyên", "Đánh giá giảm mỡ bụng &amp; tăng cơ ngay cả khi cân nặng giữ nguyên": "Đánh giá giảm mỡ bụng &amp; tăng cơ ngay cả khi weight giữ nguyên", "Xóa số đo": "Xóa số đo", "➕ Ghi nhận số đo tuần này (cm):": "➕ Ghi nhận số đo tuần này (cm):", "Mông (cm)": "Mông (cm)", "Ngực (cm)": "Ngực (cm)", "Đùi (cm)": "Đùi (cm)", "👆 Chỉnh nhanh Eo (cm) không cần gõ phím:": "👆 Chỉnh nhanh Eo (cm) không cần gõ phím:", "📸 So Sánh Before ⇄ After & Điểm Tuân Thủ": "📸 So Sánh Before ⇄ After & Điểm Tuân Thủ", "📸 So Sánh Before ⇄ After &amp; Điểm Tuân Thủ": "📸 So Sánh Before ⇄ After &amp; Điểm Tuân Thủ", "Ghép ảnh đối chiếu vóc dáng & xuất báo cáo Check-in tuần gửi PT": "Ghép ảnh đối chiếu vóc dáng & xuất báo cáo Check-in tuần gửi PT", "Ghép ảnh đối chiếu vóc dáng &amp; xuất báo cáo Check-in tuần gửi PT": "Ghép ảnh đối chiếu vóc dáng &amp; xuất báo cáo Check-in tuần gửi PT", "✅ Đánh giá tuân thủ 7 ngày qua:": "✅ Đánh giá tuân thủ 7 ngày qua:", "Điểm: 100% (Xuất sắc)": "Điểm: 100% (Xuất sắc)", "🥗 Ăn đúng Macro & Đạm (±5%)": "🥗 Ăn đúng Macro & Đạm (±5%)", "🥗 Ăn đúng Macro &amp; Đạm (±5%)": "🥗 Ăn đúng Macro &amp; Đạm (±5%)", "🏋️ Tập đủ buổi theo giáo án": "🏋️ Tập đủ sessions theo giáo án", "💧 Uống đủ nước (2.5 - 3.5L)": "💧 Uống đủ nước (2.5 - 3.5L)", "😴 Ngủ ≥ 7h & Đi bộ ≥ 7k bước": "😴 Ngủ ≥ 7h & Đi bộ ≥ 7k bước", "😴 Ngủ ≥ 7h &amp; Đi bộ ≥ 7k bước": "😴 Ngủ ≥ 7h &amp; Đi bộ ≥ 7k bước", "Phản hồi 2 chiều": "Phản hồi 2 chiều", "🖼️ Khung đối chiếu ảnh Before ⇄ After (Lưu trực tiếp trên máy):": "🖼️ Khung đối chiếu ảnh Before ⇄ After (Lưu trực tiếp trên máy):", "BEFORE (Đầu kỳ)": "BEFORE (Đầu kỳ)", "Chạm để chọn ảnh Before": "Chạm để chọn ảnh Before", "AFTER (Hiện tại)": "AFTER (Hiện tại)", "Chạm để chọn ảnh After": "Chạm để chọn ảnh After", "Mỗi học viên chỉ có quyền đọc/ghi đúng nhánh": "Mỗi clients chỉ có quyền đọc/ghi đúng nhánh", "của họ; chỉ UID của Admin mới đọc được toàn bộ.": "của họ; chỉ UID của Admin mới đọc được toàn bộ.", "🔗 Đường dẫn Endpoint Đám mây (Firebase Realtime DB URL):": "🔗 Đường dẫn Endpoint Đám mây (Firebase Realtime DB URL):", "🔐 Firebase Web API Key (Bật xác thực Firebase Authentication & Nhánh": "🔐 Firebase Web API Key (Bật xác thực Firebase Authentication & Nhánh", "🔐 Firebase Web API Key (Bật xác thực Firebase Authentication &amp; Nhánh": "🔐 Firebase Web API Key (Bật xác thực Firebase Authentication &amp; Nhánh", "Chưa nhập API Key": "Chưa nhập API Key", "💡 Quy trình Bảo mật Phân nhánh": "💡 Quy trình Bảo mật Phân nhánh", "1. Trong Firebase Console, vào": "1. Trong Firebase Console, vào", "➔ Bật": "➔ Bật", "2. Dán": "2. Dán", "vào ô bên trái và bấm": "vào ô bên trái và bấm", "Lưu kết nối": "Lưu kết nối", "3. Mỗi học viên sẽ được tạo 1 tài khoản Auth riêng và chỉ đọc/ghi đúng nhánh": "3. Mỗi clients sẽ được tạo 1 accounts Auth riêng và chỉ đọc/ghi đúng nhánh", "của mình.": "của mình.", "📜 Lịch Sử Chỉnh Sửa Dữ Liệu Học Viên": "📜 Lịch Sử Chỉnh Sửa Dữ Liệu Học Viên", "0 bản ghi": "0 bản ghi", "Ghi nhận chi tiết thời gian, người thực hiện (PT hoặc Học viên) và các biến đổi về chỉ số thể trạng, mức tạ 1RM, giáo án và ghi chú.": "Ghi nhận chi tiết thời gian, người thực hiện (PT hoặc Học viên) và các biến đổi về chỉ số thể trạng, mức tạ 1RM, giáo án và ghi chú.", "Lọc theo học viên:": "Lọc theo clients:", "🔍 Tất cả học viên": "🔍 Tất cả clients", "Loại thao tác:": "Loại thao tác:", "Tất cả loại thao tác": "Tất cả loại thao tác", "💾 Lưu hồ sơ học viên": "💾 Lưu hồ sơ clients", "⚡ Lưu nhanh / Auto-save": "⚡ Lưu nhanh / Auto-save", "🏋️ Mức tạ 1RM": "🏋️ Mức tạ 1RM", "📋 Đổi giáo trình / Template": "📋 Đổi giáo trình / Template", "🩺 Chấn thương / Bệnh lý": "🩺 Chấn thương / Bệnh lý", "📝 Khảo sát đầu vào": "📝 Khảo sát đầu vào", "🛡️ Ma Trận Phân Phối Quyền Thành Viên (RBAC)": "🛡️ Ma Trận Phân Phối Quyền Thành Viên (RBAC)", "Khi học viên đăng nhập, các công cụ của Admin đã bị ẩn hoàn toàn. Bạn có thể bật/tắt thêm các quyền chi tiết dưới đây:": "Khi clients đăng nhập, các công cụ của Admin đã bị ẩn hoàn toàn. Bạn có thể bật/tắt thêm các quyền chi tiết dưới đây:", "👥 Quản Lý Tài Khoản Admin & Học Viên": "👥 Quản Lý Tài Khoản Admin & Học Viên", "👥 Quản Lý Tài Khoản Admin &amp; Học Viên": "👥 Quản Lý Tài Khoản Admin &amp; Học Viên", "Tài khoản Admin gốc:": "Tài khoản Admin gốc:", "(Mật khẩu:": "(Mật khẩu:", "). Sau khi tạo tài khoản cho học viên, hệ thống sẽ tự động đẩy lên Cloud.": "). Sau khi tạo accounts cho clients, hệ thống sẽ tự động đẩy lên Cloud.", "+ Tạo tài khoản mới cho Học viên / PT phụ": "+ Tạo accounts mới cho Học viên / PT phụ", "👤 Thành viên (Học viên)": "👤 Thành viên (Học viên)", "👑 Quản trị viên (Admin / PT)": "👑 Quản trị viên (Admin / PT)", "-- Gắn cố định với Hồ sơ Học viên --": "-- Gắn cố định với Hồ sơ Học viên --", "Vai trò": "Vai trò", "Hồ sơ gắn kèm": "Hồ sơ gắn kèm", "Thao tác": "Thao tác", "📊 Trung Tâm Điều Hành & Phân Tích Huấn Luyện (7 Sub-tabs)": "📊 Trung Tâm Điều Hành & Phân Tích Huấn Luyện (7 Sub-tabs)", "📊 Trung Tâm Điều Hành &amp; Phân Tích Huấn Luyện (7 Sub-tabs)": "📊 Trung Tâm Điều Hành &amp; Phân Tích Huấn Luyện (7 Sub-tabs)", "👑 Điều Hành, Ca Dạy Hôm Nay & Bảng Roster Học Viên": "👑 Điều Hành, Ca Dạy Hôm Nay & Bảng Roster Học Viên", "👑 Điều Hành, Ca Dạy Hôm Nay &amp; Bảng Roster Học Viên": "👑 Điều Hành, Ca Dạy Hôm Nay &amp; Bảng Roster Học Viên", "🏋️ Buổi dạy tháng này": "🏋️ Buổi dạy tháng này", "Theo nhật ký điểm danh (attendanceLog)": "Theo nhật ký điểm danh (attendanceLog)", "⏳ Cần gia hạn (≤3 buổi)": "⏳ Cần gia hạn (≤3 sessions)", "Hết hạn trong 7 ngày hoặc ≤ 3 buổi": "Hết hạn trong 7 ngày hoặc ≤ 3 sessions", "👥 Học viên quản lý": "👥 Học viên quản lý", "0 đang tập đều": "0 đang tập đều", "💰 Tỷ lệ hoàn thành phí": "💰 Tỷ lệ hoàn thành phí", "0 đã đóng đủ": "0 đã đóng đủ", "Ca Dạy Hôm Nay (Daily PT Slot Agenda)": "Ca Dạy Hôm Nay (Daily PT Slot Agenda)", "Chạm vào tên học viên trong ca để tự động nạp hồ sơ và mở thẳng lịch tập": "Chạm vào tên clients trong ca để tự động nạp hồ sơ và mở thẳng workout plan", "Bảng Roster Tổng Hợp (Multi-Client Overview)": "Bảng Roster Tổng Hợp (Multi-Client Overview)", "0 học viên": "0 clients", "Tất cả trạng thái": "Tất cả trạng thái", "4 ngày nghỉ)": "4 ngày nghỉ)", "🎟️ Sắp hết buổi (≤3 buổi)": "🎟️ Sắp hết sessions (≤3 sessions)", "🔴 Nghỉ quá 4 ngày": "🔴 Nghỉ quá 4 ngày", "💳 Chưa đóng đủ học phí": "💳 Chưa đóng đủ học phí", "Học viên": "Học viên", "Gói Coaching": "Gói Coaching", "Tập gần nhất": "Tập gần nhất", "Tuân thủ tuần": "Tuân thủ tuần", "Học phí": "Học phí", "Lời dặn Coach": "Lời dặn Coach", "Hành động": "Hành động", "🍩 Quản Trị Gói & Vòng Đời Khách Hàng": "🍩 Quản Trị Gói & Vòng Đời Khách Hàng", "🍩 Quản Trị Gói &amp; Vòng Đời Khách Hàng": "🍩 Quản Trị Gói &amp; Vòng Đời Khách Hàng", "Phân loại Active / Sắp hết (<3 buổi) / Đã hết hạn / Bảo lưu & Khóa App tự động": "Phân loại Active / Sắp hết (<3 sessions) / Đã hết hạn / Bảo lưu & Khóa App tự động", "Phân loại Active / Sắp hết (&lt;3 buổi) / Đã hết hạn / Bảo lưu &amp; Khóa App tự động": "Phân loại Active / Sắp hết (&lt;3 sessions) / Đã hết hạn / Bảo lưu &amp; Khóa App tự động", "🔒 Tự khóa App khi hết buổi": "🔒 Tự khóa App khi hết sessions", "🚨 Danh sách học viên cần gia hạn ngay (≤3 buổi) & Khóa App:": "🚨 Danh sách clients cần gia hạn ngay (≤3 sessions) & Khóa App:", "🚨 Danh sách học viên cần gia hạn ngay (≤3 buổi) &amp; Khóa App:": "🚨 Danh sách clients cần gia hạn ngay (≤3 sessions) &amp; Khóa App:", "👁️ Xem thử màn hình Khóa Gia Hạn": "👁️ Xem thử màn hình Khóa Gia Hạn", "💰 Báo Cáo Tài Chính & Dự Báo Ngày Thu Tiền": "💰 Báo Cáo Tài Chính & Dự Báo Ngày Thu Tiền", "💰 Báo Cáo Tài Chính &amp; Dự Báo Ngày Thu Tiền": "💰 Báo Cáo Tài Chính &amp; Dự Báo Ngày Thu Tiền", "Tổng thu tháng này vs. Công nợ trả góp & Dự báo dòng tiền theo tốc độ tập (Burn Rate)": "Tổng thu tháng này vs. Công nợ trả góp & Dự báo dòng tiền theo tốc độ tập (Burn Rate)", "Tổng thu tháng này vs. Công nợ trả góp &amp; Dự báo dòng tiền theo tốc độ tập (Burn Rate)": "Tổng thu tháng này vs. Công nợ trả góp &amp; Dự báo dòng tiền theo tốc độ tập (Burn Rate)", "🔥 Tốc độ \"Đốt\" buổi (Burn Rate) & Dự báo ngày thu tiền gói mới:": "🔥 Tốc độ \"Đốt\" sessions (Burn Rate) & Dự báo ngày thu tiền gói mới:", "🔥 Tốc độ &quot;Đốt&quot; buổi (Burn Rate) &amp; Dự báo ngày thu tiền gói mới:": "🔥 Tốc độ &quot;Đốt&quot; sessions (Burn Rate) &amp; Dự báo ngày thu tiền gói mới:", "Buổi còn": "Buổi còn", "Dự kiến thu tiền": "Dự kiến thu tiền", "Dòng tiền dự kiến": "Dòng tiền dự kiến", "📅 Ma Trận Tuân Thủ Kỷ Luật Toàn Học Viên (7 Ngày Thứ 2 ➔ CN)": "📅 Ma Trận Tuân Thủ Kỷ Luật Toàn Học Viên (7 Ngày Thứ 2 ➔ CN)", "Nhìn lướt qua để phát hiện ngay ai đang hoàn thành 100% (Xanh), ai ăn lệch Macro (Vàng) và ai nghỉ tập/ăn lố (Đỏ)": "Nhìn lướt qua để phát hiện ngay ai đang hoàn thành 100% (Xanh), ai ăn lệch Macro (Vàng) và ai nghỉ tập/ăn lố (Đỏ)", "🟢 Xanh: Đạt 100% Calo + Lịch tập": "🟢 Xanh: Đạt 100% Calo + Lịch tập", "🟡 Vàng: Có tập • Lệch Macro": "🟡 Vàng: Có tập • Lệch Macro", "🔴 Đỏ: Nghỉ tập / Ăn lố": "🔴 Đỏ: Nghỉ tập / Ăn lố", "Điểm kỷ luật": "Điểm kỷ luật", "Nhắc nhở": "Nhắc nhở", "🏆 Bảng Vàng Vinh Danh Tonnage & Kỷ Lục PR": "🏆 Bảng Vàng Vinh Danh Tonnage & Kỷ Lục PR", "🏆 Bảng Vàng Vinh Danh Tonnage &amp; Kỷ Lục PR": "🏆 Bảng Vàng Vinh Danh Tonnage &amp; Kỷ Lục PR", "Top 3 học viên tổng khối lượng tạ lớn nhất tuần & phá kỷ lục 1RM": "Top 3 clients tổng khối lượng tạ lớn nhất tuần & phá kỷ lục 1RM", "Top 3 học viên tổng khối lượng tạ lớn nhất tuần &amp; phá kỷ lục 1RM": "Top 3 clients tổng khối lượng tạ lớn nhất tuần &amp; phá kỷ lục 1RM", "⚡ Kỷ lục Sức mạnh 1RM (PR Breakers) nổi bật trong tuần:": "⚡ Kỷ lục Sức mạnh 1RM (PR Breakers) nổi bật trong tuần:", "🩺 Radar Sức Khỏe & Báo Động Đỏ Bio-Feedback": "🩺 Radar Sức Khỏe & Báo Động Đỏ Bio-Feedback", "🩺 Radar Sức Khỏe &amp; Báo Động Đỏ Bio-Feedback": "🩺 Radar Sức Khỏe &amp; Báo Động Đỏ Bio-Feedback", "Tự động lọc học viên Thiếu ngủ <5h, DOMS căng thẳng hoặc đau khớp để gửi lời khuyên giảm tải": "Tự động lọc clients Thiếu ngủ <5h, DOMS căng thẳng hoặc đau khớp để gửi lời khuyên giảm tải", "Tự động lọc học viên Thiếu ngủ &lt;5h, DOMS căng thẳng hoặc đau khớp để gửi lời khuyên giảm tải": "Tự động lọc clients Thiếu ngủ &lt;5h, DOMS căng thẳng hoặc đau khớp để gửi lời khuyên giảm tải", "0 Báo động": "0 Báo động", "💬 Tin nhắn Zalo khuyên giảm tải cho Học viên:": "💬 Tin nhắn Zalo khuyên giảm tải cho Học viên:", "📋 Copy & Gửi Zalo": "📋 Copy & Gửi Zalo", "📋 Copy &amp; Gửi Zalo": "📋 Copy &amp; Gửi Zalo", "⚡ Nhật Ký Hoạt Động Thời Gian Thực (Live Sàn Tập & Dinh Dưỡng)": "⚡ Nhật Ký Hoạt Động Thời Gian Thực (Live Sàn Tập & Dinh Dưỡng)", "⚡ Nhật Ký Hoạt Động Thời Gian Thực (Live Sàn Tập &amp; Dinh Dưỡng)": "⚡ Nhật Ký Hoạt Động Thời Gian Thực (Live Sàn Tập &amp; Dinh Dưỡng)", "Theo dõi trực tiếp học viên nào vừa ăn xong bữa, vừa bắt đầu bài Squat hay vừa kết thúc buổi tập mà không cần mở từng hồ sơ": "Theo dõi trực tiếp clients nào vừa ăn xong bữa, vừa bắt đầu bài Squat hay vừa kết thúc sessions tập mà không cần mở từng hồ sơ", "🏋️ Tập luyện": "🏋️ Tập luyện", "🥗 Bữa ăn & Nước": "🥗 Bữa ăn & Nước", "🥗 Bữa ăn &amp; Nước": "🥗 Bữa ăn &amp; Nước", "⚡ + Đẩy sự kiện Live mẫu": "⚡ + Đẩy sự kiện Live mẫu", "📅 Cập nhật:": "📅 Cập nhật:", "👥 Tài khoản:": "👥 Tài khoản:", "Nguồn: IndexedDB + LocalStorage": "Nguồn: IndexedDB + LocalStorage", "0 điểm lệch": "0 điểm lệch", "0 mục": "0 mục", "🗂️ Trung Tâm Quản Lý Lưu & Xóa Dữ Liệu Hiện Có": "🗂️ Trung Tâm Quản Lý Lưu & Xóa Dữ Liệu Hiện Có", "🗂️ Trung Tâm Quản Lý Lưu &amp; Xóa Dữ Liệu Hiện Có": "🗂️ Trung Tâm Quản Lý Lưu &amp; Xóa Dữ Liệu Hiện Có", "Lưu bản ghi hiện tại, nạp lại, xóa từng hồ sơ học viên hoặc dọn sạch bộ nhớ": "Lưu bản ghi hiện tại, nạp lại, xóa từng hồ sơ clients hoặc dọn sạch bộ nhớ", "📌 Dữ liệu đang mở trên màn hình:": "📌 Dữ liệu đang mở trên màn hình:", "Chưa đặt tên hồ sơ": "Chưa đặt tên hồ sơ", "Danh sách Hồ sơ Học viên đã lưu (": "Danh sách Hồ sơ Học viên đã lưu (", "Xác nhận thao tác": "Xác nhận thao tác", "Bạn có chắc chắn muốn thực hiện?": "Bạn có chắc chắn muốn thực hiện?", "Đồng ý Xóa": "Đồng ý Xóa", "Đã lưu dữ liệu thành công!": "Saved dữ liệu thành công!", "Đồng Hồ Nghỉ Giữa Hiệp": "Đồng Hồ Nghỉ Giữa Hiệp", "Đang nghỉ phục hồi ATP...": "Đang nghỉ phục hồi ATP...", "Tạm dừng": "Tạm dừng", "🎥 Thị phạm kỹ thuật & Quỹ đạo (Obsidian Gym Mode)": "🎥 Thị phạm kỹ thuật & Quỹ đạo (Obsidian Gym Mode)", "🎥 Thị phạm kỹ thuật &amp; Quỹ đạo (Obsidian Gym Mode)": "🎥 Thị phạm kỹ thuật &amp; Quỹ đạo (Obsidian Gym Mode)", "Tên bài tập": "Tên exercises", "⚡ Mô phỏng nhịp độ (Tempo) & Quỹ đạo chuẩn (Loop 3s)": "⚡ Mô phỏng nhịp độ (Tempo) & Quỹ đạo chuẩn (Loop 3s)", "⚡ Mô phỏng nhịp độ (Tempo) &amp; Quỹ đạo chuẩn (Loop 3s)": "⚡ Mô phỏng nhịp độ (Tempo) &amp; Quỹ đạo chuẩn (Loop 3s)", "📺 Thu nhỏ Góc màn hình (PIP Mode)": "📺 Thu nhỏ Góc màn hình (PIP Mode)", "▶️ Mở YouTube Shorts (3-5s)": "▶️ Mở YouTube Shorts (3-5s)", "💿 Trợ lý Sàn Tập • Lắp Tạ & Warm-up (Obsidian Mode)": "💿 Trợ lý Sàn Tập • Lắp Tạ & Warm-up (Obsidian Mode)", "💿 Trợ lý Sàn Tập • Lắp Tạ &amp; Warm-up (Obsidian Mode)": "💿 Trợ lý Sàn Tập • Lắp Tạ &amp; Warm-up (Obsidian Mode)", "Tính Bánh Tạ Mỗi Bên & Hiệp Khởi Động": "Tính Bánh Tạ Mỗi Bên & Hiệp Khởi Động", "Tính Bánh Tạ Mỗi Bên &amp; Hiệp Khởi Động": "Tính Bánh Tạ Mỗi Bên &amp; Hiệp Khởi Động", "Giao diện nền tối chống chói mắt dưới đèn trần phòng tập": "Giao diện nền tối chống chói mắt dưới đèn trần phòng tập", "🏋️ Tổng mức tạ mục tiêu (kg):": "🏋️ Tổng mức tạ mục tiêu (kg):", "📏 Trọng lượng thanh đòn / máy:": "📏 Trọng lượng thanh đòn / máy:", "Thanh đòn chuẩn Olympic (20 kg)": "Thanh đòn chuẩn Olympic (20 kg)", "Thanh đòn Nữ / Nhỏ (15 kg)": "Thanh đòn Nữ / Nhỏ (15 kg)", "Thanh đòn EZ / Máy Smith nhẹ (10 kg)": "Thanh đòn EZ / Máy Smith nhẹ (10 kg)", "Máy Plate-Loaded / Không tính đòn (0 kg)": "Máy Plate-Loaded / Không tính đòn (0 kg)", "💿 Cách lắp bánh tạ cho MỖI BÊN đòn:": "💿 Cách lắp bánh tạ cho MỖI BÊN đòn:", "Mỗi bên: 30 kg": "Mỗi bên: 30 kg", "🔥 Lộ trình 4 Hiệp Khởi Động chuẩn (Tránh chấn thương khớp):": "🔥 Lộ trình 4 Hiệp Khởi Động chuẩn (Tránh injury khớp):", "Làm nóng khớp & kích hoạt thần kinh": "Làm nóng khớp & kích hoạt thần kinh", "Làm nóng khớp &amp; kích hoạt thần kinh": "Làm nóng khớp &amp; kích hoạt thần kinh", "Thứ 2 • Push A": "Thứ 2 • Push A", "🔆 Giữ sáng": "🔆 Giữ sáng", "⏱️ Giờ tập:": "⏱️ Giờ tập:", "Tổng nâng:": "Tổng nâng:", "Bài tập 1 / 4": "Bài tập 1 / 4", "Hoàn thành: 0/0 hiệp (0%)": "Hoàn thành: 0/0 sets (0%)", "🎯 Nhóm cơ: Ngực giữa, Vai trước, Tay sau": "🎯 Nhóm cơ: Ngực giữa, Vai trước, Tay sau", "Đồng Hồ Nghỉ Tại Chỗ": "Đồng Hồ Nghỉ Tại Chỗ", "Tự động đếm ngược ngay khi bấm Xong Hiệp": "Tự động đếm ngược ngay khi bấm Xong Hiệp", "-15 giây": "-15 giây", "+15 giây": "+15 giây", "▶️ Bắt đầu": "▶️ Bắt đầu", "⏭️ Bỏ qua": "⏭️ Bỏ qua", "🏋️ Nhập tạ & Tích hoàn thành hiệp:": "🏋️ Nhập tạ & Tích hoàn thành sets:", "🏋️ Nhập tạ &amp; Tích hoàn thành hiệp:": "🏋️ Nhập tạ &amp; Tích hoàn thành sets:", "🎙️ Đang lắng nghe... Hãy nói kiểu: \"60 ký 10 cái\"": "🎙️ Đang lắng nghe... Hãy nói kiểu: \"60 ký 10 cái\"", "🎙️ Đang lắng nghe... Hãy nói kiểu: &quot;60 ký 10 cái&quot;": "🎙️ Đang lắng nghe... Hãy nói kiểu: &quot;60 ký 10 cái&quot;", "Dừng": "Dừng", "Thẻ Đồ Họa Fitness & Tiến Độ": "Thẻ Đồ Họa Fitness & Tiến Độ", "Thẻ Đồ Họa Fitness &amp; Tiến Độ": "Thẻ Đồ Họa Fitness &amp; Tiến Độ", "Chạm 1 nút để lưu ảnh nét cao (PNG) đăng Zalo / Facebook": "Chạm 1 nút để lưu ảnh nét cao (PNG) đăng Zalo / Facebook", "🎨 Chủ đề thẻ:": "🎨 Chủ đề thẻ:", "HỌC VIÊN": "HỌC VIÊN", "🔥 Chuỗi 0 Ngày": "🔥 Chuỗi 0 Ngày", "🎯 MỤC TIÊU NĂNG LƯỢNG": "🎯 MỤC TIÊU NĂNG LƯỢNG", "kcal / ngày": "kcal / ngày", "⚡ TDEE TIÊU HAO": "⚡ TDEE TIÊU HAO", "NƯỚC & XƠ": "NƯỚC & XƠ", "NƯỚC &amp; XƠ": "NƯỚC &amp; XƠ", "~8g xơ": "~8g xơ", "THỨ 2": "THỨ 2", "Push A (Ngực - Vai - Tay sau)": "Push A (Ngực - Vai - Tay sau)", "HOÀN THÀNH": "HOÀN THÀNH", "🔥 Kỷ luật tạo nên Sức mạnh!": "🔥 Kỷ luật tạo nên Sức mạnh!", "Chuẩn cá nhân hóa v11.0": "Chuẩn cá nhân hóa v11.0", "📥 Tải Ảnh Thẻ Đẹp (.PNG)": "📥 Tải Ảnh Thẻ Đẹp (.PNG)", "📲 Chia sẻ ngay (Zalo / FB)": "📲 Chia sẻ ngay (Zalo / FB)", "Cảm nhận độ nặng hiệp tập": "Cảm nhận độ nặng sets tập", "📖 Xem từ điển thuật ngữ Gym": "📖 Xem từ điển thuật ngữ Gym", "Chạm ra ngoài để đóng": "Chạm ra ngoài để đóng", "📖 Cẩm nang Học viên mới": "📖 Cẩm nang Học viên mới", "Giải Thích Thuật Ngữ Gym & Dinh Dưỡng Đời Thường": "Giải Thích Thuật Ngữ Gym & Dinh Dưỡng Đời Thường", "Giải Thích Thuật Ngữ Gym &amp; Dinh Dưỡng Đời Thường": "Giải Thích Thuật Ngữ Gym &amp; Dinh Dưỡng Đời Thường", "Đã hiểu, đóng cửa sổ": "Đã hiểu, đóng cửa sổ", "👤 Học viên": "👤 Học viên", "Khảo Sát Thể Trạng & Mục Tiêu Đầu Vào": "Khảo Sát Thể Trạng & Mục Tiêu Đầu Vào", "Khảo Sát Thể Trạng &amp; Mục Tiêu Đầu Vào": "Khảo Sát Thể Trạng &amp; Mục Tiêu Đầu Vào", "Thông Tin Thể Trạng Hiện Tại": "Thông Tin Thể Trạng Hiện Tại", "Họ & Tên học viên *": "Họ & Tên clients *", "Họ &amp; Tên học viên *": "Họ &amp; Tên clients *", "Nam (TDEE chuẩn nam)": "Nam (TDEE chuẩn nam)", "Nữ (TDEE chuẩn nữ)": "Nữ (TDEE chuẩn nữ)", "Mục tiêu kg": "Mục tiêu kg", "Mục Tiêu Thể Hình & Năng Lượng": "Mục Tiêu Thể Hình & Năng Lượng", "Mục Tiêu Thể Hình &amp; Năng Lượng": "Mục Tiêu Thể Hình &amp; Năng Lượng", "⚡ Giảm Mỡ & Siết Nét (Cut)": "⚡ Giảm Mỡ & Siết Nét (Cut)", "⚡ Giảm Mỡ &amp; Siết Nét (Cut)": "⚡ Giảm Mỡ &amp; Siết Nét (Cut)", "Thâm hụt calo an toàn -20%, lượng đạm cao bảo tồn cơ bắp tối đa.": "Thâm hụt calo an toàn -20%, lượng đạm cao bảo tồn cơ bắp tối đa.", "🏋️ Tăng Cơ Bắp Tối Đa (Bulk)": "🏋️ Tăng Cơ Bắp Tối Đa (Bulk)", "Thặng dư +10% calo sạch (Lean Bulk), gia tăng cơ nạc hạn chế tích mỡ.": "Thặng dư +10% calo sạch (Lean Bulk), gia tăng cơ nạc hạn chế tích mỡ.", "⚖️ Tái Tạo Vóc Dáng (Recomp)": "⚖️ Tái Tạo Vóc Dáng (Recomp)", "Mức Calo duy trì 0%, đốt mỡ và xây dựng cơ bắp đồng thời.": "Mức Calo duy trì 0%, đốt mỡ và xây dựng cơ bắp đồng thời.", "💪 Tăng Thể Lực & Sức Mạnh": "💪 Tăng Thể Lực & Sức Mạnh", "💪 Tăng Thể Lực &amp; Sức Mạnh": "💪 Tăng Thể Lực &amp; Sức Mạnh", "Năng lượng dồi dào, tập trung phục hồi thần kinh và gia tăng 1RM.": "Năng lượng dồi dào, tập trung phục hồi thần kinh và gia tăng 1RM.", "Kinh Nghiệm & Lịch Tập Dự Kiến": "Kinh Nghiệm & Lịch Tập Dự Kiến", "Kinh Nghiệm &amp; Lịch Tập Dự Kiến": "Kinh Nghiệm &amp; Lịch Tập Dự Kiến", "Kinh nghiệm tập Gym": "Kinh nghiệm tập Gym", "🌱 Người mới (< 6 tháng)": "🌱 Người mới (< 6 tháng)", "🌱 Người mới (&lt; 6 tháng)": "🌱 Người mới (&lt; 6 tháng)", "🏋️ Đã tập quen (6T - 2 năm)": "🏋️ Đã tập quen (6T - 2 năm)", "🔥 Nâng cao (> 2 năm kinh nghiệm)": "🔥 Nâng cao (> 2 năm kinh nghiệm)", "🔥 Nâng cao (&gt; 2 năm kinh nghiệm)": "🔥 Nâng cao (&gt; 2 năm kinh nghiệm)", "Tần suất tập luyện": "Tần suất tập luyện", "3 buổi/tuần (Vận động nhẹ)": "3 sessions/tuần (Vận động nhẹ)", "4-5 buổi/tuần (Vận động vừa)": "4-5 sessions/tuần (Vận động vừa)", "6 buổi/tuần (Vận động nặng)": "6 sessions/tuần (Vận động nặng)", "Khung giờ tập thường lệ": "Khung giờ tập thường lệ", "🏋️ Buổi Chiều (16h - 19h)": "🏋️ Buổi Chiều (16h - 19h)", "🌅 Buổi Sáng (6h - 9h)": "🌅 Buổi Sáng (6h - 9h)", "🌙 Buổi Tối (19h - 21h)": "🌙 Buổi Tối (19h - 21h)", "⚖️ Chia đều các bữa": "⚖️ Chia đều các bữa", "Sàng Lọc Chấn Thương & Sức Khỏe (PAR-Q)": "Sàng Lọc Chấn Thương & Sức Khỏe (PAR-Q)", "Sàng Lọc Chấn Thương &amp; Sức Khỏe (PAR-Q)": "Sàng Lọc Chấn Thương &amp; Sức Khỏe (PAR-Q)", "Bảo vệ an toàn": "Bảo vệ an toàn", "tự động hạ trần RPE an toàn": "tự động hạ trần RPE an toàn", "Báo Đỏ 🚨": "Báo Đỏ 🚨", "Ghi chú thêm về sức khỏe / bệnh lý:": "Ghi chú thêm về sức khỏe / bệnh lý:", "Thói Quen Ăn Uống & Sinh Hoạt": "Thói Quen Ăn Uống & Sinh Hoạt", "Thói Quen Ăn Uống &amp; Sinh Hoạt": "Thói Quen Ăn Uống &amp; Sinh Hoạt", "Số bữa ăn/ngày": "Số bữa ăn/ngày", "3 bữa (Sáng - Trưa - Tối)": "3 bữa (Sáng - Trưa - Tối)", "4 bữa (3 chính + 1 phụ)": "4 bữa (3 chính + 1 phụ)", "5 bữa (3 chính + 2 phụ)": "5 bữa (3 chính + 2 phụ)", "Thói quen ăn ngoài": "Thói quen ăn ngoài", "Tự nấu ăn tại nhà": "Tự nấu ăn tại nhà", "Phở bò / Bún phở ăn sáng": "Phở bò / Bún phở ăn sáng", "Cơm tấm / Cơm văn phòng": "Cơm tấm / Cơm văn phòng", "Giấc ngủ trung bình": "Giấc ngủ trung bình", "7 - 8 tiếng (Chuẩn phục hồi)": "7 - 8 tiếng (Chuẩn phục hồi)", "< 6 tiếng (Hơi thiếu ngủ)": "< 6 tiếng (Hơi thiếu ngủ)", "&lt; 6 tiếng (Hơi thiếu ngủ)": "&lt; 6 tiếng (Hơi thiếu ngủ)", "> 8 tiếng (Rất đầy đủ)": "> 8 tiếng (Rất đầy đủ)", "&gt; 8 tiếng (Rất đầy đủ)": "&gt; 8 tiếng (Rất đầy đủ)", "🚀 Hoàn Tất Khảo Sát & Thiết Lập Lộ Trình": "🚀 Hoàn Tất Khảo Sát & Thiết Lập Lộ Trình", "🚀 Hoàn Tất Khảo Sát &amp; Thiết Lập Lộ Trình": "🚀 Hoàn Tất Khảo Sát &amp; Thiết Lập Lộ Trình", "Ví dụ thực tế:": "Ví dụ thực tế:", "🍽️ Thực đơn bữa sắp tới & Lượng nước cần uống": "🍽️ Thực đơn bữa sắp tới & Lượng nước cần uống", "🍽️ Thực đơn bữa sắp tới &amp; Lượng nước cần uống": "🍽️ Thực đơn bữa sắp tới &amp; Lượng nước cần uống", "💧 Nước đã uống hôm nay:": "💧 Nước đã uống hôm nay:", "🥤 +1 Cốc (250ml)": "🥤 +1 Cốc (250ml)", "🌿 Hôm nay là ngày nghỉ phục hồi cơ bắp. Hãy ưu tiên uống đủ nước và ăn đủ đạm!": "🌿 Hôm nay là ngày nghỉ phục hồi cơ bắp. Hãy ưu tiên uống đủ nước và ăn đủ đạm!", "Lời dặn & Chỉ định mới từ Coach": "Lời dặn & Chỉ định mới từ Coach", "Lời dặn &amp; Chỉ định mới từ Coach": "Lời dặn &amp; Chỉ định mới từ Coach", "QUAN TRỌNG": "QUAN TRỌNG", "✨ Thu gọn về Chế độ Học viên Tinh gọn": "✨ Thu gọn về Chế độ Học viên Tinh gọn", "Admin gốc": "Admin gốc", "Hiện không có chấn thương nào được đánh dấu. Học viên có thể tập luyện toàn bộ các bài tập với cường độ tiêu chuẩn (RPE 8-9).": "Hiện không có injury nào được đánh dấu. Học viên có thể tập luyện toàn bộ các exercises với cường độ tiêu chuẩn (RPE 8-9).", "Không có bài tập nào nằm trong bộ lọc này.": "Không có exercises nào nằm trong bộ lọc này.", "⛔ Chống chỉ định": "⛔ Chống chỉ định", "⚠️ Lưu ý điều chỉnh": "⚠️ Lưu ý điều chỉnh", "Đề xuất:": "Đề xuất:", ". Chế độ:": ". Chế độ:", "Giữ cân / Recomp": "Giữ cân / Recomp", "0 ? `Tăng thêm": "0 ? `Tăng thêm", "` : `Giảm đi": "` : `Giảm đi", "➔ Đích:": "➔ Đích:", "⏱️ Tốc độ ~": "⏱️ Tốc độ ~", "➔ Dự kiến hoàn thành sau": "➔ Dự kiến hoàn thành sau", "Đã nạp từ món ăn ngoài:": "Đã nạp từ món ăn ngoài:", "(Đạm:": "(Đạm:", "• Tinh bột:": "• Tinh bột:", "• Béo:": "• Béo:", "Quỹ Macro còn lại trong ngày:": "Quỹ Macro còn lại trong ngày:", "(Đạm còn:": "(Đạm còn:", "• Tinh bột còn:": "• Tinh bột còn:", "• Béo còn:": "• Béo còn:", "👉 Định lượng": "👉 Định lượng", "bên dưới đã tự động co lại vừa khít mục tiêu!": "bên dưới đã tự động co lại vừa khít mục tiêu!", "(hoặc": "(hoặc", ") Chất béo tốt": ") Chất béo tốt", "Nhờ các bữa Sáng & Trưa đã cắt giảm Carb/Fat và nạp Đạm tinh khiết, bạn có thể tự tin tham gia tiệc tối mà không lo vượt Calo ngày!": "Nhờ các bữa Sáng & Trưa đã cắt giảm Carb/Fat và nạp Đạm tinh khiết, bạn có thể tự tin tham gia tiệc tối mà không lo vượt Calo ngày!", "Nhờ các bữa Sáng &amp; Trưa đã cắt giảm Carb/Fat và nạp Đạm tinh khiết, bạn có thể tự tin tham gia tiệc tối mà không lo vượt Calo ngày!": "Nhờ các bữa Sáng &amp; Trưa đã cắt giảm Carb/Fat và nạp Đạm tinh khiết, bạn có thể tự tin tham gia tiệc tối mà không lo vượt Calo ngày!", "✋ Khẩu phần mắt thường": "✋ Khẩu phần mắt thường", "-- Chọn hồ sơ đã lưu --": "-- Chọn hồ sơ đã lưu --", "Đang trong Chu kỳ Sinh lý Nữ / Tuần tiền kinh nguyệt (Luteal Phase):": "Đang trong Chu kỳ Sinh lý Nữ / Tuần tiền kinh nguyệt (Luteal Phase):", "Trung bình trượt hiện tại là": "Trung bình trượt hiện tại là", "tích nước nội tiết tự nhiên": "tích nước nội tiết tự nhiên", "Đang giảm mỡ đúng hướng:": "Đang giảm mỡ đúng hướng:", "Đường trung bình trượt giảm": "Đường trung bình trượt giảm", "Dấu hiệu chững cân (Plateau):": "Dấu hiệu chững cân (Plateau):", "150 kcal Tinh bột": "150 kcal Tinh bột", "hoặc tăng thêm": "hoặc tăng thêm", "2,000 bước đi bộ/ngày": "2,000 bước đi bộ/ngày", "Tăng cơ chuẩn lộ trình (Lean Bulk):": "Tăng cơ chuẩn lộ trình (Lean Bulk):", "Trung bình trượt tăng": "Trung bình trượt tăng", "Cân nặng chưa tăng:": "Cân nặng chưa tăng:", "Hãy cộng thêm": "Hãy cộng thêm", "+150 đến +200 kcal": "+150 đến +200 kcal", "Chế độ Giữ cân / Recomp:": "Chế độ Giữ cân / Recomp:", "Trung bình trượt ổn định ở mức": "Trung bình trượt ổn định ở mức", "⚡ Áp dụng giảm 150 kcal Tinh bột": "⚡ Áp dụng giảm 150 kcal Tinh bột", "⚡ Áp dụng tăng +150 kcal Tinh bột": "⚡ Áp dụng tăng +150 kcal Tinh bột", "Chưa mở khóa hiệu chỉnh Calo tự động:": "Chưa mở khóa hiệu chỉnh Calo tự động:", "Điểm tuân thủ hiện tại đạt": "Điểm tuân thủ hiện tại đạt", "Đang áp dụng 1-Click Diet Coach:": "Đang áp dụng 1-Click Diet Coach:", "↺ Đặt lại (0 kcal)": "↺ Đặt lại (0 kcal)", "Mốc đầu": "Mốc đầu", "Vòng Eo & Vòng Mông": "Vòng Eo & Vòng Mông", "Vòng Eo &amp; Vòng Mông": "Vòng Eo &amp; Vòng Mông", "để tính tỷ lệ": "để tính tỷ lệ", "Eo/Mông (WHR)": "Eo/Mông (WHR)", "Chưa có mốc số đo nào.": "No mốc số đo nào.", "Mông:": "Mông:", "Ngực:": "Ngực:", "Đùi:": "Đùi:", "• Cân nặng:": "• Cân nặng:", "• Mục tiêu:": "• Mục tiêu:", "Hiện chưa có hồ sơ học viên nào được lưu.": "Hiện chưa có hồ sơ clients nào được lưu.", "➔ Mục tiêu:": "➔ Mục tiêu:", "🌿 Tuần Giảm Tải (Deload): ĐANG BẬT": "🌿 Tuần Giảm Tải (Deload): ĐANG BẬT", "Giảm 15% tạ:": "Giảm 15% tạ:", "⏮️ Buổi trước:": "⏮️ Buổi trước:", "🎯 Gợi ý tăng tải:": "🎯 Gợi ý tăng tải:", "hoặc": "hoặc", "Mức tạ gợi ý (-15%):": "Mức tạ gợi ý (-15%):", "🎯 Mức tạ khởi điểm gợi ý (theo 1RM):": "🎯 Mức tạ khởi điểm gợi ý (theo 1RM):", "🌿 Deload RPE 6 (Giảm 40% số hiệp • Giảm 15% mức tạ)": "🌿 Deload RPE 6 (Giảm 40% số sets • Giảm 15% mức tạ)", "Đỉnh": "Đỉnh", "📈 Xem biểu đồ tiến bộ": "📈 Xem biểu đồ tiến bộ", "Chưa có buổi tập nào được lưu. Sau khi nhập số kg & tích chọn các hiệp tập, hãy bấm nút": "No sessions tập nào được lưu. Sau khi nhập số kg & tích chọn các sets tập, hãy bấm nút", "Chưa có buổi tập nào được lưu. Sau khi nhập số kg &amp; tích chọn các hiệp tập, hãy bấm nút": "No sessions tập nào được lưu. Sau khi nhập số kg &amp; tích chọn các sets tập, hãy bấm nút", "\"💾 Lưu buổi tập\"": "\"💾 Lưu sessions tập\"", "&quot;💾 Lưu buổi tập&quot;": "&quot;💾 Lưu sessions tập&quot;", "để hệ thống theo dõi Progressive Overload!": "để hệ thống theo dõi Progressive Overload!", "Chỉ dẫn kỹ thuật chuẩn:": "Chỉ dẫn kỹ thuật chuẩn:", "Nhịp chuyển động khuyến nghị:": "Nhịp chuyển động khuyến nghị:", "1. Hạ tạ (Eccentric):": "1. Hạ tạ (Eccentric):", "2 - 3 giây (Hít vào)": "2 - 3 giây (Hít vào)", "2. Giữ căng (Stretch/Peak):": "2. Giữ căng (Stretch/Peak):", "1 giây (Siết cơ)": "1 giây (Siết cơ)", "3. Phát lực (Concentric):": "3. Phát lực (Concentric):", "1 giây (Thở ra)": "1 giây (Thở ra)", "Ngày này chưa có bài tập (Ngày nghỉ).": "Ngày này chưa có exercises (Ngày nghỉ).", "🔄 Đổi bài thay thế êm khớp": "🔄 Đổi bài thay thế êm khớp", "🔥 Tập bài này": "🔥 Tập bài này", "🎥 Mẫu tập": "🎥 Mẫu tập", "💿 Lắp tạ": "💿 Lắp tạ", "🔀 Đổi bài (Máy bận)": "🔀 Đổi bài (Máy bận)", "⚡ Giống S1": "⚡ Giống S1", "Mức tạ / Note": "Mức tạ / Note", "🌿 Deload RPE 6 (-15% tạ)": "🌿 Deload RPE 6 (-15% tạ)", "Nghỉ hiệp": "Nghỉ sets", "Tuần này:": "Tuần này:", "đang ở mức": "đang ở mức", "(Vượt ngưỡng phục hồi tối đa MRV 22 Sets/tuần). Tập quá nhiều hiệp sẽ gây quá tải hệ thần kinh trung ương (CNS), dị hóa cơ và tăng nguy cơ chấn thương khớp. Khuyến nghị giảm xuống": "(Vượt ngưỡng phục hồi tối đa MRV 22 Sets/tuần). Tập quá nhiều sets sẽ gây quá tải hệ thần kinh trung ương (CNS), dị hóa cơ và tăng nguy cơ injury khớp. Khuyến nghị giảm xuống", "14 - 20 Sets/tuần": "14 - 20 Sets/tuần", "🌿 Ngày nghỉ ngơi & Phục hồi cơ bắp (Active Recovery)": "🌿 Ngày nghỉ ngơi & Phục hồi cơ bắp (Active Recovery)", "🌿 Ngày nghỉ ngơi &amp; Phục hồi cơ bắp (Active Recovery)": "🌿 Ngày nghỉ ngơi &amp; Phục hồi cơ bắp (Active Recovery)", "⏳ Đang kết xuất ảnh HD...": "⏳ Đang kết xuất ảnh HD...", "⏳ Đang chuẩn bị ảnh...": "⏳ Đang chuẩn bị ảnh...", "🌿 Deload RPE 6 (-40% Sets • -15% Tạ)": "🌿 Deload RPE 6 (-40% Sets • -15% Tạ)", "Tuần Giảm Tải (Deload RPE 6):": "Tuần Giảm Tải (Deload RPE 6):", "Tập": "Tập", "Buổi trước:": "Buổi trước:", "Mục tiêu Tăng tải:": "Mục tiêu Tăng tải:", "Mức tạ khởi điểm gợi ý (theo 1RM):": "Mức tạ khởi điểm gợi ý (theo 1RM):", "💡 Hãy nhập số kg và số lần thực tế cho từng hiệp bên dưới.": "💡 Hãy nhập số kg và số reps thực tế cho từng sets bên dưới.", "Vuốt thẻ sang phải để đánh dấu Hoàn thành hiệp (Swipe-to-complete)": "Vuốt thẻ sang phải để đánh dấu Hoàn thành sets (Swipe-to-complete)", "Mức tạ (KG)": "Mức tạ (KG)", "Số lần (REPS)": "Số reps (REPS)", "e1RM thực tế (Epley):": "e1RM thực tế (Epley):", "✅ Thể trạng bình thường — Không có vùng chấn thương nào được đánh dấu. Khuyến nghị tập ở ngưỡng RPE 7.5 – 8.5 (Còn dự trữ 1–2 reps chuẩn form).": "✅ Thể trạng bình thường — Không có vùng injury nào được đánh dấu. Khuyến nghị tập ở ngưỡng RPE 7.5 – 8.5 (Còn dự trữ 1–2 reps chuẩn form).", "Nghỉ ngơi hoàn toàn hoặc đi bộ nhẹ 20–30 phút (Active Recovery).": "Nghỉ ngơi hoàn toàn hoặc đi bộ nhẹ 20–30 phút (Active Recovery).", "PHIẾU KẾ HOẠCH DINH DƯỠNG & ĐI CHỢ 7 NGÀY (TRANG 1/2)": "PHIẾU KẾ HOẠCH DINH DƯỠNG & ĐI CHỢ 7 NGÀY (TRANG 1/2)", "PHIẾU KẾ HOẠCH DINH DƯỠNG &amp; ĐI CHỢ 7 NGÀY (TRANG 1/2)": "PHIẾU KẾ HOẠCH DINH DƯỠNG &amp; ĐI CHỢ 7 NGÀY (TRANG 1/2)", "Hệ thống Macro & Workout Pro v11.0 • Thiết kế cá nhân hóa cho Học viên": "Hệ thống Macro & Workout Pro v11.0 • Thiết kế cá nhân hóa cho Học viên", "Hệ thống Macro &amp; Workout Pro v11.0 • Thiết kế cá nhân hóa cho Học viên": "Hệ thống Macro &amp; Workout Pro v11.0 • Thiết kế cá nhân hóa cho Học viên", "Học viên:": "Học viên:", "Ngày xuất phiếu:": "Ngày xuất phiếu:", "Thông số Học viên": "Thông số Học viên", "Mục tiêu Hình thể": "Mục tiêu Hình thể", "Calories đích:": "Calories đích:", "Chỉ tiêu Macro / Ngày": "Chỉ tiêu Macro / Ngày", "Dự toán Chi phí Thực phẩm": "Dự toán Chi phí Thực phẩm", "Đi chợ 7 ngày:": "Đi chợ 7 ngày:", "Bữa ăn & Khung giờ": "Bữa ăn & Khung giờ", "Bữa ăn &amp; Khung giờ": "Bữa ăn &amp; Khung giờ", "Định lượng Thực phẩm (Quy đổi đồ sống để cân)": "Định lượng Thực phẩm (Quy đổi đồ sống để cân)", "Năng lượng": "Năng lượng", "Macro chi tiết": "Macro chi tiết", "Mẹo quy đổi nhanh:": "Mẹo quy đổi nhanh:", "🛒 2. Checklist Đi Chợ 7 Ngày (Mua 1 Lần Chuẩn Bị Cả Tuần)": "🛒 2. Checklist Đi Chợ 7 Ngày (Mua 1 Lần Chuẩn Bị Cả Tuần)", "Nhóm thực phẩm": "Nhóm thực phẩm", "Tên thực phẩm đã chọn": "Tên thực phẩm đã chọn", "Định lượng 1 Ngày": "Định lượng 1 Ngày", "Tổng mua 7 Ngày": "Tổng mua 7 Ngày", "GIÁO ÁN TẬP LUYỆN 7 NGÀY & AN TOÀN XƯƠNG KHỚP (TRANG 2/2)": "GIÁO ÁN TẬP LUYỆN 7 NGÀY & AN TOÀN XƯƠNG KHỚP (TRANG 2/2)", "GIÁO ÁN TẬP LUYỆN 7 NGÀY &amp; AN TOÀN XƯƠNG KHỚP (TRANG 2/2)": "GIÁO ÁN TẬP LUYỆN 7 NGÀY &amp; AN TOÀN XƯƠNG KHỚP (TRANG 2/2)", "• Tuân thủ kỹ thuật & kiểm soát nhịp hạ tạ (Tempo 2-1-1)": "• Tuân thủ kỹ thuật & kiểm soát nhịp hạ tạ (Tempo 2-1-1)", "• Tuân thủ kỹ thuật &amp; kiểm soát nhịp hạ tạ (Tempo 2-1-1)": "• Tuân thủ kỹ thuật &amp; kiểm soát nhịp hạ tạ (Tempo 2-1-1)", "Ngày áp dụng:": "Ngày áp dụng:", "Nguyên tắc:": "Nguyên tắc:", "Tăng tải tịnh tiến (Progressive Overload)": "Tăng tải tịnh tiến (Progressive Overload)", "🩺 1. Lưu Ý Chấn Thương & Chỉ Định An Toàn Từ PT": "🩺 1. Lưu Ý Chấn Thương & Chỉ Định An Toàn Từ PT", "🩺 1. Lưu Ý Chấn Thương &amp; Chỉ Định An Toàn Từ PT": "🩺 1. Lưu Ý Chấn Thương &amp; Chỉ Định An Toàn Từ PT", "🏋️ 2. Lịch Tập Chi Tiết 7 Ngày Trong Tuần": "🏋️ 2. Lịch Tập Chi Tiết 7 Ngày Trong Tuần", "Thứ": "Thứ", "Chủ đề buổi tập": "Chủ đề sessions tập", "Danh sách Bài tập & Nhóm cơ": "Danh sách Bài tập & Nhóm cơ", "Danh sách Bài tập &amp; Nhóm cơ": "Danh sách Bài tập &amp; Nhóm cơ", "Số Hiệp × Số Lần (Nghỉ & Ghi chú)": "Số Hiệp × Số Lần (Nghỉ & Ghi chú)", "Số Hiệp × Số Lần (Nghỉ &amp; Ghi chú)": "Số Hiệp × Số Lần (Nghỉ &amp; Ghi chú)", "📌 QUY TẮC GHI NHẬT KÝ & CHECK-IN TIẾN ĐỘ HẰNG TUẦN VỚI PT:": "📌 QUY TẮC GHI NHẬT KÝ & CHECK-IN TIẾN ĐỘ HẰNG TUẦN VỚI PT:", "📌 QUY TẮC GHI NHẬT KÝ &amp; CHECK-IN TIẾN ĐỘ HẰNG TUẦN VỚI PT:": "📌 QUY TẮC GHI NHẬT KÝ &amp; CHECK-IN TIẾN ĐỘ HẰNG TUẦN VỚI PT:", "Cân nặng buổi sáng:": "Cân nặng sessions sáng:", "Cân mỗi sáng sau khi đi vệ sinh (trước khi ăn/uống) để hệ thống tính đường trung bình trượt 7 ngày.": "Cân mỗi sáng sau khi đi vệ sinh (trước khi ăn/uống) để hệ thống tính đường trung bình trượt 7 ngày.", "Tại phòng Gym:": "Tại phòng Gym:", "Mở ứng dụng trên điện thoại ➔ Bấm nút": "Mở ứng dụng trên điện thoại ➔ Bấm nút", "\"🔥 Bắt đầu buổi tập\"": "\"🔥 Bắt đầu sessions tập\"", "&quot;🔥 Bắt đầu buổi tập&quot;": "&quot;🔥 Bắt đầu sessions tập&quot;", "để nhập mức tạ thực tế và bấm giờ nghỉ.": "để nhập mức tạ thực tế và bấm giờ nghỉ.", "Cuối mỗi tuần:": "Cuối mỗi tuần:", "Chưa có nhật ký chỉnh sửa nào phù hợp với bộ lọc.": "No nhật ký chỉnh sửa nào phù hợp với bộ lọc.", "💾 LƯU HỒ SƠ": "💾 LƯU HỒ SƠ", "⚡ LƯU NHANH": "⚡ LƯU NHANH", "🏋️ MỨC TẠ 1RM": "🏋️ MỨC TẠ 1RM", "📋 ĐỔI GIÁO TRÌNH": "📋 ĐỔI GIÁO TRÌNH", "📝 KHẢO SÁT ĐẦU VÀO": "📝 KHẢO SÁT ĐẦU VÀO", "🩺 CHẤN THƯƠNG": "🩺 CHẤN THƯƠNG", "✏️ CHỈNH SỬA": "✏️ CHỈNH SỬA", "Người thực hiện:": "Người thực hiện:", "Thêm Ca Dạy Mới Trong Ngày": "Thêm Ca Dạy Mới Trong Ngày", "⏰ Khung giờ tập (VD: 17:30, 18:45):": "⏰ Khung giờ tập (VD: 17:30, 18:45):", "🎯 Nội dung buổi tập / Trọng tâm:": "🎯 Nội dung sessions tập / Trọng tâm:", "📝 Ghi chú ca dạy:": "📝 Ghi chú ca dạy:", "Lưu ca dạy": "Lưu ca dạy", "Gửi Lời Dặn & Chỉ Định Mới Cho Học Viên": "Gửi Lời Dặn & Chỉ Định Mới Cho Học Viên", "Gửi Lời Dặn &amp; Chỉ Định Mới Cho Học Viên": "Gửi Lời Dặn &amp; Chỉ Định Mới Cho Học Viên", "👤 Học viên nhận lời dặn:": "👤 Học viên nhận lời dặn:", "💬 Nội dung lời dặn (Ghim trực tiếp lên đầu màn hình học viên):": "💬 Nội dung lời dặn (Ghim trực tiếp lên đầu màn hình clients):", "Lưu & Ghim ngay": "Lưu & Ghim ngay", "Lưu &amp; Ghim ngay": "Lưu &amp; Ghim ngay", "🏋️ Mở lịch tập ngay": "🏋️ Mở workout plan ngay", "-- Chọn từ danh sách học viên hiện có --": "-- Chọn từ danh sách clients hiện có --", "🟢 Hôm nay": "🟢 Hôm nay", "🟢 Hôm qua": "🟢 Hôm qua", "🟢 Đã đóng": "🟢 Đã đóng", "🟡 Trả góp": "🟡 Trả góp", "🔴 Chưa đóng": "🔴 Chưa đóng", "(Chưa có lời dặn)": "(No lời dặn)", "Không tìm thấy học viên nào phù hợp bộ lọc.": "Không tìm thấy clients nào phù hợp bộ lọc.", "Chuỗi Ngày Kỷ Luật (Discipline Streak)": "Chuỗi Ngày Kỷ Luật (Discipline Streak)", "Duy trì lối sống năng động & dinh dưỡng mỗi ngày": "Duy trì lối sống năng động & dinh dưỡng mỗi ngày", "Duy trì lối sống năng động &amp; dinh dưỡng mỗi ngày": "Duy trì lối sống năng động &amp; dinh dưỡng mỗi ngày", "🔥 0 Ngày": "🔥 0 Ngày", "Tân Binh Quyết Tâm": "Tân Binh Quyết Tâm", "Được tính khi bạn hoàn thành buổi tập hoặc uống đủ nước & ăn đủ bữa trong ngày!": "Được tính khi bạn hoàn thành sessions tập hoặc uống đủ nước & ăn đủ bữa trong ngày!", "Được tính khi bạn hoàn thành buổi tập hoặc uống đủ nước &amp; ăn đủ bữa trong ngày!": "Được tính khi bạn hoàn thành sessions tập hoặc uống đủ nước &amp; ăn đủ bữa trong ngày!", "Cấp độ danh hiệu Kỷ luật:": "Cấp độ danh hiệu Kỷ luật:", "🔥 1 - 2 ngày: Tân Binh Quyết Tâm": "🔥 1 - 2 ngày: Tân Binh Quyết Tâm", "Khởi động": "Khởi động", "⚡ 3 - 6 ngày: Chiến Binh Kỷ Luật": "⚡ 3 - 6 ngày: Chiến Binh Kỷ Luật", "Phong độ": "Phong độ", "🥈 7 - 13 ngày: Huy Hiệu Bạc (1 Tuần Siêu Đẳng)": "🥈 7 - 13 ngày: Huy Hiệu Bạc (1 Tuần Siêu Đẳng)", "Bền bỉ": "Bền bỉ", "🥇 14 - 29 ngày: Huy Hiệu Vàng (2 Tuần Bất Bại)": "🥇 14 - 29 ngày: Huy Hiệu Vàng (2 Tuần Bất Bại)", "Chuyên gia": "Chuyên gia", "👑 ≥ 30 ngày: Chiến Binh Titan (Thói Quen Thép)": "👑 ≥ 30 ngày: Chiến Binh Titan (Thói Quen Thép)", "Huyền thoại": "Huyền thoại", "📹 1-Tap Form Check • Sửa Kỹ Thuật Từ Xa": "📹 1-Tap Form Check • Sửa Kỹ Thuật Từ Xa", "Gửi Video Check Form Cho PT": "Gửi Video Check Form Cho PT", "Quay trực tiếp hoặc chọn clip trong máy để gửi Coach kiểm tra góc lưng, gối & quỹ đạo đòn": "Quay trực tiếp hoặc chọn clip trong máy để gửi Coach kiểm tra góc lưng, gối & quỹ đạo đòn", "Quay trực tiếp hoặc chọn clip trong máy để gửi Coach kiểm tra góc lưng, gối &amp; quỹ đạo đòn": "Quay trực tiếp hoặc chọn clip trong máy để gửi Coach kiểm tra góc lưng, gối &amp; quỹ đạo đòn", "🎥 Bước 1: Quay clip hiệp tập (Góc nghiêng 45°):": "🎥 Bước 1: Quay clip sets tập (Góc nghiêng 45°):", "📷 Mở Camera / Chọn Clip": "📷 Mở Camera / Chọn Clip", "💡 Mẹo: Đặt điện thoại ngang tầm hông, góc chếch 45 độ để Coach nhìn rõ cả khớp vai, lưng dưới và đầu gối.": "💡 Mẹo: Đặt điện thoại ngang tầm hông, góc chếch 45 độ để Coach nhìn rõ cả khớp vai, lưng dưới và đầu gối.", "💬 Nhãn tự động gửi kèm Video cho PT:": "💬 Nhãn tự động gửi kèm Video cho PT:", "📋 Copy Nhãn & Mở Zalo Gửi PT": "📋 Copy Nhãn & Mở Zalo Gửi PT", "📋 Copy Nhãn &amp; Mở Zalo Gửi PT": "📋 Copy Nhãn &amp; Mở Zalo Gửi PT", "📲 Chia sẻ nhanh Clip (Share Sheet)": "📲 Chia sẻ nhanh Clip (Share Sheet)", "Tuyệt vời!": "Tuyệt vời!", "Hôm nay": "Hôm nay", "🟠 Đạm & Bữa ăn": "🟠 Đạm & Bữa ăn", "🟠 Đạm &amp; Bữa ăn": "🟠 Đạm &amp; Bữa ăn", "🔵 Nước uống": "🔵 Nước uống", "🟢 Hiệp tập": "🟢 Hiệp tập", "Không cần nấu riêng": "Không cần nấu riêng", "Cả nhà nấu chung:": "Cả nhà nấu chung:", "(luộc/hấp/rang nhạt trước khi rim mặn).": "(luộc/hấp/rang nhạt trước khi rim mặn).", "Gắp ra bát riêng của bạn:": "Gắp ra bát riêng của bạn:", "Giữ cột sống trung lập, hạ tạ kiểm soát 2-3s.": "Giữ cột sống trung lập, hạ tạ kiểm soát 2-3s.", "▶️ Xem Shorts mẫu ↗": "▶️ Xem Shorts mẫu ↗", "Tạm Khóa Lộ Trình • Cần Gia Hạn Gói Tập": "Tạm Khóa Lộ Trình • Cần Gia Hạn Gói Tập", "Gói Coaching Của Bạn Đã Hết Số Buổi": "Gói Coaching Của Bạn Đã Hết Số Buổi", "Huấn luyện viên phụ trách:": "Huấn luyện viên phụ trách:", "Coach Mạnh Cường": "Coach Mạnh Cường", "Gói đề xuất gia hạn:": "Gói đề xuất gia hạn:", "Gói 24 Buổi / 36 Buổi (Ưu đãi học viên cũ)": "Gói 24 Buổi / 36 Buổi (Ưu đãi clients cũ)", "Mặt Trước (Front)": "Mặt Trước (Front)", "Mặt Sau (Back)": "Mặt Sau (Back)", "Hồi phục:": "Hồi phục:", "Cảnh báo Quá tải Nhóm cơ 48h:": "Cảnh báo Quá tải Nhóm cơ 48h:", "đang ở vùng": "đang ở vùng", "ĐỎ (Mỏi cơ cao do vừa cày trong 48h qua)": "ĐỎ (Mỏi cơ cao do vừa cày trong 48h qua)", "Đang đồng bộ...": "Đang sync...", "🟢 Đang Active (>3 buổi)": "🟢 Đang Active (>3 sessions)", "🟢 Đang Active (&gt;3 buổi)": "🟢 Đang Active (&gt;3 sessions)", "🟡 Sắp hết hạn (≤3 buổi)": "🟡 Sắp hết hạn (≤3 sessions)", "🔴 Đã hết hạn (0 buổi)": "🔴 Đã hết hạn (0 sessions)", "🔵 Bảo lưu tạm thời": "🔵 Bảo lưu tạm thời", "Chưa có hồ sơ học viên nào được lưu. Hãy nhập tên học viên và bấm \"💾 Lưu\" để thống kê vòng đời gói tập.": "No hồ sơ clients nào được lưu. Hãy nhập tên clients và bấm \"💾 Lưu\" để thống kê vòng đời gói tập.", "Chưa có hồ sơ học viên nào được lưu. Hãy nhập tên học viên và bấm &quot;💾 Lưu&quot; để thống kê vòng đời gói tập.": "No hồ sơ clients nào được lưu. Hãy nhập tên clients và bấm &quot;💾 Lưu&quot; để thống kê vòng đời gói tập.", "💵 Đã thu (Theo hồ sơ)": "💵 Đã thu (Theo hồ sơ)", "⏳ Đang nợ (Trả góp/Chưa TT)": "⏳ Đang nợ (Trả góp/Chưa TT)", "📈 Dự thu gia hạn (≤6 buổi)": "📈 Dự thu gia hạn (≤6 sessions)", "Chưa có dữ liệu học viên. Hãy lưu hồ sơ học viên để dự báo Burn Rate & ngày hết gói.": "No dữ liệu clients. Hãy lưu hồ sơ clients để dự báo Burn Rate & ngày hết gói.", "Chưa có dữ liệu học viên. Hãy lưu hồ sơ học viên để dự báo Burn Rate &amp; ngày hết gói.": "No dữ liệu clients. Hãy lưu hồ sơ clients để dự báo Burn Rate &amp; ngày hết gói.", "Chưa có hồ sơ học viên để hiển thị Ma trận Kỷ luật 7 ngày.": "No hồ sơ clients để hiển thị Ma trận Kỷ luật 7 ngày.", "💬 Nhắc kỷ luật": "💬 Nhắc kỷ luật", "Chưa có dữ liệu Tonnage từ lịch sử buổi tập của học viên.": "No dữ liệu Tonnage từ lịch sử sessions tập của clients.", "Chưa có kỷ lục PR nào được ghi nhận.": "No kỷ lục PR nào được ghi nhận.", "Chưa có hồ sơ học viên để quét cảnh báo sức khỏe.": "No hồ sơ clients để quét cảnh báo sức khỏe.", "Kho Thực Phẩm Tự Tạo (Custom Food Bank)": "Kho Thực Phẩm Tự Tạo (Custom Food Bank)", "Tự động đồng bộ vào các ô chọn Đạm / Tinh bột / Rau củ / Chất béo & Bảng chi phí đi chợ Tab 4": "Tự động sync vào các ô chọn Đạm / Tinh bột / Rau củ / Chất béo & Bảng cost đi chợ Tab 4", "Tự động đồng bộ vào các ô chọn Đạm / Tinh bột / Rau củ / Chất béo &amp; Bảng chi phí đi chợ Tab 4": "Tự động sync vào các ô chọn Đạm / Tinh bột / Rau củ / Chất béo &amp; Bảng cost đi chợ Tab 4", "Tên món ăn *": "Tên món ăn *", "Nhóm thực phẩm *": "Nhóm thực phẩm *", "🥩 Nhóm Đạm (Protein)": "🥩 Nhóm Đạm (Protein)", "🍚 Nhóm Tinh bột (Carbs)": "🍚 Nhóm Tinh bột (Carbs)", "🥦 Nhóm Rau củ (Vegetables)": "🥦 Nhóm Rau củ (Vegetables)", "🥑 Nhóm Chất béo (Healthy Fats)": "🥑 Nhóm Chất béo (Healthy Fats)", "📊 Giá trị Dinh dưỡng trên 100g thực phẩm": "📊 Giá trị Dinh dưỡng trên 100g thực phẩm", "⚖️ Hệ số quy đổi Sống ➔ Chín": "⚖️ Hệ số quy đổi Sống ➔ Chín", "cho thịt/cá (100g sống ➔ 75g chín),": "cho thịt/cá (100g sống ➔ 75g chín),", "cho gạo/yến mạch khô (100g khô ➔ 250g chín).": "cho gạo/yến mạch khô (100g khô ➔ 250g chín).", "💰 Đơn giá đi chợ (VNĐ / kg)": "💰 Đơn giá đi chợ (VNĐ / kg)", "Tự động liên kết vào bảng tính Chi phí đi chợ & Đơn giá ở": "Tự động liên kết vào bảng tính Chi phí đi chợ & Đơn giá ở", "Tự động liên kết vào bảng tính Chi phí đi chợ &amp; Đơn giá ở": "Tự động liên kết vào bảng tính Chi phí đi chợ &amp; Đơn giá ở", "Tab 4 (Tiến Độ & Chi Phí)": "Tab 4 (Tiến Độ & Chi Phí)", "Tab 4 (Tiến Độ &amp; Chi Phí)": "Tab 4 (Tiến Độ &amp; Chi Phí)", "Tự động chọn món này vào Thực đơn hiện tại sau khi lưu": "Tự động chọn món này vào Thực đơn hiện tại sau khi lưu", "💾 Lưu vào Kho Thực Phẩm": "💾 Lưu vào Kho Thực Phẩm", "🗂️ Danh sách món ăn tự tạo của bạn": "🗂️ Danh sách món ăn tự tạo của bạn", "0 món": "0 món", "Biểu Đồ Tiến Bộ Bài Tập (e1RM & Tonnage)": "Biểu Đồ Tiến Bộ Bài Tập (e1RM & Tonnage)", "Biểu Đồ Tiến Bộ Bài Tập (e1RM &amp; Tonnage)": "Biểu Đồ Tiến Bộ Bài Tập (e1RM &amp; Tonnage)", "Theo dõi sức mạnh tối đa ước tính (Epley e1RM) và Tổng khối lượng tạ (Tonnage kg) qua các buổi tập": "Theo dõi sức mạnh tối đa ước tính (Epley e1RM) và Tổng khối lượng tạ (Tonnage kg) qua các sessions tập", "⚡ Mức tạ e1RM (Epley)": "⚡ Mức tạ e1RM (Epley)", "Buổi đầu: 0 kg ➔ Hiện tại: 0 kg": "Buổi đầu: 0 kg ➔ Hiện tại: 0 kg", "🏋️ Tổng Tonnage / Buổi": "🏋️ Tổng Tonnage / Buổi", "🚀 % Tăng Trưởng vs Buổi Đầu": "🚀 % Tăng Trưởng vs Buổi Đầu", "Công thức Epley: 1RM = W × (1 + Reps/30)": "Công thức Epley: 1RM = W × (1 + Reps/30)", "📋 Chi tiết thông số qua các buổi tập gần nhất": "📋 Chi tiết thông số qua các sessions tập gần nhất", "\"Lưu vào Kho Thực Phẩm\"": "\"Lưu vào Kho Thực Phẩm\"", "&quot;Lưu vào Kho Thực Phẩm&quot;": "&quot;Lưu vào Kho Thực Phẩm&quot;", "🍚 Tinh bột": "🍚 Tinh bột", "🥦 Rau củ": "🥦 Rau củ", "🥑 Chất béo": "🥑 Chất béo", "Chọn ngay": "Chọn ngay"};

        const I18N_DICT = {
            vi: {
                tab_today: '🏠 Hôm Nay',
                tab_nutrition: '🥗 Dinh Dưỡng',
                tab_injury: '🩺 Chấn Thương',
                tab_workout: '🏋️ Lịch Tập',
                tab_cost: '📈 Tiến Độ',
                tab_settings: '⚙️ Cài Đặt',
                tab_analytics: '📊 Quản Trị PT',
                mob_today: 'Hôm Nay',
                mob_nutrition: 'Dinh Dưỡng',
                mob_injury: 'Chấn Thương',
                mob_workout: 'Lịch Tập',
                mob_cost: 'Tiến Độ',
                mob_settings: 'Cài Đặt',
                mob_analytics: 'Quản Trị PT',
                mob_more: 'Thêm',
                mob_sheet_title: '☰ Danh Mục Mở Rộng',
                mob_sheet_subtitle: 'Chọn nhanh bằng một tay trên điện thoại',
                mob_sheet_injury_desc: 'Sàng lọc bệnh lý, giới hạn RPE & đổi bài tập an toàn',
                mob_sheet_settings_desc: 'Đồng bộ Cloud Firebase, Phân quyền & Nhật ký Audit',
                mob_sheet_analytics_desc: 'Ca dạy hôm nay, Roster học viên, Doanh thu & BI Analytics',
                badge_today: 'Tiến độ',
                badge_analytics: '7 Bảng',
                hdr_copy_zalo: 'Copy Zalo',
                hdr_cloud_sync: 'Đồng bộ',
                hdr_menu_btn: '🧰 Menu',
                hdr_student_label: '👤 Học viên:',
                hdr_save_btn: '💾 Lưu',
                hdr_new_btn: '🧹 Mới',
                hdr_delete_btn: '🗑️ Xóa',
                menu_focus_mode: '🔥 Chế độ Đang tập (Gym)',
                menu_checkin_card: '📸 Thẻ Check-in',
                menu_lang_switch: '🌐 Ngôn ngữ / Language',
                menu_dark_mode: '🌙 Giao diện Sáng / Tối',
                menu_export_csv: '📊 Xuất file Excel (.csv)',
                menu_print_pdf: '🖨️ In Phiếu Học viên (PDF)',
                menu_export_json: '📥 Sao lưu JSON',
                menu_import_json: '📤 Khôi phục JSON',
                menu_data_vault: '🗂️ Kho dữ liệu',
                menu_logout: '🚪 Đăng xuất',
                today_badge_lean: '✨ Giao diện Học viên Tinh gọn',
                slot_auto: '🕒 Tự động',
                slot_morning: '🌅 Sáng/Trưa',
                slot_evening: '🌇 Chiều/Tối',
                today_btn_intake: '📋 Khảo sát đầu vào',
                today_btn_glossary: 'ⓘ Giải thích thuật ngữ',
                analytics_main_title: '📊 Trung Tâm Điều Hành & Phân Tích Huấn Luyện (7 Sub-tabs)',
                analytics_main_subtitle: 'Điều hành & Ca dạy • Vòng đời Gói tập • Tài chính & Burn Rate • Ma trận Kỷ luật 7 ngày • Bảng Vàng PR • Radar Sức khỏe • Live Feed',
                btn_sync_refresh: 'Đồng bộ & Làm mới',
                pt_cmd_title: '👑 Điều Hành, Ca Dạy Hôm Nay & Bảng Roster Học Viên',
                pt_cmd_subtitle: 'Quản trị toàn bộ học viên • Ca dạy trong ngày • Cảnh báo gia hạn gói & Đánh giá tuân thủ tự động',
                btn_refresh_short: 'Làm mới',
                btn_add_slot: '➕ Thêm ca dạy hôm nay'
            },
            en: {
                tab_today: '🏠 Today',
                tab_nutrition: '🥗 Nutrition',
                tab_injury: '🩺 Injury',
                tab_workout: '🏋️ Workout',
                tab_cost: '📈 Progress',
                tab_settings: '⚙️ Settings',
                tab_analytics: '📊 PT Hub',
                mob_today: 'Today',
                mob_nutrition: 'Nutrition',
                mob_injury: 'Injury',
                mob_workout: 'Workout',
                mob_cost: 'Progress',
                mob_settings: 'Settings',
                mob_analytics: 'PT Hub',
                mob_more: 'More',
                mob_sheet_title: '☰ More Navigation',
                mob_sheet_subtitle: 'Ergonomic one-handed mobile menu',
                mob_sheet_injury_desc: 'Injury screening, safe RPE cap & exercise swaps',
                mob_sheet_settings_desc: 'Firebase Cloud Sync, RBAC permissions & Audit logs',
                mob_sheet_analytics_desc: 'Today PT agenda, Client roster, Revenue & BI Analytics',
                badge_today: 'Rings',
                badge_analytics: '7 Panels',
                hdr_copy_zalo: 'Copy Zalo',
                hdr_cloud_sync: 'Cloud Sync',
                hdr_menu_btn: '🧰 Menu',
                hdr_student_label: '👤 Client:',
                hdr_save_btn: '💾 Save',
                hdr_new_btn: '🧹 New',
                hdr_delete_btn: '🗑️ Delete',
                menu_focus_mode: '🔥 Gym Focus Mode',
                menu_checkin_card: '📸 Check-in Card',
                menu_lang_switch: '🌐 Language / Ngôn ngữ',
                menu_dark_mode: '🌙 Light / Dark Theme',
                menu_export_csv: '📊 Export Excel (.csv)',
                menu_print_pdf: '🖨️ Print Handout (PDF)',
                menu_export_json: '📥 Backup JSON',
                menu_import_json: '📤 Restore JSON',
                menu_data_vault: '🗂️ Data Vault',
                menu_logout: '🚪 Log Out',
                today_badge_lean: '✨ Lean Client Experience',
                slot_auto: '🕒 Auto',
                slot_morning: '🌅 Morning',
                slot_evening: '🌇 Evening',
                today_btn_intake: '📋 Intake Survey',
                today_btn_glossary: 'ⓘ Glossary',
                analytics_main_title: '📊 PT Command Center & BI Analytics (7 Sub-tabs)',
                analytics_main_subtitle: 'Command & Agenda • Package Lifecycle • Finance & Burn Rate • 7-Day Adherence • PR Leaderboard • Health Watch • Live Feed',
                btn_sync_refresh: 'Sync & Refresh',
                pt_cmd_title: '👑 Command Center, Today Agenda & Client Roster',
                pt_cmd_subtitle: 'Full client management • Daily PT schedule • Package renewal alerts & automated adherence',
                btn_refresh_short: 'Refresh',
                btn_add_slot: '➕ Add Today Slot'
            }
        };

        EXCEL_ADDITIONAL_EXERCISES.forEach(newEx => {
            if (!EXERCISE_LIBRARY.some(ex => ex.id === newEx.id)) {
                EXERCISE_LIBRARY.push(newEx);
            }
        });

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
