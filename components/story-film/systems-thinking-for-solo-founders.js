// 《做回路，不做清单》旁边那条片子：六节六段，连着演，没有背景。
// 贯穿全片的是同一个人（青绿上衣）和两样东西：手里那卷只会变长的清单，和那只转起来会自己喂自己的轮子。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, SKIN, DARK } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, founder: plain(SKIN, DARK, '#2f9e8f', '#26867a', '#3b4a6b', '#2f3c58', { sleeve: 1 }) }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini } = props(K, S);

  // —— 这一篇自己的道具 ——
  const PAPER = '#f1ead6', WOOD = '#8a6a4a', GOLD = '#e9b53f', WC = ['#e0563f', '#3f8fc7', '#7fae8f', '#b0688a'];
  const lin = (s, a, b) => cl((s - a) / (b - a));
  const frame = (x, y, w, h, a = 0.3, lw = 1) => limb([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], ink(a), lw);
  /** 清单：一卷纸从 (x, y) 往下垂 len 长，每 6 一行（一个小方框一条线） */
  const scroll = (x, y, len) => { box(x - 9, y, 18, len, PAPER, 1.5); frame(x - 9, y, 18, len, 0.3, 0.9); for (let n = 0; n * 6 + 6 <= len; n++) { box(x - 6.6, y + 2 + n * 6, 2.6, 2.6, '#c2413c'); box(x - 2.4, y + 2.6 + n * 6, 8.6, 1.3, '#8a7a66'); } oval(x, y + len, 10, 2.6, '#d8cfb6'); };
  /** 轮子：金圈、四根彩辐，ang 转到哪；lit 自己转的时候发亮 */
  const wheel = (x, y, r, ang, lit = 0) => { glow(x, y, r * 1.8, 0.4 * lit, '255,214,120'); g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = GOLD; g.lineWidth = Math.max(2, r * 0.15); g.stroke(); for (let n = 0; n < 4; n++) { const a = ang + (n * TAU) / 4, p = [x + Math.cos(a) * r, y + Math.sin(a) * r]; limb([[x, y], p], WC[n], Math.max(1.6, r * 0.09)); oval(p[0], p[1], r * 0.17, r * 0.17, WC[n]); } oval(x, y, r * 0.2, r * 0.2, '#b97a1e'); };
  const env = (x, y, k = 1, rot = 0, c = null) => put(x, y, k, () => { box(-8, -5.5, 16, 11, PAPER, 1.5); frame(-8, -5.5, 16, 11, 0.45, 0.9); limb([[-7.4, -4.8], [0, 1], [7.4, -4.8]], '#8f7f62', 1); if (c) box(-8, 2.4, 16, 3, c, 1); }, rot);
  /** 一天：虚线弧上的太阳，u 0 早上 → 1 落下去 */
  const day = (cx, cy, r, u) => { g.beginPath(); g.arc(cx, cy, r, Math.PI, TAU); g.setLineDash([2, 4]); g.strokeStyle = ink(0.25); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); const a = Math.PI + cl(u) * Math.PI, sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r, d = ramp(u, 0.78, 1); glow(sx, sy, 22, 0.5 * (1 - d), '255,200,90'); oval(sx, sy, 7.4, 7.4, mix([242, 193, 78], [140, 140, 150], d)); };
  /** 从 (x0,y0) 拱到 (x1,y1) 的绳，画到 p 为止；返回绳头 */
  const arch = (x0, y0, x1, y1, h, p, c, w) => { const pts = [], N = 14; for (let i = 0; i <= N; i++) { const u = (i / N) * cl(p); pts.push([lerp(x0, x1, u), lerp(y0, y1, u) - 4 * h * u * (1 - u)]); } if (p > 0.02) limb(pts, c, w); return pts[N]; };
  const along = (P, u) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const d = cl(u) * L[L.length - 1]; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)]; };
  const chair = (x) => { limb([[x - 15, G - 30], [x - 15, G - 64]], WOOD, 3); box(x - 17, G - 33, 26, 4, WOOD, 1.5); limb([[x - 14, G - 29], [x - 14, G + 2]], WOOD, 2.6); limb([[x + 6, G - 29], [x + 6, G + 2]], WOOD, 2.6); };
  const block = (x, y, w, h, c, d, rot = 0) => put(x + w / 2, y + h / 2, 1, () => { box(-w / 2, -h / 2, w, h, c, 2); box(-w / 2, h / 2 - 5, w, 5, d, 2); }, rot);
  const ball = (x, y, c = '#f4c653', r = 4) => { oval(x, y, r + 0.9, r + 0.9, c === '#f4c653' ? '#b97a1e' : 'rgba(0,0,0,.35)'); oval(x, y, r, r, c); oval(x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.22, 'rgba(255,255,255,.55)'); };

  // 一：十根桩上的四十五条线（先连偶数那五根之间的十条）
  const LINKS = []; for (let p = 0; p < 10; p += 2) for (let q = p + 2; q < 10; q += 2) LINKS.push([p, q]);
  for (let p = 0; p < 10; p++) for (let q = p + 1; q < 10; q++) if (p % 2 || q % 2) LINKS.push([p, q]);
  // 六：滚珠什么时候放出来
  const SEG = [[0.5, 2.6, 0.7], [2.6, 4.4, 5], [6.8, 9.6, 3]];
  const emitted = (s) => SEG.reduce((n, [a, b, r]) => n + r * cl(s - a, 0, b - a), 0);
  const emitAt = (n) => { let acc = 0; for (const [a, b, r] of SEG) { const m = r * (b - a); if (n < acc + m) return a + (n - acc) / r; acc += m; } return 99; };
  const OLD = [[136, 150], [352, 161], [361, 170], [352, 180], [152, 192], [143, 202], [152, 212], [326, 224], [340, 238]], NEW = [[136, 150], [326, 216], [340, 238]];
  const ROCK = [1, 0.86, 0.97, 0.82, 1, 0.9, 0.84, 0.98, 0.88];

  return [
    { // 一：搬来一只新箱子，绳子一根牵一根 → 圆架上五根桩十条线，十根桩四十五条
      dur: 16, still: 14.4, label: { zh: '每添一样东西，就多出一串牵连；五根桩十条线，十根桩四十五条。', en: 'Every new part adds links: five pegs make ten strings, ten pegs make forty-five.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6, 6.8), b = ramp(t, 6.2, 7);
        fade(a, () => {
          ground(); const walk = ramp(t, 0.4, 2.4), set = ramp(t, 2.4, 3.2), up = ramp(t, 3.3, 4), fx = lerp(44, 128, walk), k = 0.9, T0 = 3.3, XS = [162, 218, 274, 330], C = ['#e0863f', '#3f8fc7', '#b0688a', '#7fae8f'], D = ['#c9702f', '#3277a8', '#955673', '#6a9479'];
          const jig = (j) => [0, 1.9].reduce((s, m) => { const d = t - (T0 + 0.5 + (j - 1) * 0.55 + m); return s + (d > 0 ? Math.sin(d * 15) * 5 * Math.exp(-d * 2.4) : 0); }, 0);
          for (let j = 1; j < 4; j++) { shade(XS[j], 18); block(XS[j] - 15 + jig(j), G - 26, 30, 28, C[j], D[j], jig(j) * 0.02); }
          const cx = lerp(fx + 25, XS[0], set), cy = lerp(G - 62, G - 26, set); shade(fx); if (set > 0.9) shade(XS[0], 18);
          person('founder', fx, G, { k, step: walk > 0.02 && walk < 0.98 ? now * 7 : null, lean: 0.62 * Math.sin(Math.PI * set), h1: set < 0.97 ? [(cx - fx) / k, (cy + 12 - G) / k] : [20, lerp(-40, -66, up)], h2: set < 0.97 ? [(cx - 5 - fx) / k, (cy + 14 - G) / k] : undefined });
          block(cx - 15, cy, 30, 28, C[0], D[0]);
          if (up > 0.05) fade(up, () => scroll(fx + 20 * k, G - 66 * k, 24 + 6 * ramp(t, 4.2, 4.9)));
          for (let i = 0; i < 3; i++) { const p = ramp(t, T0 + i * 0.55, T0 + 0.5 + i * 0.55); arch(XS[i], G - 27, XS[i + 1], G - 27, 22, p, '#a8987a', 2); for (const m of [0, 1.9]) { const u = lin(t, T0 + i * 0.55 + m, T0 + 0.5 + i * 0.55 + m); if (u > 0.02 && u < 0.98) { const q = arch(XS[i], G - 27, XS[i + 1], G - 27, 22, u, 'rgba(0,0,0,0)', 0.1); glow(q[0], q[1], 14, 0.6, '255,200,90'); oval(q[0], q[1], 3, 3, '#f4c653'); } } }
        });
        fade(b, () => {
          ground(); const cx = 254, cy = 144, R = 92, P = (n) => { const q = -Math.PI / 2 + (n * TAU) / 10; return [cx + Math.cos(q) * R, cy + Math.sin(q) * R]; };
          limb([[cx - 34, G + 3], [cx - 14, cy + R]], WOOD, 4); limb([[cx + 34, G + 3], [cx + 14, cy + R]], WOOD, 4); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.strokeStyle = WOOD; g.lineWidth = 5; g.stroke();
          const more = ramp(t, 10, 10.7), shown = t < 10.6 ? 10 * lin(t, 7.3, 9.6) : 10 + 35 * lin(t, 10.6, 14), full = ramp(t, 13.6, 14.4);
          LINKS.forEach(([p, q], i) => { const f = cl(shown - i); if (f <= 0) return; const A = P(p), B = P(q), fresh = cl(1 - (shown - i) / 4) * (1 - full), w = Math.sin(now * 3.4 + i * 1.7) * (0.6 + 2.2 * full), mx = (A[0] + B[0]) / 2 + ((B[1] - A[1]) / R) * w, my = (A[1] + B[1]) / 2 - ((B[0] - A[0]) / R) * w; g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(lerp(A[0], mx, f), lerp(A[1], my, f), lerp(A[0], B[0], f), lerp(A[1], B[1], f)); g.strokeStyle = fresh > 0.05 ? `rgba(233,181,63,${0.5 + 0.5 * fresh})` : ink(0.42); g.lineWidth = fresh > 0.05 ? 1.8 : 1; g.stroke(); });
          for (let n = 0; n < 10; n++) { const A = P(n), v = n % 2 ? more : 1; if (v > 0.02) fade(v, () => { oval(A[0], A[1], 6.4, 6.4, '#5d4034'); oval(A[0], A[1], 4.6, 4.6, [...WC, '#e0863f'][(n >> 1) % 5]); }); }
          shade(78); person('founder', 78, G, { k: 0.95, h1: [22, -72], nod: 0.28 * full, lean: 0.06 * full, breath: Math.sin(now * 2) * 0.5 }); scroll(78 + 22 * 0.95, G - 72 * 0.95, lerp(30, 60, ramp(t, 10, 11.4)));
        });
      },
    },
    { // 二：亲手一封封回，信堆比一天长得快 → 搭一次分拣机，信多了，人坐着
      dur: 16, still: 13.4, label: { zh: '亲手回信，信堆比一天长得快；把时间花一次，搭好分拣机，信再多人也不用加班。', en: 'Hand-written replies lose to the pile; build the sorter once and volume grows without your hours.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.8, 7.6), b = ramp(t, 7, 7.8);
        fade(a, () => {
          ground(); const u = cl(t / 6.4), n0 = Math.floor(2 + 40 * u * u), top = G - 5 - n0 * 4.2, ph = 0.35 * t + 0.045 * t * t;
          day(116, 150, 84, u); chair(96); box(120, G - 50, 76, 5, '#8a5f45', 2); box(126, G - 45, 4, 47, '#8a5f45'); box(186, G - 45, 4, 47, '#8a5f45');
          scroll(184, G - 48, 12 + 30 * u); shade(104, 22);
          person('founder', 96, G, { k: 0.88, sit: 1, seat: 38, lean: 0.14, nod: 0.12 + 0.24 * ramp(t, 4.4, 6.2), h1: [34 + Math.sin(now * 9) * 3, -64 + Math.cos(now * 7) * 1.4], h2: [26, -60] }); env(150, G - 55, 0.9, 0.05);
          { const ur = mod(t / 1.4); fade(Math.sin(Math.PI * ur), () => env(lerp(150, 52, ur), lerp(G - 58, 84, ur) - Math.sin(Math.PI * ur) * 16, 0.85, -ur * 2, '#2f9e8f')); }
          shade(262, 20); for (let n = 0; n < n0; n++) env(262 + Math.sin(n * 2.1) * 5, G - 5 - n * 4.2, 1, Math.sin(n * 1.7) * 0.12);
          for (let n = 0; n < 6; n++) { if (n > 1.5 + 4.5 * u) continue; const q = mod(ph + n / 6); fade(Math.min(1, q * 5, (1 - q) * 6), () => env(lerp(388, 262, q), lerp(44, top - 6, q) - Math.sin(Math.PI * q) * 30, 1, q * 5 + n)); }
        });
        fade(b, () => {
          ground(); const ph = 0.45 * t + 0.55 * Math.max(0, t - 11.4) * ramp(t, 11.4, 13), TG = ['#e0563f', '#3f8fc7', '#7fae8f'];
          chair(96); const back = ramp(t, 9, 10.7), sit = ramp(t, 10.8, 11.6), fx = lerp(214, 96, back), mv = back > 0.02 && back < 0.98;
          poly([[262, 66], [358, 66], [326, 104], [294, 104]], ink(0.14)); limb([[262, 66], [294, 104]], ink(0.55), 2); limb([[358, 66], [326, 104]], ink(0.55), 2);
          for (let j = 0; j < 3; j++) { const bx = 246 + j * 47; limb([[274 + j * 36, 148], [bx + 17, 200]], ink(0.4), 2.4); box(bx, 206, 34, 46, ink(0.1), 3); limb([[bx, 206], [bx, 252], [bx + 34, 252], [bx + 34, 206]], ink(0.6), 2); box(bx + 1, 238, 32, 6, TG[j]); const cnt = Math.min(6, Math.floor((ph + 0.4) / 1.2)); for (let n = 0; n < cnt; n++) env(bx + 17, 232 - n * 3.6, 0.85, 0, TG[j]); }
          box(250, 104, 120, 44, '#55627e', 6); for (let j = 0; j < 3; j++) box(266 + j * 36, 138, 16, 6, TG[j], 2); wheel(310, 122, 13, ph * TAU, 0.6);
          for (let n = 0; n < 5; n++) { const q = mod(ph + n / 5), j = mod(n + Math.floor(ph + n / 5), 3); if (q < 0.36) fade(Math.min(1, q * 8), () => env(lerp(388, 310, q / 0.36), lerp(26, 92, q / 0.36) - Math.sin((Math.PI * q) / 0.36) * 18, 1, q * 9 + n)); else if (q > 0.5 && q < 0.82) { const v = (q - 0.5) / 0.32; env(lerp(274 + j * 36, 263 + j * 47, v), lerp(152, 214, v), 0.85, 0, TG[j]); } }
          for (let n = 0; n < 3; n++) { const q = mod(ph + n / 3 + 0.5); fade(Math.min(1, q * 6, (1 - q) * 4), () => env(lerp(248, 56, q), lerp(124, 78, q) - Math.sin(Math.PI * q) * 26, 0.85, -q * 1.5, TG[mod(n + Math.floor(ph + n / 3 + 0.5), 3)])); }
          shade(fx, 16 + 6 * sit); person('founder', fx, G, { k: 0.88, face: mv ? -1 : 1, step: mv ? now * 7 : null, sit, seat: 38, nod: -0.08 * sit, h1: back < 0.02 ? [36, -80 + Math.sin(now * 10) * 2.4] : undefined, h2: back < 0.02 ? [30, -64] : undefined });
        });
      },
    },
    { // 三：轮子（引擎）推一下就自己越转越大 → 雪橇（刹车）越堆越重，暗掉的两块从预留的斜板卸下去
      dur: 17, still: 6, label: { zh: '会自己喂自己的轮子是引擎；越堆越重的雪橇是刹车，要先留好卸货的出口。', en: 'A wheel that feeds itself is the engine; a sled that keeps getting heavier is the brake, so plan its exit.' },
      draw(t, now) {
        const a = 1 - ramp(t, 7.4, 8.2), b = ramp(t, 7.6, 8.4);
        fade(a, () => {
          ground(); const ang = 0.9 * t + 0.12 * t * t, laps = ang / TAU, r = 38 + 24 * cl(laps / 2.2), cx = 206, cy = G - 8 - r, k = 0.9;
          const push = 1 - ramp(t, 1.3, 1.8), back = ramp(t, 1.7, 2.9), fx = lerp(146, 92, back), mv = back > 0.02 && back < 0.98;
          for (let n = 0; n < 3; n++) { const q = mod(laps * 1.2 + n / 3); g.beginPath(); g.arc(cx + r * 0.6, cy - 8, r * 0.6 + 12 + q * 58, -0.62, 0.3); g.strokeStyle = ink(0.5 * (1 - q) * cl(laps * 3)); g.lineWidth = 2; g.stroke(); }
          limb([[cx - 20, G + 3], [cx, cy], [cx + 20, G + 3]], WOOD, 4); wheel(cx, cy, r, ang, cl(laps / 1.6));
          const M = 2 + laps * 5; for (let i = 11; i >= 0; i--) { const v = cl(M - i), rowB = i >= 6; if (v > 0.02) fade(v, () => mini(292 + (i % 6) * 15 + (rowB ? 7 : 0) + 16 * (1 - v), G + 2 - (rowB ? 4 : 0), rowB ? 1.25 : 1.5, [...WC, '#e9c46a', '#6f8fae'][(i * 5) % 6])); }
          if (laps > 0.35) for (let n = 0; n < 3; n++) { const q = mod(laps * 1.6 + n / 3), x = lerp(318, cx + r * 0.3, q), y = lerp(G - 34, cy - r * 0.7, q) - Math.sin(Math.PI * q) * 44; fade(Math.min(1, q * 5, (1 - q) * 5), () => { box(x - 3.5, y - 4.5, 7, 9, PAPER, 1); frame(x - 3.5, y - 4.5, 7, 9, 0.3, 0.7); box(x - 2, y - 2.4, 4, 1.2, '#2f9e8f'); }); }
          shade(fx); person('founder', fx, G, { k, face: mv ? -1 : 1, step: mv ? now * 7 : null, lean: 0.24 * push, h1: push > 0.3 ? [(cx - r - fx + 2) / k, -56 + Math.sin(t * 5) * 8] : undefined, h2: push > 0.3 ? [(cx - r - fx) / k, -44] : undefined, nod: -0.1 * back });
        });
        fade(b, () => {
          const vAt = (s) => 1 - 0.21 * (ramp(s, 8.6, 8.9) + ramp(s, 9.7, 10) + ramp(s, 10.8, 11.1) + ramp(s, 11.9, 12.2)) + 0.2 * (ramp(s, 13.4, 14) + ramp(s, 14.1, 14.7));
          let dist = 0; for (let s = 7; s < t; s += 0.05) dist += vAt(s) * 0.05; const v = vAt(t), D = dist * 46, fx = 266, k = 0.92;
          ground(); for (let n = 0; n < 9; n++) { const x = 380 - mod(D + n * 40, 360); limb([[x, G + 3], [x - 5, G + 9]], ink(0.3 * cl(Math.min((x - 20) / 30, (380 - x) / 30))), 1.4); }
          limb([[94, G - 8], [74, G + 2]], ink(0.55), 3); limb([[86, G + 1], [196, G + 1], [206, G - 8]], '#55483e', 3); box(92, G - 10, 108, 6, WOOD, 2);
          limb([[fx - 15 * k, G - 50 * k], [200, G - 8]], '#a8987a', 2);
          const SL = [[98, G - 36], [150, G - 36], [98, G - 62], [150, G - 62]], C = ['#e0863f', '#3f8fc7', '#b0688a', '#7fae8f'], Dk = ['#c9702f', '#3277a8', '#955673', '#6a9479'], LAND = [8.6, 9.7, 10.8, 11.9], OFF = [0, 0, 13.4, 14.1], USE = [0.9, 0.75, 0.16, 0.1];
          SL.forEach(([x, y], i) => { const q = ramp(t, LAND[i] - 0.55, LAND[i]), s = OFF[i] ? ramp(t, OFF[i], OFF[i] + 0.8) : 0, bx = x - s * (x - 30), by = y - (1 - q * q) * 96 + ramp(s, 0.45, 0.9) * (G - 24 - y); fade(q * (1 - ramp(s, 0.8, 1)), () => { block(bx, by, 46, 26, C[i], Dk[i], -s * 0.5); if (s < 0.05) { const on = USE[i] > 0.5; if (on) glow(bx + 38, by + 7, 10, 0.5 + 0.3 * Math.sin(now * 4 + i), '255,214,120'); oval(bx + 38, by + 7, 3.2, 3.2, on ? '#fff0c0' : '#6d6f78'); box(bx + 5, by + 12, 24, 3.4, 'rgba(0,0,0,.28)', 1); box(bx + 5, by + 12, 24 * USE[i], 3.4, '#fff0c0', 1); } }); });
          shade(fx); person('founder', fx, G, { k, step: D * 0.105, lean: 0.08 + 0.5 * (1 - v), nod: 0.2 * (1 - v), h1: [14, -50], h2: [-15, -50] });
        });
      },
    },
    { // 四：贴着支点推到天黑，石头不动；走到长的一头一只手压起来 → 信从四面八方砸来；立一条规则（只从一个口进），信自己排成一摞
      dur: 16, still: 7, label: { zh: '贴着支点多推几小时，石头不动；换到长的一头，或改一条规则，一只手就推得动。', en: 'Hours of pushing near the pivot move nothing; move to the long end, or change one rule, and one hand is enough.' },
      draw(t, now) {
        const a = 1 - ramp(t, 8.2, 9), b = ramp(t, 8.4, 9.2);
        fade(a, () => {
          ground(); const px = 258, py = 206, sA = ramp(t, 0.8, 1.4) * (1 - ramp(t, 3.3, 3.7)), press = ramp(t, 5.5, 6.5), k = 0.9;
          const phi = 0.26 - 0.014 * sA * (1 + Math.sin(now * 11)) - 0.32 * press + 0.012 * press * Math.sin(now * 2.2), at = (d, up = 0) => [px + d * Math.cos(phi) + up * Math.sin(phi), py + d * Math.sin(phi) - up * Math.cos(phi)];
          fade(1 - ramp(t, 3.7, 4.4), () => day(150, 118, 74, lin(t, 0.4, 3.5)));
          poly([[px - 18, G + 3], [px, py + 3], [px + 18, G + 3]], '#6b7a8f'); const R0 = at(74, 27);
          glow(R0[0], R0[1] + 30, 34, 0.45 * press, '255,214,120'); poly(ROCK.map((q, n) => { const w = (n * TAU) / 9 + phi; return [R0[0] + Math.cos(w) * 27 * q, R0[1] + Math.sin(w) * 25 * q]; }), '#8c8f9a'); poly([0, 1, 2, 3].map((n) => { const w = (n * TAU) / 9 + phi + 3.6; return [R0[0] + Math.cos(w) * 27 * ROCK[n + 5] * (n % 3 ? 1 : 0.2), R0[1] + Math.sin(w) * 25 * ROCK[n + 5] * (n % 3 ? 1 : 0.2)]; }), '#6f727e');
          limb([at(-186), at(94)], WOOD, 6);
          const walk = ramp(t, 3.7, 5.3), fx = lerp(200, 68, walk), mv = walk > 0.02 && walk < 0.98, H = at(-40, 3), Lh = at(-178, 3);
          shade(fx); person('founder', fx, G, { k, face: mv ? -1 : 1, step: mv ? now * 7 : null, lean: 0.26 * sA + 0.3 * press + (sA > 0.5 ? Math.sin(now * 11) * 0.02 : 0), nod: 0.2 * sA,
            h1: walk < 0.02 ? [(H[0] - fx) / k, (H[1] - G) / k] : walk > 0.98 ? [(Lh[0] - fx) / k, (Lh[1] - G) / k] : undefined, h2: walk < 0.02 ? [(H[0] - 8 - fx) / k, (H[1] + 1 - G) / k] : undefined });
          if (sA > 0.5) for (let n = 0; n < 3; n++) { const q = mod(now * 1.4 + n / 3); limb([[fx - 6 - q * 10, G - 100 - n * 5], [fx - 12 - q * 10, G - 104 - n * 5]], ink(0.4 * (1 - q)), 1.4); }
        });
        fade(b, () => {
          ground(); const rule = ramp(t, 11.2, 12), k = 0.9, go = ramp(t, 12.8, 13.8), fx = lerp(246, 192, go), mv = go > 0.02 && go < 0.98, pick = ramp(t, 14, 14.5), lift = ramp(t, 14.6, 15.3), swamp = 1 - rule, SRC = [[150, 56], [226, 34], [306, 44], [368, 96], [364, 176], [170, 112]];
          box(96, 196, 6, 56, '#6b7a8f'); box(74, 150, 50, 48, '#3f6f9f', 5); box(84, 161, 30, 4.4, '#16202f', 2);
          fade(rule, () => { const dy = -(1 - rule) * 34; poly([[58, 110 + dy], [140, 110 + dy], [112, 150 + dy], [86, 150 + dy]], ink(0.14)); limb([[58, 110 + dy], [86, 150 + dy]], ink(0.6), 2.2); limb([[140, 110 + dy], [112, 150 + dy]], ink(0.6), 2.2); });
          const cnt = 1 + Math.min(5, Math.floor(Math.max(0, t - 12.2) / 0.6)) - (lift > 0.02 ? 1 : 0);
          fade(ramp(t, 11.8, 12.4), () => { box(126, 204, 46, 4, WOOD, 1.5); limb([[130, 208], [130, G + 2]], WOOD, 2.4); limb([[168, 208], [168, G + 2]], WOOD, 2.4); for (let n = 0; n < cnt; n++) env(149, 198 - n * 3.8, 0.9); });
          for (let n = 0; n < 8; n++) fade(ramp(t, 9 + n * 0.26, 9.3 + n * 0.26) * (1 - ramp(t, 12, 12.9)), () => env(206 + n * 13 + Math.sin(n * 4.1) * 5, G - 4 - (n % 3 === 1 ? 5 : 0), 0.95, Math.sin(n * 2.3) * 0.5));
          for (let n = 0; n < 6; n++) { const q = mod(now * 0.45 + n / 6), tx = lerp(246 + (n % 2 ? 6 : -6), 99, rule), ty = lerp(G - 78 + (n % 3) * 8, 122, rule); fade(Math.min(1, q * 5, (1 - q) * 5), () => env(lerp(SRC[n][0], tx, q), lerp(SRC[n][1], ty, q) - Math.sin(Math.PI * q) * 14 * rule, 0.95, q * 4 * swamp + n)); }
          const hx = lerp(8, 40, pick), hy = lerp(-42, -62, pick) - 22 * lift;
          shade(fx); person('founder', fx, G, { k, face: -1, step: mv ? now * 7 : null, nod: 0.24 * swamp, lean: -0.05 * swamp + 0.1 * pick * (1 - lift), h1: swamp > 0.3 ? [20, -86 + Math.sin(now * 8) * 5] : pick > 0.02 ? [hx, hy] : undefined, h2: swamp > 0.3 ? [12, -80 + Math.cos(now * 7) * 5] : undefined });
          if (lift > 0.02) env(fx - hx * k, G + hy * k - 2, 0.9, 0.2 * lift);
        });
      },
    },
    { // 五：三摞绑在一起，抽一块全倒；各有边框，换一块别的不动 → 任务卡都牵到同一页，改一页全跟着变
      dur: 16, still: 14.4, label: { zh: '绑在一起，抽一块全倒；各有边界，换一块别的不动。任务都指向同一页，改一页就够。', en: 'Tied together, one pull topples all; with clear edges nothing else moves. Point tasks at one page and rewrite once.' },
      draw(t, now) {
        const a = 1 - ramp(t, 7.4, 8.2), b = ramp(t, 7.6, 8.4);
        fade(a, () => {
          ground(); const TX = [178, 254, 330], TC = [['#e0863f', '#c9702f'], ['#3f8fc7', '#3277a8'], ['#7fae8f', '#6a9479']], k = 0.9, fx = 126;
          const pull = ramp(t, 0.9, 1.6), p1 = 1 - ramp(t, 3.6, 4.3), p2 = ramp(t, 3.8, 4.5), out = ramp(t, 5, 5.7), inn = ramp(t, 5.9, 6.6), slide = t < 4 ? pull : out - inn, hold = t < 3.5 || (t > 4.7 && t < 6.9);
          const END = [[0, 0, 0], [22, 22, 0.5], [-20, 44, -0.4], [5, 44, 0.12]];
          fade(p1, () => {
            const q1 = ramp(t, 1.7, 2.6), q2 = ramp(t, 2.05, 2.95), Q = [0, q1, q2], drop = ramp(t, 1.5, 1.85), top = (j) => [TX[j] + END[3][0] * Q[j], G - 77 + END[3][1] * Q[j] * Q[j]];
            for (let j = 0; j < 2; j++) { const A = top(j), B = top(j + 1); arch(A[0] + 14, A[1], B[0] - 14, B[1], -2 - 8 * Q[j + 1], 1, '#a8987a', 2.2); limb([[TX[j] + 17, G - 30], [TX[j + 1] - 17 + END[1][0] * Q[j + 1] * 0.4, G - 30 + 14 * Q[j + 1]]], '#a8987a', 2.2); }
            for (let j = 1; j < 3; j++) { glow(TX[j], G - 30, 46, 0.5 * Q[j] * (0.6 + 0.4 * Math.sin(now * 6)), '255,70,50'); for (let i = 0; i < 4; i++) block(TX[j] - 17 + END[i][0] * Q[j], G - 22 * (i + 1) + END[i][1] * Q[j] * Q[j], 34, 22, TC[j][0], TC[j][1], END[i][2] * Q[j]); }
            for (let i = 0; i < 4; i++) block(TX[0] - 17 - (i === 1 ? 29 * pull : 0), G - 22 * (i + 1) + (i > 1 ? 22 * drop : 0), 34, 22, i === 1 ? '#f2c14e' : TC[0][0], i === 1 ? '#d9a531' : TC[0][1]);
          });
          fade(p2, () => {
            for (let j = 0; j < 3; j++) { g.beginPath(); g.roundRect(TX[j] - 24, G - 98, 48, 102, 6); g.strokeStyle = ink(0.6); g.lineWidth = 1.8; g.stroke(); if (j) { const pu = 0.5 + 0.5 * Math.sin(now * 2.4 + j); glow(TX[j], G - 106, 12, 0.6 * pu, '127,214,150'); oval(TX[j], G - 106, 3.4, 3.4, '#7fae8f'); } if (j < 2) { g.beginPath(); g.moveTo(TX[j] + 24, G - 48); g.lineTo(TX[j + 1] - 24, G - 48); g.setLineDash([3, 3]); g.strokeStyle = ink(0.4); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); oval((TX[j] + TX[j + 1]) / 2, G - 48, 3, 3, ink(0.5)); } }
            for (let j = 1; j < 3; j++) for (let i = 0; i < 4; i++) block(TX[j] - 17, G - 22 * (i + 1), 34, 22, TC[j][0], TC[j][1]);
            for (let i = 0; i < 4; i++) if (i !== 1) block(TX[0] - 17, G - 22 * (i + 1), 34, 22, TC[0][0], TC[0][1]);
            fade(1 - out, () => block(TX[0] - 17 - 29 * out, G - 44, 34, 22, '#f2c14e', '#d9a531')); fade(inn, () => block(TX[0] - 17 - 29 * (1 - inn), G - 44, 34, 22, '#b0688a', '#955673'));
          });
          shade(fx); person('founder', fx, G, { k, h1: hold ? [(TX[0] - 19 - 29 * slide - fx) / k, -37] : undefined, nod: 0.24 * ramp(t, 2.2, 3) * p1, lean: hold ? 0.12 : 0 });
        });
        fade(b, () => {
          ground(); const BLUE = [63, 143, 199], ORANGE = [224, 134, 63], GREEN = [78, 160, 110], k = 0.9;
          const paint1 = ramp(t, 8.7, 9.4), rp = [ramp(t, 10.1, 10.6), ramp(t, 10.9, 11.4)], th = ramp(t, 11.4, 12.1), paint2 = ramp(t, 13, 13.7);
          limb([[60, 190], [52, G + 2]], WOOD, 3); limb([[108, 190], [116, G + 2]], WOOD, 3); limb([[84, 100], [84, 92]], WOOD, 3);
          box(50, 100, 68, 92, PAPER, 3); frame(50, 100, 68, 92, 0.3, 1); box(56, 106, 56, 44, mix(BLUE, BLUE, 0), 2); box(56, 106, 56, 44 * paint1, mix(ORANGE, ORANGE, 0), 2); if (paint2 > 0.01) box(56, 106, 56, 44 * paint2, mix(GREEN, GREEN, 0), 2); for (let n = 0; n < 4; n++) box(57, 158 + n * 8, n === 3 ? 30 : 54, 2.4, '#8a7a66');
          limb([[178, 68], [372, 68]], ink(0.35), 1.2); limb([[178, 116], [372, 116]], ink(0.35), 1.2);
          for (let i = 0; i < 12; i++) {
            const x = 184 + (i % 6) * 31, y = i < 6 ? 70 : 118, ord = (i % 6) + (i < 6 ? 1 : 0), w = ramp(t, 13.7 + ord * 0.12, 14 + ord * 0.12), old = i === 6 ? rp[0] : i === 7 ? rp[1] : 0;
            if (th > 0.02) { g.beginPath(); g.moveTo(118, 128); g.quadraticCurveTo(150, y + 60, x + 11, y + 28); g.strokeStyle = ink(0.34 * th); g.lineWidth = 1; g.stroke(); const pu = lin(t, 13.3 + ord * 0.12, 13.8 + ord * 0.12); if (pu > 0.02 && pu < 0.98) { const m = 1 - pu, qx = m * m * 118 + 2 * m * pu * 150 + pu * pu * (x + 11), qy = m * m * 128 + 2 * m * pu * (y + 60) + pu * pu * (y + 28); glow(qx, qy, 10, 0.7, '120,230,160'); oval(qx, qy, 2.4, 2.4, '#8fe0b0'); } }
            box(x, y, 22, 28, PAPER, 2); frame(x, y, 22, 28, 0.3, 0.8); box(x + 3, y + 4, 16, 9, mix([lerp(BLUE[0], ORANGE[0], old), lerp(BLUE[1], ORANGE[1], old), lerp(BLUE[2], ORANGE[2], old)], GREEN, w), 1.5); box(x + 3, y + 17, 16, 1.6, '#8a7a66'); box(x + 3, y + 21, 10, 1.6, '#8a7a66'); oval(x + 11, y - 1, 2, 2, WOOD);
          }
          const go = ramp(t, 9.4, 10), side = ramp(t, 10.6, 10.9), ret = ramp(t, 11.5, 12.7), fx = lerp(lerp(142, 184, go) + 28 * side, 142, ret), mv = (go > 0.02 && go < 0.98) || (ret > 0.02 && ret < 0.98), atPage = go < 0.02 || ret > 0.98, br = t < 10 ? paint1 : paint2, painting = (t > 8.3 && t < 9.5) || (t > 12.8 && t < 13.8), dab = (rp[0] > 0.02 && rp[0] < 0.98) || (rp[1] > 0.02 && rp[1] < 0.98);
          shade(fx); person('founder', fx, G, { k, face: atPage ? (t > 13.9 ? 1 : -1) : ret > 0.02 ? -1 : 1, step: mv ? now * 7 : null, h1: atPage && painting ? [28, lerp(-112, -72, br) + Math.sin(now * 12) * 1.5] : !atPage && !mv && t > 9.9 && t < 11.5 ? [14, -113 + (dab ? Math.sin(now * 12) * 3 : 0)] : undefined, nod: !atPage && !mv ? -0.2 : 0 });
        });
      },
    },
    { // 六：有破口的长滑道，装上马达只是掉得更快；拆短了再让轮子自己转 → 先画圈、摆沙漏，再看一整排
      dur: 17, still: 8.6, label: { zh: '有破口的滑道装上马达，只是掉得更快；先拆短再让它自己转。实验先画好圈，看一整排。', en: 'Motorising a broken run only spills faster; shorten it, then automate. Set the target first, judge the whole row.' },
      draw(t, now) {
        const a = 1 - ramp(t, 9.5, 10.3), b = ramp(t, 9.7, 10.5);
        fade(a, () => {
          ground(); const E = emitted(t), oa = 1 - ramp(t, 5.4, 6.2), na = ramp(t, 5.9, 6.6), self = ramp(t, 2.5, 2.9) * (1 - ramp(t, 4.4, 4.9)) + ramp(t, 6.8, 7.2), ang = E * 1.7, hx = 112 + Math.cos(ang) * 10, hy = 156 + Math.sin(ang) * 10, fx = 80;
          limb([[112, 156], [112, G + 3]], WOOD, 4); limb([[102, G + 3], [122, G + 3]], WOOD, 4);
          fade(oa, () => { for (const [i, j] of [[0, 1], [3, 4], [6, 7]]) limb([OLD[i], OLD[j]], WOOD, 4); limb([OLD[1], [364, 170], OLD[3]], WOOD, 3); limb([OLD[7], [334, 228]], WOOD, 3); limb([OLD[4], [147, 196]], '#c2413c', 3.4); limb([[147, 208], OLD[6]], '#c2413c', 3.4); glow(143, 202, 16, 0.5 + 0.3 * Math.sin(now * 6), '255,70,50'); });
          fade(na, () => { limb([NEW[0], NEW[1]], WOOD, 4); limb([NEW[1], [334, 222]], WOOD, 3); });
          let good = 0, bad = 0; const fly = [];
          for (let n = 0; n < Math.floor(E); n++) { const dt = t - emitAt(n), isOld = emitAt(n) < 5; if (isOld) { const isBad = n % 2 === 1, u = dt / 1.7; if (isBad) { if (u < 0.6) fly.push([...along(OLD.slice(0, 6), u / 0.6), 0]); else if (u < 0.78) { const f = (u - 0.6) / 0.18; fly.push([lerp(143, 138, f), lerp(202, G - 4, f * f), 1]); } else bad++; } else if (u < 1) fly.push([...along(OLD, u), 0]); else good++; } else { const u = dt / 1.1; if (u < 1) fly.push([...along(NEW, u), 0]); else good++; } }
          fade(oa, () => { for (let n = 0; n < bad; n++) ball([126, 135, 144, 130.5, 139.5, 135][Math.min(n, 5)], G - 2 - (n > 2 ? 7.4 : 0) - (n > 4 ? 7.4 : 0), '#e0563f'); });
          for (const [x, y, red] of fly) fade(red || t > 6.6 ? 1 : oa + 0.001 > 0.5 ? 1 : oa, () => ball(x, y - 5, red ? '#e0563f' : '#f4c653'));
          box(324, 232, 34, 20, ink(0.1), 3); for (let n = 0; n < Math.min(good, 11); n++) ball(331 + (n % 4) * 7 - (n >= 8 ? -3 : 0) + (n >= 4 && n < 8 ? 3 : 0), 247 - Math.floor(n / 4) * 6.4, '#f4c653', 3.6); limb([[324, 230], [324, 252], [358, 252], [358, 230]], ink(0.65), 2.2);
          wheel(112, 156, 20, ang, self); oval(hx, hy, 3, 3, '#5d4034');
          const crank = (t > 0.3 && t < 2.6) || (t > 6.4 && t < 7), fix = ramp(t, 5.2, 5.6) * (1 - ramp(t, 6.2, 6.5));
          shade(fx); person('founder', fx, G, { k: 1, h1: crank ? [hx - fx, hy - G] : fix > 0.05 ? [lerp(8, 40, fix), lerp(-42, -72 + Math.sin(now * 9) * 3, fix)] : undefined, nod: 0.26 * ramp(t, 3.3, 4) * (1 - ramp(t, 5, 5.4)) - 0.08 * ramp(t, 7.4, 8), lean: 0.14 * fix });
        });
        fade(b, () => {
          ground(); const bx = 326, by = 150, fx = 90, k = 0.95, T0 = 11.4, GAP = 0.5, HIT = [0, 1, 0, 1, 1, 0, 1, 1], ring = ramp(t, 10.5, 11.2);
          limb([[bx, by + 30], [bx, G + 2]], WOOD, 4); limb([[bx - 16, G + 3], [bx + 16, G + 3]], WOOD, 4); oval(bx, by, 36, 36, WOOD); oval(bx, by, 33, 33, PAPER);
          g.beginPath(); g.arc(bx, by, 14, -Math.PI / 2, -Math.PI / 2 + ring * TAU); g.strokeStyle = '#c2413c'; g.lineWidth = 3; g.stroke();
          fade(ramp(t, 10.9, 11.3), () => put(158, G + 1, 1, () => { const s = t < T0 ? 0 : mod((t - T0) / GAP); box(-11, -38, 22, 3.4, WOOD, 1); box(-11, -2, 22, 3.4, WOOD, 1); poly([[-9, -35], [9, -35], [0, -18.5]], ink(0.14)); poly([[-9, -2], [9, -2], [0, -18.5]], ink(0.14)); poly([[-9 * (1 - s), -35 + 16 * s], [9 * (1 - s), -35 + 16 * s], [0, -18.5]], GOLD); poly([[-9, -2], [9, -2], [9 - 9 * (1 - s) * 0.0 - 9 * (1 - s), -2 - 8 * s], [-9 + 9 * (1 - s), -2 - 8 * s]], GOLD); limb([[0, -18.5], [0, -3]], GOLD, 1); limb([[-9, -35], [0, -18.5], [-9, -2]], ink(0.5), 1.2); limb([[9, -35], [0, -18.5], [9, -2]], ink(0.5), 1.2); }));
          for (let i = 0; i < 8; i++) {
            const u = (t - T0 - i * GAP) / 0.45, w = i * 2.4, tx = bx + Math.cos(w) * (HIT[i] ? 7 : 24), ty = by + Math.sin(w) * (HIT[i] ? 7 : 24), lx = 154 + i * 20;
            g.beginPath(); g.arc(lx, 62, 5.4, 0, TAU); g.strokeStyle = ink(0.45); g.lineWidth = 1.4; g.stroke();
            if (u < 0) continue;
            if (u < 1) ball(lerp(fx + 34 * k, tx, u), lerp(G - 92 * k, ty, u) - Math.sin(Math.PI * u) * 34, '#2f9e8f');
            else { ball(tx, ty, HIT[i] ? '#f4c653' : '#8a8f9c', 3.6); if (HIT[i]) { glow(lx, 62, 14, 0.6, '255,214,120'); oval(lx, 62, 5.4, 5.4, '#f4c653'); } else limb([[lx - 2.4, 62], [lx + 2.4, 62]], ink(0.45), 1.4); }
          }
          { const br = ramp(t, 15.2, 15.9); if (br > 0.02) { glow(224, 74, 90, 0.22 * br, '255,214,120'); limb([[144, 72], [144, 79], [lerp(144, 304, br), 79], ...(br > 0.98 ? [[304, 72]] : [])], GOLD, 2.4); } }
          const q = t < T0 || t > T0 + 8 * GAP ? -1 : mod((t - T0) / GAP), thr = q < 0 ? 0 : ramp(q, 0, 0.22) * (1 - ramp(q, 0.5, 0.95));
          shade(fx); person('founder', fx, G, { k, h1: t < T0 ? [lerp(8, 34, ring), lerp(-42, -90, ring)] : [lerp(-2, 34, thr), lerp(-64, -92, thr)], lean: 0.1 * thr, nod: -0.1 * ramp(t, 15.2, 15.8), breath: Math.sin(now * 2) * 0.4 });
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
