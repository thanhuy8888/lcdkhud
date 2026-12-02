/* Thành phần giao diện dùng chung, biểu đồ và điều hướng. */
/* ===================== TỪ ĐIỂN MÔ TẢ TRẠNG THÁI ===================== */
const STATUS_DESC = {
 'Đã duyệt': 'Minh chứng hợp lệ, số liệu đã được LCĐ xác nhận và điểm KPI đã được cộng chính thức.',
 'Chờ duyệt': 'Hồ sơ đã gửi thành công, đang chờ Ban Chấp hành LCĐ kiểm tra và duyệt minh chứng.',
 'Trả lại': 'Minh chứng chưa đạt yêu cầu (thiếu ảnh, danh sách chưa đủ hoặc link lỗi), cần sửa và nộp lại.',
 'Cần sửa': 'Minh chứng chưa đạt yêu cầu, cần cập nhật bổ sung gấp để được xét điểm KPI.',
 'Đã nộp': 'Chi đoàn đã gửi báo cáo số lượng và link minh chứng lên hệ thống.',
 'Chưa nộp': 'Chi đoàn chưa gửi báo cáo minh chứng cho kế hoạch này.',
 'Quá hạn': 'Đã quá hạn chót quy định. Nộp sau hạn chỉ nhận tối đa 80% số điểm KPI.',
 'quá hạn': 'Đã quá hạn chót quy định. Cần xử lý gấp.',
 'Sắp hết hạn': 'Hạn chót trong vòng 3–7 ngày tới, cần khẩn trương hoàn thiện nộp hồ sơ.',
 'Đạt chỉ tiêu': 'Chi đoàn hoàn thành từ 100% chỉ tiêu số lượng hoặc tỷ lệ tham gia được giao.',
 'Chưa đạt chỉ tiêu': 'Số lượng hoặc tỷ lệ tham gia thực tế chưa đạt mức chỉ tiêu LCĐ giao.',
 'Hoàn thành': 'Công việc / mốc tiến độ đã kết thúc và được nghiệm thu đầy đủ.',
 'xong': 'Mốc công tác hoặc đầu việc đã hoàn thành nghiệm thu.',
 'đang làm': 'Công việc đang trong giai đoạn triển khai thực hiện.',
 'Đang triển khai': 'Công việc đang trong giai đoạn triển khai thực hiện theo kế hoạch.',
 'Chưa triển khai': 'Hoạt động đã lên kế hoạch nhưng chưa đến thời gian thực hiện.',
 'Sắp tới': 'Hoạt động chưa mở cổng tiếp nhận báo cáo / chưa đến ngày bắt đầu.',
 'BB': 'Kế hoạch bắt buộc: 100% các chi đoàn trực thuộc phải tham gia và gửi báo cáo.',
 'Bắt buộc': 'Kế hoạch bắt buộc: 100% các chi đoàn trực thuộc phải tham gia và gửi báo cáo.',
 'LCĐ giao': 'Kế hoạch do Liên chi đoàn phát động và giao chỉ tiêu xuống chi đoàn.',
 'Tự tổ chức': 'Hoạt động do chi đoàn tự chủ động tổ chức để tích lũy điểm tiêu chí KPI.'
};

/* ===================== THÀNH PHẦN GIAO DIỆN ===================== */
const isReadOnly = () => Boolean(typeof auth !== 'undefined' && auth.currentUser && auth.currentUser.role === 'bbt');

const UI_SVG = {
 menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
 search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
 bell: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
 grid: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>',
 calendar: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
 check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
 chart: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
 users: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
 file: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>',
 shield: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
 user: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
 award: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
 layers: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
 clock: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
};

const NAV_ICON_MAP = {
 tongquan: 'grid',
 hoatdong: 'calendar',
 khct: 'calendar',
 matran: 'layers',
 duyet: 'check',
 sosanh: 'chart',
 bch: 'users',
 sinhhoat: 'clock',
 nhansu: 'users',
 nhiemvu: 'check',
 tuchuc: 'award',
 kpi: 'chart',
 excel: 'file',
 tongket: 'award',
 users: 'shield',
 me: 'user'
};

function navIconSvg(page) {
 const k = NAV_ICON_MAP[page] || 'file';
 return `<span class="nav-ico" aria-hidden="true">${UI_SVG[k] || UI_SVG.file}</span>`;
}

function renderEmptyState({ title = 'Chưa có dữ liệu', desc = 'Không tìm thấy bản ghi phù hợp trong phạm vi hiện tại.', actionHtml = '' } = {}) {
 return `<div class="cds-empty">
  <div class="cds-empty-ico" aria-hidden="true">${UI_SVG.layers}</div>
  <h3>${esc(title)}</h3>
  <p>${esc(desc)}</p>
  ${actionHtml ? `<div class="cds-empty-act">${actionHtml}</div>` : ''}
 </div>`;
}

function renderForbidden403({ title = '403 · Không có quyền truy cập', desc = 'Tài khoản hiện tại không đủ quyền mở trang này. Liên hệ Quản trị viên nếu cần cấp quyền.' } = {}) {
 return `<div class="card cds-status-page">
  <span class="pill p-crit" style="margin-bottom:10px">403 · Từ chối truy cập</span>
  <h2>${esc(title)}</h2>
  <p class="sub">${esc(desc)}</p>
  <div><button class="b-p" onclick="go('tongquan')" type="button">Quay lại Trang chủ</button></div>
 </div>`;
}

function renderNotFound404() {
 return `<div class="card cds-status-page">
  <span class="pill p-warn" style="margin-bottom:10px">404 · Không tìm thấy trang</span>
  <h2>Đường dẫn không tồn tại</h2>
  <p class="sub">Chức năng hoặc đường dẫn bạn mở không nằm trong Sổ tay Liên chi đoàn KHUD V1.</p>
  <div><button class="b-p" onclick="go('tongquan')" type="button">Về Tổng quan</button></div>
 </div>`;
}

const tip=(txt)=>' data-tip="'+esc(txt)+'"';
const tile=(lbl,val,foot='',opts={})=>{
 const toneCls = opts && opts.tone ? ' is-' + opts.tone : '';
 return `<div class="tile${toneCls}"><div class="lbl">${lbl}</div><div class="val">${val}</div><div class="foot">${foot}</div></div>`;
};

/** Tạo pill có tooltip tự động giải thích ý nghĩa trạng thái */
function pill(t,c,customTip){
 const tipText = customTip || (STATUS_DESC[t] ? `${t}: ${STATUS_DESC[t]}` : '');
 return `<span class="pill ${c}"${tipText ? tip(tipText) : ''}>${t}</span>`;
}

const pillXL=xl=>pill(xl[1],xl[2],`Xếp loại ${xl[1]} (thang điểm: Xuất sắc ≥90 · Tốt ≥80 · Khá ≥65 · Trung bình ≥50 · Yếu <50)`);

const ST={
 ok:['Đã duyệt','p-good','Minh chứng hợp lệ, điểm KPI đã được cộng chính thức.'],
 wait:['Chờ duyệt','p-warn','Hồ sơ đang đợi Ban Chấp hành LCĐ kiểm tra duyệt minh chứng.'],
 no:['Trả lại','p-crit','Minh chứng chưa đạt, cần bổ sung nộp lại để được xét điểm.']
};
const pillST=s=>{const item=ST[s]||ST.wait;return pill(item[0],item[1],item[0]+': '+item[2])};

const seqCell=ty=>ty>=100?'var(--seq-5)':ty>=80?'var(--seq-4)':ty>=55?'var(--seq-3)':ty>=25?'var(--seq-2)':ty>0?'var(--seq-1)':'var(--seq-0)';
const seqInk=ty=>ty>=80?'#fff':'var(--sec)';

/** Dãy thanh ngang xếp hạng (1 chuỗi số liệu → 1 màu). */
function rankBars(items,{max,suffix='',color='var(--s1)'}={}){
 const m=max||Math.max(...items.map(i=>i.v),1);
 return `<div class="bars">${items.map(i=>`<div class="barrow">
  <span${tip(i.tip||i.l)}>${esc(i.l)}</span>
  <span class="track"><i style="width:${Math.max(1,i.v/m*100)}%;background:${i.c||color}"${tip(i.tip||i.l+': '+i.v+suffix)}></i></span>
  <span class="v">${i.v}${suffix}</span></div>`).join('')}</div>`;
}

