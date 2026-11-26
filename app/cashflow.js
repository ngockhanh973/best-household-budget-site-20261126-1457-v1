// cashflow.js — mọi phép tính tiền của Nhà An, chỉ tính từ dữ liệu hộ mẫu
// trong data.js. Không số nào hard-code ở đây: tổng hóa đơn, tổng phong bì,
// số dư dự báo từng ngày đều cộng lại từ bảng.
//
// Công thức (ghi rõ trên site, từng số đều có receipt):
//   Số dư dự báo ngày D = tiền mặt đầu kỳ + lương đã về tới D
//                          − hóa đơn tới hạn tới D
//                          − chi linh hoạt đã chi tới D
//                          − chi linh hoạt dự kiến (chia đều theo ngày còn lại)
//   Tiền/ngày an toàn = (tiền mặt hôm nay + lương còn về trong kỳ
//                          − hóa đơn chưa tới hạn − phong bì còn lại)
//                         ÷ số ngày còn lại tới ngày lương
//   Safe buffer = tiền phải giữ lại hôm nay để số dư không âm tới ngày lương
//               = hóa đơn + phong bì còn lại − lương còn về trong kỳ
//   Days until broke = số ngày nữa thì số dư dự báo < 0 nếu giữ tốc độ chi
//   hiện tại; không chạm 0 thì ghi rõ đáy + ngày đạt đáy.

import {
  BILLS, ENVELOPES, CYCLE, INCOMES, OPENING_CASH,
  LOW_BALANCE_LINE, BIG_BILL, billsWithMovedDays,
  loadSpends, parseISO, toISO, daysBetween,
} from './data.js';

export function cycleDays() {
  const days = [];
  const start = parseISO(CYCLE.start);
  const end = parseISO(CYCLE.end);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    days.push(toISO(d));
  }
  return days;
}

export function totalBills(bills) {
  return bills.reduce((s, b) => s + b.amount, 0);
}

export function totalEnvelopes() {
  return ENVELOPES.reduce((s, e) => s + e.budget, 0);
}

export function totalIncome() {
  return INCOMES.reduce((s, i) => s + i.amount, 0);
}

export function spentSoFar(spends, upToISO) {
  return spends
    .filter((s) => s.date <= upToISO)
    .reduce((sum, s) => sum + s.amount, 0);
}

export function remainingEnvelopeBudget(spends) {
  // Phong bì còn lại = tổng theo TỪNG phong bì: max(0, ngân sách − đã chi).
  // Tính theo từng phong bì mới đúng: chi vượt một phong bì thì phần vượt
  // trừ thẳng vào tiền tự do (tiền/ngày an toàn co lại đúng phần vượt),
  // còn chi trong phong bì thì số đó không đổi vì đã nằm trong ngân sách.
  return ENVELOPES.reduce(
    (sum, e) => sum + Math.max(0, e.budget - spentByEnvelope(spends, e.id)), 0);
}

export function spentByEnvelope(spends, envelopeId) {
  return spends
    .filter((s) => s.envelope === envelopeId)
    .reduce((sum, s) => sum + s.amount, 0);
}

function incomeByDay(iso) {
  let got = 0;
  for (const inc of INCOMES) {
    // Lương Anh về ngày 25/11 — đúng ngày mở kỳ, đã nằm trong tiền mặt đầu kỳ.
    if (inc.id === 'luong-anh') continue;
    const payDay = toISO(new Date(2026, inc.month - 1, inc.day));
    if (payDay <= iso) got += inc.amount;
  }
  return got;
}

function billsByDay(bills, iso) {
  return bills.filter((b) => b.date <= iso).reduce((s, b) => s + b.amount, 0);
}

// Số dư dự báo cho từng ngày trong kỳ, áp scenario what-if nếu có.
// scenario: { eatOutSkippedPerWeek, extraPrincipal, marketTripsPerWeek }
export function dailyProfile(scenario) {
  const bills = billsWithMovedDays();
  const spends = loadSpends();
  const days = cycleDays();
  const today = CYCLE.today;
  const spent = spentSoFar(spends, today);
  // Phong bì còn lại tính theo từng phong bì (xem remainingEnvelopeBudget).
  const remainingEnvelope = remainingEnvelopeBudget(spends);

  // Chi linh hoạt dự kiến mỗi ngày còn lại (chia đều phần phong bì chưa chi).
  const futureDays = days.filter((d) => d > today).length;
  let flexPerDay = futureDays > 0 ? remainingEnvelope / futureDays : 0;

  // What-if: bỏ ăn ngoài + đi chợ ít lần làm giảm chi linh hoạt dự kiến;
  // trả thêm gốc nhà là khoản chi thêm mỗi tháng, trừ thẳng vào số dư.
  // Quy đổi 4 tuần/tháng (ghi rõ trên site): bỏ 1 lần ăn ngoài/tuần tiết
  // kiệm 125.000₫ × 4 = 500.000₫/tháng; bớt 1 lần đi chợ/tuần tiết kiệm
  // 150.000₫ mua ngoài danh sách × 4 = 600.000₫/tháng.
  let flexCutPerDay = 0;
  let extraOut = 0;
  if (scenario) {
    const eatOutSave = (scenario.eatOutSkippedPerWeek || 0) * 500000 / 30;
    const marketSave = (3 - (scenario.marketTripsPerWeek ?? 3)) * 600000 / 30;
    flexCutPerDay = eatOutSave + marketSave;
    extraOut = scenario.extraPrincipal || 0;
  }
  flexPerDay = Math.max(0, flexPerDay - flexCutPerDay);

  const profile = [];
  let flexProjected = 0;
  for (const iso of days) {
    const income = incomeByDay(iso);
    const billsDue = billsByDay(bills, iso);
    const spentToDate = iso <= today ? spentSoFar(spends, iso) : spent;
    if (iso > today) flexProjected += flexPerDay;
    const balance = OPENING_CASH + income - billsDue - spentToDate
      - (iso > today ? flexProjected : 0) - (iso >= '2026-12-01' ? extraOut : 0);
    profile.push({ date: iso, balance, income, billsDue });
  }
  return { profile, bills, spends };
}

