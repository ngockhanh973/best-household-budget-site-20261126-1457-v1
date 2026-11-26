// terrain.js — vẽ "địa hình tiền mặt": số dư dự báo từng ngày thành một
// dãy cao nguyên và vách. Lương về là bậc thang đi lên, hóa đơn tới hạn là
// vách dựng đứng đi xuống, đoạn nào dưới ngưỡng an toàn 2.000.000₫ thì
// tô đỏ. Vẽ bằng SVG thuần, không thư viện.

import { CYCLE, LOW_BALANCE_LINE, fmtDate, vndShort } from './data.js';

function niceCeiling(max) {
  const step = 10000000;
  return Math.max(step, Math.ceil(max / step) * step);
}

// Vẽ profile vào thẻ <svg> đã có sẵn. opts: { bills, danger, scenario }
// — bills: hóa đơn để chấm vách; danger: {start,end} để tô vùng nguy hiểm.
export function renderTerrain(svg, profile, opts = {}) {
  const W = 720;
  const H = 250;
  const padL = 46;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const maxBal = niceCeiling(Math.max(...profile.map((p) => p.balance), 10000000));
  const x = (i) => padL + (i / (profile.length - 1)) * innerW;
  const y = (v) => padT + innerH - (Math.max(0, v) / maxBal) * innerH;
  const yLow = y(LOW_BALANCE_LINE);

  let s = '';
  // Vùng nguy hiểm (tô đỏ nhạt từ ngày bắt đầu tới hết kỳ).
  if (opts.danger) {
    const i0 = profile.findIndex((p) => p.date >= opts.danger.start);
    const i1 = profile.length - 1;
    if (i0 >= 0) {
      s += `<rect x="${x(i0)}" y="${padT}" width="${x(i1) - x(i0)}" height="${innerH}" fill="#b3261e" opacity="0.07"/>`;
      s += `<text x="${W - padR}" y="${padT + 12}" text-anchor="end" font-size="11" font-weight="700" fill="#b3261e">TUẦN NGUY HIỂM ${fmtDate(opts.danger.start)}–${fmtDate(opts.danger.end)}</text>`;
    }
  }
  // Lưới ngang + nhãn trục.
  for (let v = 0; v <= maxBal; v += 10000000) {
    s += `<line x1="${padL}" y1="${y(v)}" x2="${W - padR}" y2="${y(v)}" stroke="#e5ddcb" stroke-width="1"/>`;
    s += `<text x="${padL - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="#8a8271">${v === 0 ? '0' : vndShort(v)}</text>`;
  }
  // Ngưỡng an toàn 2tr (đứt nét đỏ).
  s += `<line x1="${padL}" y1="${yLow}" x2="${W - padR}" y2="${yLow}" stroke="#b3261e" stroke-width="1.2" stroke-dasharray="5 4"/>`;
  s += `<text x="${W - padR}" y="${yLow - 5}" text-anchor="end" font-size="10" fill="#b3261e">ngưỡng an toàn 2tr</text>`;

  // Đường địa hình: bậc thang (step) — vách hóa đơn dựng đứng, lương lên bậc.
  let path = '';
  let area = '';
  profile.forEach((p, i) => {
    const px = x(i);
    const py = y(p.balance);
    if (i === 0) {
      path += `M ${px} ${py}`;
      area += `M ${px} ${y(0)} L ${px} ${py}`;
    } else {
      path += ` L ${px} ${y(profile[i - 1].balance)} L ${px} ${py}`;
      area += ` L ${px} ${y(profile[i - 1].balance)} L ${px} ${py}`;
    }
  });
  area += ` L ${x(profile.length - 1)} ${y(0)} Z`;
  s += `<path d="${area}" fill="#1d4d3b" opacity="0.13"/>`;
  s += `<path d="${path}" fill="none" stroke="#1d4d3b" stroke-width="2.4" stroke-linejoin="round"/>`;

  // Đoạn dưới 0 (nếu có) tô đỏ đậm — "the cliff".
  const below = profile.filter((p) => p.balance < 0);
  if (below.length) {
    const i0 = profile.indexOf(below[0]);
    const i1 = profile.indexOf(below[below.length - 1]);
    s += `<rect x="${x(i0)}" y="${y(0) - 3}" width="${x(i1) - x(i0) + 2}" height="${innerH - (y(0) - padT) + 3}" fill="#b3261e" opacity="0.18"/>`;
    s += `<text x="${(x(i0) + x(i1)) / 2}" y="${H - 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#b3261e">CHẠM 0 — HẾT TIỀN TRƯỚC NGÀY LƯƠNG</text>`;
  }

  // Chấm vách hóa đơn lớn + bậc lương.
  for (const b of opts.bills || []) {
    const i = profile.findIndex((p) => p.date === b.date);
    if (i < 0) continue;
    const before = i > 0 ? profile[i - 1].balance : profile[i].balance;
    s += `<circle cx="${x(i)}" cy="${y(before)}" r="4.5" fill="#b3261e" stroke="#fff" stroke-width="1.5"><title>${b.name}: −${b.amount.toLocaleString('vi-VN')}₫ (${fmtDate(b.date)})</title></circle>`;
  }
  const payIdx = profile.findIndex((p) => p.date === '2026-12-10');
  if (payIdx >= 0) {
    s += `<circle cx="${x(payIdx)}" cy="${y(profile[payIdx].balance)}" r="4.5" fill="#2e7d32" stroke="#fff" stroke-width="1.5"><title>Lương Chị về: +22.000.000₫ (10/12)</title></circle>`;
    s += `<text x="${x(payIdx)}" y="${y(profile[payIdx].balance) - 10}" text-anchor="middle" font-size="10" font-weight="700" fill="#2e7d32">+22tr lương Chị</text>`;
  }

  // Vạch "hôm nay" 26/11.
  const todayIdx = profile.findIndex((p) => p.date === CYCLE.today);
  if (todayIdx >= 0) {
    s += `<line x1="${x(todayIdx)}" y1="${padT}" x2="${x(todayIdx)}" y2="${padT + innerH}" stroke="#8a6d1b" stroke-width="1.4" stroke-dasharray="3 3"/>`;
    s += `<text x="${x(todayIdx) + 4}" y="${padT + 12}" font-size="10" font-weight="700" fill="#8a6d1b">hôm nay 26/11</text>`;
  }

  // Nhãn ngày dưới trục.
  for (const mark of ['2026-11-25', '2026-12-01', '2026-12-10', '2026-12-24']) {
    const i = profile.findIndex((p) => p.date === mark);
    if (i < 0) continue;
    s += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#8a8271">${fmtDate(mark)}</text>`;
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = s;
}
