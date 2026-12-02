/* Khởi động ứng dụng Sổ tay LCĐ KHUD (không chứa dữ liệu mẫu hay tự kiểm tra demo trong Production). */
if (typeof auth !== 'undefined') {
  auth.init();
}
if (typeof render === 'function') {
  render();
}
