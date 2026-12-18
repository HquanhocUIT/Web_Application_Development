# Quy tắc làm việc trong Lab6_Ex

## Cấu trúc và công cụ

- `Lab6_Ex/` có bốn thư mục bài tập `Ex0/`, `Ex1/`, `Ex2/` và `Ex3/`. Cả bốn thư mục hiện đang trống.
- **Stack và trình quản lý gói** — Chưa xác định được vì `Lab6_Ex` chưa có mã nguồn, manifest hoặc lockfile.
- **Lệnh chạy, build và test** — Chưa tìm thấy lệnh nào được khai báo cho `Lab6_Ex` trong repo. Dùng lệnh được tài liệu hoặc cấu hình của bài tập khai báo khi có.

## Quy tắc mỗi lượt

1. Đọc file này ở đầu mỗi lượt làm việc trong `Lab6_Ex`.
2. Chỉ thực hiện đúng tiểu tác vụ được yêu cầu trong tin nhắn hiện tại.
3. Giữ nguyên luồng đang chạy và duy trì hành vi hiện có ngoài phần người dùng yêu cầu thay đổi.
4. Giữ secret ở backend, chẳng hạn trong biến môi trường phía máy chủ. Tránh đưa secret vào mã nguồn, lịch sử Git hoặc dữ liệu gửi đến frontend.
5. Chạy kiểm tra phù hợp với phạm vi thay đổi. Với thay đổi chỉ liên quan đến tài liệu, kiểm tra nội dung và danh sách file thay đổi.
6. Báo các file đã sửa, kết quả công việc và kiểm tra, cùng blocker nếu có, rồi dừng.
