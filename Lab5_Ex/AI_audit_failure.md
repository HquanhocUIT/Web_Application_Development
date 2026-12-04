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

## Incident 003 — Nội dung tràn ngang ở viewport mobile

- **Task:** Responsive design cho `Ex0`.
- **Lỗi:** Ảnh chụp ở viewport 390px cho thấy phần mô tả trong header và panel nội dung bị cắt ở mép phải.
- **Nguyên nhân:** Chiều rộng shell và nội dung trong header dạng flex chưa được giới hạn rõ ở màn hình hẹp; phần mô tả có thể giữ kích thước nội tại thay vì xuống dòng.
- **Cách khắc phục:** Đặt shell bằng `width: calc(100% - 2rem)` cùng `max-width`, cho nội dung header và mô tả co theo chiều rộng khả dụng, đồng thời giảm cỡ chữ tối thiểu của tiêu đề.
- **Kết quả kiểm thử/xác minh:** Headless Chrome ở viewport 390px báo document scroll width 375px, app width 343px, mô tả xuống 2 dòng, grid một cột và các nút cao 44px. Ở viewport 1440px, grid có ba cột. Không còn tràn ngang sau sửa.
- **Trạng thái:** Đã khắc phục.

## Incident 004 — QA profile Chrome bị khóa khi dọn dẹp

- **Task:** Dọn môi trường sau kiểm tra responsive desktop/mobile.
- **Lỗi:** Xóa profile Chrome tạm thất bại vì một tiến trình headless Chrome vẫn giữ file cache và lock.
- **Nguyên nhân:** Kết thúc phiên lệnh chưa dừng tiến trình Chrome con được khởi chạy cho QA.
- **Cách khắc phục:** Xác định PID của tiến trình QA từ log khởi chạy, dừng đúng PID đó, xác minh tiến trình đã thoát rồi xóa lại profile.
- **Kết quả kiểm thử/xác minh:** Profile tạm cùng screenshot và script QA đã được xóa; không file dự án nào bị xóa nhầm.
- **Trạng thái:** Đã khắc phục.

## Incident 005 — Bộ đếm trang chưa có vai trò trạng thái truy cập được

- **Task:** Rà soát accessibility cho phân trang của `Ex0`.
- **Lỗi:** Bộ đếm trang dùng `aria-label` trên `span` chung chung, nên nhãn này không đảm bảo được công bố như trạng thái cho công nghệ hỗ trợ khi đổi trang.
- **Nguyên nhân:** Dùng thuộc tính ARIA trên phần tử không có vai trò ngữ nghĩa phù hợp và không đánh dấu nội dung cập nhật động.
- **Cách khắc phục:** Đổi bộ đếm sang phần tử `<output>` với `aria-live="polite"`, đồng thời hiển thị “Page n of m”.
- **Kết quả kiểm thử/xác minh:** `npm run lint`, `npm run test` (9/9) và `npm run build` đều thành công sau sửa; JSX dùng `<output aria-live="polite">` để công bố trang hiện tại.
- **Trạng thái:** Đã khắc phục.

## Incident 006 — Sai đường dẫn tương đối khi lấy lockfile frontend mẫu

- **Task:** Thiết lập dependency frontend cho `Ex1` khi npm registry không truy cập được.
- **Lỗi:** Lệnh PowerShell tìm `Ex0/package-lock.json` từ `Ex1/frontend` bằng đường dẫn thiếu một cấp thư mục; các lệnh tiếp theo không tìm thấy file lock.
- **Nguyên nhân:** Tính sai vị trí tương đối từ thư mục frontend.
- **Cách khắc phục:** Dùng đường dẫn `../../Ex0/package-lock.json`, đổi metadata tên package trong lockfile, rồi cài offline.
- **Kết quả kiểm thử/xác minh:** `npm ci --offline` cài thành công 149 package; `npm run lint` và `npm run build` ở frontend đều đạt.
- **Trạng thái:** Đã khắc phục.

## Incident 007 — Lệnh dọn junction Node modules báo lỗi

- **Task:** Dọn liên kết tạm tới dependency frontend sau khi lint backend.
- **Lỗi:** `Remove-Item` báo `NullReferenceException` khi xóa junction `backend/node_modules`.
- **Nguyên nhân:** PowerShell cmdlet không xử lý junction tạm này thành công trong phiên shell.
- **Cách khắc phục:** Xác minh target junction, xóa chính junction bằng `fs.rmdirSync`, rồi kiểm tra lại target frontend vẫn còn nguyên.
- **Kết quả kiểm thử/xác minh:** Junction backend đã được gỡ; `frontend/node_modules` vẫn tồn tại. Lint backend và `node --check` cho các file nguồn đều thành công trước bước dọn dẹp.
- **Trạng thái:** Đã khắc phục.

## Incident log

Chỉ bổ sung incident tiếp theo khi phát sinh lỗi thực tế. Với mỗi mục, ghi task, lỗi quan sát được, nguyên nhân, cách khắc phục và kết quả kiểm thử hoặc xác minh thực tế.

