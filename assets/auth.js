/* Hệ thống Xác thực, Phân quyền và Quản trị Người dùng qua Supabase */
/* ===================== AUTH OBJECT ===================== */

const ROLE_INFO = {
 admin: { ten: 'Quản trị viên', badge: 'p-crit', icon: '🛡️', desc: 'Toàn quyền cấu hình hệ thống, quản trị tài khoản và cơ sở dữ liệu' },
 lcd:   { ten: 'BCH Liên chi đoàn', badge: 'p-xs', icon: '🏛️', desc: 'Quản lý toàn diện công tác Đoàn, giao chỉ tiêu, duyệt báo cáo và đánh giá KPI' },
 cd:    { ten: 'BCH Chi đoàn', badge: 'p-good', icon: '🚩', desc: 'Quản lý hoạt động chi đoàn, nộp báo cáo minh chứng và theo dõi đoàn viên' },
 bbt:   { ten: 'Ban Biên tập / Giám sát', badge: 'p-warn', icon: '📝', desc: 'Xem thông tin, giám sát số liệu và hỗ trợ truyền thông' }
};

function getSupabaseClient() {
 if (window._supabaseClient) return window._supabaseClient;
 if (typeof window.supabase === 'undefined' || typeof window.supabase.createClient !== 'function') {
  return null;
 }
 const cfg = window.APP_CONFIG || {};
 if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
  return null;
 }
 window._supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
  auth: {
   autoRefreshToken: true,
   persistSession: true,
   detectSessionInUrl: true
  }
 });
 return window._supabaseClient;
}

