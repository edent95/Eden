// 《256 条规则，每条一个 byte》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是那八个琥珀色的答案格（一个 byte）：八种邻域各配一格，拼成规则的名字，再拿去跑出一排排格子。
// 每一排都是按规则现算的（step / run / world），不写字、不写数字：数用「数得出来的点」表示。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, SKIN, DARK } from './props.js';

const AMB = '#e5981f', AMB_A = (a) => `rgba(229,152,31,${a})`;
/** 八个答案，从邻域 111 排到 000（Wolfram 的顺序） */
const bitsOf = (r) => Array.from({ length: 8 }, (_, i) => (r >> (7 - i)) & 1);
/** 一排 → 下一排；画面外的格子算 bg */
const step = (row, rule, bg) => { const n = row.length, o = new Uint8Array(n); for (let i = 0; i < n; i++) { const l = i ? row[i - 1] : bg, r = i < n - 1 ? row[i + 1] : bg; o[i] = (rule >> ((l << 2) | (row[i] << 1) | r)) & 1; } return o; };
const run = (rule, init, H, bg = 0) => { const rows = []; let row = init, b = bg; for (let h = 0; h < H; h++) { rows.push(row); row = step(row, rule, b); b = (rule >> (b ? 7 : 0)) & 1; } return rows; };
/** 从一个格子开始跑 H 排，只留中间 cols 列（两边多算 H 列，边界不会影响看得到的部分）；neg = 1 是黑底上一个白格 */
const world = (rule, cols, H, seed, neg = 0) => { const init = new Uint8Array(cols + 2 * H).fill(neg); init[H + seed] = 1 - neg; return run(rule, init, H, neg).map((r) => r.subarray(H, H + cols)); };
const mirror = (r) => { let o = 0; for (let p = 0; p < 8; p++) { const q = ((p & 1) << 2) | (p & 2) | (p >> 2); o |= ((r >> q) & 1) << p; } return o; };
const swap = (r) => { let o = 0; for (let p = 0; p < 8; p++) o |= (1 - ((r >> (7 - p)) & 1)) << p; return o; };
/** 每条规则归到哪一条（镜像、黑白互换、两样都做，取最小的）；一共 88 条 */
const REP = Array.from({ length: 256 }, (_, r) => Math.min(r, mirror(r), swap(r), mirror(swap(r))));
const REPS = [...new Set(REP)].sort((a, b) => a - b), RANK = new Map(REPS.map((r, k) => [r, k]));
const hash = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

