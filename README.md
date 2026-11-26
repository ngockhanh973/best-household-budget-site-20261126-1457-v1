# Nhà An — Ngân sách theo kỳ lương

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ngockhanh973/best-household-budget-site-20261126-1457-v1/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ngockhanh973/best-household-budget-site-20261126-1457-v1/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Người làm lương không sống theo tháng dương lịch — họ sống theo kỳ lương.
Site này chạy ngân sách của một gia đình theo kỳ lương 25 tháng này → 24
tháng sau, và trả lời đúng một câu hỏi mỗi sáng: **hôm nay nhà mình được
tiêu bao nhiêu mà vẫn đủ tới ngày lương?**

## Hộ mẫu

Nhà An — 4 người ở TP.HCM, 2 lương (Anh 28.000.000₫ về ngày 25, Chị
22.000.000₫ về ngày 10), trả góp nhà, 2 con đi học. Kỳ ví dụ 25/11 →
24/12/2026. Mọi số trên site đều là số của hộ này (ghi tay) hoặc tính ra
từ số đó bằng công thức hiển thị — không có số thống kê ngoài.

Số headline của kỳ này: **60.448₫/ngày được tiêu an toàn**. Tiền mặt hôm
nay 28.630.000₫ + lương Chị sắp về 22.000.000₫ − hóa đơn còn lại
35.247.000₫ − phong bì còn lại 13.630.000₫ = còn tự do 1.753.000₫, chia
29 ngày tới ngày lương.

## Site có gì

- **Tổng quan** — vòng đếm ngược tới ngày lương, tiền/ngày an toàn, tiền
  phải giữ lại (safe buffer 26.877.000₫), và **địa hình tiền mặt**: lương
  về là cao nguyên, hóa đơn tới hạn là vách dựng đứng, đoạn dưới ngưỡng
  an toàn tô đỏ. Tuần nguy hiểm 20–24/12 được gọi tên trước 2 tuần.
- **Hóa đơn** — lịch 30 ngày của kỳ lương. Kéo-thả một hóa đơn sang ngày
  khác (hoặc bấm ◀ ▶) là địa hình vẽ lại ngay, tuần va chạm tính lại
  ngay: đầu tháng 1–12/12 dồn 4 hóa đơn lớn, cuối kỳ 21–22/12 dồn 2 khoản
  một lần (ốm con + sửa xe).
- **Sổ chi** — ghi chi tiêu thật (chọn phong bì + số tiền + ngày), phong
  bì cập nhật ngay: đã chi bao nhiêu, còn bao nhiêu, bao nhiêu khoản.
  Chi trong phong bì thì tiền/ngày an toàn không đổi (đã nằm trong ngân
  sách); chi vượt phong bì thì số đó co lại ngay.
- **Giả định** — 3 thanh trượt: bỏ ăn ngoài mấy lần/tuần, đi chợ mấy
  lần/tuần, trả thêm gốc nhà bao nhiêu. Xem ngay tiền/ngày mới, số dư
  cuối kỳ mới, địa hình mới — và "đổi được cái gì": tiết kiệm tới Tết
  Đinh Mùi (mùng 1: 06/02/2027) đổi được mấy vé máy bay về quê.
- **Hỏi con số** — bấm vào bất kỳ con số nào cũng mở được receipt: số đó
  từ đâu ra, tính thế nào, đọc ngày nào.

## Cách chạy

```sh
node serve.ts
# mở http://localhost:8080
```

Site là file tĩnh thuần trong `app/` (vanilla JS, không framework, không
tải gì từ mạng), chạy được trên desktop và điện thoại. Dữ liệu bạn nhập
chỉ lưu trong trình duyệt của bạn.

## Cấu trúc source (mỗi file một việc)

- `app/data.js` — dữ liệu hộ mẫu + bộ nhớ trình duyệt
- `app/cashflow.js` — số dư dự báo từng ngày, tiền/ngày an toàn, ngày hết tiền, tuần nguy hiểm, safe buffer
- `app/terrain.js` — vẽ địa hình tiền mặt bằng SVG
- `app/bills.js` — lịch hóa đơn + kéo-thả dời ngày + tuần va chạm
- `app/spend.js` — sổ chi + phong bì
- `app/whatif.js` — 3 thanh trượt giả định + tiết kiệm tới Tết
- `app/receipts.js` — ngăn "Hỏi con số"
- `app/main.js` — router hash + nối các module lại
- `main.ts` — nộp bài: copy `app/` + `screenshots/` và ghi `dossier.json`
