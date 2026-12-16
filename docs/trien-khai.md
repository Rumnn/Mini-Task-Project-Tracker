# Triển khai bản báo cáo

## Backend và PostgreSQL

Chọn một trong hai môi trường. Dockerfile dùng Node 22, sinh Prisma Client trong Linux, biên dịch TypeScript rồi chạy bằng tài khoản node. Image giữ Prisma CLI để áp dụng migration trước khi mở cổng. Từ thư mục gốc có thể build bằng `docker build -t mini-tracker-api ./backend`.

| Môi trường | PostgreSQL | Dịch vụ API |
| --- | --- | --- |
| Render | Tạo Render Postgres cùng vùng với Web Service. Sao chép Internal Database URL vào DATABASE_URL của API. | Tạo Web Service từ repository, Root Directory là backend, Language là Docker, Dockerfile Path là ./Dockerfile. Dùng lệnh chạy mặc định của image. [Docker trên Render](https://render.com/docs/docker) |
| Railway | Tạo PostgreSQL trong cùng project. Tại service API thêm DATABASE_URL tham chiếu biến DATABASE_URL của service PostgreSQL. | Kết nối repository, đặt Root Directory là /backend để Railway nhận Dockerfile, tạo public domain cho API. [Dockerfile trên Railway](https://docs.railway.com/builds/dockerfiles) |

Đặt JWT_SECRET bằng giá trị ngẫu nhiên riêng cho môi trường. Sinh bằng `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"`. Container đã đặt HOST=0.0.0.0. Giữ PORT do nền tảng cấp. DATABASE_URL và JWT_SECRET chỉ thuộc backend. Docker khởi động sau khi `prisma migrate deploy` thành công.

Với CSDL demo riêng, đặt SEED_PASSWORD ngẫu nhiên và chạy một lần `npm run db:seed` trong shell của service API. Đăng nhập bằng admin@example.test với mật khẩu đã seed. Seed tạo cả tài khoản thành viên dùng chung mật khẩu này. Với dữ liệu doanh nghiệp, chỉ mở dịch vụ cho nhóm được phép và cấp tài khoản quản trị qua quy trình nội bộ.

## Frontend trên Vercel

Import cùng repository, chọn Root Directory là frontend, preset Next.js, Node 22, lệnh build npm run build. Đặt BACKEND_URL bằng origin HTTPS công khai của API, bỏ dấu / cuối. Thiết lập riêng cho Preview và Production rồi deploy lại sau mỗi lần đổi URL. Trình duyệt gọi /tracker-api trên domain frontend nên backend có thể giữ CORS mặc định. [Monorepo trên Vercel](https://vercel.com/docs/monorepos)

## Xác nhận và quay lui

Mở /api/docs-json trên API để kiểm tra tiến trình. GET /users khi thiếu token phải trả 401. Qua frontend chạy checklist nghiệm thu để kiểm tra cả kết nối CSDL và proxy. Nếu lỗi 502, đối chiếu BACKEND_URL, log khởi động, HOST và PORT. Nếu migration lỗi, kiểm tra DATABASE_URL và lịch sử bằng npm run db:status. Sao lưu CSDL trước migration. Khi cần quay lui, triển khai lại phiên bản API và frontend đã xác nhận tương thích với schema hiện tại. Nếu cần phục hồi dữ liệu, phục hồi bản sao lưu vào CSDL riêng và xác minh trước khi chuyển kết nối.
