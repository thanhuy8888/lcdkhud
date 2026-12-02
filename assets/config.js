/* Cấu hình môi trường Sổ tay LCĐ KHUD */
(function() {
  var envConfig = window.__ENV_CONFIG__ || {};
  var globalConfig = window.APP_CONFIG || {};
  var rawEnv = String(envConfig.APP_ENV || globalConfig.APP_ENV || 'local').toLowerCase();
  var appEnv = (rawEnv === 'production' || rawEnv === 'staging' || rawEnv === 'local') ? rawEnv : 'local';
  var isProd = appEnv === 'production';

  // Chỉ cho phép nạp cấu hình thủ công từ localStorage ngoài môi trường Production
  var storedUrl = '';
  var storedKey = '';
  if (!isProd) {
    try {
      storedUrl = localStorage.getItem('lcdkhud_supabase_url') || '';
      storedKey = localStorage.getItem('lcdkhud_supabase_anon_key') || '';
    } catch (e) {}
  }

  var url = String(envConfig.SUPABASE_URL || globalConfig.SUPABASE_URL || storedUrl || '').trim();
  var key = String(envConfig.SUPABASE_ANON_KEY || globalConfig.SUPABASE_ANON_KEY || storedKey || '').trim();
  var configError = '';

  if (isProd) {
    if (!url || !key) {
      configError = 'Thiếu cấu hình môi trường Production (SUPABASE_URL hoặc SUPABASE_ANON_KEY). Vui lòng kiểm tra biến môi trường trước khi vận hành.';
    } else if (/service_role/i.test(key)) {
      key = '';
      configError = 'Cấu hình khóa không hợp lệ cho trình duyệt.';
    }
  }

  window.APP_CONFIG = {
    SUPABASE_URL: url,
    SUPABASE_ANON_KEY: key,
    APP_ENV: appEnv,
    IS_PROD: isProd,
    IS_STAGING: !isProd,
    CONFIG_ERROR: configError
  };
})();
