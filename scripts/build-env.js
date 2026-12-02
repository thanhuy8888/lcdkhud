/* Sinh cấu hình môi trường phía client (assets/env-config.js) từ biến môi trường.
 * Tuyệt đối không in giá trị URL/Key hay nội dung .env ra log.
 */
const fs = require('fs');
const path = require('path');

function parseDotEnvFile(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  const raw = fs.readFileSync(filePath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key) out[key] = val;
  }
  return out;
}

function isServiceRoleKey(key) {
  if (!key) return false;
  const s = String(key).trim();
  if (/^sb_secret_/i.test(s) || /service_role/i.test(s)) return true;
  const parts = s.split('.');
  if (parts.length === 3) {
    try {
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const payload = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
      if (payload && String(payload.role || '').toLowerCase() === 'service_role') {
        return true;
      }
    } catch (e) {
      // Bỏ qua nếu không phải JWT chuẩn
    }
  }
  return false;
}

function resolveEnvConfig(options = {}) {
  const rootDir = options.rootDir || path.resolve(__dirname, '..');
  const isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
  // .env.production được commit, CHỈ chứa giá trị public (URL + anon key) — đọc cả trên Vercel làm fallback.
  // Biến môi trường trên Vercel Project Settings (process.env) vẫn được ưu tiên hơn.
  const localEnv = options.allowLocalEnvFile !== false
    ? {
        ...parseDotEnvFile(path.join(rootDir, '.env.production')),
        ...(isVercel ? {} : {
          ...parseDotEnvFile(path.join(rootDir, '.env')),
          ...parseDotEnvFile(path.join(rootDir, '.env.local'))
        })
      }
    : {};

  const pick = (name) => {
    if (options.env && Object.prototype.hasOwnProperty.call(options.env, name) && options.env[name] !== undefined) {
      return String(options.env[name] || '').trim();
    }
    if (process.env[name] !== undefined && String(process.env[name]).trim() !== '') {
      return String(process.env[name]).trim();
    }
    if (localEnv[name] !== undefined && String(localEnv[name]).trim() !== '') {
      return String(localEnv[name]).trim();
    }
    return '';
  };

  let appEnv = (options.appEnv || pick('APP_ENV') || '').toLowerCase();
  if (!appEnv) {
    const vEnv = (process.env.VERCEL_ENV || '').toLowerCase();
    if (vEnv === 'production') appEnv = 'production';
    else if (vEnv === 'preview') appEnv = 'staging';
    else appEnv = 'local';
  }
  if (!['production', 'staging', 'local'].includes(appEnv)) {
    throw new Error(`APP_ENV không hợp lệ: "${appEnv}". Chỉ chấp nhận production, staging hoặc local.`);
  }

  const supabaseUrl = pick('SUPABASE_URL');
  const supabaseAnonKey = pick('SUPABASE_ANON_KEY');

  if (isServiceRoleKey(supabaseAnonKey)) {
    throw new Error('LỖI BẢO MẬT: Phát hiện service_role key trong SUPABASE_ANON_KEY. Tuyệt đối không đưa service-role key ra client.');
  }
  if (pick('SUPABASE_SERVICE_ROLE_KEY') && supabaseAnonKey && pick('SUPABASE_SERVICE_ROLE_KEY') === supabaseAnonKey) {
    throw new Error('LỖI BẢO MẬT: SUPABASE_ANON_KEY trùng với SUPABASE_SERVICE_ROLE_KEY.');
  }

  if (appEnv === 'production') {
    const missing = [];
    if (!supabaseUrl) missing.push('SUPABASE_URL');
    if (!supabaseAnonKey) missing.push('SUPABASE_ANON_KEY');
    if (missing.length) {
      throw new Error(`Thiếu biến môi trường bắt buộc cho Production: ${missing.join(', ')}.`);
    }
    if (!/^https:\/\/[a-z0-9.-]+/i.test(supabaseUrl)) {
      throw new Error('SUPABASE_URL cho Production phải là URL HTTPS hợp lệ.');
    }
  }

  return {
    SUPABASE_URL: supabaseUrl,
    SUPABASE_ANON_KEY: supabaseAnonKey,
    APP_ENV: appEnv
  };
}

function formatEnvConfigScript(cfg) {
  const safePayload = {
    SUPABASE_URL: cfg.SUPABASE_URL || '',
    SUPABASE_ANON_KEY: cfg.SUPABASE_ANON_KEY || '',
    APP_ENV: cfg.APP_ENV || 'local'
  };
  return [
    '/* Generated at build time by scripts/build-env.js — DO NOT COMMIT */',
    `window.__ENV_CONFIG__ = ${JSON.stringify(safePayload, null, 2)};`,
    ''
  ].join('\n');
}

function writeEnvConfigFile(targetPath, cfg) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, formatEnvConfigScript(cfg), 'utf8');
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let argEnv = '';
  let outArg = '';
  for (const a of args) {
    if (a.startsWith('--env=')) argEnv = a.slice(6).trim();
    if (a.startsWith('--out=')) outArg = a.slice(6).trim();
  }
  const rootDir = path.resolve(__dirname, '..');
  try {
    const cfg = resolveEnvConfig({ rootDir, appEnv: argEnv || undefined });
    const outPath = outArg ? path.resolve(rootDir, outArg) : path.join(rootDir, 'assets', 'env-config.js');
    writeEnvConfigFile(outPath, cfg);
    console.log(
      `[build-env] OK: APP_ENV=${cfg.APP_ENV}, SUPABASE_URL=${cfg.SUPABASE_URL ? 'configured' : 'missing'}, SUPABASE_ANON_KEY=${cfg.SUPABASE_ANON_KEY ? 'configured' : 'missing'}`
    );
  } catch (err) {
    console.error('[build-env] ERROR:', err.message || err);
    process.exit(1);
  }
}

module.exports = {
  resolveEnvConfig,
  formatEnvConfigScript,
  writeEnvConfigFile,
  isServiceRoleKey
};
