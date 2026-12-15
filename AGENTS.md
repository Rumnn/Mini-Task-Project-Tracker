# PROJECT CONTEXT & SKILL ORCHESTRATION

## 1. Tổng quan dự án
- **Tên dự án:** Mini Task & Project Tracker (Hệ thống quản lý công việc & tiến độ dự án cho doanh nghiệp/agency).
- **Thời gian triển khai:** 2 tuần (Thực tập công nghiệp).
- **Cấu trúc thư mục:** 2 thư mục độc lập `/backend` và `/frontend`.
- **Tech Stack:**
  - **Backend:** NestJS (TypeScript), PostgreSQL, Prisma ORM, JWT Auth, Swagger, `class-validator`.
  - **Frontend:** Next.js (App Router, TypeScript), Tailwind CSS, Shadcn/UI, Lucide Icons, TanStack Query (hoặc Axios).

## 2. Quy tắc gọi Skill bắt buộc (Chỉ nạp đúng skill của Phase đang chạy)
- **Mọi Phase:** Tuân thủ `using-superpowers`, `using-agent-skills`, `incremental-implementation` (làm cuốn chiếu từng phần nhỏ, chạy được mới làm tiếp) và `verification-before-completion` (tự kiểm tra code/lệnh trước khi báo xong).
- **Phase 1 (Kiến trúc & DB):** Kích hoạt `spec-driven-development`, `planning-and-task-breakdown`, `writing-plans`, `constraint-driven-development`.
- **Phase 2 (Backend API):** Kích hoạt `api-and-interface-design`, `security-and-hardening`, `test-driven-development`.
- **Phase 3 (Frontend UI):** Kích hoạt `frontend-ui-engineering`, `accessibility-engineering`.
- **Phase 4 (Review, Tối ưu & Deploy):** Kích hoạt `ponytail-audit`, `ponytail-review`, `code-simplification`, `browser-testing-with-devtools`, `shipping-and-launch`, `documentation-and-adrs`.
- **Khi gặp Bug:** Kích hoạt `systematic-debugging` và `debugging-and-error-recovery` (tuyệt đối không sửa mò).
- **Không sử dụng:** Bỏ qua `graphify` hoặc các skill không liên quan đến web app để tiết kiệm context window.