# Minh chứng HW1-HW6

**Bản giao nộp theo yêu cầu mới nhất:** [Word không có chú thích/nguồn/URL dưới ảnh](Lab6_HW1-HW6_Minh_chung_khong_chu_thich.docx).

- [Ảnh gốc và sáu báo cáo Lighthouse](Lab6_HW1-HW6_Anh_goc_va_bao_cao.zip)
- [Word có chú thích và nguồn đối chiếu](Lab6_HW1-HW6_Anh_minh_chung.docx)
- [Manifest42 ảnh](screenshots.json), [xác minh bản bỏ chú thích](clean-notes-validation.json), [nguồn và phạm vi](final-provenance.json).

Mỗi bài có7 ảnh riêng biệt; ảnh cuối mỗi bài/toàn bộ tài liệu là Lighthouse thật. Sáu lượt **desktop** mới ngày29/12/2026 đạt100/100/100/100; không suy ra điểm mobile hoặc xóa các báo cáo lịch sử có điểm thấp hơn. HW2/HW5 chỉ đo fixture QA, không chấm MCP Server.

Các ảnh là screenshot Chromium, không ghép điểm. HW1/HW4 dùng identity/storage kiểm thử; HW1 có Mongo Replica Set riêng. MCP read-only đã chạy thật; hồ sơ approval/test cũ được ghi ngày, không gọi công cụ mutating mới. Sentry là SDK thật với receiver/DSN synthetic cục bộ; không khẳng định hosted ingestion, real football feed hay live cloud acceptance.

DOCX đã kiểm tra42 ảnh nhúng gốc/duy nhất và cấu trúc OpenXML; Word mở được read-only nhưng xuất PDF không hoàn tất trong cửa sổ kiểm tra. Không công bố số trang render/PDF thành công. Các bản Word chỉ khác phần trình bày, không đổi ảnh/điểm/thứ tự; bản đầy đủ giữ nguyên để đối chiếu.

Xem [WBS xuất bản](TASK_DECOMPOSITION.md), [rà soát trước push](publication-security-review.json) và publication-manifest.json cho SHA/giới hạn. Các kết quả unit/E2E trong từng HW là những lần chạy đã ghi ngày, không được nhận là chạy lại trong đợt push này. CI mới sẽ tự chạy trên GitHub; chỉ báo trạng thái thực tế.
