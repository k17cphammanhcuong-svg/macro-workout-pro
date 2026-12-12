// =========================================================================
// LAZY CHUNK: 20 GIÁO ÁN TẬP LUYỆN CHUYÊN SÂU (EXCEL_WORKOUT_PROGRAMS)
// Nạp lười khi PT chọn giáo án mẫu hoặc mở hồ sơ dùng giáo án chuẩn
// =========================================================================
(function () {
        var EXCEL_WORKOUT_PROGRAMS = {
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
            }
        };

if (typeof window !== "undefined") {
    window.EXCEL_WORKOUT_PROGRAMS = EXCEL_WORKOUT_PROGRAMS;
}
})();