const ROW11 = Uint8Array.from([0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0]), ROW11B = step(ROW11, 30, 0);
const ROW19 = Uint8Array.from([0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1]);
const COPY = run(204, ROW19, 6), WIPE = run(0, ROW19, 5);
const SMALL = [0, 4, 1].map((r) => ({ r, rows: world(r, 31, 16, 15) }));
const W90 = world(90, 63, 32, 31), W30 = world(30, 113, 56, 56), W110 = world(110, 104, 100, 101);
const P30 = world(30, 61, 50, 30), P86 = world(86, 61, 50, 30), P135 = world(135, 61, 50, 30, 1);
const L30 = world(30, 100, 68, 50), L110 = world(110, 100, 68, 84), L90 = world(90, 100, 68, 50);
/** 二维的同一个想法：B3/S23，环面 */
const LIFE = (() => {
  const W = 42, H = 28, gens = []; let a = new Uint8Array(W * H);
  for (let n = 0; n < W * H; n++) a[n] = hash(n * 1.37 + 11) < 0.3 ? 1 : 0; // 一盘随手撒的格子
  for (let n = 0; n < 50; n++) { gens.push(a); const b = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (dx || dy) s += a[((y + dy + H) % H) * W + ((x + dx + W) % W)]; b[y * W + x] = s === 3 || (s === 2 && a[y * W + x]) ? 1 : 0; } a = b; }
  return { W, H, gens };
})();

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, reader: plain(SKIN, DARK, '#5f8f8a', '#4c7772', '#4a5270', '#3b425c') }), { poly, limb, box, oval, fade, person } = S;
  const { ink, G, ground, shade } = props(K, S);

  const frame = (x, y, w, h, c, lw = 1, r = 0) => { g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.setLineDash([]); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
  /** 一个格子：v 0 空 → 1 满；amber 是答案格 */
  const cell = (x, y, s, v, amber = 0) => {
    const r = s > 8 ? 2 : 1; box(x, y, s, s, ink(0.06), r); frame(x + 0.5, y + 0.5, s - 1, s - 1, amber ? AMB_A(0.8) : ink(0.3), 1, r);
    if (v > 0.01) fade(v, () => { box(x, y, s, s, amber ? AMB : ink(0.9), r); if (amber) frame(x + 0.5, y + 0.5, s - 1, s - 1, ink(0.3), 1, r); });
  };
  /** 八种邻域从 111 排到 000，每一种下面一个答案格。val(i) 是第 i 个答案 0–1 */
  const table = (x0, y, cs, gap, val, { show = () => 1, dim = 1, drop = 8, ans = 1, hi = -1 } = {}) => {
    for (let i = 0; i < 8; i++) {
      const a = show(i); if (a <= 0.01) continue; const x = x0 + i * (3 * cs + gap), p = 7 - i;
      fade(a * dim, () => { if (i === hi) frame(x - 3, y - 3, 3 * cs + 6, cs + 6, AMB, 1.6, 3); for (let k = 0; k < 3; k++) cell(x + k * cs, y, cs - 1, (p >> (2 - k)) & 1); });
      if (ans > 0.01) fade(a * ans, () => cell(x + cs, y + cs + drop, cs - 1, val(i), 1));
    }
  };
  const strip = (x, y, s, rule) => { const b = bitsOf(rule); for (let i = 0; i < 8; i++) cell(x + i * (s + 1), y, s, b[i], 1); };
  /** 画前 n 排（n 可以带小数，最后一排淡进来） */
  const grid = (rows, x, y, cs, n, c) => {
    const gp = cs > 4 ? 1 : cs > 2.9 ? 0.4 : 0.2, full = Math.floor(n), was = g.globalAlpha; g.fillStyle = c;
    for (let r = 0; r < rows.length && r < n; r++) { g.globalAlpha = was * (r < full ? 1 : n - full); const row = rows[r]; for (let i = 0; i < row.length; i++) if (row[i]) g.fillRect(x + i * cs, y + r * cs, cs - gp, cs - gp); }
    g.globalAlpha = was;
  };
  const corners = (x, y, w, h, a = 0.22) => { for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) limb([[cx + dx * 7, cy], [cx, cy], [cx, cy + dy * 7]], ink(a), 1.2); };
  const dash = (x0, y0, x1, y1, c, off = 0, w = 1.4) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.setLineDash([4, 4]); g.lineDashOffset = -off; g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; };

  return [
    { // 一：三格的窗口一格一格看过去 → 八种邻域排开，各要一个答案 → 八个答案并成一个 byte，数过 256 种
      dur: 16, still: 9.6, label: { zh: '每格只看上一排的左邻、自己、右邻；三格只有八种排法，八个答案刚好是一个 byte。', en: 'Each cell reads three cells above it: eight patterns, eight answers, exactly one byte.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.2, 6), tb = ramp(t, 5.5, 6.2), c = ramp(t, 10.8, 11.8);
        fade(a, () => {
          const N = 11, cs = 22, p = 26, x0 = 59, y0 = 78, y1 = 158, pos = cl((t - 0.5) / 4.4, 0, 0.9999) * N, i0 = Math.floor(pos), f = pos - i0;
          const wc = i0 ? i0 - 1 + ramp(f, 0, 0.35) : 0, nx = x0 + wc * p + cs / 2;
          for (const d of [-1, N]) fade(0.4, () => { g.beginPath(); g.rect(x0 + d * p + 0.5, y0 + 0.5, cs - 1, cs - 1); g.setLineDash([2, 3]); g.strokeStyle = ink(0.4); g.lineWidth = 1; g.stroke(); g.setLineDash([]); });
          for (let i = 0; i < N; i++) { cell(x0 + i * p, y0, cs, ROW11[i]); const v = i < i0 ? 1 : i === i0 ? ramp(f, 0.45, 0.75) : 0; fade(0.35 + 0.65 * v, () => cell(x0 + i * p, y1, cs, v * ROW11B[i])); }
          poly([[nx - cs / 2 - p - 3, y0 + cs + 4], [nx + cs / 2 + p + 3, y0 + cs + 4], [nx + cs / 2 + 2, y1 - 4], [nx - cs / 2 - 2, y1 - 4]], AMB_A(0.16));
          limb([[nx - cs / 2 - p - 3, y0 + cs + 4], [nx - cs / 2 - 2, y1 - 4]], AMB_A(0.8), 1.4); limb([[nx + cs / 2 + p + 3, y0 + cs + 4], [nx + cs / 2 + 2, y1 - 4]], AMB_A(0.8), 1.4);
          frame(nx - cs / 2 - p - 3, y0 - 3, 3 * p - 4 + 6, cs + 6, AMB, 2.2, 4); frame(nx - cs / 2 - 3, y1 - 3, cs + 6, cs + 6, AMB_A(0.5 + 0.4 * Math.sin(now * 6)), 1.6, 4);
        });
        fade(tb, () => {
          const cs = 20, pit = 86, x0 = 41, V = Math.floor(cl((t - 12.3) / 2.9) * 255.999), val = t < 12.3 ? Math.floor(hash(Math.floor(t * 2.6)) * 256) : V, b = bitsOf(val), ansA = ramp(t, 8.2, 8.8);
          const at = (i) => [x0 + (i % 4) * pit, 58 + Math.floor(i / 4) * 98];
          for (let i = 0; i < 8; i++) { const [x, y] = at(i), p = 7 - i; fade(ramp(t, 6 + i * 0.24, 6.4 + i * 0.24) * (1 - c), () => { for (let k = 0; k < 3; k++) cell(x + k * cs, y, cs - 1, (p >> (2 - k)) & 1); }); }
          // 八个答案格：先各在自己那种邻域下面，再并成一排
          for (let i = 0; i < 8; i++) { const [x, y] = at(i); fade(ansA, () => { if (c < 0.5) limb([[x + cs * 1.5 - 0.5, y + cs + 1], [x + cs * 1.5 - 0.5, y + cs + 8]], AMB_A(0.7 * (1 - c * 2)), 1.4); cell(lerp(x + cs, 108 + i * 23, c), lerp(y + cs + 9, 44, c), lerp(19, 21, c), b[i], 1); }); }
          fade(c, () => { frame(103, 39, 193, 31, ink(0.35), 1.2, 5); for (let n = 0; n < 256; n++) { g.fillStyle = t >= 12.3 && n <= V ? AMB : ink(0.17); g.fillRect(136 + (n % 16) * 8, 104 + Math.floor(n / 16) * 8, 5.6, 5.6); } });
        });
      },
    },
    { // 二：规则 30 的八个答案 → 各位的份量加起来是三十个点；204 照抄上一排；0 一步全白
      dur: 16, still: 6.6, label: { zh: '八个答案当二进制数来读，就是规则的名字；有的规则照抄上一排，有的一步全白。', en: 'Read the eight answers as a binary number and you get the rule’s name; one rule copies, one wipes.' },
      draw(t, now) {
        const cs = 12, gap = 9, x0 = 25, y = 26, pit = 45, B30 = bitsOf(30), B204 = bitsOf(204);
        const val = (i) => { const w = ramp(t, 1 + i * 0.25, 1.4 + i * 0.25), f1 = ramp(t, 7.5 + i * 0.06, 7.9 + i * 0.06), f2 = ramp(t, 11.7 + i * 0.06, 12.1 + i * 0.06); return lerp(lerp(B30[i] * w, B204[i], f1), 0, f2); };
        const hi = t > 0.9 && t < 3.1 ? Math.floor((t - 1) / 0.25 + 0.4) : -1;
        table(x0, y, cs, gap, val, { hi });
        const mid = ramp(t, 8, 8.6) * (1 - ramp(t, 11.4, 12)); if (mid > 0.01) for (let i = 0; i < 8; i++) limb([[x0 + i * pit + 17.5, y + 12], [x0 + i * pit + 17.5, y + 19]], AMB_A(mid), 2);
        // 每一位的份量：128、64 … 1 个小点
        const lit = ramp(t, 3, 3.8), src = [];
        for (let i = 0; i < 8; i++) {
          const n = 2 ** (7 - i), w = Math.min(8, n), cx = x0 + i * pit + 17.5, v = val(i) * lit;
          for (let k = 0; k < n; k++) { const x = cx - (w * 3.4) / 2 + (k % 8) * 3.4 + 0.5, yy = 68 + Math.floor(k / 8) * 3.4; g.fillStyle = ink(0.17); g.fillRect(x, yy, 2.4, 2.4); if (v > 0.01) fade(v, () => { g.fillStyle = AMB; g.fillRect(x - 0.2, yy - 0.2, 2.8, 2.8); }); if (B30[i]) src.push([x + 1.2, yy + 1.2]); }
        }
        const a = 1 - ramp(t, 7.2, 8), b = ramp(t, 8, 8.6) * (1 - ramp(t, 11.4, 12.1)), c = ramp(t, 11.9, 12.5);
        fade(a, () => { // 三十个点落成一堆
          corners(126, 168, 148, 52); src.forEach(([sx, sy], j) => { const u = ramp(t, 4 + j * 0.06, 4.9 + j * 0.06); if (u <= 0.01) return; const tx = 137 + (j % 10) * 14, ty = 180 + Math.floor(j / 10) * 14, x = lerp(sx, tx, u), yy = lerp(sy, ty, u) - Math.sin(Math.PI * u) * 14, r = lerp(1.3, 4.6, u) + (u > 0.99 ? Math.sin(now * 3 + j) * 0.35 : 0); oval(x, yy, r + 0.8, r + 0.8, ink(0.3)); oval(x, yy, r, r, AMB); });
        });
        const rows = (R, t0, gapT) => { for (let r = 0; r < R.length; r++) { const e = r ? ramp(t, t0 + (r - 1) * gapT, t0 + (r - 1) * gapT + 0.45) : 1; if (e <= 0.01) continue; fade(e, () => { for (let i = 0; i < 19; i++) cell(58 + i * 15, 142 + r * 17 - (1 - e) * 17, 13, R[r][i]); }); if (r && e < 1) for (let i = 0; i < 19; i += 3) limb([[64.5 + i * 15, 142 + r * 17 - 5], [64.5 + i * 15, 142 + r * 17 - 2]], AMB_A(1 - e), 1.4); } };
        fade(b, () => rows(COPY, 8.5, 0.52));
        fade(c, () => rows(WIPE, 12.7, 0.5));
      },
    },
    { // 三：都从一个黑格开始。死掉、冻住、条纹；90 的三角；30 的中间那一列；110
      dur: 17, still: 9.8, label: { zh: '都从一个黑格开始跑：有的死掉，有的重复，有的画出三角，有的像随机，有的长出结构。', en: 'All start from one black cell: some die, some repeat, one draws a triangle, one looks random, one builds structures.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.6, 6.3), b = ramp(t, 5.9, 6.6) * (1 - ramp(t, 11.2, 11.9)), c = ramp(t, 11.5, 12.2);
        fade(a, () => {
          SMALL.forEach(({ r, rows }, k) => { const y = 20 + k * 78; corners(21, y - 3, 111.4, 60.4, 0.2); grid(rows, 24, y, 3.4, cl((t - 0.5 - k * 0.3) / 3.6) * 16, ink(0.9)); strip(45, y + 61, 7, r); });
          grid(W90, 146, 56, 3.6, cl((t - 0.6) / 4.4) * 32, ink(0.9)); strip(212, 190, 11, 90);
          const n = Math.floor(cl((t - 0.6) / 4.4) * 32); if (n < 32) frame(146 + (31 - n) * 3.6 - 1.5, 56 + n * 3.6 - 1, (2 * n + 1) * 3.6 + 3, 5.2, AMB_A(0.8), 1.2, 2);
        });
        fade(b, () => {
          const n = cl((t - 6.5) / 4.2) * 56, full = Math.floor(n), cx = 42 + 56 * 2.8;
          grid(W30, 42, 22, 2.8, n, ink(0.9)); box(cx - 0.6, 22, 3.6, Math.max(0.1, n * 2.8), AMB_A(0.3));
          for (let r = 0; r < full; r++) { if (W30[r][56]) { g.fillStyle = AMB; g.fillRect(cx - 0.3, 22 + r * 2.8 - 0.2, 3.2, 3); } const tx = 42 + r * 5.64; box(tx, 194, 4.6, 7, W30[r][56] ? AMB : ink(0.12), 1); if (W30[r][56]) frame(tx + 0.4, 194.4, 3.8, 6.2, ink(0.3), 0.8, 1); }
          if (full < 56) { const tx = 42 + full * 5.64; dash(cx + 1.2, 22 + n * 2.8, tx + 2.3, 192, AMB_A(0.7), now * 14, 1.1); }
          strip(152.5, 220, 11, 30);
        });
        fade(c, () => { const n = cl((t - 12) / 4.2) * 100; grid(W110, 96, 22, 2, n, ink(0.9)); if (n < 100) box(96, 22 + n * 2 + 1, 208, 1.4, AMB_A(0.8)); strip(152.5, 236, 11, 110); });
      },
    },
    { // 四：30 镜像过来是 86；黑白互换是它的负片；256 个名字并成 88 条
      dur: 16, still: 14.6, label: { zh: '左右镜像、黑白互换，行为其实一样；二百五十六个名字并到一起，只剩八十八条。', en: 'Mirror a rule or swap black and white and it behaves the same; 256 names fold into 88.' },
      draw(t, now) {
        const a = 1 - ramp(t, 8.8, 9.3), ph = ramp(t, 4.7, 5.3), c = ramp(t, 9.1, 9.7);
        fade(a, () => {
          const n1 = cl((t - 0.5) / 3.8) * 50, n2 = cl((t - 5.3) / 3.4) * 50, cs = 2.6, y = 34;
          fade(1 - ph, () => { grid(P30, 30, y, cs, n1, ink(0.9)); grid(P86, 212, y, cs, n1, ink(0.9)); strip(69.5, 180, 9, 30); strip(251.5, 180, 9, 86); dash(200, 26, 200, 196, AMB_A(0.9), now * 10, 1.6); for (const d of [-1, 1]) poly([[200 + d * 5, 204], [200 + d * 13, 199], [200 + d * 13, 209]], AMB); });
          fade(ph, () => {
            grid(P30, 30, y, cs, n2, ink(0.9)); grid(P135, 212, y, cs, n2, ink(0.9)); strip(69.5, 180, 9, 30); strip(251.5, 180, 9, 135);
            const u = now * 1.6, dx = Math.cos(u) * 7, dy = Math.sin(u) * 12; cell(200 - 5 + dx, 100 - 5 + dy, 10, 1); cell(200 - 5 - dx, 100 - 5 - dy, 10, 0);
          });
          corners(27, y - 3, 164.6, 136, 0.2); corners(209, y - 3, 164.6, 136, 0.2);
        });
        fade(c, () => {
          const P = (r) => [112 + (r % 16) * 11, 40 + Math.floor(r / 16) * 11], pack = ramp(t, 13.1, 14.4);
          for (let pass = 0; pass < 2; pass++) for (let r = 0; r < 256; r++) {
            const m = REP[r], rep = m === r; if (rep !== !!pass) continue;
            const t0 = m === 30 ? 9.9 : 10.5 + (RANK.get(m) / 88) * 1.7, s = ramp(t, t0, t0 + 0.8), [x0, y0] = P(r), [mx, my] = P(m);
            if (!rep) { if (s < 0.99) fade(1 - s * s, () => box(lerp(x0, mx, s), lerp(y0, my, s) - Math.sin(Math.PI * s) * 5, 9, 9, ink(0.34), 2)); continue; }
            const k = RANK.get(m), x = lerp(mx, 129.5 + (k % 11) * 13, pack), y = lerp(my, 78 + Math.floor(k / 11) * 13, pack), z = 9 + pack * 2 + (pack > 0.99 ? Math.sin(now * 2.4 + k * 0.7) * 0.5 : 0);
            box(x, y, z, z, ink(0.34), 2); fade(s, () => { box(x, y, z, z, AMB, 2); frame(x + 0.5, y + 0.5, z - 1, z - 1, ink(0.3), 1, 2); });
          }
        });
      },
    },
    { // 五：盯着查表，远处那一行还是空的；改一个数字跑起来；同一个想法到二维
      dur: 16, still: 9.2, label: { zh: '盯着查表看不出远处那一行；换一个数字跑起来，让图案自己说，二维也一样。', en: 'Staring at the table won’t show a far-off row; change the number, run it, and let the picture answer, in 2D too.' },
      draw(t, now) {
        const B = [30, 110, 90].map(bitsOf), a = 1 - ramp(t, 4.4, 5.1), c = ramp(t, 11.6, 12.3);
        const f1 = (i) => ramp(t, 7.25 + i * 0.05, 7.55 + i * 0.05), f2 = (i) => ramp(t, 9.5 + i * 0.05, 9.8 + i * 0.05);
        const typing = (t > 7.1 && t < 7.9) || (t > 9.4 && t < 10.2) || (t > 4.6 && t < 5);
        ground(24, 100); shade(60);
        person('reader', 60, G, { k: 0.9, nod: typing ? -0.16 : t < 4.6 ? -0.2 + Math.sin(now * 1.2) * 0.05 : -0.08, h1: typing ? [38, -96 + Math.sin(now * 16) * 2.4] : t < 4.6 ? [13, -78] : [24, -52], h2: t < 4.6 ? [16, -56] : undefined, breath: Math.sin(now * 1.4) * 0.5 });
        table(116, 26, 8, 7, (i) => lerp(lerp(B[0][i], B[1][i], f1(i)), B[2][i], f2(i)), { drop: 5, dim: lerp(1, 0.45, c), ans: lerp(1, 0.45, c) });
        fade(a, () => { // 远处那一行：不算前面的，就不知道
          dash(239, 56, 239, 212, ink(0.55), now * 9, 1.4); for (let n = 0; n < 3; n++) { const u = ((now * 0.35 + n / 3) % 1 + 1) % 1; oval(239, lerp(60, 205, u), 2.8, 2.8, AMB_A(Math.sin(Math.PI * u))); }
          for (let i = 0; i < 25; i++) { const x = 115 + i * 10, f = hash(Math.floor(now * 5) * 31 + i); g.beginPath(); g.rect(x + 0.5, 220.5, 8, 8); g.setLineDash([2, 2]); g.strokeStyle = ink(0.6); g.lineWidth = 1; g.stroke(); g.setLineDash([]); box(x + 1, 221, 7, 7, ink(0.05 + 0.3 * f)); }
        });
        const grow = (W, t0, t1, out) => { const al = ramp(t, t0, t0 + 0.2) * (1 - ramp(t, out, out + 0.4)); fade(al, () => { const n = cl((t - t0) / (t1 - t0)) * 68; grid(W, 114, 60, 2.5, n, ink(0.9)); if (n < 68) box(114, 60 + n * 2.5 + 1, 250, 1.4, AMB_A(0.8)); }); };
        grow(L30, 4.9, 7, 7.1); grow(L110, 7.6, 9.3, 9.4); grow(L90, 9.9, 11.3, 11.5);
        fade(c, () => { const gen = LIFE.gens[cl(Math.floor((t - 12.2) / 0.085), 0, LIFE.gens.length - 1)]; g.fillStyle = ink(0.9); for (let y = 0; y < LIFE.H; y++) for (let x = 0; x < LIFE.W; x++) if (gen[y * LIFE.W + x]) g.fillRect(113 + x * 6, 62 + y * 6, 5, 5); corners(110, 59, 257, 173, 0.22); });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
