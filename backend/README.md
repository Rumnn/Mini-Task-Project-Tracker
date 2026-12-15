# Khởi tạo DB phát triển
     
Chạy PowerShell từ thư mục gốc dự án với Node.js 20.19+ và PostgreSQL. Dùng database riêng cho dữ liệu mẫu. Lệnh kiểm tra đếm toàn bộ bản ghi trong database này.

```powershell
cd backend
npm.cmd install
Copy-Item .env.example .env
notepad .env
```

Điền DATABASE_URL của database phát triển và đặt SEED_PASSWORD cho ba tài khoản mẫu. Mã hóa phần ký tự đặc biệt trong mật khẩu của URL theo percent-encoding. Chỉ sao chép tệp mẫu trong lần đầu thiết lập.

Nếu cần PostgreSQL mới bằng Docker Desktop, đoạn sau tạo container trên cổng 5432 của localhost và tạo sẵn database mini_tracker. Điền mật khẩu PostgreSQL đã chọn vào DATABASE_URL.

```powershell
$credential = Get-Credential -UserName postgres -Message 'Chọn mật khẩu PostgreSQL phát triển'
$env:POSTGRES_PASSWORD = $credential.GetNetworkCredential().Password
docker run --name mini-tracker-pg -e POSTGRES_PASSWORD -e POSTGRES_DB=mini_tracker -p 127.0.0.1:5432:5432 -d postgres:16
Remove-Item Env:POSTGRES_PASSWORD
docker exec mini-tracker-pg pg_isready -U postgres -d mini_tracker
```

Khi PostgreSQL đã nhận kết nối, chạy tuần tự trong backend. Dừng ở lệnh đầu tiên trả mã lỗi. Migration ban đầu đã nằm trong prisma/migrations.

```powershell
npm.cmd run db:validate
npm.cmd run db:generate
npm.cmd run typecheck
npm.cmd run db:migrate
npm.cmd run db:status
npm.cmd run db:seed
npm.cmd run db:verify
npm.cmd run db:seed
npm.cmd run db:verify
```

Nghiệm thu khi migrate status báo database đã cập nhật và cả hai lần verify in `PostgreSQL OK | 1 ADMIN, 2 MEMBER | 2 projects | 8 tasks | 2 per status`. Lệnh verify truy vấn dữ liệu qua Prisma Client và kiểm tra từng trạng thái trong từng dự án.

Email mẫu là admin@example.test, linh@example.test và nam@example.test. Seed dùng bcrypt và một transaction. Lần chạy lại giữ các bản ghi mẫu đã có, kể cả mật khẩu và thay đổi do người dùng thực hiện.

## Chạy REST API và test

Từ thư mục `backend`, dùng Node.js 20.19+ và PostgreSQL đã migrate. Với container `mini-tracker-pg-5433`, đặt cổng trong `DATABASE_URL` là `5433`. API đọc `JWT_SECRET` từ môi trường hoặc `.env`. Khi thiết lập mới, tạo khóa bằng `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"` rồi lưu kết quả vào `JWT_SECRET` trong `.env`. Giữ khóa riêng cho từng môi trường.

```powershell
npm.cmd install
npm.cmd run db:generate
npm.cmd run typecheck
npm.cmd test
npm.cmd start
```

`npm test` build TypeScript rồi chạy unit test Auth và e2e qua HTTP với PostgreSQL. E2e tự tạo tài khoản, dự án và task gắn với lần chạy, rồi dọn chúng. Chạy trên database phát triển hoặc test đã migrate. Để chỉ build, chạy `npm.cmd run build`.

## Kiểm tra endpoint bằng Swagger

Mở [Swagger UI](http://localhost:3000/api/docs). Mỗi endpoint có **Try it out → Execute**. Các bước dưới đây dùng một dự án mới để có thể kiểm tra cả thao tác xóa.

| Bước | Endpoint | Cách kiểm tra |
| --- | --- | --- |
| 1 | `POST /auth/register` | Gửi `email`, `fullName`, `password` (ít nhất 8 ký tự, tối đa 72 byte UTF-8). Nhận `201` và `access_token`. Tài khoản mới có vai trò MEMBER. |
| 2 | `POST /auth/login` | Dùng `admin@example.test` và mật khẩu đã seed. Sao chép `access_token` vào **Authorize**. Chỉ dán giá trị token. Token có hiệu lực 1 giờ. |
| 3 | `GET /users` | Lấy ID của một MEMBER để giao task. Response có `id`, `fullName`, `email`, `role`. |
| 4 | `POST /projects` | Gửi `{"name":"Demo","description":"Kiểm tra API"}`. Lưu ID trả về. ADMIN đăng nhập là chủ dự án. |
| 5 | `GET /projects`, `GET /projects/{id}`, `PATCH /projects/{id}` | Tìm dự án vừa tạo, mở chi tiết rồi cập nhật bằng `{"status":"COMPLETED"}`. |
| 6 | `POST /tasks` | Gửi `projectId`, `title`, `description`, `assigneeId`. Đặt `deadline` là ngày mai theo ISO 8601 có múi giờ. Lưu ID task. Mặc định là TODO và MEDIUM. |
| 7 | `GET /tasks/{id}`, `GET /projects/{projectId}/tasks` | Đọc chi tiết rồi kết hợp `status=TODO`, `priority=MEDIUM`, `assigneeId` và `search` là một phần tiêu đề. |
| 8 | `GET /dashboard/stats` | Kiểm tra `totalProjects`, `totalTasks`, bốn bộ đếm trong `tasksByStatus` và task vừa tạo trong `upcomingTasks`. Danh sách gồm task chưa DONE có deadline từ hiện tại đến 72 giờ tới, sắp theo deadline tăng dần. |
| 9 | `PATCH /tasks/{id}` | Đăng nhập bằng tài khoản được giao, đổi token trong Authorize rồi gửi `{"status":"DONE"}`. Gọi lại dashboard để đối chiếu. |
| 10 | `DELETE /tasks/{id}`, `DELETE /projects/{id}` | Dùng lại token ADMIN. Xóa dự án đang có task trả `409`. Xóa task trước rồi xóa dự án, mỗi lần trả `204`. |

ADMIN được tạo, sửa và xóa dự án/task. MEMBER được xem nhân sự, dự án, task, dashboard và đổi trạng thái task được giao. Để kiểm tra quyền, dùng token MEMBER gọi `POST /projects` (403), hoặc bỏ token rồi gọi `GET /users` (401). Gửi trường ngoài DTO hoặc ID sai định dạng trả 400. Đặc tả OpenAPI có tại [docs-json](http://localhost:3000/api/docs-json).
