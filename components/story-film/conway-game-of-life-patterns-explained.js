// 《不动、脉动、移动：Life 里的三种生物》旁边那条片子：五节五段，连着演，没有背景，没有人。
// 贯穿全片的是同一张格子和底下那条「一代一格」的刻度：每一格画面都是 B3/S23 真算出来的一代。
// 三种生物各一种颜色：静物青、振荡子黄、飞船红；还没认出来的格子用页面文字色。不写字，邻居数用点子表示。
import { cl, ease, lerp, ramp, seeded, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props } from './props.js';

const TEAL = '#3f9c8f', AMBER = '#e0a531', CORAL = '#e0563f', SP = [null, TEAL, AMBER, CORAL];

/** RLE 图案 → [[x, y]] */
const rle = (s) => { const out = []; let x = 0, y = 0, n = ''; for (const ch of s) { if (ch >= '0' && ch <= '9') n += ch; else { const k = +n || 1; n = ''; if (ch === 'o') { for (let i = 0; i < k; i++) out.push([x + i, y]); x += k; } else if (ch === 'b') x += k; else if (ch === '$') { y += k; x = 0; } } } return out; };
const rows = (a) => a.flatMap((r, y) => [...r].flatMap((c, x) => (c === 'O' ? [[x, y]] : [])));
const at = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);

/**
 * 一张棋盘：W×H，边上一圈永远是空的。at(n) 是第 n 代（算过的留着），kind(n) 把第 n 代的每个活格归类：
 * 0 还在乱 / 1 静物（下一代一样）/ 2 周期二的振荡子 / 3 飞船（四代后同一个形状挪了位置）。
 */
const life = (W, H, cells) => {
  const a = new Uint8Array(W * H); for (const [x, y] of cells) if (x > 0 && y > 0 && x < W - 1 && y < H - 1) a[y * W + x] = 1;
  const gens = [a], cls = [];
  const next = (p) => { const q = new Uint8Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, n = p[i - W - 1] + p[i - W] + p[i - W + 1] + p[i - 1] + p[i + 1] + p[i + W - 1] + p[i + W] + p[i + W + 1]; q[i] = n === 3 || (n === 2 && p[i]) ? 1 : 0; } return q; };
  const gen = (n) => { while (gens.length <= n) gens.push(next(gens[gens.length - 1])); return gens[n]; };
  const kind = (n) => {
    if (cls[n]) return cls[n];
    const p = gen(n), p1 = gen(n + 1), p2 = gen(n + 2), p4 = gen(n + 4), out = new Uint8Array(W * H), seen = new Uint8Array(W * H);
    for (let s = 0; s < W * H; s++) {
      if (seen[s] || !(p[s] || p1[s])) continue;
      const comp = [s], st = [s]; seen[s] = 1;
      while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= W || v >= H) continue; const j = v * W + u; if (!seen[j] && (p[j] || p1[j])) { seen[j] = 1; comp.push(j); st.push(j); } } }
      let k = 0;
      if (comp.every((i) => p[i] === p1[i])) k = 1; else if (comp.every((i) => p[i] === p2[i])) k = 2; else {
        const live = comp.filter((i) => p[i]);
        if (live.length <= 12) for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [2, 0], [-2, 0]]) {
          if (!live.every((i) => p4[i + dy * W + dx])) continue;
          const near = new Set(); for (const i of live) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const j = i + (dy + v) * W + dx + u; if (p4[j]) near.add(j); }
          if (near.size === live.length) k = 3;
        }
      }
      for (const i of comp) out[i] = k;
    }
    return (cls[n] = out);
  };
  return { W, H, at: gen, kind };
};
/** 看得见的那一块是 cols×rows，四周再留 pad 格（右下可以另给）让东西飞出去 */
const mk = (cols, rws, pad, cells, pad2 = pad) => Object.assign(life(cols + pad + pad2, rws + pad + pad2, at(cells, pad, pad)), { pad });
const memo = {}, sim = (k, f) => (memo[k] ??= f());