const auth = {
 currentUser: null,
 status: 'loading', // 'loading' | 'unconfigured' | 'unauthenticated' | 'authenticated'
 _profileCache: [],

 async init() {
  this.status = 'loading';
  const client = getSupabaseClient();
  if (!client) {
   this.status = 'unconfigured';
   this.currentUser = null;
   render();
   return;
  }

  try {
   const { data, error } = await client.auth.getSession();
   if (error) throw error;

   if (data && data.session && data.session.user) {
    const ok = await this._loadUserProfile(data.session.user.id);
    if (ok) {
     this.status = 'authenticated';
     this.dongBoQuyenState();
     dataApi.bumpSessionEpoch();
     try {
      await dataApi.loadAll();
      dataApi.startRealtime();
     } catch (loadErr) {
      console.error('Lỗi tải dữ liệu khởi tạo:', loadErr);
      alert('Không thể nạp dữ liệu từ máy chủ: ' + (loadErr.message || loadErr));
     }
     render();
     this._setupAuthListener(client);
     return;
    }
   }
  } catch (err) {
   console.error('Lỗi khởi tạo phiên xác thực:', err);
  }

  this.status = 'unauthenticated';
  this.currentUser = null;
  render();
  this._setupAuthListener(client);
 },

 _setupAuthListener(client) {
  if (this._listenerAttached || !client) return;
  this._listenerAttached = true;

  client.auth.onAuthStateChange(async (event, session) => {
   if (event === 'SIGNED_OUT' || !session) {
    if (typeof dataApi !== 'undefined') {
     dataApi.stopRealtime();
     dataApi.bumpSessionEpoch();
    }
    this.currentUser = null;
    this.status = 'unauthenticated';
    DB = { cd: [], ns: [], kh: [], hop: [], dd: [], bc: [], hd: [], dv: [] };
    state.page = 'tongquan';
    render();
   } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
    if (session.user && (!this.currentUser || this.currentUser.id !== session.user.id)) {
     const ok = await this._loadUserProfile(session.user.id);
     if (ok) {
      this.status = 'authenticated';
      this.dongBoQuyenState();
      dataApi.bumpSessionEpoch();
      try {
       await dataApi.loadAll();
       dataApi.startRealtime();
      } catch (loadErr) {
       console.error('Lỗi nạp dữ liệu phiên mới:', loadErr);
       alert('Không thể nạp dữ liệu từ máy chủ: ' + (loadErr.message || loadErr));
      }
      render();
     }
    }
   }
  });
 },

 async _loadUserProfile(userId) {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
   const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

   if (error || !data) {
    console.warn('Không tải được hồ sơ người dùng:', error);
    // Nếu chưa có profile trong profiles table (ví dụ admin mới khởi tạo), kiểm tra nếu có thể bootstrap
    const { count } = await client.from('profiles').select('*', { count: 'exact', head: true });
    if (count === 0) {
     // Gọi bootstrap admin đầu tiên
     const resBootstrap = await client.rpc('bootstrap_initial_admin', { p_ten: 'Quản trị viên khởi tạo' });
     if (resBootstrap && resBootstrap.data && resBootstrap.data.ok) {
      return await this._loadUserProfile(userId);
     }
    }
    await client.auth.signOut();
    return false;
   }

   if (data.active === false) {
    alert('Tài khoản này đang bị tạm khóa. Vui lòng liên hệ Quản trị viên hệ thống.');
    await client.auth.signOut();
    return false;
   }

   this.currentUser = {
    id: data.id,
    email: data.email,
    ten: data.ten || data.email,
    role: data.role,
    cdId: data.cd_id,
    sdt: data.sdt || '',
    active: data.active,
    quyen: Array.isArray(data.quyen) ? data.quyen : (QUYEN_THEO_VAI_TRO[data.role] || [])
   };

   return true;
  } catch (err) {
   console.error('Lỗi khi nạp hồ sơ người dùng:', err);
   return false;
  }
 },

 dongBoQuyenState() {
  if (!this.currentUser) return;
  const u = this.currentUser;
  if (u.role === 'cd') {
   state.role = 'cd';
   state.cdId = u.cdId || (DB.cd && DB.cd[0] ? DB.cd[0].id : 1);
  } else if (u.role === 'bbt') {
   state.role = 'lcd';
  } else {
   if (state.role !== 'cd') {
    state.role = 'lcd';
   }
  }
 },

 coQuyen(quyenId, customUser) {
  const u = customUser || this.currentUser;
  if (!u || u.active === false) return false;
  if (u.role === 'admin') return true;
  return Array.isArray(u.quyen) && u.quyen.includes(quyenId);
 },

 isAdmin(customUser) {
  const u = customUser || this.currentUser;
  return Boolean(u && u.active !== false && u.role === 'admin');
 },

 isLoggedIn() {
  return Boolean(this.currentUser && this.currentUser.active !== false);
 },

 async login(email, password) {
  const mail = String(email || '').trim().toLowerCase();
  const pass = String(password || '');

  if (!mail || !pass) {
   return { ok: false, msg: 'Vui lòng nhập đầy đủ email và mật khẩu!' };
  }

  const client = getSupabaseClient();
  if (!client) {
   return { ok: false, msg: 'Chưa cấu hình kết nối Supabase (thiếu URL hoặc Public Key).' };
  }

  try {
   const { data, error } = await client.auth.signInWithPassword({
    email: mail,
    password: pass
   });

   if (error) {
    let msg = error.message;
    if (msg.includes('Invalid login credentials')) {
     msg = 'Email hoặc mật khẩu không chính xác!';
    }
    return { ok: false, msg };
   }

   if (!data || !data.user) {
    return { ok: false, msg: 'Không tìm thấy thông tin phiên người dùng.' };
   }

   const ok = await this._loadUserProfile(data.user.id);
   if (!ok) {
    return { ok: false, msg: 'Tài khoản chưa được cấp hồ sơ hoặc quyền sử dụng trong hệ thống.' };
   }

   this.status = 'authenticated';
   this.dongBoQuyenState();
   dataApi.bumpSessionEpoch();
   try {
    await dataApi.loadAll();
    dataApi.startRealtime();
   } catch (loadErr) {
    console.error('Lỗi tải dữ liệu sau đăng nhập:', loadErr);
    alert('Đăng nhập thành công nhưng tải dữ liệu thất bại: ' + (loadErr.message || loadErr));
   }
   render();
   return { ok: true, user: this.currentUser };
  } catch (err) {
   return { ok: false, msg: 'Lỗi đăng nhập: ' + (err.message || 'Lỗi không xác định') };
  }
 },

 async logout() {
  if (typeof dataApi !== 'undefined') {
   dataApi.stopRealtime();
   dataApi.bumpSessionEpoch();
  }
  const client = getSupabaseClient();
  if (client) {
   try {
    await client.auth.signOut();
   } catch (e) {}
  }
  this.currentUser = null;
  this.status = 'unauthenticated';
  DB = { cd: [], ns: [], kh: [], hop: [], dd: [], bc: [], hd: [], dv: [] };
  state.page = 'tongquan';
  render();
 },

 async doiMatKhau(newPass) {
  if (!this.currentUser) return { ok: false, msg: 'Chưa đăng nhập!' };
  if (!newPass || newPass.length < 6) {
   return { ok: false, msg: 'Mật khẩu mới phải có tối thiểu 6 ký tự!' };
  }
  const client = getSupabaseClient();
  if (!client) return { ok: false, msg: 'Chưa kết nối máy chủ xác thực.' };

  try {
   const { error } = await client.auth.updateUser({ password: newPass });
   if (error) throw error;
   return { ok: true };
  } catch (err) {
   return { ok: false, msg: 'Lỗi đổi mật khẩu: ' + err.message };
  }
 },

 async quenMatKhau(email) {
  const mail = String(email || '').trim().toLowerCase();
  if (!mail) return { ok: false, msg: 'Vui lòng nhập địa chỉ email hợp lệ.' };
  const client = getSupabaseClient();
  if (!client) return { ok: false, msg: 'Chưa kết nối máy chủ xác thực.' };

  try {
   const { error } = await client.auth.resetPasswordForEmail(mail, {
    redirectTo: window.location.href.split('#')[0]
   });
   if (error) throw error;
   return { ok: true, msg: 'Đã gửi hướng dẫn khôi phục mật khẩu tới email của bạn.' };
  } catch (err) {
   return { ok: false, msg: 'Lỗi khôi phục mật khẩu: ' + err.message };
  }
 },

 hienToast(msg, type) {
  let t = document.getElementById('toastBox');
  if (!t) {
   t = document.createElement('div');
   t.id = 'toastBox';
   t.className = 'toast-box';
   document.body.appendChild(t);
  }
  t.className = 'toast-box' + (type === 'err' ? ' is-err' : type === 'warn' ? ' is-warn' : '');
  t.textContent = (type === 'err' ? '✕ ' : type === 'warn' ? '! ' : '✓ ') + msg;
  t.classList.add('show');
  clearTimeout(this._toastTimer);
  this._toastTimer = setTimeout(() => {
   t.classList.remove('show');
  }, type === 'err' || type === 'warn' ? 3800 : 2400);
 },

 _EYE_SVG: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',
 _EYE_OFF_SVG: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>',

 _renderBrandPanel() {
  return `
  <aside class="login-brand-panel" aria-label="Nhận diện Liên chi đoàn">
   <div class="login-brand-top">
    <div class="login-brand-org">
     <div class="login-brand-logo-tile">
      <img src="assets/logo.webp" alt="Logo LCĐ KHUD" width="46" height="46" class="login-brand-logo">
     </div>
     <div class="login-brand-names">
      <span class="login-brand-sub">Trường Quốc tế – ĐHQGHN</span>
      <span class="login-brand-main">Liên chi đoàn Khoa các Khoa học Ứng dụng</span>
     </div>
    </div>
   </div>

   <div class="login-brand-mid">
    <h1 class="login-hero-heading">Sổ tay<br>Liên chi đoàn</h1>
    <p class="login-hero-desc">Theo dõi công tác, hoạt động và đánh giá KPI chi đoàn.</p>
   </div>

   <div class="login-brand-bottom">
    <span class="login-term-badge">Nhiệm kỳ 2025 – 2027</span>
   </div>
  </aside>`;
 },

 _renderMobileBrand() {
  return `
  <div class="login-mobile-brand">
   <div class="login-brand-logo-tile login-logo-tile-sm">
    <img src="assets/logo.webp" alt="Logo LCĐ KHUD" width="38" height="38" class="login-brand-logo">
   </div>
   <div class="login-mobile-brand-text">
    <span class="login-mobile-brand-org">LCĐ Khoa các Khoa học Ứng dụng</span>
    <span class="login-mobile-brand-sub">Trường Quốc tế – ĐHQGHN · 2025–2027</span>
   </div>
  </div>`;
 },

 renderTrangDangNhap() {
  const cfg = window.APP_CONFIG || {};
  const isProd = Boolean(cfg.IS_PROD || cfg.APP_ENV === 'production');
  if (this.status === 'unconfigured') {
   return `
   <div class="login-layout">
    ${this._renderBrandPanel()}
    <section class="login-form-panel">
     <div class="login-form-box">
      ${this._renderMobileBrand()}
      <header class="login-header">
       <h2 class="login-form-title">${isProd ? 'Lỗi cấu hình môi trường' : 'Cấu hình kết nối hệ thống'}</h2>
       <p class="login-form-desc">${isProd
        ? 'Ứng dụng Production chưa được cấu hình biến môi trường Supabase hợp lệ.'
        : 'Hệ thống chưa tìm thấy thông tin kết nối Supabase (URL & Publishable Anon Key).'}</p>
      </header>
      <div class="login-card-unconfigured" id="cfgFormBox">
       ${isProd ? `
       <div class="form-err-banner err" role="alert">${esc(cfg.CONFIG_ERROR || 'Thiếu SUPABASE_URL hoặc SUPABASE_ANON_KEY khi build Production.')}</div>
       <p class="t2" style="line-height:1.6;margin:0">Vui lòng kiểm tra biến môi trường <code>SUPABASE_URL</code>, <code>SUPABASE_ANON_KEY</code>, <code>APP_ENV=production</code> trên Vercel Project Settings và redeploy. Hệ thống Production không cho phép nhập cấu hình thủ công trên trình duyệt.</p>
       ` : `
       <p class="t2" style="line-height:1.6;margin-bottom:12px">Ứng dụng bảo mật qua Supabase Auth &amp; PostgreSQL RLS. Nhập cấu hình cho môi trường local / staging:</p>
       <div class="login-field">
        <label for="cfg_url" class="login-label">Supabase Project URL</label>
        <div class="login-input-wrap">
         <input id="cfg_url" name="cfg_url" class="login-input" placeholder="https://xyzcompany.supabase.co" value="${esc(cfg.SUPABASE_URL || '')}">
        </div>
       </div>
       <div class="login-field">
        <label for="cfg_key" class="login-label">Supabase Publishable Anon Key</label>
        <div class="login-input-wrap">
         <input id="cfg_key" name="cfg_key" class="login-input" placeholder="eyJhbGciOi..." value="${esc(cfg.SUPABASE_ANON_KEY || '')}">
        </div>
       </div>
       <button type="button" class="login-submit-btn" style="margin-top:12px" onclick="luuConfigTamThoi()">Lưu cấu hình và tiếp tục</button>`}
      </div>
     </div>
    </section>
   </div>`;
  }

  if (this.status === 'loading') {
   return `
   <div class="login-layout">
    ${this._renderBrandPanel()}
    <section class="login-form-panel">
     <div class="login-form-box" style="text-align:center">
      ${this._renderMobileBrand()}
      <div class="login-loading-spinner" aria-hidden="true"></div>
      <h2 class="login-form-title" style="margin-top:16px;font-size:20px">Đang kiểm tra phiên xác thực...</h2>
      <p class="login-form-desc">Vui lòng chờ trong giây lát.</p>
     </div>
    </section>
   </div>`;
  }

  return `
  <div class="login-layout">
   ${this._renderBrandPanel()}
   <section class="login-form-panel">
    <div class="login-form-box">
     ${this._renderMobileBrand()}
     
     <header class="login-header">
      <h2 class="login-form-title">Đăng nhập</h2>
      <p class="login-form-desc">Sử dụng email đã được cấp để tiếp tục.</p>
     </header>

     <div id="loginAlert" class="login-alert" role="alert" style="display:none;" aria-live="polite"></div>

     <form id="loginForm" class="login-form" onsubmit="auth.handleLoginSubmit(event)" novalidate>
      <div class="login-field">
       <label for="loginUser" class="login-label">Email</label>
       <div class="login-input-wrap">
        <input id="loginUser" class="login-input" type="email" name="email" placeholder="name@vnu.edu.vn" autocomplete="email" inputmode="email" required autofocus>
       </div>
      </div>

      <div class="login-field">
       <div class="login-label-row">
        <label for="loginPass" class="login-label">Mật khẩu</label>
        <a href="#" onclick="formQuenMatKhau();return false;" class="login-forgot-link">Quên mật khẩu?</a>
       </div>
       <div class="login-input-wrap password-wrap">
        <input id="loginPass" class="login-input" type="password" name="password" placeholder="Nhập mật khẩu" autocomplete="current-password" required>
        <button type="button" class="login-pass-btn" onclick="auth.togglePasswordVisibility('loginPass', this)" aria-label="Hiện mật khẩu" aria-pressed="false">${this._EYE_SVG}</button>
       </div>
      </div>

      <button type="submit" class="login-submit-btn">Đăng nhập</button>
     </form>

     <footer class="login-footer">
      <p class="login-footer-note">Chưa có tài khoản? Vui lòng liên hệ BCH Liên chi đoàn.</p>
     </footer>
    </div>
   </section>
  </div>`;
 },

 togglePasswordVisibility(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  const isPass = inp.type === 'password';
  inp.type = isPass ? 'text' : 'password';
  btn.setAttribute('aria-label', isPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
  btn.setAttribute('aria-pressed', isPass ? 'true' : 'false');
  btn.innerHTML = isPass ? auth._EYE_OFF_SVG : auth._EYE_SVG;
 },

 async handleLoginSubmit(e) {
  e.preventDefault();
  const uInp = document.getElementById('loginUser');
  const pInp = document.getElementById('loginPass');
  const alertBox = document.getElementById('loginAlert');
  const submitBtn = e.target.querySelector('button[type="submit"]');

  if (alertBox) {
   alertBox.style.display = 'none';
   alertBox.textContent = '';
  }
  if (uInp) uInp.removeAttribute('aria-invalid');
  if (pInp) pInp.removeAttribute('aria-invalid');

  const email = (uInp ? uInp.value : '').trim();
  const pass = (pInp ? pInp.value : '');

  if (!email) {
   if (alertBox) {
    alertBox.textContent = 'Vui lòng nhập địa chỉ email.';
    alertBox.style.display = 'block';
   }
   if (uInp) {
    uInp.setAttribute('aria-invalid', 'true');
    uInp.focus();
   }
   return;
  }

  if (!pass) {
   if (alertBox) {
    alertBox.textContent = 'Vui lòng nhập mật khẩu.';
    alertBox.style.display = 'block';
   }
   if (pInp) {
    pInp.setAttribute('aria-invalid', 'true');
    pInp.focus();
   }
   return;
  }

  if (submitBtn) {
   submitBtn.disabled = true;
   submitBtn.textContent = 'Đang đăng nhập…';
  }

  const res = await this.login(email, pass);
  if (!res.ok) {
   if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Đăng nhập';
   }
   if (alertBox) {
    alertBox.textContent = res.msg;
    alertBox.style.display = 'block';
   } else {
    alert(res.msg);
   }
   if (uInp) uInp.setAttribute('aria-invalid', 'true');
   if (pInp) {
    pInp.setAttribute('aria-invalid', 'true');
    pInp.focus();
   }
  }
 }
};

