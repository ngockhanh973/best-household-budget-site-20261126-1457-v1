// main.js — router + nối các module lại. File này KHÔNG chứa logic tính
// toán: số liệu lấy từ cashflow.js, hình vẽ từ terrain.js, receipt từ
// receipts.js, từng trang từ bills.js / spend.js / whatif.js.

import { CYCLE, vnd, fmtDate, loadSpends } from './data.js';
import {
  dailyProfile, safePerDay, safeBuffer, brokeForecast,
  dangerWindow, nextBills, envelopeStatus, daysToPayday,
  spentSoFar, totalBills,
} from './cashflow.js';
import { renderTerrain } from './terrain.js';
import { renderBills } from './bills.js';
import { renderSpend } from './spend.js';
import { renderWhatif } from './whatif.js';
import { wireReceipts } from './receipts.js';

const page = document.querySelector('#page');

function ringSVG(daysLeft, totalDays) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const done = totalDays - daysLeft;
  const off = c * (1 - done / totalDays);
  return `<svg class="ring" viewBox="0 0 120 120" role="img"
      aria-label="Còn ${daysLeft} ngày tới ngày lương">
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="#e5ddcb" stroke-width="10"/>
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="#1d4d3b" stroke-width="10"
      stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"
      transform="rotate(-90 60 60)"/>
    <text x="60" y="56" text-anchor="middle" class="ring-num">${daysLeft}</text>
    <text x="60" y="74" text-anchor="middle" class="ring-sub">ngày nữa</text>
  </svg>`;
}

