# Bảng rà soát công thức KPI với Ban Chấp hành Liên chi đoàn

> **Trạng thái hiện tại: CHƯA CHỐT.**
> Tài liệu tổng hợp nguyên trạng công thức đang chạy trong `assets/kpi.js` và `assets/data.js` để Ban Chấp hành Liên chi đoàn KHUD (BCH LCĐ) rà soát và phê duyệt chính thức. Các công thức dưới đây vẫn được giữ nguyên; chỉ cập nhật code và test trong commit riêng sau khi có xác nhận của BCH.

---

## 1. KPI Chi đoàn (Thang 100 điểm)

### 1.1. Bảng 5 tiêu chí

| Mã | Tiêu chí | Nguồn dữ liệu | Điểm trần (`max`) | Công thức tính điểm thành phần | Điều kiện được tính |
|---|---|---|---|---|---|
| `ct` | Giáo dục chính trị – tư tưởng | `DB.bc` + `DB.hd` | **20** | Tổng điểm hợp lệ từ kế hoạch LCĐ giao (`diemKH`) + hoạt động chi đoàn tự tổ chức (`h.diem`), chặn trần `min(raw, 20)` | Chỉ tính bản ghi `status === 'ok'` (BCH LCĐ đã duyệt) |
| `tn` | Tình nguyện – vì cộng đồng | `DB.bc` + `DB.hd` | **20** | nt | nt |
| `ht` | Học tập – NCKH – rèn luyện | `DB.bc` + `DB.hd` | **20** | nt | nt |
| `xd` | Xây dựng Đoàn – phát triển Đảng | `DB.bc` + `DB.hd` | **20** | nt | nt |
| `hc` | Tổ chức – báo cáo – đoàn phí | `DB.bc` + `DB.hd` | **20** | nt | nt |

### 1.2. Công thức quy đổi từng đầu việc & Tổng điểm Chi đoàn

- **Chỉ tiêu quy đổi (`chiTieuSo(k, c)`)**:
  - Nếu `k.donVi === '%'` → `Math.round((c.siSo || 0) * k.chiTieu / 100)`
  - Nếu `k.donVi === 'n'` → `k.chiTieu`
- **Điểm 1 kế hoạch LCĐ giao (`diemKH(k, c)`)**:
  - Nếu `k.chiTieu <= 0`, hoặc `ct <= 0`, hoặc chưa nộp / `b.status !== 'ok'` → **0 điểm**
  - Ngược lại:
    - `ty = min(1, b.soLuot / ct)` *(vượt 100% chỉ tiêu vẫn tính tối đa `1.0` ở đầu việc đó)*
    - `diem = round_1_decimal(k.diem * ty * (b.treHan ? TRE_PHAT : 1))` với **`TRE_PHAT = 0.8`** (nộp trễ nhận **80%**, tức khấu trừ **20%**)
- **Hoạt động chi đoàn tự tổ chức (`DB.hd`)**:
  - Cộng thẳng `h.diem` nếu `h.status === 'ok'` *(điểm `h.diem` do BCH LCĐ thẩm định khi duyệt; chi đoàn không tự gán điểm)*.
- **Tổng điểm KPI Chi đoàn (`kpi(cdId).tong`)**:
  - `tong = Math.round(Math.max(0, sum(min(raw_crit, 20)) - (c.diemTru || 0)))`

### 1.3. Thang xếp loại (`RANKS`)

| Xếp loại | Điều kiện tổng điểm |
|---|---|
| **Xuất sắc** | `>= 90` |
| **Tốt** | `>= 80` |
| **Khá** | `>= 65` |
| **Trung bình** | `>= 50` |
| **Yếu** | `< 50` |

### 1.4. Ví dụ tính tay (Chi đoàn)

Giả sử Chi đoàn `MIS2023A` có `siSo = 58`, `diemTru = 2`. Trong tiêu chí `ct`:
1. Kế hoạch LCĐ giao `KH-12` (`k.diem = 10`, `k.chiTieu = 80`, `donVi = '%'`):
   - Chỉ tiêu `ct = Math.round(58 * 80 / 100) = 46` lượt.
   - Chi đoàn nộp `46` lượt, đúng hạn (`treHan = false`), đã duyệt (`status = 'ok'`) → `ty = min(1, 46/46) = 1.0` → `10 * 1.0 * 1 = 10.0` điểm.
