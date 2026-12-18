# Hướng dẫn làm việc trong repository

Repository chứa các bài lab độc lập. Xác định package sở hữu tính năng qua `package.json` và lockfile cùng thư mục trước khi cài dependency hoặc chạy script. Với package dùng `package-lock.json`, dùng npm và `npm ci` để cài đúng phiên bản đã khóa.

## Setup và kiểm tra Lab 6

- Dùng Node.js 22.12 trở lên và npm. Từ gốc repo, chạy `npm ci --prefix Lab6_Ex/Ex0`, rồi làm tương tự cho `Ex1`, `Ex2` và `Ex3`.
- Ex0 dùng `npm run dev --prefix Lab6_Ex/Ex0` và `npm run build --prefix Lab6_Ex/Ex0`.
- Ex1 dùng `npm start --prefix Lab6_Ex/Ex1` cho Express, `npm run dev:frontend --prefix Lab6_Ex/Ex1` cho frontend và `npm run build:frontend --prefix Lab6_Ex/Ex1` để build frontend. Chạy `npm test --prefix Lab6_Ex/Ex1` để kiểm tra backend.
- Ex2 dùng `npm run build --prefix Lab6_Ex/Ex2`, rồi `npm start --silent --prefix Lab6_Ex/Ex2` cho stdio hoặc `npm run start:http --prefix Lab6_Ex/Ex2` cho HTTP. `npm test --prefix Lab6_Ex/Ex2` kiểm tra MCP và luồng phê duyệt mô phỏng.
- Ex3 có bốn cổng kiểm tra `npm run typecheck`, `npm run lint`, `npm run test:unit` và `npm run test:e2e`. Chạy các lệnh với `--prefix Lab6_Ex/Ex3` từ gốc repo. Cài Chromium cho Playwright bằng `npm exec --prefix Lab6_Ex/Ex3 -- playwright install chromium` trước khi chạy E2E.
- Đọc thêm [quy tắc Lab 6](Lab6_Ex/project%20rules.md) và [README Lab 6](Lab6_Ex/README.md).

## Phạm vi và code style

- Áp dụng file này trong repo. Khi sửa file trong thư mục có `AGENTS.md` riêng, đọc các file hướng dẫn từ gốc đến thư mục đó. Hướng dẫn gần file nhất áp dụng trong cây con của nó và được ưu tiên khi có khác biệt về quy ước cục bộ.
- Giữ phạm vi của yêu cầu hiện tại, tôn trọng thay đổi đang có trong worktree và giữ API, dữ liệu cũ cùng các luồng đã hoạt động.
- Theo style của package sở hữu file. Dùng TypeScript cho module TS hiện có, tên rõ nghĩa và async/await cho I/O. Kiểm tra dữ liệu ở biên hệ thống và dùng cấu hình ESLint đã kiểm tra trên CI.
- Giữ credential thật ở backend. Chỉ đưa placeholder vào `.env.example`. Tránh commit `.env`, dependency cài cục bộ, build output, cache hoặc file khóa tạm của Word.

## Pull request

- Mỗi PR mô tả mục tiêu, phạm vi thay đổi, cách kiểm tra và phần còn giới hạn. Cập nhật lockfile cùng manifest khi thay đổi dependency.
- Với PR Lab 6, xác nhận bốn cổng Ex3 đều đạt. Nêu mock và phần tích hợp chưa chạy thật. Đính kèm ảnh khi thay đổi giao diện hoặc khi đề bài yêu cầu minh chứng.
- Kiểm tra diff trước khi commit và báo kết quả từng kiểm tra. Tài liệu riêng của từng bài có thể bổ sung cách chạy và yêu cầu kiểm thử trong phạm vi của bài đó.
