# Kiểm giá công khai cho các khoản dự kiến — 01/12/2026

Phạm vi: toàn bộ các dòng planning amount trong mô hình `four-month-pilot-budget-2026-12-01.json`. Giá tham khảo không chứng minh thiết bị tương thích, đủ phụ kiện hoặc có thể đặt mua với số lượng/địa điểm này. Không thay tổng dự toán trong lượt rà này.

| Khoản hiện tại | Kết quả tra | Ý nghĩa |
| --- | --- | --- |
| Khung/gá/lồng 2.000.000 | Chưa xác minh được giá niêm yết cho bộ chế tạo đúng kích thước và điều kiện lắp trạm | Giữ dự kiến, không nói không tồn tại sản phẩm có giá. |
| Hộp ắc quy 600.000 | Có [tủ ắc quy 40Ah](https://baogiatot.com/amp/san-pham/tu-dung-ac-quy-ares-arc2.html) nhưng loại bốn bình; chưa thấy giá phù hợp cho một bình AGM có thông gió và bảo vệ ngoài trời | Chưa đủ thay dòng dự kiến. |
| Dây/ống/đầu nối 500.000 | Bảng [CADIVI do đại lý đăng](https://kimquang.com.vn/wp-content/uploads/2022/03/bang-gia-day-cap-dien-cadivi.pdf) ghi VCmo/LF 2x1.5 21.211 đ/m có VAT 8%, 10m là 212.110 đ | Đây là giá dây tham khảo, chưa chứng minh phù hợp ngoài trời hay bao gồm ống, đầu nối, giao hàng. Không coi 212.110 là giá cả bộ. |
| Cầu chì/cách ly/terminal 400.000 | Có giá các linh kiện rời trên thị trường, chưa chọn mã, định mức, số lượng và phụ kiện cho bộ DC | Cần BOM chi tiết trước khi chuyển thành tổng giá niêm yết. |
| Tiếp địa/chống sét 500.000 | Có sản phẩm rời, chưa chứng minh loại, số lượng, điều kiện đất và phạm vi lắp đặt | Giữ dự kiến. |
| Giao tiếp analog/phụ kiện 150.000 | [Module ADS1115 HdShop](https://linhkienhdshop.com/products/module-ads1115-i2c-arduino-stm32) 130.000 đ/chiếc | Ví dụ linh kiện có giá; chưa chứng minh thiết kế cần ADS1115 hoặc khoản 150.000 chỉ gồm một module. |
| Tích hợp 3.600.000; lắp đặt 1.200.000; khảo sát 1.200.000; đào tạo 1.200.000; hai chuyến nhân công 2.400.000 | [FDI Care](https://fdicare.vn/san-pham/don-gia-thi-cong-dien-nha-xuong-fdi-care.html) nêu 450.000–600.000 đ/ngày thợ chính; [Tia Sáng](https://vienthongtiasang.vn/bao-gia-thi-cong-dien-nhe-2025/) 500.000–800.000 đ/ngày thợ điện | Benchmark ngành gần, không báo giá đúng firmware, thiết bị quan trắc, đào tạo hay hai chuyến; số công là giả định. |
| Dịch vụ đối chứng 1.500.000 | Chưa tìm được niêm yết trọn gói đúng bộ thiết bị/chỉ tiêu/địa điểm trong lượt rà | Giữ dự kiến. |
| Giao quốc tế 1.000.000 | Chưa có cước đúng kiện, quốc gia, trọng lượng, ắc quy và địa chỉ | Giữ dự kiến. |
| Giao nội địa 200.000 | [Lalamove](https://www.lalamove.com/vi-vn/blog/xe-tai-cho-hang-500kg) đăng xe tải 500kg Hà Nội từ 110.000 đ | Giá khởi điểm tham khảo năm 2024, không báo giá tuyến dự án. |
| Đi lại triển khai 300.000 và hai lượt bảo dưỡng 600.000 | Chưa có tuyến, phương tiện và địa chỉ; giá giao hàng không phải giá chở nhân sự | Giữ dự kiến. |
| Dự phòng thuế/cung ứng 1.696.595 | Đây là quỹ phân bổ trong mô hình cũ; không là mặt hàng hay thuế suất | Giữ đúng nhãn dự phòng; cần tính lại khi có cơ sở nhập khẩu thực. |
| Render compute 1.348.880 | [Render](https://render.com/articles/how-much-does-cloud-application-hosting-cost-for-small-businesses) nêu ví dụ 13 USD/tháng theo snapshot 7/2026 | Đây là ví dụ có nguồn, giá hiện hành/cấu hình cần kiểm trước mua; quy đổi theo tỷ giá lịch sử. |
| Postgres 20 GB 622.560 | Render cùng nguồn nêu 0,30 USD/GB/tháng | Đơn giá có nguồn; 20 GB và 4 tháng là giả định. |
| Cloud usage reserve 622.560 | Render nêu 0,15 USD/GB vượt định mức, không niêm yết khoản cố định 6 USD/tháng | 6 USD là khoản dự phòng, không phải giá gói Render. |
| Hỗ trợ phần mềm 1.200.000 | [Code Tốt](https://codetot.com/dich-vu-web/bao-tri-website/) công bố gói bảo trì website từ 150.000 đ/tháng | Có benchmark website nhưng không chứng minh gói 300.000 bao gồm backend, IoT, bảo mật và khắc phục lỗi dự án. |
| SIM Connect8 40.000 | [Viettel](https://iot.viettel.vn/) công bố 8.000 đ/30 ngày | Đơn giá có nguồn; 5 chu kỳ giả định, cần kiểm điều kiện mua. Nhãn gộp 'listing or planning' trên website nên được cải thiện khi cập nhật. |
| Tin nhắn thêm 120.000 và kích hoạt SIM 50.000 | Chưa có khối lượng, loại tin nhắn, đơn giá áp dụng hoặc phí kích hoạt cho một SIM | Giữ dự kiến. Connect8 có 10 SMS nội mạng theo trang Viettel; không tự cộng trùng hay coi đủ mọi cảnh báo. |
| Vật tư bổ sung 700.000 | [Hanna HI93703-0](https://dauthau.asia/ketqua/luachon-nhathau/mua-vat-tu-hoa-chat-phuc-vu-cong-tac-xet-nghiem-nuoc-thuc-pham-khi-nam-2026-2950196.html) có kết quả mua sắm tham khảo 1.246.000 đ/lọ | Đây là giá trong kết quả đấu thầu, không là giá checkout/khẳng định tương thích SEN0710. Dù vậy cho thấy 700.000 chưa được chứng minh đủ nếu cần mua chuẩn độ đục riêng. Starter pH/KCl 1.048.000 đã tính trong setup. |
| Dự phòng chung 10.000.000 | Không là mặt hàng; quỹ cho rủi ro, lab và sửa chữa | Không có đơn giá niêm yết để xác minh. |

**Kết luận:** tìm được giá công khai cho một số thành phần và benchmark cho các dịch vụ gần; không đủ bằng chứng kết luận toàn bộ các bộ/gói ước tính là không có giá trên thị trường hay đủ căn cứ đổi cả dòng thành giá niêm yết. Mức 700.000 cho vật tư và 48 giờ sửa chữa cần đặc biệt thận trọng; không tự gọi là đã được đảm bảo. Không sửa số hoặc cam kết mua hàng trong lượt kiểm.
