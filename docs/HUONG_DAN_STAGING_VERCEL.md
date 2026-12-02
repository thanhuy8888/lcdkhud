# Hướng dẫn tách Supabase Staging & Vercel Preview/Production

Tài liệu hướng dẫn từng bước để tách hoàn toàn môi trường kiểm thử (**Staging / Vercel Preview**) khỏi môi trường vận hành (**Production**), giữ nguyên dữ liệu lịch sử Production hiện có và không đưa dữ liệu mẫu hay bí mật cấu hình vào bundle công khai.

---

## 1. Lưu ý bảo mật trước khi thao tác

1. **Không bao giờ đưa `SUPABASE_SERVICE_ROLE_KEY` vào Vercel Frontend Env hoặc code client.** Frontend chỉ dùng `SUPABASE_URL` và `SUPABASE_ANON_KEY` (Public Anon / Publishable Key).
2. **Không cam kết file `.env.local` hay `assets/env-config.js` lên Git.** Cả hai đã được thêm vào `.gitignore`.
3. **Không trỏ Vercel Preview hoặc môi trường test local vào Supabase Production.**

---

## 2. Ghi nhận mốc Rollback cho Production trước khi deploy mới

1. Mở **Vercel Dashboard** → dự án `lcdkhud` → tab **Deployments**.
2. Tìm deployment Production đang chạy ổn định hiện tại (`Ready` trên domain chính `https://lcdkhud.vercel.app/`).
3. Ghi lại **Deployment ID / URL** để sẵn sàng bấm **Instant Rollback** hoặc **Promote to Production** nếu cần quay lui.

---

## 3. Tạo Supabase Project riêng cho Staging

1. Vào [Supabase Dashboard](https://supabase.com/dashboard) → **New Project**:
   - Tên gợi ý: `lcdkhud-staging`
   - Region: khớp với Production (thường `ap-southeast-1` – Singapore)
   - Lưu mật khẩu database vào trình quản lý mật khẩu an toàn.
2. Vào **SQL Editor** của dự án `lcdkhud-staging` và chạy lần lượt 3 file migration trong `supabase/migrations/` theo đúng thứ tự:
   1. `supabase/migrations/20261118000000_initial_schema_rls.sql`
   2. `supabase/migrations/20261118000001_seed_initial_data.sql` *(hoặc dữ liệu tổng hợp Staging)*
   3. `supabase/migrations/20261123000000_shared_db_storage_realtime_import.sql`
3. Vào **Authentication → Providers → Email**: bật đăng nhập bằng Email/Password. Trong giai đoạn test nhanh có thể tắt *Confirm email* trên Staging (không nên tắt trên Production).
4. Vào **Project Settings → API** của `lcdkhud-staging`, sao chép:
   - **Project URL** (`SUPABASE_URL`)
   - **anon / public** key (`SUPABASE_ANON_KEY`)

---

## 4. Khởi tạo tài khoản Admin đầu tiên & 4 tài khoản test trên Staging

1. Trên **Authentication → Users → Add user** của dự án Staging, tạo 4 tài khoản test (không dùng email/mật khẩu thật của thành viên nếu không cần, dùng domain nội bộ/test như `@example.test`):
   - `admin.test@example.test` *(Admin)*
   - `lcd.test@example.test` *(BCH LCĐ)*
   - `cd.mis2022b.test@example.test` *(BCH Chi đoàn)*
   - `bbt.test@example.test` *(Ban Biên tập – Chỉ đọc)*
2. Đăng nhập lần đầu vào app trỏ Staging bằng `admin.test@example.test`:
   - Khi bảng `public.profiles` chưa có bản ghi nào, `auth.js` sẽ gọi RPC `bootstrap_initial_admin` để tự cấp quyền `admin` cho tài khoản đầu tiên này.
3. Mở trang **Quản trị tài khoản (`#users`)** bằng tài khoản Admin vừa tạo, hoặc gán role bằng SQL Editor trên Staging để khớp đúng `role` và `cd_id` cho 3 tài khoản test còn lại:
   - `lcd.test@example.test` → `role = 'lcd'`, `cd_id = null`
   - `cd.mis2022b.test@example.test` → `role = 'cd'`, `cd_id = 1` *(khớp id chi đoàn trong bảng `chi_doan`)*
   - `bbt.test@example.test` → `role = 'bbt'`, `cd_id = null`

---

## 5. Cấu hình biến môi trường trên Vercel (Preview vs Production)

Dự án đã có sẵn `vercel.json` cấu hình:
- Build command: `node scripts/build-web.js`
- Output directory: `public-dist`

Trong **Vercel Dashboard → Project Settings → Environment Variables**, khai báo 3 biến sau tách riêng từng scope:

### Scope: **Production**
| Biến | Giá trị |
|---|---|
| `APP_ENV` | `production` |
| `SUPABASE_URL` | URL của dự án Supabase **Production** |
| `SUPABASE_ANON_KEY` | Public Anon Key của dự án Supabase **Production** |

*Lưu ý*: Khi `APP_ENV=production`:
- `scripts/build-web.js` sẽ kiểm tra bắt buộc phải có `SUPABASE_URL` và `SUPABASE_ANON_KEY`, chặn build nếu phát hiện `service_role` key.
- File `assets/staging-seed.js` và thẻ `<script>` tương ứng bị loại hoàn toàn khỏi `public-dist/`.
- Nút **"Nạp dữ liệu mẫu (Staging)"** và form nhập cấu hình `localStorage` thủ công không được hiển thị.

### Scope: **Preview** (và **Development** nếu muốn pull bằng `vercel env pull`)
| Biến | Giá trị |
|---|---|
| `APP_ENV` | `staging` |
| `SUPABASE_URL` | URL của dự án Supabase **Staging** (`lcdkhud-staging`) |
| `SUPABASE_ANON_KEY` | Public Anon Key của dự án Supabase **Staging** |

---

## 6. Chạy thử build local trước khi đẩy nhánh Preview

```powershell
# 1. Tạo bản build Staging ở thư mục public-dist/
$env:APP_ENV="staging"
$env:SUPABASE_URL="https://<staging-ref>.supabase.co"
$env:SUPABASE_ANON_KEY="<staging-anon-key>"
node scripts/build-web.js

# 2. Hoặc kiểm tra build Production (sẽ báo lỗi nếu thiếu biến hoặc key không hợp lệ)
$env:APP_ENV="production"
$env:SUPABASE_URL="https://<prod-ref>.supabase.co"
$env:SUPABASE_ANON_KEY="<prod-anon-key>"
node scripts/build-web.js
```

Sau khi deploy lên nhánh **Preview** trên Vercel:
1. Mở URL Preview trong cửa sổ ẩn danh (profile trình duyệt mới, không có `localStorage`).
2. Kiểm tra nhãn `STAGING` trên topbar và form **Đăng nhập** hiện ngay lập tức.
3. Chạy thử toàn bộ kịch bản test bằng 4 tài khoản test trước khi mở Pull Request vào `main`.
