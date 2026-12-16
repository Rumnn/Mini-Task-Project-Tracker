# Thiết kế hệ thống Mini Task & Project Tracker

## Phạm vi và kiến trúc

Ứng dụng phục vụ một nhóm làm việc chung trong doanh nghiệp hoặc agency. Thành viên theo dõi toàn bộ dự án và tiến độ của nhóm. Quản trị viên lập dự án, giao việc và quản lý nội dung. Quyền cập nhật tiến độ của thành viên gắn với người phụ trách từng công việc.

```mermaid
flowchart LR
  A[Trình duyệt] -->|HTTPS /tracker-api| B[Next.js trên Vercel]
  B -->|REST và Bearer token| C[NestJS]
  C -->|Prisma Client| D[(PostgreSQL)]
```

Next.js cung cấp các trang đăng nhập, tổng quan, danh sách dự án, bảng Kanban và nhân sự. Axios chuyển yêu cầu đến đường dẫn cùng origin. Next.js chuyển tiếp sang API cấu hình bằng BACKEND_URL. TanStack Query quản lý dữ liệu đã tải và cập nhật bộ nhớ đệm sau thao tác ghi. NestJS tổ chức nghiệp vụ theo module Auth, Users, Projects, Tasks và Dashboard. ValidationPipe kiểm tra DTO và từ chối thuộc tính ngoài hợp đồng. Swagger mô tả API tại `/api/docs`.

## Mô hình dữ liệu

| Bảng | Khóa và thuộc tính nghiệp vụ | Ràng buộc |
| --- | --- | --- |
| User | UUID, email, password đã băm, fullName, role, createdAt | Email duy nhất. Vai trò mặc định MEMBER. |
| Project | UUID, name, description, status, ownerId, createdAt | Mỗi dự án có một chủ sở hữu. Trạng thái ACTIVE, COMPLETED hoặc ARCHIVED. Có chỉ mục ownerId. |
| Task | UUID, title, description, status, priority, deadline, projectId, assigneeId, createdAt, updatedAt | Mỗi task thuộc một dự án. Người phụ trách và hạn chót có thể để trống. Mức ưu tiên LOW, MEDIUM hoặc HIGH. |

Một User sở hữu nhiều Project và có thể nhận nhiều Task. Một Project chứa nhiều Task. Khóa ngoại chặn xóa chủ sở hữu còn dự án và chặn xóa dự án còn task. Khi xóa người phụ trách, PostgreSQL đặt assigneeId về NULL. Chỉ mục ghép (projectId, status) hỗ trợ truy vấn bảng công việc, chỉ mục assigneeId hỗ trợ lọc theo nhân sự.

## Các quyết định kiến trúc đã áp dụng

| ADR | Bối cảnh và quyết định | Hệ quả |
| --- | --- | --- |
| 01 · NestJS | Trong hai tuần, nhóm cần triển khai nhiều tài nguyên dùng chung kiểm tra dữ liệu và quyền. Chọn module, DTO và guard của NestJS để xác định trách nhiệm tại từng endpoint. | Có thể kiểm thử chính API qua HTTP. Mỗi DTO cần duy trì đồng bộ với đặc tả Swagger. |
| 02 · PostgreSQL và Prisma | Quan hệ dự án, người phụ trách và công việc có ràng buộc khi xóa. Dùng khóa ngoại PostgreSQL, lưu schema và migration cùng mã nguồn, sinh Prisma Client từ schema. | Kiểu dữ liệu hỗ trợ kiểm tra khi biên dịch. Khi phát hành cần sinh client cho môi trường đích và áp dụng migration. |
| 03 · JWT | Frontend và API triển khai độc lập. Chọn Bearer JWT ký HS256 có thời hạn một giờ. Guard xác minh chữ ký, lấy người dùng từ sub và đọc quyền hiện hành từ CSDL. | Thay đổi quyền có hiệu lực ở yêu cầu tiếp theo. Mỗi yêu cầu bảo vệ cần đọc User. Token trong localStorage có thể bị đọc nếu trang gặp XSS. Đăng xuất xóa bản token trên trình duyệt. |
| 04 · Next.js App Router | Các màn hình dùng chung bố cục và phiên đăng nhập nhưng bảng công việc cần tương tác phía client. App Router cung cấp layout chung và route động theo mã dự án. | Có thể triển khai frontend riêng. Đường chuyển tiếp API phụ thuộc cấu hình khi build. |

## Luồng nghiệp vụ

1. Người dùng gửi email và mật khẩu. API chuẩn hóa email, so sánh bcrypt rồi cấp JWT. Workspace tải danh sách nhân sự để hiển thị danh tính và điều khiển theo vai trò.
2. Quản trị viên tạo dự án. API lấy ownerId từ danh tính đã xác thực. Trong bảng dự án, quản trị viên tạo task, chọn người phụ trách và hạn chót. Task mới mặc định TODO và MEDIUM.
3. Khi kéo thẻ hoặc chọn trạng thái, giao diện cập nhật vị trí tạm thời và gửi PATCH. Quản trị viên được cập nhật mọi task. Với thành viên, API kiểm tra trường thay đổi và ràng buộc assigneeId ngay trong câu lệnh cập nhật. Nếu ghi thất bại, giao diện phục hồi thẻ và tải lại dữ liệu.
4. Dashboard đọc tổng dự án, số task theo trạng thái và danh sách sắp đến hạn trong một giao dịch Repeatable Read. Tổng task bằng tổng bốn nhóm TODO, IN_PROGRESS, REVIEW, DONE. Danh sách sắp đến hạn gồm task chưa DONE với hạn nằm từ thời điểm truy vấn đến 72 giờ sau, sắp theo hạn tăng dần.
