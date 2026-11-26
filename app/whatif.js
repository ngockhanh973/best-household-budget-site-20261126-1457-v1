// whatif.js — trang Giả định: gạt 3 thanh trượt, xem ngay kỳ lương đổi
// ra sao. Mọi con số đều tính lại từ dữ liệu hộ mẫu, không số bịa:
//   - Bỏ ăn ngoài: 1 lần/tuần = 125.000₫ × 4 tuần = 500.000₫/tháng.
//   - Đi chợ 1 lần/tuần thay vì 3: mỗi lần đi chợ kèm ~150.000₫ mua ngoài
//     danh sách → bớt 1 lần/tuần = 600.000₫/tháng. (Ước tính từ thói quen
//     của hộ — chỉnh được, ghi rõ là ước tính.)
//   - Trả thêm gốc nhà: tiền chi thêm trong kỳ, trừ thẳng vào số dư;
//     lợi là bớt lãi những tháng sau (xem sao kê vay để biết lãi suất thật).
// Tiết kiệm tới Tết tính theo 72 ngày (26/11 → mùng 1 Tết 06/02/2027),
// tới cuối năm theo 35 ngày (26/11 → 31/12/2026). Vé máy bay là VÍ DỤ
// MINH HỌA (~2.500.000₫/vé, giá tham khảo — kiểm tra lại trước khi đặt).

import {
  CYCLE, TET_DATE, YEAR_END_DATE, TICKET_EXAMPLE_PRICE,
  vnd, daysBetween, fmtDate,
} from './data.js';
import { dailyProfile, safePerDay, brokeForecast } from './cashflow.js';
import { renderTerrain } from './terrain.js';

const MONTH_DAYS = 30;

function scenarioFromInputs(root) {
  return {
    eatOutSkippedPerWeek: Number(root.querySelector('#w-eatout').value),
    extraPrincipal: Number(root.querySelector('#w-principal').value),
    marketTripsPerWeek: Number(root.querySelector('#w-market').value),
  };
}

