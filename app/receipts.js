// receipts.js — "Hỏi con số": bấm vào bất kỳ con số nào trên site cũng mở
// được ngăn này, xem số đó từ đâu ra và tính thế nào. Mọi số hoặc là dữ
// liệu hộ mẫu nhập tay (ghi rõ), hoặc tính từ dữ liệu đó bằng công thức
// hiển thị. Không có số thống kê ngoài, không có số "trung bình cả nước".

import { BILLS, ENVELOPES, CYCLE, vnd } from './data.js';

const READ_DATE = '26/11/2026';

const STATIC = {
  'safe-day': {
    title: 'Tiền/ngày được tiêu an toàn',
    source: 'Tính từ dữ liệu hộ mẫu Nhà An (kỳ 25/11 → 24/12/2026).',
    formula: '(Tiền mặt hôm nay 28.630.000₫ + lương Chị còn về 22.000.000₫ − hóa đơn chưa tới hạn 35.247.000₫ − phong bì còn lại 13.630.000₫) ÷ 29 ngày còn lại tới ngày lương 25/12 = 1.753.000₫ ÷ 29 = 60.448₫/ngày. Tiền mặt hôm nay = 30.000.000₫ đầu kỳ − 1.370.000₫ đã chi 25–26/11.',
  },
  'buffer': {
    title: 'Tiền phải giữ lại hôm nay (safe buffer)',
    source: 'Tính từ dữ liệu hộ mẫu Nhà An.',
    formula: 'Hóa đơn còn lại 35.247.000₫ + phong bì còn lại 13.630.000₫ − lương Chị sắp về 22.000.000₫ = 26.877.000₫. Số này đã có chủ — tiêu vào là kỳ sau thiếu. Phần còn tự do là 1.753.000₫, chia 29 ngày = 60.448₫/ngày.',
  },
  'broke': {
    title: 'Bao giờ thì hết tiền? (days until broke)',
    source: 'Tính từ địa hình số dư dự báo từng ngày (cashflow.js).',
    formula: 'Giữ tốc độ chi hiện tại (phong bì còn lại chia đều theo ngày còn lại), số dư dự báo không xuống dưới 0 trong kỳ. Đáy kỳ là 1.753.000₫ vào ngày 24/12 — ngày cuối kỳ. Nếu bạn nhập thêm chi tiêu lớn hoặc dời hóa đơn về sớm, con số này tính lại ngay.',
  },
  'danger': {
    title: 'Tuần nguy hiểm 20–24/12',
    source: 'Tính từ lịch hóa đơn + địa hình số dư của hộ mẫu.',
    formula: 'Tuần nguy hiểm = tuần có ≥2 hóa đơn lớn (mỗi ≥2.000.000₫) dồn lại HOẶC số dư dự báo < 2.000.000₫. Kỳ này: 21/12 ốm con 4.000.000₫ + 22/12 sửa xe 3.500.000₫ dồn 2 ngày, số dư chạm đáy 1.753.000₫ ngày 24/12 — dưới ngưỡng an toàn 2.000.000₫.',
  },
  'collision': {
    title: 'Tuần va chạm hóa đơn',
    source: 'Tính từ lịch hóa đơn của hộ mẫu.',
    formula: 'Cụm hóa đơn lớn = các hóa đơn ≥2.000.000₫ cách nhau ≤7 ngày. Kỳ này có 2 cụm: đầu tháng 1–12/12 (trả góp nhà 12tr + học phí 6,5tr + học thêm 2,4tr + góp xe 2,8tr) và cuối kỳ 21–22/12 (ốm con 4tr + sửa xe 3,5tr). Dời một hóa đơn sang tuần khác để giãn cụm ra.',
  },
  'total-bills': {
    title: 'Tổng hóa đơn cố định trong kỳ',
    source: 'Cộng từ 11 hóa đơn hộ mẫu nhập tay (trang Hóa đơn).',
    formula: '12.000.000 + 6.500.000 + 1.800.000 + 2.400.000 + 2.800.000 + 1.200.000 + 350.000 + 398.000 + 299.000 + 4.000.000 + 3.500.000 = 35.247.000₫. Điện/nước là số ước theo hóa đơn tháng trước — chốt số khi có hóa đơn thật.',
  },
  'cycle-cash': {
    title: 'Tiền của kỳ này: 52.000.000₫',
    source: 'Số hộ mẫu nhập: tồn kỳ trước + 2 lương.',
    formula: 'Tồn kỳ trước 2.000.000₫ + lương Anh 28.000.000₫ (về 25/11) + lương Chị 22.000.000₫ (về 10/12) = 52.000.000₫. Tiền mặt lúc mở kỳ 25/11 là 30.000.000₫ (2tr tồn + 28tr lương Anh); 22tr lương Chị cộng vào ngày 10/12 trên địa hình.',
  },
  'spend-total': {
    title: 'Đã chi từ đầu kỳ',
    source: 'Sổ chi hộ mẫu ghi tay 25–26/11 (trang Sổ chi).',
    formula: 'Chợ 25/11 610.000₫ + nạp điện thoại 100.000₫ + chợ 26/11 420.000₫ + xăng 150.000₫ + ăn sáng 90.000₫ = 1.370.000₫. Bạn ghi thêm khoản nào, tổng này cộng thêm ngay.',
  },
  'next-bill': {
    title: 'Hóa đơn sắp tới',
    source: 'Lịch hóa đơn hộ mẫu, sắp theo ngày tới hạn.',
    formula: 'Hóa đơn chưa tới hạn gần nhất: trả góp nhà 12.000.000₫ ngày 01/12 (5 ngày nữa), rồi học phí 6.500.000₫ ngày 05/12. Dời ngày ở trang Hóa đơn thì danh sách này đổi theo.',
  },
  'profile': {
    title: 'Địa hình tiền mặt',
    source: 'Tính từ dữ liệu hộ mẫu (cashflow.js → terrain.js).',
    formula: 'Mỗi ngày: tiền mặt đầu kỳ 30tr + lương đã về tới ngày đó − hóa đơn tới ngày đó − chi linh hoạt đã chi − chi linh hoạt dự kiến (phong bì còn lại chia đều theo ngày còn lại). Vách đỏ = hóa đơn lớn; bậc xanh 10/12 = lương Chị +22tr; đáy 9/12 chỉ còn 2.001.786₫ trước khi lương về.',
  },
  'whatif-save': {
    title: 'Tiết kiệm thêm mỗi tháng',
    source: 'Tính từ 3 thanh trượt ở trang Giả định.',
    formula: 'Bỏ ăn ngoài: 1 lần/tuần = 125.000₫ × 4 tuần = 500.000₫/tháng. Đi chợ ít lần: bớt 1 lần/tuần = 150.000₫ mua ngoài danh sách × 4 = 600.000₫/tháng (ước tính từ thói quen của hộ). Trả thêm gốc nhà là chi thêm, trừ ra. Tổng tiết kiệm ròng = hai khoản trên − trả thêm gốc.',
  },
  'whatif-tet': {
    title: 'Tiết kiệm tới Tết',
    source: 'Tính từ tiết kiệm/tháng × số ngày tới Tết.',
    formula: 'Tết Đinh Mùi mùng 1 là thứ Bảy 06/02/2027 (Thông báo 11483/TB-BNV, Bộ Nội vụ, 10/2026). Từ 26/11 tới 06/02 là 72 ngày ≈ 2,4 tháng (tính 30 ngày/tháng). Tiết kiệm tới Tết = tiết kiệm/tháng × 2,4.',
  },
  'whatif-year': {
    title: 'Tiết kiệm tới cuối năm',
    source: 'Tính từ tiết kiệm/tháng × số ngày tới 31/12/2026.',
    formula: 'Từ 26/11 tới 31/12/2026 là 35 ngày ≈ 1,2 tháng (tính 30 ngày/tháng). Tiết kiệm tới cuối năm = tiết kiệm/tháng × 1,2.',
  },
  'ticket': {
    title: 'Vé máy bay về quê ăn Tết',
    source: 'VÍ DỤ MINH HỌA — giá tham khảo tháng 11/2026, không phải giá đã chốt.',
    formula: 'Quy đổi: 1 vé ≈ 2.500.000₫. Số vé = tiết kiệm tới Tết ÷ 2.500.000₫ (lấy phần nguyên). Kiểm tra giá vé thật trước khi đặt — giá Tết thay đổi theo ngày bay và hãng.',
  },
};

