// 《财富到底是什么》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是那张钞票：换得到东西时是绿的，对方一走褪成纸；被凭空记出来、喂进机器变成货；和电厂算力上天平；最后被一层层揭开，底下是面包、水和太阳能板。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin } = props(K, S);

  // —— 这一篇自己的道具 ——
  /** 钞票：m 0 绿的（还换得到东西）→ 1 褪成纸 */
  const note = (x, y, k, rot = 0, m = 0) => put(x, y, k, () => { const c = mix([95, 158, 108], [150, 146, 134], m); box(-9, -5, 18, 10, c, 1.5); box(-7, -3.4, 14, 6.8, mix([143, 201, 152], [214, 210, 198], m), 1); oval(0, 0, 2.6, 2.6, c); }, rot);
  const loaf = (x, y, k = 1) => put(x, y, k, () => { oval(0, -6, 12, 7, '#c98a4a'); box(-12, -6, 24, 6, '#c98a4a', 2); for (let n = 0; n < 3; n++) limb([[-6 + n * 6, -10], [-3 + n * 6, -5]], '#f0cf9a', 1.6); });
  const jug = (x, y, k = 1, now = 0) => put(x, y, k, () => { box(-9, -30, 18, 30, 'rgba(150,200,225,.4)', 3); box(-7, -21 + Math.sin(now * 2) * 0.6, 14, 19, '#3f8fc7', 2); box(-5, -35, 10, 6, '#8c9bb8', 2); limb([[-9, -28], [-9, -1], [9, -1], [9, -28]], ink(0.4), 1.2); });
  const panel = (x, y, k = 1, now = 0) => put(x, y, k, () => {
    const A = [-22, -8], B = [10, -36], C = [24, -30], D = [-8, -2], L = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
    limb([[2, 0], [2, -16]], '#8a7a66', 3); limb([[-6, 0], [10, 0]], '#8a7a66', 3); poly([A, B, C, D], '#2f4f8f');
    for (const u of [1 / 3, 2 / 3]) limb([L(A, B, u), L(D, C, u)], '#9cc0f0', 0.9); limb([L(A, D, 0.5), L(B, C, 0.5)], '#9cc0f0', 0.9);
    const u = mod(now * 0.35), p = L(L(A, D, 0.5), L(B, C, 0.5), u); glow(p[0], p[1], 12, 0.7 * Math.sin(Math.PI * u), '255,240,190');
  });
  const crate = (x, y, s, a = 1) => fade(a, () => { box(x - s / 2, y - s, s, s, '#c9975a', 1.5); box(x - s / 2, y - s * 0.62, s, s * 0.16, '#a87840'); });
  const gear = (x, y, r, rot, c) => put(x, y, 1, () => { for (let n = 0; n < 8; n++) { g.save(); g.rotate((n * TAU) / 8); box(-r * 0.2, -r * 1.28, r * 0.4, r * 0.5, c); g.restore(); } oval(0, 0, r, r, c); oval(0, 0, r * 0.36, r * 0.36, '#28324a'); }, rot);
  const bolt = (x, y, k, a = 1) => fade(a, () => put(x, y, k, () => poly([[4, -16], [-6, 0], [-1, 0], [-4, 14], [7, -3], [2, -3]], '#f2c14e')));
  const ring = (x, y, rot, thin, c) => { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, 5, thin ? 1.1 : 2.8, 0, 0, TAU); g.strokeStyle = c; g.lineWidth = 1.9; g.stroke(); g.restore(); };
  const dashed = (f, c, w = 1.4, d = [3, 2]) => { g.beginPath(); f(); g.setLineDash(d); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
  /** 电厂的冷却塔、一块算力板、一个会干活的小节点 */
  const plant = (x, y, k, now = 0) => put(x, y, k, () => { for (let n = 0; n < 3; n++) { const u = mod(now * 0.3 + n / 3); oval(Math.sin(u * 5 + n) * 3, -34 - u * 16, 4 + u * 4, 3 + u * 3, ink(0.22 * (1 - u))); } poly([[-12, 0], [-8, -16], [-9, -30], [9, -30], [8, -16], [12, 0]], '#aab1bf'); limb([[-12, 0], [-8, -16], [-9, -30], [9, -30], [8, -16], [12, 0]], ink(0.3), 1); poly([[3, -24], [-4, -13], [0, -13], [-2, -4], [5, -16], [1, -16]], '#f2c14e'); });
  const gpu = (x, y, k, now = 0) => put(x, y, k, () => { box(-15, -13, 30, 12, '#2f6f5e', 2); oval(-6, -7, 4.6, 4.6, '#1c1a1f'); limb([[-6 + Math.cos(now * 9) * 4, -7 + Math.sin(now * 9) * 4], [-6 - Math.cos(now * 9) * 4, -7 - Math.sin(now * 9) * 4]], '#9fd8c6', 1.2); box(4, -11, 8, 8, '#e9b53f', 1); for (let n = 0; n < 7; n++) box(-13 + n * 4, -1, 2, 2.4, '#e9b53f'); });
  const agent = (x, y, k, now = 0) => put(x, y, k, () => { glow(0, 0, 16, 0.4, '90,230,210'); for (let n = 0; n < 3; n++) { const a = now * 1.6 + (n * TAU) / 3, p = [Math.cos(a) * 9, Math.sin(a) * 9]; limb([[0, 0], p], '#2fa39a', 1.2); oval(p[0], p[1], 2.4, 2.4, '#7fd8cc'); } oval(0, 0, 5, 5, '#2fa39a'); oval(-1.2, -1.4, 1.6, 1.6, '#d8fff6'); });
  /** 传送带边上的机械臂 */
  const arm = (x, y, now, ph, a = 1) => fade(a, () => { const e = [x - 2 + Math.sin(now * 5 + ph) * 5, y - 26], tip = [e[0] + 11 + Math.cos(now * 5 + ph) * 5, e[1] + 12 + Math.sin(now * 5 + ph) * 8]; glow(x, y - 20, 26, 0.35, '90,230,210'); box(x - 5, y - 6, 10, 6, '#1f7f78', 2); limb([[x, y - 6], e, tip], '#2fa39a', 3.4); oval(e[0], e[1], 2.6, 2.6, '#bff0e8'); oval(tip[0], tip[1], 2.2, 2.2, '#bff0e8'); });
  const heap = (m) => { [5, 4, 4, 3, 2].forEach((cnt, r) => { for (let q = 0; q < cnt; q++) note(29 + q * 12 + (5 - cnt) * 6, G - 3 - r * 5.6, 1, Math.sin(r * 7 + q * 3) * 0.07, m); }); };
  const cart = (cx, now) => { box(cx - 40, 234, 76, 5, '#8a6a4a', 2); for (const d of [-26, 20]) { oval(cx + d, 245, 7, 7, '#55483e'); oval(cx + d, 245, 2.6, 2.6, '#c9a36a'); } jug(cx - 28, 234, 1, now); loaf(cx - 4, 234, 1); loaf(cx - 2, 226, 0.8); panel(cx + 24, 234, 1.05, now); };
  const got = (t) => { fade(ramp(t, 2.8, 3.2), () => loaf(136, G + 1, 0.8)); fade(ramp(t, 6.1, 6.5), () => jug(152, G + 1, 0.6)); };
  // 第四段末尾：一格格复制出来的机器（先里后外）
  const SLOTS = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 5; r++) for (const d of [-1, 1]) SLOTS.push([200 + d * (58 + c * 36), 76 + r * 40 + (c % 2) * 8, (c + r + (d > 0 ? 1 : 0)) % 3]);

  return [
    { // 一：两个人换东西 → 对方一走，钞票褪成纸
      dur: 16, still: 11.4, label: { zh: '只剩两个人时，钞票换得到水和食物才值钱；对方一走，它只是一堆纸。', en: 'With two people left, cash is worth what it trades for; when the other leaves, it is only paper.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.8, 7.6), b = ramp(t, 7, 7.8);
        fade(a, () => {
          ground(); heap(0);
          const u = mod(t / 3.3), give = ramp(u, 0.06, 0.2) * (1 - ramp(u, 0.86, 0.98)), f = ramp(u, 0.2, 0.45), f2 = ramp(u, 0.5, 0.78);
          shade(106); person('randy', 106, G, { k: 0.95, h1: [lerp(8, 34, give), lerp(-40, -62, give)] });
          got(t); cart(302, now); shade(232); person('a3', 232, G, { k: 0.95, face: -1, h1: [lerp(8, 34, give), lerp(-40, -62, give)] });
          fade(Math.min(ramp(u, 0.1, 0.2), 1 - ramp(u, 0.45, 0.52)), () => note(lerp(140, 198, f), 190 - Math.sin(Math.PI * f) * 20, 1.2, f * 0.6));
          fade(ramp(u, 0.46, 0.52) * (1 - ramp(u, 0.84, 0.92)), () => { const x = lerp(198, 140, f2), y = 196 - Math.sin(Math.PI * f2) * 20; if (Math.floor(t / 3.3) % 2) jug(x, y + 4, 0.6, now); else loaf(x, y, 0.9); });
        });
        fade(b, () => {
          ground(); const m = ramp(t, 9.6, 12.4), dx = 44 * ramp(t, 7.8, 11.6), al = 1 - ramp(t, 8.8, 11.6), hold = 1 - ramp(t, 12.8, 13.8);
          heap(m); got(t);
          for (let n = 0; n < 6; n++) { const s = t - 10.6 - n * 0.45; if (s <= 0) continue; const u = mod(s / 3.4); fade(Math.sin(Math.PI * u), () => note(52 + n * 5 + u * 150 + Math.sin(now * 2 + n) * 8, 214 - u * 150 - n * 3, 1, now * 1.6 + n, m)); }
          shade(106); person('randy', 106, G, { k: 0.95, nod: 0.26 * ramp(t, 11.6, 13.4), h1: [lerp(8, 34, hold), lerp(-40, -62, hold)] });
          fade(hold, () => note(141, 190, 1.2, 0.1, m));
          fade(al, () => { cart(302 + dx, now); shade(232 + dx); person('a3', 232 + dx, G, { k: 0.95, step: now * 7, h1: [30, -56], h2: [26, -54] }); });
          fade(1 - al, () => dashed(() => g.ellipse(232, G + 3, 16, 3.4, 0, 0, TAU), ink(0.4), 1.2));
        });
      },
    },
    { // 二：钱在账本上凭空记出来 → 借去喂机器，四张变六箱 → 一条链两头挂着债和资产，钱流和信心一起断
      dur: 16, still: 9.8, label: { zh: '钱在放贷那一刻记出来，借去做出更多真东西；现金流和信心一起断，链才断。', en: 'A loan writes money into being to make more real things; the chain snaps when cash flow and trust break together.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.8, 5.6), b = ramp(t, 5, 5.8) * (1 - ramp(t, 10.8, 11.6)), c = ramp(t, 11, 11.8);
        fade(a, () => put(50, 0, 1, () => {
          ground(10, 290); const wr = 1 - ramp(t, 2, 2.4), sp = ramp(t, 1.6, 2.6), go = ramp(t, 2.9, 3.9), take = ramp(t, 2.4, 3);
          person('clerk', 76, G, { k: 0.9, h1: [31 + Math.sin(now * 9) * 2.4 * wr, -57], nod: 0.16 });
          box(50, 210, 116, 42, '#55627e', 3); box(46, 205, 124, 7, '#8c9bb8', 2);
          box(96, 196, 20, 9, '#f3efe4', 1); box(116, 196, 20, 9, '#e3ddcc', 1); limb([[96, 196], [136, 196], [136, 205], [96, 205], [96, 196]], ink(0.35), 1); limb([[116, 196], [116, 205]], ink(0.35), 1);
          for (let n = 0; n < 3; n++) { const w = cl(ramp(t, 0.5, 2) * 3 - n); if (w > 0.02) limb([[99, 198.4 + n * 2.2], [99 + 13 * w, 198.4 + n * 2.2]], 'rgba(40,50,74,.8)', 0.8); }
          fade(sp, () => box(121, 198.4, 10, 4.4, '#c2413c', 1));
          if (sp > 0.02) { for (let n = 0; n < 7; n++) { const an = now * 3 + (n * TAU) / 7, r = lerp(26, 5, sp); fade(Math.sin(Math.PI * sp), () => oval(116 + Math.cos(an) * r, 176 + Math.sin(an) * r, 1.6, 1.6, '#f4c653')); }
            const x = lerp(116, 186, go), y = lerp(176, 193, go) - Math.sin(Math.PI * go) * 16; glow(x, y, 28, 0.5 * sp, '170,230,170'); fade(sp, () => note(x, y + Math.sin(now * 3) * (go > 0.98 ? 1 : 0), 0.4 + 1.1 * sp, 0.1)); }
          shade(216); person('a1', 216, G, { k: 0.95, face: -1, h1: [lerp(8, 32, take), lerp(-40, -60, take)] });
        }));
        fade(b, () => {
          ground(); const pulse = t > 5.9 && t < 8 ? Math.abs(Math.sin((t - 6) * TAU)) : 0, run = ramp(t, 6.4, 7.2) * (1 - ramp(t, 10.2, 10.8)), rot = cl(t - 6.4, 0, 4.2) * 2.2;
          shade(56); person('a1', 56, G, { k: 0.9, h1: [lerp(18, 32, pulse), lerp(-48, -66, pulse)] });
          for (let n = 0; n < 4; n++) { const s = (t - 6 - n * 0.5) / 0.75; if (s > 0 && s < 1) note(lerp(88, 153, s), lerp(194, 146, s) - Math.sin(Math.PI * s) * 30, 1.1, s * 4); else if (s <= 0) note(84 - n * 1.5, 204 - n * 2.6, 1, 0.1); }
          poly([[132, 136], [174, 136], [163, 166], [143, 166]], '#8c9bb8'); box(124, 166, 116, 86, '#6b7a8f', 5); box(134, 176, 96, 46, '#55627e', 3);
          gear(166, 199, 13, rot, '#c3c9d4'); gear(193, 207, 9, -rot * 1.45, '#e9b53f'); for (let n = 0; n < 3; n++) oval(214, 184 + n * 10, 2.6, 2.6, run > 0.1 && Math.sin(now * 7 + n * 2) > 0 ? '#7fe0a0' : '#28324a');
          limb([[216, 158], [216, 166]], ink(0.4), 2); bolt(216, 142, 1, run * (0.45 + 0.55 * Math.abs(Math.sin(now * 8))));
          poly([[240, 212], [262, 228], [262, 238], [240, 238]], '#55627e'); box(258, 238, 114, 5, ink(0.4), 2.5); for (let n = 0; n < 5; n++) oval(268 + n * 24 + mod(now * 6 * (run > 0.1 ? 1 : 0), 2), 246, 3, 3, ink(0.3)); limb([[266, 246], [266, G + 3]], ink(0.3), 2); limb([[364, 246], [364, G + 3]], ink(0.3), 2);
          for (let n = 0; n < 6; n++) { const s = ramp(t, 7.2 + n * 0.5, 8.3 + n * 0.5), row = n > 2 ? 1 : 0, up = ramp(s, 0.6, 1); if (s > 0.01) crate(lerp(250, 358 - (n % 3) * 20, s), 238 - row * 17 * up - (row ? Math.sin(Math.PI * up) * 8 : 0), 16, ramp(s, 0, 0.12)); }
        });
        fade(c, () => {
          ground(); const live = 1 - ramp(t, 13, 13.6), q = ramp(t, 13.5, 14.3);
          shade(66); person('a1', 66, G, { k: 0.92, nod: 0.26 * q, h1: [34, -60] }); shade(334); person('early', 334, G, { k: 0.92, face: -1, nod: 0.26 * q, h1: [34, -60] });
          for (let n = 0; n < 5; n++) { const u = mod(now * 0.4 + n / 5); coin(lerp(106, 294, u), 236 - Math.sin(Math.PI * u) * 8, 3.6, live * Math.min(1, u * 6, (1 - u) * 6)); }
          fade(1 - live, () => { coin(150, G - 2, 3.6, 0.5); coin(196, G - 2, 3.6, 0.5); });
          const N = 26, P = []; for (let i = 0; i < N; i++) { const s = i / (N - 1), left = i < N / 2, d = (left ? s : 1 - s) * 212, x0 = lerp(100, 300, s), y0 = 197 + 26 * (1 - (2 * s - 1) ** 2) + Math.sin(now * 2 + s * 6) * 0.8, sw = Math.sin(now * 2.4) * 5 * Math.exp(-Math.max(0, t - 13.5) * 0.9) * cl(d / 54), over = Math.max(0, d - 54) * 0.62; P.push([lerp(x0, (left ? 100 + over : 300 - over) + sw, q), lerp(y0, Math.min(197 + d, G - 1), q)]); }
          glow(200, 224, 30, Math.sin(Math.PI * ramp(t, 13.3, 14.3)) * 0.8, '255,90,60');
          P.forEach((p, i) => { if (q > 0.5 && (i === N / 2 - 1 || i === N / 2)) return; const o = P[Math.min(N - 1, i + 1)], w = P[Math.max(0, i - 1)]; ring(p[0], p[1], Math.atan2(o[1] - w[1], o[0] - w[0]), i % 2, '#8c9bb8'); });
          box(92, 201, 13, 16, '#c2413c', 2); oval(98.5, 205, 1.6, 1.6, '#f6e3b0');
          fade(1 - 0.85 * q, () => { box(295, 205, 15, 12, '#e9b53f', 1.5); poly([[292, 206], [302.5, 197], [313, 206]], '#c98a2a'); box(300, 210, 5, 7, '#8a5f1e'); });
          fade(q, () => dashed(() => g.rect(295, 205, 15, 12), ink(0.6), 1.2, [2, 2]));
        });
      },
    },
    { // 三：干活的人一个个少了、领钱的多了 → 剩下的人配上机器，货反而更多 → 蛋糕一样大，分到的人只剩一个
      dur: 16, still: 9.4, label: { zh: '干活的人变少，机器把每个人的产出放大；蛋糕没变小，分到的人却少了。', en: 'Fewer workers, each amplified by machines; the pie is no smaller, but fewer people get a slice.' },
      draw(t, now) {
        const a = 1 - ramp(t, 10.6, 11.4), b = ramp(t, 10.8, 11.6);
        fade(a, () => {
          ground(); const W = [118, 156, 194, 232, 270], who = ['early', 'a2', 'a1', 'a3', 'a4'], amp = ramp(t, 5.8, 7.2), act = W.map((_, i) => (i < 3 ? 1 - ramp(t, 1.8 + i * 0.9, 2.6 + i * 0.9) : 1)), R = [0, 1, 2].map((i) => ramp(t, 2.2 + i * 0.9, 3 + i * 0.9));
          const lv = 0.36 + 0.12 * ramp(t, 0, 1.8) - 0.22 * ramp(t, 2.6, 5.6) + 0.74 * ramp(t, 6.6, 10.2);
          box(100, 212, 226, 6, ink(0.4), 3); for (let n = 0; n < 10; n++) oval(108 + n * 23.4 + mod(now * 8, 3), 219.5, 2.4, 2.4, ink(0.3)); limb([[108, 220], [108, G + 3]], ink(0.3), 2); limb([[318, 220], [318, G + 3]], ink(0.3), 2);
          const stream = (sx, off, al) => { const len = 324 - sx, d = mod(now * 42 + off, len); crate(sx + d, 212, 9, al * Math.min(1, d / 8, (len - d) / 8)); };
          W.forEach((x, i) => { stream(x + 14, i * 37, act[i]); stream(x + 14, i * 37 + 96, act[i]); });
          [213, 251, 289].forEach((x, i) => { for (let n = 0; n < 4; n++) stream(x + 8, i * 23 + n * 31, amp); });
          W.forEach((x, i) => fade(act[i], () => { shade(x, 11); person(who[i], x, G, { k: 0.66, h1: [22, -60 + Math.sin(now * 4 + i) * 5], h2: [14, -54] }); }));
          [213, 251, 289].forEach((x, i) => arm(x, 212, now, i * 2, amp));
          for (let n = 0; n < 21; n++) crate(336 + (n % 3) * 17, G - 1 - Math.floor(n / 3) * 15.5, 15, cl(lv * 21 - n));
          const Rs = R[0] + R[1] + R[2]; fade(cl(Rs), () => { box(22, 238, 68, 4, '#8a6a4a', 2); limb([[28, 242], [28, G + 3]], '#8a6a4a', 2.4); limb([[84, 242], [84, G + 3]], '#8a6a4a', 2.4); });
          R.forEach((r, i) => fade(r, () => { const x = 34 + i * 22; mini(x, 238, 1.6, ['#9a8f86', '#8f97a6', '#a39a8c'][i]); oval(x, 238 - 28.6, 4.6, 2.4, '#e6e2d8'); limb([[x + 8, 220], [x + 8, G + 2]], '#8a6a4a', 1.5); }));
          for (let n = 0; n < 5; n++) { const u = mod(now * 0.3 + n / 5); coin(lerp(352, 56, u), lerp(G - lv * 104 - 10, 204, u) - Math.sin(Math.PI * u) * 84, 3.4, cl(Rs / 3) * (1 - 0.5 * amp) * Math.min(1, u * 6, (1 - u) * 6)); }
        });
        fade(b, () => {
          const C = [[233, 196, 106], [111, 143, 174], [176, 104, 138], [127, 174, 143]], one = ramp(t, 11.8, 12.6);
          glow(200, 82, 74, 0.26 + 0.06 * Math.sin(now * 2), '255,214,120'); dashed(() => g.arc(200, 82, 49, now * 0.2, now * 0.2 + TAU), ink(0.35), 1.2, [4, 4]);
          oval(200, 82, 43, 43, '#c98a4a'); oval(200, 82, 37, 37, '#f2c97a'); for (let n = 0; n < 20; n++) { const an = (n * TAU) / 20; limb([[200, 82], [200 + Math.cos(an) * 37, 82 + Math.sin(an) * 37]], '#c98a4a', 1); } oval(200, 82, 4, 4, '#c2413c');
          limb([[30, 199], [370, 199]], ink(0.12), 1.2); limb([[30, G + 3], [370, G + 3]], ink(0.14), 1.4);
          for (let j = 0; j < 20; j++) { const r = j > 9 ? 1 : 0, x = 47 + (j % 10) * 34, y = r ? G + 2 : 198, lost = j === 4 ? 0 : ramp(t, 12.6 + j * 0.05, 13.5 + j * 0.05);
            if (j === 4) { glow(x, y - 16, 30, 0.5 * one, '90,230,210'); arm(x + 15, y, now, 0, one); }
            mini(x, y, 1.5, mix(C[j % 4], [142, 142, 148], lost), lost > 0.5 ? '#9b948d' : undefined);
            fade(1 - lost, () => put(x, y - 34 - lost * 12 + Math.sin(now * 2 + j) * 0.8, j === 4 ? 1 + 0.25 * one : 1, () => { poly([[-5.4, -8], [5.4, -8], [0, 2]], '#f2c97a'); limb([[-5.4, -8], [5.4, -8]], '#c98a4a', 2.2); })); }
        });
      },
    },
    { // 四：六级台阶从粮食升到 AI → 天平：一堆现金对电厂、算力、Agent → 机器越抄越多，中间只剩一个人
      dur: 17, still: 10.8, label: { zh: '财富的单位从粮食一路升到 AI；现金和电厂、算力一比就轻了，最后稀缺的是人。', en: 'The unit of wealth climbs from grain to AI; cash weighs less than power and compute, and in the end people are scarce.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.6, 7.4), b = ramp(t, 6.8, 7.6) * (1 - ramp(t, 12.2, 13)), c = ramp(t, 12.4, 13.2);
        fade(a, () => {
          const X = (i) => 26 + i * 58, Y = (i) => 236 - i * 24, L = cl((t - 0.8) / 5) * 5, k = Math.min(4, Math.floor(L)), f = ramp(L - k, 0.25, 1);
          const items = [
            () => { poly([[-11, 0], [-13, -14], [-6, -22], [6, -22], [13, -14], [11, 0]], '#c9a36a'); poly([[-6, -24], [6, -24], [9, -31], [-9, -31]], '#c9a36a'); box(-5.4, -25.4, 10.8, 3.6, '#8a6a4a', 1.5); for (let n = 0; n < 4; n++) oval(-15 + n * 2.4, -1.6 - (n % 2) * 2.6, 1.8, 1.2, '#e9c46a', 0.5); },
            () => { for (const [x, y] of [[-8.6, 0], [8.6, 0], [0, -8]]) { poly([[x - 9, y], [x - 6, y - 7.4], [x + 6, y - 7.4], [x + 9, y]], '#e9b53f'); limb([[x - 5, y - 6.6], [x + 5, y - 6.6]], '#fff0c0', 1.2); limb([[x - 8.4, y - 0.4], [x + 8.4, y - 0.4]], '#b97a1e', 1); } },
            () => { for (let n = 0; n < 4; n++) note(-3, -5 - n * 2.6, 1.25, 0.04 * n); coin(11, -6, 6); },
            () => { g.save(); g.rotate(-0.14); box(-15, -22, 30, 19, '#3a4c86', 3); box(-11, -17, 7, 5.4, '#e9b53f', 1); box(-15, -8.6, 30, 2.6, '#28324a'); g.restore(); },
            () => { for (let n = 0; n < 3; n++) { box(-14, -8 - n * 8.4, 28, 6.8, '#55627e', 2); oval(-9, -4.6 - n * 8.4, 1.4, 1.4, Math.sin(now * 6 + n * 2) > 0 ? '#7fe0a0' : '#28324a'); box(-3, -5.6 - n * 8.4, 13, 1.8, '#8c9bb8'); } },
            () => agent(0, -16, 1.5, now),
          ];
          for (let i = 0; i < 6; i++) { box(X(i), Y(i), 58, G + 3 - Y(i), ink(i % 2 ? 0.1 : 0.15)); box(X(i), Y(i), 58, 3, ink(0.3)); }
          items.forEach((f2, i) => { const lit = cl((L - i) * 3 + 1), pop = 1 + 0.18 * Math.sin(Math.PI * lit); glow(X(i) + 29, Y(i) - 14, 30, 0.3 * lit, '255,214,120'); fade(0.44 + 0.56 * lit, () => put(X(i) + 29, Y(i), pop, f2)); });
          const x = lerp(X(k) + 29, X(k + 1) + 29, f), y = lerp(Y(k), Y(k + 1), f) - 44 - Math.sin(Math.PI * f) * 14 + Math.sin(now * 4) * 1.4; glow(x, y, 16, 0.8, '255,214,120'); oval(x, y, 3.4, 3.4, '#ffd678');
        });
        fade(b, () => {
          ground(); const r = [0, 1, 2].map((j) => ramp(t, 8.3 + j * 0.9, 9.1 + j * 0.9)), th = lerp(-0.13, 0.19, (r[0] + r[1] + r[2]) / 3) + Math.sin(now * 1.5) * 0.008, cx = Math.cos(th) * 108, sy = Math.sin(th) * 108;
          poly([[178, G + 3], [222, G + 3], [207, G - 9], [193, G - 9]], ink(0.5)); limb([[200, G - 8], [200, 116]], ink(0.6), 4);
          const Lx = 200 - cx, Ly = 116 - sy, Rx = 200 + cx, Ry = 116 + sy; limb([[Lx, Ly], [Rx, Ry]], ink(0.8), 4); oval(200, 116, 5, 5, '#e9b53f');
          for (const [ex, ey] of [[Lx, Ly], [Rx, Ry]]) { limb([[ex - 36, ey + 44], [ex, ey], [ex + 36, ey + 44]], ink(0.4), 1); poly([[ex - 40, ey + 44], [ex + 40, ey + 44], [ex + 26, ey + 52], [ex - 26, ey + 52]], ink(0.32)); limb([[ex - 40, ey + 44], [ex + 40, ey + 44]], ink(0.8), 2.6); }
          [5, 4, 3, 2].forEach((cnt, q) => { for (let n = 0; n < cnt; n++) note(Lx - (cnt - 1) * 6.5 + n * 13, Ly + 39 - q * 5.6, 1, Math.sin(q * 5 + n) * 0.06); }); coin(Lx - 30, Ly + 39, 4.4); coin(Lx + 31, Ly + 39, 4.4);
          const drop = (j) => -(1 - r[j]) * 80;
          fade(r[0], () => plant(Rx - 22, Ry + 44 + drop(0), 1.2, now));
          fade(r[1], () => { gpu(Rx + 14, Ry + 44 + drop(1), 1, now); gpu(Rx + 14, Ry + 30 + drop(1), 1, now + 1); });
          fade(r[2], () => { agent(Rx + 2, Ry + 6 + drop(2), 0.8, now); agent(Rx + 17, Ry - 2 + drop(2), 0.8, now + 1); agent(Rx + 31, Ry + 8 + drop(2), 0.8, now + 2); });
          for (let n = 0; n < 3; n++) { const u = ramp(t, 8.8 + n * 0.35, 11.2 + n * 0.35), mv = u > 0.02 && u < 0.98; mini(lerp(84 + n * 17, 262 + n * 19, u), G + 2 - (mv ? Math.abs(Math.sin(now * 9 + n)) * 3 : 0), 1.4, ['#6f8fae', '#b0688a', '#7fae8f'][n]); }
        });
        fade(c, () => {
          ground(150, 250); const grow = ramp(t, 12.5, 16) * SLOTS.length;
          SLOTS.forEach(([x, y, kind], n) => { const ap = cl(grow - n); if (ap <= 0.02) return; fade(0.62 * ap, () => { const kk = 0.62 * (0.5 + 0.5 * ap); if (kind === 0) plant(x, y, kk, now + n); else if (kind === 1) gpu(x, y - 3, kk * 1.1, now + n); else agent(x, y - 9, kk * 1.1, now + n); }); });
          glow(200, 186, 86, 0.34 + 0.14 * Math.sin(now * 2.6) + 0.2 * ramp(t, 13.4, 16), '255,190,110'); shade(200);
          person('randy', 200, G, { k: 1, h1: [12, -64], breath: Math.sin(now * 2) * 0.7 });
        });
      },
    },
    { // 五：事实放一边、推演放一边 → 压力从五个阀门一点点分出去 → 把钞票揭到底，剩下面包、水和太阳能板
      dur: 15, still: 13.6, label: { zh: '事实和推演分开放；压力一点点分出去；把钞票拆到底，看它还剩下什么。', en: 'Keep facts apart from guesses; pressure is let out bit by bit; take the note apart and see what is left.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5, 5.8), b = ramp(t, 5.2, 6) * (1 - ramp(t, 10.2, 11)), c = ramp(t, 10.4, 11.2);
        fade(a, () => {
          ground(); const blk = (x, y, guess) => { if (!guess) { box(x - 9, y - 11, 18, 11, '#6f8fae', 2); box(x - 9, y - 11, 18, 3, '#8fb0cf', 2); } else { box(x - 9, y - 11, 18, 11, 'rgba(233,162,63,.38)', 2); dashed(() => g.roundRect(x - 9, y - 11, 18, 11, 2), '#c9741a', 1.6); } };
          const s = [0, 1, 2, 3, 4, 5].map((n) => ramp(t, 0.9 + n * 0.62, 1.65 + n * 0.62)), mv = (n) => (s[n] > 0.02 && s[n] < 0.98 ? Math.sin(Math.PI * s[n]) : 0), rt = mv(1) + mv(3) + mv(5), lf = mv(0) + mv(2) + mv(4);
          shade(170); person('randy', 170, G, { k: 0.9, h1: [lerp(22, 34, rt), lerp(-50, -70, rt)], h2: [lerp(-16, -32, lf), lerp(-50, -70, lf)] });
          box(146, 206, 108, 5, '#8a6a4a', 2); limb([[154, 211], [154, G + 3]], '#8a6a4a', 3); limb([[246, 211], [246, G + 3]], '#8a6a4a', 3);
          for (const [x, gs] of [[76, 0], [324, 1]]) { limb([[x - 26, 208], [x - 26, G + 1], [x + 26, G + 1], [x + 26, 208]], ink(0.6), 2.4); blk(x, 200 + Math.sin(now * 2 + gs) * 1.4, gs); limb([[x, 202], [x, 208]], ink(0.3), 1); }
          for (let n = 5; n >= 0; n--) { const slot = 5 - n, hx = 202 + (slot % 3) * 21, hy = 206 - Math.floor(slot / 3) * 12, gs = n % 2, tx = gs ? 324 : 76, ty = G - (n >> 1) * 13; blk(lerp(hx, tx, s[n]), lerp(hy, ty, s[n]) - Math.sin(Math.PI * s[n]) * 50, gs); }
        });
        fade(b, () => {
          const xs = [56, 128, 200, 272, 344], rel = xs.map((_, i) => ramp(t, 6.5 + i * 0.55, 7.5 + i * 0.55)), R = rel.reduce((p, q) => p + q, 0) / 5, lvl = lerp(0.92, 0.4, R), sh = (1 - R) * Math.sin(now * 38) * 1;
          limb([[30, G + 3], [370, G + 3]], ink(0.14), 1.4);
          limb([[200, 196], [200, 208]], ink(0.5), 6); limb([[56, 208], [344, 208]], ink(0.5), 5);
          xs.forEach((x, i) => { limb([[x, 208], [x, 222]], ink(0.5), 5); if (rel[i] > 0.02 && rel[i] < 0.99) for (let n = 0; n < 3; n++) { const u = mod(now * 1.4 + n / 3); oval(lerp(200, x, u), 208, 2, 2, '#f2c14e'); oval(x, lerp(210, 226, u), 2, 2, '#f2c14e'); }
            box(x - 13, 248 - 24 * rel[i], 26, 24 * rel[i], '#e9b53f', 2); limb([[x - 15, 224], [x - 15, 250], [x + 15, 250], [x + 15, 224]], ink(0.7), 2);
            put(x, 214, 1, () => { box(-7, -3, 14, 6, mix([150, 150, 160], [95, 170, 120], rel[i]), 2); limb([[0, -3], [0, -8]], ink(0.5), 1.6); limb([[-5, -8], [5, -8]], ink(0.6), 2); }, rel[i] * 1.57); });
          put(sh, 0, 1, () => {
            box(152, 84, 96, 112, ink(0.07), 10); box(157, 191 - 102 * lvl, 86, 102 * lvl, mix([224, 96, 63], [233, 181, 63], R), 6);
            for (let n = 0; n < 6; n++) { const u = mod(now * (0.5 + 0.5 * (1 - R)) + n / 6); oval(166 + n * 13.6, 190 - u * 100 * lvl, 2, 2, `rgba(255,240,200,${0.7 * (1 - u)})`); }
            g.beginPath(); g.roundRect(152, 84, 96, 112, 10); g.strokeStyle = ink(0.8); g.lineWidth = 3; g.stroke();
            limb([[200, 76], [200, 84]], ink(0.5), 3); oval(200, 60, 17, 17, ink(0.5)); oval(200, 60, 15, 15, '#f3efe4'); g.beginPath(); g.arc(200, 60, 11.4, -0.9, 0.3); g.strokeStyle = '#c2413c'; g.lineWidth = 3; g.lineCap = 'butt'; g.stroke();
            const an = lerp(0.95, -0.9, R) + (1 - R) * Math.sin(now * 20) * 0.06; limb([[200, 60], [200 + Math.sin(an) * 11, 60 - Math.cos(an) * 11]], '#28324a', 2); oval(200, 60, 2.2, 2.2, '#28324a');
          });
        });
        fade(c, () => {
          ground(); const p1 = ramp(t, 11.3, 12.4), p2 = ramp(t, 12.2, 13.3), reach = ramp(t, 10.8, 11.4) * (1 - ramp(t, 13.2, 14));
          shade(100); person('randy', 100, G, { k: 0.92, nod: 0.12, h1: [lerp(8, 36, reach), lerp(-40, -80, reach)] });
          box(138, 176, 156, 5, '#8a6a4a', 2); limb([[148, 181], [148, G + 3]], '#8a6a4a', 3); limb([[284, 181], [284, G + 3]], '#8a6a4a', 3);
          glow(216, 146, 84, 0.42 * p2 + 0.08 * p2 * Math.sin(now * 3), '255,214,120');
          loaf(180, 176, 1.5); jug(217, 176, 1.25, now); panel(254, 176, 1.3, now);
          fade(1 - p2, () => put(216 + p2 * 70, 134 - p2 * 64, 1, () => { box(-75, -42, 150, 84, '#d6d2c6', 6); g.beginPath(); g.roundRect(-75, -42, 150, 84, 6); g.strokeStyle = ink(0.3); g.lineWidth = 1.2; g.stroke(); box(-64, -31, 128, 62, '#c4c0b2', 4); }, p2 * 0.5));
          fade(1 - p1, () => put(216 - p1 * 50, 134 - p1 * 70, 1, () => { box(-75, -42, 150, 84, '#5f9e6c', 6); box(-66, -33, 132, 66, '#8fc998', 4); oval(0, 0, 23, 23, '#5f9e6c'); oval(0, 0, 15, 15, '#8fc998'); for (const [x, y] of [[-54, -22], [54, -22], [-54, 22], [54, 22]]) oval(x, y, 5, 5, '#5f9e6c'); }, -p1 * 0.5));
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
