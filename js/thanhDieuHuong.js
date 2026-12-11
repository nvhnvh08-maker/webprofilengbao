(() => {
  const nutMenu = document.getElementById('navBurger');
  const danhSachMenu = document.getElementById('navMenu');
  const thanhNav = document.getElementById('navbar');

  if (!nutMenu || !danhSachMenu || !thanhNav) return;

  const ICON_MO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  const ICON_DONG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function datTrangThaiMenu(dangMo) {
    danhSachMenu.hidden = !dangMo;
    nutMenu.setAttribute('aria-expanded', String(dangMo));
    nutMenu.setAttribute('aria-label', dangMo ? 'Đóng menu' : 'Mở menu');
    nutMenu.innerHTML = dangMo ? ICON_DONG : ICON_MO;
  }

  nutMenu.addEventListener('click', () => datTrangThaiMenu(danhSachMenu.hidden));

  danhSachMenu.addEventListener('click', (e) => {
    if (e.target.closest('a')) datTrangThaiMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !danhSachMenu.hidden) {
      datTrangThaiMenu(false);
      nutMenu.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.isConnected && !danhSachMenu.hidden && !thanhNav.contains(e.target)) {
      datTrangThaiMenu(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && !danhSachMenu.hidden) {
      datTrangThaiMenu(false);
    }
  });
})();
