/* Đóng gói output tĩnh sạch để deploy lên Vercel (Preview/Staging & Production).
 * Chỉ sao chép index.html, assets/, summary/, templates/ vào public-dist/.
 * Loại hoàn toàn prototype Figma, tests, scripts, migrations, docs, .env* và staging seed (trên Production).
 */
const fs = require('fs');
const path = require('path');
const { resolveEnvConfig, writeEnvConfigFile } = require('./build-env');

function copyDirFiltered(srcDir, destDir, options = {}) {
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (typeof options.filter === 'function' && !options.filter(entry.name, srcPath, entry.isDirectory())) {
      continue;
    }
    if (entry.isDirectory()) {
      copyDirFiltered(srcPath, destPath, options);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function buildWebOutput(options = {}) {
  const rootDir = options.rootDir || path.resolve(__dirname, '..');
  const outDir = options.outDir || path.join(rootDir, 'public-dist');
  const cfg = resolveEnvConfig({
    rootDir,
    appEnv: options.appEnv,
    env: options.env,
    allowLocalEnvFile: options.allowLocalEnvFile
  });

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Copy index.html (bỏ thẻ staging-seed.js nếu là Production)
  let indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  if (cfg.APP_ENV === 'production') {
    indexHtml = indexHtml.replace(/^\s*<script[^>]*assets\/staging-seed\.js[^>]*><\/script>\r?\n?/gm, '');
  }
  fs.writeFileSync(path.join(outDir, 'index.html'), indexHtml, 'utf8');

  // 2. Copy assets/ (loại env-config.js cũ và loại staging-seed.js nếu Production)
  copyDirFiltered(path.join(rootDir, 'assets'), path.join(outDir, 'assets'), {
    filter: (name) => {
      if (name === 'env-config.js') return false;
      if (cfg.APP_ENV === 'production' && name === 'staging-seed.js') return false;
      return true;
    }
  });

  // 3. Sinh assets/env-config.js theo môi trường mục tiêu
  writeEnvConfigFile(path.join(outDir, 'assets', 'env-config.js'), cfg);

  // 4. Copy summary/ và templates/
  if (fs.existsSync(path.join(rootDir, 'summary'))) {
    copyDirFiltered(path.join(rootDir, 'summary'), path.join(outDir, 'summary'));
  }
  if (fs.existsSync(path.join(rootDir, 'templates'))) {
    copyDirFiltered(path.join(rootDir, 'templates'), path.join(outDir, 'templates'));
  }

  return { outDir, cfg };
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
    const res = buildWebOutput({
      rootDir,
      appEnv: argEnv || undefined,
      outDir: outArg ? path.resolve(rootDir, outArg) : undefined
    });
    console.log(
      `[build-web] OK: dir=${path.basename(res.outDir)}, APP_ENV=${res.cfg.APP_ENV}, SUPABASE_URL=${res.cfg.SUPABASE_URL ? 'configured' : 'missing'}, SUPABASE_ANON_KEY=${res.cfg.SUPABASE_ANON_KEY ? 'configured' : 'missing'}`
    );
  } catch (err) {
    console.error('[build-web] ERROR:', err.message || err);
    process.exit(1);
  }
}

module.exports = { buildWebOutput };