function isServiceRoleKeyClient(key) {
 const k = String(key || '').trim();
 if (!k) return false;
 if (/^sb_secret_/i.test(k)) return true;
 const parts = k.split('.');
 if (parts.length !== 3) return false;
 try {
  const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const json = JSON.parse(atob(b64));
  return String(json && json.role || '').toLowerCase() === 'service_role';
 } catch (e) {
  return false;
 }
}

function luuConfigTamThoi() {
 const cfg = window.APP_CONFIG || {};
 if (cfg.IS_PROD || cfg.APP_ENV === 'production') {
  alert('Không cho phép ghi cấu hình thủ công trên môi trường Production.');
  return;
 }
 const url = (document.getElementById('cfg_url') || {}).value ? document.getElementById('cfg_url').value.trim() : '';
 const key = (document.getElementById('cfg_key') || {}).value ? document.getElementById('cfg_key').value.trim() : '';
 const errors = {
  cfg_url: VF.vRequired(url, 'Supabase Project URL') || VF.vSafeUrlOptional(url, 'Supabase Project URL'),
  cfg_key: VF.vRequired(key, 'Supabase Publishable Anon Key') || (isServiceRoleKeyClient(key) ? 'Không được phép nhập service_role key vào trình duyệt!' : '')
 };
 if (!VF.applyFieldErrors('#cfgFormBox', errors)) return;
 try {
  localStorage.setItem('lcdkhud_supabase_url', url);
  localStorage.setItem('lcdkhud_supabase_anon_key', key);
  window.APP_CONFIG = Object.assign({}, cfg, { SUPABASE_URL: url, SUPABASE_ANON_KEY: key, CONFIG_ERROR: '' });
  window._supabaseClient = null;
  auth.init();
 } catch (e) {
  VF.showFormBanner('#cfgFormBox', 'Không thể lưu cấu hình: ' + e.message, 'err');
 }
}

