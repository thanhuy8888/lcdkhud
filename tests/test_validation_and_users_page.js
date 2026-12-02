/* Kiểm thử bổ sung cho KHUD CDS V1:
 * - Sửa lỗi async PAGES.users() ([object Promise]), hủy kết quả muộn, lỗi tải, kiểm tra quyền admin
 * - Vai trò bbt chỉ đọc ở góc nhìn LCĐ, ẩn Phân quyền User khỏi lcd/cd/bbt
 * - Validate form, giữ số 0 đầu, chống double-submit, lỗi mạng không chắc chắn
 * - Render DB rỗng không sinh NaN hay văng ngoại lệ
 * - Tách build Production / Staging qua scripts/build-web.js
 */
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { buildWebOutput } = require('../scripts/build-web');

function createHarness() {
  const alerts = [];
  const makeEl = (id) => ({
    id: id || '',
    innerHTML: '',
    value: '',
    disabled: false,
    textContent: '',
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {},
    removeAttribute() {},
    appendChild() {},
    prepend() {},
    addEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    showModal() {},
    close() {}
  });

  const elements = {
    main: makeEl('main'),
    nav: makeEl('nav'),
    dlg: makeEl('dlg'),
    dlgBody: makeEl('dlgBody'),
    tip: makeEl('tip'),
    themeBtn: makeEl('themeBtn'),
    dataMgmtBtn: makeEl('dataMgmtBtn'),
    rolebox: makeEl('rolebox'),
    sideUserSlot: makeEl('sideUserSlot'),
    stagingResetSlot: makeEl('stagingResetSlot'),
    mobileBottomNav: makeEl('mobileBottomNav'),
    sideBackdrop: makeEl('sideBackdrop')
  };

  const ctx = {
    console,
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Promise,
    Set,
    Map,
    TypeError,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    setTimeout,
    clearTimeout,
    URLSearchParams,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    window: {
      APP_CONFIG: {
        APP_ENV: 'staging',
        IS_PROD: false,
        IS_STAGING: true,
        SUPABASE_URL: 'https://staging-example.supabase.co',
        SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiJ9.sig'
      },
      addEventListener() {},
      scrollTo() {},
      matchMedia: () => ({ matches: false }),
      location: { href: 'http://localhost:8080/', hash: '' }
    },
    navigator: { onLine: true, clipboard: { writeText: async () => {} } },
    location: { href: 'http://localhost:8080/', hash: '' },
    alert: (m) => alerts.push(String(m)),
    confirm: () => true,
    prompt: () => '',
    matchMedia: () => ({ matches: false }),
    scrollTo() {},
    main: elements.main,
    nav: elements.nav,
    dlg: elements.dlg,
    dlgBody: elements.dlgBody,
    tip: elements.tip,
    themeBtn: elements.themeBtn,
    roleSel: null,
    localStorage: {
      _d: {},
      getItem(k) { return this._d[k] ?? null; },
      setItem(k, v) { this._d[k] = String(v); },
      removeItem(k) { delete this._d[k]; }
    },
    document: {
      documentElement: { dataset: {} },
      body: {
        classList: { add() {}, remove() {}, contains: () => false },
        appendChild() {},
        removeChild() {}
      },
      getElementById: (id) => elements[id] || null,
      querySelector: (sel) => {
        if (sel === '.rolebox') return elements.rolebox;
        if (sel === '#dlgBody') return elements.dlgBody;
        if (sel === '#dlg') return elements.dlg;
        if (sel === '.side') return makeEl('side');
        return null;
      },
      querySelectorAll: () => [],
      createElement: (tag) => makeEl(tag),
      addEventListener() {},
      getElementsByTagName: () => []
    }
  };
  ctx.globalThis = ctx;
  ctx.window.document = ctx.document;
  ctx.window.navigator = ctx.navigator;
  vm.createContext(ctx);

  const files = ['config', 'staging-seed', 'data', 'kpi', 'validate', 'ui', 'auth', 'pages', 'nhansu', 'excel', 'sinhhoat'];
  for (const f of files) {
    const code = fs.readFileSync(path.join(__dirname, '..', 'assets', `${f}.js`), 'utf8');
    vm.runInContext(code, ctx, { filename: `assets/${f}.js` });
  }
  return { ctx, elements, alerts, get: (expr) => vm.runInContext(expr, ctx) };
}