/** Thanh chồng theo 5 tiêu chí */
function stackRow(nhan,chiTiet,tong,tenDay){
 return `<div class="barrow" style="grid-template-columns:minmax(78px,auto) 1fr minmax(34px,auto)">
  <span>${esc(nhan)}</span>
  <span class="stack">${chiTiet.map(x=>`<i style="width:${x.diem}%;background:${x.c}"${tip((tenDay||nhan)+' · '+x.ten+': '+x.diem+'/'+x.max+' điểm')}>${x.diem>=8?Math.round(x.diem):''}</i>`).join('')}</span>
  <span class="v">${tong}</span></div>`;
}
const lgdOf=arr=>`<div class="lgd">${arr.map(c=>`<span><b style="background:${c.c}"></b>${c.ten}</span>`).join('')}</div>`;
const lgdCRIT=()=>`<div class="lgd">${CRIT.map(c=>`<span><b style="background:${c.c}"></b>${c.ten}</span>`).join('')}</div>`;

/** Biểu đồ đường: lượt tham gia theo tháng. */
function lineChart(series,{w=640,h=210}={}){
 const pl=42,pr=14,pt=14,pb=28,iw=w-pl-pr,ih=h-pt-pb;
 const all=series.flatMap(s=>s.v);
 const mx=Math.max(10,Math.ceil(Math.max(...all)/50)*50);
 const X=i=>pl+(series[0].v.length===1?iw/2:i*iw/(series[0].v.length-1));
 const Y=v=>pt+ih-v/mx*ih;
 const ticks=[0,.25,.5,.75,1].map(t=>Math.round(mx*t));
 return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="display:block;height:auto;overflow:visible" role="img" aria-label="Lượt tham gia theo tháng">
 ${ticks.map(t=>`<line x1="${pl}" x2="${w-pr}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--grid)" stroke-width="1"/>
   <text x="${pl-8}" y="${Y(t)+4}" text-anchor="end" font-size="10.5" fill="var(--muted)">${t}</text>`).join('')}
 <line x1="${pl}" x2="${w-pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--axis)" stroke-width="1"/>
 ${thangNhan.map((t,i)=>`<text x="${X(i)}" y="${h-9}" text-anchor="middle" font-size="10.5" fill="var(--muted)">${t}</text>`).join('')}
 ${series.map(s=>`<path d="${s.v.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(' ')} L${X(s.v.length-1)} ${Y(0)} L${X(0)} ${Y(0)} Z" fill="${s.c}" opacity=".10"/>
  <path d="${s.v.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(' ')}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round"/>
  ${s.v.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="${i===s.v.length-1?5:4}" fill="${s.c}" stroke="var(--surface)" stroke-width="2"${tip(s.n+' · tháng '+thangNhan[i].slice(1)+': '+v+' lượt')}/>`).join('')}
  <text x="${X(s.v.length-1)}" y="${Y(s.v[s.v.length-1])-12}" text-anchor="end" font-size="11.5" font-weight="700" fill="${s.c}">${s.v[s.v.length-1]}</text>`).join('')}
 </svg>`;
}

/* ===================== HỆ THỐNG THÔNG BÁO & NHẮC VIỆC ===================== */
function layThongBao(){
 const list=[];
 if(state.role==='cd'){
  const c=CD(state.cdId);
  // 1. Hồ sơ bị trả lại cần sửa ngay
  const biTraLai=DB.bc.filter(b=>b.cdId===c.id&&b.status==='no');
  biTraLai.forEach(b=>{
   const k=KH(b.khId);
   list.push({
    loai:'crit',icon:'🔴',
    tieuDe:`Hồ sơ "${k.ma}" bị trả lại`,
    noiDung:b.nx||'Minh chứng chưa đạt yêu cầu, đề nghị bổ sung nộp lại.',
    time:`Nộp ngày ${dmy(b.ngayNop)}`,
    action:()=>formBC(b.khId),
    btnText:'Sửa & nộp lại'
   });
  });
  // 2. Kế hoạch LCĐ giao sắp đến hạn hoặc quá hạn chưa nộp
  const giao=DB.kh.filter(k=>k.chiTieu&&k.batDau<=TODAY);
  giao.forEach(k=>{
   const b=bcOf(k.id,c.id);
   if(!b){
    const tre=k.hanChot<TODAY;
    const sapHet=!tre && k.hanChot<=dayAdd(TODAY,7);
    if(tre){
     list.push({
      loai:'crit',icon:'⏰',
      tieuDe:`Quá hạn: ${k.ma} · ${k.ten}`,
      noiDung:`Hạn chót là ${dmy(k.hanChot)}. Nộp muộn sẽ bị trừ 20% điểm KPI.`,
      time:`Hạn ${dmy(k.hanChot)}`,
      action:()=>formBC(k.id),
      btnText:'Nộp ngay'
     });
    }else if(sapHet){
     list.push({
      loai:'warn',icon:'⚠️',
      tieuDe:`Sắp hết hạn: ${k.ma} · ${k.ten}`,
      noiDung:`Chỉ tiêu ${chiTieuSo(k,c)} lượt. Còn ít ngày trước hạn chót ${dmy(k.hanChot)}.`,
      time:`Hạn ${dmy(k.hanChot)}`,
      action:()=>formBC(k.id),
      btnText:'Nộp báo cáo'
     });
    }
   }
  });
  // 3. Hồ sơ đang chờ duyệt
  const choDuyet=DB.bc.filter(b=>b.cdId===c.id&&b.status==='wait').length+DB.hd.filter(h=>h.cdId===c.id&&h.status==='wait').length;
  if(choDuyet>0){
   list.push({
    loai:'info',icon:'⏳',
    tieuDe:`${choDuyet} hồ sơ đang chờ LCĐ duyệt`,
    noiDung:'BCH LCĐ đang thẩm định minh chứng để công nhận điểm KPI.',
    time:'Đang xử lý',
    action:()=>go('nhiemvu'),
    btnText:'Xem hồ sơ'
   });
  }
  // 4. Kế hoạch mới triển khai
  const moi=DB.kh.filter(k=>k.chiTieu&&k.batDau<=TODAY&&k.batDau>=dayAdd(TODAY,-14));
  moi.slice(0,2).forEach(k=>{
   list.push({
    loai:'info',icon:'📢',
    tieuDe:`Kế hoạch mới: ${k.ma} · ${k.ten}`,
    noiDung:`Chỉ tiêu ${chiTieuSo(k,c)} lượt. Hạn chót ${dmy(k.hanChot)}.`,
    time:`Bắt đầu ${dmy(k.batDau)}`,
    action:()=>go('nhiemvu'),
    btnText:'Xem chi tiết'
   });
  });
 } else {
  // Với BCH Liên chi đoàn
  // 1. Hồ sơ chờ LCĐ duyệt
  const cho=DB.bc.filter(b=>b.status==='wait').length+DB.hd.filter(h=>h.status==='wait').length;
  if(cho>0){
   list.push({
    loai:'warn',icon:'📥',
    tieuDe:`Có ${cho} hồ sơ đang chờ LCĐ duyệt`,
    noiDung:'Các chi đoàn đã gửi báo cáo và minh chứng, cần kiểm tra để chốt điểm KPI.',
    time:'Cần xử lý',
    action:()=>go('duyet'),
    btnText:'Vào duyệt ngay'
   });
  }
  // 2. Mốc công tác quá hạn hoặc đến hạn trong 7 ngày
  const mocs=mocDenHan(7);
  mocs.slice(0,3).forEach(({k,m})=>{
   const tre=m.han<TODAY;
   list.push({
    loai:tre?'crit':'warn',icon:tre?'🚨':'⏰',
    tieuDe:`${tre?'Quá hạn':'Sắp đến hạn'}: ${m.ten}`,
    noiDung:`Thuộc ${k.ma} · ${k.ten} (Phụ trách: ${m.nsId&&UV(m.nsId)?UV(m.nsId).ten:'Chưa phân công'})`,
    time:`Hạn ${dmy(m.han)}`,
    action:()=>go('khct',{khId:k.id}),
    btnText:'Mở mốc'
   });
  });
  // 3. Chi đoàn trễ hạn kế hoạch bắt buộc
  const treHen=DB.kh.filter(k=>k.chiTieu&&k.batBuoc&&k.hanChot<TODAY).flatMap(k=>DB.cd.filter(c=>!bcOf(k.id,c.id)).map(c=>({k,c})));
  if(treHen.length>0){
   list.push({
    loai:'crit',icon:'⚠️',
    tieuDe:`${treHen.length} lượt chi đoàn nợ việc bắt buộc`,
    noiDung:`Các chi đoàn chưa nộp báo cáo cho kế hoạch đã hết hạn.`,
    time:`Hạn đã qua`,
    action:()=>go('hoatdong'),
    btnText:'Xem chi tiết'
   });
  }
 }
 return list;
}