2. Kế hoạch `KH-09` (`k.diem = 6`, `k.chiTieu = 5`, `donVi = 'n'`):
   - Nộp `6` lượt nhưng **trễ hạn** (`treHan = true`), đã duyệt → `ty = min(1, 6/5) = 1.0` → `6 * 1.0 * 0.8 = 4.8` điểm.
3. Hoạt động tự tổ chức đã duyệt `8` điểm:
   - Tổng thô tiêu chí `ct`: `10.0 + 4.8 + 8 = 22.8` điểm → chạm trần `min(22.8, 20) = 20.0` điểm.
4. Nếu tổng 5 tiêu chí sau trần là `85` điểm → `tong = Math.round(max(0, 85 - 2)) = 83` điểm → Xếp loại **Tốt**.

---

## 2. KPI Ủy viên BCH Liên chi đoàn (`kpiBCH(id)`, Thang 100 điểm)

Chỉ áp dụng cho nhân sự có `nhom === 'bch'` (`u.bch` bật):

| Tiêu chí | Điểm trần | Nguồn dữ liệu | Công thức hiện hành |
|---|---|---|---|
| 1. Kết quả công tác được giao phụ trách | **35** | `DB.kh` có `ptIds` chứa `id` và `batDau <= TODAY` | `35 * (trung bình mucHT(k) / 100)`. Nếu chưa có đầu việc đã bắt đầu → `0`. Trong đó: việc nội bộ (`!k.chiTieu`) lấy `xong=100, dang=60, chua=0`; việc có chỉ tiêu lấy `0.6*min(100, tbTy) + 0.4*(nop/soCD*100)`. |
| 2. Chi đoàn được phân công theo dõi | **25** | Các chi đoàn trong `u.theoDoi` (nếu rỗng → toàn bộ `DB.cd`) | `25 * (trung bình kpi(cd).tong / 100)` |
| 3. Xử lý hồ sơ, duyệt minh chứng | **20** | Số hồ sơ tồn `ton` | `max(0, 20 - 4 * ton)`. `ton` = số `DB.bc` có `status='wait'` thuộc kế hoạch ủy viên phụ trách + số kế hoạch bắt buộc quá hạn chưa nộp của từng chi đoàn. |
| 4. Sinh hoạt LCĐ và nhiệm vụ cá nhân | **20** | `chuyenCan(id)` + `nhiemVu(id)` | `12 * cc.ty + 8 * (nv.xong / max(1, nv.giao))`. Buổi chưa điểm danh không làm tụt `cc.ty`; nếu chưa có buổi nào đã điểm danh thì `cc.ty = 1`. Cảnh báo vắng từ `VANG_CANH_BAO = 3` buổi. |

**Ví dụ tính tay (Ủy viên BCH)**:
- Phụ trách 1 đầu việc đã bắt đầu đạt `mucHT = 80%` → Tiêu chí 1: `35 * 0.8 = 28.0`.
- Đỡ đầu 2 chi đoàn có KPI `83` và `77` (TB `80`) → Tiêu chí 2: `25 * 0.8 = 20.0`.
- Có `ton = 1` hồ sơ chờ duyệt → Tiêu chí 3: `20 - 4 * 1 = 16.0`.
- Dự `9/10` buổi đã điểm danh (`cc.ty = 0.9`), xong `1/2` nhiệm vụ (`0.5`) → Tiêu chí 4: `12 * 0.9 + 8 * 0.5 = 10.8 + 4.0 = 14.8`.
- Tổng: `Math.round(28.0 + 20.0 + 16.0 + 14.8) = Math.round(78.8) = 79` điểm → Xếp loại **Khá**.

---

## 3. Các tình huống cần BCH LCĐ quyết định trước khi chốt