## Incident 008 — PowerShell chặn npm shim khi lint backend

- **Task:** Lint backend sau khi thêm PATCH endorse endpoint.
- **Lỗi:** Lệnh `npm run lint` không chạy; PowerShell chặn `D:\node\npm.ps1` theo execution policy.
- **Nguyên nhân:** Lệnh gọi tên shim `npm` thay vì Windows command shim `npm.cmd`.
- **Cách khắc phục:** Chạy lại bằng `npm.cmd run lint` trong khi tạm nối `node_modules` backend tới dependency frontend có sẵn.
- **Kết quả kiểm thử/xác minh:** Backend lint thành công; junction tạm được gỡ sau lệnh.
- **Trạng thái:** Đã khắc phục.

## Incident 009 — Vite API proxy không khớp với IPv4 test fixture

- **Task:** Kiểm tra tích hợp frontend với API fixture trong vòng QA Ex1.
- **Lỗi:** Chrome nhận trạng thái API unavailable; log Vite ghi `ECONNREFUSED ::1:3000`, trong khi fixture lắng nghe tại `127.0.0.1:3000`.
- **Nguyên nhân:** Proxy dùng hostname `localhost` và Node phía proxy chọn loopback IPv6, còn fixture chỉ bind IPv4.
- **Cách khắc phục:** Đổi đích proxy Vite thành `http://127.0.0.1:3000`.
- **Kết quả kiểm thử/xác minh:** Chrome headless nhận dữ liệu fixture, hiển thị trạng thái `Live from MongoDB`, thông tin reel và nút endorse; test server fixture không phải MongoDB thật.
- **Trạng thái:** Đã khắc phục.

## Incident 010 — Sai đích junction khi chuẩn bị lint Ex2

- **Task:** Dùng dependency frontend Ex1 có sẵn để lint frontend Ex2 trong môi trường chưa cài package.
- **Lỗi:** Tạo junction dùng đường dẫn `..\Ex1\frontend\node_modules` từ `Ex2/frontend`, khiến PowerShell không tìm thấy đích; bước dọn cũng báo không có junction để xóa.
- **Nguyên nhân:** Tính thiếu một cấp thư mục tương đối từ frontend Ex2.
- **Cách khắc phục:** Dùng đích `..\..\Ex1\frontend\node_modules` và chỉ gỡ junction sau khi tạo thành công.
- **Kết quả kiểm thử/xác minh:** Junction được tạo và dọn thành công ở lần chạy lại; lint sau đó phát hiện cấu hình JSX cần plugin React (Incident 011).
- **Trạng thái:** Đã khắc phục.

## Incident 011 — ESLint core không tính import được dùng trong JSX

- **Task:** Lint giao diện React Ex2.
- **Lỗi:** ESLint báo component imports và `AppContent` không được dùng dù chúng xuất hiện trong JSX.
- **Nguyên nhân:** Cấu hình ban đầu chỉ dùng core `no-unused-vars`, không bật rule nhận diện biến được tham chiếu trong JSX.
- **Cách khắc phục:** Thêm `eslint-plugin-react` và cấu hình flat recommended rules.
- **Kết quả kiểm thử/xác minh:** Cấu hình đã được cập nhật. Chưa chạy lại lint vì dependency install bị chặn/kẹt khi kết nối npm registry trong môi trường này.
- **Trạng thái:** Đã sửa; lint cần xác minh sau khi cài dependency.

## Incident 012 — Mock history chưa mô phỏng Mongoose `.lean()`

- **Task:** Kiểm thử REST history handler Ex2.
- **Lỗi:** Test history thất bại vì response body rỗng; mock query dừng ở `.limit()` trong khi controller tiếp tục gọi `.lean()`.
- **Nguyên nhân:** Fixture do AI viết không phản ánh đủ chain của Mongoose query.
- **Cách khắc phục:** Bổ sung `.lean()` vào mock, trả danh sách từ lời gọi đó.
- **Kết quả kiểm thử/xác minh:** Backend test chạy lại đạt 11/11; lint backend cũng đạt bằng dependency ESLint có sẵn.
- **Trạng thái:** Đã khắc phục.

## Incident 013 — PowerShell cleanup không xóa được junction kiểm tra lint

- **Task:** Chạy ESLint backend Ex2 bằng dependency có sẵn của Ex1.
- **Lỗi:** `Remove-Item` báo `NullReferenceException` khi xóa junction `backend/node_modules` sau lint.
- **Nguyên nhân:** PowerShell xử lý junction trong workspace này không ổn định; junction đã được xác minh trỏ tới `Ex1/frontend/node_modules`.
- **Cách khắc phục:** Xóa đúng junction đã xác minh bằng `cmd.exe rmdir`, không đụng tới thư mục đích.
- **Kết quả kiểm thử/xác minh:** ESLint backend chạy thành công; xác minh junction đã được dọn và không còn trong `Ex2/backend`.
- **Trạng thái:** Đã khắc phục.
