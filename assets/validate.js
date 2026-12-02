/*
 * Shared form validation, field error rendering, and guarded write helpers
 * Sổ tay Liên chi đoàn KHUD — V1
 */
(function (global) {
  'use strict';

  function escText(s) {
    if (typeof esc === 'function') return esc(s);
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveForm(formOrId) {
    if (!formOrId) return null;
    if (typeof formOrId === 'string') return document.getElementById(formOrId);
    return formOrId;
  }

  function findFieldEl(form, nameOrEl) {
    if (!nameOrEl) return null;
    if (typeof nameOrEl !== 'string') return nameOrEl;
    if (form) {
      if (form.elements && form.elements[nameOrEl]) return form.elements[nameOrEl];
      const byId = form.querySelector('#' + nameOrEl);
      if (byId) return byId;
      const byAttr = form.querySelector('[name="' + nameOrEl + '"],[data-field="' + nameOrEl + '"]');
      if (byAttr) return byAttr;
    }
    return document.getElementById(nameOrEl);
  }

  function clearFormErrors(formOrId) {
    const root = resolveForm(formOrId) || document.getElementById('dlgBody') || document;
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.field-err').forEach(el => el.remove());
    root.querySelectorAll('.form-err-banner').forEach(el => el.remove());
    root.querySelectorAll('[aria-invalid="true"]').forEach(el => {
      el.removeAttribute('aria-invalid');
      el.classList.remove('is-invalid');
    });
  }

  function setFieldError(formOrId, fieldName, message) {
    const form = resolveForm(formOrId);
    const el = findFieldEl(form, fieldName);
    if (!el || !el.parentElement) {
      showFormBanner(form, message, 'err');
      return;
    }
    el.setAttribute('aria-invalid', 'true');
    el.classList.add('is-invalid');

    const parent = el.closest('.field') || el.parentElement;
    let errNode = parent.querySelector('.field-err[data-for="' + (el.id || el.name || fieldName) + '"]');
    if (!errNode) {
      errNode = document.createElement('div');
      errNode.className = 'field-err';
      errNode.setAttribute('role', 'alert');
      errNode.dataset.for = el.id || el.name || String(fieldName || '');
      parent.appendChild(errNode);
    }
    errNode.textContent = message;
  }

  function showFormBanner(formOrId, message, type) {
    const root = resolveForm(formOrId) || document.getElementById('dlgBody');
    if (!root) {
      if (global.auth && typeof global.auth.hienToast === 'function') {
        global.auth.hienToast(message, type === 'ok' ? 'ok' : 'err');
      }
      return;
    }
    root.querySelectorAll('.form-err-banner').forEach(el => el.remove());
    if (!message) return;
    const banner = document.createElement('div');
    banner.className = 'form-err-banner ' + (type === 'warn' ? 'warn' : type === 'ok' ? 'ok' : 'err');
    banner.setAttribute('role', 'alert');
    banner.innerHTML = escText(message);
    root.prepend(banner);
  }

  function vRequired(val, label) {
    const s = String(val == null ? '' : val).trim();
    if (!s) return 'Vui lòng nhập ' + (label || 'thông tin bắt buộc') + '.';
    return '';
  }

  function vEmail(val, required) {
    const s = String(val == null ? '' : val).trim();
    if (!s) return required ? 'Vui lòng nhập email.' : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) {
      return 'Email không đúng định dạng (ví dụ: ten@vnu.edu.vn).';
    }
    return '';
  }

  function vCodeString(val, label, opts) {
    opts = opts || {};
    let s = '';
    if (typeof chuanHoaMaSo === 'function') {
      s = chuanHoaMaSo(val);
    } else {
      s = String(val == null ? '' : val).trim();
    }
    if (!s) {
      return opts.required ? ('Vui lòng nhập ' + (label || 'mã số') + '.') : '';
    }
    if (opts.minLen && s.length < opts.minLen) {
      return (label || 'Mã số') + ' phải có ít nhất ' + opts.minLen + ' ký tự.';
    }
    if (opts.maxLen && s.length > opts.maxLen) {
      return (label || 'Mã số') + ' tối đa ' + opts.maxLen + ' ký tự.';
    }
    if (opts.pattern && !opts.pattern.test(s)) {
      return opts.patternMsg || ((label || 'Mã số') + ' chứa ký tự không hợp lệ.');
    }
    return '';
  }

  function vPhoneOptional(val) {
    const s = typeof chuanHoaMaSo === 'function' ? chuanHoaMaSo(val) : String(val == null ? '' : val).trim();
    if (!s) return '';
    if (!/^0\d{8,10}$/.test(s) && !/^\+\d{9,14}$/.test(s.replace(/\s+/g, ''))) {
      return 'Số điện thoại không hợp lệ (ví dụ: 0912345678, giữ số 0 đầu).';
    }
    return '';
  }

  function vIntRange(val, label, min, max, required) {
    const raw = String(val == null ? '' : val).trim();
    if (!raw) return required ? ('Vui lòng nhập ' + (label || 'giá trị') + '.') : '';
    const n = Number(raw);
    if (!Number.isFinite(n) || !Number.isInteger(n)) {
      return (label || 'Giá trị') + ' phải là số nguyên.';
    }
    if (min != null && n < min) return (label || 'Giá trị') + ' phải >= ' + min + '.';
    if (max != null && n > max) return (label || 'Giá trị') + ' phải <= ' + max + '.';
    return '';
  }

  function vNumRange(val, label, min, max, required) {
    const raw = String(val == null ? '' : val).trim();
    if (!raw) return required ? ('Vui lòng nhập ' + (label || 'giá trị') + '.') : '';
    const n = Number(raw);
    if (!Number.isFinite(n)) return (label || 'Giá trị') + ' phải là số hợp lệ.';
    if (min != null && n < min) return (label || 'Giá trị') + ' phải >= ' + min + '.';
    if (max != null && n > max) return (label || 'Giá trị') + ' phải <= ' + max + '.';
    return '';
  }

  function vDateISO(val, label, required) {
    const s = String(val == null ? '' : val).trim();
    if (!s) return required ? ('Vui lòng chọn ' + (label || 'ngày') + '.') : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      return (label || 'Ngày') + ' phải theo định dạng YYYY-MM-DD.';
    }
    const parts = s.split('-').map(Number);
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    if (
      d.getUTCFullYear() !== parts[0] ||
      d.getUTCMonth() !== parts[1] - 1 ||
      d.getUTCDate() !== parts[2]
    ) {
      return (label || 'Ngày') + ' không tồn tại trên lịch.';
    }
    return '';
  }

  function vDateRange(startVal, endVal, startLabel, endLabel) {
    const s = String(startVal || '').trim();
    const e = String(endVal || '').trim();
    if (!s || !e) return '';
    if (vDateISO(s) || vDateISO(e)) return '';
    if (s > e) {
      return (endLabel || 'Ngày kết thúc') + ' không được nhỏ hơn ' + (startLabel || 'ngày bắt đầu') + '.';
    }
    return '';
  }

  function vSafeUrlOptional(val, label) {
    const s = String(val == null ? '' : val).trim();
    if (!s) return '';
    const ok = typeof isSafeUrl === 'function' ? isSafeUrl(s) : /^https?:\/\//i.test(s);
    if (!ok) {
      return (label || 'Liên kết') + ' phải bắt đầu bằng https:// hoặc http:// (không chứa khoảng trắng hay ký tự nguy hiểm).';
    }
    return '';
  }

  function applyFieldErrors(formOrId, errorsMap) {
    const form = resolveForm(formOrId);
    clearFormErrors(form);
    const entries = Object.entries(errorsMap || {}).filter(([, msg]) => Boolean(msg));
    if (!entries.length) return true;
    entries.forEach(([field, msg]) => setFieldError(form, field, msg));
    const firstEl = findFieldEl(form, entries[0][0]);
    if (firstEl && typeof firstEl.focus === 'function') firstEl.focus();
    showFormBanner(form, 'Vui lòng kiểm tra lại các trường đang báo đỏ.', 'err');
    return false;
  }

  function isLikelyNetworkError(err) {
    const msg = String(err && (err.message || err.error_description || err.details || err) || '').toLowerCase();
    const name = String(err && err.name || '').toLowerCase();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
    return (
      name === 'typeerror' && (msg.includes('fetch') || msg.includes('network')) ||
      msg.includes('failed to fetch') ||
      msg.includes('networkerror') ||
      msg.includes('network request failed') ||
      msg.includes('err_internet_disconnected') ||
      msg.includes('load failed') ||
      msg.includes('timeout') ||
      msg.includes('timed out') ||
      msg.includes('aborted')
    );
  }

  function classifyWriteError(err, opts) {
    opts = opts || {};
    const rawMsg = String(err && (err.message || err.error_description || err.hint || err) || '');
    const lower = rawMsg.toLowerCase();
    const code = String(err && (err.code || err.status) || '');

    if (opts.offlineBeforeSend || (typeof navigator !== 'undefined' && navigator.onLine === false && !opts.inFlight)) {
      return {
        kind: 'offline_before',
        uncertain: false,
        message: 'Mất kết nối mạng trước khi gửi. Dữ liệu chưa được gửi đi — nội dung bạn đã nhập vẫn được giữ lại để thử lại sau.'
      };
    }

    if (opts.inFlight && isLikelyNetworkError(err)) {
      return {
        kind: 'uncertain_network',
        uncertain: true,
        message: 'Chưa xác nhận được dữ liệu đã lưu do mất kết nối khi đang gửi. Vui lòng tải lại / kiểm tra danh sách trước khi thử lưu lại để tránh tạo bản ghi trùng.'
      };
    }

    if (
      code === '401' ||
      lower.includes('jwt expired') ||
      lower.includes('invalid jwt') ||
      lower.includes('refresh_token_not_found') ||
      lower.includes('chưa đăng nhập') ||
      lower.includes('hết phiên')
    ) {
      return {
        kind: 'auth',
        uncertain: false,
        message: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại; nội dung hiện tại trên form vẫn được giữ nguyên nếu bạn chưa đóng cửa sổ.'
      };
    }

    if (
      code === '403' ||
      code === '42501' ||
      lower.includes('permission denied') ||
      lower.includes('row-level security') ||
      lower.includes('rls') ||
      lower.includes('không có quyền')
    ) {
      return {
        kind: 'forbidden',
        uncertain: false,
        message: 'Bạn không có quyền thực hiện thao tác này (' + (rawMsg || '403') + ').'
      };
    }

    if (code === '23505' || code === '409' || lower.includes('duplicate key') || lower.includes('unique constraint')) {
      return {
        kind: 'conflict',
        uncertain: false,
        message: 'Dữ liệu bị trùng hoặc xung đột với bản ghi đã có. Vui lòng kiểm tra mã/tên trước khi lưu lại.'
      };
    }

    if (code === '23503' || code === '23514' || code === '22P02' || lower.includes('check constraint')) {
      return {
        kind: 'validation',
        uncertain: false,
        message: 'Dữ liệu không hợp lệ theo ràng buộc hệ thống: ' + rawMsg
      };
    }

    return {
      kind: 'server',
      uncertain: false,
      message: rawMsg || 'Không thể lưu dữ liệu lên máy chủ. Vui lòng thử lại.'
    };
  }

  const _inFlightBtns = new WeakSet();

  async function runGuardedAction(triggerEl, asyncFn, opts) {
    opts = opts || {};
    const form = resolveForm(opts.form);
    if (triggerEl && _inFlightBtns.has(triggerEl)) return { ok: false, skipped: true };
    if (opts.busyKey && global.__guardedBusy && global.__guardedBusy[opts.busyKey]) {
      return { ok: false, skipped: true };
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      const offlineInfo = classifyWriteError(new Error('offline'), { offlineBeforeSend: true });
      showFormBanner(form, offlineInfo.message, 'err');
      if (global.auth && typeof global.auth.hienToast === 'function') {
        global.auth.hienToast(offlineInfo.message, 'err');
      }
      return { ok: false, error: offlineInfo };
    }

    const busyKey = opts.busyKey || '';
    if (busyKey) {
      global.__guardedBusy = global.__guardedBusy || {};
      global.__guardedBusy[busyKey] = true;
    }
    if (triggerEl) _inFlightBtns.add(triggerEl);

    const origText = triggerEl ? triggerEl.textContent : '';
    const origDisabled = triggerEl ? Boolean(triggerEl.disabled) : false;
    if (triggerEl) {
      triggerEl.disabled = true;
      triggerEl.setAttribute('aria-busy', 'true');
      if (opts.loadingText) triggerEl.textContent = opts.loadingText;
    }

    let inFlight = true;
    try {
      const result = await asyncFn();
      inFlight = false;
      return { ok: true, result: result };
    } catch (err) {
      const info = classifyWriteError(err, { inFlight: inFlight, idempotent: Boolean(opts.idempotent) });
      showFormBanner(form, info.message, info.uncertain ? 'warn' : 'err');
      if (global.auth && typeof global.auth.hienToast === 'function') {
        global.auth.hienToast(info.message, info.uncertain ? 'warn' : 'err');
      }
      return { ok: false, error: info, rawError: err };
    } finally {
      if (busyKey && global.__guardedBusy) delete global.__guardedBusy[busyKey];
      if (triggerEl) {
        _inFlightBtns.delete(triggerEl);
        triggerEl.disabled = origDisabled;
        triggerEl.removeAttribute('aria-busy');
        if (opts.loadingText) triggerEl.textContent = origText;
      }
    }
  }

  const VFExports = {
    clearFormErrors: clearFormErrors,
    setFieldError: setFieldError,
    showFormBanner: showFormBanner,
    vRequired: vRequired,
    vEmail: vEmail,
    vCodeString: vCodeString,
    vPhoneOptional: vPhoneOptional,
    vIntRange: vIntRange,
    vNumRange: vNumRange,
    vDateISO: vDateISO,
    vDateRange: vDateRange,
    vSafeUrlOptional: vSafeUrlOptional,
    applyFieldErrors: applyFieldErrors,
    classifyWriteError: classifyWriteError,
    runGuardedAction: runGuardedAction
  };

  global.VF = VFExports;
  if (typeof globalThis !== 'undefined') globalThis.VF = VFExports;
  if (typeof window !== 'undefined') window.VF = VFExports;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