/** Hộp thoại cập nhật link nhanh */
function moSuaLink({tieuDe='Cập nhật link', url='', onSave}){
 if(isReadOnly()){
  alert('Tài khoản Ban Biên tập / Giám sát chỉ có quyền xem.');
  return;
 }
 const cur = (url && url !== '(chưa có)' && url !== '–') ? url : '';
 dlgBody.innerHTML = `<h2>Cập nhật liên kết minh chứng</h2>
 <p class="sub">${esc(tieuDe)}</p>
 <div id="suaLinkForm">
  <div class="f">
   <label for="m_link_input">Đường dẫn liên kết (Google Drive / OneDrive / Ảnh / Web)</label>
   <input id="m_link_input" name="m_link_input" value="${esc(cur)}" placeholder="https://drive.google.com/drive/folders/…">
   <span class="t2">Bắt buộc bật quyền: <i>"Bất kỳ ai có đường liên kết đều có thể xem"</i>. Để trống nếu muốn gỡ liên kết.</span>
  </div>
  <div class="row" style="margin-bottom:12px;gap:8px">
   <button type="button" class="b-s" id="m_test_link">Thử mở link kiểm tra</button>
  </div>
  <div class="row">
   <button type="button" id="huy">Huỷ</button>
   <button type="button" class="b-p end" id="luu">Lưu link</button>
  </div>
 </div>`;
 dlg.showModal();
 dlgBody.querySelector('#huy').onclick = () => dlg.close();
 dlgBody.querySelector('#m_test_link').onclick = () => {
  const v = dlgBody.querySelector('#m_link_input').value.trim();
  if(!v) return VF.showFormBanner(dlgBody, 'Vui lòng nhập hoặc dán link trước khi thử mở.', 'err');
  const errUrl = VF.vSafeUrlOptional(chuanHoaLink(v), 'Liên kết');
  if(errUrl) return VF.applyFieldErrors('#suaLinkForm', { m_link_input: errUrl });
  VF.clearFormErrors('#suaLinkForm');
  const full = chuanHoaLink(v);
  window.open(full, '_blank', 'noopener,noreferrer');
 };
 const btnSave = dlgBody.querySelector('#luu');
 btnSave.onclick = async () => {
  const raw = dlgBody.querySelector('#m_link_input').value.trim();
  const normalized = raw ? chuanHoaLink(raw) : '';
  const urlErr = normalized ? VF.vSafeUrlOptional(normalized, 'Đường dẫn liên kết') : '';
  if (!VF.applyFieldErrors('#suaLinkForm', { m_link_input: urlErr })) return;
  const res = await VF.runGuardedAction(btnSave, async () => {
   await onSave(normalized);
   dlg.close();
   if (typeof auth !== 'undefined' && auth.hienToast) auth.hienToast('Đã lưu liên kết minh chứng');
   render();
  }, { form: '#suaLinkForm', loadingText: 'Đang lưu...' });
  if (!res.ok && res.error && res.error.message && typeof alert === 'function' && !dlgBody.querySelector('.form-err-banner')) {
   VF.showFormBanner('#suaLinkForm', res.error.message, res.error.uncertain ? 'warn' : 'err');
  }
 };
}

/** Đổi trạng thái báo cáo chi đoàn (ok / wait / no) */
async function doiTrangThaiBC(id, newSt){
 if(typeof auth !== 'undefined'){
  if(isReadOnly() || !auth.currentUser || auth.currentUser.role === 'cd' || !auth.coQuyen('duyet_bc')){
   alert('Bạn không có quyền duyệt báo cáo.');
   render();
   return;
  }
 }
 if(typeof navigator !== 'undefined' && navigator.onLine === false){
  const msg = VF.classifyWriteError(new Error('offline'), { offlineBeforeSend: true }).message;
  if(typeof auth !== 'undefined' && auth.hienToast) auth.hienToast(msg, 'err');
  else alert(msg);
  return;
 }
 const b = DB.bc.find(x => x.id === id);
 if(!b) return;
 let nextNx = b.nx;
 if(newSt === 'no'){
  const lyDo = prompt('Nhập nhận xét / lý do trả lại để chi đoàn sửa bổ sung:', b.nx || 'Minh chứng chưa đủ, đề nghị bổ sung ảnh hoạt động và danh sách ký tên.');
  if(lyDo === null) { render(); return; }
  nextNx = lyDo.trim() || 'Minh chứng chưa đạt yêu cầu, đề nghị bổ sung nộp lại.';
 } else if(newSt === 'ok') {
  nextNx = '';
 }
 const res = await VF.runGuardedAction(null, async () => {
  await dataApi.luuBC({ ...b, status: newSt, nx: nextNx }, { isUpdate: true });
  b.status = newSt;
  b.nx = nextNx;
 }, { busyKey: 'bc_' + id, idempotent: true });
 if(res.ok){
  if(typeof auth !== 'undefined' && auth.hienToast) auth.hienToast(newSt === 'ok' ? 'Đã duyệt báo cáo' : newSt === 'no' ? 'Đã trả lại báo cáo' : 'Đã chuyển về chờ duyệt');
 } else if(res.error){
  alert(res.error.message);
 }
 render();
}

/** Đổi trạng thái hoạt động tự tổ chức (ok / wait / no) */
async function doiTrangThaiHD(id, newSt){
 if(typeof auth !== 'undefined'){
  if(isReadOnly() || !auth.currentUser || auth.currentUser.role === 'cd' || !auth.coQuyen('duyet_bc')){
   alert('Bạn không có quyền duyệt hoạt động.');
   render();
   return;
  }
 }
 if(typeof navigator !== 'undefined' && navigator.onLine === false){
  const msg = VF.classifyWriteError(new Error('offline'), { offlineBeforeSend: true }).message;
  if(typeof auth !== 'undefined' && auth.hienToast) auth.hienToast(msg, 'err');
  else alert(msg);
  return;
 }
 const h = DB.hd.find(x => x.id === id);
 if(!h) return;
 const res = await VF.runGuardedAction(null, async () => {
  await dataApi.luuHD({ ...h, status: newSt }, { isUpdate: true });
  h.status = newSt;
 }, { busyKey: 'hd_' + id, idempotent: true });
 if(res.ok){
  if(typeof auth !== 'undefined' && auth.hienToast) auth.hienToast(newSt === 'ok' ? 'Đã duyệt hoạt động' : newSt === 'no' ? 'Đã trả lại hoạt động' : 'Đã chuyển chờ duyệt');
 } else if(res.error){
  alert(res.error.message);
 }
 render();
}

/** Đổi tiến độ đầu việc timeline (chua / dang / xong) */
async function doiTienDoKH(id, newTd){
 if(typeof auth !== 'undefined'){
  if(isReadOnly() || !auth.currentUser || auth.currentUser.role === 'cd' || !auth.coQuyen('ql_kh')){
   alert('Bạn không có quyền cập nhật tiến độ công tác LCĐ.');
   render();
   return;
  }
 }
 if(typeof navigator !== 'undefined' && navigator.onLine === false){
  const msg = VF.classifyWriteError(new Error('offline'), { offlineBeforeSend: true }).message;
  if(typeof auth !== 'undefined' && auth.hienToast) auth.hienToast(msg, 'err');
  else alert(msg);
  return;
 }
 const k = KH(id);
 if(!k) return;
 const res = await VF.runGuardedAction(null, async () => {
  await dataApi.luuKH({ ...k, tienDo: newTd }, { isUpdate: true });
  k.tienDo = newTd;
 }, { busyKey: 'kh_' + id, idempotent: true });
 if(res.ok){
  if(typeof auth !== 'undefined' && auth.hienToast) auth.hienToast('Đã cập nhật tiến độ công tác');
 } else if(res.error){
  alert(res.error.message);
 }
 render();
}

