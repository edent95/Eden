// 《Rule 30：一行逻辑，永远安定不下来》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是那一格一格长出来的格子（实心 = 黑格，淡 = 白格）和琥珀色的中间那一列。每一排都是现算的，不写字。
import { TAU, cl, lerp, ramp, seeded, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, SKIN2, DARK } from './props.js';

const AMBER = '#e9a93a', ORANGE = '#e2613f', BLUE = '#4f86c6';

/** 一维元胞自动机：rule 是 0–255 的编号，first 是第一排；wrap 时左右相接，否则边界外当成白格 */
const evolve = (rule, first, rows, wrap = false) => {
  const W = first.length, out = [first];
  for (let r = 1; r < rows; r++) {
    const p = out[r - 1], q = new Uint8Array(W);
    for (let i = 0; i < W; i++) { const l = i ? p[i - 1] : wrap ? p[W - 1] : 0, x = i < W - 1 ? p[i + 1] : wrap ? p[0] : 0; q[i] = (rule >> ((l << 2) | (p[i] << 1) | x)) & 1; }
    out.push(q);
  }
  return out;
};
/** 从一个黑格长出来的三角形：宽 2*rows+1，中间那一列的下标是 rows */
const tri = (rule, rows) => { const f = new Uint8Array(rows * 2 + 1); f[rows] = 1; return evolve(rule, f, rows); };
const T30 = tri(30, 44), T86 = tri(86, 28), COL = T30.map((r) => r[44]);
// 差异往右传：同一排随机起点，只改一格，再各自算下去
const DW = 85, DFLIP = 14, DIFF = (() => {
  const rnd = seeded(7), a = Uint8Array.from({ length: DW }, () => (rnd() < 0.5 ? 1 : 0)), b = a.slice(); b[DFLIP] ^= 1;
  return { A: evolve(30, a, 40, true), B: evolve(30, b, 40, true) };
})();
// 芋螺壳上的花纹：几个零散的起点，同一条规则
const SHELL = (() => { const rnd = seeded(11), f = Uint8Array.from({ length: 66 }, () => (rnd() < 0.1 ? 1 : 0)); return evolve(30, f, 31, true); })();
// 中间那一列前 4000 排的统计：每 40 排记一次黑格数和四种相邻组合的次数（第一次用到才算）
let STAT = null;
const stats = () => {
  if (STAT) return STAT;
  const N = 4000, W = N * 2 + 1; let p = new Uint8Array(W), q = new Uint8Array(W); p[N] = 1;
  const col = new Uint8Array(N), ones = [0], pairs = [[0, 0, 0, 0]]; let o = 0; const pc = [0, 0, 0, 0];
  for (let r = 0; r < N; r++) {
    col[r] = p[N]; o += col[r]; if (r) pc[(col[r - 1] << 1) | col[r]] += 1;
    if ((r + 1) % 40 === 0) { ones.push(o); pairs.push(pc.slice()); }
    const lo = Math.max(1, N - r - 1), hi = Math.min(W - 2, N + r + 1);
    for (let i = lo; i <= hi; i++) q[i] = (30 >> ((p[i - 1] << 2) | (p[i] << 1) | p[i + 1])) & 1;
    [p, q] = [q, p];
  }
  return (STAT = { N, col, ones, pairs });
};
const TOSS = '011010011101'; // 那个人抛出来的十二下

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, snoop: plain(SKIN2, DARK, '#8a62b8', '#7150a0', '#4a4560', '#3a364c', { sleeve: 1 }) }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, G, ground, shade, coin } = props(K, S);

  const ring = (x, y, r, c, w = 1.2, dash = null) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = w; if (dash) g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
  const rbox = (x, y, w, h, c, lw = 1.4, r = 3, dash = null) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.strokeStyle = c; g.lineWidth = lw; if (dash) g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
  /** 一个格子，(x, y) 是中心：v 真 = 黑格（实心），假 = 白格（淡底加细边） */
  const cell = (x, y, s, v, c = null) => { box(x - s / 2, y - s / 2, s, s, v ? c ?? ink(0.88) : ink(0.07), s * 0.22); if (!v) rbox(x - s / 2, y - s / 2, s, s, c ?? ink(0.32), Math.max(0.8, s * 0.07), s * 0.22); };
  /** 硬币的一面：金面 = 1，深蓝面 = 0 */
  const face = (x, y, r, h, a = 1) => (h ? coin(x, y, r, a) : fade(a, () => { oval(x, y + r * 0.1, r, r, '#262c44'); oval(x, y, r * 0.96, r * 0.96, '#5b6791'); oval(x, y, r * 0.66, r * 0.66, '#434d76'); oval(x - r * 0.3, y - r * 0.42, r * 0.22, r * 0.12, '#aab4d8', -0.6); ring(x, y, r * 0.98, ink(0.3), 0.8); }));
  /**
   * 画一块格子：R 是算好的每一排，cx 是第 mid 列的中心 x，y0 是第一排的顶，p 是格距，upto 长到第几排（最新一排淡入）。
   * cone：只画从 mid 那一格张开的三角形；tint(r, i, v) 给个别格子换颜色
   */
  const grid = (R, cx, y0, p, upto, { mid = (R[0].length - 1) / 2, cone = true, n = R.length, on = ink(0.88), off = ink(0.075), tint = null, c0 = 0, c1 = R[0].length - 1 } = {}) => {
    const s = p * 0.84, rad = p > 3.6 ? p * 0.2 : 0, was = g.globalAlpha, top = Math.min(n, Math.ceil(upto));
    const put1 = (i, r) => { const x = cx + (i - mid) * p - s / 2, y = y0 + r * p; if (rad) g.roundRect(x, y, s, s, rad); else g.rect(x, y, s, s); };
    for (let r = 0; r < top; r++) {
      const a = cl(upto - r); if (a <= 0.01) continue; g.globalAlpha = was * a;
      const lo = cone ? Math.max(c0, mid - r) : c0, hi = cone ? Math.min(c1, mid + r) : c1, row = R[r], hot = [];
      for (const v of [0, 1]) { g.beginPath(); for (let i = lo; i <= hi; i++) { if (row[i] !== v) continue; const c = tint ? tint(r, i, v) : null; if (c) hot.push([i, c]); else put1(i, r); } g.fillStyle = v ? on : off; g.fill(); }
      for (const [i, c] of hot) { g.beginPath(); put1(i, r); g.fillStyle = c; g.fill(); }
    }
    g.globalAlpha = was;
  };
  /** 折线走到 k（0 到 1）为止的那一截 */
  const part = (pts, k) => {
    const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), want = L.reduce((a, b) => a + b, 0) * cl(k), out = [pts[0]]; let acc = 0;
    for (let i = 0; i < L.length; i++) { if (acc + L[i] >= want) { const u = L[i] ? (want - acc) / L[i] : 0; out.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); return out; } acc += L[i]; out.push(pts[i + 1]); }
    return out;
  };
  /** 一根线：val 真时琥珀色的信号走到 k */
  const wire = (pts, val, k) => { limb(pts, ink(0.22), 3); if (val && k > 0.01) { const q = part(pts, k), e = q[q.length - 1]; limb(q, AMBER, 3); if (k < 0.99) { glow(e[0], e[1], 12, 0.6, '233,169,58'); oval(e[0], e[1], 3.4, 3.4, '#ffd98a'); } } };
  /** 三次曲线上的点 */
  const bez = (P, u) => { const v = 1 - u; return [v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0], v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1]]; };
  /** 一条想抄近路的虚线：从头画到 k，越往前越淡，到不了终点 */
  const shortcut = (P, k, w = 2) => { for (let n = 0; n < 40; n++) { const u0 = n / 40, u1 = (n + 0.55) / 40; if (u1 > k) break; const a = cl(1 - u0 / 0.74) * 0.9; if (a <= 0.02) break; limb([bez(P, u0), bez(P, u1)], `rgba(233,169,58,${a})`, w); } };
  /** 锁：open 0 锁着 → 1 锁梁弹开 */
  const lock = (x, y, k, open) => put(x, y, k, () => { g.save(); g.translate(5, -6); g.rotate(-0.9 * open); g.translate(0, -3 * open); g.beginPath(); g.arc(-5, 0, 5, Math.PI, 0); g.strokeStyle = '#f2c14e'; g.lineWidth = 2.8; g.stroke(); g.restore(); box(-7.5, -6, 15, 12, '#f2c14e', 2.4); oval(0, 0, 1.8, 1.8, '#5a4a20'); });

  // 一：八块邻域牌，一直摆在上面
  const TX = (i) => 200 + (i - 3.5) * 44, popAt = (i) => 0.7 + i * 0.5;
  const tiles = (t, hi, done) => {
    for (let i = 0; i < 8; i++) {
      const nb = 7 - i, x = TX(i), out = (30 >> nb) & 1, pop = ramp(t, popAt(i), popAt(i) + 0.4);
      box(x - 19, 28, 38, 42, ink(i === hi ? 0.12 : 0.05), 5); if (i === hi) rbox(x - 19, 28, 38, 42, AMBER, 2, 5);
      for (let j = 0; j < 3; j++) cell(x - 12 + j * 12, 39, 10, (nb >> (2 - j)) & 1);
      if (pop < 1) rbox(x - 5, 52, 10, 10, ink(0.3), 1, 2.2, [2, 2]);
      fade(pop, () => cell(x, lerp(47, 57, pop), 10, out, out ? AMBER : null));
      if (i === hi && done > 0.02) ring(x, 57, 9 + 3 * (1 - done), `rgba(233,169,58,${done})`, 1.6);
    }
  };

  return [
    { // 一：八种邻域八个答案 → 排成一个 byte（16+8+4+2 个点）→ 一条公式：中、右先过 OR，再和左过 XOR
      dur: 16.6, still: 12.1, label: { zh: '八种邻域各有一个答案，排成二进制是 30，也就是左格 XOR（中格 OR 右格）。', en: 'Eight neighbourhoods, eight answers: the byte reads 30, and it is just left XOR (centre OR right).' },
      draw(t, now) {
        const a = 1 - ramp(t, 8.1, 8.8), b = ramp(t, 8.3, 9), CASES = [4, 5, 2, 7], T0 = 9, D = 1.7;
        const n = cl(Math.floor((t - T0) / D), 0, 3), u = cl((t - T0 - n * D) / D), nb = CASES[n], L = (nb >> 2) & 1, C = (nb >> 1) & 1, R = nb & 1, OR = C | R, OUT = L ^ OR;
        tiles(t, b > 0.5 ? 7 - nb : -1, ramp(u, 0.8, 0.95));
        fade(a, () => {
          const BX = (i) => 200 + (i - 3.5) * 37; let shown = 0;
          limb([[BX(0) - 20, 158], [BX(7) + 20, 158]], ink(0.2), 1.4);
          for (let i = 0; i < 8; i++) {
            const out = (30 >> (7 - i)) & 1, m = ramp(t, popAt(i) + 0.4, popAt(i) + 1.1), x = lerp(TX(i), BX(i), m), y = lerp(57, 136, m) - Math.sin(Math.PI * m) * 8;
            rbox(BX(i) - 15, 121, 30, 30, ink(0.16), 1, 6, [2, 3]);
            if (m > 0.02) cell(x, y, lerp(10, 30, m), out, out ? AMBER : null);
            if (!out) continue;
            // 这一位值多少：16、8、4、2 个点
            const w = 2 ** (7 - i), k = cl(ramp(t, 5.3, 7.7) * 30 - shown, 0, w); shown += w;
            for (let d = 0; d < Math.ceil(k); d++) { const z = cl(k - d); oval(BX(i) - 11.25 + (d % 4) * 7.5, 172 + Math.floor(d / 4) * 7.5, 2.9 * z, 2.9 * z, AMBER); }
          }
          const sum = ramp(t, 7.2, 7.9); if (sum > 0.02) rbox(BX(3) - 19, 164, 37 * 3 + 38, 38, `rgba(233,169,58,${0.5 * sum})`, 1.4, 6, [3, 3]);
        });
        fade(b, () => {
          const s1 = ramp(u, 0.14, 0.42), s2 = ramp(u, 0.42, 0.7), s3 = ramp(u, 0.72, 0.84), pop = 0.8 + 0.2 * ramp(u, 0, 0.12);
          wire([[200, 128], [200, 148], [238, 164]], C, s1); wire([[296, 128], [296, 148], [258, 164]], R, s1);
          wire([[248, 178], [248, 212], [194, 212]], OR, s2); wire([[104, 128], [104, 212], [166, 212]], L, ramp(u, 0.14, 0.7));
          wire([[180, 224], [180, 236]], OUT, s3);
          // OR：一只漏斗，哪一边有都漏得下去
          poly([[228, 158], [268, 158], [255, 180], [241, 180]], OR && s1 > 0.9 ? AMBER : ink(0.34)); limb([[228, 158], [268, 158]], ink(0.6), 2.4);
          // XOR：一颗菱形，两半不一样才亮
          const la = L && u > 0.66, ra = OR && s2 > 0.95, lit = s2 > 0.95 && la !== ra;
          if (lit) glow(180, 212, 30, 0.5, '233,169,58');
          poly([[180, 198], [166, 212], [180, 226]], la ? AMBER : ink(0.3)); poly([[180, 198], [194, 212], [180, 226]], ra ? AMBER : ink(0.3)); limb([[180, 198], [180, 226]], ink(0.7), 1.6);
          if (la && ra) { const z = ramp(u, 0.7, 0.9); limb([[173, 205], [187, 219]], ink(0.85), 2.2); limb([[187, 205], [173, 219]], ink(0.85), 2.2); ring(180, 212, 14 + z * 8, ink(0.5 * (1 - z)), 1.4); }
          [[104, L], [200, C], [296, R]].forEach(([x, v]) => cell(x, 116, 24 * pop, v));
          rbox(170, 235, 20, 20, ink(0.3), 1, 4.4, [2, 2]); if (s3 > 0.5) { if (OUT) glow(180, 245, 24, 0.5, '233,169,58'); cell(180, 245, 20 * (0.7 + 0.3 * ramp(u, 0.78, 0.9)), OUT, OUT ? AMBER : null); }
        });
      },
    },
    { // 二：从一个黑格长出三角形（左边斜纹、右边乱）→ 只改一格，差异一路往右 → 镜像 Rule 86，乱的换到左边
      dur: 16.6, still: 10.9, label: { zh: '从一个黑格长出三角形：左边排成斜纹，右边一直乱；改一格，差异只会一路往右传。', en: 'One black cell grows a triangle: stripes on the left, churn on the right; a changed cell keeps travelling right.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.1, 6.8), b = ramp(t, 6.3, 7) * (1 - ramp(t, 11.5, 12.2)), c = ramp(t, 11.7, 12.4);
        fade(a, () => {
          const up = 1 + (t - 0.5) / 0.115, band = ramp(t, 3.6, 4.8) * (0.7 + 0.3 * Math.sin(now * 3));
          grid(T30, 200, 46, 4.2, up, { n: 42, tint: (r, i, v) => (v && band > 0.02 && i - (44 - r) < 4 && r > 3 ? `rgba(79,134,198,${0.45 + 0.55 * band})` : null) });
          const r = cl(Math.floor(up), 0, 41); if (up < 42) { limb([[200 - (r + 2) * 4.2, 48 + r * 4.2], [200 - (r + 5) * 4.2, 48 + r * 4.2]], AMBER, 2); limb([[200 + (r + 2) * 4.2, 48 + r * 4.2], [200 + (r + 5) * 4.2, 48 + r * 4.2]], AMBER, 2); }
          glow(200, 48, 14, 0.6 * (1 - ramp(t, 0.6, 2)), '233,169,58');
        });
        fade(b, () => {
          const p = 4.2, cx = 200, y0 = 44, up = Math.max(1, 1 + (t - 6.9) / 0.11), { A, B } = DIFF, X = (i) => cx + (i - 42) * p;
          grid(A, cx, y0, p, up, { cone: false, on: ink(0.42), off: ink(0.06), tint: (r, i) => (A[r][i] !== B[r][i] ? ORANGE : null) });
          const flip = ramp(t, 6.4, 6.9); ring(X(DFLIP), y0 + p * 0.42, 5 + 8 * (1 - flip), `rgba(226,97,63,${flip})`, 1.8); limb([[X(DFLIP), y0 - 16], [X(DFLIP), y0 - 6]], ORANGE, 2); poly([[X(DFLIP) - 4, y0 - 8], [X(DFLIP) + 4, y0 - 8], [X(DFLIP), y0 - 3]], ORANGE);
          const r = cl(up - 1, 0, 39); if (r > 0.5) { g.setLineDash([3, 4]); limb([[X(DFLIP) + 5, y0 - 2], [X(DFLIP + r) + 6, y0 + r * p - 1]], ORANGE, 1.4); g.setLineDash([]); const hx = X(DFLIP + r) + 9, hy = y0 + r * p + 2; poly([[hx + 4, hy + 4], [hx - 4, hy + 2], [hx + 2, hy - 4]], ORANGE); }
        });
        fade(c, () => {
          const up = Math.max(6, 6 + (t - 11.9) / 0.14), sway = Math.sin(now * 2) * 2;
          grid(T30, 108, 62, 3.3, up, { n: 27 }); grid(T86, 292, 62, 3.3, up, { n: 27, on: BLUE });
          g.setLineDash([4, 5]); limb([[200, 40], [200, 170]], ink(0.4), 1.4); g.setLineDash([]);
          // 镜子两边：一个往右乱，一个往左乱
          for (const [x, d, col] of [[108, 1, ink(0.6)], [292, -1, BLUE]]) { const ax = x + d * (26 + sway); limb([[x - d * 8, 186], [ax, 186]], col, 2); poly([[ax + d * 7, 186], [ax, 181], [ax, 191]], col); }
          limb([[178, 206], [222, 206]], ink(0.3), 1.4); for (const d of [-1, 1]) poly([[200 + d * 30, 206], [200 + d * 23, 202], [200 + d * 23, 210]], ink(0.4));
        });
      },
    },
    { // 三：中间那一列一格一格掉下来变成硬币 → 前 4000 排数进罐子：黑白各半、四种组合各四分之一 → 和真的抛硬币摆在一起
      dur: 16.6, still: 6.3, label: { zh: '只读中间那一列，像一串抛硬币：黑白各占一半，四种相邻组合各占四分之一。', en: 'Read only the centre column and it looks like coin flips: half black, each of the four pairs about a quarter.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.8, 7.5), b = ramp(t, 7, 7.7) * (1 - ramp(t, 11.5, 12.2)), c = ramp(t, 11.7, 12.4);
        fade(a, () => {
          const p = 6.4, y0 = 22, at = (k) => 0.5 + k * 0.23, up = 1 + (t - 0.5) / 0.23, SX = (k) => 200 + (k - 7.5) * 21.4;
          box(200 - p / 2 - 1.5, y0 - 3, p + 3, Math.min(24, up) * p + 4, 'rgba(233,169,58,0.16)', 3);
          grid(T30, 200, y0, p, up, { n: 24, tint: (r, i, v) => (i === 44 ? (v ? AMBER : 'rgba(233,169,58,0.32)') : null) });
          limb([[SX(0) - 14, 240], [SX(15) + 14, 240]], ink(0.2), 1.4);
          for (let k = 0; k < 16; k++) {
            const u = cl((t - at(k) - 0.2) / 0.75);
            if (u <= 0) { ring(SX(k), 226, 8, ink(0.16), 1); continue; }
            const e = u * u * (3 - 2 * u), x = lerp(200, SX(k), e), y = lerp(y0 + k * p + 3, 226, e) - Math.sin(Math.PI * e) * 14 * (k < 8 ? 1 : -0.4);
            if (u < 1) { g.save(); g.translate(x, y); g.scale(Math.max(0.2, Math.abs(Math.cos((1 - u) * TAU))), 1); face(0, 0, lerp(3.4, 8.6, e), COL[k]); g.restore(); } else face(x, y, 8.6, COL[k]);
          }
        });
        fade(b, () => {
          const st = stats(), prog = cl((t - 7.5) / 3.5), ck = Math.floor(prog * 100), H = 118, top = 114, off = now * 3 + 20, k0 = Math.floor(off), fr = off - k0;
          // 上面一条：中间那一列一格一格流过去
          for (let j = 0; j < 32; j++) { const x = 30 + (j - fr) * 11; fade(Math.min(1, (x - 22) / 30, (378 - x) / 30), () => cell(x, 46, 9, st.col[mod(k0 + j, st.N)], st.col[mod(k0 + j, st.N)] ? AMBER : null)); }
          const jar = (x, lab, level, even) => {
            lab.forEach((v, q) => cell(x + (q - (lab.length - 1) / 2) * 12, 92, 10, v));
            box(x - 16, top, 32, H, ink(0.05), 3); const h = Math.min(H - 2, level * H); if (h > 0.5) { box(x - 14, top + H - h, 28, h, AMBER, 2); for (let q = 0; q < 3; q++) oval(x - 8 + q * 8, top + H - h + Math.sin(now * 3 + q + x) * 1, 3.4, 1.4, '#ffe2a0'); }
            limb([[x - 16, top], [x - 16, top + H], [x + 16, top + H], [x + 16, top]], ink(0.75), 2);
            if (prog < 1) { const d = mod(now * 1.3 + x * 0.013); cell(x, lerp(62, top + H - h - 4, d), 5, lab[lab.length - 1], lab[lab.length - 1] ? AMBER : null); }
            g.setLineDash([3, 3]); limb([[x - 21, top + H - even * H], [x + 21, top + H - even * H]], ink(0.55), 1.2); g.setLineDash([]);
          };
          const ones = st.ones[ck] / st.N, zeros = (ck * 40 - st.ones[ck]) / st.N;
          jar(72, [1], ones * 1.6, 0.8); jar(120, [0], zeros * 1.6, 0.8);
          limb([[168, 84], [168, 236]], ink(0.16), 1.2);
          [[0, 0], [0, 1], [1, 0], [1, 1]].forEach((lab, q) => jar(214 + q * 46, lab, (st.pairs[ck][q] / st.N) * 3.2, 0.8));
        });
        fade(c, () => {
          ground(24, 376); const at = (k) => 12.5 + k * 0.26, X = (k) => 148 + k * 19.6;
          // 上面一排：Rule 30 的中间那一列
          grid(T30, 72, 52, 3.4, 12, { n: 12, tint: (r, i, v) => (i === 44 ? (v ? AMBER : 'rgba(233,169,58,0.32)') : null) }); limb([[116, 72], [X(0) - 14, 72]], ink(0.25), 1.4);
          // 下面一排：一个人真的在抛
          const kk = cl(Math.floor((t - at(0)) / 0.26), 0, 11), ph = cl((t - at(kk)) / 0.26), hop = Math.sin(Math.PI * ph);
          shade(72); person('a1', 72, G, { k: 0.8, h1: [28, -60 - hop * 8], nod: -0.1 * hop });
          limb([[116, 152], [X(0) - 14, 152]], ink(0.25), 1.4);
          for (let k = 0; k < 12; k++) {
            const u = cl((t - at(k)) / 0.5), e = u * u * (3 - 2 * u);
            for (const [y, bit, fx, fy] of [[72, COL[k], 72, 54 + k * 3.4], [152, +TOSS[k], 96, 196]]) {
              if (u <= 0) { ring(X(k), y, 7.4, ink(0.16), 1); continue; }
              const x = lerp(fx, X(k), e), yy = lerp(fy, y, e) - Math.sin(Math.PI * e) * 18;
              if (u < 1) { g.save(); g.translate(x, yy); g.scale(Math.max(0.2, Math.abs(Math.cos((1 - u) * TAU))), 1); face(0, 0, lerp(3.6, 7.8, e), bit); g.restore(); } else face(x, yy, 7.8, bit);
            }
          }
          const same = ramp(t, 15, 15.6); if (same > 0.02) for (const y of [72, 152]) rbox(X(0) - 12, y - 12, X(11) - X(0) + 24, 24, ink(0.4 * same), 1.2, 12, [3, 3]);
        });
      },
    },
    { // 四：同一个起点长出同一张图 → 那一列拿去上锁，旁观的人看不出规律 → 另一个人顺着找回起点，锁开了
      dur: 16.6, still: 15, label: { zh: '同一个起点每次都长出同一张图；旁观的人看不出规律，不代表攻击者找不回去。', en: 'The same start always grows the same picture; an onlooker seeing no pattern does not stop an attacker finding one.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.3, 6), b = ramp(t, 5.5, 6.2), see = 1 - ramp(t, 10.8, 11.5), atk = ramp(t, 11, 11.7);
        fade(a, () => {
          const m = ramp(t, 0.4, 1.3), up = 1 + (t - 1.3) / 0.13, r = cl(Math.floor(up) - 1, 0, 25), y = 104 + r * 3.3 + 1.6;
          for (const d of [-1, 1]) { g.setLineDash([2, 3]); limb([[200, 68], [200 + d * 92, 102]], ink(0.3 * m), 1.2); g.setLineDash([]); if (m < 1) cell(200 + d * 92 * m, lerp(66, 104, m), 7, 1, AMBER); }
          glow(200, 66, 18, 0.5, '233,169,58'); cell(200, 66, 11, 1, AMBER);
          for (const x of [108, 292]) grid(T30, x, 104, 3.3, up, { n: 26, tint: (rr, i, v) => (rr === 0 ? AMBER : null) });
          // 两边同一排一模一样：一条线扫着对
          const sy = up < 26 ? y : 104 + (0.5 + 0.5 * Math.sin(now * 1.6)) * 25 * 3.3, sr = (sy - 104) / 3.3;
          g.setLineDash([3, 3]); limb([[108 + (sr + 2) * 3.3, sy], [292 - (sr + 2) * 3.3, sy]], AMBER, 1.4); g.setLineDash([]);
          for (const x of [108, 292]) rbox(x - (sr + 1.5) * 3.3, sy - 2.6, (sr + 1.5) * 6.6, 5.2, AMBER, 1.2, 2);
        });
        fade(b, () => {
          ground(30, 380); const open = ramp(t, 14.3, 15.2), found = ramp(t, 13.9, 14.4);
          grid(T30, 70, 38, 3.6, 14, { n: 14, tint: (r, i, v) => (i === 44 ? (r === 0 && found > 0.02 ? ORANGE : v ? AMBER : 'rgba(233,169,58,0.32)') : null) });
          // 那一列流出来，流进上了锁的箱子
          const path = [[70, 92], [70, 128], [236, 128]], off = now * 2, k0 = Math.floor(off), fr = off - k0;
          limb(path, ink(0.12), 13);
          for (let j = 0; j < 17; j++) { const d = (j + fr) * 12, q = part(path, d / 202), e = q[q.length - 1]; if (d > 202) break; fade(Math.min(1, d / 14, (202 - d) / 14), () => cell(e[0], e[1], 9, COL[mod(k0 - j, 44)], COL[mod(k0 - j, 44)] ? AMBER : null)); }
          box(250, 154, 44, G + 3 - 154, ink(0.14), 2); box(244, 150, 56, 6, ink(0.3), 2);
          if (open > 0.02) glow(270, 120, 60, 0.45 * open, '255,214,120');
          box(238, 106, 64, 44, '#6b7a8f', 5); put(238, 110, 1, () => { g.rotate(-0.5 * open); box(0, -10, 64, 12, '#55627e', 4); }); lock(270, 133, 1.25, open);
          // 旁观的人：看了又看，看不出规律
          fade(see, () => { shade(346); person('a2', 346, G, { k: 0.86, face: -1, nod: 0.1 + 0.1 * Math.sin(now * 1.3), h1: [14, -74], lean: 0.06 }); for (let q = 0; q < 3; q++) { const z = mod(now * 0.5 + q / 3); oval(322 - q * 7, 160 - q * 9 - z * 4, 1.6 + q * 0.5, 1.6 + q * 0.5, ink(0.35 * (1 - z))); } });
          // 另一个人：拿着放大镜，顺着那一列找回起点
          fade(atk, () => {
            const trace = ramp(t, 12.3, 14), P = [[196, 112], [192, 60], [150, 30], [78, 39]];
            shade(170); person('snoop', 170, G, { k: 0.85, h1: [30, -108], nod: -0.16, lean: 0.04 });
            limb([[196, 143], [196, 160]], '#8a5f45', 4); oval(196, 128, 15, 15, 'rgba(150,200,235,0.2)'); ring(196, 128, 15, '#c9975a', 3);
            for (let q = 0; q < 30; q++) { const u0 = q / 30, u1 = (q + 0.55) / 30; if (u1 > trace) break; limb([bez(P, u0), bez(P, u1)], ORANGE, 1.8); }
            if (trace > 0.02 && trace < 1) { const e = bez(P, trace); oval(e[0], e[1], 3, 3, ORANGE); }
            if (found > 0.02) { ring(70, 39.6, 6 + 3 * Math.sin(now * 5) + 10 * (1 - found), `rgba(226,97,63,${found})`, 1.8); glow(70, 39.6, 22, 0.5 * found, '226,97,63'); }
          });
        });
      },
    },
    { // 五：想到下面那一格，近路到不了，只能一排排算 → 三个问题各压着一堆奖金，没人领 → 芋螺壳上的花纹
      dur: 16.6, still: 4.6, label: { zh: '到远处那一格只能一排排算；三个问题悬赏至今没人领，芋螺壳上也有这种花纹。', en: 'Reaching a far row means computing every row; three $10,000 questions wait unclaimed, and a cone snail wears the pattern.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.3, 6), b = ramp(t, 5.5, 6.2) * (1 - ramp(t, 10.9, 11.6)), c = ramp(t, 11.1, 11.8);
        fade(a, () => {
          const p = 3.4, y0 = 26, up = 1 + (t - 0.4) / 0.14, r = cl(up - 1, 0, 35), ry = y0 + r * p + 1.6, blink = 0.55 + 0.45 * Math.sin(now * 4);
          grid(T30, 200, y0, p, up, { n: 36, tint: (rr, i, v) => (i === 44 ? (v ? AMBER : 'rgba(233,169,58,0.32)') : null) });
          // 一排排往下算的那个记号
          poly([[200 - (r + 5) * p, ry - 4], [200 - (r + 2.4) * p, ry], [200 - (r + 5) * p, ry + 4]], AMBER); limb([[200 - (r + 9) * p, ry], [200 - (r + 5) * p, ry]], AMBER, 2);
          // 还没算到的那些排，和远远的那一格
          for (let q = 0; q < 12; q++) { const y = ry + 8 + q * 7; if (y > 226) break; oval(200, y, 1.3, 1.3, ink(0.4)); }
          rbox(193, 229, 14, 14, `rgba(233,169,58,${0.5 + 0.5 * blink})`, 1.8, 3.4, [3, 2]); glow(200, 236, 22, 0.25 * blink, '233,169,58');
          // 想抄的近路：每次都半路断掉
          const u = mod(t / 1.9); shortcut([[204, 26], [338, 14], [352, 204], [214, 236]], ramp(u, 0, 0.75), 2.2);
        });
        fade(b, () => {
          ground(30, 370); const st = stats();
          [90, 200, 310].forEach((x, n) => {
            const m = ramp(t, 5.8 + n * 0.6, 6.5 + n * 0.6), blink = 0.5 + 0.5 * Math.sin(now * 3 + n * 2);
            fade(m, () => {
              box(x - 26, 200, 52, G + 3 - 200, ink(0.14), 3); box(x - 31, 194, 62, 7, ink(0.32), 2);
              glow(x, 180, 30, 0.3 + 0.15 * blink, '255,214,120'); coin(x - 10, 186, 7.4); coin(x + 10, 186, 7.4); coin(x, 175, 7.4);
              rbox(x - 38, 40, 76, 118, ink(0.2 + 0.25 * blink), 1.4, 9, [4, 4]);
              if (n === 0) { // 会不会开始重复：一列往下流，旁边一个绕回去的圈时有时无
                const off = now * 1.6 + 30, k0 = Math.floor(off), fr = off - k0;
                for (let j = 0; j < 10; j++) { const y = 54 + (j + fr - 0.5) * 10; fade(Math.min(1, (y - 46) / 10, (152 - y) / 10), () => cell(x - 8, y, 8.4, st.col[mod(k0 - j, st.N)], st.col[mod(k0 - j, st.N)] ? AMBER : null)); }
                g.beginPath(); g.arc(x - 2, 100, 26, -1.15, 1.15); g.strokeStyle = ink(0.25 + 0.45 * blink); g.lineWidth = 1.8; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
                const ax = x - 2 + Math.cos(-1.15) * 26, ay = 100 + Math.sin(-1.15) * 26; poly([[ax - 7, ay - 1], [ax + 1, ay - 5], [ax + 1, ay + 4]], ink(0.25 + 0.45 * blink));
              }
              if (n === 1) { // 黑白是不是一样多：天平晃来晃去，定不下来
                const tilt = 0.1 * Math.sin(now * 1.3) + 0.05 * Math.sin(now * 2.9), dx = Math.cos(tilt) * 26, dy = Math.sin(tilt) * 26;
                limb([[x, 86], [x, 146]], ink(0.5), 3); poly([[x - 14, 148], [x + 14, 148], [x + 5, 140], [x - 5, 140]], ink(0.5)); limb([[x - dx, 86 + dy], [x + dx, 86 - dy]], ink(0.75), 3); oval(x, 86, 3.4, 3.4, '#c9975a');
                [[-1, 1], [1, 0]].forEach(([d, v]) => { const px = x + d * dx, py = 86 - d * dy; limb([[px - 10, py + 22], [px, py], [px + 10, py + 22]], ink(0.35), 1); limb([[px - 13, py + 22], [px + 13, py + 22]], ink(0.7), 2.4); for (let q = 0; q < 3; q++) cell(px - 6.5 + (q % 2) * 13 - (q === 2 ? 6.5 : 0), py + 16.5 - (q === 2 ? 9 : 0), 8, v); });
              }
              if (n === 2) { // 有没有近路：还是那条到不了的虚线
                grid(T30, x - 6, 50, 3, 13, { n: 13, tint: (rr, i, v) => (i === 44 ? (v ? AMBER : 'rgba(233,169,58,0.32)') : null) });
                for (let q = 0; q < 5; q++) oval(x - 6, 96 + q * 7, 1.2, 1.2, ink(0.4)); rbox(x - 12, 134, 12, 12, AMBER, 1.6, 3, [3, 2]);
                shortcut([[x - 2, 50], [x + 40, 46], [x + 40, 132], [x + 4, 140]], ramp(mod(now / 1.9), 0, 0.75), 1.8);
              }
            });
          });
        });
        fade(c, () => {
          const up = 1 + (t - 11.6) / 0.115, rock = Math.sin(now * 0.9) * 0.012;
          oval(200, 226, 112, 4.4, ink(0.12));
          g.save(); g.translate(200, 150); g.rotate(rock); g.translate(-200, -150);
          const shell = () => { g.beginPath(); g.moveTo(72, 150); g.quadraticCurveTo(96, 118, 122, 98); g.bezierCurveTo(200, 84, 290, 116, 328, 142); g.quadraticCurveTo(337, 150, 328, 158); g.bezierCurveTo(290, 184, 200, 216, 122, 202); g.quadraticCurveTo(96, 182, 72, 150); g.closePath(); };
          shell(); g.fillStyle = '#ead9b6'; g.fill();
          g.save(); shell(); g.clip();
          grid(SHELL, 200, 88, 4, up, { cone: false, on: '#7a4a2a', off: 'rgba(122,74,42,0.05)' });
          { const q = g.createLinearGradient(0, 88, 0, 214); q.addColorStop(0, 'rgba(255,250,235,0.3)'); q.addColorStop(0.35, 'rgba(255,250,235,0)'); q.addColorStop(1, 'rgba(60,30,10,0.3)'); g.fillStyle = q; g.fillRect(60, 80, 290, 140); }
          box(60, 80, 62, 140, '#d8c29a'); for (const x of [84, 98, 110]) { g.beginPath(); g.moveTo(x, 80); g.quadraticCurveTo(x + 12, 150, x, 220); g.strokeStyle = '#a8845a'; g.lineWidth = 1.6; g.stroke(); }
          g.restore(); shell(); g.strokeStyle = ink(0.4); g.lineWidth = 1.6; g.stroke();
          const lip = 88 + cl(up, 0, 31) * 4; if (up < 31) { g.save(); shell(); g.clip(); box(122, lip, 210, 2, AMBER); g.restore(); }
          g.restore();
          // 旁边：同一条规则在格子上长出来的样子
          grid(T30, 316, 30, 3.2, up * 0.5, { n: 14 }); g.setLineDash([2, 3]); limb([[300, 82], [280, 110]], ink(0.35), 1.2); g.setLineDash([]);
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
