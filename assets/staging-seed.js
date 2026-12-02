/* Dữ liệu thử nghiệm cục bộ CHỈ dành cho Staging / Local (không đóng gói vào Production). */
(function () {
  var cfg = window.APP_CONFIG || {};
  if (cfg.APP_ENV === 'production') return;

  window.loadStagingSeed = function () {
    var today = typeof TODAY !== 'undefined' ? TODAY : new Date().toISOString().slice(0, 10);
    var addDay = typeof dayAdd === 'function'
      ? dayAdd
      : function (d, n) { var t = new Date(d + 'T00:00:00'); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };

    var cd = [
      { id: 1, ma: 'CD-TEST-01', ten: 'Chi đoàn Thử nghiệm 01', nganh: 'MIS · Staging', siSo: 50, bt: 'Bí thư Test 01', sdt: '0900000001', diemTru: 0 },
      { id: 2, ma: 'CD-TEST-02', ten: 'Chi đoàn Thử nghiệm 02', nganh: 'BDA · Staging', siSo: 60, bt: 'Bí thư Test 02', sdt: '0900000002', diemTru: 2 }
    ];
    var ns = [
      { id: 1, ten: 'Cán bộ Staging 01', vaiTro: 'Phó Bí thư', ban: 'Thường trực', lop: 'CD-TEST-01', sdt: '0900000011', mssv: '02300001', fb: '', bch: 1, nhom: 'bch', theoDoi: [1] },
      { id: 2, ten: 'Cán bộ Staging 02', vaiTro: 'UV BCH', ban: 'Ban Phong trào', lop: 'CD-TEST-02', sdt: '0900000012', mssv: '02300002', fb: '', bch: 1, nhom: 'bch', theoDoi: [2] }
    ];
    var kh = [
      {
        id: 1, ma: 'KH-STG-01', ten: 'Hoạt động thử nghiệm Staging 01', crit: 'ct',
        ban: ['Thường trực'], ptIds: [1], ptId: 1,
        batDau: addDay(today, -10), hanChot: addDay(today, 10), hienThi: 'Staging',
        tienDo: 'dang', diem: 10, chiTieu: 20, donVi: 'n', batBuoc: true,
        ketQua: '', mc: '', note: '',
        lich: [{ id: 1, khId: 1, ten: 'Mốc thử nghiệm 1', han: addDay(today, 3), nsId: 1, xong: false }]
      }
    ];
    var hop = [{ id: 1, ten: 'Sinh hoạt thử nghiệm Staging', ngay: addDay(today, -2), noiDung: 'Phiên thử nghiệm cục bộ', bienBan: '', tep: [] }];
    var dd = [{ hopId: 1, nsId: 1, co: true, muon: false }, { hopId: 1, nsId: 2, co: true, muon: true }];
    var bc = [{ id: 1, khId: 1, cdId: 1, soLuot: 22, ngayNop: today, treHan: false, mc: 'https://drive.google.com/example', status: 'wait', nx: '' }];
    var hd = [{ id: 1, cdId: 2, crit: 'tn', ten: 'Hoạt động tự tổ chức mẫu Staging', ngay: addDay(today, -3), sl: 25, diem: 5, status: 'ok', mc: 'https://drive.google.com/example' }];
    var dv = [{ id: 1, cdId: 1, ten: 'Đoàn viên Mẫu 01', mssv: '02400001', cv: 'Đoàn viên', drl: 86, doanPhi: true, soHD: 4, ghiChu: '' }];
    return { cd: cd, ns: ns, kh: kh, hop: hop, dd: dd, bc: bc, hd: hd, dv: dv };
  };
})();