/** Modal Quản lý dữ liệu thật, xuất/nhập người dùng & chuyển tệp IndexedDB cũ */
function formQuanLyDuLieu(){
 const ro = isReadOnly();
 dlg.classList.add('dlg-wide');
 dlgBody.innerHTML = `<h2>Quản lý dữ liệu & Đồng bộ máy chủ</h2>
 <p class="sub">Toàn bộ dữ liệu nghiệp vụ được lưu tập trung trên PostgreSQL &amp; Storage dùng chung có kiểm soát quyền RLS.</p>
 ${ro ? `<div class="note warn" style="margin-bottom:12px">Tài khoản <b>Ban Biên tập / Giám sát</b> đang ở chế độ chỉ đọc: chỉ hỗ trợ xuất file tham khảo, không ghi đè dữ liệu lên máy chủ.</div>` : ''}

 <div class="mgmt-grid">
  <div class="mgmt-card is-recommended">
   <div class="mgmt-card-info">
    <h4>1. Nhập / Xuất Excel từ Template chuẩn</h4>
    <p>Tải mẫu chuẩn trong thư mục <code>templates/</code>, kiểm tra trước (Dry-run) dữ liệu hợp lệ/trùng/lỗi và đối soát theo lô khi nhập.</p>
   </div>
   <button type="button" class="b-p" onclick="dlg.close();dlg.classList.remove('dlg-wide');go('excel')" style="white-space:nowrap">Mở trang Excel →</button>
  </div>

  <div class="mgmt-card">
   <div class="mgmt-card-info">
    <h4>2. Xuất dữ liệu người dùng (.json)</h4>
    <p>Xuất bản dữ liệu nghiệp vụ thuộc phạm vi tài khoản ra file JSON (không kèm mật khẩu/secrets). <b>Lưu ý:</b> đây không phải bản backup vận hành toàn hệ thống.</p>
   </div>
   <button type="button" class="b-s" onclick="xuatBackupJSON()" style="white-space:nowrap">Xuất file JSON</button>
  </div>

  ${ro ? '' : `
  <div class="mgmt-card">
   <div class="mgmt-card-info">
    <h4>3. Phục hồi dữ liệu từ file JSON lên máy chủ</h4>
    <p>Đọc file <code>.json</code> đã xuất, tự động lập bảng ánh xạ ID cũ→mới và ghi trực tiếp vào cơ sở dữ liệu Supabase (kiểm tra quyền theo vai trò).</p>
   </div>
   <label class="b-s" id="lblRestoreJson" style="white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center">
    <span id="txtRestoreJson">Nạp file JSON</span> <input type="file" id="restoreFile" accept=".json" style="display:none">
   </label>
  </div>

  <div class="mgmt-card">
   <div class="mgmt-card-info">
    <h4>4. Chuyển tệp cũ từ IndexedDB lên Supabase Storage</h4>
    <p>Quét tệp đính kèm còn nằm trong bộ nhớ trình duyệt trên máy này, tải lên bucket dùng chung và đối soát dung lượng + SHA-256 (không tự xoá bản cũ).</p>
   </div>
   <button type="button" class="b-s" id="btnMigrateIdb" style="white-space:nowrap">Quét &amp; chuyển tệp</button>
  </div>`}
 </div>

 <div class="note" style="margin-top:12px">
  <b>Lưu ý vận hành:</b> Để làm sạch dữ liệu mẫu hoặc khôi phục snapshot PostgreSQL/Storage ở mức hệ thống, vui lòng thao tác qua SQL migration hoặc bộ công cụ <code>scripts/backup/</code> theo hướng dẫn trong <code>docs/BACKUP_AND_RESTORE_RUNBOOK.md</code>.
 </div>

 <div class="row" style="margin-top:14px">
  <button type="button" class="b-p end" onclick="dlg.close();dlg.classList.remove('dlg-wide')">Đóng</button>
 </div>`;

 dlg.showModal();

 const btnMigrate = dlgBody.querySelector('#btnMigrateIdb');
 if (btnMigrate) {
  btnMigrate.onclick = () => moCongCuChuyenTepCu();
 }

 const rFile = dlgBody.querySelector('#restoreFile');
 const txtRestore = dlgBody.querySelector('#txtRestoreJson');
 if(rFile){
  rFile.addEventListener('change', async e => {
   const file = e.target.files[0];
   if(!file) return;
   if (txtRestore) txtRestore.textContent = 'Đang ghi máy chủ...';
   rFile.disabled = true;
   try {
    const res = await nhapBackupJSON(file);
    const s = res && res.summary ? res.summary : {};
    alert(`Đã phục hồi lên máy chủ thành công (CĐ: ${s.cd||0}, NS: ${s.ns||0}, KH: ${s.kh||0}, BC: ${s.bc||0}, HĐ: ${s.hd||0}, ĐV: ${s.dv||0}).`);
    dlg.close();
    dlg.classList.remove('dlg-wide');
    render();
   } catch(err) {
    alert('Lỗi phục hồi lên máy chủ: ' + (err.message || err));
   } finally {
    rFile.disabled = false;
    rFile.value = '';
    if (txtRestore) txtRestore.textContent = 'Nạp file JSON';
   }
  });
 }
}

/** Trình hướng dẫn chuyển tệp đính kèm cũ từ IndexedDB trên trình duyệt hiện tại lên Supabase Storage */
async function moCongCuChuyenTepCu() {
 if (typeof storageApi === 'undefined') {
  alert('Chưa tải module Supabase Storage.');
  return;
 }
 dlg.classList.add('dlg-wide');
 dlgBody.innerHTML = `<h2>☁️ Chuyển tệp cũ từ IndexedDB lên Supabase Storage</h2>
 <p class="sub">Đang quét bộ nhớ IndexedDB (<code>lcdkhud-tep</code>) trên trình duyệt này...</p>`;
 if (!dlg.open) dlg.showModal();

 try {
  const pv = await storageApi.previewLegacyIndexedDB();
  const rowsHtml = pv.items.length
   ? `<div class="scroll" style="max-height:240px;margin:10px 0"><table>
      <thead><tr><th>Tệp</th><th>Buổi sinh hoạt</th><th class="n">Dung lượng</th><th>SHA-256 (rút gọn)</th><th>Trạng thái</th></tr></thead>
      <tbody>${pv.items.map(it => `<tr>
       <td><b>${esc(it.ten)}</b></td>
       <td class="t2">${esc(it.hopTen)}</td>
       <td class="n t2">${coTep(it.co)}</td>
       <td class="t2" style="font-family:monospace;font-size:11px">${it.checksum ? esc(it.checksum.slice(0, 12)) + '…' : '–'}</td>
       <td>${it.status === 'migrated' ? pill('Đã trên Storage', 'p-good') : it.status === 'pending' ? pill('Chờ chuyển', 'p-warn') : pill('Chưa khớp DB', 'p-mute')}</td>
      </tr>`).join('')}</tbody></table></div>`
   : '<div class="empty" style="padding:18px">Không tìm thấy tệp nào còn lưu trong IndexedDB trên trình duyệt này.</div>';

  dlgBody.innerHTML = `<h2>☁️ Chuyển tệp cũ từ IndexedDB lên Supabase Storage</h2>
  <p class="sub">Tìm thấy <b>${pv.items.length}</b> mục (${coTep(pv.totalSize)}) · Cần chuyển: <b>${pv.pendingCount}</b> tệp.</p>
  <div class="note">
   Quá trình sẽ tải lên bucket private <code>lcdkhud-files</code>, cập nhật metadata <code>storage_path</code> và đối soát dung lượng + mã băm SHA-256.
   Bản cũ trong IndexedDB được giữ nguyên để đối chiếu an toàn. <b>Lưu ý:</b> Tệp lưu trên máy/trình duyệt khác không thể lấy tự động từ đây — cần thao tác trên đúng máy đã tải tệp lên trước đó.
  </div>
  ${rowsHtml}
  <div id="mig_log"></div>
  <div class="row" style="margin-top:12px">
   <button type="button" id="huy_mig">Đóng</button>
   ${pv.pendingCount > 0 ? '<button type="button" class="b-p end" id="btn_run_mig">Tải lên &amp; Đối soát ngay</button>' : ''}
  </div>`;

  dlgBody.querySelector('#huy_mig').onclick = () => { dlg.close(); dlg.classList.remove('dlg-wide'); render(); };
  const btnRun = dlgBody.querySelector('#btn_run_mig');
  if (btnRun) {
   btnRun.onclick = async () => {
    btnRun.disabled = true;
    btnRun.textContent = 'Đang chuyển & đối soát...';
    const rep = await storageApi.migrateLegacyIndexedDB();
    const logEl = dlgBody.querySelector('#mig_log');
    if (logEl) {
     logEl.innerHTML = `<div class="note" style="border-left-color:${rep.failed ? 'var(--crit)' : 'var(--good)'}">
      <b>Kết quả đối soát chuyển tệp:</b> Tổng cần chuyển ${rep.total} · Đã tải lên ${rep.uploaded} · Xác minh SHA-256/dung lượng thành công <b>${rep.verified}</b> (${coTep(rep.totalBytes)}) · Bỏ qua ${rep.skipped} · Lỗi ${rep.failed}.
      ${rep.errors.length ? '<br><span style="color:var(--crit)">' + rep.errors.map(esc).join('<br>') + '</span>' : ''}
     </div>`;
    }
    btnRun.textContent = 'Hoàn tất đối soát';
    render();
   };
  }
 } catch (err) {
  dlgBody.innerHTML = `<h2>☁️ Lỗi quét tệp IndexedDB</h2>
  <p class="sub">${esc(err.message || err)}</p>
  <div class="row"><button type="button" class="b-p end" id="dong_mig_err">Đóng</button></div>`;
  dlgBody.querySelector('#dong_mig_err').onclick = () => { dlg.close(); dlg.classList.remove('dlg-wide'); };
 }
}