function formQuenMatKhau() {
 dlgBody.innerHTML = `<h2>Quên mật khẩu</h2>
 <p class="sub">Nhập email tài khoản đã đăng ký để nhận liên kết khôi phục mật khẩu.</p>
 <div id="forgotForm">
  <div class="f">
   <label for="f_email">Email đăng nhập</label>
   <input id="f_email" name="f_email" class="login-input" type="email" placeholder="name@vnu.edu.vn" autocomplete="email" required>
  </div>
  <div class="row" style="margin-top:16px">
   <button type="button" id="huy">Huỷ</button>
   <button type="button" class="b-p end" id="gui">Gửi email khôi phục</button>
  </div>
 </div>`;
 dlg.showModal();
 dlgBody.querySelector('#huy').onclick = () => dlg.close();
 const btn = dlgBody.querySelector('#gui');
 btn.onclick = async () => {
  const mail = dlgBody.querySelector('#f_email').value.trim();
  const mailErr = VF.vEmail(mail, true);
  if (!VF.applyFieldErrors('#forgotForm', { f_email: mailErr })) return;
  const res = await VF.runGuardedAction(btn, async () => {
   const out = await auth.quenMatKhau(mail);
   if (!out.ok) throw new Error(out.msg);
   alert(out.msg);
   dlg.close();
  }, { form: '#forgotForm', loadingText: 'Đang gửi…', idempotent: true });
  return res;
 };
}

function formDoiMatKhau() {
 dlgBody.innerHTML = `<h2>Đổi mật khẩu tài khoản</h2>
 <p class="sub">Cập nhật mật khẩu mới cho tài khoản hiện tại (${esc(auth.currentUser ? auth.currentUser.email : '')}).</p>
 <div id="changePassForm">
  <div class="f">
   <label for="f_new_pass">Mật khẩu mới (tối thiểu 6 ký tự)</label>
   <input id="f_new_pass" name="f_new_pass" type="password" autocomplete="new-password" required>
  </div>
  <div class="f">
   <label for="f_confirm_pass">Xác nhận mật khẩu mới</label>
   <input id="f_confirm_pass" name="f_confirm_pass" type="password" autocomplete="new-password" required>
  </div>
  <div class="row">
   <button type="button" id="huy">Huỷ</button>
   <button type="button" class="b-p end" id="luu">Đổi mật khẩu</button>
  </div>
 </div>`;
 dlg.showModal();
 dlgBody.querySelector('#huy').onclick = () => dlg.close();
 const btn = dlgBody.querySelector('#luu');
 btn.onclick = async () => {
  const p1 = dlgBody.querySelector('#f_new_pass').value;
  const p2 = dlgBody.querySelector('#f_confirm_pass').value;
  const errs = {
   f_new_pass: !p1 ? 'Vui lòng nhập mật khẩu mới.' : (p1.length < 6 ? 'Mật khẩu mới phải có tối thiểu 6 ký tự.' : ''),
   f_confirm_pass: !p2 ? 'Vui lòng xác nhận mật khẩu mới.' : (p1 !== p2 ? 'Xác nhận mật khẩu mới không khớp.' : '')
  };
  if (!VF.applyFieldErrors('#changePassForm', errs)) return;
  await VF.runGuardedAction(btn, async () => {
   const out = await auth.doiMatKhau(p1);
   if (!out.ok) throw new Error(out.msg);
   auth.hienToast('Đã đổi mật khẩu thành công');
   dlg.close();
  }, { form: '#changePassForm', loadingText: 'Đang cập nhật…', idempotent: true });
 };
}

/* ===================== TRANG HỒ SƠ CÁ NHÂN & QUẢN TRỊ TÀI KHOẢN ===================== */
PAGES.me = function() {
 const u = auth.currentUser;
 if (!u) return renderForbidden403({ title: 'Chưa đăng nhập', desc: 'Vui lòng đăng nhập để xem hồ sơ cá nhân.' });
 const rInfo = ROLE_INFO[u.role] || ROLE_INFO.cd;
 const cdObj = u.cdId ? CD(u.cdId) : null;
 return `
 <div class="page-head">
  <div>
   <h1>Hồ sơ cá nhân</h1>
   <p class="sub">Thông tin tài khoản, phạm vi quyền hạn và bảo mật đăng nhập.</p>
  </div>
  <div class="page-head-act">
   <button type="button" class="b-s" onclick="formDoiMatKhau()">Đổi mật khẩu</button>
   <button type="button" class="b-no" onclick="auth.logout()">Đăng xuất</button>
  </div>
 </div>

 <div class="grid g2">
  <div class="card">
   <div class="user-profile-hero">
    <div class="user-avatar-xl">${esc((u.ten || 'U').slice(0, 1).toUpperCase())}</div>
    <div>
     <h2 style="margin:0 0 4px">${esc(u.ten)}</h2>
     <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
      <span class="pill ${rInfo.badge}">${esc(rInfo.ten)}</span>
      ${cdObj && cdObj.ma ? `<span class="pill p-xs">${esc(cdObj.ma)} · ${esc(cdObj.ten)}</span>` : ''}
     </div>
     <div class="t2" style="margin-top:6px;font-size:12.5px">${esc(u.email)}</div>
    </div>
   </div>

   <form id="meProfileForm" onsubmit="luuHoSoCaNhan(event)" style="margin-top:18px" novalidate>
    <div class="f">
     <label for="me_ten">Họ và tên hiển thị</label>
     <input id="me_ten" name="me_ten" value="${esc(u.ten)}" required>
    </div>
    <div class="f">
     <label for="me_sdt">Số điện thoại liên hệ</label>
     <input id="me_sdt" name="me_sdt" value="${esc(u.sdt || '')}" placeholder="0912345678">
    </div>
    <div class="row">
     <button type="submit" id="me_save_btn" class="b-p">Lưu thông tin cá nhân</button>
    </div>
   </form>
  </div>

  <div class="card">
   <h3>Quyền hạn hiện tại trên hệ thống</h3>
   <p class="sub">${esc(rInfo.desc)}</p>
   <div class="perm-pill-list">
    ${DANH_SACH_QUYEN.map(q => {
     const has = auth.coQuyen(q.id, u);
     return `<div class="perm-check-row ${has ? 'is-on' : 'is-off'}">
      <span class="pill ${has ? 'p-good' : 'p-xs'}">${has ? 'Có quyền' : 'Không'}</span>
      <div><b>${esc(q.ten)}</b><div class="t2">${esc(q.desc || '')}</div></div>
     </div>`;
    }).join('')}
   </div>
  </div>
 </div>`;
};

