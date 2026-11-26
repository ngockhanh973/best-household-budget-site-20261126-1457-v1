// spend.js — trang Sổ chi: ghi chi tiêu mới, xem từng phong bì còn bao
// nhiêu, xóa khoản đã ghi nhầm. Ghi xong, tiền/ngày an toàn và địa hình
// ở các trang khác tính lại ngay (dữ liệu lưu trong trình duyệt).

import {
  CYCLE, ENVELOPES, vnd, fmtDate, loadSpends, saveSpends, SEED_SPENDS,
} from './data.js';
import { envelopeStatus, spentSoFar } from './cashflow.js';

export function renderSpend(root) {
  const spends = loadSpends();
  const envs = envelopeStatus(spends);
  const totalSpent = spentSoFar(spends, CYCLE.today);

  const envCards = envs.map((e) => {
    const pct = Math.min(100, Math.round((e.spent / e.budget) * 100));
    const over = e.spent > e.budget;
    return `<div class="env-card${over ? ' over' : ''}">
      <div class="env-head"><span class="env-icon">${e.icon}</span><b>${e.name}</b></div>
      <div class="env-bar"><div style="width:${pct}%"></div></div>
      <div class="env-nums"><span>Đã chi <b data-receipt="env-${e.id}">${vnd(e.spent)}</b></span>
      <span>Còn <b>${vnd(Math.max(0, e.left))}</b> / ${vnd(e.budget)}</span></div>
      <div class="env-count">${pct}% ngân sách · ${spends.filter((s) => s.envelope === e.id).length} khoản đã ghi</div>
    </div>`;
  }).join('');

  const logRows = spends.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((s) => {
    const env = ENVELOPES.find((e) => e.id === s.envelope);
    return `<tr>
      <td>${fmtDate(s.date)}</td>
      <td>${env ? env.icon + ' ' + env.name : s.envelope}</td>
      <td>${s.note || '—'}</td>
      <td class="num"><b>${vnd(s.amount)}</b></td>
      <td><button class="step" data-del="${s.id}" aria-label="Xóa khoản này">✕</button></td>
    </tr>`;
  }).join('');

  root.innerHTML = `
  <section class="page-head">
    <h1>Sổ chi — đã chi ${vnd(totalSpent)} từ đầu kỳ</h1>
    <p>Ghi khoản nào là tiền/ngày an toàn co lại ngay khoản đó. Số ghi thêm
    chỉ lưu trong trình duyệt của bạn, không gửi đi đâu.</p>
  </section>
  <section class="card">
    <h2>Ghi một khoản chi</h2>
    <form id="spend-form" class="spend-form">
      <label>Phong bì
        <select name="envelope" required>
          ${ENVELOPES.map((e) => `<option value="${e.id}">${e.icon} ${e.name}</option>`).join('')}
        </select></label>
      <label>Số tiền (₫)
        <input name="amount" type="number" min="1000" step="1000" placeholder="VD: 250000" required></label>
      <label>Ngày
        <input name="date" type="date" value="${CYCLE.today}" min="${CYCLE.start}" max="${CYCLE.end}" required></label>
      <label>Ghi chú
        <input name="note" type="text" maxlength="60" placeholder="VD: Chợ sáng"></label>
      <button type="submit" class="btn">+ Ghi chi tiêu</button>
    </form>
    <p class="muted small">Ví dụ: phong bì Ăn ngoài còn 1.410.000₫ — ghi thêm 85.000₫ ăn
    trưa thì tiền/ngày an toàn không đổi, vì khoản này đã nằm trong ngân sách
    phong bì. Chỉ khi chi <b>vượt</b> phong bì thì số đó mới co lại ngay:
    vượt 100.000₫ là mất 3.448₫/ngày (100.000 ÷ 29 ngày).</p>
  </section>
  <section class="card">
    <h2>Phong bì linh hoạt — còn bao nhiêu trong kỳ</h2>
    <div class="env-grid">${envCards}</div>
  </section>
  <section class="card">
    <h2>Đã ghi trong kỳ <span class="muted">(${spends.length} khoản)</span></h2>
    <table class="bills-table">
      <thead><tr><th>Ngày</th><th>Phong bì</th><th>Ghi chú</th><th class="num">Số tiền</th><th></th></tr></thead>
      <tbody>${logRows}</tbody>
    </table>
    <p><button class="step" id="reset-spends">Khôi phục số mẫu ban đầu</button></p>
  </section>`;

  root.querySelector('#spend-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const amount = Number(fd.get('amount'));
    if (!amount || amount <= 0) return;
    const spendsNow = loadSpends();
    spendsNow.push({
      id: 'u' + Date.now(),
      date: String(fd.get('date') || CYCLE.today),
      envelope: String(fd.get('envelope')),
      amount,
      note: String(fd.get('note') || '').slice(0, 60),
    });
    saveSpends(spendsNow);
    document.dispatchEvent(new CustomEvent('rerender'));
  });
  root.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      saveSpends(loadSpends().filter((s) => s.id !== btn.dataset.del));
      document.dispatchEvent(new CustomEvent('rerender'));
    });
  });
  root.querySelector('#reset-spends').addEventListener('click', () => {
    saveSpends(SEED_SPENDS.map((s) => ({ ...s })));
    document.dispatchEvent(new CustomEvent('rerender'));
  });
}
