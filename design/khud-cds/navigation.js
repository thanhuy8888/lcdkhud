const screen = document.body.dataset.screen;
const isChapter = ['13-2', '13-4364'].includes(screen);
const dashboard = '13-4710';
const routes = {
  'Liên chi đoàn': dashboard,
  'Chi đoàn': '13-2',
  'Tổng quan': isChapter ? '13-2' : dashboard,
  'Công tác & KPI': '13-383',
  'Nhân sự': '13-1259',
  'Quản trị': '13-3071',
  'Đoàn viên': '13-4364',
  'Timeline': '13-383',
  'Dòng thời gian': '13-383',
  'Ma trận': '13-611',
  'Ma trận theo dõi': '13-611',
  'Duyệt hồ sơ': '13-834',
  'Sinh hoạt': '13-2139',
  'Sinh hoạt LCĐ': '13-2139',
  'Đoàn viên toàn khoa': '13-2399',
  'Toàn khoa': '13-2399',
  'Dữ liệu': '13-3568',
  'Chi tiết': '13-1044',
  'Workshop "AI cho sinh viên"': '13-1044',
  'Thân Quang Huy': '13-2683'
};

function go(route) {
  if (window.parent !== window) {
    window.parent.postMessage({ type: 'khud:navigate', route }, '*');
    return;
  }
  const [id, state] = route.split('/');
  location.href = `${id}.html${state ? '#' + state : ''}`;
}

function activate(element, action, label) {
  element.dataset.action = '';
  element.tabIndex = 0;
  element.setAttribute('role', 'button');
  if (label) element.setAttribute('aria-label', label);
  element.addEventListener('click', action);
  element.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    action();
  });
}

const normalize = text => text.trim().replace(/\s+/g, ' ');
const additions = document.createElement('script');
additions.src = '../routes.js';
additions.addEventListener('load', () => {
  const candidates = document.querySelectorAll('p, [data-name="Link"]');
  for (const element of candidates) {
    if (element.closest('[data-action], button, [role="dialog"]')) continue;
    const label = normalize(element.textContent);
    const route = Object.hasOwn(supplementalRoutes, label) && supplementalRoutes[label];
    if (!route || route === screen) continue;
    const isControl = element.closest('[data-name^="Navigation ·"], [data-name="Thẻ điều hướng"], [data-name="Button"], [data-name="Link"]') || element.parentElement.dataset.name === label;
    if (isControl) activate(element, () => go(route), label);
  }
});
document.head.append(additions);
const areas = document.querySelectorAll('[data-name^="Navigation ·"], [data-name="Thẻ điều hướng"], [data-name^="Nội dung ·"]');
for (const area of areas) {
  for (const element of area.querySelectorAll('p, [data-name="Chi tiết"]')) {
    const name = normalize(element.textContent);
    const route = routes[name];
    if (!route || element.closest('[data-action]')) continue;
    if (name === 'Chi đoàn' && !element.closest('[data-name="Góc nhìn"]')) continue;
    if (name === 'Đoàn viên' && !element.closest('[data-name^="Navigation ·"]')) continue;
    const control = element.parentElement.matches('[data-name="Button"], [data-name="Link"]') ? element.parentElement : element;
    activate(control, () => go(route), name);
  }
}

const backdrop = document.querySelector('[data-node-id="13:4972"]');
const drawer = document.querySelector('[data-node-id="13:4973"]');

function showNotifications(open) {
  if (!drawer) return;
  drawer.hidden = !open;
  backdrop.hidden = !open;
}

if (drawer) {
  showNotifications(location.hash === '#thongbao');
  backdrop.addEventListener('click', () => showNotifications(false));
  activate(document.querySelector('[data-node-id="13:4976"]'), () => showNotifications(false), 'Đóng thông báo');
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') showNotifications(false);
  });
}

const alertButton = document.querySelector('[data-name="Button - Thông báo"]');
if (alertButton) {
  activate(alertButton, () => drawer ? showNotifications(true) : go(dashboard + '/thongbao'), 'Thông báo');
}