async function luuHoSoCaNhan(e) {
 e.preventDefault();
 const u = auth.currentUser;
 if (!u) return;
 const ten = (document.getElementById('me_ten') || {}).value ? document.getElementById('me_ten').value.trim() : '';
 const rawSdt = (document.getElementById('me_sdt') || {}).value || '';
 const sdt = typeof chuanHoaMaSo === 'function' ? chuanHoaMaSo(rawSdt) : rawSdt.trim();
 const errs = {
  me_ten: VF.vRequired(ten, 'họ và tên'),
  me_sdt: VF.vPhoneOptional(sdt)
 };
 if (!VF.applyFieldErrors('#meProfileForm', errs)) return;
 const btn = document.getElementById('me_save_btn');
 const client = getSupabaseClient();
 await VF.runGuardedAction(btn, async () => {
  if (!client) throw new Error('Chưa kết nối Supabase.');
  const { error } = await client.from('profiles').update({ ten, sdt }).eq('id', u.id);
  if (error) throw error;
  u.ten = ten;
  u.sdt = sdt;
  auth.hienToast('Đã cập nhật hồ sơ cá nhân');
  render();
 }, { form: '#meProfileForm', loadingText: 'Đang lưu…', idempotent: true });
}

PAGES.users = async function() {
 const curUser = auth.currentUser;
 if (!curUser || curUser.role !== 'admin') {
  return renderForbidden403({
   title: '403 · Không có quyền truy cập',
   desc: 'Trang Quản trị tài khoản & Phân quyền chỉ dành riêng cho Quản trị viên hệ thống (Admin).'
  });
 }

 const client = getSupabaseClient();
 let profiles = [];
 if (client) {
  const { data, error } = await client.from('profiles').select('*').order('created_at');
  if (error) {
   throw new Error('Không tải được danh sách tài khoản từ Supabase: ' + (error.message || error));
  }
  profiles = data || [];
 }

 const totalCount = profiles.length;
 const adminCount = profiles.filter(x => x.role === 'admin').length;
 const lcdCount = profiles.filter(x => x.role === 'lcd').length;
 const cdCount = profiles.filter(x => x.role === 'cd').length;
 const activeCount = profiles.filter(x => x.active !== false).length;

 const tab = state.userTab || 'accounts';
 const qKw = String(state.userQ || '').trim().toLowerCase();
 const rFilter = state.userRoleFilter || 'all';
 const stFilter = state.userStFilter || 'all';

 const filtered = profiles.filter(u => {
  if (rFilter !== 'all' && u.role !== rFilter) return false;
  if (stFilter === 'active' && u.active === false) return false;
  if (stFilter === 'locked' && u.active !== false) return false;
  if (qKw && !(String(u.ten || '') + ' ' + String(u.email || '')).toLowerCase().includes(qKw)) return false;
  return true;
 });

 const tabsBar = `
 <div class="cds-tabs" role="tablist" aria-label="Quản trị hệ thống">
  <button type="button" role="tab" aria-selected="${tab==='accounts'}" class="cds-tab${tab==='accounts'?' active':''}" data-utab="accounts">Tài khoản &amp; Phân quyền</button>
  <button type="button" role="tab" aria-selected="${tab==='criteria'}" class="cds-tab${tab==='criteria'?' active':''}" data-utab="criteria">Khung tiêu chí KPI</button>
  <button type="button" role="tab" aria-selected="${tab==='data'}" class="cds-tab${tab==='data'?' active':''}" data-utab="data">Dữ liệu &amp; Sao lưu</button>
 </div>`;

 const headCard = `
 <div class="page-head">
  <div>
   <h1>Quản trị hệ thống &amp; Tài khoản</h1>
   <p class="sub">Quản trị danh tính Supabase Auth, phân quyền RLS và tham chiếu khung tiêu chí vận hành.</p>
  </div>
  <div class="page-head-act">
   <button class="b-s" onclick="moHuongDanPhanQuyen()" type="button">Cơ chế phân quyền</button>
   <button class="b-p" onclick="formMoiTaiKhoan()" type="button">+ Cấp tài khoản mới</button>
  </div>
 </div>
 ${tabsBar}`;

 if (tab === 'criteria') {
  return `${headCard}
  <div class="note warn" style="margin-bottom:14px">
   <b>Chế độ chỉ đọc (Chờ BCH phê duyệt):</b> Khung tiêu chí chấm điểm KPI hiện giữ nguyên theo quy định hiện hành để đảm bảo nhất quán số liệu. Mọi điều chỉnh công thức hoặc mức trần sẽ thực hiện sau khi BCH LCĐ thống nhất chính thức (xem <code>docs/KPI_REVIEW_BCH.md</code>).
  </div>
  <div class="card" style="margin-bottom:14px">
   <h3>5 Tiêu chí đánh giá Chi đoàn</h3>
   <div class="table-wrap">
    <table>
     <thead><tr><th>Mã</th><th>Trụ cột tiêu chí</th><th class="n">Điểm tối đa</th><th>Màu nhận diện</th></tr></thead>
     <tbody>
      ${CRIT.map(c => `<tr>
       <td><span class="pill p-xs">${esc(String(c.id || '').toUpperCase())}</span></td>
       <td><b>${esc(c.ten)}</b></td>
       <td class="n"><b>${c.max} đ</b></td>
       <td><span class="color-dot" style="background:${esc(c.c)}"></span><code>${esc(c.c)}</code></td>
      </tr>`).join('')}
     </tbody>
    </table>
   </div>
  </div>
  <div class="grid g2">
   <div class="card">
    <h3>Thang xếp loại thi đua</h3>
    <table>
     <thead><tr><th>Xếp loại</th><th class="n">Ngưỡng tối thiểu</th></tr></thead>
     <tbody>
      ${RANKS.map(r => `<tr><td><span class="pill ${r[2]}">${esc(r[1])}</span></td><td class="n"><b>&ge; ${r[0]} điểm</b></td></tr>`).join('')}
     </tbody>
    </table>
   </div>
   <div class="card">
    <h3>Quy tắc khấu trừ &amp; cảnh báo</h3>
    <ul class="cds-rule-list">
     <li><b>Nộp hồ sơ trễ hạn:</b> Giữ tối đa <b>${Math.round(TRE_PHAT * 100)}%</b> điểm công nhận (khấu trừ ${Math.round((1 - TRE_PHAT) * 100)}%).</li>
     <li><b>Vắng sinh hoạt không phép:</b> Cảnh báo từ <b>${VANG_CANH_BAO}</b> buổi vắng không phép trở lên.</li>
     <li><b>Hồ sơ chờ duyệt / trả lại:</b> Không tính điểm cho đến khi BCH LCĐ xác nhận trạng thái <i>Đã duyệt</i>.</li>
    </ul>
   </div>
  </div>`;
 }

 if (tab === 'data') {
  const isStaging = Boolean(window.APP_CONFIG && window.APP_CONFIG.IS_STAGING);
  return `${headCard}
  <div class="grid g2">
   <div class="card">
    <h3>Đồng bộ, Xuất &amp; Phục hồi dữ liệu</h3>
    <p class="sub">Dữ liệu nghiệp vụ nằm trên PostgreSQL &amp; Supabase Storage theo đúng phạm vi quyền RLS.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
     <button type="button" class="b-p" onclick="formQuanLyDuLieu()">Mở trình Quản lý dữ liệu</button>
     <button type="button" class="b-s" onclick="xuatBackupJSON()">Xuất JSON phạm vi tài khoản</button>
     <button type="button" class="b-s" onclick="moCongCuChuyenTepCu()">Chuyển tệp IndexedDB cũ</button>
    </div>
   </div>
   <div class="card">
    <h3>Trạng thái môi trường vận hành</h3>
    <p class="sub">Phân tách môi trường Production và Staging.</p>
    <div class="cds-env-info">
     <div>Môi trường hiện tại: <span class="pill ${isStaging ? 'p-warn' : 'p-good'}">${esc((window.APP_CONFIG && window.APP_CONFIG.APP_ENV) || 'local')}</span></div>
     <div class="t2" style="margin-top:8px">Bản Production loại bỏ hoàn toàn dữ liệu mẫu và nút khôi phục dữ liệu demo. Quy trình tách dự án xem tại <code>docs/HUONG_DAN_STAGING_VERCEL.md</code>.</div>
    </div>
   </div>
  </div>`;
 }

 return `${headCard}
 <div class="grid g4" style="margin-bottom:14px">
  ${tile('TỔNG TÀI KHOẢN', totalCount, `Hoạt động: <b>${activeCount}</b> / ${totalCount}`, { tone: 'navy' })}
  ${tile('QUẢN TRỊ VIÊN', adminCount, 'Toàn quyền cấu hình', { tone: 'crit' })}
  ${tile('BCH LIÊN CHI ĐOÀN', lcdCount, 'Điều hành cấp khoa', { tone: 'primary' })}
  ${tile('BCH CHI ĐOÀN', cdCount, 'Nộp báo cáo & đoàn viên', { tone: 'good' })}
 </div>

 <div class="card" style="margin-bottom:14px">
  <div class="filter-bar">
   <input type="search" id="userSearchInput" value="${esc(state.userQ || '')}" placeholder="Tìm theo tên hoặc email..." aria-label="Tìm tài khoản">
   <select id="userRoleFilterSel" aria-label="Lọc vai trò">
    <option value="all"${rFilter==='all'?' selected':''}>Tất cả vai trò</option>
    <option value="admin"${rFilter==='admin'?' selected':''}>Admin</option>
    <option value="lcd"${rFilter==='lcd'?' selected':''}>BCH LCĐ</option>
    <option value="cd"${rFilter==='cd'?' selected':''}>Chi đoàn</option>
    <option value="bbt"${rFilter==='bbt'?' selected':''}>Ban Biên tập</option>
   </select>
   <select id="userStFilterSel" aria-label="Lọc trạng thái">
    <option value="all"${stFilter==='all'?' selected':''}>Tất cả trạng thái</option>
    <option value="active"${stFilter==='active'?' selected':''}>Đang hoạt động</option>
    <option value="locked"${stFilter==='locked'?' selected':''}>Đã khóa</option>
   </select>
  </div>

  <div class="table-wrap">
   <table>
    <thead>
     <tr>
      <th>Người dùng / Email</th>
      <th>Vai trò</th>
      <th>Chi đoàn</th>
      <th>Trạng thái</th>
      <th>Quyền</th>
      <th class="n">Thao tác</th>
     </tr>
    </thead>
    <tbody>
     ${filtered.length ? filtered.map(u => {
      const info = ROLE_INFO[u.role] || ROLE_INFO.cd;
      const cdObj = u.cd_id ? (DB.cd.find(c => c.id === u.cd_id)) : null;
      const qCount = Array.isArray(u.quyen) ? u.quyen.length : 0;
      return `
      <tr>
       <td>
        <b>${esc(u.ten || u.email)}</b>
        <div class="t2" style="font-size:11.5px">${esc(u.email)}</div>
       </td>
       <td><span class="pill ${info.badge}">${esc(info.ten)}</span></td>
       <td>${cdObj ? `<span class="pill p-xs">${esc(cdObj.ma)}</span>` : '<span class="t2">–</span>'}</td>
       <td>
        <span class="pill ${u.active !== false ? 'p-good' : 'p-crit'}">
         ${u.active !== false ? 'Hoạt động' : 'Đã khóa'}
        </span>
       </td>
       <td><span class="pill p-xs">${qCount} quyền</span></td>
       <td class="n">
        <button class="b-s" onclick="formSuaProfile('${escJs(u.id)}')" type="button">Sửa phân quyền</button>
       </td>
      </tr>`;
     }).join('') : `<tr><td colspan="6">${renderEmptyState({ title: 'Không có tài khoản phù hợp', desc: 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc vai trò.' })}</td></tr>`}
    </tbody>
   </table>
  </div>
 </div>

 <div class="card">
  <h3>Ma trận phân quyền mặc định theo vai trò</h3>
  <p class="sub">Tham chiếu các quyền chi tiết được RLS và tầng giao diện kiểm soát.</p>
  <div class="table-wrap">
   <table class="perm-matrix-table">
    <thead>
     <tr>
      <th>Quyền nghiệp vụ</th>
      <th class="c">Admin</th>
      <th class="c">BCH LCĐ</th>
      <th class="c">Chi đoàn</th>
      <th class="c">Ban Biên tập</th>
     </tr>
    </thead>
    <tbody>
     ${DANH_SACH_QUYEN.map(q => `<tr>
      <td><b>${esc(q.ten)}</b><div class="t2">${esc(q.desc || '')}</div></td>
      ${['admin','lcd','cd','bbt'].map(rk => {
       const ok = (QUYEN_THEO_VAI_TRO[rk] || []).includes(q.id);
       return `<td class="c"><span class="pill ${ok ? 'p-good' : 'p-xs'}">${ok ? 'Có' : '–'}</span></td>`;
      }).join('')}
     </tr>`).join('')}
    </tbody>
   </table>
  </div>
 </div>`;
};

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
 document.addEventListener('click', e => {
  const tabBtn = e.target && e.target.closest ? e.target.closest('[data-utab]') : null;
  if (tabBtn) {
   state.userTab = tabBtn.dataset.utab;
   render();
  }
 });
 document.addEventListener('change', e => {
  if (!e.target) return;
  if (e.target.id === 'userRoleFilterSel') { state.userRoleFilter = e.target.value; render(); }
  if (e.target.id === 'userStFilterSel') { state.userStFilter = e.target.value; render(); }
 });
 document.addEventListener('input', e => {
  if (e.target && e.target.id === 'userSearchInput') {
   state.userQ = e.target.value;
   clearTimeout(window._uSearchTimer);
   window._uSearchTimer = setTimeout(() => render(), 180);
  }
 });
}

function createNonPersistedAuthClient() {
 if (typeof window.supabase === 'undefined' || typeof window.supabase.createClient !== 'function') return null;
 const cfg = window.APP_CONFIG || {};
 if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) return null;
 return window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
 });
}

function formMoiTaiKhoan() {
 if (!auth.isAdmin()) return alert('Chỉ Quản trị viên (Admin) mới có quyền cấp tài khoản.');
 dlgBody.innerHTML = `<h2>Cấp tài khoản người dùng mới</h2>
 <p class="sub">Tạo tài khoản qua Supabase Auth (không làm gián đoạn phiên Admin hiện tại) và khởi tạo hồ sơ phân quyền.</p>
 <div id="newUserForm">
  <div class="f">
   <label for="u_email">Email đăng ký</label>
   <input id="u_email" name="u_email" type="email" placeholder="example@vnu.edu.vn" required>
  </div>
  <div class="f">
   <label for="u_pass">Mật khẩu khởi tạo (tối thiểu 6 ký tự)</label>
   <input id="u_pass" name="u_pass" type="password" required>
  </div>
  <div class="f">
   <label for="u_ten">Họ và tên người sử dụng</label>
   <input id="u_ten" name="u_ten" placeholder="Nguyễn Văn A" required>
  </div>
  <div class="f">
   <label for="u_role">Vai trò</label>
   <select id="u_role" name="u_role" onchange="doiVaiTroMoi()">
    <option value="cd">BCH Chi đoàn</option>
    <option value="lcd">BCH Liên chi đoàn</option>
    <option value="bbt">Ban Biên tập / Giám sát (chỉ đọc)</option>
    <option value="admin">Quản trị viên (Admin)</option>
   </select>
  </div>
  <div class="f" id="box_cd">
   <label for="u_cdId">Chi đoàn phụ trách</label>
   <select id="u_cdId" name="u_cdId">
    <option value="">-- Chọn chi đoàn --</option>
    ${DB.cd.map(c => `<option value="${c.id}">${esc(c.ma)} – ${esc(c.ten)}</option>`).join('')}
   </select>
  </div>
  <div class="row">
   <button type="button" id="huy">Huỷ</button>
   <button type="button" class="b-p end" id="tao">Tạo tài khoản</button>
  </div>
 </div>`;
 dlg.showModal();
 doiVaiTroMoi();
 dlgBody.querySelector('#huy').onclick = () => dlg.close();
 const btn = dlgBody.querySelector('#tao');
 btn.onclick = async () => {
  const email = dlgBody.querySelector('#u_email').value.trim().toLowerCase();
  const pass = dlgBody.querySelector('#u_pass').value;
  const ten = dlgBody.querySelector('#u_ten').value.trim();
  const role = dlgBody.querySelector('#u_role').value;
  const cdVal = dlgBody.querySelector('#u_cdId').value;
  const cdId = role === 'cd' ? (cdVal ? +cdVal : null) : null;

  const errs = {
   u_email: VF.vEmail(email, true),
   u_pass: !pass ? 'Vui lòng nhập mật khẩu khởi tạo.' : (pass.length < 6 ? 'Mật khẩu phải có tối thiểu 6 ký tự.' : ''),
   u_ten: VF.vRequired(ten, 'họ và tên'),
   u_cdId: role === 'cd' && !cdId ? 'Tài khoản Chi đoàn bắt buộc phải chọn Chi đoàn phụ trách.' : ''
  };
  if (!VF.applyFieldErrors('#newUserForm', errs)) return;

  const client = getSupabaseClient();
  const signUpClient = createNonPersistedAuthClient() || client;
  if (!client || !signUpClient) {
   return VF.showFormBanner('#newUserForm', 'Chưa kết nối Supabase.', 'err');
  }

  await VF.runGuardedAction(btn, async () => {
   const { data, error } = await signUpClient.auth.signUp({
    email,
    password: pass,
    options: { data: { ten, role } }
   });
   if (error) throw error;
   if (!data || !data.user) throw new Error('Supabase Auth không trả về thông tin user mới.');
   const quyen = QUYEN_THEO_VAI_TRO[role] || [];
   const { error: profErr } = await client.from('profiles').insert({
    id: data.user.id,
    email,
    ten,
    role,
    cd_id: cdId,
    quyen,
    active: true
   });
   if (profErr) throw profErr;
   auth.hienToast('Đã cấp tài khoản mới thành công');
   dlg.close();
   render();
  }, { form: '#newUserForm', loadingText: 'Đang tạo…' });
 };
}

function doiVaiTroMoi() {
 const r = document.getElementById('u_role');
 const b = document.getElementById('box_cd');
 if (r && b) {
  b.style.display = r.value === 'cd' ? 'block' : 'none';
 }
}

async function formSuaProfile(profileId) {
 if (!auth.isAdmin()) return alert('Chỉ Quản trị viên (Admin) mới có quyền chỉnh sửa tài khoản.');
 const client = getSupabaseClient();
 if (!client) return;
 const { data: p, error: fetchErr } = await client.from('profiles').select('*').eq('id', profileId).single();
 if (fetchErr || !p) {
  alert('Không tải được hồ sơ tài khoản: ' + (fetchErr ? fetchErr.message : 'Không tìm thấy bản ghi'));
  return;
 }
 const isSelf = auth.currentUser && auth.currentUser.id === p.id;
 const curQuyen = Array.isArray(p.quyen) ? p.quyen : (QUYEN_THEO_VAI_TRO[p.role] || []);

 dlg.classList.add('dlg-wide');
 dlgBody.innerHTML = `<h2>Chỉnh sửa tài khoản &amp; phân quyền</h2>
 <p class="sub">${esc(p.ten)} (${esc(p.email)})</p>
 <div id="editProfileForm">
  <div class="grid g2" style="gap:12px">
   <div class="f">
    <label for="ep_ten">Họ và tên</label>
    <input id="ep_ten" name="ep_ten" value="${esc(p.ten)}" required>
   </div>
   <div class="f">
    <label for="ep_role">Vai trò chính</label>
    <select id="ep_role" name="ep_role">
     <option value="admin" ${p.role==='admin'?'selected':''}>Quản trị viên (Admin)</option>
     <option value="lcd" ${p.role==='lcd'?'selected':''}>BCH Liên chi đoàn</option>
     <option value="cd" ${p.role==='cd'?'selected':''}>BCH Chi đoàn</option>
     <option value="bbt" ${p.role==='bbt'?'selected':''}>Ban Biên tập / Giám sát (chỉ đọc)</option>
    </select>
   </div>
  </div>
  <div class="f" id="ep_cd_wrap">
   <label for="ep_cdId">Chi đoàn (bắt buộc nếu vai trò là Chi đoàn)</label>
   <select id="ep_cdId" name="ep_cdId">
    <option value="">(Không thuộc chi đoàn)</option>
    ${DB.cd.map(c => `<option value="${c.id}" ${p.cd_id===c.id?'selected':''}>${esc(c.ma)} – ${esc(c.ten)}</option>`).join('')}
   </select>
  </div>
  <div class="f">
   <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
    <input type="checkbox" id="ep_active" ${p.active!==false?'checked':''} ${isSelf?'disabled':''} style="width:auto">
    <span>Tài khoản đang hoạt động ${isSelf ? '(Không thể tự khóa tài khoản đang đăng nhập)' : '(Bỏ chọn để khóa truy cập)'}</span>
   </label>
  </div>
  <div class="f">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
    <label style="margin:0">Quyền chi tiết áp dụng</label>
    <button type="button" class="b-s" id="ep_reset_preset">Áp dụng bộ quyền mặc định của vai trò</button>
   </div>
   <div class="perm-grid">
    ${DANH_SACH_QUYEN.map(q => `<label class="perm-chk">
     <input type="checkbox" name="ep_quyen" value="${esc(q.id)}" ${curQuyen.includes(q.id)?'checked':''}>
     <span><b>${esc(q.ten)}</b><small>${esc(q.desc || '')}</small></span>
    </label>`).join('')}
   </div>
  </div>
  <div class="row" style="margin-top:14px">
   <button type="button" class="b-s" id="ep_send_reset">Gửi email đặt lại mật khẩu</button>
   <button type="button" id="huy" class="end">Huỷ</button>
   <button type="button" class="b-p" id="luu">Lưu thay đổi</button>
  </div>
 </div>`;
 dlg.showModal();

 const roleSelEl = dlgBody.querySelector('#ep_role');
 const cdWrapEl = dlgBody.querySelector('#ep_cd_wrap');
 const syncCdVis = () => {
  if (cdWrapEl && roleSelEl) cdWrapEl.style.display = roleSelEl.value === 'cd' ? 'block' : 'none';
 };
 syncCdVis();
 roleSelEl.onchange = () => {
  syncCdVis();
  const preset = QUYEN_THEO_VAI_TRO[roleSelEl.value] || [];
  dlgBody.querySelectorAll('input[name="ep_quyen"]').forEach(cb => {
   cb.checked = preset.includes(cb.value);
  });
 };
 dlgBody.querySelector('#ep_reset_preset').onclick = () => {
  const preset = QUYEN_THEO_VAI_TRO[roleSelEl.value] || [];
  dlgBody.querySelectorAll('input[name="ep_quyen"]').forEach(cb => {
   cb.checked = preset.includes(cb.value);
  });
 };
 dlgBody.querySelector('#huy').onclick = () => { dlg.close(); dlg.classList.remove('dlg-wide'); };

 const btnResetMail = dlgBody.querySelector('#ep_send_reset');
 btnResetMail.onclick = () => VF.runGuardedAction(btnResetMail, async () => {
  const out = await auth.quenMatKhau(p.email);
  if (!out.ok) throw new Error(out.msg);
  auth.hienToast('Đã gửi email đặt lại mật khẩu tới ' + p.email);
 }, { form: '#editProfileForm', loadingText: 'Đang gửi…', idempotent: true });

 const btnSave = dlgBody.querySelector('#luu');
 btnSave.onclick = async () => {
  const ten = dlgBody.querySelector('#ep_ten').value.trim();
  const role = roleSelEl.value;
  const cdVal = dlgBody.querySelector('#ep_cdId').value;
  const cdId = (role === 'cd' && cdVal) ? +cdVal : null;
  const active = isSelf ? true : dlgBody.querySelector('#ep_active').checked;
  const quyen = Array.from(dlgBody.querySelectorAll('input[name="ep_quyen"]:checked')).map(cb => cb.value);

  const errs = {
   ep_ten: VF.vRequired(ten, 'họ và tên'),
   ep_cdId: role === 'cd' && !cdId ? 'Vai trò Chi đoàn cần chọn Chi đoàn phụ trách.' : ''
  };
  if (!VF.applyFieldErrors('#editProfileForm', errs)) return;

  await VF.runGuardedAction(btnSave, async () => {
   const { error } = await client.from('profiles').update({
    ten,
    role,
    cd_id: cdId,
    quyen,
    active
   }).eq('id', profileId);
   if (error) throw error;
   auth.hienToast('Đã cập nhật phân quyền tài khoản');
   dlg.close();
   dlg.classList.remove('dlg-wide');
   render();
  }, { form: '#editProfileForm', loadingText: 'Đang lưu…', idempotent: true });
 };
}

function moHuongDanPhanQuyen() {
 dlgBody.innerHTML = `<h2>Cơ chế Phân quyền &amp; Bảo mật</h2>
 <p class="sub">Ranh giới danh tính và phân quyền dựa trên Supabase RLS</p>
 <div class="card" style="line-height:1.6;font-size:13px">
  <p><b>1. Quản trị viên (Admin):</b> Toàn quyền cấu hình, khởi tạo dữ liệu và quản lý tài khoản người dùng.</p>
  <p><b>2. BCH Liên chi đoàn (LCĐ):</b> Quản lý tiến độ công tác, duyệt báo cáo và đánh giá KPI. Không truy cập trang Quản trị tài khoản Admin.</p>
  <p><b>3. BCH Chi đoàn (CD):</b> Chỉ nộp báo cáo, khai báo hoạt động và quản lý đoàn viên của đúng Chi đoàn mình được phân công.</p>
  <p><b>4. Ban Biên tập (BBT):</b> Chế độ chỉ đọc ở góc nhìn Liên chi đoàn phục vụ giám sát và truyền thông.</p>
 </div>
 <div class="row"><button type="button" class="b-p end" onclick="dlg.close()">Đã hiểu</button></div>`;
 dlg.showModal();
}


const coQuyen = (q, u) => typeof auth !== 'undefined' && auth.coQuyen(q, u);
const isAdmin = u => typeof auth !== 'undefined' && auth.isAdmin(u);
const isLoggedIn = () => typeof auth !== 'undefined' && auth.isLoggedIn();