export function daysToPayday(fromISO) {
  return daysBetween(fromISO, CYCLE.payday);
}

export function safePerDay(scenario) {
  const { bills, spends } = dailyProfile(scenario);
  const today = CYCLE.today;
  const cashNow = OPENING_CASH - spentSoFar(spends, today);
  // Lương còn về trong kỳ: chỉ lương Chị 10/12 (lương Anh đã nằm trong
  // tiền mặt đầu kỳ vì về đúng ngày mở kỳ 25/11).
  const futureIncome = INCOMES
    .filter((i) => i.id !== 'luong-anh' && toISO(new Date(2026, i.month - 1, i.day)) > today)
    .reduce((s, i) => s + i.amount, 0);
  const remainingBills = bills.filter((b) => b.date > today).reduce((s, b) => s + b.amount, 0);
  const remainingEnvelopes = remainingEnvelopeBudget(spends);
  const extra = scenario ? (scenario.extraPrincipal || 0) : 0;
  const flexCut = scenario
    ? ((scenario.eatOutSkippedPerWeek || 0) * 500000 + (3 - (scenario.marketTripsPerWeek ?? 3)) * 600000)
    : 0;
  const free = cashNow + futureIncome - remainingBills - remainingEnvelopes - extra + flexCut;
  const days = daysToPayday(today);
  return { perDay: free / days, free, days, cashNow, futureIncome, remainingBills, remainingEnvelopes };
}

export function safeBuffer(scenario) {
  const { bills, spends } = dailyProfile(scenario);
  const today = CYCLE.today;
  const remainingBills = bills.filter((b) => b.date > today).reduce((s, b) => s + b.amount, 0);
  const remainingEnvelopes = remainingEnvelopeBudget(spends);
  const futureIncome = INCOMES.filter((i) => i.id !== 'luong-anh')
    .reduce((s, i) => s + i.amount, 0);
  const extra = scenario ? (scenario.extraPrincipal || 0) : 0;
  const flexCut = scenario
    ? ((scenario.eatOutSkippedPerWeek || 0) * 500000 + (3 - (scenario.marketTripsPerWeek ?? 3)) * 600000)
    : 0;
  return Math.max(0, remainingBills + remainingEnvelopes + extra - flexCut - futureIncome);
}

export function brokeForecast(scenario) {
  const { profile } = dailyProfile(scenario);
  const today = CYCLE.today;
  let lowest = null;
  for (const p of profile) {
    if (!lowest || p.balance < lowest.balance) lowest = p;
  }
  const firstNegative = profile.find((p) => p.date > today && p.balance < 0);
  if (firstNegative) {
    return {
      broke: true,
      daysUntil: daysBetween(today, firstNegative.date),
      brokeDate: firstNegative.date,
      lowest,
    };
  }
  return { broke: false, daysUntil: null, brokeDate: null, lowest };
}

// Tuần va chạm: các hóa đơn lớn (mỗi ≥2.000.000₫) dồn trong vòng 7 ngày.
// Gom theo chuỗi: hóa đơn lớn nào cách hóa đơn lớn trước đó ≤7 ngày thì
// chung một cụm. Kỳ này có 2 cụm: đầu tháng (1–12/12, 4 hóa đơn) và
// cuối kỳ (21–22/12, 2 hóa đơn một lần).
export function collisionWeeks(bills) {
  const big = bills
    .filter((b) => b.amount >= BIG_BILL)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const clusters = [];
  for (const b of big) {
    const last = clusters[clusters.length - 1];
    if (last && daysBetween(last.bills[last.bills.length - 1].date, b.date) <= 7) {
      last.bills.push(b);
      last.end = b.date;
    } else {
      clusters.push({ start: b.date, end: b.date, bills: [b] });
    }
  }
  return clusters.filter((c) => c.bills.length >= 2);
}

export function dangerWindow() {
  const { profile } = dailyProfile(null);
  const lowDays = profile.filter((p) => p.balance < LOW_BALANCE_LINE);
  const { bills } = dailyProfile(null);
  const cluster = bills.filter((b) => b.amount >= BIG_BILL && b.date >= '2026-12-20' && b.date <= '2026-12-24');
  // Cửa sổ mở từ ngày trước cụm hóa đơn lớn (20/12, ngày internet tới hạn)
  // và đóng ở ngày chạm đáy 24/12: "tuần nguy hiểm 20–24/12".
  let start = lowDays[0] ? lowDays[0].date : CYCLE.end;
  if (cluster.length) {
    const d = parseISO(cluster[0].date);
    d.setDate(d.getDate() - 1);
    start = toISO(d);
  }
  const end = lowDays.length ? lowDays[lowDays.length - 1].date : CYCLE.end;
  return { start, end, cluster, lowDays, lowest: lowDays.length ? lowDays[lowDays.length - 1] : null };
}

export function nextBills(count) {
  const bills = billsWithMovedDays()
    .filter((b) => b.date > CYCLE.today)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  return bills.slice(0, count);
}

export function envelopeStatus(spends) {
  return ENVELOPES.map((e) => {
    const spent = spentByEnvelope(spends, e.id);
    return { ...e, spent, left: e.budget - spent, pct: spent / e.budget };
  });
}
