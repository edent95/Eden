// 《判断不是知道更多》旁边那条片子：三节三段，连着演，没有背景。
// 贯穿全片的是那根掉下来的橙色柱子（一个变了的数字）：一百格里它掉了 → 它后面挂着四个问题 → 它要被写成四句话。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast, RN } from './people.js';
import { LOOKS, props } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, LOOKS), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini } = props(K, S);
  const ORANGE = '#e0733a', GOLD = '#e9b53f', SLATE = '#8c9bb8', PAPER = '#efe8d6', PEN = '#3a3640', TILE = ['#6f8fae', '#7fae8f', '#b0688a', '#e9c46a'];

  const ring = (x, y, r, c, w = 1.4, dash = null) => { if (r <= 0) return; g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash ?? []); g.stroke(); g.setLineDash([]); };
  const frame = (x, y, w, h, c, lw = 1.2, dash = null) => { g.beginPath(); g.rect(x, y, w, h); g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash ?? []); g.stroke(); g.setLineDash([]); };
  /** 贯穿全片的那根柱子：虚线框是原来的高度，橙色是掉下来之后的 */
  const dip = (x, y, w, H, drop = 1, a = 1) => fade(a, () => {
    const h = H * (1 - 0.45 * cl(drop));
    frame(x - w / 2, y - H, w, H, ink(0.45), Math.max(1, w / 22), [w / 7, w / 9]);
    box(x - w / 2, y - h, w, h, ORANGE, Math.min(3, w / 8));
    if (drop > 0.5) { const m = y - H + (H - h) / 2, q = Math.min(w * 0.22, 7); limb([[x - q, m - q * 0.5], [x, m + q * 0.5], [x + q, m - q * 0.5]], ink(0.55 * ramp(drop, 0.5, 1)), Math.max(1, w / 18)); }
  });
  /** 一张纸、一摞纸 */
  const sheet = (x, y, k, rot = 0) => put(x, y, k, () => { box(-8, -10, 16, 20, PAPER, 1.5); frame(-8, -10, 16, 20, ink(0.3), 0.8); for (let n = 0; n < 4; n++) box(-5, -6.4 + n * 3.8, n === 3 ? 6 : 10, 1.2, 'rgba(58,54,64,.55)'); }, rot);
  const stack = (x, h) => { if (h < 2) return; const n = Math.floor(h / 4); for (let i = 0; i < n; i++) box(x - 15 + (RN[i + Math.round(x)] - 0.5) * 5, G - 1 - 4 * (i + 1), 30, 3.3, i % 2 ? '#e6dfcc' : '#cfc5ab', 1); limb([[x - 17, G + 1], [x - 17, G - 4 * n - 1], [x + 17, G - 4 * n - 1], [x + 17, G + 1]], ink(0.28), 1); };

  // 四个问题 / 四句话的小记号（画在 ±12 的格子里）
  const iCompare = () => { box(-9, -10, 7, 20, SLATE, 1.5); box(2, -1, 7, 11, ORANGE, 1.5); limb([[-12, 11], [12, 11]], ink(0.5), 1.2); };
  const iWhy = (now) => { const s = Math.sin(now * 1.4) * 2.4; limb([[-10, 9], [-4, 3], [-1, 6], [4, -1]], ink(0.4), 1.2); oval(-10, 9, 2, 2, ORANGE); ring(2 + s, -2, 6.4, ink(0.85), 1.8); limb([[6.6 + s, 2.8], [11 + s, 7.6]], ink(0.85), 2.4); };
  const iWho = () => { mini(-7, 10, 0.72, '#6f8fae'); mini(7, 10, 0.72, '#b0688a'); mini(0, 11, 0.95, '#7fae8f'); };
  const iNow = (now) => { const u = mod(now * 0.3); poly([[-7, -10], [7, -10], [1, 0], [7, 10], [-7, 10], [-1, 0]], ink(0.16)); limb([[-8, -10], [8, -10]], ink(0.75), 1.8); limb([[-8, 10], [8, 10]], ink(0.75), 1.8); poly([[-5 * (1 - u), -8 + 7 * u], [5 * (1 - u), -8 + 7 * u], [0, -1]], GOLD); poly([[-6 * u, 9], [6 * u, 9], [0, 9 - 6 * u]], GOLD); limb([[0, -1], [0, 8]], GOLD, 0.9); };
  const iSignal = () => { frame(-4, -10, 8, 20, ink(0.5), 1, [2, 1.6]); box(-4, -1, 8, 11, ORANGE, 1.5); };
  const iContext = (now) => { box(-2.6, -2, 5.2, 8, ORANGE, 1); ring(0, 1, 9.4, ink(0.6), 1.2); for (let n = 0; n < 5; n++) { const a = now * 0.5 + n * TAU / 5; oval(Math.cos(a) * 9.4, 1 + Math.sin(a) * 9.4, 1.7, 1.7, TILE[n % 4]); } };
  const iTrade = (now) => { const a = Math.sin(now * 1.2) * 0.22, dx = Math.cos(a) * 10, dy = Math.sin(a) * 10; limb([[0, 10], [0, -7]], ink(0.75), 1.8); limb([[-5, 10], [5, 10]], ink(0.75), 1.8); limb([[-dx, -7 - dy], [dx, -7 + dy]], ink(0.75), 1.6); for (const d of [-1, 1]) { const x = d * dx, y = -7 + d * dy; limb([[x, y], [x - 4, y + 7], [x + 4, y + 7], [x, y]], ink(0.5), 0.9); } oval(-dx, -7 - dy + 5, 2.6, 2.6, GOLD); box(dx - 2.6, -7 + dy + 2.4, 5.2, 4.4, ORANGE, 1); };
  const iStep = (now) => { const u = mod(now * 0.5); box(-11, 6, 10, 4, ink(0.4), 1); box(-1, 2, 12, 8, ink(0.4), 1); const x = lerp(-7, 5, ramp(u, 0.2, 0.7)), y = lerp(4, 0, ramp(u, 0.2, 0.7)) - Math.sin(Math.PI * ramp(u, 0.2, 0.7)) * 5; oval(x, y - 2.2, 4, 2.2, GOLD); };
  /** 一行潦草的笔迹（不成字），p 写到哪 */
  const scribble = (x, y, w, p, seed, c = PEN, lw = 1.5) => { if (p <= 0.01) return; const end = x + w * cl(p); let pts = []; for (let px = x; px <= end; px += 3) { const gap = mod((px - x) / 31 + RN[seed] * 0.6) > 0.82; if (gap) { if (pts.length > 1) limb(pts, c, lw); pts = []; } else pts.push([px, y + Math.sin(px * 0.9 + seed * 2.1) * 1.7 + Math.sin(px * 0.37 + seed) * 0.9]); } if (pts.length > 1) limb(pts, c, lw); };
  const pencil = (x, y) => put(x, y, 1, () => { limb([[2, -4], [9, -18]], GOLD, 4); limb([[9.6, -19], [10.6, -21]], '#c2413c', 4); poly([[0, 0], [3.6, -3], [0.6, -5]], PEN); }, 0);
  /** 四句话的卡片：rows[i] = 第 i 句写了多少（0 到 1） */
  const card = (x, y, w, h, rows, now, { empty = 0, pen = -1 } = {}) => {
    box(x, y, w, h, PAPER, 5); frame(x, y, w, h, ink(0.3), 1.2);
    const rh = h / 4.4, s = rh / 46, ICON = [iSignal, iContext, iTrade, iStep];
    for (let i = 0; i < 4; i++) {
      const yc = y + rh * (0.7 + i), p = cl(rows[i]), x0 = x + 50 * s, len = w - 66 * s;
      if (i) box(x + 10 * s, yc - rh / 2, w - 20 * s, 0.8, 'rgba(58,54,64,.16)');
      fade(1 - cl(p * 4), () => ring(x + 26 * s, yc, 11 * s, 'rgba(58,54,64,.4)', 1, [2.4, 2.4]));
      fade(cl(p * 4), () => { oval(x + 26 * s, yc, 15 * s, 15 * s, '#2b2a33'); put(x + 26 * s, yc, s * 0.95, () => { const was = K.ink; K.ink = '240,236,228'; ICON[i](now); K.ink = was; }); });
      fade(empty, () => { box(x0, yc - 6 * s, len, 1, 'rgba(58,54,64,.14)'); box(x0, yc + 7 * s, len * 0.62, 1, 'rgba(58,54,64,.14)'); });
      scribble(x0, yc - 6 * s, len, p * 1.6, i * 2 + 3, PEN, 1.5 * Math.max(0.7, s)); scribble(x0, yc + 7 * s, len * 0.62, p * 1.6 - 0.6, i * 2 + 4, PEN, 1.5 * Math.max(0.7, s));
      if (pen === i) { const q = cl(p * 1.6), second = p * 1.6 > 1; pencil(second ? x0 + len * 0.62 * cl(p * 1.6 - 0.6) / 1 : x0 + len * q, second ? yc + 7 * s : yc - 6 * s); }
    }
  };
  /** 拨杆和灯：决定。pull 0 没动 → 1 拨过去 */
  const lever = (x, pull, now, a = 1) => fade(a, () => {
    limb([[x + 16, G + 1], [x + 16, 62]], ink(0.4), 2.2); glow(x + 16, 54, 34, 0.75 * pull * (0.8 + 0.2 * Math.sin(now * 4)), '255,206,110'); oval(x + 16, 54, 7.4, 7.4, mix([120, 124, 138], [255, 208, 96], pull)); ring(x + 16, 54, 7.4, ink(0.35), 1);
    const an = lerp(-0.6, 0.6, pull), kx = x + Math.sin(an) * 32, ky = G - 12 - Math.cos(an) * 32;
    limb([[x, G - 12], [kx, ky]], ink(0.8), 3.4); oval(kx, ky, 5.4, 5.4, mix([194, 65, 60], [90, 168, 112], pull)); box(x - 16, G - 14, 32, 16, '#55627e', 3); box(x - 3, G - 17, 6, 6, '#28324a', 2);
  });
  const knob = (x, pull) => { const an = lerp(-0.6, 0.6, pull); return [x + Math.sin(an) * 32, G - 12 - Math.cos(an) * 32]; };

  // 第一节第三个场面：柱子周围的五个来由
  const VIG = [
    [52, 152, (now) => { box(9, -12, 11, 24, '#8a5f45', 2); oval(12, 1, 1.2, 1.2, GOLD); limb([[-20, 13], [20, 13]], ink(0.3), 1); for (let n = 0; n < 3; n++) { const u = mod(now * 0.28 + n / 3); fade(Math.min(1, u * 5, (1 - u) * 5) * (n ? 0.3 : 1), () => mini(lerp(-19, 7, u), 12, 0.7, TILE[n])); } }], // 流量：走来的人少了
    [112, 72, (now) => { poly([[-17, -12], [17, -12], [4, 4], [4, 14], [-4, 14], [-4, 4]], ink(0.22)); limb([[-17, -12], [-4, 4], [-4, 14]], ink(0.6), 1.3); limb([[17, -12], [4, 4], [4, 14]], ink(0.6), 1.3); for (let n = 0; n < 5; n++) { const u = mod(now * 0.5 + n / 5); oval(-12 + n * 6, lerp(-21, -9, u), 1.8, 1.8, TILE[n % 4]); } const u = mod(now * 0.25); if (u < 0.5) oval(0, lerp(14, 21, u * 2), 1.8, 1.8, GOLD); }], // 转化：进去多，出来少
    [200, 46, (now) => { for (let r = 0; r < 2; r++) { limb([[-17, -1 + r * 14], [17, -1 + r * 14]], ink(0.6), 1.6); for (let n = 0; n < 4; n++) { const gone = (n + r * 2) % 4 > 1, x = -15 + n * 8.2; if (gone) fade(0.45 + 0.4 * Math.sin(now * 3 + n), () => frame(x, -11 + r * 14, 6, 8.6, ink(0.6), 0.9, [1.6, 1.6])); else box(x, -11 + r * 14, 6, 8.6, TILE[(n + r) % 4], 1); } } }], // 库存：架上有空位
    [288, 72, (now) => { limb([[0, 16], [0, -2]], '#8a6a52', 2.6); limb([[0, 4], [-10, -8]], '#8a6a52', 1.6); limb([[0, -2], [9, -13]], '#8a6a52', 1.6); limb([[0, -2], [-3, -15]], '#8a6a52', 1.4); limb([[-15, 16], [15, 16]], ink(0.3), 1); for (let n = 0; n < 4; n++) { const u = mod(now * 0.3 + n / 4), x = -11 + n * 7 + Math.sin(u * 7 + n) * 3; fade(Math.min(1, (1 - u) * 4), () => oval(x, lerp(-13, 15, u), 2.6, 1.5, n % 2 ? '#c98a5a' : GOLD, u * 5)); } }], // 淡季：叶子在落
    [348, 152, (now) => { const p = 0.5 + 0.5 * Math.sin(now * 2.2); box(-16, 0, 7, 13, SLATE, 1); glow(-3, -6, 16, 0.5 * p, '255,214,120'); box(-6.6, -17, 7, 30, GOLD, 1); box(2.8, 0, 7, 13, ORANGE, 1); limb([[-19, 13], [14, 13]], ink(0.5), 1.1); g.setLineDash([2, 2]); limb([[-19, 0], [14, 0]], ink(0.55), 0.9); g.setLineDash([]); }], // 上个月刚好太高
  ];

  return [
    { // 一：一百个数字 → So what → 把那一格放回它的前后左右
      dur: 16, still: 14.6, label: { zh: '一百个数字摆满墙，人还是摊手；把掉下来的那一格放回它的前因里，才看得懂。', en: 'A wall of a hundred numbers still earns a shrug; the one that dropped makes sense only among its causes.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.7, 5.4), b = ramp(t, 4.9, 5.6) * (1 - ramp(t, 10.2, 10.9)), c = ramp(t, 10.4, 11.1);
        fade(a, () => { // 墙上越摆越多，其中一格掉了
          ground(20, 140); const frac = lerp(0.24, 1.01, ramp(t, 0.3, 3.3)), drop = ramp(t, 3.3, 4.1);
          for (let n = 0; n < 100; n++) {
            const col = n % 10, row = (n - col) / 10, x = 152 + col * 22, y = 38 + row * 20.4, hot = n === 43;
            if (!hot && RN[n + 40] > frac) continue; const pop = hot ? 1 : cl((frac - RN[n + 40]) * 9);
            fade(pop, () => { if (hot) { glow(x + 9, y + 8, 30, 0.6 * drop * (0.7 + 0.3 * Math.sin(now * 5)), '255,150,80'); box(x - 1, y - 1, 20, 18, ink(0.2), 2); frame(x + 6, y + 2, 6, 12, ink(0.5), 0.8, [1.6, 1.4]); box(x + 6, y + 2 + 6.4 * drop, 6, 12 - 6.4 * drop, ORANGE, 1); return; } box(x, y, 18, 16, ink(0.08), 2); for (let q = 0; q < 3; q++) { const h = 3 + 9 * (0.5 + 0.5 * Math.sin(now * (0.9 + (n % 5) * 0.14) + n * 1.7 + q * 2.1)); box(x + 2.6 + q * 4.6, y + 14 - h, 3.2, h, TILE[(n + q) % 4], 0.8); } });
          }
          shade(50); person('randy', 50, G, { k: 0.95, nod: Math.sin(now * 1.1) * 0.16 - 0.05, h1: drop > 0.4 ? [32, -84] : undefined });
          shade(108); person('clerk', 108, G, { k: 0.84, h1: [34, -88 + Math.sin(now * 2.6) * 7], h2: [20, -56] });
        });
        fade(b, () => { // 单拿出来：So what？
          ground(40, 360); const cyc = mod(t - 5.4, 2.5), drop = ramp(cyc, 0.3, 0.9), s = Math.sin(now * 1.7) * 3;
          fade(0.5, () => { for (let n = 0; n < 100; n++) { const col = n % 10, row = (n - col) / 10; box(292 + col * 7.4, 36 + row * 6.6, 5.4, 4.6, n === 43 ? ORANGE : ink(0.22 + 0.14 * Math.sin(now * 1.3 + n)), 1); } });
          shade(230, 30); glow(230, 190, 80, 0.22, '255,150,80'); dip(230, G, 46, 124, drop);
          [[168, 112, 13], [304, 150, 15], [318, 214, 11], [158, 196, 10]].forEach(([x, y, r], i) => { const p = 0.5 + 0.5 * Math.sin(now * 1.6 + i * 1.7); ring(x + Math.sin(now * 0.7 + i) * 4, y + Math.cos(now * 0.6 + i * 2) * 4, r * (0.85 + 0.15 * p), ink(0.2 + 0.3 * p), 1.3, [3, 3]); });
          [[146, 64], [194, 42], [246, 48], [284, 122], [344, 126], [338, 186]].forEach(([x, y], i) => { const m = ramp(t, 7.4 + i * 0.3, 8 + i * 0.3); if (m <= 0.01) return; const px = lerp(329, x, m), py = lerp(69, y, m) - Math.sin(Math.PI * m) * 14, z = lerp(0.3, 1, m); fade(m, () => put(px, py, z, () => { box(-12, -10, 24, 20, ink(0.1), 2.4); frame(-12, -10, 24, 20, ink(0.28), 0.9); for (let q = 0; q < 4; q++) { const h = 4 + 10 * (0.5 + 0.5 * Math.sin(now * 1.2 + i * 1.9 + q * 2.1)); box(-9 + q * 5, 7 - h, 3.6, h, TILE[(i + q) % 4], 0.8); } })); });
          shade(96); person('randy', 96, G, { k: 1, nod: Math.sin(now * 1.4) * 0.13 + 0.06, h1: [30, -64 + s], h2: [-20, -42 + s * 0.6] });
        });
        fade(c, () => { // 放回 context：流量、转化、库存、淡季、上个月太好
          ground(90, 310); const lit = (i) => ramp(t, 11.2 + i * 0.72, 11.8 + i * 0.72);
          VIG.forEach(([x, y, f], i) => { const m = lit(i), dx = x - 200, dy = y - 168, d = Math.hypot(dx, dy), ex = x - dx / d * 25, ey = y - dy / d * 25; limb([[200, 168], [ex, ey]], ink(0.22), 1.1); fade(m, () => { limb([[200, 168], [ex, ey]], ORANGE, 1.5); const u = mod(now * 0.5 + i * 0.2); oval(lerp(200, ex, u), lerp(168, ey, u), 2.2, 2.2, GOLD); }); });
          shade(200, 24); dip(200, G, 34, 84, 1);
          VIG.forEach(([x, y, f], i) => { const m = lit(i); glow(x, y, 40, 0.3 * m, '255,180,110'); oval(x, y, 24, 24, ink(0.06)); ring(x, y, 24, ink(0.3), 1.2); fade(m, () => ring(x, y, 24, ORANGE, 1.8)); fade(0.3 + 0.7 * m, () => put(x, y, 1, () => f(now))); });
          const k = Math.min(4, Math.floor((t - 11.2) / 0.72)), tx = k < 2 ? 22 : 30, ty = k < 2 ? -84 : -70;
          shade(136); person('randy', 136, G, { k: 0.72, nod: -0.1, h1: t > 11.2 ? [tx, ty + Math.sin(now * 2) * 2] : [26, -52] });
        });
      },
    },
    { // 二：资料越堆越高，拨杆还是够不着 → 四个问题挂在中间 → 链子收短，走过去拨下
      dur: 16, still: 14.6, label: { zh: '堆再多资料也够不着决定；问完跟谁比、为什么变、影响谁、该不该动，这段路就短了。', en: 'Piles of information never reach the decision; four questions pull seeing and deciding close together.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.6, 5.3), b = ramp(t, 4.8, 5.6), c = ramp(t, 10.4, 12.2), LX = lerp(336, 222, c);
        const walk = ramp(t, 12.3, 13.8), pull = ramp(t, 13.9, 14.5), rx = lerp(62, 190, walk), moving = walk > 0.02 && walk < 0.98;
        ground(); dip(28, G, 16, 48, 1);
        fade(a, () => { // 分析的人一摞摞往中间堆
          const X = [140, 182, 224, 266, 302], H = [48, 72, 100, 80, 108];
          X.forEach((x, j) => stack(x, H[j] * ramp(t, 0.3 + j * 0.55, 2.6 + j * 0.55) * (1 - ramp(t, 4.5, 5.2) * 0.5)));
          for (let n = 0; n < 6; n++) { const u = mod(now * 0.42 + n / 6), j = n % 5, top = G - H[j] * ramp(t, 0.3 + j * 0.55, 2.6 + j * 0.55) - 8, x = lerp(128, X[j], u), y = lerp(176, top, u) - Math.sin(Math.PI * u) * (56 + j * 8); fade(Math.min(1, u * 6, (1 - u) * 5), () => sheet(x, y, 0.8, u * 5 + n)); }
          shade(104); person('clerk', 104, G, { k: 0.84, h1: [30, -72 + Math.sin(now * 2.64) * 10], h2: [18, -50] }); sheet(104 + 27, G - 64 + Math.sin(now * 2.64) * 8, 0.7, 0.2);
        });
        lever(LX, pull, now, lerp(0.45, 1, b));
        fade(b, () => { // 四个问题挂成一条链，问一个亮一个；然后链子收短
          const ax = 92, bx = LX + 16, sag = lerp(34, 14, c), r = lerp(17, 11.6, c), ICON = [iCompare, iWhy, iWho, iNow];
          limb([[ax, G + 1], [ax, 62]], ink(0.4), 2.2); oval(ax, 60, 3.4, 3.4, ink(0.6));
          const P = (u) => [lerp(ax, bx, u), 62 + sag * 4 * u * (1 - u)]; g.setLineDash([4, 2.6]); limb(Array.from({ length: 25 }, (_, n) => P(n / 24)), ink(0.55), 1.8); g.setLineDash([]);
          for (let i = 0; i < 4; i++) { const [x, y0] = P(0.2 + i * 0.2), m = ramp(t, 5.8 + i * 1.0, 6.4 + i * 1.0), sw = Math.sin(now * 1.5 + i) * 2.4 * (1 - c * 0.6), y = y0 + 9 + r; limb([[x, y0], [x + sw, y - r]], ink(0.5), 1.2); glow(x + sw, y, r * 2.2, 0.4 * m, '255,200,110'); oval(x + sw, y, r, r, ink(0.07)); ring(x + sw, y, r, ink(0.3), 1.2); fade(m, () => ring(x + sw, y, r, GOLD, 2)); fade(0.28 + 0.72 * m, () => put(x + sw, y, r / 15.5, () => ICON[i](now))); }
        });
        const asking = b > 0.5 && t < 10.2, kk = cl(Math.floor((t - 5.8) / 1.0), 0, 3), kn = knob(LX, pull), near = walk > 0.98;
        shade(rx); person('randy', rx, G, { k: 0.86, step: moving ? now * 7 : null, lean: a > 0.5 ? -0.06 : 0, nod: asking ? -0.2 : a > 0.5 ? -0.08 : 0, h1: near ? [(kn[0] - rx) / 0.86, (kn[1] - G) / 0.86] : asking ? [24 + kk * 4, -106 + Math.sin(now * 2) * 2] : a > 0.5 ? [12, -92] : undefined });
      },
    },
    { // 三：四句话一句句写上去 → 写不出来，再搬资料也没用 → 是问题本身还糊着，看清了才落得下第一句
      dur: 17, still: 4.9, label: { zh: '四句话：什么变了、为什么要紧、要牺牲什么、最小的一步。写不出来，是问题还没看清。', en: 'Four lines: what changed, why it matters, what it costs, the smallest step. If they will not come, the problem is still blurry.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.6, 6.3), b = ramp(t, 5.8, 6.5) * (1 - ramp(t, 10.9, 11.6)), c = ramp(t, 11.1, 11.8);
        ground();
        fade(a, () => { // 一句一句写上去
          const rows = [0, 1, 2, 3].map((i) => cl((t - 0.7 - i * 1.05) / 1.0)), pen = t < 0.7 ? -1 : Math.min(3, Math.floor((t - 0.7) / 1.05));
          card(150, 34, 216, 206, rows, now, { empty: 1, pen: t < 4.9 ? pen : -1 });
          shade(84); person('randy', 84, G, { k: 0.95, nod: -0.06 + Math.max(0, pen) * 0.05, h1: [36, -96 + Math.max(0, pen) * 14 + Math.sin(now * 3) * 1.5], h2: [14, -50] });
        });
        fade(b, () => { // 写不出来；资料越搬越多，卡片还是空的
          const row = Math.floor(mod(t * 0.55, 4)), rows = [0, 1, 2, 3].map((i) => (i === row ? 0.2 * Math.abs(Math.sin(t * 0.55 * Math.PI)) : 0));
          card(150, 34, 216, 206, rows, now, { empty: 1, pen: row });
          const h1 = 104 * ramp(t, 6.2, 10.4), h2 = 68 * ramp(t, 7, 10.6); stack(34, h1); stack(72, h2);
          for (let n = 0; n < 5; n++) { const u = mod(now * 0.5 + n / 5), x = n % 2 ? 72 : 34, top = G - (n % 2 ? h2 : h1) - 8; fade(Math.min(1, u * 5, (1 - u) * 6), () => sheet(x + Math.sin(u * 6 + n) * 6, lerp(top - 70, top, u), 0.8, Math.sin(u * 5 + n) * 0.5)); }
          shade(116); person('randy', 116, G, { k: 0.95, face: -1, nod: 0.22, h1: [26, -58 + Math.sin(now * 1.8) * 5], h2: [14, -52] }); sheet(116 - 27, G - 62 + Math.sin(now * 1.8) * 5, 0.75, -0.15);
        });
        fade(c, () => { // 不搬了，回头看那根柱子：它还是糊的，慢慢看清
          const clear = ramp(t, 12.2, 14.4), amp = 15 * (1 - clear);
          shade(226, 30);
          for (let n = 0; n < 6; n++) fade(0.2 * (1 - clear), () => dip(226 + Math.sin(now * 1.9 + n * 1.3) * amp + (n - 2.5) * 5 * (1 - clear), G, 46 + Math.sin(now * 1.3 + n) * 8 * (1 - clear), 118 + Math.cos(now * 1.1 + n * 2) * 14 * (1 - clear), 0.4 + 0.6 * Math.abs(Math.sin(now * 0.8 + n))));
          for (let n = 0; n < 3; n++) fade(0.5 * (1 - clear), () => ring(226 + Math.sin(now + n * 2) * 6, 180 + n * 4, 56 + n * 12 + Math.sin(now * 1.4 + n) * 4, ink(0.3), 1.2, [3, 5]));
          glow(226, 190, 90, 0.3 * clear, '255,150,80'); dip(226, G, 46, 118, 1, clear);
          shade(116); person('randy', 116, G, { k: 0.95, lean: 0.1 * (1 - clear * 0.6), nod: 0.04, h1: clear > 0.9 ? [36, -70] : [18, -82 + Math.sin(now * 1.5) * 1.5], h2: [8, -46] });
          const pop = ramp(t, 14.3, 14.9); fade(pop, () => { const first = cl((t - 15) / 0.9); limb([[254, 170], [292, 170]], ink(0.3 * first), 1.2); card(292, 150 + (1 - pop) * 10, 80, 90, [first, 0, 0, 0], now, { empty: 1, pen: t > 15 && t < 15.9 ? 0 : -1 }); });
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
