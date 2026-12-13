(() => {
  const layEl = (id) => document.getElementById(id);

  // Ép cuộn về đầu trang ở mọi thời điểm trình duyệt có thể khôi phục vị trí cũ (đặc biệt trên Safari iOS)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const veDauTrang = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  veDauTrang();
  window.addEventListener('DOMContentLoaded', veDauTrang);
  window.addEventListener('load', () => {
    veDauTrang();
    setTimeout(veDauTrang, 50);
  });
  window.addEventListener('pageshow', veDauTrang);

  // Màn hình khởi động mở màn trước khi hiện nội dung chính
  const manKhoiDong = layEl('boot');
  const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (manKhoiDong && !giamChuyenDong) {
    const khungLog = manKhoiDong.querySelector('.boot-log');
    const thanhTienTrinh = manKhoiDong.querySelector('.boot-bar i');
    const phanTramEl = layEl('boot-n');
    const cacBuoc = ['node --version', 'mount /public', 'load lanyard.physics', 'ready gbaodev.vn'];

    cacBuoc.forEach((dong, i) => {
      setTimeout(() => {
        if (khungLog) khungLog.insertAdjacentHTML('beforeend', `<div><b>[ OK ]</b>${dong}</div>`);
      }, 120 + i * 220);
    });

    const batDau = performance.now();
    const thoiLuong = 1150;
    (function capNhat(bayGio) {
      const tienDo = Math.min((bayGio - batDau) / thoiLuong, 1);
      const muot = 1 - Math.pow(1 - tienDo, 3);
      if (thanhTienTrinh) thanhTienTrinh.style.transform = `scaleX(${muot})`;
      if (phanTramEl) phanTramEl.textContent = `${Math.round(muot * 100)}%`;

      if (tienDo < 1) {
        requestAnimationFrame(capNhat);
      } else {
        manKhoiDong.classList.add('is-done');
        setTimeout(() => manKhoiDong.remove(), 750);
      }
    })(batDau);
  } else if (manKhoiDong) {
    manKhoiDong.remove();
  }

  // Đếm số mượt cho các chỉ số Hero sau khi mở màn
  const danhSachSo = document.querySelectorAll('.metric-value[data-count]');
  if (danhSachSo.length > 0 && !giamChuyenDong) {
    const batDauDem = performance.now() + (manKhoiDong ? 1050 : 100);
    const thoiLuongDem = 1000;
    danhSachSo.forEach((el) => {
      const mucTieu = Number(el.dataset.count);
      const hauTo = el.dataset.suffix || '';
      if (!Number.isFinite(mucTieu)) return;
      (function capNhatSo(bayGio) {
        const tienDo = Math.max(0, Math.min((bayGio - batDauDem) / thoiLuongDem, 1));
        const giaTri = Math.round((1 - Math.pow(1 - tienDo, 3)) * mucTieu);
        el.textContent = `${giaTri}${hauTo}`;
        if (tienDo < 1) requestAnimationFrame(capNhatSo);
      })(performance.now());
    });
  }

  // Hiệu ứng giải mã chữ (Text Scramble theo Qiaomu UI Learn, giữ nguyên aria-label cho screen reader)
  const KY_TU_NHIEU = '!<>-_/{}[]=+*0123456789';
  function chayGiaiMaChu(el) {
    if (!el || giamChuyenDong || el.dataset.dangChay === '1') return;
    const chuGoc = el.dataset.scramble || el.textContent;
    el.dataset.dangChay = '1';
    const batDau = performance.now();
    const thoiGianMoiKyTu = 28;

    function khungHinh(bayGio) {
      const daTroQua = bayGio - batDau;
      const soKyTuKhoa = Math.floor(daTroQua / thoiGianMoiKyTu);
      let ketQua = '';

      for (let i = 0; i < chuGoc.length; i++) {
        const kyTu = chuGoc[i];
        if (kyTu === ' ' || kyTu === '/' || i < soKyTuKhoa) {
          ketQua += kyTu;
        } else {
          ketQua += KY_TU_NHIEU[(Math.random() * KY_TU_NHIEU.length) | 0];
        }
      }

      el.textContent = ketQua;
      if (soKyTuKhoa < chuGoc.length) {
        requestAnimationFrame(khungHinh);
      } else {
        el.textContent = chuGoc;
        delete el.dataset.dangChay;
      }
    }
    requestAnimationFrame(khungHinh);
  }

  // Segmented Control có viên trượt lò xo (theo Qiaomu segmented-control.html)
  function khoiTaoSegmented(thanhSeg, khiChon) {
    const vienTruot = thanhSeg.querySelector('.seg-pill');
    const cacNut = [...thanhSeg.querySelectorAll('.seg-btn')];
    if (!vienTruot || cacNut.length === 0) return;

    function diChuyenVien(nut) {
      if (!nut) return;
      vienTruot.style.width = `${nut.offsetWidth}px`;
      vienTruot.style.transform = `translateX(${nut.offsetLeft}px)`;
    }

    function chonNut(nut, datFocus) {
      cacNut.forEach((b) => {
        const dangChon = b === nut;
        b.classList.toggle('is-selected', dangChon);
        b.setAttribute('aria-selected', String(dangChon));
      });
      diChuyenVien(nut);
      if (datFocus) nut.focus();
      if (khiChon) khiChon(nut);
    }

    cacNut.forEach((b) => b.addEventListener('click', () => chonNut(b, false)));

    thanhSeg.addEventListener('keydown', (e) => {
      const idx = cacNut.indexOf(document.activeElement);
      if (idx < 0) return;
      let tiep = null;
      if (e.key === 'ArrowRight') tiep = (idx + 1) % cacNut.length;
      else if (e.key === 'ArrowLeft') tiep = (idx - 1 + cacNut.length) % cacNut.length;
      if (tiep !== null) {
        e.preventDefault();
        chonNut(cacNut[tiep], true);
      }
    });

    const dongBo = () => diChuyenVien(thanhSeg.querySelector('.seg-btn.is-selected'));
    requestAnimationFrame(dongBo);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(dongBo);
    window.addEventListener('resize', dongBo);
  }

  // Terminal 3 tab (profile.js / stack.json / health.sh)
  const segTerminal = document.querySelector('[data-segmented="terminal"]');
  if (segTerminal) {
    const cacPanelTerminal = document.querySelectorAll('.terminal-body[data-tab-panel]');
    const thongTinTerminal = layEl('terminal-meta');
    const MO_TA_TAB = {
      profile: 'Ln 4, Col 1',
      stack: 'JSON · 5 lines',
      health: 'HTTP/2 200',
    };
    khoiTaoSegmented(segTerminal, (nut) => {
      const tenTab = nut.dataset.tab;
      cacPanelTerminal.forEach((panel) => {
        panel.hidden = panel.dataset.tabPanel !== tenTab;
      });
      if (thongTinTerminal) thongTinTerminal.textContent = MO_TA_TAB[tenTab] || 'UTF-8';
    });
  }

  // Bộ lọc dự án (Tất cả / Backend / Frontend)
  const segDuAn = document.querySelector('[data-segmented="projects"]');
  if (segDuAn) {
    const cacTheDuAn = document.querySelectorAll('.projects-bento .project-card[data-cat]');
    khoiTaoSegmented(segDuAn, (nut) => {
      const loai = nut.dataset.filter || 'all';
      cacTheDuAn.forEach((the) => {
        the.hidden = loai !== 'all' && the.dataset.cat !== loai;
      });
    });
  }

  // Hiện dần các khối khi cuộn tới + giải mã thẻ mục
  const danhSachKhoi = document.querySelectorAll('.scroll-reveal');
  if ('IntersectionObserver' in window) {
    const boQuanSat = new IntersectionObserver(
      (cacMuc) => {
        cacMuc.forEach((muc) => {
          if (!muc.isIntersecting) return;
          muc.target.classList.add('is-visible');
          const tag = muc.target.querySelector('[data-scramble]');
          if (tag) chayGiaiMaChu(tag);
          boQuanSat.unobserve(muc.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    danhSachKhoi.forEach((khoi) => boQuanSat.observe(khoi));
  } else {
    danhSachKhoi.forEach((khoi) => khoi.classList.add('is-visible'));
  }

  // Đánh dấu mục đang xem trên thanh điều hướng khi cuộn
  const cacMucNav = document.querySelectorAll('.nav-links a[href^="#"]');
  const cacSection = [...cacMucNav]
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && cacSection.length > 0) {
    const boTheoDoiMuc = new IntersectionObserver(
      (cacMuc) => {
        cacMuc.forEach((muc) => {
          if (!muc.isIntersecting) return;
          const id = `#${muc.target.id}`;
          cacMucNav.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    cacSection.forEach((sec) => boTheoDoiMuc.observe(sec));
  }

  // Trạng thái thanh điều hướng và vạch tiến độ đọc trang
  const thanhNav = layEl('navbar');
  const vachTienDo = layEl('scroll-progress');
  function capNhatThanhCuon() {
    const viTriCuon = window.scrollY;
    const chieuCaoToiDa = document.documentElement.scrollHeight - window.innerHeight;
    if (thanhNav) thanhNav.classList.toggle('is-scrolled', viTriCuon > 24);
    if (vachTienDo) {
      const tiLe = chieuCaoToiDa > 0 ? viTriCuon / chieuCaoToiDa : 0;
      vachTienDo.style.transform = `scaleX(${tiLe})`;
    }
  }
  window.addEventListener('scroll', capNhatThanhCuon, { passive: true });
  capNhatThanhCuon();

  // Toast nhẹ khi sao chép email (tự ẩn sau 2.6s, tạm dừng nếu đang hover)
  const hopToast = layEl('toast');
  let henGioToast = null;
  function hienToast(noiDung) {
    if (!hopToast) return;
    clearTimeout(henGioToast);
    hopToast.textContent = noiDung;
    hopToast.hidden = false;
    requestAnimationFrame(() => hopToast.classList.add('is-visible'));
    const henAn = () => {
      henGioToast = setTimeout(() => {
        hopToast.classList.remove('is-visible');
        setTimeout(() => {
          hopToast.hidden = true;
        }, 200);
      }, 2600);
    };
    hopToast.onmouseenter = () => clearTimeout(henGioToast);
    hopToast.onmouseleave = henAn;
    henAn();
  }

  // Sao chép địa chỉ email liên hệ
  const nutSaoChepEmail = layEl('copy-email-btn');
  if (nutSaoChepEmail) {
    nutSaoChepEmail.addEventListener('click', () => {
      const email = nutSaoChepEmail.dataset.email || 'contact@gbaodev.vn';
      const nhan = nutSaoChepEmail.querySelector('span');
      const noiDungGoc = nhan ? nhan.textContent : email;

      const hienThongBao = (thongBao, coToast = true) => {
        if (nhan) {
          nhan.textContent = thongBao;
          setTimeout(() => {
            nhan.textContent = noiDungGoc;
          }, 2000);
        }
        if (coToast) hienToast(`Đã sao chép ${email}`);
      };

      if (!navigator.clipboard) {
        hienThongBao(email, false);
        return;
      }

      navigator.clipboard
        .writeText(email)
        .then(() => hienThongBao('Đã sao chép email', true))
        .catch(() => hienThongBao(email, false));
    });
  }

  // Lưu trạng thái thu gọn trình phát nhạc
  const hopNhac = layEl('music-widget');
  const nutThuGon = layEl('music-collapse-btn');
  const nutMoRong = layEl('music-mini');

  function datTrangThaiThuGon(thuGon) {
    if (!hopNhac) return;
    hopNhac.classList.toggle('is-collapsed', thuGon);
    try {
      localStorage.setItem('gbao_music_collapsed', thuGon ? '1' : '0');
    } catch {
      // Trình duyệt chặn storage thì bỏ qua
    }
  }

  try {
    const daLuu = localStorage.getItem('gbao_music_collapsed');
    // Trên điện thoại mặc định thu gọn để trình phát nhạc không che chữ phần Hero
    if ((daLuu === '1' || (daLuu === null && window.innerWidth <= 768)) && hopNhac) {
      hopNhac.classList.add('is-collapsed');
    }
  } catch {
    if (window.innerWidth <= 768 && hopNhac) hopNhac.classList.add('is-collapsed');
  }

  if (nutThuGon) nutThuGon.addEventListener('click', () => datTrangThaiThuGon(true));
  if (nutMoRong) nutMoRong.addEventListener('click', () => datTrangThaiThuGon(false));
})();
