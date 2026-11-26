// Nhà An — dữ liệu hộ mẫu cho kỳ lương 25/11 → 24/12/2026.
// Mọi số dưới đây là số do hộ mẫu nhập tay (ví dụ minh họa). Không có số
// thống kê ngoài nào: mọi con số site hiển thị đều tính từ bảng này, công
// thức nằm trong cashflow.js và receipt của từng số nằm trong receipts.js.

export const HOUSEHOLD = {
  name: 'Nhà An',
  members: '4 người — 2 vợ chồng, 2 con đi học',
  city: 'TP.HCM',
  note: 'Hộ mẫu minh họa. Thay bằng số nhà bạn ở trang Hóa đơn và Sổ chi.',
};

export const CYCLE = {
  start: '2026-11-25',
  end: '2026-12-24',
  payday: '2026-12-25',
  today: '2026-11-26',
  label: 'Kỳ lương 25/11 → 24/12/2026',
};

// Tiền mặt lúc mở kỳ (25/11): tồn kỳ trước 2.000.000₫ + lương Anh 28.000.000₫
// về đúng ngày 25/11. Lương Chị 22.000.000₫ về ngày 10/12, cộng sau.
// Tổng tiền kỳ này: 30.000.000 + 22.000.000 = 52.000.000₫.
export const OPENING_CASH = 30000000;
export const CARRYOVER = 2000000;

export const INCOMES = [
  { id: 'luong-anh', who: 'Anh', label: 'Lương Anh', amount: 28000000, day: 25, month: 11, recurring: true },
  { id: 'luong-chi', who: 'Chị', label: 'Lương Chị', amount: 22000000, day: 10, month: 12, recurring: true },
];

// Hóa đơn cố định trong kỳ. `date` là ngày tới hạn thật trong kỳ lương.
// Tổng: 35.247.000₫ — site tự cộng lại, không hard-code tổng.
export const BILLS = [
  { id: 'nha', name: 'Trả góp nhà', amount: 12000000, date: '2026-12-01', kind: 'cố định', note: 'Góp ngân hàng, tới hạn mùng 1.' },
  { id: 'hoc-phi', name: 'Học phí 2 con', amount: 6500000, date: '2026-12-05', kind: 'cố định', note: 'Học phí tháng 12 của cả hai con.' },
  { id: 'bao-hiem', name: 'Bảo hiểm', amount: 1800000, date: '2026-12-08', kind: 'cố định', note: 'Bảo hiểm nhân thọ, đóng theo tháng.' },
  { id: 'hoc-them', name: 'Học thêm', amount: 2400000, date: '2026-12-10', kind: 'cố định', note: 'Lớp thêm buổi tối của hai con.' },
  { id: 'xe-may', name: 'Trả góp xe máy', amount: 2800000, date: '2026-12-12', kind: 'cố định', note: 'Góp xe, còn 8 kỳ nữa là hết.' },
  { id: 'dien', name: 'Tiền điện', amount: 1200000, date: '2026-12-15', kind: 'ước tính', note: 'Ước theo hóa đơn tháng trước; chốt số khi EVN báo.' },
  { id: 'nuoc', name: 'Tiền nước', amount: 350000, date: '2026-12-15', kind: 'ước tính', note: 'Ước theo hóa đơn tháng trước.' },
  { id: 'dien-thoai', name: 'Điện thoại 2 máy', amount: 398000, date: '2026-12-18', kind: 'cố định', note: 'Gói cước 2 máy, trừ tự động.' },
  { id: 'internet', name: 'Internet', amount: 299000, date: '2026-12-20', kind: 'cố định', note: 'Cáp quang nhà, trừ tự động.' },
  { id: 'om-con', name: 'Ốm con (khám + thuốc)', amount: 4000000, date: '2026-12-21', kind: 'một lần', note: 'Con ốm đột xuất — chi một lần, không có hàng tháng.' },
  { id: 'sua-xe', name: 'Sửa xe máy', amount: 3500000, date: '2026-12-22', kind: 'một lần', note: 'Thay lốp + phanh — chi một lần, không có hàng tháng.' },
];

