# Lab 6 — Cách kiểm tra và minh chứng kỹ năng

Ex0 là frontend xác thực, Ex1 là luồng upload và đăng bài, Ex2 là MCP/QA, và Ex3 là bộ kiểm tra chung. Xem [hướng dẫn repo](../AGENTS.md) và [quy tắc Lab 6](project%20rules.md).

## Bốn cổng kiểm tra của Ex3

Từ gốc repo, chạy `npm ci --prefix Lab6_Ex/Ex0` và lặp lại cho `Ex1`, `Ex2`, `Ex3`. Cài Chromium với `npm exec --prefix Lab6_Ex/Ex3 -- playwright install chromium`. Sau đó chạy `npm run typecheck`, `npm run lint`, `npm run test:unit` và `npm run test:e2e` với `--prefix Lab6_Ex/Ex3`.

Để dùng Chromium hoặc Chrome đã cài ở local, đặt `PLAYWRIGHT_CHROMIUM_EXECUTABLE` thành đường dẫn executable trước khi chạy E2E. CI cài Chromium do Playwright quản lý.

- Vitest dùng jsdom và mock Firebase Auth để kiểm tra vòng đời listener của AuthProvider. Bài kiểm tra feed đưa hai lượt nhận cùng `_id` qua hàm gộp dữ liệu và kiểm tra số bài hiển thị. Ex1 hiện dùng kết quả GET và POST cho feed, chưa có subscription realtime.
- Playwright chạy Chromium headless với UI Ex0 và Ex1, Express và bộ tạo chữ ký S3 của Ex1. [Fixture](Ex3/tests/fixtures/serve.mjs) mock Firebase Auth, dùng kho metadata trong RAM thay MongoDB, và phục vụ S3/CDN qua một HTTP origin cục bộ. Hai ca kiểm tra không dùng secret hay dịch vụ cloud.
- [Workflow Lab 6](../.github/workflows/lab6-pr.yml) chạy cả bốn cổng trên PR và đính kèm ảnh E2E cùng trace khi có lỗi.

## Sáu nhóm minh chứng

| Nhóm | Minh chứng và cách kiểm tra | Giới hạn hiện tại |
|---|---|---|
| TypeScript strict + Zod | [TypeScript strict của Ex2](Ex2/tsconfig.json), [schema Zod v4 của tool](Ex2/src/component-server.ts). Chạy typecheck và `npm test --prefix Lab6_Ex/Ex2` để kiểm tra lời gọi lỗi và hợp lệ. | Ex0 chưa bật TypeScript strict hoặc thêm Zod vào form xác thực. |
| Kiến trúc React 19/Vite | [Entry point dùng `createRoot`](Ex0/src/main.tsx), [AuthProvider](Ex0/src/auth/AuthContext.tsx), [regression về auth listener](Ex3/tests/unit/auth.test.jsx). Chạy build Ex0 và Vitest. | Regression gõ form dùng Firebase mô phỏng. |
| Backend và bảo mật upload | [API Express](Ex1/src/app.js), [policy S3](Ex1/src/upload.js), [model Post](Ex1/src/posts.js), [test avatar](Ex1/test/avatar.test.js). Chạy `npm test --prefix Lab6_Ex/Ex1` và ca đăng bài có ảnh trong Playwright. | E2E dùng MongoDB và S3/CDN mô phỏng. |
| CI/CD và observability | [Workflow PR](../.github/workflows/lab6-pr.yml), [báo cáo đo Chrome DevTools](Ex2/qa-report.md). Chạy bốn cổng local và xem log, ảnh hoặc trace của workflow sau khi có PR. | Chưa có pipeline triển khai, telemetry production hoặc kết quả GitHub Actions cho PR này. |
| Kiểm chứng đầu ra AI | [Test ToolLoopAgent đọc MCP và giữ nguyên file khi chưa duyệt](Ex2/test/transports.test.js). Chạy `npm test --prefix Lab6_Ex/Ex2`. | Dùng model mô phỏng; Gemini trực tiếp cần API key. |
| MCP và accessibility | [Tool đọc component](Ex2/src/component-server.ts), [quan sát browser_snapshot](Ex2/qa-report.md), [E2E bàn phím](Ex3/tests/e2e/lab6.spec.js). Chạy test Ex2 và Playwright. | Các ca bàn phím đã chọn chưa đại diện cho đánh giá WCAG đầy đủ. |
