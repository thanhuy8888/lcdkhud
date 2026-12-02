# KHUD CDS

Giải nén toàn bộ thư mục, rồi mở `index.html` bằng trình duyệt. Dùng bộ chọn **Màn hình** để mở 56 frame theo nhóm. HTML, CSS, JavaScript, font và hình ảnh đều nằm trong thư mục này và chạy ngoại tuyến.

- `screens/` chứa HTML của từng frame. Tên file tương ứng với ID node trong Figma.
- `styles.css` chứa định dạng CSS đã biên dịch.
- `app.js`, `navigation.js` và `routes.js` xử lý bộ chọn màn hình, các liên kết nội bộ và ngăn thông báo.
- `reconstructed.css` và `reconstructed.js` bổ sung định dạng và tương tác mô phỏng cho 44 frame dựng lại từ ảnh tham chiếu và lớp Figma.
- `frames.js` liệt kê 56 frame của hai trang giao diện. Thuộc tính `reconstructed` đánh dấu các frame dựng lại.

Các frame giữ kích thước thiết kế Figma và bản xem co theo chiều rộng. Có thể cuộn ngang khi xem frame desktop trên màn hình hẹp. Một số chi tiết về màu, icon và biểu đồ ở 44 frame dựng lại là xấp xỉ. Form hỗ trợ nhập và chọn dữ liệu mẫu trên trình duyệt. Các thao tác gửi, đăng nhập, phân quyền và xoá là mô phỏng giao diện. Dữ liệu không được gửi hoặc lưu vào máy chủ.