// Phong bì linh hoạt trong kỳ. Tổng: 15.000.000₫.
export const ENVELOPES = [
  { id: 'cho', name: 'Chợ / ăn uống', budget: 8000000, icon: '🥬' },
  { id: 'xang', name: 'Đi lại, xăng xe', budget: 2000000, icon: '🛵' },
  { id: 'an-ngoai', name: 'Ăn ngoài', budget: 1500000, icon: '🍜' },
  { id: 'lat-vat', name: 'Quần áo / lặt vặt', budget: 1500000, icon: '👕' },
  { id: 'du-phong', name: 'Dự phòng', budget: 2000000, icon: '🛟' },
];

// Chi tiêu đã ghi từ 25/11 tới 26/11. Tổng đã chi: 1.370.000₫.
export const SEED_SPENDS = [
  { id: 's1', date: '2026-11-25', envelope: 'cho', amount: 610000, note: 'Chợ sáng' },
  { id: 's2', date: '2026-11-25', envelope: 'lat-vat', amount: 100000, note: 'Nạp điện thoại' },
  { id: 's3', date: '2026-11-26', envelope: 'cho', amount: 420000, note: 'Chợ chiều' },
  { id: 's4', date: '2026-11-26', envelope: 'xang', amount: 150000, note: 'Đổ xăng' },
  { id: 's5', date: '2026-11-26', envelope: 'an-ngoai', amount: 90000, note: 'Ăn sáng' },
];

// Ngưỡng cảnh báo: số dư dự báo dưới mức này là "sát đáy".
export const LOW_BALANCE_LINE = 2000000;
// Hóa đơn từ mức này trở lên được tính là "hóa đơn lớn" khi tìm tuần va chạm.
export const BIG_BILL = 2000000;

// Tết Đinh Mùi: mùng 1 là thứ Bảy 06/02/2027 (Thông báo 11483/TB-BNV, Bộ
// Nội vụ, tháng 10/2026 — nghỉ Tết 04/02 → 10/02/2027).
export const TET_DATE = '2027-02-06';
export const YEAR_END_DATE = '2026-12-31';
// Vé máy bay về quê ăn Tết: VÍ DỤ MINH HỌA, giá tham khảo — kiểm tra lại
// trước khi đặt, không phải giá thật đã chốt.
export const TICKET_EXAMPLE_PRICE = 2500000;

// --- Bộ nhớ trình duyệt (người dùng nhập thêm chi tiêu / dời hóa đơn) ---
const SPEND_KEY = 'nha-an-spends-v1';
const BILL_DAYS_KEY = 'nha-an-bill-days-v1';

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Trình duyệt chặn storage (chế độ ẩn danh...) — site vẫn chạy với dữ liệu mẫu.
  }
}

export function loadSpends() {
  const stored = readStore(SPEND_KEY, null);
  if (Array.isArray(stored) && stored.length) return stored;
  return SEED_SPENDS.map((s) => ({ ...s }));
}

export function saveSpends(spends) {
  writeStore(SPEND_KEY, spends);
}

export function loadBillDays() {
  const stored = readStore(BILL_DAYS_KEY, null);
  if (stored && typeof stored === 'object') return stored;
  return {};
}

export function saveBillDays(days) {
  writeStore(BILL_DAYS_KEY, days);
}

export function billsWithMovedDays() {
  const moved = loadBillDays();
  return BILLS.map((b) => (moved[b.id] ? { ...b, date: moved[b.id] } : { ...b }));
}

export function moveBill(id, isoDate) {
  const moved = loadBillDays();
  moved[id] = isoDate;
  saveBillDays(moved);
}

// Định dạng tiền kiểu Việt Nam: 1.753.000₫
export function vnd(n) {
  return Math.round(n).toLocaleString('vi-VN') + '₫';
}

export function vndShort(n) {
  if (Math.abs(n) >= 1000000) return (n / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + 'tr';
  if (Math.abs(n) >= 1000) return Math.round(n / 1000).toLocaleString('vi-VN') + 'k';
  return Math.round(n).toLocaleString('vi-VN');
}

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysBetween(aISO, bISO) {
  return Math.round((parseISO(bISO) - parseISO(aISO)) / 86400000);
}

export function fmtDate(iso) {
  const d = parseISO(iso);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export function weekdayVN(iso) {
  return ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][parseISO(iso).getDay()];
}
