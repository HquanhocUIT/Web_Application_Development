# AI Failure Audit — Lab 5

Ghi nhận các lỗi do AI gây ra trong quá trình làm việc tại `Lab5_Ex`. Chỉ thêm mục khi lỗi đã thực sự xảy ra; không ghi lỗi giả định.

## Incident 001 — Sai đường dẫn khi kiểm tra quy tắc dự án

- **Task:** Tạo `Lab5_Ex/project_rule.md`.
- **Lỗi:** Lệnh PowerShell kiểm tra thư mục Lab 5 và đọc quy tắc Lab 4 dùng đường dẫn bắt đầu bằng `Web_Application_Development\...` trong khi thư mục làm việc hiện tại đã là `Web_Application_Development`. PowerShell báo không tìm thấy đường dẫn.
- **Nguyên nhân:** Không tính đến thư mục làm việc hiện tại khi tạo đường dẫn tương đối.
- **Cách khắc phục:** Chạy lại lệnh với đường dẫn tương đối từ thư mục gốc repository, bỏ tiền tố `Web_Application_Development\`.
- **Kết quả kiểm thử/xác minh:** Lệnh chạy lại xác nhận thư mục `Lab5_Ex` và các exercise tồn tại, đọc được `Lab4_Ex/project_rules.md`, đồng thời xác nhận chưa có thay đổi nào trong `Lab5_Ex` trước khi tạo file quy tắc. Không có file nào bị sửa do lệnh lỗi.
- **Trạng thái:** Đã khắc phục.

## Incident 002 — So khớp tiêu đề thất bại do giải mã ký tự

- **Task:** Kiểm tra trang chạy từ Vite dev server sau khi thiết lập `Ex0`.
- **Lỗi:** Phép kiểm tra PowerShell so sánh chính xác tiêu đề có dấu gạch em dash (`—`) trả về `False`, dù HTML được phục vụ thành công.
- **Nguyên nhân:** Chuỗi response mà `Invoke-WebRequest` giải mã trong môi trường này hiển thị em dash thành `â`; phép kiểm tra so sánh nguyên văn bị lệch encoding.
- **Cách khắc phục:** Kiểm tra cấu trúc thẻ `<title>` và phần ASCII `Exercise 0`, đồng thời kiểm tra endpoint JSX riêng.
- **Kết quả kiểm thử/xác minh:** HTML trả HTTP 200 và biểu thức kiểm tra thẻ title trả `True`; `/src/main.jsx` trả HTTP 200 và có `createRoot`. Đây là lỗi của phép kiểm tra, không phải lỗi hiển thị đã xác nhận trong trình duyệt.
- **Trạng thái:** Đã khắc phục.

## Incident log

Chỉ bổ sung incident tiếp theo khi phát sinh lỗi thực tế. Với mỗi mục, ghi task, lỗi quan sát được, nguyên nhân, cách khắc phục và kết quả kiểm thử hoặc xác minh thực tế.
