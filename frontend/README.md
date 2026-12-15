# Bảng Việc

Frontend Next.js dùng API NestJS của thư mục `backend`. Khởi động backend ở cổng 3000 theo README của backend, sau đó mở một cửa sổ PowerShell tại `frontend` và chạy:

```powershell
npm.cmd install
npm.cmd run dev
```

Mở [trang đăng nhập](http://localhost:3001/login). Tài khoản seed ADMIN là `admin@example.test`; MEMBER là `linh@example.test` hoặc `nam@example.test`. Dùng mật khẩu đã đặt khi seed.

Next.js chuyển tiếp `/tracker-api/*` tới backend. Có thể đặt `BACKEND_URL` trong `.env.local` trước khi khởi động hoặc build. Axios trong `lib/api.ts` đọc access token từ localStorage, gắn Bearer vào request và đưa người dùng về trang đăng nhập khi phiên hết hạn.

## Kiểm tra giao diện

- Mở Dashboard để xem số dự án, ba trạng thái công việc, tỷ lệ theo cả bốn trạng thái và các hạn chót trong 72 giờ tới.
- Chọn Dự án rồi mở một bảng Kanban. Các bộ lọc áp dụng đồng thời trên danh sách task của dự án.
- ADMIN có thể tạo hoặc sửa task qua hộp thoại. Đổi trạng thái trên thẻ để cập nhật ngay. Nếu API từ chối, thẻ quay lại cột cũ và hiển thị lỗi.
- Đăng nhập bằng MEMBER để đổi trạng thái task được giao. Mở Nhân sự để đối chiếu tên người phụ trách.
- Chọn Đăng xuất rồi thử truy cập lại Dashboard để kiểm tra yêu cầu đăng nhập.

Chạy `npm.cmd run typecheck` và `npm.cmd run build` để kiểm tra trước khi chạy production bằng `npm.cmd start`.