function renderDashboard() {
  const { profile, bills, spends } = dailyProfile(null);
  const safe = safePerDay(null);
  const buffer = safeBuffer(null);
  const fc = brokeForecast(null);
  const danger = dangerWindow();
  const next = nextBills(3);
  const envs = envelopeStatus(spends);
  const daysLeft = daysToPayday(CYCLE.today);

  const envStrip = envs.map((e) => {
    const pct = Math.min(100, Math.round((e.spent / e.budget) * 100));
    return `<div class="env-mini">
      <div class="env-head"><span>${e.icon} ${e.name}</span><b>${pct}%</b></div>
      <div class="env-bar"><div style="width:${pct}%"></div></div>
      <div class="env-nums"><span>Còn <b data-receipt="env-${e.id}">${vnd(Math.max(0, e.left))}</b></span>
      <span class="muted">/ ${vnd(e.budget)}</span></div>
    </div>`;
  }).join('');

  const logMini = spends.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5).map((s) => {
    const env = envs.find((e) => e.id === s.envelope);
    return `<li><span>${fmtDate(s.date)} · ${env ? env.name : ''} — ${s.note || ''}</span>
      <b>${vnd(s.amount)}</b></li>`;
  }).join('');

  const nextList = next.map((b) => {
    const d = Math.round((new Date(b.date) - new Date(CYCLE.today)) / 86400000);
    return `<li><span><b>${b.name}</b> — ${fmtDate(b.date)}</span>
      <b data-receipt="bill-${b.id}">${vnd(b.amount)}</b>
      <span class="muted">${d} ngày nữa</span></li>`;
  }).join('');

  const dip9 = profile.find((p) => p.date === '2026-12-09');
  page.innerHTML = `
  <section class="stat-row">
    <div class="stat-card ring-card">
      ${ringSVG(daysLeft, 30)}
      <div>
        <div class="stat-label">Tới ngày lương 25/12</div>
        <div class="stat-big">${daysLeft} ngày</div>
        <div class="stat-sub">${CYCLE.label} · hôm nay 26/11, ngày thứ 2 của kỳ</div>
      </div>
    </div>
    <div class="stat-card hero-card">
      <div class="stat-label">₫/ngày được tiêu an toàn</div>
      <div class="stat-big hero" data-receipt="safe-day">${vnd(safe.perDay)}</div>
      <div class="stat-sub">Tiền mặt ${vnd(safe.cashNow)} + lương Chị ${vnd(safe.futureIncome)}
      − hóa đơn còn lại ${vnd(safe.remainingBills)} − phong bì còn lại ${vnd(safe.remainingEnvelopes)}
      = còn tự do ${vnd(safe.free)} ÷ ${safe.days} ngày. Bấm vào số để xem cách tính.</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Phải giữ lại hôm nay</div>
      <div class="stat-big" data-receipt="buffer">${vnd(buffer)}</div>
      <div class="stat-sub">Số này đã có chủ (hóa đơn + phong bì trừ lương sắp về).
      Tiêu vào là cuối kỳ thiếu.</div>
    </div>
  </section>

  <section class="card">
    <h2>Địa hình tiền mặt — kỳ lương này tiền đi đâu, về đâu
      <span class="muted small">· bấm vào số để hỏi con số</span></h2>
    <svg id="dash-terrain" class="terrain" role="img"
      aria-label="Địa hình số dư dự báo kỳ 25/11 đến 24/12"></svg>
    <p class="terrain-note" data-receipt="profile">Ngày 9/12 số dư chỉ còn
      <b>${dip9 ? vnd(dip9.balance) : ''}</b> — sát đáy, trước khi lương Chị về 10/12 kéo lên lại.
      Hóa đơn lớn nhất là trả góp nhà 12.000.000₫ ngày 1/12.</p>
  </section>

  <section class="trio">
    <div class="card danger-card">
      <h2>⚠ Tuần nguy hiểm ${fmtDate(danger.start)}–${fmtDate(danger.end)}</h2>
      <p data-receipt="danger">${danger.cluster.map((b) => `${b.name} <b>${vnd(b.amount)}</b>`).join(' + ')}
      dồn 2 ngày liên tiếp, số dư chạm đáy
      <b data-receipt="broke">${vnd(fc.lowest.balance)}</b> ngày ${fmtDate(fc.lowest.date)}.</p>
      <p><a href="#/bills">Mở lịch hóa đơn để dời ngày →</a></p>
    </div>
    <div class="card">
      <h2>Hết tiền trước lương?</h2>
      <p data-receipt="broke"><b>Không chạm 0 trong kỳ này.</b><br>
      Đáy kỳ ${vnd(fc.lowest.balance)} vào ${fmtDate(fc.lowest.date)} — vẫn trên 0,
      nhưng chỉ hơn 0 đúng ${vnd(fc.lowest.balance)}.</p>
      <p><a href="#/whatif">Thử giả định để nới đáy ra →</a></p>
    </div>
    <div class="card">
      <h2>Tiếp theo phải trả</h2>
      <ul class="next-list" data-receipt="next-bill">${nextList}</ul>
      <p class="muted small">Tổng hóa đơn kỳ: <b data-receipt="total-bills">${vnd(totalBills(bills))}</b></p>
    </div>
  </section>

  <section class="duo">
    <div class="card">
      <h2>Phong bì linh hoạt — đã chi bao nhiêu?</h2>
      <div class="env-grid">${envStrip}</div>
      <p class="muted small">Đã chi chung ${vnd(spentSoFar(spends, CYCLE.today))} từ đầu kỳ.
      <a href="#/spend">Ghi thêm chi tiêu →</a></p>
    </div>
    <div class="card">
      <h2>Sổ chi — 5 khoản gần nhất</h2>
      <ul class="log-mini">${logMini}</ul>
      <p class="muted small">Số liệu là ví dụ của hộ mẫu Nhà An — thay bằng số nhà bạn
      ở trang Hóa đơn và Sổ chi.</p>
    </div>
  </section>`;

  renderTerrain(page.querySelector('#dash-terrain'), profile, { bills, danger });
}

const ROUTES = {
  '/dashboard': renderDashboard,
  '/bills': renderBills,
  '/spend': renderSpend,
  '/whatif': renderWhatif,
};

function route() {
  const hash = (location.hash || '#/dashboard').replace(/^#/, '');
  const path = hash.split('?')[0];
  const fn = ROUTES[path] || renderDashboard;
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + path);
  });
  fn(page);
  window.scrollTo(0, 0);
}

document.addEventListener('rerender', route);
window.addEventListener('hashchange', route);
wireReceipts();
route();
