# Ex 2.2 — QA Commonroom trên localhost

Đo bản production của `Lab6_Ex/Ex0` ở `http://127.0.0.1:4173/` bằng Chrome headless, với cấu hình Firebase web mẫu để mở form. Các thao tác bàn phím chỉ mở, chuyển chế độ và đóng dialog. Lượt đo không gửi form xác thực.

## Accessibility

Playwright MCP `browser_snapshot` hiển thị hai nút `Sign in` và `Create account`. Dialog đăng nhập có `Email address`, `Password` và nút `Sign in`; dialog đăng ký có thêm `Display name` và nút `Create account`. Enter mở dialog từ nút tương ứng và focus đi vào ô đầu tiên. Tab đi từ email sang mật khẩu. Escape đóng dialog và trả focus về nút mở.

**Phát hiện:** Sau khi kích hoạt `Create an account` bên trong dialog đăng nhập, dialog đổi sang `Create account`, nhưng focus vẫn ở nút chuyển chế độ, lúc này mang tên `Sign in`. Ô `Display name` xuất hiện trước nút đó trong thứ tự Tab. Người dùng bàn phím phải quay ngược để tới ô đầu tiên của form mới.

## Hiệu năng

Chrome DevTools MCP ghi **LCP 206 ms**, **INP 1 ms** và **CLS 0,00** trong một trace lab với Tab, Enter và Escape. CPU 1×, mạng không throttle. Chỉ số INP này phản ánh các tương tác trong trace cục bộ.

| Request | Thời gian | Payload đã mã hóa | Tổng truyền |
|---|---:|---:|---:|
| HTML `/` | 127,9 ms | 671 B | 971 B |
| JavaScript chính | 44,5 ms | 104.731 B | 105.031 B |
| CSS chính | 17,0 ms | 1.872 B | 2.172 B |
| Manrope WOFF2 | 14,4 ms | 24.532 B | 24.832 B |
| DM Sans WOFF2 | 6,7 ms | 36.932 B | 37.232 B |

Cả năm request trả `200`. JS, CSS và font có `Access-Control-Allow-Origin: http://127.0.0.1:4173` và `Vary: Origin`. HTML có `Vary: Origin`. DevTools không ghi nhận lỗi console trong lượt đo.

## Diff đề xuất để duyệt

Luồng ToolLoopAgent với model mô phỏng đã gọi custom MCP qua Streamable HTTP để đọc `Ex0/src/components/AuthForm.tsx` và tạo đề xuất dưới đây. Gemini trực tiếp chưa chạy được do thiếu API key. Kiểm tra giữ nguyên source khi chưa duyệt, khi trả lời `NO` và khi đưa sai mã phê duyệt.

```diff
--- a/Ex0/src/components/AuthForm.tsx
+++ b/Ex0/src/components/AuthForm.tsx
@@
   useEffect(() => {
     const dialog = dialogRef.current
-    if (dialog && !dialog.open) dialog.showModal()
-  }, [])
+    if (!dialog) return
+    if (!dialog.open) dialog.showModal()
+    dialog.querySelector('input')?.focus()
+  }, [mode])
```

Đề xuất đang chờ duyệt. Chạy `npm run qa -- --observe --review` sau khi build Ex2, bật app local và custom MCP HTTP rồi cấu hình Gemini key. CLI hiển thị diff và yêu cầu nhập `APPLY <id>` chính xác trước khi ghi component.
