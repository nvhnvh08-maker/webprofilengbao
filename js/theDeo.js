(() => {
  const layEl = (id) => document.getElementById(id);
  const sanKhau = layEl('lanyard-stage');
  const theDeo = layEl('lanyard-card');
  const diemNeo = layEl('lanyard-anchor');
  const duongDay = layEl('strap-path');
  const vienDay = layEl('strap-edge');
  const thanDay = layEl('strap-base');
  const anhThe = layEl('card-avatar-img');

  if (!sanKhau || !theDeo || !diemNeo) return;

  // Ảnh đại diện trên thẻ dùng trực tiếp link mới của sếp, có tự thử lại 1 lần nếu mạng chậm
  const ANH_DAI_DIEN = 'https://files.catbox.moe/2id3vl.jpeg';
  if (anhThe) {
    let daThuLai = false;
    anhThe.addEventListener('load', () => anhThe.classList.add('is-loaded'));
    anhThe.addEventListener('error', () => {
      if (daThuLai) return;
      daThuLai = true;
      setTimeout(() => {
        anhThe.src = `${ANH_DAI_DIEN}?retry=1`;
      }, 1500);
    });
    anhThe.src = ANH_DAI_DIEN;
    if (anhThe.complete && anhThe.naturalWidth > 0) anhThe.classList.add('is-loaded');
  }

  // Tạo mã vạch cố định để thẻ nhìn thật hơn, không bị nhảy mỗi lần tải lại
  const maVach = theDeo.querySelector('.card-barcode');
  if (maVach) {
    let hatGiong = 2026;
    for (let i = 0; i < 40; i++) {
      hatGiong = (hatGiong * 9301 + 49297) % 233280;
      const doRong = 1 + Math.floor((hatGiong / 233280) * 3);
      maVach.insertAdjacentHTML('beforeend', `<span style="width:${doRong}px"></span>`);
    }
  }

  // Thông số vật lý dây đeo (Verlet)
  const SO_DOT = 12;
  const SO_LAN_GIAI = 10;
  const TRONG_LUC = 0.55;
  const DO_CAN = 0.994;
  const DIEM_TREO_Y = 56; // Neo ngay mép dưới thanh điều hướng 56px để dây không đâm xuyên menu
  const DIEM_NGHI_Y = 175;

  const chuoiDiem = [];
  const diemCuoi = { x: 0, y: 0, cuX: 0, cuY: 0, trongSo: 0.5 };

  let neoX = 0;
  let chieuDaiDot = 20;
  let rongThe = 288;
  let caoThe = 400;
  let rongSan = 0;
  let caoSan = 0;
  let dangKeo = null;
  let gocNghiengY = 0;

  function doKichThuoc() {
    const khungSan = sanKhau.getBoundingClientRect();
    const khungNeo = diemNeo.getBoundingClientRect();
    rongSan = khungSan.width;
    caoSan = khungSan.height;
    const laManHinhNho = window.innerWidth <= 960;
    neoX = laManHinhNho ? rongSan / 2 : khungNeo.left - khungSan.left + khungNeo.width / 2;
    rongThe = theDeo.offsetWidth;
    caoThe = theDeo.offsetHeight;
    const diemNghiY = laManHinhNho ? 128 : DIEM_NGHI_Y;
    chieuDaiDot = (diemNghiY - DIEM_TREO_Y) / (SO_DOT - 1);
  }

  function khoiTaoDay() {
    doKichThuoc();
    const laManHinhNho = window.innerWidth <= 960;
    // Trên điện thoại cho lệch nhẹ 0.14 để thẻ đung đưa tự nhiên mà không chạm mép màn hình
    const huongX = laManHinhNho ? 0.14 : 0.36;
    const huongY = Math.sqrt(1 - huongX * huongX);
    chuoiDiem.length = 0;

    for (let i = 0; i < SO_DOT; i++) {
      const x = neoX + huongX * chieuDaiDot * i;
      const y = DIEM_TREO_Y + huongY * chieuDaiDot * i;
      chuoiDiem.push({
        x,
        y,
        cuX: x,
        cuY: y,
        trongSo: i === 0 ? 0 : i === SO_DOT - 1 ? 0.5 : 1,
      });
    }

    const moc = chuoiDiem[SO_DOT - 1];
    diemCuoi.x = diemCuoi.cuX = moc.x + huongX * caoThe;
    diemCuoi.y = diemCuoi.cuY = moc.y + huongY * caoThe;
  }

  function capNhatDiem(diem) {
    let vanTocX = (diem.x - diem.cuX) * DO_CAN;
    let vanTocY = (diem.y - diem.cuY) * DO_CAN;
    const tocDo = Math.hypot(vanTocX, vanTocY);
    if (tocDo > 38) {
      vanTocX *= 38 / tocDo;
      vanTocY *= 38 / tocDo;
    }
    diem.cuX = diem.x;
    diem.cuY = diem.y;
    diem.x += vanTocX;
    diem.y += vanTocY + TRONG_LUC;
  }

  function rangBuocKhoangCach(a, b, chieuDai) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const khoangCach = Math.hypot(dx, dy) || 0.0001;
    const tongTrongSo = a.trongSo + b.trongSo;
    if (!tongTrongSo) return;

    const heSo = (khoangCach - chieuDai) / khoangCach;
    a.x += (dx * heSo * a.trongSo) / tongTrongSo;
    a.y += (dy * heSo * a.trongSo) / tongTrongSo;
    b.x -= (dx * heSo * b.trongSo) / tongTrongSo;
    b.y -= (dy * heSo * b.trongSo) / tongTrongSo;
  }

  function tinhToanBuoc() {
    for (let i = 1; i < SO_DOT; i++) capNhatDiem(chuoiDiem[i]);
    capNhatDiem(diemCuoi);

    const moc = chuoiDiem[SO_DOT - 1];
    if (dangKeo) {
      const diemBamX = moc.x + (diemCuoi.x - moc.x) * dangKeo.tiLe;
      const diemBamY = moc.y + (diemCuoi.y - moc.y) * dangKeo.tiLe;
      const dx = dangKeo.x - diemBamX;
      const dy = dangKeo.y - diemBamY;
      const lucKeo = 0.45;
      moc.x += dx * (1 - dangKeo.tiLe) * lucKeo;
      moc.y += dy * (1 - dangKeo.tiLe) * lucKeo;
      diemCuoi.x += dx * dangKeo.tiLe * lucKeo;
      diemCuoi.y += dy * dangKeo.tiLe * lucKeo;
    }

    for (let lan = 0; lan < SO_LAN_GIAI; lan++) {
      chuoiDiem[0].x = neoX;
      chuoiDiem[0].y = DIEM_TREO_Y;
      for (let i = 0; i < SO_DOT - 1; i++) {
        rangBuocKhoangCach(chuoiDiem[i], chuoiDiem[i + 1], chieuDaiDot);
      }
      rangBuocKhoangCach(moc, diemCuoi, caoThe);
    }

    const leNgang = Math.min(rongThe / 2 + 12, rongSan / 2 - 10);
    [moc, diemCuoi].forEach((d) => {
      d.x = Math.max(leNgang, Math.min(rongSan - leNgang, d.x));
      d.y = Math.min(d.y, caoSan - 10);
    });
  }

  function veKhungHinh() {
    const moc = chuoiDiem[SO_DOT - 1];
    let duongCong = `M${chuoiDiem[0].x.toFixed(1)} ${chuoiDiem[0].y.toFixed(1)}`;
    for (let i = 1; i < SO_DOT - 1; i++) {
      const hienTai = chuoiDiem[i];
      const keTiep = chuoiDiem[i + 1];
      const giuaX = ((hienTai.x + keTiep.x) / 2).toFixed(1);
      const giuaY = ((hienTai.y + keTiep.y) / 2).toFixed(1);
      duongCong += ` Q${hienTai.x.toFixed(1)} ${hienTai.y.toFixed(1)} ${giuaX} ${giuaY}`;
    }
    duongCong += ` L${moc.x.toFixed(1)} ${moc.y.toFixed(1)}`;

    duongDay.setAttribute('d', duongCong);
    vienDay.setAttribute('d', duongCong);
    thanDay.setAttribute('d', duongCong);

    const gocXoay = (-Math.atan2(diemCuoi.x - moc.x, diemCuoi.y - moc.y) * 180) / Math.PI;
    const vanTocX = moc.x - moc.cuX;
    gocNghiengY += (Math.max(-24, Math.min(24, vanTocX * 2)) - gocNghiengY) * 0.08;

    theDeo.style.transform = `translate3d(${(moc.x - rongThe / 2).toFixed(2)}px, ${moc.y.toFixed(2)}px, 0) rotate(${gocXoay.toFixed(2)}deg) perspective(900px) rotateY(${gocNghiengY.toFixed(2)}deg)`;
    theDeo.style.setProperty('--sheen', `${(50 + gocXoay * 2.4).toFixed(1)}%`);
  }

  const layToaDoTrongSan = (e) => {
    const khung = sanKhau.getBoundingClientRect();
    return { x: e.clientX - khung.left, y: e.clientY - khung.top };
  };

  theDeo.addEventListener('pointerdown', (e) => {
    theDeo.setPointerCapture(e.pointerId);
    const toaDo = layToaDoTrongSan(e);
    const moc = chuoiDiem[SO_DOT - 1];
    const vx = diemCuoi.x - moc.x;
    const vy = diemCuoi.y - moc.y;
    const tiLe = Math.max(0, Math.min(1, ((toaDo.x - moc.x) * vx + (toaDo.y - moc.y) * vy) / (vx * vx + vy * vy)));
    dangKeo = { tiLe, x: toaDo.x, y: toaDo.y };
    theDeo.classList.add('is-dragging');
  });

  theDeo.addEventListener('pointermove', (e) => {
    if (!dangKeo) return;
    const toaDo = layToaDoTrongSan(e);
    dangKeo.x = toaDo.x;
    dangKeo.y = toaDo.y;
  });

  const ketThucKeo = () => {
    dangKeo = null;
    theDeo.classList.remove('is-dragging');
  };
  theDeo.addEventListener('pointerup', ketThucKeo);
  theDeo.addEventListener('pointercancel', ketThucKeo);

  khoiTaoDay();
  window.addEventListener('resize', khoiTaoDay);

  // Giảm chuyển động cho người dùng bật prefers-reduced-motion
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    veKhungHinh();
    return;
  }

  (function vongLap() {
    tinhToanBuoc();
    veKhungHinh();
    requestAnimationFrame(vongLap);
  })();
})();