/** Render thanh Topbar tiện ích với thiết kế gọn gàng, tinh tế */
function timKiemNhanhHtml(q) {
 const kw = String(q || '').trim().toLowerCase();
 if (!kw) return '';
 const items = [];
 const push = (type, label, sub, page, extra) => {
  if (items.length >= 8) return;
  items.push({ type, label, sub, page, extra: extra || {} });
 };
 const allowLcd = state.role === 'lcd';
 if (allowLcd) {
  DB.cd.filter(c => (c.ten + ' ' + c.ma).toLowerCase().includes(kw)).slice(0, 3)
   .forEach(c => push('Chi đoàn', `${c.ma} · ${c.ten}`, `${c.siSo || 0} đoàn viên`, 'tongquan', { role: 'cd', cdId: c.id }));
 }
 DB.kh.filter(k => (k.ten + ' ' + k.ma).toLowerCase().includes(kw)).slice(0, 3)
  .forEach(k => push('Kế hoạch', `${k.ma} · ${k.ten}`, `Hạn ${dmy(k.hanChot)}`, allowLcd ? 'khct' : 'nhiemvu', allowLcd ? { khId: k.id } : {}));
 if (allowLcd) {
  DB.ns.filter(u => (u.ten + ' ' + u.chuc + ' ' + (u.email || '')).toLowerCase().includes(kw)).slice(0, 2)
   .forEach(u => push('BCH LCĐ', u.ten, u.chuc || 'Ủy viên BCH', 'bch', {}));
 }
 const dvPool = state.role === 'cd' ? DB.dv.filter(d => d.cdId === state.cdId) : DB.dv;
 dvPool.filter(d => (d.ten + ' ' + (d.mssv || '')).toLowerCase().includes(kw)).slice(0, 3)
  .forEach(d => push('Đoàn viên', d.ten, `${d.mssv || ''} · ${CD(d.cdId).ma || ''}`, 'nhansu', { q: d.ten }));
 if (!items.length) return '<div class="search-empty">Không tìm thấy kết quả phù hợp trong phạm vi được xem.</div>';
 return items.map((it, idx) => `
  <button type="button" class="search-hit" data-search-idx="${idx}">
   <span class="pill p-xs">${esc(it.type)}</span>
   <span class="search-hit-main"><b>${esc(it.label)}</b><span>${esc(it.sub)}</span></span>
  </button>`).join('');
}

function layKetQuaTimKiemNhanh(q) {
 const kw = String(q || '').trim().toLowerCase();
 if (!kw) return [];
 const items = [];
 const allowLcd = state.role === 'lcd';
 if (allowLcd) {
  DB.cd.filter(c => (c.ten + ' ' + c.ma).toLowerCase().includes(kw)).slice(0, 3)
   .forEach(c => items.push({ page: 'tongquan', extra: { role: 'cd', cdId: c.id } }));
 }
 DB.kh.filter(k => (k.ten + ' ' + k.ma).toLowerCase().includes(kw)).slice(0, 3)
  .forEach(k => items.push({ page: allowLcd ? 'khct' : 'nhiemvu', extra: allowLcd ? { khId: k.id } : {} }));
 if (allowLcd) {
  DB.ns.filter(u => (u.ten + ' ' + u.chuc + ' ' + (u.email || '')).toLowerCase().includes(kw)).slice(0, 2)
   .forEach(() => items.push({ page: 'bch', extra: {} }));
 }
 const dvPool = state.role === 'cd' ? DB.dv.filter(d => d.cdId === state.cdId) : DB.dv;
 dvPool.filter(d => (d.ten + ' ' + (d.mssv || '')).toLowerCase().includes(kw)).slice(0, 3)
  .forEach(d => items.push({ page: 'nhansu', extra: { q: d.ten } }));
 return items.slice(0, 8);
}

function topBarHtml(){
 const tb=layThongBao();
 const urgentCount=tb.filter(x=>x.loai==='crit'||x.loai==='warn').length;
 const roleName = state.role==='lcd' ? 'Ban Chấp hành Liên chi đoàn KHUD' : CD(state.cdId).ten;
 const curUser = typeof auth !== 'undefined' ? auth.currentUser : null;
 const isAdm = Boolean(curUser && curUser.role === 'admin');
 const ro = isReadOnly();
 const rInfo = curUser && typeof ROLE_INFO !== 'undefined' ? (ROLE_INFO[curUser.role] || {badge:'p-xs',icon:'U',ten:curUser.role}) : {badge:'p-xs',icon:'U',ten:'Người dùng'};
 const envBadge = window.APP_CONFIG && window.APP_CONFIG.IS_STAGING ? '<span class="pill p-warn">STAGING</span>' : '';

 return `<header class="topbar">
  <div class="topbar-left">
   <button type="button" class="topbar-burger" id="mobileMenuBtn" aria-label="Mở menu điều hướng">${UI_SVG.menu}</button>
   <div class="topbar-info">
    <span class="role-tag">${ro ? 'Giám sát · Chỉ đọc' : (state.role==='lcd' ? 'BCH LCĐ' : 'Chi đoàn')}</span>
    <b class="topbar-org">${esc(roleName)}</b>
    <span class="t2 topbar-date">· ${dmy(TODAY)}</span>
    ${envBadge}
   </div>
  </div>
  <div class="topbar-actions">
   <div class="topbar-search" id="globalSearchWrap">
    <span class="topbar-search-ico">${UI_SVG.search}</span>
    <input id="globalSearchInput" type="search" value="${esc(state.globalQ || '')}" placeholder="Tìm nhanh kế hoạch, đoàn viên…" autocomplete="off" aria-label="Tìm kiếm nhanh">
    <kbd class="topbar-kbd" aria-hidden="true">Ctrl K</kbd>
    <div class="search-dropdown${state.globalQ ? ' open' : ''}" id="globalSearchResults">${timKiemNhanhHtml(state.globalQ)}</div>
   </div>

   ${isAdm ? `
   <button class="topbar-btn btn-perm-shortcut" onclick="go('users')" type="button" title="Mở trang Quản trị tài khoản & Phân quyền">
    <b>Phân quyền User</b>
   </button>` : ''}

   <div style="position:relative">
    <button class="topbar-btn" id="utilToggle" type="button" title="Tiện ích & Hướng dẫn tra cứu">
     Tiện ích ▾
    </button>
    <div class="topbar-dropdown" id="utilDropdown">
     <div class="dropdown-item" onclick="formQuanLyDuLieu()">
      <div><b>Quản lý dữ liệu</b><p>${ro ? 'Xuất bản JSON tham khảo' : 'Khởi tạo data thật, sao lưu & phục hồi JSON'}</p></div>
     </div>
     <div class="dropdown-item" onclick="moHuongDanMinhChung()">
      <div><b>Hướng dẫn minh chứng</b><p>Quy chuẩn tài liệu, ảnh và danh sách</p></div>
     </div>
     <div class="dropdown-item" onclick="moYNgiaTrangThai()">
      <div><b>Ý nghĩa trạng thái</b><p>Tra cứu nhãn duyệt, tiến độ và cảnh báo</p></div>
     </div>
    </div>
   </div>

   <div style="position:relative">
    <button class="notif-btn" id="notifToggle" type="button" aria-label="Thông báo" title="Thông báo và việc nhắc nhở">
     ${UI_SVG.bell}${urgentCount?`<span class="notif-badge">${urgentCount}</span>`:''}
    </button>
    <div class="notif-dropdown" id="notifDropdown">
     <div class="notif-hdr">
      <span>Thông báo &amp; Việc cần nhớ</span>
      <span class="t2">${tb.length} mục</span>
     </div>
     <div class="notif-list">
      ${tb.length?tb.map((n,idx)=>`
       <div class="notif-item is-${n.loai}" data-notif-idx="${idx}">
        <div class="notif-body">
         <div class="notif-title"><span>${esc(n.tieuDe)}</span><span class="t2" style="font-size:11px">${n.time}</span></div>
         <div class="notif-desc">${esc(n.noiDung)}</div>
         <div style="margin-top:5px"><button class="b-s ${n.loai==='crit'?'b-no':n.loai==='warn'?'b-p':'b-s'}" type="button">${n.btnText||'Xử lý'}</button></div>
        </div>
       </div>`).join('')
      :'<div class="empty" style="padding:18px">Không có thông báo mới nào.</div>'}
     </div>
    </div>
   </div>

   ${curUser ? `
   <div style="position:relative">
    <button type="button" class="user-pill-btn" id="userProfileToggle" title="Tài khoản cá nhân: ${esc(curUser.ten)} (${esc(curUser.email || '')})">
     <span class="user-avatar-tiny">${esc((curUser.ten || 'U').slice(0,1).toUpperCase())}</span>
     <span class="user-name-top">${esc(curUser.ten)}</span>
     <span class="user-pill-arrow">▾</span>
    </button>
    <div class="user-dropdown-menu" id="userProfileDropdown">
     <div class="user-drop-hdr">
      <div class="user-avatar-lg">${esc((curUser.ten || 'U').slice(0,1).toUpperCase())}</div>
      <div style="min-width:0;flex:1">
       <b style="font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(curUser.ten)}</b>
       <div style="display:flex;align-items:center;gap:5px;margin-top:2px;flex-wrap:wrap">
        <span class="pill ${rInfo.badge}" style="font-size:9.5px;padding:1px 6px">${esc(rInfo.ten)}</span>
       </div>
       <span class="t2" style="font-size:11px;display:block;overflow:hidden;text-overflow:ellipsis">${esc(curUser.email || '')}</span>
      </div>
     </div>
     <div class="user-drop-body">
      <div class="user-drop-item" onclick="go('me')">
       <span>Hồ sơ cá nhân</span>
      </div>
      ${isAdm ? `
      <div class="user-drop-item" onclick="go('users')">
       <b>Quản trị tài khoản &amp; Phân quyền</b>
      </div>` : ''}
      <div class="user-drop-item" onclick="formDoiMatKhauCaNhan()">
       <span>Đổi mật khẩu cá nhân</span>
      </div>
      <div class="user-drop-item" onclick="formQuanLyDuLieu()">
       <span>Quản lý dữ liệu hệ thống</span>
      </div>
      <div class="user-drop-sep"></div>
      <div class="user-drop-item item-logout" onclick="auth.logout()">
       <b>Đăng xuất khỏi hệ thống</b>
      </div>
     </div>
    </div>
   </div>` : ''}
  </div>
 </header>`;
}