1. **Hồ sơ chờ duyệt (`status = 'wait'`)**: Hiện có giữ nguyên việc không cộng điểm tạm cho tới khi `ok` hay cần hiển thị tách biệt *"Điểm dự kiến"* cho Chi đoàn không?
2. **Hồ sơ nộp trễ (`treHan = true`)**: Mức giữ điểm hiện tại là `80%` (`TRE_PHAT = 0.8`). Có cần phân bậc theo số ngày trễ hay giữ một mức phẳng `80%`?
3. **Vượt chỉ tiêu (`soLuot > chiTieuSo`)**: Hiện tại `diemKH` chặn tỷ lệ hoàn thành ở `100%` (`min(1, soLuot/ct)`), không cộng thưởng vượt chỉ tiêu vào từng đầu việc. BCH có giữ nguyên quy tắc này không?
4. **Ủy viên BCH chưa được giao đầu việc (`nv.giao = 0`, `khs.length = 0`) hoặc chưa có buổi họp điểm danh (`hs.length = 0`)**:
   - Hiện tại chưa có đầu việc đã bắt đầu thì Tiêu chí 1 nhận `0/35` và Tiêu chí 4 phần nhiệm vụ (`nv.xong / max(1, nv.giao)`) nhận `0/8`; trong khi chưa có buổi điểm danh thì `cc.ty = 1` (nhận đủ `12/12`). BCH cần xác nhận cách chấm mặc định khi đầu kỳ chưa phát sinh dữ liệu.
5. **Tác động của đoàn phí / sinh hoạt chi đoàn đến KPI Chi đoàn**: Hiện tỷ lệ đoàn phí (`tyLePhi`) chỉ hiển thị ở bảng thống kê/tổng kết, chưa tự động cộng/trừ vào tiêu chí `hc` (trừ khi nộp báo cáo `KH-07`). BCH xác nhận giữ nguyên hay tách thành tiêu chí tự động?

---

## 4. Danh sách bản ghi nghi là dữ liệu mẫu từ migration lịch sử (CẦN XÁC NHẬN trước khi xử lý trên Production)

File migration đã áp dụng `supabase/migrations/20261118000001_seed_initial_data.sql` đang chứa các dữ liệu khởi tạo sau. **Đợt triển khai V1 không sửa migration lịch sử và không xóa dữ liệu Production.** Quản trị viên cần rà soát trực tiếp trên Production và xác nhận trước khi thực hiện dọn bằng SQL riêng:

1. **Bảng `public.chi_doan` (`id` 1..7)**:
   - 7 chi đoàn (`MIS2022B`, `MIS2023A`, `BDA2023A`, `FDB2023B`, `MIS2024B`, `BDA2024A`, `BDA2025A`) — trong đó có `bt = '(chưa cập nhật)'`, `sdt = ''`, và giá trị `diem_tru` khởi tạo (`MIS2023A = 2`, `MIS2024B = 4`, `BDA2025A = 1`). Cần xác nhận xem đây là danh mục chi đoàn thật đang vận hành hay có cột `diem_tru` / sĩ số cần cập nhật lại.
2. **Bảng `public.nhan_su` (`id` 1..25)**:
   - Danh sách 25 cán bộ Đoàn (BCH, Ban chuyên môn, Key 2k7). Cần xác nhận giữ nguyên làm danh sách thật hay cập nhật lại theo nhân sự nhiệm kỳ hiện tại.
3. **Bảng `public.ke_hoach` (`id` 1..24)**:
   - 24 đầu việc timeline (`KH-01` đến `KH-24`), một số mục ghi `Coming soon` (`KH-22`, `KH-24`) hoặc nội dung thử nghiệm. Cần BCH xác nhận đầu việc nào là kế hoạch thật của nhiệm kỳ để giữ lại, đầu việc nào là dữ liệu khởi tạo mẫu cần lưu trữ/ẩn.
4. **Dữ liệu phát sinh trong `bao_cao`, `hoat_dong_tu_to_chuc`, `doan_vien`, `sinh_hoat`, `diem_danh`**:
   - Nếu trước đây Admin từng chạy thử nghiệm thao tác ghi trên Production, cần đối chiếu `created_at` / `ten` / `mssv` trước khi xóa bất kỳ bản ghi nào.
