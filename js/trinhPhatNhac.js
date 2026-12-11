(() => {
  const layEl = (id) => document.getElementById(id);

  const tenBaiHatEl = layEl('music-title');
  const thoiGianEl = layEl('music-time');
  const soThuTuEl = layEl('music-count');
  const thanhTienTrinhBao = layEl('music-progress-wrap');
  const thanhTienTrinh = layEl('music-progress-bar');

  const nutPhatTamDung = layEl('play-pause-btn');
  const iconPhat = layEl('icon-play');
  const iconTamDung = layEl('icon-pause');
  const nutBaiTruoc = layEl('prev-track-btn');
  const nutBaiSau = layEl('next-track-btn');
  const nutTatTieng = layEl('mute-btn');
  const iconLoa = layEl('icon-vol');
  const iconTatLoa = layEl('icon-mute');

  const diaNhac = layEl('music-disc');
  const songNhac = layEl('eq-bars');

  const nutMoDanhSach = layEl('toggle-playlist-btn');
  const nutDongDanhSach = layEl('close-playlist-btn');
  const hopDanhSach = layEl('music-playlist-popover');
  const danhSachEl = layEl('playlist-items');

  const trinhPhat = new Audio();
  trinhPhat.preload = 'metadata';

  // Danh sách nhạc mặc định dùng trực tiếp link MP3 sếp cung cấp
  const danhSachNhac = [
    {
      tenBai: 'Nhạc nền — gbaodev.vn',
      duongDan: 'https://files.catbox.moe/gz3s68.mp3',
      tenTep: 'gbaodev-theme.mp3',
    },
  ];

  let viTriHienTai = 0;

  function dinhDangGiay(soGiay) {
    if (!Number.isFinite(soGiay) || soGiay < 0) return '00:00';
    const phut = Math.floor(soGiay / 60);
    const giay = Math.floor(soGiay % 60);
    return `${String(phut).padStart(2, '0')}:${String(giay).padStart(2, '0')}`;
  }

  function capNhatTrangThaiPhat(dangPhat) {
    if (iconPhat) iconPhat.style.display = dangPhat ? 'none' : 'block';
    if (iconTamDung) iconTamDung.style.display = dangPhat ? 'block' : 'none';
    if (diaNhac) diaNhac.classList.toggle('is-playing', dangPhat);
    if (songNhac) songNhac.classList.toggle('is-playing', dangPhat);
  }

  function veDanhSachNhac() {
    if (!danhSachEl) return;
    danhSachEl.innerHTML = '';

    danhSachNhac.forEach((bai, idx) => {
      const dong = document.createElement('li');
      if (idx === viTriHienTai) dong.classList.add('is-active');

      const nhan = document.createElement('span');
      nhan.className = 'playlist-title';
      nhan.textContent = `${idx + 1}. ${bai.tenBai}`;
      dong.appendChild(nhan);

      dong.addEventListener('click', () => napBaiHat(idx, true));

      const nutTai = document.createElement('a');
      nutTai.className = 'playlist-dl';
      nutTai.href = bai.duongDan;
      nutTai.setAttribute('download', bai.tenTep);
      nutTai.setAttribute('target', '_blank');
      nutTai.setAttribute('rel', 'noopener');
      nutTai.title = `Tải về: ${bai.tenBai}`;
      nutTai.setAttribute('aria-label', `Tải về ${bai.tenBai}`);
      nutTai.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>';
      nutTai.addEventListener('click', (e) => e.stopPropagation());
      dong.appendChild(nutTai);

      danhSachEl.appendChild(dong);
    });
  }

  function napBaiHat(chiSo, tuDongPhat = false) {
    if (danhSachNhac.length === 0) return;
    viTriHienTai = (chiSo + danhSachNhac.length) % danhSachNhac.length;
    const bai = danhSachNhac[viTriHienTai];

    trinhPhat.src = bai.duongDan;
    trinhPhat.load();

    if (tenBaiHatEl) {
      tenBaiHatEl.textContent = bai.tenBai;
      tenBaiHatEl.title = bai.tenBai;
    }
    if (soThuTuEl) soThuTuEl.textContent = `${viTriHienTai + 1}/${danhSachNhac.length}`;
    if (thanhTienTrinh) thanhTienTrinh.style.width = '0%';
    if (thoiGianEl) thoiGianEl.textContent = '00:00 / 00:00';

    veDanhSachNhac();

    if (tuDongPhat) {
      trinhPhat.play()
        .then(() => capNhatTrangThaiPhat(true))
        .catch(() => capNhatTrangThaiPhat(false));
    }
  }

  function batTatPhat() {
    if (danhSachNhac.length === 0) return;
    if (trinhPhat.paused) {
      trinhPhat.play()
        .then(() => capNhatTrangThaiPhat(true))
        .catch(() => capNhatTrangThaiPhat(false));
      return;
    }
    trinhPhat.pause();
    capNhatTrangThaiPhat(false);
  }

  if (nutPhatTamDung) nutPhatTamDung.addEventListener('click', batTatPhat);
  if (nutBaiSau) nutBaiSau.addEventListener('click', () => napBaiHat(viTriHienTai + 1, true));
  if (nutBaiTruoc) nutBaiTruoc.addEventListener('click', () => napBaiHat(viTriHienTai - 1, true));

  if (nutTatTieng) {
    nutTatTieng.addEventListener('click', () => {
      trinhPhat.muted = !trinhPhat.muted;
      if (iconLoa) iconLoa.style.display = trinhPhat.muted ? 'none' : 'block';
      if (iconTatLoa) iconTatLoa.style.display = trinhPhat.muted ? 'block' : 'none';
    });
  }

  trinhPhat.addEventListener('timeupdate', () => {
    const hienTai = trinhPhat.currentTime || 0;
    const tongThoiLuong = trinhPhat.duration || 0;
    if (thoiGianEl) thoiGianEl.textContent = `${dinhDangGiay(hienTai)} / ${dinhDangGiay(tongThoiLuong)}`;
    if (thanhTienTrinh && tongThoiLuong > 0) {
      thanhTienTrinh.style.width = `${(hienTai / tongThoiLuong) * 100}%`;
    }
  });

  trinhPhat.addEventListener('loadedmetadata', () => {
    if (thoiGianEl) thoiGianEl.textContent = `00:00 / ${dinhDangGiay(trinhPhat.duration)}`;
  });

  trinhPhat.addEventListener('error', () => {
    capNhatTrangThaiPhat(false);
    if (tenBaiHatEl) tenBaiHatEl.textContent = 'Không tải được file nhạc';
  });

  trinhPhat.addEventListener('ended', () => napBaiHat(viTriHienTai + 1, true));

  if (thanhTienTrinhBao) {
    thanhTienTrinhBao.addEventListener('click', (e) => {
      if (!trinhPhat.duration) return;
      const khung = thanhTienTrinhBao.getBoundingClientRect();
      const tiLe = Math.max(0, Math.min(1, (e.clientX - khung.left) / khung.width));
      trinhPhat.currentTime = tiLe * trinhPhat.duration;
    });
  }

  if (nutMoDanhSach && hopDanhSach) {
    nutMoDanhSach.addEventListener('click', () => {
      hopDanhSach.hidden = !hopDanhSach.hidden;
    });
  }

  if (nutDongDanhSach && hopDanhSach) {
    nutDongDanhSach.addEventListener('click', () => {
      hopDanhSach.hidden = true;
    });
  }

  napBaiHat(0, false);
})();
