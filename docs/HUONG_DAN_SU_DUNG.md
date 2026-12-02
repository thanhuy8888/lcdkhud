# Hướng dẫn sử dụng Sổ tay Liên chi đoàn KHUD (V1)

Tài liệu hướng dẫn ngắn gọn cho 4 vai trò sử dụng hệ thống: **Quản trị viên (Admin)**, **Ban Chấp hành Liên chi đoàn (`lcd`)**, **Ban Chấp hành Chi đoàn (`cd`)** và **Ban Biên tập / Giám sát (`bbt`)**.

---

## 1. Đăng nhập, Quên mật khẩu & Hồ sơ cá nhân

1. Mở trang ứng dụng, nhập **Email** và **Mật khẩu** đã được cấp, rồi nhấn **Đăng nhập**.
2. Nếu quên mật khẩu: nhấn **Quên mật khẩu?**, nhập email để nhận liên kết đặt lại mật khẩu từ Supabase Auth.
3. Sau khi đăng nhập:
   - Mở **Hồ sơ cá nhân** (menu trái hoặc góc trên phải) để xem vai trò, danh sách quyền, cập nhật họ tên/SĐT hoặc **Đổi mật khẩu**.
   - Nếu có thanh tìm kiếm nhanh trên topbar, có thể bấm `Ctrl + K` để tìm nhanh Chi đoàn, Kế hoạch hoặc Đoàn viên.

---

## 2. Hướng dẫn nhanh theo từng vai trò

### A. Ban Chấp hành Chi đoàn (`cd`)
- **Tổng quan chi đoàn**: Xem hạng KPI hiện tại, hồ sơ bị trả lại cần sửa gấp và đầu việc sắp hết hạn.
- **Hoạt động được giao**:
  - Theo dõi kế hoạch LCĐ giao, chỉ tiêu (`lượt` hoặc `% sĩ số`) và hạn chót.
  - Bấm **Nộp báo cáo** → nhập số lượt tham gia thực tế và dán link minh chứng Google Drive/OneDrive (đặt quyền *"Bất kỳ ai có đường liên kết đều có thể xem"*).
  - Sau khi gửi, hồ sơ ở trạng thái **Chờ duyệt**. Nếu bị **Trả lại**, đọc nhận xét của LCĐ và bấm **Sửa & nộp lại**. Hồ sơ **Đã duyệt** sẽ khóa chỉnh sửa.
- **Hoạt động tự tổ chức**: Gửi hoạt động do chi đoàn chủ động tổ chức để cộng thêm điểm tiêu chí sau khi LCĐ duyệt và gán điểm.
- **KPI chi tiết**: Xem điểm từng tiêu chí và nguồn điểm đã được công nhận.
- **Đoàn viên chi đoàn**: Thêm/sửa/xóa đoàn viên (giữ nguyên số `0` đầu ở MSSV/SĐT), đánh dấu nộp đoàn phí.
- **Nhập / xuất Excel**: Tải mẫu chuẩn `.xlsx`, kiểm tra dữ liệu trước (**Bước 1: Dry-run**) rồi mới bấm **Xác nhận lưu lên máy chủ** (**Bước 2**).

### B. Ban Chấp hành Liên chi đoàn (`lcd`)
- **Chuyển góc nhìn**: Ở menu trái có thể chuyển giữa góc nhìn **LCĐ KHUD** và **Chi đoàn** để rà số liệu từng chi đoàn.
- **Tổng quan & Ma trận theo dõi**: Theo dõi KPI toàn khoa, tỷ lệ hoàn thành chỉ tiêu và các đầu việc đang chạy.
- **Hoạt động triển khai & Lịch công tác**: Ban hành kế hoạch mới, chia mốc công tác, gán người phụ trách và cập nhật tiến độ.
- **Duyệt hồ sơ**: Kiểm tra link minh chứng của Chi đoàn và chọn **Duyệt**, **Trả lại** (kèm lý do) hoặc **Chờ duyệt**.
- **Nhân sự & BCH LCĐ / Sinh hoạt & điểm danh**: Quản lý danh sách nhân sự, tạo buổi sinh hoạt, điểm danh chuyên cần và tải biên bản/tệp đính kèm lên Supabase Storage.
- **Báo cáo tổng kết 2025 – 2026**: Mở trang tổng kết chuyên đề (`summary/index.html`) từ menu trái hoặc banner Tổng quan.

### C. Ban Biên tập / Giám sát (`bbt`)
- Truy cập hệ thống ở **góc nhìn LCĐ – Chế độ chỉ đọc**: xem số liệu tổng quan, bảng xếp hạng, ma trận, hồ sơ, nhân sự và xuất file tham khảo.
- Mọi thao tác thêm/sửa/xóa dữ liệu, duyệt hồ sơ hoặc nhập Excel đều bị ẩn/chặn để bảo toàn dữ liệu vận hành.

### D. Quản trị viên hệ thống (`admin`)
- Có toàn quyền như `lcd`, đồng thời mở được mục **Quản trị tài khoản** (menu trái hoặc nút **Phân quyền User** trên topbar):
  - **Tab Tài khoản & Phân quyền**: Cấp tài khoản mới, đổi vai trò, gán Chi đoàn, tùy chỉnh quyền chi tiết, gửi email đặt lại mật khẩu hoặc khóa/mở khóa tài khoản (không tự khóa tài khoản đang đăng nhập).
  - **Tab Khung tiêu chí KPI**: Tra cứu chỉ đọc khung điểm hiện hành.
  - **Tab Dữ liệu & Sao lưu**: Mở hộp thoại quản lý dữ liệu JSON, chuyển tệp IndexedDB cũ và xem trạng thái môi trường (`production` / `staging`).

---

## 3. Lưu ý khi nhập liệu & xử lý lỗi mạng

- **Validate trước khi gửi**: Nếu trường nào sai định dạng (thiếu thông tin, link không phải `http://`/`https://`, ngày kết thúc trước ngày bắt đầu, MSSV trùng), viền đỏ và thông báo tiếng Việt sẽ hiện ngay cạnh ô nhập; hệ thống không gọi API và **giữ nguyên toàn bộ nội dung bạn đã nhập**.
- **Không bấm lưu lặp**: Nút lưu sẽ khóa trong lúc gửi lên máy chủ và chỉ đóng hộp thoại / báo thành công sau khi máy chủ xác nhận.
- **Khi thấy cảnh báo `"Chưa xác nhận được dữ liệu đã lưu do mất kết nối khi đang gửi"`**:
  - Đừng vội bấm gửi lại ngay vì yêu cầu trước đó có thể đã tới máy chủ.
  - Kiểm tra kết nối mạng, tải lại dữ liệu hoặc mở lại danh sách để kiểm tra xem bản ghi đã xuất hiện chưa trước khi thử lại.
- **Khi nhập Excel**: Bước **Dry-run** chỉ kiểm tra file/bảng dán, **chưa ghi vào cơ sở dữ liệu**. Phải bấm **Xác nhận lưu lên máy chủ** và chờ kết quả đối soát hoàn tất ở Bước 2.
