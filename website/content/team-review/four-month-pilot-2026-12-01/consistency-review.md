# Kiểm thống nhất website — 01/12/2026

Kiểm bản ứng viên local dựa trên final-website 8ffa2f13; không phải website đã host hay phiên bản GitHub đã cập nhật. Ba trạm trong app là demo; thí điểm phần cứng là một trạm Tô Lịch trong bốn tháng.

| Vị trí | Kết quả |
| --- | --- |
| Home | Nêu thiết bị lõi khoảng 14 triệu, ngân sách khoảng 54,7 triệu và thí điểm một trạm/bốn tháng. |
| Implementation / rollout | Chọn Tô Lịch, nền hai tuần, chuyến tháng 2 và 4, quyết định cuối tháng 4. |
| Implementation / bảng chi phí | Setup 37.023.247; hai chuyến 3.000.000; dịch vụ 4.004.000; vật tư 700.000; dự phòng 10.000.000; tổng 54.727.247. |
| Implementation / khả năng chi trả | OPEX 7.704.000/4 = 1.926.000/tháng trước quỹ dự phòng, hộ dân không bị tính phí, nguồn tài trợ ở dạng đề xuất. |
| Appendix E | Ledger 30 dòng; sản phẩm, dịch vụ và dự phòng có nhãn tương ứng. So sánh ba trạm cũ còn trong E2 được đánh dấu lịch sử, không cộng vào dự toán mới. |
| References | Trang Viettel ghi Connect8; nguồn giá và benchmark được liên kết. Các khoản trọn bộ chưa có báo giá không tự gọi là giá bán thực. |
| Word | File cost và bản nhóm dự thảo chứa bảng mới, không còn tổng 339.314.885 hoặc 43.482.944 như tổng hiện hành. Word nhóm vẫn cần URL và kiểm hình/canvas, khai báo nhóm. |
| Mã tính | Đã bỏ import và tham chiếu `planningSummary` 3 năm trong site.ts của bản ứng viên; phép tính giá core và pH dự phòng vẫn tính từ BOM. Tệp dữ liệu lịch sử cũ vẫn tồn tại trong source, không được import bởi site.ts. |

Kiểm phép nhân từng dòng, các nhóm tổng và dự phòng 10 triệu / 44.727.247 = 22,36% đã qua. Sửa nhãn Postgres/Connect8/compute thành mức có nguồn và số lượng giả định; các dòng chưa có giá tương ứng giữ planning amount. Sửa ký tự phân cách giữa các link trong Appendix E.

Hai phiên bản build đã qua; kiểm Chrome giả lập 320/390/768/1440, cuộn bảng chính/phụ lục và tải Word qua; số từ bản ứng viên khoảng 3.675 theo phương pháp trong word-count.json. Patch cập nhật 5 file khớp base, dry apply và hash qua. Không kết luận 700.000 vật tư là đủ, 48 giờ là cam kết, hay hai chuyến đáp ứng mọi hướng dẫn thiết bị. Giá/nguồn ngày 28/11 không được tuyên bố đã kiểm lại đồng loạt 01/12. Chưa kiểm điện thoại vật lý, website đã host, hoặc tài liệu slide/script; Word bản nhóm là dự thảo.
