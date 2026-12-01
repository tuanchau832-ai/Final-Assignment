# Sửa thống nhất ba sông — Bá Nguyên, 30/11/2026

> **C?p nh?t 01/12:** [?? xu?t ph?n c?ng m?t tr?m, b?n th?ng](../four-month-pilot-2026-12-01/README.md) thay ng?n s?ch ba tr?m/ba n?m; c?u h?nh ba tr?m demo v?n gi?.

**Phạm vi chính thức:** ba trạm demo tổng cộng, mỗi sông một trạm. Không dùng phương án ba trạm trên Tô Lịch. Bản sửa này thay cách mô tả phạm vi trong gói bàn giao 28/11.

| Mã thống nhất | Sông | Trạng thái theo registry của app |
| --- | --- | --- |
| HWW-TLH-001 | Tô Lịch | replay_loop — phát lại dữ liệu mô phỏng |
| HWW-KNG-001 | Kim Ngưu | live_wokwi — dữ liệu từ Wokwi, vẫn là mô phỏng |
| HWW-NHU-001 | Nhuệ | planned — dự kiến, chưa có dữ liệu đo trong cấu hình |

Đã kiểm lại registry trên main commit 0306ad523e10b99e9ef4c42ebe5a29f94c9be2f0. Backend trả unavailable cho trạm planned và chặn ingest. Đây là kiểm cấu hình/source, không là truy vấn database của một hệ thống đang host. Không thay trạng thái Nhuệ thành có số đo để làm cho demo trông đầy đủ.

## Những gì đã sửa

1. Cost Analysis và Implementation trên nhánh Bá Nguyên: ghi đủ ba sông, một trạm/sông; tách demo hiện tại với triển khai phần cứng giả định 36 tháng.
2. Mô hình ngân sách: gắn đúng mã trạm và sông vào lịch, phân bổ chi phí; không dùng ST-01/02/03 thiếu ánh xạ. Tổng tiền giữ 339.314.885 VND vì số bộ phần cứng vẫn là ba. Công/đi lại phải phục vụ ba sông; **36 tuyến trong cả ba năm**, hai kỹ thuật viên/tuyến và đơn giá đi lại vẫn là allowance chưa kiểm tuyến.
3. Gói source website chung từ đúng final-website 11c97e73: bản đồ 3D, bản đồ điện thoại, Home, Rollout, Cost, simulator nhúng, cảnh trạm và dòng log dùng cùng mã trạm. Marker Nhuệ chuyển sang planned/màu xám, không luân phiên phát cảnh báo như trạm đang đo.
4. Journey trên Nhuệ được ghi rõ là tình huống tương lai sau khi có vận hành; không coi các số trong tình huống đó là dữ liệu Nhuệ hiện tại.
5. Hai tài liệu mô tả WEBSITE_OVERVIEW.md và docs/website/summary.md: sửa ba trạm trên một sông, mã TL-02 trong ví dụ Nhuệ và số tiền cũ. Hai file được chuẩn bị trong source package, không chép đè tài liệu ở nhánh người khác.
6. Word phần chi phí, phụ lục HTML và Word tổng hợp nhóm mới ngày 30/11. Bản tổng hợp giữ nội dung mới của nhóm ở 11c97e73; hồ sơ/ảnh phiên bản cũ vẫn là bằng chứng lịch sử, không là xác nhận cấu hình hiện hành.
7. Thêm kiểm hồi quy ba mã, ba sông và ba data mode; giữ kiểm tính tiền/không tính trùng. Không sửa firmware, registry hay tạo dữ liệu Nhuệ.

## File dùng để bàn giao Tuấn

- [Word phần cost đã sửa](../../../public/documents/ba-nguyen-cost-submission-2026-11-30.docx).
- [Phụ lục phạm vi, ngân sách và ánh xạ trạm](../../../public/documents/ba-nguyen-three-river-correction-2026-11-30.html).
- [Word nhóm tổng hợp dự thảo](../../../public/documents/hanoi-waterwatch-group-compilation-draft-2026-11-30.docx).
- [Nguồn phạm vi](../../three-river-scope-2026-11-30.json), [mô hình ngân sách hiện hành](../../planning-budget-2026-11-28.json).
- [Source/asset manifest](manifest.json), [patch đúng base](final-website-three-rivers.patch), [kiểm trình duyệt](browser-results.json), [kiểm Word](group-word-check.json).

## Giới hạn và trạng thái

Lịch 0/6/6 ánh xạ lần lượt Tô Lịch / Kim Ngưu / Nhuệ cho kịch bản tài chính tương lai; không suy ra tuổi hoạt động của ba demo hiện tại. Đơn giá nguồn vẫn là snapshot 28/11, không gắn nhãn kiểm giá mới ngày 30/11. Phạm vi sửa không làm các khoản ước tính trở thành báo giá hoặc chứng minh nguồn điện/tuyến đi lại khả thi ngoài thực địa.

Build nhánh Bá Nguyên và bản sao shared đã qua; browser 390/1440 kiểm mã/sông, Word/phụ lục và không tràn trang; patch dry apply + hash output qua. Chưa kiểm điện thoại vật lý.

**Publication approved and completed:** final-website commit [f77c8edf](https://github.com/tuanchau832-ai/Final-Assignment/commit/f77c8edfb9883f127565d8f796aa8b3f9de8cd61). See [remote source/hash verification](publication-result.json) and [published diff stat](published-diff-stat.txt). Main and Tuan's separate branch are unchanged. The current branch remains feature/ba-nguyen-cost-analysis. Do not reapply the patch to the already updated shared source.
