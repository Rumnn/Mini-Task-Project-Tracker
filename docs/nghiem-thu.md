# Biên bản nghiệm thu Phase 4

## Checklist trình duyệt

Chạy trên CSDL demo riêng với một quản trị viên và một thành viên. Mở Chrome DevTools, bật Preserve log trong Network, lọc tracker-api. Ghi số liệu ban đầu và dùng tên dự án, task riêng cho mỗi lượt. Ghi thời gian, phiên bản, kết quả thực tế từng bước và ảnh Dashboard trước/sau. Che token và mật khẩu khi lưu minh chứng.

| Bước | Thao tác | Tiêu chí đạt |
| --- | --- | --- |
| 1 | Đăng nhập quản trị viên tại /login | POST /auth/login trả 200, mở Dashboard. Ghi tổng dự án P, tổng task T và số task DONE D. |
| 2 | Vào Dự án, chọn Tạo dự án, điền tên và mô tả | POST /projects trả 201, mở bảng đúng tên dự án. |
| 3 | Tạo công việc TODO, giao cho thành viên, đặt hạn ngày mai | POST /tasks trả 201. Cột Cần làm có thẻ mới. Dashboard hiện P+1, T+1 và liệt kê task sắp đến hạn. |
| 4 | Kéo thẻ sang Đang làm rồi sang Hoàn thành | Mỗi lần thả tạo một PATCH /tasks/{id} trả 200. Tải lại trang, thẻ vẫn nằm ở Hoàn thành. |
| 5 | Mở Dashboard, đối chiếu GET /dashboard/stats | Tổng dự án P+1, tổng task T+1, DONE D+1. Task vừa hoàn thành biến mất khỏi danh sách sắp đến hạn. |
| 6 | Đăng nhập bằng thành viên được giao và đổi trạng thái bằng bàn phím | Bộ chọn trạng thái lưu được. Nút tạo dự án và chỉnh sửa nội dung chỉ xuất hiện với quản trị viên. |
| 7 | Dùng DevTools chặn riêng PATCH trong lần chuyển tiếp theo | Hiện lỗi và trả thẻ về cột cũ. Bỏ chặn, tải lại và đối chiếu trạng thái đã lưu. |

## Kết quả rà soát mã nguồn

- API đã có tạo dự án nhưng trang danh sách chỉ cho mở dự án. Đã bổ sung form quản trị, điều hướng tới bảng mới và làm mới số liệu.
- Bảng Kanban ban đầu chỉ có bộ chọn trạng thái. Kéo thả và bộ chọn nay dùng chung thao tác ghi và phục hồi khi lỗi.
- Lỗi HTTP 409 và lỗi máy chủ trước đây cùng hiển thị như mất mạng. Đã bổ sung thông báo riêng.
- Guard giới hạn HS256, kiểm tra chữ ký, thời hạn và vai trò từ CSDL. Middleware xác thực áp dụng chung cho các controller nghiệp vụ. Frontend chuyển tiếp yêu cầu cùng origin, backend không bật wildcard CORS.
- Phạm vi hiện tại là một workspace. API đăng ký công khai cấp quyền MEMBER và thành viên đọc được dữ liệu chung. Trước khi đưa dữ liệu doanh nghiệp lên Internet cần kiểm soát việc gia nhập. Danh sách dự án, nhân sự và task chưa phân trang. Chưa đo tải đồng thời.

## Kết quả thực thi ngày 16/12/2026

| Kiểm tra | Kết quả ghi nhận |
| --- | --- |
| Backend | npm test đạt 2/2 với PostgreSQL cục bộ sau khi khởi động container. Test HTTP kiểm tra đăng ký, đăng nhập, phân quyền, lọc task, danh sách sắp đến hạn và ràng buộc khi xóa dự án. |
| Frontend | next build hoàn tất, bao gồm kiểm tra TypeScript và sinh trang production. |
| Chrome headless, frontend production và API thật | Đăng nhập quản trị viên, tạo dự án, thêm task, kéo từ Cần làm sang Đang làm rồi Hoàn thành. Sau tải lại thẻ vẫn ở Hoàn thành. Dashboard tăng từ 2 lên 3 dự án, 8 lên 9 task và 2 lên 3 task hoàn thành. Đã dọn dữ liệu thử của lượt chạy. |
| Docker | Build thành công image mini-tracker-api:phase4. |
| Còn mở | Thao tác bàn phím bằng tài khoản thành viên, mô phỏng lỗi mạng và kiểm tra hạn ngày mai trên giao diện chưa chạy. Chưa chạy smoke test từ image hoặc trên hạ tầng cloud. |