/** Modal hướng dẫn minh chứng chi tiết */
function moHuongDanMinhChung(){
 dlg.classList.add('dlg-wide');
 dlgBody.innerHTML=`<h2>📋 Hướng dẫn chuẩn bị minh chứng hợp lệ</h2>
 <p class="sub">Quy chuẩn thẩm định của Ban Chấp hành Liên chi đoàn Khoa các Khoa học Ứng dụng</p>
 <div class="guide-box">
  <h4>📁 1. Định dạng tài liệu được chấp nhận</h4>
  <ul>
   <li><b>Link Google Drive:</b> Bắt buộc phải bật quyền chia sẻ <i>"Bất kỳ ai có đường liên kết đều có thể xem"</i> (Viewer). Không đặt ở chế độ bị khóa / yêu cầu cấp quyền.</li>
   <li><b>File hình ảnh:</b> Định dạng .JPG, .PNG rõ nét, không bị nhòe vỡ chữ.</li>
   <li><b>File tài liệu:</b> File PDF, Word (.docx) hoặc Excel (.xlsx) danh sách điểm danh.</li>
  </ul>
 </div>
 <div class="guide-box">
  <h4>📸 2. Ba thành phần bắt buộc trong hồ sơ minh chứng</h4>
  <ul>
   <li><b>Danh sách sinh viên tham gia:</b> Có đầy đủ Họ tên, MSSV, Lớp và chữ ký xác nhận (hoặc dữ liệu xuất từ Google Form/Microsoft Form điểm danh chính thức).</li>
   <li><b>Hình ảnh hoạt động thực tế:</b> Tối thiểu 3–5 ảnh thể hiện toàn cảnh quy mô hoạt động, phông nền (backdrop/banner) sự kiện và sự hiện diện của đoàn viên chi đoàn.</li>
   <li><b>Biên bản / Kế hoạch:</b> Đối với Đại hội, Sinh hoạt chi đoàn chủ điểm hoặc Hoạt động tự tổ chức, bắt buộc có biên bản cuộc họp có chữ ký của Thư ký và Bí thư.</li>
  </ul>
 </div>
 <div class="guide-box" style="border-left:3px solid var(--crit)">
  <h4>⚠️ 3. Các lý do phổ biến khiến hồ sơ bị trả lại</h4>
  <ul>
   <li>Link Google Drive bị khóa quyền truy cập, người duyệt không mở xem được.</li>
   <li>Số lượng báo cáo lớn hơn số sinh viên có tên trong danh sách ký nhận thực tế.</li>
   <li>Chỉ có 1 ảnh đại diện hoặc ảnh tải trên mạng, không chứng minh được sinh viên chi đoàn tham gia.</li>
  </ul>
 </div>
 <div class="row" style="margin-top:14px">
  <button type="button" class="b-p end" onclick="dlg.close();dlg.classList.remove('dlg-wide')">Đã hiểu</button>
 </div>`;
 dlg.showModal();
}

/** Modal tra cứu nhanh ý nghĩa các nhãn trạng thái */
function moYNgiaTrangThai(){
 dlg.classList.add('dlg-wide');
 const entries = Object.entries(STATUS_DESC);
 dlgBody.innerHTML=`<h2>🏷️ Ý nghĩa các nhãn trạng thái</h2>
 <p class="sub">Giải thích các nhãn hiển thị trong hệ thống Sổ tay LCĐ</p>
 <div class="scroll" style="max-height:55vh">
  <table>
   <thead><tr><th style="width:140px">Nhãn</th><th>Giải thích ý nghĩa</th></tr></thead>
   <tbody>
    ${entries.map(([label,desc])=>`
     <tr>
      <td><b>${esc(label)}</b></td>
      <td class="t2" style="color:var(--sec)">${esc(desc)}</td>
     </tr>`).join('')}
   </tbody>
  </table>
 </div>
 <div class="row" style="margin-top:14px">
  <button type="button" class="b-p end" onclick="dlg.close();dlg.classList.remove('dlg-wide')">Đóng</button>
 </div>`;
 dlg.showModal();
}

/* ===================== ĐIỀU HƯỚNG ===================== */
const state={role:'lcd',cdId:1,page:'tongquan',khId:null,q:'',globalQ:'',cf:'all',df:'wait',metric:'kpi',a:1,b:4,todoTab:'all',userQ:'',userRoleFilter:'all',userStFilter:'all',userTab:'accounts',sortKH:'near'};
const MENU={
 lcd:[['','BCH Liên chi đoàn'],['tongquan','Tổng quan'],['hoatdong','Hoạt động triển khai'],['matran','Ma trận theo dõi'],['duyet','Duyệt hồ sơ'],['sosanh','So sánh chi đoàn'],
  ['','Con người'],['bch','Nhân sự & BCH LCĐ'],['sinhhoat','Sinh hoạt & điểm danh'],['nhansu','Nhân sự toàn khoa'],
  ['','Kết xuất'],['excel','Nhập / xuất Excel'],['tongket','Tổng kết năm học'],['href:summary/index.html','Báo cáo tổng kết 2025 – 2026'],
  ['','Tài khoản & Hệ thống'],['me','Hồ sơ cá nhân'],['users','Quản trị tài khoản']],
 cd:[['','BCH Chi đoàn'],['tongquan','Tổng quan chi đoàn'],['nhiemvu','Hoạt động được giao'],['tuchuc','Hoạt động tự tổ chức'],['kpi','KPI chi tiết'],['nhansu','Đoàn viên chi đoàn'],['excel','Nhập / xuất Excel'],
  ['','Báo cáo & Cá nhân'],['href:summary/index.html','Tổng kết năm học 2025 – 2026'],['me','Hồ sơ cá nhân']]
};
const LCD_ONLY_PAGES = new Set(['users','duyet','hoatdong','khct','bch','sinhhoat','sosanh','matran']);
const PAGES={};
let _renderSeq = 0;

function ensureMobileChrome() {
 let backdrop = document.getElementById('sideBackdrop');
 if (!backdrop) {
  backdrop = document.createElement('div');
  backdrop.id = 'sideBackdrop';
  backdrop.className = 'side-backdrop';
  backdrop.onclick = () => {
   const sideEl = document.querySelector('.side');
   if (sideEl) sideEl.classList.remove('open');
   backdrop.classList.remove('open');
  };
  document.body.appendChild(backdrop);
 }
 let bottomNav = document.getElementById('mobileBottomNav');
 if (!bottomNav) {
  bottomNav = document.createElement('nav');
  bottomNav.id = 'mobileBottomNav';
  bottomNav.className = 'mobile-bottom-nav';
  bottomNav.setAttribute('aria-label', 'Điều hướng nhanh trên di động');
  document.body.appendChild(bottomNav);
 }
 return { backdrop, bottomNav };
}

