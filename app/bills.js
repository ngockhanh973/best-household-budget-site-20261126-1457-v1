// bills.js — trang Hóa đơn: lịch 30 ngày của kỳ lương, kéo-thả dời ngày
// hóa đơn, phát hiện tuần va chạm (≥2 hóa đơn lớn dồn trong 7 ngày).
// Dời ngày xong, địa hình tiền mặt vẽ lại ngay — không cần lưu, không
// cần tải lại trang.

import {
  CYCLE, BILLS, vnd, fmtDate, weekdayVN, parseISO, toISO,
  billsWithMovedDays, moveBill,
} from './data.js';
import { dailyProfile, collisionWeeks, dangerWindow, totalBills } from './cashflow.js';
import { renderTerrain } from './terrain.js';

let dragId = null;

export function renderBills(root) {
  const bills = billsWithMovedDays();
  const { profile } = dailyProfile(null);
  const clusters = collisionWeeks(bills);
  const danger = dangerWindow();
  const demoDrag = new URLSearchParams((location.hash.split('?')[1] || '')).get('drag');

  const days = profile.map((p) => p.date);
  const byDate = {};
  for (const b of bills) (byDate[b.date] ||= []).push(b);

  const clusterHtml = clusters.map((c) => {
    const sum = c.bills.reduce((s, b) => s + b.amount, 0);
    return `<div class="alert red" data-receipt="collision">
      <b>Va chạm ${fmtDate(c.start)}–${fmtDate(c.end)}:</b>
      ${c.bills.map((b) => `${b.name} ${vnd(b.amount)}`).join(' + ')}
      = <b>${vnd(sum)}</b> dồn trong ${c.bills.length} hóa đơn. Dời một hóa đơn
      sang tuần khác để giãn ra.</div>`;
  }).join('');

  const cells = days.map((iso) => {
    const d = parseISO(iso);
    const chips = (byDate[iso] || []).map((b) => {
      const ghost = demoDrag === b.id ? ' ghost-demo' : '';
      return `<div class="bill-chip${ghost}" draggable="true" data-bill="${b.id}"
        data-receipt="bill-${b.id}" title="Kéo sang ngày khác để dời hạn">
        <span class="chip-name">${b.name}</span>
        <span class="chip-amt">${vnd(b.amount)}</span></div>`;
    }).join('');
    const isDanger = iso >= danger.start && iso <= danger.end;
    const isToday = iso === CYCLE.today;
    const isPay = iso === '2026-12-10';
    return `<div class="day-cell${isDanger ? ' danger' : ''}${isToday ? ' today' : ''}"
        data-date="${iso}">
      <div class="day-head"><span>${weekdayVN(iso)} ${fmtDate(iso)}</span>
        ${isPay ? '<span class="pay-tag">+lương Chị</span>' : ''}</div>
      ${chips}
      ${demoDrag && iso === '2026-12-21' ? `<div class="bill-chip drop-hint">⬇ thả vào đây</div>` : ''}
    </div>`;
  }).join('');

  const rows = bills.slice().sort((a, b) => (a.date < b.date ? -1 : 1)).map((b) => {
    const d = parseISO(b.date);
    return `<tr data-bill-row="${b.id}">
      <td><b>${b.name}</b><br><span class="muted">${b.note}</span></td>
      <td class="num" data-receipt="bill-${b.id}">${vnd(b.amount)}</td>
      <td><span class="tag">${b.kind}</span></td>
      <td class="num">${weekdayVN(b.date)} ${fmtDate(b.date)}</td>
      <td class="num nowrap">
        <button class="step" data-move="${b.id}|-1" aria-label="Sớm hơn 1 ngày">◀</button>
        <button class="step" data-move="${b.id}|1" aria-label="Muộn hơn 1 ngày">▶</button>
      </td></tr>`;
  }).join('');

  root.innerHTML = `
  <section class="page-head">
    <h1>Lịch hóa đơn — ${CYCLE.label}</h1>
    <p>Tổng hóa đơn cố định trong kỳ: <b data-receipt="total-bills">${vnd(totalBills(bills))}</b>
    · Kéo một hóa đơn sang ngày khác (hoặc bấm ◀ ▶) để dời hạn — địa hình
    tiền mặt bên dưới vẽ lại ngay, tuần va chạm tính lại ngay.</p>
  </section>
  ${clusterHtml}
  <div class="alert" data-receipt="danger">
    <b>Tuần nguy hiểm ${fmtDate(danger.start)}–${fmtDate(danger.end)}:</b>
    ${danger.cluster.map((b) => `${b.name} ${vnd(b.amount)}`).join(' + ')}
    dồn 2 ngày liên tiếp, số dư chạm đáy
    <b data-receipt="broke">${vnd(danger.lowest ? danger.lowest.balance : 0)}</b>
    ngày ${danger.lowest ? fmtDate(danger.lowest.date) : ''} — dưới ngưỡng an toàn 2.000.000₫.
  </div>
  <section class="card">
    <h2>Lịch 30 ngày — bấm giữ một hóa đơn rồi thả sang ngày khác</h2>
    <div class="calendar">${cells}</div>
    <p class="muted small">Ô đỏ là tuần nguy hiểm. Ô viền vàng là hôm nay.
    Thẻ hóa đơn kéo được bằng chuột và bằng cảm ứng (giữ rồi kéo).</p>
  </section>
  <section class="card">
    <h2>Địa hình sau khi dời hóa đơn</h2>
    <svg id="bills-terrain" class="terrain" role="img"
      aria-label="Địa hình số dư dự báo sau khi dời hóa đơn"></svg>
    <p class="muted small">Vách đỏ là hóa đơn lớn. Bậc xanh 10/12 là lương Chị về.</p>
  </section>
  <section class="card">
    <h2>Tất cả hóa đơn trong kỳ</h2>
    <table class="bills-table">
      <thead><tr><th>Hóa đơn</th><th class="num">Số tiền</th><th>Loại</th>
      <th class="num">Tới hạn</th><th class="num">Dời ngày</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;

  renderTerrain(root.querySelector('#bills-terrain'), profile, { bills, danger });
  wireBillInteractions(root);
}

function wireBillInteractions(root) {
  // Nút ◀ ▶ dời ngày.
  root.querySelectorAll('[data-move]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [id, delta] = btn.dataset.move.split('|');
      shiftBill(id, Number(delta));
    });
  });
  // Kéo-thả bằng chuột / cảm ứng (pointer events, tự làm, không thư viện).
  root.querySelectorAll('.bill-chip[draggable]').forEach((chip) => {
    chip.addEventListener('pointerdown', (ev) => {
      if (chip.classList.contains('ghost-demo')) return;
      dragId = chip.dataset.bill;
      chip.classList.add('dragging');
      const ghost = chip.cloneNode(true);
      ghost.classList.add('drag-ghost');
      ghost.style.left = ev.clientX + 12 + 'px';
      ghost.style.top = ev.clientY - 10 + 'px';
      document.body.appendChild(ghost);
      const move = (e2) => {
        ghost.style.left = e2.clientX + 12 + 'px';
        ghost.style.top = e2.clientY - 10 + 'px';
        document.querySelectorAll('.day-cell').forEach((c) => c.classList.remove('drop-over'));
        const el = document.elementFromPoint(e2.clientX, e2.clientY);
        const cell = el && el.closest ? el.closest('.day-cell') : null;
        if (cell) cell.classList.add('drop-over');
      };
      const up = (e2) => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        ghost.remove();
        chip.classList.remove('dragging');
        const el = document.elementFromPoint(e2.clientX, e2.clientY);
        const cell = el && el.closest ? el.closest('.day-cell') : null;
        if (cell && dragId) shiftBill(dragId, 0, cell.dataset.date);
        dragId = null;
      };
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
  });
}

function shiftBill(id, delta, toDate) {
  const bills = billsWithMovedDays();
  const bill = bills.find((b) => b.id === id);
  if (!bill) return;
  let target = toDate;
  if (!target) {
    const d = parseISO(bill.date);
    d.setDate(d.getDate() + delta);
    target = toISO(d);
  }
  if (target < CYCLE.start || target > CYCLE.end) return;
  moveBill(id, target);
  // Vẽ lại trang để lịch, va chạm và địa hình cập nhật cùng lúc.
  document.dispatchEvent(new CustomEvent('rerender'));
}
