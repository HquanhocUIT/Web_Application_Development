# Ex 1.1a — Upload có chữ ký S3

Chạy `npm ci`, sao chép `.env.example` thành `.env`, điền cấu hình backend rồi chạy `npm start`. Dùng Firebase project tương ứng với frontend Lab 6 và cấp quyền đọc tài khoản người dùng cho Firebase Admin để kiểm tra token bị thu hồi. IAM của backend cần quyền `s3:PutObject` và `s3:GetObject` dưới `uploads/` trong bucket đã cấu hình. Với upload từ trình duyệt, cấu hình CORS của bucket cho phép `POST` từ origin của ứng dụng.

Gửi `POST /api/v1/uploads/sign` với header `Authorization: Bearer <Firebase ID token>`, `Content-Type: application/json` và JSON như sau:

```json
{"contentType":"image/png","size":12345}
```

`size` là kích thước file tính theo byte, từ 1 byte đến 10 MiB. MIME type hỗ trợ gồm `image/jpeg`, `image/png`, `image/webp` và `application/pdf`. Policy khóa object key, MIME khai báo và kích thước upload. MIME khai báo là metadata do client cung cấp, còn việc nhận diện nội dung file diễn ra ở bước xử lý file sau upload.

Khi nhận kết quả, tạo `FormData`, thêm nguyên các mục trong `fields` trước, thêm file ở field `file` cuối cùng, rồi gửi POST đến `url` do API trả về. Để trình duyệt tự đặt header `Content-Type` cho multipart. Chữ ký có hiệu lực tối đa 120 giây. Chạy `npm test` để kiểm tra endpoint ở môi trường cục bộ.

## Ex 1.1b — Form soạn bài

Sao chép `frontend/.env.example` thành `frontend/.env.local` và điền cấu hình web công khai của cùng Firebase project. Giữ cấu hình và secret của backend trong `.env` ở gốc Ex1. Chạy `npm start` và `npm run dev:frontend` trong hai terminal. Frontend chuyển `/api` tới backend cổng 3001. Có thể build và chạy thử production với `npm run build:frontend` và `npm run preview:frontend`.

Đăng nhập bằng tài khoản Firebase có sẵn, điền bản nháp và chọn ảnh JPEG, PNG hoặc WebP. Nếu xin chữ ký hoặc upload thất bại, form giữ dữ liệu để thử lại.

## Ex 1.1c — Tạo và hiển thị bài

Đặt `CDN_BASE_URL` thành URL HTTPS công khai phục vụ đúng object key từ bucket S3. Ví dụ, nếu CDN gắn bucket tại `/media/`, đặt `CDN_BASE_URL=https://cdn.example.com/media/`. Đặt `MONGODB_URI` và `MONGODB_DB` cho MongoDB của backend.

Signing API trả thêm `imageUrl`. Sau khi upload thành công, frontend gửi JSON `{title, content, imageUrl}` đến `POST /api/v1/posts`. Backend đối chiếu URL nguyên vẹn với lượt cấp chữ ký của UID đã xác thực và kiểm tra MIME, kích thước từ S3 trước khi ghi metadata vào MongoDB. Gửi lại cùng ảnh và metadata trả về bài đã tạo, thuận tiện khi thử lại sau lỗi mạng.

`GET /api/v1/posts` trả tối đa 50 bài mới nhất của người dùng đã đăng nhập. Ảnh được hiển thị từ URL CDN lưu trong bài. Ex1 trước bài này chưa có luồng đọc hoặc dữ liệu GridFS trong mã nguồn. Các lượt ghi mới lưu metadata trong MongoDB và giữ file ở S3.

## Ex 1.2 — Backend và ảnh đại diện

Backend dùng Express 5 và Mongoose 8. Model Post lưu `authorUid`, `mediaUrl`, `caption`, tiêu đề nếu có, và timestamps. Backend lấy tác giả từ Firebase ID token. Feed theo tác giả dùng index `{ authorUid: 1, createdAt: -1, _id: -1 }`. Lúc khởi động, backend bổ sung các trường chuẩn cho bài đã lưu theo định dạng Ex 1.1c. API tiếp tục nhận tên trường `imageUrl` và `content` từ form hiện có.

S3 POST policy ràng buộc giá trị `Content-Type` và kích thước đã khai báo, với thời hạn 120 giây.

`POST /api/v1/uploads/avatar` nhận một file multipart trong trường `avatar` sau khi xác minh Firebase ID token. Backend giữ file tối đa 5 MiB trong RAM, xác định JPEG, PNG hoặc WebP từ magic bytes, rồi lưu vào S3 và trả `{ "imageUrl": "https://cdn.example.com/avatars/…" }`. Cấp thêm `s3:PutObject` dưới prefix `avatars/` cho IAM của backend và phục vụ prefix này qua cùng CDN.
