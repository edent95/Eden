// 《人性不是借口，是设计条件》旁边那条片子：三节三段，连着演，没有背景。
// 贯穿全片的是那条路和路上的坑：第一段人一个接一个掉进同一个坑，主管只指着人；第二段人照着设计给的信号走（抄近路、乱按、互相等、粉饰、藏）；
// 第三段先问四个问题，把线剪掉，最后把第一段一直没人动的那块木板铺到坑上。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, suit } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, boss: suit('#6a5a8a', '#54466f', '#f2c14e') }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin, bill, padlock, car, palm, stairs } = props(K, S);

  const GY = 204, PC = 160, PX0 = PC - 28, PX1 = PC + 28, WOOD = '#c9975a', RED = '224,86,63';
  const circ = (x, y, r, c, w) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const sh = (x, y, w = 14) => oval(x, y + 3, w, 3, ink(0.12));
  const win = (t, a, b) => ramp(t, a, a + 0.4) * (1 - ramp(t, b - 0.4, b));
  /** 路和坑（剖面）：z 是镜头放大多少，线的两头跟着收进画板；heat 0→1 坑沿越来越红 */
  const road = (z, heat) => {
    const x0 = PC - (PC - 24) / z, x1 = PC + (376 - PC) / z, c = heat > 0.01 ? mix([150, 150, 160], [224, 86, 63], heat) : ink(0.6);
    limb([[x0, GY + 3], [PX0, GY + 3]], ink(0.3), 1.6); limb([[PX1, GY + 3], [x1, GY + 3]], ink(0.3), 1.6);
    poly([[PX0, GY + 3], [PX0 + 4, G + 3], [PX1 - 4, G + 3], [PX1, GY + 3]], ink(0.08));
    if (heat > 0.01) glow(PC, GY + 8, 64, 0.3 * heat, '255,70,50');
    limb([[PX0, GY + 3], [PX0 + 4, G + 3], [PX1 - 4, G + 3], [PX1, GY + 3]], c, 2.6);
  };
  /** 那块木板：p 0 靠在右边的桩上，p 1 铺在坑上 */
  const plank = (p, a = 1) => fade(a, () => {
    fade(1 - p, () => box(369, GY - 52, 5, 55, ink(0.4), 2));
    put(lerp(358, PC, p), lerp(GY - 33, GY + 0.5, p) - Math.sin(Math.PI * p) * 26, 1, () => { box(-37, -3.5, 74, 7, WOOD, 2); limb([[-30, 0], [30, 0]], '#a87a44', 1); }, lerp(-1.24, 0, ramp(p, 0.1, 0.9)));
  });
  /** 责备：一串小尖角从手指向被说的人 */
  const scold = (x0, y0, x1, y1, a) => { if (a <= 0.02) return; const d = x1 < x0 ? 1 : -1; for (let n = 0; n < 3; n++) { const u = mod(K.now * 1.3 + n / 3), x = lerp(x0, x1, u), y = lerp(y0, y1, u); limb([[x + 5 * d, y - 4], [x, y], [x + 5 * d, y + 4]], `rgba(${RED},${a * Math.sin(Math.PI * u)})`, 1.8); } };
  /** 走过来、掉进坑、爬出来、低头站到 stayX；last 就留在坑里 */
  const faller = (who, t, now, t0, x0, stayX, last) => {
    if (t < t0) return;
    const k = 0.8, tw = t0 + 2.1, tf = tw + 0.5, tc = tf + 1.5, tu = tc + 1;
    if (t < tw) { const x = lerp(x0, PX0 - 8, (t - t0) / 2.1); fade(ramp(t, t0, t0 + 0.4), () => { sh(x, GY); person(who, x, GY, { k, step: now * 7 }); }); }
    else if (t < tf) { const q = (t - tw) / 0.5; person(who, lerp(PX0 - 8, PC, q), lerp(GY, G, q * q), { k, lean: 0.1 + 0.45 * Math.sin(Math.PI * q), h1: [30, -84], h2: [-22, -88] }); }
    else if (last || t < tc) { const e = t - tf; person(who, PC, G - Math.abs(Math.sin(e * 7)) * 5 * Math.exp(-e * 3), { k, nod: 0.4, lean: 0.06, h1: [33, -62], h2: [-30, -62], breath: Math.sin(now * 2) * 0.5 }); }
    else if (t < tu) { const q = ramp(t, tc, tu); person(who, lerp(PC, PX1 + 10, q), lerp(G, GY, q) - Math.sin(Math.PI * q) * 14, { k, lean: 0.3 * (1 - q), h1: [34, -64], h2: [20, -60] }); }
    else { const q = ramp(t, tu, tu + 0.7), x = lerp(PX1 + 10, stayX, q); sh(x, GY); person(who, x, GY, { k, step: q < 1 ? now * 7 : null, nod: 0.42 * q, lean: 0.05 }); }
  };

  return [
    { // 一：同一个坑，三个人一个接一个掉进去；主管只指着人，木板靠在一边没人动
      dur: 16, still: 13.9, label: { zh: '同一个坑，一个接一个掉进去；只指着人说，坑还在原地，木板没人动。', en: 'One after another falls into the same pit; pointing at people leaves the pit, and the plank, untouched.' },
      draw(t, now) {
        K.now = now;
        const z = lerp(1.22, 1, ramp(t, 4.4, 6.2)), hits = [2.9, 8.3, 13.5], n = hits.filter((h) => t > h).length;
        g.save(); g.translate(PC, GY); g.scale(z, z); g.translate(-PC, -GY);
        road(z, n / 3 * (0.8 + 0.2 * Math.sin(now * 4)));
        for (const h of hits) { const e = t - h; if (e > 0 && e < 0.8) for (let i = 0; i < 7; i++) { const an = -Math.PI * (0.12 + 0.76 * i / 6), r = 36 + e * 34; limb([[PC + Math.cos(an) * r, GY + Math.sin(an) * r * 0.7], [PC + Math.cos(an) * (r + 7), GY + Math.sin(an) * (r + 7) * 0.7]], `rgba(${RED},${1 - e / 0.8})`, 2); } }
        plank(0, ramp(t, 5, 6.2));
        faller('a1', t, now, 0.3, 66, 266, false); faller('a2', t, now, 5.7, 30, 228, false); faller('a3', t, now, 10.9, 30, 0, true);
        const bx = 328, k = 0.88, low = Math.max(win(t, 2.9, 4.5), win(t, 8.3, 9.9), ramp(t, 13.5, 13.9)), hi = ramp(t, 5.6, 6.2) * (1 - low), r = 1 - low - hi, jab = Math.sin(now * 9) * 2.5 * (low + hi);
        const hx = 8 * r + 34 * hi + 38 * low + jab, hy = -42 * r - 78 * hi - 58 * low;
        sh(bx, GY, 16); person('boss', bx, GY, { k, face: -1, lean: 0.08 * (low + hi), h1: [hx, hy], h2: [10, -50], breath: Math.sin(now * 1.4) * 0.4 });
        scold(bx - k * hx - 6, GY + k * hy, PC + 20, GY - 26, low); scold(bx - k * hx - 4, GY + k * hy, 284, GY - 70, hi * 0.9);
        g.restore();
      },
    },
    { // 二：人照着设计给的信号走。抄近路、跟着走；按钮不清就乱按，没人认领就互相等；只奖结果就粉饰，只骂就藏
      dur: 17, still: 15.6, label: { zh: '人会抄近路；按钮不清就乱按，没人认领就互相等，只奖结果就粉饰，只骂就藏。', en: 'People cut corners and follow; vague buttons get random presses, unowned work waits, outcome-only rewards get dressed up, scolding gets hiding.' },
      draw(t, now) {
        K.now = now;
        const a = 1 - ramp(t, 5, 5.7), b = ramp(t, 5.2, 5.9) * (1 - ramp(t, 10.6, 11.3)), c = ramp(t, 10.8, 11.5);
        fade(a, () => { // 草地：铺好的路要绕一个直角，人从草上斜穿过去，后面的人跟着，踩出一条道
          box(60, 70, 280, 170, '#5f9e6c', 12); for (let n = 0; n < 9; n++) oval(120 + (n * 67) % 200, 128 + (n * 41) % 96, 7, 2.4, '#6fae7c');
          box(72, 82, 22, 164, '#d9d2c4', 4); box(72, 82, 276, 22, '#d9d2c4', 4); limb([[72, 246], [72, 82], [348, 82]], ink(0.3), 1); limb([[94, 246], [94, 104], [348, 104]], ink(0.3), 1);
          for (let n = 0; n < 7; n++) limb([[72, 122 + n * 18], [94, 122 + n * 18]], 'rgba(120,112,98,.5)', 1); for (let n = 0; n < 12; n++) limb([[112 + n * 20, 82], [112 + n * 20, 104]], 'rgba(120,112,98,.5)', 1);
          box(346, 76, 30, 36, WOOD, 3); poly([[342, 78], [361, 58], [380, 78]], '#8f3646'); box(356, 92, 10, 20, '#5d4034', 1);
          const wear = ramp(t, 1.4, 4.8); if (wear > 0.02) limb([[102, 232], [334, 112]], `rgba(196,170,120,${0.9 * wear})`, 2 + 6 * wear);
          { const d = cl((t - 0.2) / 9) * 400, x = d < 150 ? 83 : 83 + d - 150, y = d < 150 ? 244 - d : 94; mini(x, y - Math.abs(Math.sin(now * 5)) * 1.2, 1.6, '#3f8fc7'); }
          ['#e9c46a', '#b0688a', '#6f8fae', '#f2efe6'].forEach((col, n) => { const s = 0.9 + n * 0.8, u = cl((t - s) / 2.4); if (t < s) return; const x = u < 1 ? lerp(100, 334, u) : 334 - n * 13, y = u < 1 ? lerp(238, 118, u) : 118 + n * 7; fade(ramp(t, s, s + 0.3), () => mini(x, y - (u < 1 ? Math.abs(Math.sin(now * 8 + n)) * 1.6 : 0), 1.6, col)); });
        });
        fade(b, () => { // 左：一排一模一样的按钮，只好乱按；右：一件没人认领的东西，两个人互相指，沙漏在漏
          ground();
          box(62, 150, 54, 102, '#55627e', 5); box(76, 158, 36, 56, '#28324a', 3); for (const x of [72, 89, 106]) limb([[x, 150], [x, 146]], ink(0.4), 2);
          const i = Math.max(0, Math.floor((t - 5.2) / 0.6)), f = (t - 5.2) / 0.6 - i, hit = (j) => { const bn = (j * 5 + 2) % 6; return [86 + (bn % 2) * 16, 168 + (bn >> 1) * 18]; }, cur = hit(i), was = hit(i - 1), q = ramp(f, 0, 0.4), on = f > 0.38;
          const LC = ['255,84,60', '244,198,83', '95,174,124', '63,143,199'], lc = LC[(i * 3 + 1) % 4];
          for (let n = 0; n < 6; n++) { const x = 86 + (n % 2) * 16, y = 168 + (n >> 1) * 18, me = on && x === cur[0] && y === cur[1]; if (me) glow(x, y, 16, 0.8, lc); oval(x, y, 5.4, 5.4, me ? `rgb(${lc})` : '#8c9bb8'); }
          for (let n = 0; n < 3; n++) { const me = on && n === (i * 2 + 1) % 3; if (me) glow(72 + n * 17, 142, 16, 0.8, lc); oval(72 + n * 17, 142, 4.4, 4.4, me ? `rgb(${lc})` : ink(0.35)); }
          const hx = lerp(was[0], cur[0], q), hy = lerp(was[1], cur[1], q) - Math.sin(Math.PI * q) * 6;
          shade(130, 14); person('a1', 130, G, { k: 0.85, face: -1, lean: 0.12, nod: 0.1, h1: [(130 - hx) / 0.85, (hy - G) / 0.85], h2: [14, -52] });
          const s = Math.sin(now * 1.8), w = ramp(t, 5.6, 10.4);
          box(272, G - 26, 30, 26, WOOD, 2); box(285, G - 26, 4, 26, '#f6e3b0'); box(272, G - 16, 30, 3, '#f6e3b0');
          put(287, G - 27, 1, () => { poly([[-7, -24], [7, -24], [0, -12]], ink(0.12)); poly([[-7, 0], [7, 0], [0, -12]], ink(0.12)); poly([[-6 * (1 - w), -24 + 11 * w], [6 * (1 - w), -24 + 11 * w], [0, -12]], '#e9b53f'); poly([[-7, 0], [7, 0], [7 - 7 * w * 0.9, -11 * w * 0.9], [-7 + 7 * w * 0.9, -11 * w * 0.9]], '#e9b53f'); limb([[0, -12], [0, -2]], '#e9b53f', 1); limb([[-8, -24], [8, -24]], ink(0.7), 2); limb([[-8, 0], [8, 0]], ink(0.7), 2); limb([[-7, -24], [0, -12], [7, -24]], ink(0.5), 1); limb([[-7, 0], [0, -12], [7, 0]], ink(0.5), 1); });
          fade(w, () => { limb([[272, G - 26], [254, G + 3]], ink(0.4), 0.8); limb([[272, G - 14], [262, G + 3]], ink(0.4), 0.8); limb([[268, G - 20], [259, G - 4], [266, G + 2]], ink(0.4), 0.8); limb([[302, G - 26], [318, G + 3]], ink(0.4), 0.8); limb([[306, G - 18], [310, G - 2]], ink(0.4), 0.8); });
          shade(228, 14); person('a2', 228, G, { k: 0.8, h1: s > 0 ? [lerp(8, 34, cl(s * 2)), lerp(-42, -72, cl(s * 2))] : [8, -42], h2: [10, -50], nod: -0.05 });
          shade(346, 14); person('a3', 346, G, { k: 0.8, face: -1, h1: s < 0 ? [lerp(8, 34, cl(-s * 2)), lerp(-42, -72, cl(-s * 2))] : [8, -42], h2: [10, -50], nod: -0.05 });
        });
        fade(c, () => { // 主管在中间：左边柱子高就给币（于是高的只是刷出来的那层）；右边东西坏了就骂（于是盖上布）
          ground();
          const h = lerp(30, 118, ramp(t, 11.4, 13.2)), toss = ramp(t, 13, 13.7), right = t > 13.85, sc = win(t, 14, 15.1), cov = ramp(t, 14.9, 15.8), brk = ramp(t, 11.8, 12.1);
          box(76, G - h, 40, h, '#f4c653', 3); for (let n = 0; n < 5; n++) { const u = mod(now * 0.4 + n / 5); oval(82 + (n * 13) % 30, G - h * u, 1.6, 1.6, `rgba(255,250,225,${Math.sin(Math.PI * u)})`); }
          box(85, G - 26, 22, 26, '#55627e', 2); limb([[85, G], [85, G - 26], [107, G - 26], [107, G]], ink(0.35), 1);
          const hand = [130 - 0.8 * 22, G - 0.8 * 96]; limb([hand, [112, G - h + 5]], '#8a6a4a', 2.4); box(98, G - h - 1, 16, 8, '#f4c653', 3); limb([[98, G - h + 3], [114, G - h + 3]], ink(0.3), 1);
          shade(134, 14); person('a4', 134, G, { k: 0.8, face: -1, h1: [22, -96 + Math.sin(now * 5) * 3], h2: [14, -56] });
          if (toss > 0.02 && toss < 0.98) coin(lerp(176, 142, toss), lerp(G - 62, G - 54, toss) - Math.sin(Math.PI * toss) * 22, 5);
          shade(204, 16); person('boss', 204, G, { k: 0.9, face: right ? 1 : -1, lean: 0.08 * sc, h1: right ? [lerp(8, 36, sc) + Math.sin(now * 9) * 2.5 * sc, lerp(-42, -74, sc)] : [lerp(8, 30, win(t, 12.6, 13.9)), lerp(-42, -66, win(t, 12.6, 13.9))], h2: [10, -50] });
          scold(244, G - 66, 298, G - 70, sc);
          box(258, G - 32, 34, 32, '#6b7a8f', 3); box(264, G - 26, 12, 8, '#28324a', 1.5);
          fade(brk, () => { limb([[280, G - 32], [274, G - 22], [282, G - 14], [276, G - 2]], `rgb(${RED})`, 2.2); for (let n = 0; n < 3; n++) { const u = mod(now * 0.5 + n / 3); oval(282 + Math.sin(u * 6 + n) * 4, G - 36 - u * 26, 3 + u * 4, 3 + u * 4, ink(0.22 * (1 - u) * (1 - cov))); } });
          fade(cov, () => { const dy = (1 - cov) * -34; poly([[252, G - 38 + dy], [298, G - 38 + dy], [304, G + dy * 0.2], [246, G + dy * 0.2]], '#b0688a'); limb([[262, G - 30 + dy], [258, G - 4 + dy * 0.2]], '#955673', 1.6); limb([[286, G - 30 + dy], [292, G - 4 + dy * 0.2]], '#955673', 1.6); });
          glow(276, G - 18, 30, brk * (0.35 + 0.25 * Math.sin(now * 5)), '255,70,50');
          shade(326, 14); person('a3', 326, G, { k: 0.8, face: -1, nod: 0.4 * Math.max(sc, cov), lean: 0.2 * cov, h1: [lerp(8, 32, cov), lerp(-42, -46, cov)], h2: [lerp(-5, 26, cov), lerp(-40, -40, cov)] });
        });
      },
    },
    { // 三：四个问题围着一步；不是提线，线剪掉；回到那个坑，把木板铺上，人走过去
      dur: 16, still: 14.2, label: { zh: '四个问题围着一步：好处、怕失去的、最省力的路、出错之后；剪掉线，把坑铺平。', en: 'Four questions around one step: gain, fear of loss, easiest path, after a mistake; cut the strings and bridge the pit.' },
      draw(t, now) {
        K.now = now;
        const ab = 1 - ramp(t, 9.3, 10), c = ramp(t, 9.6, 10.3), dim = lerp(1, 0.42, ramp(t, 5.4, 6.2));
        fade(ab, () => {
          const walk = ramp(t, 8.8, 10), px = 200 + walk * 44; ground(70, 330);
          for (let n = 0; n < 3; n++) oval(234 + n * 20, G + 1, 5, 2, ink(0.18 + 0.14 * Math.max(0, Math.sin(now * 3 - n * 0.9))));
          const P = [[64, 128], [132, 62], [268, 62], [336, 128]];
          P.forEach(([cx, cy], n) => {
            const pop = ramp(t, 0.5 + n * 1.1, 1.1 + n * 1.1); if (pop <= 0.01) return;
            fade(pop * (1 - ramp(t, 5.4, 6)), () => { g.setLineDash([3, 4]); limb([[lerp(cx, 200, 0.2), lerp(cy, 176, 0.2)], [lerp(cx, 200, 0.72), lerp(cy, 176, 0.72)]], ink(0.35), 1.2); g.setLineDash([]); });
            fade(pop * dim, () => put(cx, cy, 0.6 + 0.4 * pop + 0.14 * Math.sin(Math.PI * pop), () => {
              oval(0, 0, 27, 27, ink(0.06)); circ(0, 0, 27, ink(0.5), 1.4);
              if (n === 0) { glow(0, 0, 24, 0.4, '255,214,120'); for (let m = 0; m < 2; m++) { const u = mod(now * 0.7 + m * 0.5); coin(-15 + m * 30, 14 - u * 28, 3, Math.sin(Math.PI * u)); } coin(0, 1 + Math.sin(now * 3) * 2, 10); }
              if (n === 1) { const u = mod(now * 0.45), dx = u * 7, dy = u * u * 17; g.setLineDash([2, 2]); circ(0, 3, 8.5, ink(0.45), 1); g.setLineDash([]); fade(1 - u * 0.85, () => { poly([[-6 + dx, -17 + dy], [6 + dx, -17 + dy], [2.4 + dx, -4 + dy], [-2.4 + dx, -4 + dy]], '#c2413c'); coin(dx, 3 + dy, 8.5); }); }
              if (n === 2) { g.setLineDash([2, 3]); limb([[-17, 9], [-17, -15], [17, -15], [17, 9]], ink(0.45), 1.4); g.setLineDash([]); limb([[-17, 9], [17, 9]], '#e9b53f', 3.4); box(15, -2, 2, 11, ink(0.7)); poly([[17, -2], [25, 1], [17, 4]], '#3f8fc7'); const d = mod(now * 0.16) * 82, sx = d < 24 ? -17 : d < 58 ? -17 + d - 24 : 17, sy = d < 24 ? 9 - d : d < 58 ? -15 : -15 + d - 58; oval(sx, sy, 2.4, 2.4, ink(0.5)); oval(lerp(-17, 17, mod(now * 0.8)), 9, 3.2, 3.2, ink(0.95)); }
              if (n === 3) { const s = Math.sin(now * 1.3), help = cl(s * 2), hide = cl(-s * 2); limb([[-19, -6], [-10, -6], [-9, 13], [9, 13], [10, -6], [19, -6]], ink(0.7), 1.6); oval(-3, 8, 3.6, 3.6, '#b0688a'); fade(help, () => { limb([[2, 13], [2, -14]], '#5fae7c', 1.8); limb([[8, 13], [8, -14]], '#5fae7c', 1.8); for (let m = 0; m < 4; m++) limb([[2, 8 - m * 6], [8, 8 - m * 6]], '#5fae7c', 1.6); }); fade(hide, () => box(-13 + 14 * (1 - hide), -10, 26, 5.4, '#8f3646', 2)); }
            }));
          });
          // 提线：横杆、三根线、剪刀
          const base = ramp(t, 5.8, 6.6), cut = [7.25, 7.46, 7.68], rise = ramp(t, 7.9, 9), pl = base * (1 - ramp(t, cut[0], cut[0] + 0.5)), pr = base * (1 - ramp(t, cut[2], cut[2] + 0.5)), j = Math.sin(now * 4) * 9;
          const h1 = [lerp(6, 26, pr), lerp(-39.5, -104 + j, pr)], h2 = [lerp(-5, -22, pl), lerp(-39.5, -100 - j, pl)], by = 60 + Math.sin(now * 2) * 3 - rise * 44;
          const ends = [[200 + 0.9 * h2[0], G + 0.9 * h2[1]], [202, G - 101], [200 + 0.9 * h1[0], G + 0.9 * h1[1]]];
          fade(base * (1 - rise), () => {
            put(200, by, 1, () => { box(-36, -3, 72, 6, WOOD, 2); box(-3, -12, 6, 24, WOOD, 2); }, j * 0.012);
            ends.forEach(([ex, ey], n) => { const bxp = 172 + n * 28, e = t - cut[n]; if (e < 0) limb([[bxp, by], [ex, ey]], ink(0.6), 1); else { limb([[bxp, by], [lerp(bxp, ex, 0.4), lerp(by, 118, 0.6)]], ink(0.6), 1); } });
          });
          ends.forEach(([ex, ey], n) => { const e = t - cut[n]; if (e > 0 && e < 0.7) limb([[ex, ey], [ex + Math.sin(e * 9) * 3, ey - 26 * (1 - e / 0.7)]], ink(0.6 * (1 - e / 0.7)), 1); });
          { const sa = win(t, 6.7, 8.3), sx = lerp(150, 252, ramp(t, 7, 7.9)), o = 0.25 + 0.2 * Math.sin(now * 14); fade(sa, () => put(sx, 122, 1, () => { limb([[-12, -12 * o - 2], [12, 10 * o]], ink(0.85), 2); limb([[-12, 12 * o + 2], [12, -10 * o]], ink(0.85), 2); circ(-15, -12 * o - 5, 4, `rgb(${RED})`, 2); circ(-15, 12 * o + 5, 4, `rgb(${RED})`, 2); })); }
          shade(px, 16); person('a1', px, G, { k: 0.9, step: walk > 0.02 && walk < 0.98 ? now * 7 : t < 5.6 ? 0.9 + Math.sin(now * 1.6) * 0.5 : null, h1: pr > 0.02 ? h1 : undefined, h2: pl > 0.02 ? h2 : undefined, breath: Math.sin(now * 1.5) * 0.4 });
        });
        fade(c, () => {
          const p = ramp(t, 10.6, 12.2), back = t > 12.3 && t < 13.2, bx = lerp(lerp(328, PC + 56, ramp(t, 10.6, 12)), 350, ramp(t, 12.3, 13.2)), mv = (t > 10.6 && t < 12) || back, hold = win(t, 10.5, 12.5);
          road(1, 0);
          ['a1', 'a2', 'a3'].forEach((w, n) => { const s = 11.9 + n * 0.9, x = 40 + 95 * (t - s); if (t < s || x > 324) return; fade(ramp(x, 40, 62) * (1 - ramp(x, 292, 322)), () => { sh(x, GY); person(w, x, GY, { k: 0.8, step: now * 7 + n * 2 }); }); });
          plank(p);
          sh(bx, GY, 16); person('boss', bx, GY, { k: 0.88, face: back ? 1 : -1, step: mv ? now * 7 : null, lean: 0.26 * hold * ramp(t, 11.2, 12), nod: back || mv ? 0 : 0.06 + 0.05 * Math.sin(now * 2), h1: hold > 0.02 ? [lerp(8, 34, hold), lerp(-42, lerp(-70, -50, ramp(t, 11.2, 12)), hold)] : undefined, h2: hold > 0.02 ? [lerp(-5, 24, hold), lerp(-40, lerp(-66, -48, ramp(t, 11.2, 12)), hold)] : undefined });
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
