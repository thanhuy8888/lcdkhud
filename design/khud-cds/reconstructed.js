function leaveDialog() {
  if (document.body.dataset.return) go(document.body.dataset.return);
}

document.addEventListener('click', event => {
  const element = event.target.closest('[data-route], [data-dismiss], [data-demo]');
  if (!element) return;
  if (element.dataset.route) {
    go(element.dataset.route);
  } else if (element.hasAttribute('data-dismiss')) {
    leaveDialog();
  } else {
    let status = document.querySelector('.demo-status');
    if (!status) {
      status = document.createElement('div');
      status.className = 'demo-status';
      status.setAttribute('role', 'status');
      document.querySelector('.screen-layout').append(status);
    }
    status.textContent = 'Đã bấm “' + element.getAttribute('aria-label') + '” trong bản xem thử.';
    window.clearTimeout(window.demoStatusTimer);
    window.demoStatusTimer = window.setTimeout(() => status.remove(), 3500);
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') leaveDialog();
});
