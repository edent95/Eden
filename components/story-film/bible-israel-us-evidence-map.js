// 《三条河，一个汇流口》旁边那条片子：七节七段，连着演，没有背景。
// 贯穿全片的是三股水：青、赭、紫三种中性颜色，各有各的源头，在一处相会，谁也不管谁。
// 有证据的画实心石头、实线；没证据的画虚线空心。不写字，不画旗、宗教符号、地图、真人、武器；书只是一本没有记号的书。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS }), { poly, limb, box, oval, glow, fade, put } = S;
  const { mod, ink, mix, G, ground, coin } = props(K, S);

  // 三股水的颜色（青、赭、紫）和一股不带颜色的灰
  const A = [63, 150, 142], B = [205, 146, 62], C = [132, 118, 180], N = [150, 146, 140];
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`, rgb = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  const PAPER = '#efe6d2', STONE = ['#9a8f80', '#7f786e', '#a89a84', '#8a8378'];

  /** 过几个点的一条顺滑的线：f(u) → [x, y] */
  const curve = (P) => (u) => {
    const s = cl(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), k = s - i;
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const c = (a, b, d, e) => 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k);
    return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
  };
  const trace = (f, u0, u1, n = 44) => { g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = f(lerp(u0, u1, i / n)); if (i) g.lineTo(x, y); else g.moveTo(x, y); } };
  /** 一股水：沿 f 流到 head（0 到 1）；fin / fout 是在哪两个 x 之间淡入、淡出（不让它在画板边上切出直边） */
  const stream = (f, c, w, now, head = 1, o = {}) => {
    if (head <= 0.01) return;
    const ax = (x) => (o.fin ? ramp(x, o.fin[0], o.fin[1]) : 1) * (o.fout ? 1 - ramp(x, o.fout[0], o.fout[1]) : 1);
    const q = g.createLinearGradient(0, 0, 400, 0);
    for (let i = 0; i <= 20; i++) q.addColorStop(i / 20, rgba(c, 0.94 * ax(i * 20)));
    trace(f, 0, head); g.strokeStyle = q; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.setLineDash([]); g.stroke();
    const n = o.n || 5;
    for (let i = 0; i < n; i++) { const u = mod(now * (o.sp || 0.22) + i / n) * head, [x, y] = f(u), [x2, y2] = f(Math.min(1, u + 0.01)); oval(x, y, w * 0.34, w * 0.13, `rgba(255,255,255,${0.7 * ax(x) * Math.min(1, u * 8, (head - u) * 8)})`, Math.atan2(y2 - y, x2 - x)); }
  };
  /** 源头：一圈圈往外的水纹 */
  const spring = (x, y, c, now, a = 1) => fade(a, () => { for (let n = 0; n < 2; n++) { const u = mod(now * 0.5 + n / 2); g.beginPath(); g.ellipse(x, y, 4 + u * 12, (4 + u * 12) * 0.5, 0, 0, TAU); g.strokeStyle = rgba(c, 0.8 * (1 - u)); g.lineWidth = 1.6; g.setLineDash([]); g.stroke(); } oval(x, y, 4.4, 2.6, rgb(c)); });
  const dashed = (pts, col, w, d = [5, 4]) => { g.setLineDash(d); limb(pts, col, w); g.setLineDash([]); };
  const ring = (x, y, r, col, w, d) => { if (r <= 0) return; g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(d || []); g.stroke(); g.setLineDash([]); };
  /** 石头：col 实心；o.dash 虚线空心（没有证据）；o.edge 加一圈细边 */
  const stone = (x, y, r, col, o = {}) => {
    if (r <= 0.3) return; const sd = o.seed || 0, sq = o.sq || 0.8;
    g.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU, rr = r * (1 + 0.09 * Math.sin(3 * a + sd * 1.7) + 0.05 * Math.sin(5 * a + sd * 2.9)), px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * sq; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath();
    if (col) { g.fillStyle = col; g.fill(); }
    if (o.dash) { g.setLineDash([5, 4]); g.strokeStyle = ink(o.dash === true ? 0.7 : o.dash); g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke(); g.setLineDash([]); } else if (o.edge) { g.setLineDash([]); g.strokeStyle = ink(0.3); g.lineWidth = 1; g.stroke(); }
  };
  /** 一本没有记号的书：合着的 */
  const book = (x, y, k = 1) => put(x, y, k, () => { box(-14, -19, 30, 38, '#7b5a3c', 2.5); box(-14, -19, 6, 38, '#5f442c', 2.5); box(13, -16, 2.4, 32, PAPER); });
  /** 摊开的 */
  const openBook = (x, y, k = 1) => put(x, y, k, () => {
    poly([[-29, -9], [0, -5], [29, -9], [29, 13], [0, 17], [-29, 13]], '#7b5a3c');
    poly([[-26, -12], [0, -8], [0, 13], [-26, 9]], PAPER); poly([[26, -12], [0, -8], [0, 13], [26, 9]], '#e2d7bf');
    limb([[-26, -12], [0, -8], [26, -12]], ink(0.3), 0.8); limb([[0, -8], [0, 13]], '#b9ad94', 1);
  });
  const lens = (x, y, r) => { oval(x, y, r, r, ink(0.06)); limb([[x + r * 0.72, y + r * 0.72], [x + r * 1.3, y + r * 1.3]], ink(0.85), 5); ring(x, y, r, ink(0.85), 3); };
  /** 脚下不是地，是三股水并排流过去 */
  const river3 = (now, a = 1) => fade(a, () => [A, B, C].forEach((c, i) => stream((u) => { const x = lerp(18, 382, u); return [x, 258 + i * 5 + Math.sin(x * 0.045 - now * 1.1 + i * 1.3) * 1.1]; }, c, 3.6, now + i * 0.7, 1, { fin: [18, 70], fout: [330, 382], n: 4, sp: 0.1 })));
  const house = (x, y, k, a = 1) => fade(a, () => put(x, y, k * (0.6 + 0.4 * a), () => { box(-8, -12, 16, 12, '#cdbb9c'); poly([[-10.5, -12], [0, -21], [10.5, -12]], '#9a6b4f'); box(-2, -7, 4, 7, '#6b5646'); }));
  const mound = (x, y, rx, ry, col) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, Math.PI, 0); g.closePath(); g.fillStyle = col; g.fill(); };
  const stack = (x, n, a = 1) => fade(a, () => { for (let i = 0; i < n; i++) { oval(x, G - 3 - i * 8.4, 15, 5.4, '#b97a1e'); oval(x, G - 5.6 - i * 8.4, 15, 5.4, '#f4c653'); oval(x, G - 5.6 - i * 8.4, 9.6, 3.2, '#e0a531'); } });

  // 各段要用的水路（不碰 g，可以先算好）
  const sec = curve([[36, 84], [120, 74], [220, 92], [300, 84], [386, 96]]);
  const rel = curve([[64, 176], [130, 196], [210, 182], [290, 198], [386, 190]]);
  const toGov = curve([[14, 196], [60, 214], [110, 238], [166, 242]]);
  const chr1 = curve([[40, 76], [104, 92], [164, 132], [212, 190], [252, 232]]), chr2 = curve([[290, 232], [322, 200], [342, 150], [356, 108]]);
  const isr1 = curve([[16, 240], [90, 246], [170, 244], [252, 243]]), isr2 = curve([[290, 243], [324, 240], [350, 228], [366, 216]]);
  const str = curve([[40, 150], [120, 138], [210, 158], [300, 146], [388, 156]]);
  const meet = [0, 1, 2].map((i) => curve([[16, [124, 190, 248][i]], [96, [134, 192, 244][i]], [176, [164, 196, 226][i]], [240, 188 + i * 8], [310, 186 + i * 8], [388, 190 + i * 8]]));
  const PILE = []; [[4, 201, 84], [5, 219, 72], [6, 238, 60]].forEach(([n, y, x0]) => { for (let i = 0; i < n; i++) PILE.push([x0 + i * 21, y, 10.5]); });

  return [
    { // 一：远看两句话差不多；凑近看，一句底下垫满证据，一句是空的
      dur: 14, still: 11.2, label: { zh: '同一本书引出两句话：一句底下垫满证据，一句是空的，人常从前一句滑到后一句。', en: 'One book, two claims: one rests on a pile of evidence, the other on nothing, and people slide from the first to the second.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.4, 5.2), b = ramp(t, 4.6, 5.4);
        river3(now);
        fade(a, () => {
          book(200, 70, 1); const m = ramp(t, 0.8, 3.8);
          for (const x of [170, 230]) { limb([[200, 92], [x, 140]], ink(0.3), 1.2); stone(x, 152 + Math.sin(now * 1.2 + x) * 1.5, 11, ink(0.5), { seed: 4 }); }
          lens(lerp(64, 200, m), lerp(214, 152, m) + Math.sin(now * 1.4) * 2, lerp(20, 52, m));
        });
        fade(b, () => {
          book(200, 46, 1.1); limb([[188, 68], [124, 128]], ink(0.75), 2.4); dashed([[212, 68], [276, 128]], ink(0.6), 1.6);
          PILE.forEach(([x, y, r], i) => { const k = ramp(t, 5.6 + i * 0.3, 6 + i * 0.3); fade(k, () => stone(x, lerp(y - 26, y, k), r, STONE[i % 4], { seed: i })); });
          stone(114, 160, 31, '#8d8478', { seed: 1 }); oval(104, 150, 9, 4, 'rgba(255,255,255,.16)', -0.4);
          const bob = Math.sin(now * 1.3) * 4; oval(288, 246, 22 - bob, 3, ink(0.1)); stone(288, 164 + bob, 31, null, { dash: true, seed: 2 });
          if (t > 9.8) { const u = mod((t - 9.8) / 1.9), s = ramp(u, 0.05, 0.85), x = lerp(132, 270, s), y = lerp(132, 136, s) - Math.sin(Math.PI * s) * 40; g.beginPath(); g.moveTo(132, 132); g.quadraticCurveTo(201, 54, 270, 136); g.setLineDash([2, 5]); g.strokeStyle = ink(0.4); g.lineWidth = 1.4; g.stroke(); g.setLineDash([]); fade(Math.min(1, u * 8, (1 - u) * 6), () => { oval(x, y, 6.5, 6.5, `rgba(141,132,120,${1 - s})`); ring(x, y, 6.5, ink(0.8), 1.5, s > 0.5 ? [3, 2.4] : null); }); }
        });
      },
    },
    { // 二：世俗的源头旁边长出一股青色的水；土地读成救赎，定居点抢在政策前面；今天流进政府；一句真话两种读法
      dur: 15, still: 5.8, label: { zh: '世俗的源头旁长出一股宗教的水流，抢在政策前面建起定居点，如今流进了政府。', en: 'Beside a secular source a religious current grows, builds settlements ahead of policy, and now flows into government.' },
      draw(t, now) {
        const a = 1 - ramp(t, 7.2, 8), b = ramp(t, 7.4, 8.2);
        fade(a, () => {
          stream(sec, N, 7, now, ramp(t, 0.2, 2.2), { fout: [326, 388] }); spring(36, 84, N, now);
          const lit = ramp(t, 3, 4.4); mound(286, G + 3, 96, 42, ink(0.2)); glow(286, 226, 90, 0.34 * lit, A.join(','));
          const pol = lerp(196, 236, ramp(t, 4, 7.4)); dashed([[pol, 214], [pol, G + 2]], ink(0.55), 1.6, [4, 4]);
          [[250, 228], [292, 216], [334, 228]].forEach(([x, y], i) => house(x, y, 1.5, ramp(t, 4.6 + i * 0.75, 5.1 + i * 0.75)));
          fade(ramp(t, 1.2, 2), () => { openBook(40, 142, 0.9); limb([[48, 156], [60, 170]], rgba(A, 0.7), 1.6); });
          stream(rel, A, 9, now, ramp(t, 2, 4.8), { fout: [330, 388] }); spring(64, 176, A, now, ramp(t, 1.6, 2.2));
        });
        fade(b, () => {
          ground(24, 376);
          box(104, 112, 128, 12, '#6c6660', 2); box(110, 124, 116, 128, '#8f887e'); box(100, G - 4, 136, 7, '#6c6660', 1.5);
          for (let r = 0; r < 2; r++) for (let n = 0; n < 4; n++) { const k = ramp(t, 9.6 + (r * 4 + n) * 0.26, 10 + (r * 4 + n) * 0.26) * (0.8 + 0.2 * Math.sin(now * 2 + n + r)); box(120 + n * 26, 138 + r * 34, 16, 22, mix([58, 54, 60], [96, 196, 186], k), 1.5); }
          box(156, 208, 26, 40, '#3a363c', 2);
          stream(toGov, A, 9, now, ramp(t, 8.2, 9.8), { fin: [14, 52] });
          fade(ramp(t, 11, 11.6), () => put(258, 232, 1, () => { box(-11, -15, 22, 30, PAPER, 1.5); g.strokeStyle = ink(0.3); g.lineWidth = 0.8; g.strokeRect(-11, -15, 22, 30); box(-7, -10, 14, 3, rgb(A)); for (let n = 0; n < 3; n++) box(-7, -3 + n * 5, 14 - n * 3, 1.4, '#a79c86'); oval(5, 10, 2.6, 2.6, rgb(A)); }), -0.08);
          const q = ramp(t, 11.8, 12.4), w = Math.sin(now * 2.2);
          fade(q, () => { stone(326, 108, 17, '#8d8478', { seed: 3 }); });
          fade(ramp(t, 12.4, 13), () => { dashed([[318, 124], [300, 164]], ink(0.55), 1.4); dashed([[334, 124], [352, 164]], ink(0.55), 1.4); stone(296, 182, 13, null, { dash: 0.35 + 0.4 * cl(w + 0.5), seed: 5 }); g.setLineDash([5, 4]); g.strokeStyle = ink(0.35 + 0.4 * cl(0.5 - w)); g.lineWidth = 1.6; g.strokeRect(342, 171, 22, 22); g.setLineDash([]); });
        });
      },
    },
    { // 三：两只杯子，82 比 40；赭色的水有了机构，和青色的水进同一道门，出门各去各的终点
      dur: 15, still: 5.6, label: { zh: '最相信这套神学的是基督徒；两股水流进同一道门，出了门各去各的终点。', en: 'The strongest believers are Christians; two currents enter the same door and leave it for different ends.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.6, 7.4), b = ramp(t, 6.8, 7.6);
        fade(a, () => {
          ground(60, 340); book(200, 48, 0.9); const f = ramp(t, 0.8, 4.6);
          [[126, 0.82, B], [274, 0.4, N]].forEach(([x, v, c], i) => {
            limb([[200 + (i ? 12 : -12), 62], [x, 78]], ink(0.3), 1.2);
            for (let n = 0; n < 10; n++) { const on = n < Math.round(v * 10) && f * v * 10 > n + 0.5, px = x - 27 + (n % 5) * 13.5, py = 86 + Math.floor(n / 5) * 12; if (on) oval(px, py, 4, 4, rgb(c)); else ring(px, py, 3.6, ink(0.4), 1); }
            box(x - 30, 110, 60, 140, ink(0.06), 3); const h = 136 * v * f; if (h > 1) { box(x - 27, 248 - h, 54, h, rgba(c, 0.92), 2); for (let n = 0; n < 5; n++) oval(x - 20 + n * 10, 248 - h + Math.sin(now * 2.4 + n + i) * 1.4, 4.6, 1.8, 'rgba(255,255,255,.55)'); }
            limb([[x - 30, 110], [x - 30, 250], [x + 30, 250], [x + 30, 110]], ink(0.8), 3);
            for (let n = 1; n < 10; n++) limb([[x + 30, 250 - n * 13.6], [x + (n % 5 ? 35 : 39), 250 - n * 13.6]], ink(0.4), 1);
          });
        });
        fade(b, () => {
          ground(24, 376);
          stream(chr1, B, 9, now, ramp(t, 8.2, 10.8)); spring(40, 76, B, now);
          const inst = ramp(t, 7.6, 8.4); fade(inst, () => put(118, 84, 0.7 + 0.3 * inst, () => { box(-24, -34, 48, 30, '#b79a6c', 2); poly([[-28, -34], [0, -48], [28, -34]], rgb(B)); box(-5, -20, 10, 16, '#6b5646', 1.5); for (const u of [-17, 13]) box(u, -26, 6, 8, '#f1e2bd', 1); }));
          stream(isr1, A, 9, now, ramp(t, 8.8, 10.8), { fin: [16, 54] });
          const op = ramp(t, 10.8, 11.8), out = ramp(t, 11.8, 13.6);
          stream(chr2, B, 7, now, out); stream(isr2, A, 7, now, out);
          fade(ramp(out, 0.7, 1), () => { const p = 1 + 0.12 * Math.sin(now * 3); oval(358, 96, 9 * p, 9 * p, rgb(B)); put(370, 208, p, () => poly([[0, -10], [10, 0], [0, 10], [-10, 0]], rgb(A))); });
          box(244, 140, 52, 112, '#6c6258', 3); box(251, 148, 38, 104, '#2a2630', 2); glow(270, 204, 46, 0.5 * op, '255,226,170'); fade(op, () => box(251, 148, 38, 104, 'rgba(255,232,186,.5)', 2));
          poly([[251, 148], [251 + 38 * (1 - op), 148 + 5 * op], [251 + 38 * (1 - op), 252 - 5 * op * 0], [251, 252]], '#9c8f80'); oval(251 + 31 * (1 - op), 204, 1.8, 1.8, '#3a332c');
        });
      },
    },
    { // 四：第三条河不靠经文；从书到战争的线只挂在一块空心石头上，掉了；三条河相会，各流各的
      dur: 15, still: 12.6, label: { zh: '第三条河不靠经文；书到战争的那条线只挂在一段转述上，断了。三河相会，各流各的。', en: 'The third river needs no scripture; the line from book to war hangs on one retelling and drops. The rivers meet, each still its own.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.6, 6.4), b = ramp(t, 5.8, 6.6);
        fade(a, () => {
          const pop = (n) => ramp(t, 1.4 + n * 0.8, 1.9 + n * 0.8);
          [[96, 196, 0.2], [236, 112, 0.46], [318, 200, 0.8], [196, 206, 0.52]].forEach(([x, y, u], n) => fade(pop(n), () => dashed([[x, y], str(u)], rgba(C, 0.7), 2, [2, 4])));
          stream(str, C, 13, now, ramp(t, 0.3, 2.6), { fout: [334, 390] }); spring(40, 150, C, now);
          { const u = lerp(0.12, 0.72, ramp(t, 1.2, 5.8)), [x, y] = str(u); fade(ramp(t, 1, 1.6), () => put(x, y - 4 + Math.sin(now * 2) * 1.2, 1, () => { poly([[-22, -6], [22, -6], [17, 3], [-18, 3]], '#5f5a68'); box(-18, -11, 22, 5, '#8a8494'); box(8, -18, 9, 12, '#d8d2c4', 1.5); box(-14, -13.5, 3, 3, '#d8d2c4'); box(-7, -13.5, 3, 3, '#d8d2c4'); }, Math.sin(now * 2) * 0.03)); }
          fade(pop(0), () => { for (const [x, y] of [[80, 222], [100, 222], [90, 204]]) { box(x - 8, y - 9, 16, 20, '#7a6a5c', 3); box(x - 8, y - 4, 16, 2, '#56493f'); box(x - 8, y + 4, 16, 2, '#56493f'); } });
          fade(pop(1), () => { box(214, 84, 44, 26, '#8a8494', 2); box(220, 90, 8, 8, '#d8d2c4', 1); box(232, 90, 8, 8, '#d8d2c4', 1); limb([[250, 84], [250, 58]], ink(0.6), 1.6); oval(250, 56, 2.6, 2.6, rgba([232, 120, 80], 0.4 + 0.6 * cl(Math.sin(now * 4)))); });
          fade(pop(2), () => { for (let n = 0; n < 3; n++) ring(302 + n * 16, 212 + (n % 2) * 4, 11, n % 2 ? rgb(C) : ink(0.6), 3); });
          fade(pop(3), () => { for (let n = 0; n < 3; n++) put(190 + n * 6, 222 - n * 3, 1, () => { box(-10, -13, 20, 26, PAPER, 1.5); g.setLineDash([]); g.strokeStyle = ink(0.3); g.lineWidth = 0.8; g.strokeRect(-10, -13, 20, 26); for (let r = 0; r < 4; r++) box(-6, -8 + r * 5, 12 - (r % 2) * 4, 1.4, '#a79c86'); }, -0.1 + n * 0.08); });
        });
        fade(b, () => {
          book(52, 62, 0.95); stone(346, 64, 19, '#5d5660', { seed: 6, edge: 1 });
          const draw = ramp(t, 6.6, 8.6), gone = ramp(t, 9.6, 10.8), blink = t > 9 && t < 9.9 ? 0.5 + 0.5 * Math.sin(now * 16) : 1;
          fade((1 - gone) * blink, () => {
            const th = (u) => { const x = lerp(72, 324, u); return [x, 62 + Math.sin(Math.PI * mod(u * 2)) * 14 * (u === 1 ? 0 : 1) + gone * (30 + 30 * Math.sin(Math.PI * u))]; };
            g.setLineDash([4, 5]); trace(th, 0, draw, 60); g.strokeStyle = ink(0.65); g.lineWidth = 1.5; g.lineCap = 'round'; g.stroke(); g.setLineDash([]);
            fade(ramp(t, 7.4, 7.9), () => stone(198, 64 + gone * 60, 11, null, { dash: true, seed: 7 }));
          });
          fade(gone * 0.6, () => { limb([[76, 62], [88, 62]], ink(0.5), 1.5); limb([[310, 64], [322, 64]], ink(0.5), 1.5); });
          meet.forEach((f, i) => stream(f, [A, B, C][i], 8.4, now + i * 0.9, ramp(t, 7 + i * 0.4, 12 + i * 0.2), { fin: [16, 50], fout: [338, 388], sp: 0.16 + i * 0.03, n: 6 }));
        });
      },
    },
    { // 五：钱可以对半分，地分不了，拿钱去换更怒；拿走书，八块石头都还在，书只是把波放大
      dur: 15, still: 10.4, label: { zh: '钱可以对半分，神给的地分不了，拿钱去换反而更怒；拿走书，八块石头都还在。', en: 'Money splits down the middle, sacred land does not, and cash makes the anger grow; take the book away and all eight stones remain.' },
      draw(t, now) {
        const a = 1 - ramp(t, 7.8, 8.6), b = ramp(t, 8, 8.8);
        river3(now);
        fade(a, () => {
          const mv = ramp(t, 0.9, 2.5), deal = ramp(t, 2.3, 2.9), go = ramp(t, 4.4, 5.4) * (1 - ramp(t, 6.3, 7.1)), ang = ramp(t, 4.9, 5.8) * (1 - ramp(t, 6.4, 7.2)), calm = ramp(t, 6.6, 7.2);
          stack(lerp(44, 84, mv), 2, 1 - deal); stack(lerp(160, 120, mv), 4, 1 - deal);
          fade(1 - deal, () => dashed([[102, G - 44], [102, G + 2]], ink(0.45), 1.4, [3, 4]));
          { const x = lerp(102, 196, go); glow(x, G - 14, 34, 0.45 * deal * (1 - go), '255,214,120'); stack(x, 3, deal); }
          const sh = Math.sin(now * 34) * 2.2 * ang, cx = 296 + sh;
          glow(296, 176, 70, 0.3, '255,226,170'); mound(cx, G + 3, 68, 46, mix([165, 141, 99], [186, 112, 82], ang)); for (const [u, h] of [[-30, 9], [-6, 12], [24, 8]]) limb([[cx + u, G - 36 - h * 0.4], [cx + u + 2, G - 44 - h]], '#6f8f5c', 2);
          { const c = ramp(t, 3, 3.8) * (1 - ramp(t, 4, 4.5)), y = lerp(150, 204, c); fade(Math.min(1, c * 3), () => { dashed([[296, y - 44], [296, y]], ink(0.75), 2, [5, 4]); poly([[291, y - 2], [301, y - 2], [296, y + 6]], ink(0.75)); }); }
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.9 + n / 3); g.beginPath(); g.arc(cx, G, 58 + u * 34, Math.PI * 1.04, Math.PI * 1.96); g.strokeStyle = rgba([222, 84, 58], 0.8 * ang * (1 - u)); g.lineWidth = 2.6; g.setLineDash([]); g.stroke(); }
          fade(calm, () => { put(218, G + 1, 1, () => { limb([[0, 0], [3, -22]], '#5d8a55', 2); for (const [x, y, r] of [[-5, -9, 0.7], [8, -14, -0.7], [3, -25, 0]]) oval(x, y, 6, 2.8, '#79a86a', r - 1.2); }); g.beginPath(); g.arc(cx, G, 60 + Math.sin(now * 2) * 2, Math.PI * 1.04, Math.PI * 1.96); g.strokeStyle = rgba([121, 168, 106], 0.6); g.lineWidth = 1.8; g.stroke(); });
        });
        fade(b, () => {
          const bk = 1 - ramp(t, 11.6, 12.6), q = g.createLinearGradient(0, 0, 400, 0);
          const hot = mix([150, 146, 140], [222, 96, 62], bk); q.addColorStop(0.05, ink(0)); q.addColorStop(0.14, ink(0.7)); q.addColorStop(0.5, ink(0.7)); q.addColorStop(0.56, hot); q.addColorStop(0.86, hot); q.addColorStop(0.95, hot.replace('rgb', 'rgba').replace(')', ',0)'));
          g.beginPath(); for (let x = 20; x <= 380; x += 3) { const amp = 5 + 20 * bk * ramp(x, 196, 250), y = 112 + Math.sin(x * 0.13 - now * 4.4) * amp; if (x > 20) g.lineTo(x, y); else g.moveTo(x, y); } g.strokeStyle = q; g.lineWidth = 2.6; g.lineJoin = g.lineCap = 'round'; g.setLineDash([]); g.stroke();
          fade(bk, () => { glow(200, 112, 40, 0.3, '255,214,150'); openBook(200, 110, 1.35); });
          fade(1 - bk, () => ring(200, 112, 22, ink(0.4), 1.4, [3, 4]));
          for (let i = 0; i < 8; i++) { const x = 48 + i * 43.4, hop = Math.max(0, Math.sin(now * 1.6 - i * 0.8)) ** 6 * 5; dashed([[x, 206 - hop], [x, 150]], ink(0.16), 1, [1, 5]); stone(x, 226 - hop, 13 + (i % 3) * 2, STONE[i % 4], { seed: i + 9, sq: 0.84 }); }
        });
      },
    },
    { // 六：每一方里都含着另一方；同一本书里有两半，人挑一半去垫已经想做的事
      dur: 14, still: 10.6, label: { zh: '每一方里面都含着另一方；同一本书里有两半，人挑一半去垫自己已经想做的事。', en: 'Each side holds its opposite; one book holds both halves, and people pick the half that props up what they already want.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.8, 6.6), b = ramp(t, 6, 6.8), DK = '#37333c', LT = '#ece5d3';
        river3(now);
        fade(a, () => {
          const d = ramp(t, 1.2, 2.8), pure = 1 - ramp(t, 0.8, 1.8), bob = Math.sin(now * 1.1) * 3;
          stone(136, 128 + bob, 46, DK, { seed: 1, edge: 1 }); stone(266, 128 - bob, 46, LT, { seed: 2, edge: 1 });
          fade(pure, () => { ring(136, 128 + bob, 56, ink(0.5), 1.4, [4, 5]); ring(266, 128 - bob, 56, ink(0.5), 1.4, [4, 5]); });
          oval(136 + Math.cos(now * 0.7) * 12, 126 + bob + Math.sin(now * 0.7) * 8, 10 * d, 10 * d, LT); oval(266 - Math.cos(now * 0.7) * 12, 126 - bob - Math.sin(now * 0.7) * 8, 10 * d, 10 * d, DK);
          [A, B, C].forEach((c, i) => { const k = ramp(t, 3.2 + i * 0.6, 3.7 + i * 0.6), x = 122 + i * 79, y = 222 - Math.sin(Math.PI * k) * 8; fade(k, () => { stone(x, y, 17, rgb(c), { seed: i + 3 }); oval(x - 6, y - 2, 4, 4, DK); oval(x + 6, y + 2, 4, 4, LT); }); });
        });
        fade(b, () => {
          const bx = 96, by = 196, P = [[66, 118, LT], [128, 118, DK]], T = [[240, 5], [322, 6]].map(([x, sd]) => [x + (t - 6) * 2.4, sd]), H = 64;
          openBook(bx, by, 1.9);
          const ph = [[ramp(t, 6.8, 7.6), ramp(t, 7.6, 8.9)], [ramp(t, 9, 9.7), ramp(t, 9.7, 11)]];
          T.forEach(([x, sd], i) => { const up = ramp(ph[i][1], 0.55, 1) * 13; for (let n = 0; n < 4; n++) { const u = mod(now * 0.7 + n / 4); limb([[x - 24 - u * 34, G - 2], [x - 30 - u * 34, G - 2]], ink(0.6 * (1 - u)), 1.8); } poly([[x - 18, G - up], [x - 12, G - H - up], [x + 24, G - H - up], [x + 18, G - up]], ['#a8705a', '#6f7f96'][i]); });
          P.forEach(([x, y, c], i) => {
            const [reachK, carry] = ph[i], grow = ramp(t, 11.4 + i * 0.4, 12.2 + i * 0.4), bob = Math.sin(now * 1.5 + i * 2) * 3, tx = T[i][0], ty = G - 6;
            dashed([[bx + (i ? 8 : -8), by - 14], [x, y + 14]], ink(0.35), 1.2, [2, 4]);
            const cx = lerp(x, tx, carry), cy = lerp(y + bob, ty, carry) - Math.sin(Math.PI * carry) * 30;
            put(cx, cy, 1, () => { box(-15, -7, 30, 14, c, 4); g.setLineDash([]); g.strokeStyle = ink(0.3); g.lineWidth = 1; g.beginPath(); g.roundRect(-15, -7, 30, 14, 4); g.stroke(); oval(6, 0, 3, 3, i ? LT : DK); });
            if (carry > 0.02) fade(grow, () => put(x, y + bob, 1, () => { box(-15, -7, 30, 14, c, 4); g.strokeStyle = ink(0.3); g.lineWidth = 1; g.beginPath(); g.roundRect(-15, -7, 30, 14, 4); g.stroke(); oval(6, 0, 3, 3, i ? LT : DK); }));
            const hold = reachK * (1 - ramp(carry, 0.9, 1)); if (hold > 0.02) fade(hold, () => { const rx = lerp(196, cx, reachK), ry = lerp(64, cy, reachK); ring(rx, ry, 21, ink(0.85), 2.6); });
          });
        });
      },
    },
    { // 七：五根一样的柱子，顶上的石头被抬成纯白，旁边的石头就成了黑的；抬太高会裂；凑近看，里面还有黑点
      dur: 15, still: 13.2, label: { zh: '把任何价值抬成纯白，旁边的人就成了敌人；抬得太高会裂，凑近看里面还有黑点。', en: 'Raise any value to pure white and its neighbours become enemies; raised too high it cracks, and up close a dark dot is still inside.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.6, 7.4), b = ramp(t, 6.8, 7.6), CAP = [A, B, C, [181, 100, 90], [124, 154, 94]], X = (i) => 72 + i * 64;
        river3(now);
        const pillar = (x, h, w, sway, c, wh, al = 1) => fade(al, () => {
          const ty = G - h, tx = x + sway;
          poly([[x - 11, G], [tx - w / 2, ty], [tx + w / 2, ty], [x + 11, G]], '#8f887e'); box(x - 15, G - 5, 30, 7, '#6c6660', 1.5); box(tx - 14, ty - 7, 28, 8, rgb(c), 2);
          glow(tx, ty - 20, 34, 0.5 * wh, '255,250,236'); stone(tx, ty - 19, 14, mix([154, 144, 136], [252, 250, 244], wh), { seed: 2 }); ring(tx, ty - 19, 17, ink(0.5 * wh), 1.2); stone(tx, ty - 19, 14, null, { seed: 2, edge: 1 }); oval(tx + 4, ty - 18, 4 * (1 - wh), 4 * (1 - wh), '#37333c');
        });
        fade(a, () => {
          for (let i = 0; i <= 5; i++) { const k = Math.max(i > 0 ? ramp(t, 1.4 + (i - 1) * 0.8, 3 + (i - 1) * 0.8) : 0, i < 5 ? ramp(t, 1.4 + i * 0.8, 3 + i * 0.8) : 0), x = 40 + i * 64; stone(x, G - 9 + k * 2, 10 - k * 1.5, mix([154, 144, 136], [46, 42, 50], k), { seed: i + 4, edge: 1 }); oval(x - 3, G - 10 + k * 2, 2.6 * (1 - k), 2.6 * (1 - k), '#ece5d3'); if (k > 0.5) ring(x, G - 8, 14, ink(0.5 * (k - 0.5) * 2), 1.2, [3, 3]); }
          for (let i = 0; i < 5; i++) { const k = ramp(t, 0.6 + i * 0.8, 2.6 + i * 0.8); pillar(X(i), lerp(36, 118, k), 20, 0, CAP[i], ramp(k, 0.4, 1)); }
        });
        fade(b, () => {
          const up = ramp(t, 7.6, 10.2), crack = ramp(t, 10.4, 11.2), look = ramp(t, 11.6, 12.8), h = lerp(118, 196, up) - crack * 16, sway = Math.sin(now * 5.2) * (1 + 7 * up) * (1 - crack * 0.6) + crack * 9;
          for (const i of [0, 1, 3, 4]) pillar(X(i), 118, 20, 0, CAP[i], 1, 0.4);
          pillar(200, h, lerp(20, 8, up), sway, CAP[2], 1);
          fade(crack, () => { const y0 = G - h * 0.62, x0 = 200 + sway * 0.6; limb([[x0 - 5, y0 - 14], [x0 + 4, y0 - 5], [x0 - 4, y0 + 4], [x0 + 5, y0 + 14]], ink(0.9), 1.8); for (let n = 0; n < 3; n++) { const u = mod(now * 0.8 + n / 3); oval(x0 + 8 + n * 5, y0 + u * 40, 1.6, 1.6, ink(0.5 * (1 - u))); } });
          fade(look, () => { const sx = 200 + sway, sy = G - h - 19, lx = lerp(300, sx, look), ly = lerp(120, sy, look); lens(lx, ly, 29); if (look > 0.7) fade(ramp(look, 0.7, 1), () => { stone(lx, ly, 21, '#fcfaf4', { seed: 2, edge: 1 }); oval(lx + 5, ly + 1, 5 + Math.sin(now * 3) * 0.6, 5 + Math.sin(now * 3) * 0.6, '#37333c'); }); });
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
