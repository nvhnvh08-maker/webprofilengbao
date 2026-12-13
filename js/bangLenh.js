(() => {
  const nenMo = document.getElementById('cmd-backdrop');
  const hopLenh = document.getElementById('cmd-palette');
  const oTim = document.getElementById('cmd-input');
  const nutMo = document.getElementById('open-cmd-btn');
  const rongThongBao = document.getElementById('cmd-empty');
  const cacNutLenh = [...document.querySelectorAll('#cmd-list .cmd-item')];

  if (!nenMo || !hopLenh || !oTim || cacNutLenh.length === 0) return;

  let viTriChon = 0;

  const layDanhSachHien = () => cacNutLenh.filter((nut) => !nut.hidden);

  function toMauDangChon() {
    const hien = layDanhSachHien();
    cacNutLenh.forEach((nut) => nut.classList.remove('is-active'));
    if (viTriChon >= 0 && hien[viTriChon]) {
      hien[viTriChon].classList.add('is-active');
    }
  }

  function locLenh() {
    const tuKhoa = oTim.value.trim().toLowerCase();
    cacNutLenh.forEach((nut) => {
      const chuoiTim = (nut.dataset.cmd || nut.textContent || '').toLowerCase();
      nut.hidden = tuKhoa !== '' && !chuoiTim.includes(tuKhoa);
    });
    const hien = layDanhSachHien();
    if (rongThongBao) rongThongBao.hidden = hien.length > 0;
    viTriChon = hien.length > 0 ? 0 : -1;
    toMauDangChon();
  }

  function moBangLenh() {
    nenMo.hidden = false;
    oTim.value = '';
    locLenh();
    requestAnimationFrame(() => oTim.focus());
  }

  function dongBangLenh() {
    nenMo.hidden = true;
    if (nutMo) nutMo.focus();
  }

  function thucThiLenh(nut) {
    const hanhDong = nut.dataset.action;
    dongBangLenh();

    if (hanhDong === 'scroll') {
      const muc = document.querySelector(nut.dataset.target || '#hero');
      if (muc) muc.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (hanhDong === 'copy-email') {
      const nutEmail = document.getElementById('copy-email-btn');
      if (nutEmail) nutEmail.click();
      return;
    }

    if (hanhDong === 'toggle-music') {
      const hopNhac = document.getElementById('music-widget');
      const nutPhat = document.getElementById('play-pause-btn');
      if (hopNhac && hopNhac.classList.contains('is-collapsed')) {
        hopNhac.classList.remove('is-collapsed');
      }
      if (nutPhat) nutPhat.click();
    }
  }

  if (nutMo) nutMo.addEventListener('click', moBangLenh);

  nenMo.addEventListener('click', (e) => {
    if (e.target === nenMo) dongBangLenh();
  });

  oTim.addEventListener('input', locLenh);

  oTim.addEventListener('keydown', (e) => {
    const hien = layDanhSachHien();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hien.length > 0) {
        viTriChon = (viTriChon + 1) % hien.length;
        toMauDangChon();
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hien.length > 0) {
        viTriChon = (viTriChon - 1 + hien.length) % hien.length;
        toMauDangChon();
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (viTriChon >= 0 && hien[viTriChon]) thucThiLenh(hien[viTriChon]);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      dongBangLenh();
    }
  });

  cacNutLenh.forEach((nut) => {
    nut.addEventListener('click', () => thucThiLenh(nut));
    nut.addEventListener('mouseenter', () => {
      const hien = layDanhSachHien();
      viTriChon = hien.indexOf(nut);
      toMauDangChon();
    });
  });

  // Phím tắt Cmd+K hoặc Ctrl+K trên toàn trang
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (nenMo.hidden) moBangLenh();
      else dongBangLenh();
    } else if (e.key === 'Escape' && !nenMo.hidden) {
      dongBangLenh();
    }
  });
})();