(async () => {
  console.log('--- KIỂM THỬ VALIDATION, ASYNC #USERS, RBAC, EMPTY STATE & BUILD ---');

  // 1. Async PAGES.users(): loading -> resolved HTML, no [object Promise], race guard, error card, admin only
  {
    const { ctx, elements, get } = createHarness();
    let resolveProfiles;
    const profilesPromise = new Promise(r => { resolveProfiles = r; });

    vm.runInContext(`
      DB = { cd: [{ id: 1, ma: 'MIS2022B', ten: 'Chi đoàn MIS2022B', siSo: 60, bt: 'A', sdt: '0911111111', diemTru: 0 }], ns: [], kh: [], hop: [], dd: [], bc: [], hd: [], dv: [] };
      auth.status = 'authenticated';
      auth.currentUser = { id: 'adm-1', email: 'admin@test.local', ten: 'Quản trị', role: 'admin', cdId: null, active: true, quyen: QUYEN_THEO_VAI_TRO.admin };
    `, ctx);
    ctx._supabaseClient = {
      from: () => ({
        select: () => ({
          order: () => profilesPromise
        })
      })
    };
    ctx.window._supabaseClient = ctx._supabaseClient;

    vm.runInContext(`go('users');`, ctx);
    assert(!elements.main.innerHTML.includes('[object Promise]'), 'Không bao giờ được hiện [object Promise] khi mở #users');
    assert(elements.main.innerHTML.includes('Đang tải dữ liệu trang'), 'Phải hiện trạng thái đang tải khi chờ PAGES.users()');

    resolveProfiles({
      data: [
        { id: 'adm-1', email: 'admin@test.local', ten: 'Quản trị', role: 'admin', cd_id: null, active: true, quyen: get('QUYEN_THEO_VAI_TRO').admin },
        { id: 'cd-1', email: 'cd@test.local', ten: 'Bí thư MIS2022B', role: 'cd', cd_id: 1, active: true, quyen: get('QUYEN_THEO_VAI_TRO').cd }
      ],
      error: null
    });
    await new Promise(r => setTimeout(r, 20));

    assert(!elements.main.innerHTML.includes('[object Promise]'), 'Sau khi resolve không được còn [object Promise]');
    assert(elements.main.innerHTML.includes('admin@test.local'), 'Phải hiển thị danh sách tài khoản');
    assert(elements.main.innerHTML.includes('Khung tiêu chí KPI'), 'Phải có tab Khung tiêu chí KPI');
    assert(!elements.main.innerHTML.includes('@undefined'), 'Topbar không được hiện @undefined');

    // Race cancellation: navigate away before stale response lands
    let resolveStale;
    const stalePromise = new Promise(r => { resolveStale = r; });
    ctx.window._supabaseClient = {
      from: () => ({ select: () => ({ order: () => stalePromise }) })
    };
    vm.runInContext(`go('users');`, ctx);
    vm.runInContext(`go('tongquan');`, ctx);
    const afterNavHtml = elements.main.innerHTML;
    resolveStale({
      data: [{ id: 'stale', email: 'stale@test.local', ten: 'Stale User', role: 'cd', cd_id: 1, active: true, quyen: [] }],
      error: null
    });
    await new Promise(r => setTimeout(r, 20));
    assert.strictEqual(elements.main.innerHTML, afterNavHtml, 'Kết quả trả về muộn không được ghi đè trang người dùng đã chuyển tới');
    assert(!elements.main.innerHTML.includes('stale@test.local'), 'HTML trang cũ không được rò vào trang mới');

    // Error state on Supabase failure
    ctx.window._supabaseClient = {
      from: () => ({ select: () => ({ order: () => Promise.resolve({ data: null, error: { message: 'Lỗi mạng thử nghiệm' } }) }) })
    };
    vm.runInContext(`go('users');`, ctx);
    await new Promise(r => setTimeout(r, 20));
    assert(elements.main.innerHTML.includes('Không tải được nội dung'), 'Lỗi query #users phải hiện giao diện lỗi');
    assert(elements.main.innerHTML.includes('Thử lại'), 'Lỗi query #users phải có nút Thử lại');

    console.log('  [PASS] Test 1: Async #users() loading/HTML/race-cancel/error-state');
  }

  // 2. RBAC: Phân quyền User strictly admin; bbt -> lcd read-only; no resetBtn on production
  {
    const { ctx, elements, alerts, get } = createHarness();
    ctx.window.APP_CONFIG = { APP_ENV: 'production', IS_PROD: true, IS_STAGING: false };
    vm.runInContext(`
      DB = { cd: [{ id: 1, ma: 'MIS2022B', ten: 'Chi đoàn MIS2022B', siSo: 60, bt: 'A', sdt: '0911111111', diemTru: 0 }], ns: [], kh: [], hop: [], dd: [], bc: [], hd: [], dv: [] };
      auth.status = 'authenticated';
      auth.currentUser = { id: 'lcd-1', email: 'lcd@test.local', ten: 'BCH LCD', role: 'lcd', cdId: null, active: true, quyen: QUYEN_THEO_VAI_TRO.lcd };
      auth.dongBoQuyenState();
      go('tongquan');
    `, ctx);
    assert(!elements.main.innerHTML.includes('Phân quyền User'), 'BCH LCĐ không được thấy nút Phân quyền User');
    assert(!elements.nav.innerHTML.includes('data-go="users"'), 'BCH LCĐ không được thấy menu Quản trị tài khoản');
    assert.strictEqual(elements.stagingResetSlot.innerHTML, '', 'Production không được render nút dữ liệu mẫu');

    const lcdUsersHtml = await get('PAGES').users();
    assert(lcdUsersHtml.includes('403'), 'BCH LCĐ mở PAGES.users phải nhận 403');

    vm.runInContext(`
      auth.currentUser = { id: 'bbt-1', email: 'bbt@test.local', ten: 'Ban Biên tập', role: 'bbt', cdId: null, active: true, quyen: QUYEN_THEO_VAI_TRO.bbt };
      auth.dongBoQuyenState();
      go('tongquan');
    `, ctx);
    assert.strictEqual(get('state').role, 'lcd', 'bbt phải vào góc nhìn LCĐ');
    assert.strictEqual(get('isReadOnly')(), true, 'bbt phải ở chế độ chỉ đọc');
    assert(!elements.main.innerHTML.includes('+ Thêm đầu việc'), 'bbt không thấy nút tạo đầu việc');
    alerts.length = 0;
    vm.runInContext(`formCD(); formKH();`, ctx);
    assert(alerts.length >= 2, 'bbt gọi form ghi dữ liệu phải bị chặn rõ ràng');

    // Staging + Admin only sees staging reset button
    ctx.window.APP_CONFIG = { APP_ENV: 'staging', IS_PROD: false, IS_STAGING: true };
    vm.runInContext(`
      auth.currentUser = { id: 'adm-1', email: 'admin@test.local', ten: 'Admin', role: 'admin', cdId: null, active: true, quyen: QUYEN_THEO_VAI_TRO.admin };
      auth.dongBoQuyenState();
      go('tongquan');
    `, ctx);
    assert(elements.stagingResetSlot.innerHTML.includes('stagingResetBtn'), 'Staging + Admin được phép thấy nút nạp dữ liệu mẫu Staging');
    assert(elements.main.innerHTML.includes('Phân quyền User'), 'Admin được thấy nút Phân quyền User');

    console.log('  [PASS] Test 2: RBAC (admin-only #users, bbt read-only, nút mẫu theo môi trường & vai trò)');
  }

  // 3. Validation, leading zeros, double-submit & uncertain network write error
  {
    const { get } = createHarness();
    const VF = get('VF');
    const chuanHoaMaSo = get('chuanHoaMaSo');
    assert.strictEqual(chuanHoaMaSo('00123456'), '00123456', 'Phải giữ số 0 đầu trên MSSV');
    assert.strictEqual(VF.vCodeString('00123456', 'MSSV', { required: true, minLen: 4 }), '');
    assert.strictEqual(VF.vPhoneOptional('0912345678'), '');
    assert.notStrictEqual(VF.vPhoneOptional('12345'), '', 'SĐT sai định dạng phải báo lỗi');
    assert.notStrictEqual(VF.vDateRange('2026-10-25', '2026-10-10', 'Bắt đầu', 'Hạn chót'), '', 'Ngày kết thúc trước ngày bắt đầu phải báo lỗi');
    assert.notStrictEqual(VF.vSafeUrlOptional('javascript:alert(1)', 'Link'), '', 'URL nguy hiểm phải bị chặn');

    // Double-submit lock
    let runs = 0;
    let release;
    const btn = { disabled: false, textContent: 'Lưu', setAttribute() {}, removeAttribute() {} };
    const p1 = VF.runGuardedAction(btn, () => new Promise(r => { runs++; release = r; }));
    const p2 = VF.runGuardedAction(btn, () => { runs++; return Promise.resolve(); });
    release();
    const [r1, r2] = await Promise.all([p1, p2]);
    assert.strictEqual(runs, 1, 'Chống bấm lưu lặp phải chỉ chạy handler 1 lần');
    assert.strictEqual(r1.ok, true);
    assert.strictEqual(r2.skipped, true);

    // Uncertain network loss in-flight
    const netErr = VF.classifyWriteError(new TypeError('Failed to fetch'), { inFlight: true });
    assert.strictEqual(netErr.uncertain, true);
    assert(netErr.message.includes('Chưa xác nhận được dữ liệu đã lưu'), 'Mất kết nối khi đang gửi phải báo rõ chưa xác nhận được dữ liệu đã lưu');

    // Offline before send
    const offErr = VF.classifyWriteError(new Error('offline'), { offlineBeforeSend: true });
    assert.strictEqual(offErr.uncertain, false);
    assert(offErr.message.includes('Mất kết nối mạng trước khi gửi'));

    console.log('  [PASS] Test 3: Validate giữ số 0 đầu, khoảng ngày, chống lưu lặp & lỗi mạng');
  }

  // 4. Empty DB rendering across pages without NaN or exceptions
  {
    const { ctx, get } = createHarness();
    vm.runInContext(`
      DB = { cd: [], ns: [], kh: [], hop: [], dd: [], bc: [], hd: [], dv: [] };
      auth.status = 'authenticated';
      auth.currentUser = { id: 'adm-1', email: 'admin@test.local', ten: 'Admin', role: 'admin', cdId: null, active: true, quyen: QUYEN_THEO_VAI_TRO.admin };
      auth.dongBoQuyenState();
    `, ctx);
    const pages = get('PAGES');
    const pagesToCheck = ['tongquan', 'hoatdong', 'khct', 'matran', 'duyet', 'sosanh', 'nhansu', 'tongket', 'bch', 'sinhhoat', 'excel', 'me', 'nhiemvu', 'tuchuc', 'kpi'];
    for (const p of pagesToCheck) {
      const html = pages[p]();
      assert.strictEqual(typeof html, 'string', `Page ${p} phải trả về string khi DB rỗng`);
      assert(!html.includes('NaN'), `Page ${p} không được chứa NaN khi DB rỗng`);
    }
    assert(!get('cdTongQuan')().includes('NaN'), 'cdTongQuan() khi DB rỗng không được chứa NaN');
    console.log('  [PASS] Test 4: Render an toàn toàn bộ màn hình khi DB rỗng (không NaN, không lỗi)');
  }

  // 5. Production & Staging static build output via scripts/build-web.js
  {
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'lcdkhud-build-'));
    try {
      assert.throws(() => buildWebOutput({
        appEnv: 'production',
        outDir: path.join(tmpBase, 'fail-empty'),
        env: { APP_ENV: 'production' },
        allowLocalEnvFile: false
      }), /SUPABASE_URL/, 'Build Production thiếu env phải fail-fast');

      assert.throws(() => buildWebOutput({
        appEnv: 'production',
        outDir: path.join(tmpBase, 'fail-secret'),
        env: {
          APP_ENV: 'production',
          SUPABASE_URL: 'https://prod.supabase.co',
          SUPABASE_ANON_KEY: 'sb_secret_not_allowed'
        },
        allowLocalEnvFile: false
      }), /service_role|bí mật/i, 'Build Production phải chặn service_role key');

      const prodDir = path.join(tmpBase, 'prod-ok');
      const anonJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiJ9.sig';
      buildWebOutput({
        appEnv: 'production',
        outDir: prodDir,
        env: {
          APP_ENV: 'production',
          SUPABASE_URL: 'https://prod-example.supabase.co',
          SUPABASE_ANON_KEY: anonJwt
        },
        allowLocalEnvFile: false
      });

      const rootEntries = fs.readdirSync(prodDir).sort();
      assert.deepStrictEqual(rootEntries, ['assets', 'index.html', 'summary', 'templates'], 'Output Production chỉ gồm index.html, assets, summary, templates');
      assert(!fs.existsSync(path.join(prodDir, 'assets', 'staging-seed.js')), 'Output Production không được chứa staging-seed.js');
      const prodIndex = fs.readFileSync(path.join(prodDir, 'index.html'), 'utf8');
      assert(!prodIndex.includes('staging-seed.js'), 'Production index.html không được nạp staging-seed.js');
      assert(!prodIndex.includes('resetBtn'), 'Production index.html không được chứa resetBtn');
      const envCfg = fs.readFileSync(path.join(prodDir, 'assets', 'env-config.js'), 'utf8');
      assert(envCfg.includes('"APP_ENV": "production"'), 'env-config.js Production phải ghi rõ APP_ENV=production');
      console.log('  [PASS] Test 5: Build Production sạch sẽ & fail-fast khi thiếu/sai env');
    } finally {
      fs.rmSync(tmpBase, { recursive: true, force: true });
    }
  }

  console.log('=== TOÀN BỘ TEST VALIDATION, #USERS & BUILD ĐẠT 100% ===');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
