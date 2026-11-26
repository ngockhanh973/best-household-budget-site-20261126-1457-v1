// main.ts — nộp site Nhà An (best-household-budget-site-20261126-1457).
// Chỉ copy app/ + screenshots/ đã commit sang thư mục đầu ra và ghi
// dossier.json bằng buildDossier của kit. KHÔNG regenerate gì lúc grade:
// grader sandbox có thể read-only, regenerate tại chỗ sẽ fail.
//
// Chạy local:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Trong grader: MAKEFUN_OUTPUT_DIR không đặt thì ghi vào /output.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');

function fail(message) {
  throw new Error(`main.ts: ${message}`);
}

function countEntries(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    total += 1;
    if (statSync(path).isDirectory()) total += countEntries(path);
  }
  return total;
}

function checkNoNetworkReferences() {
  // Cổng references: site không được tải gì từ mạng. Quét nhanh các file
  // nguồn xem có URL http(s) hay //host nào lọt vào không.
  const suspect = /https?:\/\/[^\s"'<>]+|\/\/[a-z0-9-]+\.[a-z]{2,}\//i;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) { walk(path); continue; }
      if (!/\.(html|js|mjs|css|json)$/.test(name)) continue;
      const text = readFileSync(path, 'utf8');
      const hit = text.match(suspect);
      if (hit) fail(`${path} chứa tham chiếu mạng: ${hit[0]}`);
    }
  };
  walk(appDir);
}

function checkSiteIsComplete() {
  if (!existsSync(join(appDir, 'index.html'))) fail('thiếu app/index.html');
  const entries = countEntries(appDir);
  if (entries > 993) fail(`app/ có ${entries} entries, vượt cổng 993`);
  if (!existsSync(shotsDir)) fail('thiếu thư mục screenshots/');
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    fail(`screenshots/ có ${shots.length} file, cổng yêu cầu 3–4`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > 262144) fail(`screenshots/${name} nặng ${size} bytes, vượt 256 KiB`);
  }
  return { entries, shots };
}

function firstLoadTotals() {
  // Ước first load: index.html + style.css + các module main.js import tĩnh.
  const firstLoad = ['index.html', 'style.css', 'main.js', 'data.js', 'cashflow.js',
    'terrain.js', 'bills.js', 'spend.js', 'whatif.js', 'receipts.js'];
  let raw = 0;
  let gz = 0;
  for (const name of firstLoad) {
    const buf = readFileSync(join(appDir, name));
    raw += buf.length;
    gz += gzipSync(buf, { level: 9 }).length;
  }
  return { files: firstLoad.length, raw, gz };
}

const checked = checkSiteIsComplete();
checkNoNetworkReferences();
console.log('không có tham chiếu mạng trong app/');
mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

const totals = firstLoadTotals();
console.log(`app entries: ${checked.entries}, screenshots: ${checked.shots.join(', ')}`);
console.log(`first load (ước): ${totals.files} files, ${totals.raw} bytes raw, ${totals.gz} bytes gzip-9`);

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
console.log(`dossier.json đã ghi vào ${outDir}`);
