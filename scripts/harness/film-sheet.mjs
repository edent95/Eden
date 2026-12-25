#!/usr/bin/env node
// 把一篇 Note 的片子每一段截几格，拼成一张联络表给人逐格看（规矩在 docs/notes-film.md）。
// 用法：node scripts/harness/film-sheet.mjs <slug> <预览网址> <输出.jpg> [--light] [--per 6]
// 预览要是 `npm run dev` / wt.mjs preview 起的那种（能直接取到 /components/story-film/<slug>.js）。
// 也会把每一段从头到尾按 0.05 秒走一遍，抓运行时报错。playwright 从 PLAYWRIGHT_DIR 或本机已装的仓库里找。
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { existsSync, writeFileSync } from 'node:fs';

const [slug, url, out, ...rest] = process.argv.slice(2);
if (!slug || !url || !out) { console.error('用法：node scripts/harness/film-sheet.mjs <slug> <预览网址> <输出.jpg> [--light] [--per 6]'); process.exit(2); }
const per = Number(rest.includes('--per') ? rest[rest.indexOf('--per') + 1] : 6), light = rest.includes('--light');
const where = [process.env.PLAYWRIGHT_DIR, process.cwd(), `${homedir()}/Developer/Skill/reanimate`, `${homedir()}/Developer/GitHub/DrRacingDashBoard`].filter(Boolean);
let chromium;
for (const dir of where) for (const name of ['playwright-core', 'playwright']) if (!chromium && existsSync(`${dir}/node_modules/${name}`)) chromium = createRequire(`${dir}/`)(name).chromium;
if (!chromium) { console.error('找不到 playwright，用 PLAYWRIGHT_DIR 指到装了它的项目'); process.exit(2); }

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async ({ slug, per, light }) => {
    const mod = await import(`/components/story-film/${slug}.js`);
    const canvas = document.createElement('canvas'); canvas.width = 800; canvas.height = 600;
    const g = canvas.getContext('2d'), shots = [], errors = [];
    const film = mod.createFilm(g, { ink: light ? '28,26,23' : '240,236,228' });
    const page2 = document.createElement('canvas'); page2.width = 800; page2.height = 600; const h = page2.getContext('2d');
    mod.CHAPTERS.forEach((chapter, index) => {
      film.go(index);
      const marks = Array.from({ length: per }, (_, k) => 1 + ((chapter.dur - 2) * k) / (per - 1));
      let t = 0, next = 0;
      try {
        while (t < chapter.dur - 0.05) {
          film.step(0.05); t += 0.05; g.setTransform(2, 0, 0, 2, 0, 0); film.paint(400, 300);
          if (next < marks.length && t >= marks[next]) { h.fillStyle = light ? '#f4f2ec' : '#141211'; h.fillRect(0, 0, 800, 600); h.drawImage(canvas, 0, 0); shots.push([`${index + 1} 段 · ${t.toFixed(1)}s`, page2.toDataURL('image/jpeg', 0.85)]); next += 1; }
        }
      } catch (error) { errors.push(`第 ${index + 1} 段 ${t.toFixed(2)}s：${error.message}`); }
    });
    return { shots, errors, labels: mod.CHAPTERS.map((chapter) => `${chapter.dur}s ${chapter.label.zh}`) };
  }, { slug, per, light });
  const sheet = await browser.newPage({ viewport: { width: per * 306, height: 100 } });
  await sheet.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${per},300px);gap:6px;background:#666;color:#fff;font:13px sans-serif">${result.shots.map(([text, src]) => `<div>${text}<br><img width=300 src="${src}"></div>`).join('')}`);
  // 图是 data URL，setContent 返回时不一定解码完；没等就截会得到一张只有标签的空表
  await sheet.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0));
  writeFileSync(out, await sheet.screenshot({ type: 'jpeg', quality: 82, fullPage: true }));
  console.log(out); result.labels.forEach((line, index) => console.log(`  ${index + 1}. ${line}`));
  if (result.shots.length === 0) { console.error('一格都没截到'); process.exitCode = 1; }
  if (result.errors.length) { console.error('运行时报错：\n' + result.errors.join('\n')); process.exitCode = 1; }
} finally { await browser.close(); }
