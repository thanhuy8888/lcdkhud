const dashboard = '13-4710';
const screenList = frames.filter(frame => frame.available);
const select = document.querySelector('#screens');
const viewport = document.querySelector('.viewport');
const surface = document.querySelector('.surface');
const iframe = document.querySelector('iframe');
let displayed;

const groups = new Map();
for (const frame of screenList) {
  const id = frame.id.replace(':', '-');
  const name = id === dashboard ? 'Liên chi đoàn / Tổng quan và thông báo' : frame.name;
  const groupName = frame.section.replaceAll('&amp;', '&');
  if (!groups.has(groupName)) {
    const group = document.createElement('optgroup');
    group.label = groupName;
    groups.set(groupName, group);
    select.append(group);
  }
  groups.get(groupName).append(new Option(name, id));
}
document.querySelector('#screen-count').textContent = `${screenList.length} màn hình`;

function resize() {
  if (!displayed) return;
  const { width, height } = displayed;
  const scale = Math.min(1, Math.max(0.56, viewport.clientWidth / width));
  iframe.style.width = `${width}px`;
  iframe.style.height = `${height}px`;
  iframe.style.transform = `scale(${scale})`;
  surface.style.width = `${width * scale}px`;
  surface.style.height = `${height * scale}px`;
}

function render() {
  const route = location.hash.slice(1);
  const requested = route.split('/')[0];
  const frame = screenList.find(item => item.id.replace(':', '-') === requested);
  displayed = frame || screenList.find(item => item.id.replace(':', '-') === dashboard);
  select.value = displayed.id.replace(':', '-');
  iframe.src = `screens/${select.value}.html${route.endsWith('/thongbao') ? '#thongbao' : ''}`;
  resize();
  window.scrollTo(0, 0);
}

function navigate(route) {
  if (location.hash.slice(1) !== route) location.hash = route;
}

select.addEventListener('change', () => navigate(select.value));
window.addEventListener('hashchange', render);
window.addEventListener('resize', resize);
window.addEventListener('message', event => {
  if (event.source !== iframe.contentWindow || event.data?.type !== 'khud:navigate') return;
  const route = event.data.route;
  if (typeof route !== 'string') return;
  const id = route.split('/')[0];
  if (screenList.some(frame => frame.id.replace(':', '-') === id)) navigate(route);
});
render();