export function renderWhatif(root) {
  const scenario = { eatOutSkippedPerWeek: 1, extraPrincipal: 0, marketTripsPerWeek: 2 };
  const base = safePerDay(null);
  const tetDays = daysBetween(CYCLE.today, TET_DATE);
  const yearDays = daysBetween(CYCLE.today, YEAR_END_DATE);

  root.innerHTML = `
  <section class="page-head">
    <h1>Giả định — “nếu nhà mình đổi một thói quen…”</h1>
    <p>Gạt thanh trượt, xem ngay tiền/ngày an toàn, số dư cuối kỳ và địa hình
    đổi ra sao. Mọi mức tiết kiệm đều ghi rõ cách tính — bấm vào số để xem.</p>
  </section>
  <section class="card sliders">
    <div class="slider-row">
      <label for="w-eatout"><b>Bỏ ăn ngoài</b> — <span id="w-eatout-val">1 lần/tuần</span>
        <span class="muted">· mỗi lần 125.000₫ × 4 tuần = 500.000₫/tháng</span></label>
      <input id="w-eatout" type="range" min="0" max="3" step="1" value="1">
      <div class="slider-ends"><span>0 lần</span><span>3 lần/tuần</span></div>
    </div>
    <div class="slider-row">
      <label for="w-market"><b>Đi chợ</b> — <span id="w-market-val">2 lần/tuần</span>
        <span class="muted">· đang 3 lần/tuần; bớt 1 lần = 600.000₫/tháng (ước tính từ thói quen của hộ)</span></label>
      <input id="w-market" type="range" min="1" max="3" step="1" value="2">
      <div class="slider-ends"><span>1 lần/tuần</span><span>3 lần/tuần</span></div>
    </div>
    <div class="slider-row">
      <label for="w-principal"><b>Trả thêm gốc nhà</b> — <span id="w-principal-val">0₫/tháng</span>
        <span class="muted">· tiền chi thêm trong kỳ; lợi là bớt lãi những tháng sau</span></label>
      <input id="w-principal" type="range" min="0" max="2000000" step="500000" value="0">
      <div class="slider-ends"><span>0₫</span><span>2.000.000₫/tháng</span></div>
    </div>
  </section>
  <section class="stat-row" id="whatif-stats"></section>
  <section class="card">
    <h2>Địa hình nếu làm theo giả định này</h2>
    <svg id="whatif-terrain" class="terrain" role="img"
      aria-label="Địa hình số dư dự báo theo giả định"></svg>
    <p class="muted small" id="whatif-terrain-note"></p>
  </section>
  <section class="card" id="whatif-trade"></section>`;

  const update = () => {
    const sc = scenarioFromInputs(root);
    root.querySelector('#w-eatout-val').textContent = `${sc.eatOutSkippedPerWeek} lần/tuần`;
    root.querySelector('#w-market-val').textContent = `${sc.marketTripsPerWeek} lần/tuần`;
    root.querySelector('#w-principal-val').textContent = vnd(sc.extraPrincipal) + '/tháng';

    const now = safePerDay(sc);
    const fc = brokeForecast(sc);
    const monthlySave = sc.eatOutSkippedPerWeek * 500000
      + (3 - sc.marketTripsPerWeek) * 600000;
    const netMonthly = monthlySave - sc.extraPrincipal;
    const saveTet = Math.max(0, monthlySave) * (tetDays / MONTH_DAYS);
    const saveYear = Math.max(0, monthlySave) * (yearDays / MONTH_DAYS);
    const tickets = Math.floor(saveTet / TICKET_EXAMPLE_PRICE);

    const delta = now.perDay - base.perDay;
    root.querySelector('#whatif-stats').innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Tiền/ngày an toàn (giả định)</div>
        <div class="stat-big" data-receipt="safe-day">${vnd(now.perDay)}</div>
        <div class="stat-sub">${delta >= 0 ? '+' : ''}${vnd(delta)}/ngày so với kế hoạch gốc ${vnd(base.perDay)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Số dư cuối kỳ 24/12</div>
        <div class="stat-big" data-receipt="broke">${vnd(now.free)}</div>
        <div class="stat-sub">${fc.broke
          ? `⚠ Chạm 0 vào ${fmtDate(fc.brokeDate)} — trước ngày lương ${fc.daysUntil} ngày`
          : `Không chạm 0 — đáy ${vnd(fc.lowest.balance)} ngày ${fmtDate(fc.lowest.date)}`}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tiết kiệm thêm mỗi tháng</div>
        <div class="stat-big" data-receipt="whatif-save">${vnd(netMonthly)}</div>
        <div class="stat-sub">Ăn ngoài + chợ: ${vnd(monthlySave)}${sc.extraPrincipal ? ` − trả thêm gốc ${vnd(sc.extraPrincipal)}` : ''}</div>
      </div>`;

    const { profile, bills } = dailyProfile(sc);
    renderTerrain(root.querySelector('#whatif-terrain'), profile, { bills });
    root.querySelector('#whatif-terrain-note').textContent = fc.broke
      ? `Vệt đỏ cuối kỳ là số dư âm — giả định này làm nhà mình hết tiền trước ngày lương ${fmtDate(CYCLE.payday)}.`
      : 'Chưa có vệt đỏ: giả định này giữ số dư trên 0 tới hết kỳ.';

    root.querySelector('#whatif-trade').innerHTML = `
      <h2>Đổi được cái gì?</h2>
      <p>Tới <b>Tết Đinh Mùi (mùng 1: ${fmtDate(TET_DATE)}, còn ${tetDays} ngày)</b>:
      tiết kiệm thêm <b data-receipt="whatif-tet">${vnd(saveTet)}</b> —
      ${tickets > 0
        ? `đủ <b>${tickets} vé máy bay</b> về quê ăn Tết.`
        : 'chưa đủ 1 vé máy bay về quê.'}
      Tới <b>cuối năm (${fmtDate(YEAR_END_DATE)}, còn ${yearDays} ngày)</b>:
      thêm <b data-receipt="whatif-year">${vnd(saveYear)}</b>.</p>
      <p class="muted small">Vé máy bay ~${vnd(TICKET_EXAMPLE_PRICE)}/vé là VÍ DỤ MINH HỌA
      (giá tham khảo tháng 11/2026) — kiểm tra giá thật trước khi đặt.
      Tiết kiệm tính theo 30 ngày/tháng, từ hôm nay ${fmtDate(CYCLE.today)}.</p>`;
  };

  root.querySelectorAll('input[type=range]').forEach((el) => {
    el.addEventListener('input', update);
  });
  update();
}
