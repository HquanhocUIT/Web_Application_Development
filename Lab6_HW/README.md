# Lab6 Homework 1-6

Toàn bộ mã nguồn, owning package/lockfile, WBS, README, .env.example, AI Failure Audit và minh chứng của sáu bài được giữ cùng lịch sử commit thực hiện.

| Bài | Nội dung | Hướng dẫn |
| --- | --- | --- |
| HW1 | Social platform, Firebase Bearer, signed direct upload, Pusher delta-sync | [README](HW1/README.md) |
| HW2 | MCP scanner, accessibility auditor, approval-gated proposal and15-step agent | [README](HW2/README.md) |
| HW3 | Man Dan FC tracker, standings, Stories, CI/CD and Sentry | [README](HW3/README.md) |
| HW4 | Cloudinary signing and EvidencePostCard code contracts | [README](HW4/README.md) |
| HW5 | Three-tool MCP/Playwright QA with explicit human approval | [README](HW5/README.md) |
| HW6 | Exact GitHub Actions Node20 and Sentry/Web Vitals contracts | [README](HW6/README.md) |

## Báo cáo và ảnh

- [Bản Word mới nhất — đã bỏ chữ nhỏ/chú thích dưới ảnh](reports/Lab6_HW1-HW6_Minh_chung_khong_chu_thich.docx)
- [Toàn bộ ảnh gốc và báo cáo đối chiếu](reports/Lab6_HW1-HW6_Anh_goc_va_bao_cao.zip)
- [Nguồn, phạm vi và các phiên bản tài liệu](reports/README.md)

42 ảnh riêng biệt,7 ảnh/bài. Lighthouse cuối mỗi bài là báo cáo thật; sáu desktop run29/12 đạt100/100/100/100. Các bản lưu trước đó vẫn giữ điểm thật/giới hạn riêng, không bị ghi đè.

## Chạy dự án

Cài/chạy từ đúng package và lockfile của từng HW. HW1-HW5 yêu cầu Node24.12+ theo owning package; **HW6 dùng Node20.19+ trong20.x** theo contract. Không dùng chung node_modules. Đọc README của từng bài trước npm ci; không có secret-bearing .env, cache hoặc dependency cài sẵn trong Git.

[Quy tắc chung](project_rules.md), [root CI](../.github/workflows/ci.yml), [read-only requirement review](HW6/REPOSITORY_REVIEW.md). CI giữ job HW3 và thêm quality-gate riêng HW6; push không đồng nghĩa CI đã đạt. Live feed/cloud/hosted Sentry/deployment và các giới hạn còn lại được ghi đúng trong WBS/audit từng bài; không khẳng định tất cả external acceptance đã hoàn tất.