const GLIDER = rows(['.O.', '..O', 'OOO']);
const GUN = rle('24bo$22bobo$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o$2o8bo3bob2o4bobo$10bo5bo7bo$11bo3bo$12b2o!');
const EATER = rows(['OO..', 'O.O.', '..O.', '..OO']);
const PULSAR = rows(['..OOO...OOO..', '.............', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O', '..OOO...OOO..', '.............', '..OOO...OOO..', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O', '.............', '..OOO...OOO..']);
const STILLS = [at(rows(['OO', 'OO']), 2, 2), at(rows(['.OO.', 'O..O', '.OO.']), 7, 2), at(rows(['.OO.', 'O..O', '.O.O', '..O.']), 14, 1), at(rows(['OO.', 'O.O', '.O.']), 5, 7), at(rows(['.O.', 'O.O', '.O.']), 12, 7)];
const RULES = [[[2, 2], [1, 1]], [[1, 1], [2, 2], [3, 3]], [[2, 2], [2, 1], [1, 2], [3, 2], [2, 3]], [[1, 1], [3, 1], [2, 3]]];
const RING = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8], [0, 2, 3, 4, 5, 6, 8], [0, 1, 2, 3, 5, 6, 7, 8]];
/** 先照常速走，中间快转到第 G0 代，再照常速走（每一格仍是真的一代） */
const lapse = (x, a, b, G0, r) => r * x + (G0 - r * b) * ease((x - a) / (b - a));

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS }), { limb, box, oval, glow, fade } = S;
  const { mod, ink } = props(K, S);
  const paper = () => (+String(K.ink).split(',')[0] > 128 ? '#141211' : '#f4f2ec');
  const board = (cols, rws, s, cy = 132, cx = 200) => ({ cols, rows: rws, s, ox: cx - (cols * s) / 2, oy: cy - (rws * s) / 2 });
  const X = (B, x) => B.ox + (x + 0.5) * B.s, Y = (B, y) => B.oy + (y + 0.5) * B.s;
  const grid = (B, a = 1) => { g.beginPath(); for (let i = 0; i <= B.cols; i++) { g.moveTo(B.ox + i * B.s, B.oy); g.lineTo(B.ox + i * B.s, B.oy + B.rows * B.s); } for (let i = 0; i <= B.rows; i++) { g.moveTo(B.ox, B.oy + i * B.s); g.lineTo(B.ox + B.cols * B.s, B.oy + i * B.s); } g.setLineDash([]); g.strokeStyle = ink(0.11 * a); g.lineWidth = 1; g.stroke(); };
  const cell = (B, x, y, c, k = 1, a = 1) => { const p = Math.max(0.7, B.s * 0.08), w = (B.s - 2 * p) * k; if (w <= 0.2 || a <= 0.01) return; fade(a, () => box(X(B, x) - w / 2, Y(B, y) - w / 2, w, w, c, B.s * 0.2 * Math.min(1, k))); };
  const ring = (B, x, y, c, a = 1, w = 2, dash = null) => { if (a <= 0.01) return; fade(a, () => { g.beginPath(); g.roundRect(B.ox + x * B.s + 1, B.oy + y * B.s + 1, B.s - 2, B.s - 2, B.s * 0.2); g.setLineDash(dash || []); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); }); };
  const pips = (cx, cy, n, d, r, c, a = 1) => fade(a, () => { for (const q of PIPS[Math.min(8, n)]) oval(cx + ((q % 3) - 1) * d, cy + (((q / 3) | 0) - 1) * d, r, r, c); });
  const idx = (Q, x, y) => (y + Q.pad) * Q.W + x + Q.pad;
  const count = (Q, p, x, y) => RING.reduce((s, [dx, dy]) => s + p[idx(Q, x + dx, y + dy)], 0);
  /** 画第 gen 代：新生的格子长出来，刚死的格子淡掉。o.tint(x, y, i) 或 o.kind 给出物种色，o.ta 是上色的浓淡 */
  const draw = (B, Q, gen, o = {}) => {
    const n = Math.max(0, Math.floor(gen)), e = ease((gen - n) / 0.45), p = Q.at(n), q = n ? Q.at(n - 1) : p, ta = o.ta ?? 1, kd = o.kind && ta > 0.01 ? Q.kind(n) : null, base = o.base ?? ink(0.82);
    for (let y = 0; y < B.rows; y++) for (let x = 0; x < B.cols; x++) {
      const i = idx(Q, x, y); if (!p[i] && !(q[i] && e < 1)) continue;
      const a = (o.a ?? 1) * (o.soft ? cl(Math.min(x + 1, y + 1, B.cols - x, B.rows - y) / 2.6) : 1);
      if (p[i]) { const k = (q[i] ? 1 : 0.35 + 0.65 * e) * (o.k ? o.k(x, y) : 1), ti = o.tint ? o.tint(x, y, i) : kd ? kd[i] : 0, u = ti ? ta : 0; if (u < 1) cell(B, x, y, base, k, a); if (u > 0.01) cell(B, x, y, SP[ti], k, a * u); } else cell(B, x, y, base, lerp(1, 0.55, e), a * (1 - e) * 0.5);
    }
  };
  /** 底下那条刻度：一代走一格 */
  const meter = (gen, a = 1) => fade(a, () => { for (let i = 0; i < 21; i++) limb([[110 + i * 9, 254], [110 + i * 9, 258]], ink(0.2), 1); const n = Math.floor(gen); for (let j = 3; j >= 0; j--) oval(110 + mod(n - j, 21) * 9, 256, 2.8 - j * 0.55, 2.8 - j * 0.55, ink(0.9 - j * 0.24)); });
  /** 周期有几代就几个点，这一代亮哪一个 */
  const period = (cx, cy, P, gen, d = 9) => { for (let i = 0; i < P; i++) { const on = mod(Math.floor(gen), P) === i, x = cx + (i - (P - 1) / 2) * d; if (on) glow(x, cy, 9, 0.5, '240,170,50'); oval(x, cy, on ? 3 : 2.1, on ? 3 : 2.1, on ? AMBER : ink(0.3)); } };

  // 每块棋盘的大小和里面摆的东西
  const B9 = board(9, 7, 30), BW = board(48, 29, 7.5), BS = board(12, 7, 28), BG = board(20, 12, 18), BL = board(7, 7, 30), BO = board(18, 10, 20, 124), BP = board(40, 20, 9, 124), BF = board(16, 10, 22), BR = board(36, 20, 10), BK = board(40, 24, 9);
  const RPENT = [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]];
  const Qr9 = () => sim('r9', () => mk(9, 7, 2, at(RPENT, 3, 2))), Qr = () => sim('r', () => mk(48, 29, 45, at(RPENT, 22, 13)));
  const Qrule = (i) => sim('rule' + i, () => mk(5, 5, 2, RULES[i]));
  const Qstill = () => sim('still', () => mk(12, 7, 2, [...at(rows(['OO', 'OO']), 2, 2), ...at(rows(['.OO.', 'O..O', '.OO.']), 6, 2)]));
  const Qgal = () => sim('gal', () => { const q = mk(20, 12, 2, STILLS.flat()); q.own = new Map(); STILLS.forEach((p, n) => p.forEach(([x, y]) => q.own.set(idx(q, x, y), n))); return q; });
  const Qblink = () => sim('blink', () => mk(7, 7, 2, [[2, 3], [3, 3], [4, 3]]));
  const Qp2 = () => sim('p2', () => mk(18, 10, 3, [[2, 4], [3, 4], [4, 4], ...at(rows(['.OOO', 'OOO.']), 7, 4), ...at(rows(['OO..', 'OO..', '..OO', '..OO']), 13, 3)]));
  const Qbig = () => sim('big', () => mk(40, 20, 3, [...at(PULSAR, 3, 3), ...at(rle('2bo4bo2b$2ob4ob2o$2bo4bo!'), 23, 8)]));
  const Qgl = () => sim('gl', () => mk(16, 10, 4, at(GLIDER, 1, 1)));
  const Qrace = () => sim('race', () => mk(36, 20, 4, [...at(rows(['O..O.', '....O', 'O...O', '.OOOO']), 2, 3), ...at(GLIDER, 2, 10)]));
  const Qgun = () => sim('gun', () => mk(40, 24, 6, at(GUN, 1, 1), 34));
  const Qsoup = () => sim('soup', () => { const r = seeded(4898 * 7919 + 11), c = []; for (let y = 0; y < 24; y++) for (let x = 0; x < 40; x++) if (r() < 0.5) c.push([x, y]); return mk(40, 24, 40, c); });
  const Qmach = () => sim('mach', () => { const q = mk(40, 24, 6, [...at(GUN, 1, 1), ...at(EATER, 34, 20)]); q.eat = new Set(at(EATER, 34, 20).map(([x, y]) => idx(q, x, y))); return q; });
  const gunBlock = (x, y) => (x <= 2 && y >= 5 && y <= 6) || (x >= 35 && x <= 36 && y >= 3 && y <= 4);
  let reveal = null; // 第二段：哪一格在第几秒亮出它的邻居数
  const revealList = () => {
    if (reveal) return reveal; const Q = Qstill(), p = Q.at(0), out = [], ang = (cx, cy) => (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx);
    const all = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 12; x++) { const n = count(Q, p, x, y), alive = p[idx(Q, x, y)]; if (n || alive) all.push({ x, y, n, alive }); }
    const put = (list, t0, dt) => list.forEach((c, j) => out.push({ ...c, t0: t0 + j * dt }));
    put(all.filter((c) => c.alive && c.x < 5).sort(ang(2.5, 2.5)), 0.7, 0.25); put(all.filter((c) => !c.alive && c.x < 5).sort(ang(2.5, 2.5)), 1.9, 0.1);
    put(all.filter((c) => c.alive && c.x >= 5).sort(ang(7.5, 3)), 3.7, 0.22); put(all.filter((c) => !c.alive && c.n === 5), 5.2, 0.3); put(all.filter((c) => !c.alive && c.x >= 5 && c.n < 5).sort(ang(7.5, 3)), 6, 0.08);
    return (reveal = out);
  };

  return [
    { // 一：每格数八个邻居 → 四条规则各演一次 → 五个格子自己长成一片形状
      dur: 16, still: 9.05, label: { zh: '每个格子数八个邻居，四条规则定生死；五个格子放下去，自己长出一片形状。', en: 'Each cell counts eight neighbours; four rules decide life or death, and five cells grow into shapes.' },
      draw(t) {
        const a = 1 - ramp(t, 4, 4.7), b = ramp(t, 4.3, 5) * (1 - ramp(t, 10.2, 10.9)), c = ramp(t, 10.5, 11.2);
        fade(a, () => {
          const Q = Qr9(), p = Q.at(0); grid(B9); draw(B9, Q, 0);
          [[4, 3, 0.5, 2.25], [3, 2, 2.4, 9]].forEach(([fx, fy, t0, len]) => {
            const u = t - t0; if (u < 0 || u > len) return; const fa = Math.min(ramp(u, 0, 0.2), 1 - ramp(u, len - 0.25, len)); let n = 0;
            RING.forEach(([dx, dy], j) => {
              const tj = 0.25 + j * 0.17; if (u < tj) return; const alive = p[idx(Q, fx + dx, fy + dy)], cur = u < tj + 0.17;
              limb([[X(B9, fx), Y(B9, fy)], [X(B9, fx + dx * 0.72), Y(B9, fy + dy * 0.72)]], ink((cur ? 0.7 : 0.25) * fa), cur ? 2 : 1.2);
              if (alive) { n++; if (cur) glow(X(B9, fx + dx), Y(B9, fy + dy), 30, 0.5 * fa, '240,170,50'); }
              ring(B9, fx + dx, fy + dy, alive ? AMBER : ink(0.6), fa * (cur ? 1 : alive ? 0.7 : 0.25), cur ? 2.6 : 1.6);
            });
            ring(B9, fx, fy, ink(0.95), fa, 2.4);
            pips(X(B9, fx), Y(B9, fy), n, 8, 2.5, p[idx(Q, fx, fy)] ? paper() : ink(0.9), fa);
          });
        });
        fade(b, () => {
          RULES.forEach((_, i) => {
            const B = { cols: 5, rows: 5, s: 20, ox: 80 + (i % 2) * 140, oy: 24 + (i >> 1) * 116 }, Q = Qrule(i), u = mod(t - 4.6 - i * 0.12, 3), al = Math.min(ramp(u, 0, 0.25), 1 - ramp(u, 2.7, 3));
            const n = count(Q, Q.at(0), 2, 2), alive = Q.at(0)[idx(Q, 2, 2)], shown = cl(Math.floor((u - 0.4) / 0.2), 0, n);
            grid(B); draw(B, Q, u < 1.7 ? 0 : 1 + Math.min(0.99, (u - 1.7) * 1.4), { a: al });
            ring(B, 2, 2, ink(0.95), al * (1 - ramp(u, 2.3, 2.7)), 2);
            pips(X(B, 2), Y(B, 2), shown, 5.4, 1.7, alive ? paper() : ink(0.9), al * (1 - ramp(u, 1.7, 2)));
          });
          meter(mod(t - 4.6, 3) < 1.7 ? 0 : 1);
        });
        fade(c, () => { const gen = lapse(Math.max(0, t - 10.9), 1.2, 3.2, 104, 5); grid(BW); draw(BW, Qr(), gen, { kind: 1, ta: ramp(t, 14.2, 14.9), soft: 1 }); meter(gen); });
      },
    },
    { // 二：方块和蜂巢，每格亮出邻居数 → 五种静物摆上去，一代代扫过去都不变
      dur: 15, still: 7.6, label: { zh: '方块、蜂巢：活格都有两三个邻居，空格没有一个刚好三个，一代代扫过去都不变。', en: 'Block and beehive: live cells have two or three neighbours, no empty cell has three, so nothing changes.' },
      draw(t) {
        const a = 1 - ramp(t, 8.2, 8.9), b = ramp(t, 8.5, 9.2), tick = (f) => 1 - 0.08 * Math.max(0, 1 - mod(f) * 3.5);
        fade(a, () => {
          grid(BS); draw(BS, Qstill(), 0, { tint: () => 1, k: () => tick(t * 4) });
          for (const c of revealList()) { if (t < c.t0) continue; ring(BS, c.x, c.y, c.alive ? '#bfe9e1' : ink(0.8), 1 - ramp(t, c.t0, c.t0 + 0.5), 2); pips(X(BS, c.x), Y(BS, c.y), c.n, 7, c.n === 5 ? 2.4 : 2.1, c.alive ? '#ffffff' : ink(c.n === 5 ? 0.9 : 0.5), ramp(t, c.t0, c.t0 + 0.2)); }
          meter(t * 4);
        });
        fade(b, () => {
          const Q = Qgal(), gen = Math.max(0, t - 8.6) * 4, p = Q.at(Math.floor(gen)), bx = BG.ox - 30 + mod((t - 8.6) / 1.5) * (BG.cols * BG.s + 60);
          grid(BG);
          { const q = g.createLinearGradient(bx - 22, 0, bx + 22, 0); q.addColorStop(0, ink(0)); q.addColorStop(0.5, ink(0.13)); q.addColorStop(1, ink(0)); g.save(); g.beginPath(); g.rect(BG.ox, BG.oy, BG.cols * BG.s, BG.rows * BG.s); g.clip(); g.fillStyle = q; g.fillRect(bx - 22, BG.oy, 44, BG.rows * BG.s); g.restore(); }
          for (let y = 0; y < BG.rows; y++) for (let x = 0; x < BG.cols; x++) { const i = idx(Q, x, y); if (!p[i]) continue; const u = t - 8.5 - (Q.own.get(i) ?? 0) * 0.55, pop = ease(u / 0.35) * (1 + 0.25 * Math.sin(Math.PI * cl(u / 0.5))); cell(BG, x, y, TEAL, pop * tick(gen) * (1 + 0.14 * Math.max(0, 1 - Math.abs(X(BG, x) - bx) / 24)), cl(u / 0.25)); }
          meter(gen);
        });
      },
    },
    { // 三：闪烁子，先慢慢数再跑起来 → 蟾蜍、信标（周期二）→ 脉冲星（三）、十五项全能（十五）
      dur: 16, still: 1.95, label: { zh: '闪烁子两端死、上下生，横排变直排再变回来；脉冲星三代、十五项全能十五代一轮。', en: 'The blinker’s ends die as cells above and below are born; the pulsar takes three generations, the pentadecathlon fifteen.' },
      draw(t) {
        const a = 1 - ramp(t, 6, 6.7), b = ramp(t, 6.3, 7) * (1 - ramp(t, 10.8, 11.5)), c = ramp(t, 11.1, 11.8);
        fade(a, () => {
          const Q = Qblink(), gen = t < 2.4 ? 0 : t < 4.6 ? 1 + Math.min(0.99, (t - 2.4) * 1.2) : t < 5.2 ? 2 + Math.min(0.99, (t - 4.6) * 1.2) : 3 + (t - 5.2) * 4;
          grid(BL); draw(BL, Q, gen, { tint: () => 2 });
          [[0, 0.5, 2.4], [1, 2.95, 4.6]].forEach(([n, t0, end]) => {
            if (t < t0 || t > end + 0.05) return; const p = Q.at(n), list = [];
            for (let y = 1; y < 6; y++) for (let x = 1; x < 6; x++) { const k = count(Q, p, x, y), alive = p[idx(Q, x, y)]; if (alive || k === 3) list.push({ x, y, k, alive }); }
            list.sort((u, v) => v.alive - u.alive || u.k - v.k).forEach((c, j) => { const tj = t0 + j * 0.3, pa = ramp(t, tj, tj + 0.2) * (1 - ramp(t, end - 0.15, end + 0.05)); if (!c.alive) ring(BL, c.x, c.y, AMBER, pa, 2, [4, 3]); pips(X(BL, c.x), Y(BL, c.y), c.k, 8, 2.5, c.alive ? '#1c1a1f' : ink(0.9), pa); });
          });
          period(336, 132, 2, gen); meter(gen);
        });
        fade(b, () => { const gen = Math.max(0, t - 6.5) * 4; grid(BO); draw(BO, Qp2(), gen, { tint: () => 2 }); for (const x of [3.5, 9, 15]) period(BO.ox + x * 20, BO.oy + 8.7 * 20, 2, gen); meter(gen); });
        fade(c, () => { const gen = Math.max(0, t - 11.3) * 4; grid(BP); draw(BP, Qbig(), gen, { tint: () => 2 }); period(BP.ox + 9.5 * 9, BP.oy + 18.5 * 9, 3, gen); period(BP.ox + 28 * 9, BP.oy + 18.5 * 9, 15, gen, 7.4); meter(gen); });
      },
    },
    { // 四：滑翔机四代斜挪一格 → 轻型飞船走横排，快一倍 → 滑翔机枪每三十代射一架
      dur: 17, still: 4.5, label: { zh: '滑翔机每四代斜挪一格，轻型飞船快一倍；一台枪每三十代射出一架，永远不停。', en: 'The glider shifts one cell diagonally every four generations, the lightweight spaceship runs twice as fast, and a gun fires a glider every thirty.' },
      draw(t) {
        const a = 1 - ramp(t, 5.7, 6.4), b = ramp(t, 6, 6.7) * (1 - ramp(t, 11, 11.7)), c = ramp(t, 11.3, 12);
        fade(a, () => {
          const gen = Math.max(0, t - 0.5) * 4, n4 = Math.floor(gen / 4), d = gen / 4; grid(BF);
          limb([[X(BF, 2), Y(BF, 2)], [X(BF, 2 + d), Y(BF, 2 + d)]], ink(0.3), 1.4);
          for (let k = 0; k <= n4; k++) { oval(X(BF, 2 + k), Y(BF, 2 + k), 2.6, 2.6, ink(0.45)); const fl = k === n4 ? 1 - ramp(gen - 4 * n4, 0.6, 3) : 0; for (const [x, y] of GLIDER) ring(BF, x + 1 + k, y + 1 + k, fl > 0.02 ? CORAL : ink(0.5), 0.4 + 0.6 * fl, 1.4 + fl, [3, 3]); }
          draw(BF, Qgl(), gen, { tint: () => 3 }); period(BF.ox + 12.5 * 22, BF.oy + 1.5 * 22, 4, gen, 11); meter(gen);
        });
        fade(b, () => {
          const gen = Math.max(0, t - 6.3) * 5, Y1 = BR.oy + 8.5 * 10, x0 = BR.ox + 20, dl = gen / 2, dg = gen / 4; grid(BR);
          limb([[x0, BR.oy + 15], [x0, BR.oy + 150]], ink(0.3), 1.2);
          limb([[x0, Y1], [x0 + dl * 10, Y1]], CORAL, 2); for (let k = 0; k <= dl; k++) oval(x0 + k * 10, Y1, 2.2, 2.2, CORAL);
          const gy = BR.oy + 105; limb([[x0, gy], [x0 + dg * 10, gy + dg * 10]], CORAL, 2); for (let k = 0; k <= dg; k++) oval(x0 + k * 10, gy + k * 10, 2.2, 2.2, CORAL);
          draw(BR, Qrace(), gen, { tint: () => 3 }); meter(gen);
        });
        fade(c, () => { const gen = 45 + Math.max(0, t - 11.5) * 6; grid(BK); draw(BK, Qgun(), gen, { tint: (x, y) => (y >= 11 ? 3 : 0), soft: 1 }); period(BK.ox + 6 * 9, BK.oy + 20 * 9, 30, gen, 3.6); meter(gen); });
      },
    },
    { // 五：随机的一锅汤快转到只剩残骸，按物种上色，一架滑翔机飞走 → 同样的零件排成一台机器
      dur: 17, still: 7.6, label: { zh: '随机的一锅汤烧到只剩方块、蜂巢、闪烁子和飞走的滑翔机；同样的零件排好就是机器。', en: 'A random soup burns down to blocks, beehives, blinkers and a departing glider; the same parts, arranged, make a machine.' },
      draw(t) {
        const a = 1 - ramp(t, 9.4, 10.1), b = ramp(t, 9.7, 10.4);
        fade(a, () => { const gen = lapse(Math.max(0, t - 0.4), 2, 5.6, 244, 5); grid(BK); draw(BK, Qsoup(), gen, { kind: 1, ta: ramp(t, 6.1, 6.9), soft: 1 }); meter(gen); });
        fade(b, () => {
          const Q = Qmach(), gen = 150 + Math.max(0, t - 9.8) * 6; grid(BK);
          g.setLineDash([3, 5]); limb([[X(BK, 25), Y(BK, 11)], [X(BK, 34), Y(BK, 20)]], ink(0.22), 1.2); g.setLineDash([]);
          for (const [x, y, w, h] of [[34, 20, 4, 4], [1, 5, 2, 2], [35, 3, 2, 2]]) { g.beginPath(); g.roundRect(BK.ox + x * 9 - 4, BK.oy + y * 9 - 4, w * 9 + 8, h * 9 + 8, 5); g.strokeStyle = 'rgba(63,156,143,0.55)'; g.lineWidth = 1.2; g.stroke(); }
          draw(BK, Q, gen, { tint: (x, y, i) => (Q.eat.has(i) || gunBlock(x, y) ? 1 : y <= 10 ? 2 : 3) }); period(BK.ox + 6 * 9, BK.oy + 20 * 9, 30, gen, 3.6); meter(gen);
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