function closeMobileDrawer() {
 const sideEl = document.querySelector('.side');
 const backdrop = document.getElementById('sideBackdrop');
 if (sideEl && sideEl.classList) sideEl.classList.remove('open');
 if (backdrop && backdrop.classList) backdrop.classList.remove('open');
}

function openMobileDrawer() {
 ensureMobileChrome();
 const sideEl = document.querySelector('.side');
 const backdrop = document.getElementById('sideBackdrop');
 if (sideEl && sideEl.classList) sideEl.classList.add('open');
 if (backdrop && backdrop.classList) backdrop.classList.add('open');
}

function renderMobileBottomNav() {
 const { bottomNav } = ensureMobileChrome();
 if (!auth || !auth.isLoggedIn || !auth.isLoggedIn()) {
  if (bottomNav && bottomNav.style) bottomNav.style.display = 'none';
  if (bottomNav) bottomNav.innerHTML = '';
  return;
 }
 if (bottomNav && bottomNav.style) bottomNav.style.display = '';
 const items = state.role === 'cd'
  ? [['tongquan','Tổng quan'],['nhiemvu','Nhiệm vụ'],['tuchuc','Tự tổ chức'],['kpi','KPI'],['me','Cá nhân']]
  : [['tongquan','Tổng quan'],['hoatdong','Hoạt động'],['duyet','Duyệt'],['nhansu','Đoàn viên'],['me','Cá nhân']];
 if (bottomNav) {
  bottomNav.innerHTML = items.map(([p, label]) => `
   <a href="#${p}" data-go="${p}" class="mbn-item${state.page === p ? ' active' : ''}">
    ${navIconSvg(p)}
    <span>${label}</span>
   </a>`).join('');
 }
}

function go(p,extra){
 closeMobileDrawer();
 Object.assign(state,extra||{});
 state.page=p;
 render();
}

function render(){
 const seq = ++_renderSeq;
 if(typeof auth === 'undefined' || !auth){
  document.body.innerHTML = '<div style="padding:48px 20px;text-align:center;font-family:sans-serif;color:var(--crit,#ef4444)"><h2>LỖI BẢO MẬT HỆ THỐNG</h2><p>Không tìm thấy module xác thực (auth.js). Ứng dụng đã bị khóa để bảo vệ dữ liệu.</p></div>';
  return;
 }
 if(!auth.currentUser){
  document.body.classList.add('is-login-screen');
  closeMobileDrawer();
  const mb = document.getElementById('mobileBottomNav');
  if (mb) { mb.style.display = 'none'; mb.innerHTML = ''; }
  main.innerHTML = auth.renderTrangDangNhap ? auth.renderTrangDangNhap() : auth.renderLoginScreen();
  window.scrollTo(0,0);
  return;
 }
 document.body.classList.remove('is-login-screen');

 const curUser = auth.currentUser;
 const isAdm = curUser.role === 'admin';
 const isLcdOrAdm = curUser.role === 'admin' || curUser.role === 'lcd';
 const ro = isReadOnly();
 const roleBoxEl = document.querySelector('.rolebox');
 const sideUserSlot = document.getElementById('sideUserSlot');
 const stagingResetSlot = document.getElementById('stagingResetSlot');

 if (curUser.role === 'cd') {
  state.role = 'cd';
  state.cdId = curUser.cdId || (DB.cd && DB.cd[0] ? DB.cd[0].id : 1);
 } else if (curUser.role === 'bbt') {
  state.role = 'lcd';
 }

 if(curUser && roleBoxEl){
  const rInfo = typeof ROLE_INFO !== 'undefined' ? (ROLE_INFO[curUser.role] || {badge:'p-xs',icon:'U',ten:curUser.role}) : {badge:'p-xs',icon:'U',ten:curUser.role};
  const userCardHtml = `
  <div class="user-sidebar-card">
   <div class="user-avatar-wrap">
    <div class="user-avatar">${esc((curUser.ten || 'U').slice(0,1).toUpperCase())}</div>
    <div class="user-meta">
     <b class="user-name" title="${esc(curUser.ten)}">${esc(curUser.ten)}</b>
     <div style="margin-top:2px"><span class="pill ${rInfo.badge}" style="font-size:10px;padding:1px 6px">${esc(rInfo.ten)}</span></div>
     <span class="user-uname">${esc(curUser.email || '')}</span>
    </div>
   </div>
   <div class="user-actions">
    <button type="button" class="btn-u-action" onclick="go('me')" title="Hồ sơ cá nhân">Hồ sơ</button>
    <button type="button" class="btn-u-action btn-logout" onclick="auth.logout()" title="Đăng xuất khỏi hệ thống">Đăng xuất</button>
   </div>
  </div>`;

  if(sideUserSlot) sideUserSlot.innerHTML = userCardHtml;

  if(isLcdOrAdm){
   roleBoxEl.innerHTML = `
   <div class="side-role-switch">
    <span class="side-role-lbl">Góc nhìn làm việc</span>
    <div class="seg-switch" role="group" aria-label="Chuyển góc nhìn">
     <button type="button" class="seg-btn${state.role==='lcd'?' active':''}" data-switch-role="lcd">LCĐ KHUD</button>
     <button type="button" class="seg-btn${state.role==='cd'?' active':''}" data-switch-role="cd"${DB.cd.length?'':' disabled'}>Chi đoàn</button>
    </div>
    <label for="roleSel" class="sr-only">Chọn đơn vị góc nhìn</label>
    <select id="roleSel"></select>
   </div>`;
   const rSel = document.getElementById('roleSel');
   if(rSel){
    rSel.innerHTML=`<option value="lcd"${state.role==='lcd'?' selected':''}>BCH Liên chi đoàn</option>`+
     DB.cd.map(c=>`<option value="${c.id}"${state.role==='cd'&&state.cdId===c.id?' selected':''}>BCH ${esc(c.ma)}</option>`).join('');
    rSel.onchange = e => {
     const v = e.target.value;
     if(v==='lcd'){state.role='lcd';state.page='tongquan'}
     else{state.role='cd';state.cdId=+v;state.page='tongquan'}
     render();
    };
   }
  } else if (ro) {
   roleBoxEl.innerHTML = `
   <div class="side-role-switch">
    <span class="side-role-lbl">Phạm vi truy cập</span>
    <div class="user-cd-lock">
     <b style="color:#fff;display:block;font-size:12.5px">Ban Biên tập · Giám sát</b>
     <span style="color:var(--nav-ink-2);font-size:11px">Chế độ chỉ đọc toàn Liên chi đoàn</span>
    </div>
   </div>`;
  } else {
   const cdObj = CD(state.cdId);
   roleBoxEl.innerHTML = `
   <div class="side-role-switch">
    <span class="side-role-lbl">Chi đoàn phụ trách</span>
    <div class="user-cd-lock">
     <b style="color:#fff;display:block;font-size:12.5px">${esc(cdObj.ten || 'Chưa gán chi đoàn')}${cdObj.ma ? ` (${esc(cdObj.ma)})` : ''}</b>
    </div>
   </div>`;
  }
 }

 if(stagingResetSlot){
  const showStagingReset = Boolean(window.APP_CONFIG && window.APP_CONFIG.IS_STAGING && isAdm && typeof window.loadStagingSeed === 'function');
  if (showStagingReset) {
   stagingResetSlot.innerHTML = '<button id="stagingResetBtn" type="button" class="btn-foot-staging">Nạp dữ liệu mẫu (Staging)</button>';
   const sBtn = document.getElementById('stagingResetBtn');
   if (sBtn) {
    sBtn.onclick = () => {
     if (!auth.isAdmin()) return alert('Chỉ Admin mới có quyền nạp dữ liệu mẫu Staging.');
     xacNhan('Nạp lại bộ dữ liệu mẫu Staging?', 'Thao tác chỉ nạp dữ liệu tổng hợp trên bộ nhớ phiên làm việc hiện tại, không xóa dữ liệu Production.', () => {
      DB = window.loadStagingSeed();
      render();
     });
    };
   }
  } else {
   stagingResetSlot.innerHTML = '';
  }
 }

 const menuItems = (MENU[state.role] || MENU.lcd).filter(([p]) => !(p === 'users' && !isAdm));
 nav.innerHTML=menuItems.map(([p,t])=>{
  if(!p) return `<div class="grp">${t}</div>`;
  if(p.startsWith('href:')){
   const url = p.slice(5);
   return `<a href="${esc(url)}" class="nav-standalone">${navIconSvg('tongket')}<span>${t}</span><span class="nav-ext-arrow" aria-hidden="true">↗</span></a>`;
  }
  return `<a href="#${p}"${state.page===p||(p==='hoatdong'&&state.page==='khct')?' aria-current="page"':''} data-go="${p}">${navIconSvg(p)}<span>${t}</span></a>`;
 }).join('');

 renderMobileBottomNav();

 const targetPage = state.page;
 const sessionEpoch = typeof dataApi !== 'undefined' ? dataApi._sessionEpoch : 0;

 let pageContent;
 if (targetPage === 'users' && !isAdm) {
  pageContent = renderForbidden403({ title: '403 · Không có quyền quản trị', desc: 'Trang Quản trị tài khoản chỉ dành cho Quản trị viên (Admin).' });
 } else if (curUser.role === 'cd' && LCD_ONLY_PAGES.has(targetPage)) {
  pageContent = renderForbidden403({ title: '403 · Ngoài phạm vi Chi đoàn', desc: 'Chức năng này thuộc phạm vi điều hành của Ban Chấp hành Liên chi đoàn.' });
 } else if (!PAGES[targetPage]) {
  pageContent = renderNotFound404();
 } else {
  try {
   pageContent = PAGES[targetPage]();
  } catch (syncErr) {
   console.error('Lỗi render trang:', syncErr);
   pageContent = `<div class="card cds-status-page"><span class="pill p-crit">Lỗi hiển thị</span><h2>Không thể hiển thị trang</h2><p class="sub">${esc(syncErr.message || syncErr)}</p><button type="button" class="b-p" onclick="render()">Thử lại</button></div>`;
  }
 }

 if (pageContent && typeof pageContent.then === 'function') {
  main.innerHTML = topBarHtml() + `<div class="card cds-loading"><div class="login-loading-spinner" aria-hidden="true"></div><p class="t2" style="margin-top:12px">Đang tải dữ liệu trang...</p></div>`;
  window.scrollTo(0,0);
  pageContent.then(resolvedHtml => {
   const curEpoch = typeof dataApi !== 'undefined' ? dataApi._sessionEpoch : 0;
   if (seq !== _renderSeq || !auth.isLoggedIn() || curEpoch !== sessionEpoch || state.page !== targetPage) {
    return;
   }
   main.innerHTML = topBarHtml() + (resolvedHtml || '');
  }).catch(asyncErr => {
   const curEpoch = typeof dataApi !== 'undefined' ? dataApi._sessionEpoch : 0;
   if (seq !== _renderSeq || !auth.isLoggedIn() || curEpoch !== sessionEpoch || state.page !== targetPage) {
    return;
   }
   main.innerHTML = topBarHtml() + `<div class="card cds-status-page"><span class="pill p-crit">Lỗi tải dữ liệu</span><h2>Không tải được nội dung</h2><p class="sub">${esc(asyncErr && asyncErr.message ? asyncErr.message : String(asyncErr || 'Lỗi không xác định'))}</p><button type="button" class="b-p" onclick="render()">Thử lại</button></div>`;
  });
  return;
 }

 main.innerHTML = topBarHtml() + (pageContent || '');
 window.scrollTo(0,0);
}

