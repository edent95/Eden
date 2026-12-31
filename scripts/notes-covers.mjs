// 出 Notes 的封面图:node scripts/notes-covers.mjs [只出哪几张…]
// 从短片里取一格(那一行写了 cover:[第几拍, x, y, 看多宽]),竖版存成 public/notes-covers/<名字>.webp;
// 没有短片的 build notes 画在 components/lead-film/build-note-covers.js,另存一张横的 <名字>-wide.webp 放文章开头。
// 要本机有 Chrome(别处用 CHROME_PATH 指)。改了短片的封面那一格,重跑一次再提交图。
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { root } from './harness/lib.mjs';

const films = path.join(root, 'components/lead-film'), out = path.join(root, 'public/notes-covers');
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const only = process.argv.slice(2);
const names = readdirSync(films).filter((f) => f.endsWith('.js') && !['stage.js', 'props.js', 'sound.js', 'build-note-covers.js'].includes(f)).map((f) => f.slice(0, -3));

const page = `<!doctype html><meta charset="utf-8"><body><script type="module">
const save = (key, canvas) => { const p = document.createElement('p'); p.id = key; p.textContent = canvas.toDataURL('image/webp', 0.84); document.body.append(p); };
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const shoot = (key, mod, w = 800, h = 1000, wider = 1) => {
  const canvas = make(w, h), g = canvas.getContext('2d'), film = mod.createLeadFilm(g);
  if (film.cover) film.cover(wider);
  else { // 自带引擎的那支:整格画大,裁掉字幕带
    const big = make(1520, 1140); mod.createLeadFilm(big.getContext('2d')).draw(mod.STILL, 'zh');
    const [x, y, cw, ch] = mod.COVER ?? [360, 0, 776, 970]; g.drawImage(big, x, y, cw, ch, 0, 0, w, h);
  }
  save(key, canvas);
};
try {
  for (const name of ${JSON.stringify(names)}) shoot(name, await import('/' + name + '.js'));
  const { COVERS } = await import('/build-note-covers.js');
  for (const [name, mod] of Object.entries(COVERS)) { shoot(name, mod); shoot(name + '-wide', mod, 1400, 1050, 1.6); }
} catch (error) { document.body.append(Object.assign(document.createElement('pre'), { textContent: 'FAILED ' + error.stack })); }
</script>`;
const server = createServer((req, res) => {
  const name = path.basename(new URL(req.url, 'http://x').pathname);
  if (!name) return res.setHeader('content-type', 'text/html').end(page);
  try { res.setHeader('content-type', 'text/javascript').end(readFileSync(path.join(films, name))); } catch { res.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const profile = mkdtempSync(path.join(tmpdir(), 'notes-covers-'));
try {
  const { stdout } = await promisify(execFile)(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`, '--virtual-time-budget=60000', '--dump-dom', `http://127.0.0.1:${server.address().port}/`], { maxBuffer: 1 << 28, timeout: 120000 });
  const failed = stdout.match(/(?<=<pre>)FAILED [^<]+/);
  if (failed) throw new Error(failed[0]);
  const shots = [...stdout.matchAll(/<p id="([a-z0-9-]+)">data:image\/webp;base64,([^<]+)<\/p>/g)];
  const want = names.length + 8;
  if (shots.length !== want) throw new Error(`expected ${want} covers, got ${shots.length}`);
  mkdirSync(out, { recursive: true });
  for (const [, key, data] of shots) if (!only.length || only.includes(key)) { const file = Buffer.from(data, 'base64'); writeFileSync(path.join(out, `${key}.webp`), file); console.log(`${key}.webp ${Math.round(file.length / 1024)} KB`); }
} finally {
  server.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