export function getReceipt(key) {
  if (STATIC[key]) return STATIC[key];
  if (key.startsWith('bill-')) {
    const bill = BILLS.find((b) => b.id === key.slice(5));
    if (bill) {
      return {
        title: bill.name,
        source: 'Hóa đơn hộ mẫu nhập tay — số do hộ nhập, không phải số thống kê.',
        formula: `${bill.name}: ${vnd(bill.amount)}, tới hạn ${bill.date.split('-').reverse().join('/')} (${bill.kind}). ${bill.note}`,
      };
    }
  }
  if (key.startsWith('env-')) {
    const env = ENVELOPES.find((e) => e.id === key.slice(4));
    if (env) {
      return {
        title: `Phong bì ${env.name}`,
        source: 'Ngân sách phong bì hộ mẫu đặt cho kỳ này.',
        formula: `Ngân sách kỳ: ${vnd(env.budget)}. Đã chi tính từ Sổ chi (25–26/11 và các khoản bạn ghi thêm). Còn lại = ngân sách − đã chi; hết phong bì thì tiền/ngày an toàn vẫn tính, nhưng site báo đỏ.`,
      };
    }
  }
  return null;
}

export function openReceipt(key) {
  const r = getReceipt(key);
  const drawer = document.querySelector('#receipt-drawer');
  if (!drawer) return;
  if (!r) {
    drawer.querySelector('.receipt-body').innerHTML = '<p>Chưa có receipt cho con số này.</p>';
  } else {
    drawer.querySelector('.receipt-body').innerHTML = `
      <h3>${r.title}</h3>
      <p><b>Nguồn:</b> ${r.source}</p>
      <p><b>Cách tính:</b> ${r.formula}</p>
      <p class="muted small">Ngày đọc số liệu: ${READ_DATE}. Kỳ lương: ${CYCLE.label}.</p>`;
  }
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
}

export function wireReceipts() {
  document.addEventListener('click', (ev) => {
    const close = ev.target.closest('[data-close-receipt]');
    if (close) {
      const drawer = document.querySelector('#receipt-drawer');
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      return;
    }
    const hit = ev.target.closest('[data-receipt]');
    if (hit) openReceipt(hit.dataset.receipt);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      const drawer = document.querySelector('#receipt-drawer');
      if (drawer) drawer.classList.remove('open');
    }
  });
}