window.addEventListener('hashchange',()=>{
 const h=location.hash.slice(1);
 if(!h) return;
 if(state.page!==h){state.page=h;render()}
});
if(location.hash.slice(1)){
 state.page=location.hash.slice(1);
}

document.addEventListener('keydown', e => {
 if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
  const inp = document.getElementById('globalSearchInput');
  if (inp) {
   e.preventDefault();
   inp.focus();
   inp.select();
  }
 } else if (e.key === 'Escape') {
  closeMobileDrawer();
  const sr = document.getElementById('globalSearchResults');
  if (sr) sr.classList.remove('open');
 }
});

document.addEventListener('input', e => {
 if (e.target && e.target.id === 'globalSearchInput') {
  state.globalQ = e.target.value;
  const sr = document.getElementById('globalSearchResults');
  if (sr) {
   sr.innerHTML = timKiemNhanhHtml(state.globalQ);
   sr.classList.toggle('open', Boolean(state.globalQ.trim()));
  }
 }
});

document.addEventListener('click',e=>{
 const mobileBtn = e.target.closest('#mobileMenuBtn');
 if (mobileBtn) { openMobileDrawer(); return; }

 const segBtn = e.target.closest('[data-switch-role]');
 if (segBtn) {
  const mode = segBtn.dataset.switchRole;
  if (mode === 'lcd') {
   state.role = 'lcd';
   state.page = 'tongquan';
  } else if (mode === 'cd' && DB.cd.length) {
   state.role = 'cd';
   if (!DB.cd.some(c => c.id === state.cdId)) state.cdId = DB.cd[0].id;
   state.page = 'tongquan';
  }
  render();
  return;
 }

 const searchHit = e.target.closest('[data-search-idx]');
 if (searchHit) {
  const list = layKetQuaTimKiemNhanh(state.globalQ);
  const hit = list[+searchHit.dataset.searchIdx];
  if (hit) {
   state.globalQ = '';
   go(hit.page, hit.extra);
  }
  return;
 }

 const searchWrap = document.getElementById('globalSearchWrap');
 const searchResults = document.getElementById('globalSearchResults');
 if (searchResults && searchWrap && !searchWrap.contains(e.target)) {
  searchResults.classList.remove('open');
 }

 const a=e.target.closest('[data-go]');
 if(a){e.preventDefault();go(a.dataset.go,a.dataset.kh?{khId:+a.dataset.kh}:null);return}

 // Xử lý mở / đóng chuông thông báo
 const notifBtn=e.target.closest('#notifToggle');
 const notifDropdown=document.getElementById('notifDropdown');
 if(notifBtn){
  if(notifDropdown) notifDropdown.classList.toggle('open');
  const uDrop = document.getElementById('userProfileDropdown');
  if(uDrop) uDrop.classList.remove('open');
  const utDrop = document.getElementById('utilDropdown');
  if(utDrop) utDrop.classList.remove('open');
  return;
 }
 if(notifDropdown && !e.target.closest('#notifDropdown')){
  notifDropdown.classList.remove('open');
 }

 // Xử lý menu tiện ích
 const utilBtn=e.target.closest('#utilToggle');
 const utilDropdown=document.getElementById('utilDropdown');
 if(utilBtn){
  if(utilDropdown) utilDropdown.classList.toggle('open');
  if(notifDropdown) notifDropdown.classList.remove('open');
  const uDrop = document.getElementById('userProfileDropdown');
  if(uDrop) uDrop.classList.remove('open');
  return;
 }
 if(utilDropdown && !e.target.closest('#utilDropdown')){
  utilDropdown.classList.remove('open');
 }

 // Xử lý menu hồ sơ người dùng
 const userBtn=e.target.closest('#userProfileToggle');
 const userDropdown=document.getElementById('userProfileDropdown');
 if(userBtn){
  if(userDropdown) userDropdown.classList.toggle('open');
  if(notifDropdown) notifDropdown.classList.remove('open');
  if(utilDropdown) utilDropdown.classList.remove('open');
  return;
 }
 if(userDropdown && !e.target.closest('#userProfileDropdown')){
  userDropdown.classList.remove('open');
 }

 // Xử lý click item thông báo
 const notifItem=e.target.closest('[data-notif-idx]');
 if(notifItem){
  const idx=+notifItem.dataset.notifIdx;
  const tb=layThongBao();
  if(tb[idx]&&tb[idx].action){
   if(notifDropdown) notifDropdown.classList.remove('open');
   tb[idx].action();
  }
 }
});

themeBtn.addEventListener('click',()=>{
 const cur=document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
 document.documentElement.dataset.theme=cur==='dark'?'light':'dark';
});
window.formDoiMatKhauCaNhan = function(){
 if(typeof formDoiMatKhau === 'function') formDoiMatKhau();
};
const dataMgmtBtn = document.getElementById('dataMgmtBtn');
if(dataMgmtBtn) dataMgmtBtn.addEventListener('click', formQuanLyDuLieu);

/* Chú giải nổi [data-tip] */
document.addEventListener('mouseover',e=>{
 const t=e.target.closest('[data-tip]');
 if(!t)return;
 tip.textContent=t.dataset.tip;
 tip.style.opacity='1';
});
document.addEventListener('mousemove',e=>{
 if(tip.style.opacity!=='1')return;
 tip.style.left=Math.min(innerWidth-tip.offsetWidth-10,e.clientX+14)+'px';
 tip.style.top=Math.max(8,e.clientY-tip.offsetHeight-12)+'px';
});
document.addEventListener('mouseout',e=>{
 if(e.target.closest('[data-tip]'))tip.style.opacity='0';
});

