// 《人员重叠不等于指挥链》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是「圈」和「链」：圈里的人可以重叠，链要一环扣一环。有文件的画实线、盖章；没证据的画虚线或空着；被推翻的划一道红杠。
// 不写字、不画国旗和任何标志；机构只是色块（青绿、赭黄、紫），人只靠西装颜色区分。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, suit, SKIN, SKIN2 } from './props.js';

const TIE = '#d9c9a0';
const MINE = {
  checker: plain(SKIN, '#2a2226', '#d9d2c4', '#bdb5a5', '#5a677a', '#485362', { sleeve: 1 }),
  walker: plain(SKIN2, '#2a2226', '#9a86b4', '#80709a', '#5f5874', '#4b455e', { sleeve: 1 }),
  pP: suit('#4f7f5a', '#3f6648', TIE), pF: suit('#8a5f45', '#6f4b36', TIE), pW: suit('#77707f', '#5f5966', TIE),
  pR: suit('#3a4c86', '#2c3b6a', TIE), pWo: suit('#8f3646', '#73293a', TIE), pB: suit('#c9975a', '#ad7f47', TIE),
  pA: suit('#55627e', '#434e66', TIE), pK: suit('#6f8fae', '#5b7893', TIE), pKa: suit('#b0688a', '#955673', TIE),
  senior: suit('#6b6474', '#57515f', TIE), senior2: suit('#7a6a58', '#645646', TIE),
};

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, ...MINE }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, padlock } = props(K, S);

  const TEAL = '63,154,143', OCH = '208,144,58', PLUM = '139,106,168', RED = '#d0463c', STEEL = '#8c9bb8';
  const rgb = (c, a = 1) => `rgba(${c},${a})`;
  const stroke = (c, w, dash) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
  const ell = (x, y, rx, ry, c, w, dash) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); stroke(c, w, dash); };
  const dashRect = (x, y, w, h, c, lw = 1.4, r = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); stroke(c, lw, [3, 3]); };
  const dashLine = (p, c, w = 1.4, d = [3, 4]) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); stroke(c, w, d); };
  /** 一张纸：只有乱线，没有字 */
  const paper = (x, y, k = 1, rot = 0, n = 4, c = '#f3efe4') => put(x, y, k, () => { box(-9.6, -12.6, 19.2, 25.2, ink(0.3), 2.4); box(-8.6, -11.6, 17.2, 23.2, c, 1.6); for (let i = 0; i < Math.floor(n + 0.01); i++) limb([[-5, -7 + i * 4.4], [i % 2 ? 2.4 : 5, -7 + i * 4.4]], 'rgba(60,56,52,.55)', 1); }, rot);
  const slab = (x, y, w = 30, c = '#f3efe4') => { box(x - w / 2 - 0.8, y - 0.8, w + 1.6, 4.6, ink(0.3), 1.4); box(x - w / 2, y, w, 3, c, 1); };
  /** 章：有文件 */
  const seal = (x, y, r, a = 1) => fade(a, () => { for (let i = 0; i < 8; i++) oval(x + Math.cos(i * TAU / 8) * r * 0.86, y + Math.sin(i * TAU / 8) * r * 0.86, r * 0.34, r * 0.34, '#a8372a'); oval(x, y, r * 0.92, r * 0.92, '#b8402f'); oval(x, y, r * 0.52, r * 0.52, '#d9604a'); });
  /** 机构：一个色块 */
  const block = (x, c, w = 56, h = 70, y = G) => { box(x - w / 2, y - h, w, h, rgb(c), 5); box(x - w / 2 + 6, y - h + 8, w - 12, 5, 'rgba(255,255,255,.34)', 2); for (let i = 0; i < 3; i++) box(x - w / 2 + 8 + i * (w - 16 - 8) / 2, y - h + 22, 8, 9, 'rgba(255,255,255,.22)', 1.5); box(x - 6, y - 18, 12, 18, 'rgba(0,0,0,.3)', 2); };
  /** 一环：solid 有文件，dash 没证据 */
  const link = (x, y, rx, ry, mode, a = 1) => { if (mode === 'none') return; fade(a, () => (mode === 'solid' ? ell(x, y, rx, ry, STEEL, 3) : ell(x, y, rx, ry, ink(0.6), 1.4, [2.6, 2.6]))); };
  /** 一条链：p 长出来多少；mode(i) 每一环的样子；off(i) 每一环挪多少 */
  const chain = (x0, x1, y, n, p, mode, off) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = cl(p * n - i); if (a <= 0.02) continue; const m = typeof mode === 'function' ? mode(i, lerp(x0, x1, (i + 0.5) / n)) : mode, o = off ? off(i) : [0, 0, 1]; link(lerp(x0, x1, (i + 0.5) / n) + o[0], y + o[1], w * 0.72, i % 2 ? 1.8 : 5, m, a * (o[2] ?? 1)); } };
  const strike = (x0, y0, x1, y1, p, w = 3.4) => { if (p > 0.02) limb([[x0, y0], [lerp(x0, x1, p), lerp(y0, y1, p)]], RED, w); };
  const loupe = (x, y, r = 13) => { oval(x, y, r, r, ink(0.07)); ell(x, y, r, r, ink(0.85), 2.4); limb([[x + r * 0.72, y + r * 0.72], [x + r * 1.5, y + r * 1.5]], ink(0.85), 3.4); };
  const sh = (x, y, w = 12) => oval(x, y + 2, w, 2.6, ink(0.12));

  const CROWD = ['#6f8fae', '#b0688a', '#7fae8f', '#c98a5a', '#9a86b4', '#d9c9a0'];

  return [
    { // 一：整齐的链 → 一张张拿去核对，分三盘
      dur: 16, still: 13, label: { zh: '流传的说法是一条整齐的链；先把每句话分成有文件、推论、没证据三类。', en: 'The popular story is one tidy chain; first sort every claim into documented, inferred, or unsupported.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.2, 7), b = ramp(t, 6.4, 7.2);
        fade(a, () => {
          ground(24, 380); const X = [124, 237, 350], C = [TEAL, OCH, PLUM];
          shade(46); person('a2', 46, G, { k: 0.82, h1: [32, -74 + Math.sin(now * 2) * 3], h2: [14, -50] });
          X.forEach((x, i) => fade(ramp(t, 0.3 + i * 0.7, 1 + i * 0.7), () => { shade(x - 2, 30); block(x, C[i]); }));
          for (let s = 0; s < 2; s++) { const p = ramp(t, 1.8 + s * 1.2, 3 + s * 1.2); chain(X[s] + 30, X[s + 1] - 30, G - 40, 5, p, 'solid'); if (p > 0.95) for (let n = 0; n < 2; n++) { const u = mod(now * 0.55 + n / 2), x = lerp(X[s] + 30, X[s + 1] - 30, u); fade(Math.sin(Math.PI * u), () => poly([[x - 4, G - 62], [x + 4, G - 56], [x - 4, G - 50]], ink(0.6))); } }
        });
        fade(b, () => {
          ground(24, 380); const X = [120, 200, 280], C = [TEAL, OCH, PLUM];
          X.forEach((x, i) => block(x, C[i], 26, 30, 78)); chain(135, 185, 62, 4, 1, 'solid'); chain(215, 265, 62, 4, 1, 'solid');
          loupe(200 + Math.sin(now * 0.7) * 78, 60, 14);
          const toss = mod((t - 7.8) / 1.15); shade(58); person('checker', 58, G, { k: 0.88, h1: [30, t > 7.8 && toss < 0.35 ? -74 : -58], h2: [22, -50] });
          box(82, 214, 60, 38, '#8a5f45', 2); box(78, 210, 68, 5, '#c9975a', 2); for (let i = 0; i < 4; i++) slab(116, 205 - i * 4, 26);
          const TX = [214, 276, 338], ORD = [0, 2, 1, 0, 1, 2, 2], cnt = [0, 0, 0];
          ORD.forEach((j, n) => { const u = (t - 7.8 - n * 1.15) / 0.9; if (u >= 1) cnt[j]++; });
          TX.forEach((x, j) => {
            limb([[x - 22, 226], [x - 20, 238], [x + 20, 238], [x + 22, 226]], ink(0.55), 2.2); for (let m = 0; m < cnt[j]; m++) slab(x, 232 - m * 4.4, 30);
            if (j === 0) { link(x, 200, 9, 5, 'solid'); seal(x + 13, 204, 3.6); } else if (j === 1) link(x, 200, 9, 5, 'dash'); else ell(x, 200, 9, 5, ink(0.3), 1.2, [1, 4.4]);
          });
          ORD.forEach((j, n) => { const u = (t - 7.8 - n * 1.15) / 0.9; if (u <= 0 || u >= 1) return; paper(lerp(116, TX[j], u), lerp(194, 224, u) - Math.sin(Math.PI * u) * 62, 0.8, u * 5 + n); });
        });
      },
    },
    { // 二：1996 的报告（没被采纳）→ 1998 的信和法律 → 2001 的任命；每一条都有文件
      dur: 17, still: 15.8, label: { zh: '1996 年的报告、1998 年的信、2001 年的任命：同一批人，每一条都有文件。', en: 'The 1996 paper, the 1998 letters, the 2001 posts: the same few people, and every link is on paper.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.2, 6), b = ramp(t, 5.4, 6.2) * (1 - ramp(t, 10.6, 11.4)), c = ramp(t, 10.8, 11.6);
        // 上面三份文件，一份一份盖章
        const TOP = [90, 200, 310], on = [ramp(t, 1.8, 2.4), ramp(t, 8, 8.6), ramp(t, 13.4, 14)];
        TOP.forEach((x, i) => { fade(0.3 + 0.7 * on[i], () => paper(x, 42, 0.9, 0, 4)); seal(x + 8, 50, 4.6, on[i]); if (i) { const p = on[i]; limb([[TOP[i - 1] + 14, 42], [TOP[i - 1] + 14 + 82 * p, 42]], ink(0.3), 1.2); } });
        fade(a, () => {
          ground(24, 380); const wr = Math.sin(now * 9) * 2;
          shade(128, 12); person('pW', 128, G, { k: 0.7, h1: [14, -50] });
          box(84, 212, 88, 5, '#c9975a', 2); box(90, 217, 5, 35, '#8a5f45'); box(161, 217, 5, 35, '#8a5f45');
          shade(62, 12); person('pP', 62, G, { k: 0.7, h1: [30 + wr, -46] }); shade(194, 12); person('pF', 194, G, { k: 0.7, face: -1, h1: [30 - wr, -46] });
          const L = ramp(t, 1, 2.2); [62, 128, 194].forEach((x) => limb([[x, 172], [lerp(x, 90, L), lerp(172, 58, L)]], ink(0.32), 1.1));
          shade(338, 28); block(338, TEAL, 52, 78); const blink = 0.5 + 0.4 * Math.sin(now * 3); fade(blink, () => dashRect(350, 188, 12, 16, 'rgba(255,255,255,.95)', 1.3));
          const u = ramp(t, 2.6, 3.8), v = ramp(t, 3.8, 4.7);
          paper(lerp(lerp(128, 300, u), 276, v), lerp(lerp(198, 196, u) - Math.sin(Math.PI * u) * 34, 246, v), 0.86, v * 1.45, 1 + ramp(t, 0.5, 2.4) * 3);
        });
        fade(b, () => {
          ground(24, 380); const W = ['pR', 'pWo', 'pB', 'pA', 'pP', 'pK', 'pKa'], fly = ramp(t, 8.4, 9.3), law = ramp(t, 9.4, 10);
          W.forEach((w, i) => { const sg = cl(1 - Math.abs(t - 6.5 - i * 0.26) / 0.3); shade(34 + i * 27, 9); person(w, 34 + i * 27, G, { k: 0.56, h1: sg > 0 ? [14, -72] : undefined, breath: Math.sin(now * 1.4 + i) * 0.5 }); });
          const lx = lerp(115, 330, fly), ly = lerp(150, 176, fly) - Math.sin(Math.PI * fly) * 40;
          fade(1 - ramp(fly, 0.86, 1), () => put(lx, ly, lerp(1.5, 0.8, fly), () => { paper(0, 0, 1, 0, 2); for (let i = 0; i < 7; i++) if (t > 6.5 + i * 0.26) limb([[-6 + (i % 4) * 3.6, 3 + (i >> 2) * 4], [-4 + (i % 4) * 3.6, 4.4 + (i >> 2) * 4]], 'rgba(40,50,90,.9)', 1.1); }));
          limb([[115, 128], [lerp(115, 200, on[1]), lerp(128, 58, on[1])]], ink(0.32 * (1 - fly)), 1.1);
          shade(332, 32); block(332, PLUM, 60, 84);
          fade(law, () => { paper(318, 150 - law * 4, 0.9, 0, 4); seal(325, 157 - law * 4, 4.4); });
          fade(law * (0.55 + 0.35 * Math.sin(now * 3)), () => dashRect(338, 134.6, 17.4, 22.6, ink(0.7), 1.3));
        });
        fade(c, () => {
          ground(20, 384); box(34, 150, 272, 8, rgb(PLUM), 3); box(34, 156, 5, 97, rgb(PLUM, 0.5)); box(301, 156, 5, 97, rgb(PLUM, 0.5));
          dashLine([[324, 146], [324, G]], ink(0.4)); box(340, G - 22, 18, 22, '#8a7a66', 2); shade(352, 12); person('pP', 352, G, { k: 0.58, face: -1, sit: 1, seat: 22 });
          const W = ['pR', 'pWo', 'pF', 'pB', 'pA', 'pW'];
          W.forEach((w, i) => {
            const dx = 62 + i * 42, ts = 11.9 + (5 - i) * 0.45, u = cl((t - ts) / 1.3), x = lerp(24, dx, u), inn = ramp(t, ts + 1.3, ts + 1.7);
            if (u > 0) { shade(x, 9); person(w, x, G, { k: 0.58, step: u < 1 ? now * 8 + i : null, a: cl(u * 6) }); }
            box(dx + 7, G - 21, 22, 21, '#8a7a66', 2); box(dx + 5, G - 23, 26, 4, '#c9975a', 1.5);
            seal(dx + 12, 154, 4, inn); limb([[dx + 12, 148], [lerp(dx + 12, 310, inn), lerp(148, 58, inn)]], ink(0.26 * inn), 1);
          });
        });
      },
    },
    { // 三：两条理由撑着的案子塌了 → 另类评估绕过共识送上去（影响，不是指挥）→ 一个人的案子，不是一张网
      dur: 17, still: 5.5, label: { zh: '两条开战理由都没站住；有人影响了论证，但那是影响，不是指挥。', en: 'Both public reasons for war fell; some shaped the case, and that is influence, not command.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.2, 7), b = ramp(t, 6.4, 7.2) * (1 - ramp(t, 11.6, 12.4)), c = ramp(t, 11.8, 12.6);
        fade(a, () => {
          ground(30, 370); const s1 = ramp(t, 2.2, 2.9), s2 = ramp(t, 4, 4.7), r1 = ramp(t, 1.4, 2.2), op = ramp(t, 3, 3.8), d = ramp(t, 4.8, 6.1);
          // 横梁和上面的卷宗
          put(200, 114 + d * d * 96, 1, () => { box(-152, -6, 304, 11, '#8a7a66', 3); box(-152, -6, 304, 3, '#a8977e', 2); put(-d * 60, -8, 1, () => { box(-20, -22, 40, 24, ink(0.3), 3); box(-19, -21, 38, 22, '#c9975a', 2.4); box(-19, -25, 16, 6, '#c9975a', 2); for (let i = 0; i < 3; i++) limb([[-12, -14 + i * 5], [i % 2 ? 6 : 11, -14 + i * 5]], 'rgba(60,40,20,.5)', 1); }); }, d * 0.1);
          [[110, s1], [290, s2]].forEach(([x, s]) => { box(x - 48, 122, 96, 130, ink(0.05), 3); g.beginPath(); g.roundRect(x - 48, 122, 96, 130, 3); stroke(ink(lerp(0.75, 0.4, s)), 2, s > 0.9 ? [5, 4] : null); });
          // 左：两块之间那一环 → 只剩零星的接触
          box(70, 198, 28, 46, '#6b7a8f', 3); box(122, 198, 28, 46, '#8a6f5a', 3);
          fade(1 - r1, () => chain(96, 124, 220, 3, 1, 'solid')); fade(r1, () => { dashLine([[100, 220], [120, 220]], ink(0.5), 1.2, [1, 4]); const u = mod(now * 0.4); oval(lerp(100, 120, u), 220, 1.6, 1.6, ink(0.7 * Math.sin(Math.PI * u))); });
          // 右：箱子打开是空的
          box(262, 204, 56, 44, '#a8773f', 2); for (let i = 1; i < 4; i++) box(262 + i * 14 - 1, 204, 2, 44, '#8a5f2f');
          fade(op, () => { box(266, 208, 48, 36, '#2a2430', 2); limb([[266, 208], [286, 222], [270, 240]], 'rgba(240,236,228,.4)', 0.8); limb([[274, 208], [276, 226], [266, 230]], 'rgba(240,236,228,.3)', 0.7); for (let n = 0; n < 5; n++) oval(284 + n * 6 + Math.sin(now + n) * 2, 226 + Math.cos(now * 0.7 + n) * 8, 0.9, 0.9, 'rgba(240,236,228,.6)'); });
          put(262, 204, 1, () => { box(0, -7, 56, 7, '#c9975a', 2); box(0, -7, 56, 2, '#e0b877', 1); }, -op * 1.25);
          // 复盘的文件飞来
          [[110, 0.7], [290, 2.5]].forEach(([x, t0]) => { const u = ramp(t, t0, t0 + 0.8); if (u > 0.02) { const px = lerp(x - 80, x - 30, u), py = lerp(60, 142, u); paper(px, py, 0.8, (1 - u) * -0.8, 4); seal(px + 7, py + 8, 4, u); } });
          strike(66, 246, 154, 130, s1); strike(246, 246, 334, 130, s2);
        });
        fade(b, () => {
          ground(24, 380); shade(52); person('pF', 52, G, { k: 0.8, h1: [30, -62 + Math.sin(now * 3.4) * 4], h2: [20, -50] }); box(72, 216, 40, 36, '#8a5f45', 2); box(68, 212, 48, 5, '#c9975a', 2);
          for (let i = 0; i < 7; i++) slab(176 + (i % 2) * 2, G - 5 - i * 6, 42, '#cfc9bb'); loupe(176, G - 60 + Math.sin(now * 1.3) * 3, 8);
          box(286, G - 30, 92, 30, ink(0.13), 2); box(286, G - 30, 92, 3, ink(0.32)); person('senior', 316, G - 30, { k: 0.76, face: -1, h1: [30, -56] }); person('senior2', 352, G - 30, { k: 0.76, face: -1 });
          for (let n = 0; n < 3; n++) { const u = cl((t - 7.3 - n * 1.3) / 1.2); if (u <= 0) continue; const x = lerp(92, 290, u), y = lerp(200, 176, u) - Math.sin(Math.PI * u) * 86; if (u < 1) paper(x, y, 0.82, u * 4, 3, '#ecc98a'); else slab(274 - n * 2, G - 34 - n * 4.4, 24, '#ecc98a'); }
          g.beginPath(); g.moveTo(92, 196); g.quadraticCurveTo(186, 44, 290, 176); stroke(ink(0.22), 1.2, [2, 5]);
          const fl = ramp(t, 8.4, 9); fade(fl, () => { limb([[188, 112], [188, 86]], ink(0.7), 1.8); poly([[189, 86], [206 + Math.sin(now * 5) * 2, 91], [189, 97]], '#e9a23b'); });
          // 想画成一条链，画不出来
          const ch = ramp(t, 9.4, 10.2) * (1 - ramp(t, 10.6, 11.4)); chain(96, 300, 50, 13, ramp(t, 9.4, 10.4), 'dash', (i) => [0, ramp(t, 10.5, 11.5) * (8 + (i % 3) * 6), ch]);
        });
        fade(c, () => {
          const P = [[122, 150], [160, 150], [198, 150], [122, 201], [160, 201], [198, 201], [122, 252], [160, 252], [198, 252]], E = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 7], [5, 8], [6, 7], [7, 8]];
          [150, 201, 252].forEach((y) => limb([[104, y + 3], [216, y + 3]], ink(0.14), 1.4));
          E.forEach(([p, q]) => limb([[P[p][0], P[p][1] - 10], [P[q][0], P[q][1] - 10]], ink(0.2), 1.1));
          P.forEach(([x, y], i) => { sh(x, y + 1, 6); mini(x, y, 1.3, i === 5 ? '#c98a5a' : ['#6b7a8f', '#8c9bb8', '#77707f'][i % 3]); });
          const one = ramp(t, 12.5, 13.1); fade(one, () => ell(198, 190, 17 + (1 - one) * 10, 17 + (1 - one) * 10, RED, 2.4));
          for (let n = 0; n < 2; n++) { const u = mod((t - 12.6) * 0.5 + n / 2); if (t > 12.6) fade(Math.sin(Math.PI * u) * (1 - ramp(t, 13.6, 14.2)), () => paper(lerp(218, 330, u), lerp(186, 158, u), 0.56, u * 3, 3)); }
          padlock(226, 170, 1.1, ramp(t, 13.5, 14));
          // 想把全体都圈进去：只在圈沿上划一道，圈退掉，被圈出的那一个不变
          const big = ramp(t, 13.9, 14.9), st = ramp(t, 15, 15.6), gone = 1 - ramp(t, 15.7, 16.3);
          fade(big * gone, () => { g.beginPath(); g.arc(160, 188, 76, -Math.PI / 2, -Math.PI / 2 + TAU * big); stroke(ink(0.7), 1.8, [5, 5]); });
          fade(gone, () => strike(88, 144, 116, 120, st, 3.8));
        });
      },
    },
    { // 四：逐环去查，链散开，文件位是空的 → 拿掉一块，路还在；拿掉另一块，不知道 → 一道硬线
      dur: 17, still: 5.4, label: { zh: '逐环去查，那条链没有一环有档案；具体官员的事也不能推到整个族群。', en: 'Checked link by link, the chain has no record behind it; and what officials did cannot be stretched onto a whole people.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6, 6.8), b = ramp(t, 6.2, 7) * (1 - ramp(t, 11.6, 12.4)), c = ramp(t, 11.8, 12.6);
        fade(a, () => {
          ground(24, 380); const sp = ramp(t, 3.6, 5), lx = lerp(96, 306, ramp(t, 0.6, 3.2)), X = [92 - sp * 30, 200, 308 + sp * 30], C = [TEAL, OCH, PLUM], tug = t > 3.3 && t < 3.7 ? Math.sin(now * 40) * 1.6 : 0;
          X.forEach((x, i) => { shade(x - 2, 30); block(x + tug, C[i]); });
          for (let s = 0; s < 2; s++) chain([122, 230][s], [170, 278][s], G - 40, 5, 1, (i, x) => (x < lx ? 'dash' : 'solid'), (i) => [tug + (i - 2) * sp * 3, sp * sp * (26 + i * 5), 1 - sp * 0.75]);
          if (t < 3.5) loupe(lx, G - 42, 14);
          // 该有文件的地方是空的：没有备忘录、没有会议记录、没有服从关系
          [146, 200, 254].forEach((x, i) => { const s = ramp(t, 2.6 + i * 0.5, 3.2 + i * 0.5); fade(s * (0.6 + 0.3 * Math.sin(now * 2.6 + i)), () => dashRect(x - 11, 90, 22, 28, ink(0.75), 1.4)); });
          if (t >= 3.5) loupe(lerp(146, 254, 0.5 + 0.5 * Math.sin((t - 3.5) * 1.3 - 1.57)), 106, 12);
        });
        fade(b, () => {
          ground(24, 380); const w = ramp(t, 7, 10.4), x = lerp(40, 286, w), out1 = ramp(t, 7.3, 8.1), out2 = ramp(t, 9.9, 10.6);
          shade(346, 28); block(346, PLUM, 52, 76);
          // 拿掉青绿那一块
          fade(1 - out1, () => block(64, TEAL, 40, 46, 120)); fade(out1 * 0.8, () => dashRect(44, 74 - out1 * 6, 40, 46, ink(0.6), 1.4, 5));
          // 自己那条路上的五块里程碑
          for (let i = 0; i < 5; i++) { const sx = 74 + i * 46, lit = ramp(x, sx - 14, sx + 2); box(sx - 3, G - 30, 6, 30, ink(0.3), 2); oval(sx, G - 34, 6.5, 6.5, mix([120, 116, 124], [139, 106, 168], lit)); glow(sx, G - 34, 16, 0.5 * lit * (0.7 + 0.3 * Math.sin(now * 3 + i)), PLUM); if (i) limb([[sx - 40, G - 34], [sx - 40 + 34 * lit, G - 34]], rgb(PLUM, 0.8), 1.8); }
          // 跟着走的赭黄那几个，后来也拿掉
          for (let j = 0; j < 3; j++) { const mx = x - 22 - j * 12; if (mx < 22) continue; fade(1 - out2, () => mini(mx, G + 1 - Math.abs(Math.sin(now * 6 + j)) * (w < 1 ? 2 : 0), 1.2, rgb(OCH))); fade(out2 * 0.8, () => dashRect(mx - 4.6, G - 23, 9.2, 24, ink(0.6), 1.1)); }
          shade(x, 12); person('walker', x, G, { k: 0.7, step: w > 0.01 && w < 0.99 ? now * 7.5 : null, nod: out2 * 0.2 });
          // 前面分成两条，哪条都只是虚线
          fade(out2, () => { const k = 0.5 + 0.5 * Math.sin(now * 2.4); dashLine([[298, G - 34], [318, G - 34]], ink(0.3 + 0.6 * k), 2.4); g.beginPath(); g.moveTo(298, G - 34); g.quadraticCurveTo(312, G - 70, 300, G - 112); stroke(ink(0.3 + 0.6 * (1 - k)), 2.4, [3, 4]); });
        });
        fade(c, () => {
          ground(20, 384); const ln = ramp(t, 12.4, 13.2), st = ramp(t, 14.7, 15.3), p = ramp(t, 13.4, 14.6) * (1 - ramp(t, 15.5, 16.3));
          ['pF', 'pR', 'pB'].forEach((w, i) => { shade(50 + i * 34, 10); person(w, 50 + i * 34, G, { k: 0.66, breath: Math.sin(now * 1.3 + i) * 0.5 }); });
          ell(86, 214, 64, 54, STEEL, 2.2);
          for (let r = 0; r < 4; r++) for (let n = 0; n < 6; n++) mini(234 + n * 24 + (r % 2) * 10, 172 + r * 27 + Math.sin(now * 1.1 + n + r * 2) * 0.9, 1.25, CROWD[(n + r * 2) % 6], (n + r) % 2 ? SKIN2 : SKIN);
          fade(cl(p * 3), () => ell(lerp(86, 205, p), lerp(214, 190, p), lerp(64, 172, p), lerp(54, 70, p), ink(0.7), 1.8, [5, 5]));
          fade(1 - ramp(t, 15.9, 16.4), () => strike(166, 136, 268, 106, st, 4));
          glow(192, 160, 40, 0.25 * ln * (0.6 + 0.4 * Math.sin(now * 3)), '255,214,120'); limb([[192, 64], [192, lerp(64, 258, ln)]], ink(0.92), 4);
        });
      },
    },
    { // 五：好几股线拧在一起 → 两个圈靠拢，重叠是实的；圈上面那条链是虚的，划掉
      dur: 17, still: 14.8, label: { zh: '原因有好几股，拧在一起；人员重叠是事实，指挥链是故事。', en: 'Several strands twist together; the overlap of people is a fact, the chain of command is a story.' },
      draw(t, now) {
        const a = 1 - ramp(t, 8, 8.8), b = ramp(t, 8.2, 9);
        fade(a, () => {
          const C = ['#6b8fc7', '#8b6aa8', '#d0903a', '#3f9a8f', '#d9604a', '#9aa3b2', '#a8a05a'];
          const B = (y0, u) => { const v = 1 - u; return [v * v * v * 44 + 3 * v * v * u * 150 + 3 * v * u * u * 210 + u * u * u * 288, v * v * v * y0 + 3 * v * v * u * y0 + 3 * v * u * u * 150 + u * u * u * 150]; };
          C.forEach((col, i) => {
            const y0 = 48 + i * 34, p = ramp(t, 0.4 + i * 0.6, 1.8 + i * 0.6); if (p <= 0.01) return;
            const pts = []; for (let n = 0; n <= 26; n++) { if (n / 26 > p) break; pts.push(B(y0, n / 26)); }
            if (pts.length > 1) limb(pts, col, 3 + Math.sin(now * 1.3 + i * 1.9) * 1.1); oval(44, y0, 6, 6, col); ell(44, y0, 6, 6, ink(0.3), 1);
            if (p > 0.98) for (let n = 0; n < 2; n++) { const u = mod(now * 0.28 + n / 2 + i * 0.13), q = B(y0, u); oval(q[0], q[1], 3, 3, ink(0.9)); oval(q[0], q[1], 1.6, 1.6, col); }
          });
          const kn = ramp(t, 4.6, 5.8); fade(kn, () => { for (let s = 0; s < 18; s++) { const x0 = 288 + s * 4.6, f = 1 - s / 18; C.forEach((col, i) => { const ph = now * 1.6 + i * TAU / 7; fade(f, () => limb([[x0, 150 + Math.sin(ph + s * 0.5) * 5], [x0 + 4.6, 150 + Math.sin(ph + (s + 1) * 0.5) * 5]], col, 2.2)); }); } oval(288, 150, 9, 11, ink(0.85)); ell(288, 150, 9, 11, STEEL, 2); });
        });
        fade(b, () => {
          const s = ramp(t, 9, 11.4), xl = lerp(106, 162, s), xr = lerp(294, 238, s), cy = 164, r = 78, lens = ramp(t, 11.2, 12), who = ramp(s, 0.45, 1);
          [[xl, TEAL, -1], [xr, OCH, 1]].forEach(([x, c, d]) => { oval(x, cy, r, r, rgb(c, 0.13)); ell(x, cy, r, r, rgb(c, 0.95), 2.6); [[40, -18], [50, 24], [24, 50], [22, -44]].forEach(([ox, oy], i) => mini(x + d * ox, cy + oy + Math.sin(now * 1.2 + i + d) * 0.9, 1.2, rgb(c))); });
          if (lens > 0.02) { g.save(); g.beginPath(); g.arc(xl, cy, r, 0, TAU); g.clip(); g.beginPath(); g.arc(xr, cy, r, 0, TAU); g.fillStyle = `rgba(255,214,120,${0.3 * lens})`; g.fill(); stroke(`rgba(244,198,83,${lens})`, 5); g.restore(); g.save(); g.beginPath(); g.arc(xr, cy, r, 0, TAU); g.clip(); g.beginPath(); g.arc(xl, cy, r, 0, TAU); stroke(`rgba(244,198,83,${lens})`, 5); g.restore(); }
          ['pP', 'pF', 'pW'].forEach((w, i) => fade(who, () => { sh(178 + i * 22, 206, 9); person(w, 178 + i * 22, 206, { k: 0.6, breath: Math.sin(now * 1.4 + i) * 0.6 }); }));
          // 圈上面那条链：只画得出虚线，划掉
          const ch = ramp(t, 12.2, 13.4), st = ramp(t, 13.6, 14.3), dim = lerp(1, 0.4, ramp(t, 14.6, 15.6));
          fade(dim, () => { chain(126, 274, 52, 9, ch, 'dash'); fade(ch, () => { dashLine([[126, 56], [xl - 8, cy - r - 4]], ink(0.5), 1.2); dashLine([[274, 56], [xr + 8, cy - r - 4]], ink(0.5), 1.2); }); });
          strike(118, 62, 282, 40, st, 3.6);
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
