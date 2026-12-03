# Bàn giao bản sửa một trạm, bốn tháng — 01/12/2026

**Đề xuất phần cứng:** một trạm trên sông Tô Lịch trong bốn tháng. App vẫn là demo ba trạm trên ba sông: Tô Lịch replay, Kim Ngưu Wokwi, Nhuệ planned/chưa có dữ liệu đo. Thời gian và vị trí cụ thể chưa được xác nhận.

| Khoản | VND |
| --- | ---: |
| Dựng trạm, bao gồm bộ pH dự phòng và dung dịch ban đầu | 37.023.247 |
| Hai chuyến tháng 2 và 4: công và đi lại | 3.000.000 |
| Cloud, SIM, phần mềm, tin nhắn | 4.004.000 |
| Vật tư bổ sung, không cộng lại bộ dung dịch ban đầu | 700.000 |
| Dự phòng cố định | 10.000.000 |
| **Tổng** | **54.727.247** |

Quỹ 10 triệu bằng khoảng 22,36% của 44.727.247 VND trước dự phòng; không gọi là 20%. Dự phòng có thể dùng cho mẫu lab, sửa chữa và chi phí phát sinh, không phải chi phí phát sinh đã thực sự xảy ra. Chi phí vận hành bình quân bốn tháng trước quỹ dự phòng = 7.704.000 / 4 = 1.926.000 VND/tháng. Đây không là giá dịch vụ duy trì dài hạn.

## Nguồn và cách tính

- [Mô hình chi tiết](../../four-month-pilot-budget-2026-12-01.json), tạo lại bằng `node scripts/four-month-budget.mjs`; danh mục setup giai đoạn 1 kế thừa giá/giả định từ mô hình cũ, không tuyên bố kiểm lại giá 01/12.
- Cloud compute 13 USD/tháng; Postgres 20 GB × 0,30 USD/GB/tháng; dự phòng usage 6 USD/tháng, dùng tỷ giá giả định lịch sử 25.940 VND/USD. Support 300.000 VND/tháng là khoản dự kiến, không phải hợp đồng IoT.
- Connect8 8.000 VND/30 ngày; dự phòng 5 chu kỳ; phí kích hoạt 50.000 là dự kiến cho một SIM. Số chu kỳ tùy ngày bắt đầu/kết thúc. Không gọi 150.000 cho ba SIM là phí một SIM.
- Hóa chất bổ sung 700.000 VND chưa có định lượng theo quy trình thực tế, dùng riêng cho vật tư bổ sung; bộ pH4, pH7 và KCl ban đầu đã tính trong setup.
- Hai chuyến × hai kỹ thuật viên × 600.000 VND và hai lượt × 300.000 VND đi lại = 3.000.000 VND. Ngày công tham khảo thị trường công điện, không là báo giá dịch vụ cảm biến. Công theo dõi từ xa hằng ngày và thu gom cuối vòng đời chưa được định giá riêng.
- Hai chuyến là lịch người dùng yêu cầu. Hướng dẫn thiết bị có thể yêu cầu kiểm tra, vệ sinh hoặc hiệu chuẩn thường xuyên hơn; quỹ dự phòng có thể hỗ trợ chuyến phát sinh nhưng không chứng minh đủ cho mọi tình huống. Mục tiêu sửa trong 48 giờ là đề xuất, không là cam kết dịch vụ.

## Tài liệu cho Tuấn và kiểm tra

- [Word phần cost](../../../public/documents/ba-nguyen-cost-submission-2026-12-01.docx), [phụ lục HTML](../../../public/documents/four-month-pilot-2026-12-01.html), [Word tổng hợp dự thảo](../../../public/documents/hanoi-waterwatch-group-compilation-draft-2026-12-01.docx).
- [Patch website chung theo source final-website đã kiểm](four-month-shared-website.patch) và [manifest](manifest.json). Đây là gói local để duyệt; không áp lên source khác SHA mà không kiểm lại.
- [Kiểm trình duyệt](browser-results.json), [đếm từ](word-count.json), [kiểm Word](group-word-check.json). Word nhóm là bản tổng hợp dự thảo: URL website, ảnh/canvas và xác nhận nhóm cần rà trước khi nộp.
- Giữ file cũ để làm lịch sử; các số 339 triệu, 0/6/6 và 20% không còn là đề xuất hiện hành. Chưa thay file slide/script hoặc app vì người dùng yêu cầu chỉ đọc phần đó trong lượt này.

**Trạng thái bàn giao:** gói này được chia sẻ trên nhánh `feature/ba-nguyen-cost-analysis` theo yêu cầu của Bá Nguyên. Website chung `final-website` cần được tích hợp bằng patch sau khi kiểm đúng phiên bản nguồn; trạng thái patch không đồng nghĩa với đã cập nhật website chung. Main và nhánh riêng của Tuấn không thuộc phạm vi thay đổi. Tuấn có thể dùng hồ sơ này để tổng hợp Word/phụ lục/APA theo phân công.
