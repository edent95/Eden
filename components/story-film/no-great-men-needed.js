// 《不需要伟人的世界》旁边那条片子：七节七段，连着演，没有背景。
// 贯穿全片的是那只梭子和它织出来的布：梭子自己会动了，人却进了笼子；布当成「无知之幕」；仓里堆着布和粮；
// 梭子从手里被拿走，人像被摘了价；最后一块摊开的布露出破洞，有人指出来，梭子把它补上。
// 真人（亚里士多德、柏拉图……）都不画：需要「那个人」的地方，只放一个石像色的无名人形或一座空台子。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain } from './props.js';

const STONE = '#a89c86', STONE2 = '#8f846f';
const MORE = {
  statue: plain(STONE, STONE2, STONE, STONE2, STONE, STONE2, { shoe: STONE2, sash: STONE2, far: STONE2, sleeve: 1 }),
  kid: plain('#d4a880', '#2a2226', '#e9b53f', '#cf9d30', '#4f7f9a', '#3f6a82'),
};

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, ...MORE }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin, padlock } = props(K, S);

  // —— 这一篇自己的道具 ——
  const THREAD = '#d9603f', THREAD2 = '#b84a2e', WOOD = '#8a6a4a', GREY = [150, 146, 134];
  const pp = (u) => 0.5 - 0.5 * Math.cos(u * TAU); // 来回
  const ring = (x, y, r, c, w = 1.4, dash = null) => { if (r <= 0) return; g.beginPath(); g.arc(x, y, r, 0, TAU); g.setLineDash(dash ?? []); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
  /** 梭子：两头尖的小木船，中间一段线 */
  const shuttle = (x, y, k = 1, rot = 0, a = 1) => fade(a, () => put(x, y, k, () => { const p = [[-14, 0], [-7, -4.4], [7, -4.4], [14, 0], [7, 4.4], [-7, 4.4]]; poly(p, '#c98a4a'); limb([...p, p[0]], ink(0.4), 0.8); box(-6, -2.2, 12, 4.4, THREAD, 2); }, rot));
  /** 织机（正面）：c 布织到多高，ph 梭子来回的相位，self 梭子自己在动（带一圈光） */
  const loom = (x, w, top, c, ph, self = 0) => {
    const bot = G - 12, fell = lerp(bot - 5, top + 28, cl(c));
    for (let n = 0; n <= 12; n++) limb([[x + (w * n) / 12, top], [x + (w * n) / 12, bot]], ink(0.28), 0.9);
    box(x, fell, w, bot - fell, THREAD); for (let y = fell + 4; y < bot - 1; y += 5) box(x, y, w, 1.2, THREAD2);
    box(x - 8, top, 6, G + 3 - top, WOOD, 2); box(x + w + 2, top, 6, G + 3 - top, WOOD, 2); box(x - 11, top - 7, w + 22, 8, WOOD, 2); box(x - 5, bot, w + 10, 9, THREAD2, 4);
    const sx = x + 14 + (w - 28) * pp(ph), sy = fell - 6;
    limb([[pp(ph + 0.02) > pp(ph) ? x : x + w, fell - 1], [sx, sy]], THREAD, 1.1);
    glow(sx, sy, 22, 0.55 * self, '255,214,120'); shuttle(sx, sy);
    return [sx, sy];
  };
  const roll = (x, y, k = 1) => { oval(x, y - 7 * k, 7 * k, 7 * k, THREAD); oval(x, y - 7 * k, 4 * k, 4 * k, THREAD2); oval(x, y - 7 * k, 1.4 * k, 1.4 * k, '#f3e6c0'); };
  const sack = (x, y, k = 1) => { poly([[x - 3 * k, y - 11 * k], [x + 3 * k, y - 11 * k], [x + 2.2 * k, y - 15 * k], [x - 2.2 * k, y - 15 * k]], '#a87840'); oval(x, y - 6 * k, 8 * k, 6.6 * k, '#c9975a'); };
  const bubble = (x, y, r, a, f) => fade(a, () => { oval(x, y, r, r, ink(0.07)); ring(x, y, r, ink(0.45), 1.2); f(); });
  const half = (x, y, s, c, side) => poly([[x + side * s, y + s * 0.7], [x, y - s * 0.7], [x, y + s * 0.7]], c);
  const pebble = (x, y, s, c, edge) => { const p = [[-1, 0.62], [-0.82, -0.1], [-0.28, -0.6], [0.42, -0.52], [0.9, 0.04], [0.82, 0.62]].map(([u, v]) => [x + u * s, y + v * s]); poly(p, c); limb([...p, p[0]], edge, 1.1); };
  /** 价签：m 1 上面有价（一枚币）→ 0 只剩一个虚线圈 */
  const tag = (x, y, k, m, rot = 0) => put(x, y, k, () => { const p = [[-7, -6], [0, -11], [7, -6], [7, 9], [-7, 9]]; poly(p, '#f3efe4'); limb([...p, p[0]], ink(0.6), 1.2); oval(0, -6.4, 1.3, 1.3, ink(0.6)); coin(0, 2.6, 4.4, m); fade(1 - m, () => ring(0, 2.6, 4.2, 'rgba(150,130,90,.9)', 1.1, [2, 1.6])); }, rot);
  const cloud = (x, y, k, a) => fade(a, () => { for (const [c, e] of [[ink(0.32), 1.2], ['#eef1f5', 0]]) { oval(x - 9 * k, y + 2 * k, 8 * k + e, 5 * k + e, c); oval(x + 1 * k, y - 2 * k, 9 * k + e, 7 * k + e, c); oval(x + 11 * k, y + 2 * k, 7 * k + e, 5 * k + e, c); } });
  const plinth = (x, top, w, a = 1) => fade(a, () => { box(x - w / 2, top + 4, w, G + 3 - top - 4, '#8c8474', 2); box(x - w / 2 - 6, top, w + 12, 7, '#a59c88', 2); box(x - w / 2 - 4, G - 3, w + 8, 6, '#a59c88', 2); });
  const MC = ['#e9c46a', '#6f8fae', '#b0688a', '#7fae8f', '#c98a5a', '#3f8fc7', '#d9d2c4'];
  /** 一根梁，上面站着一排小人（靠它撑着的大家）；绕 (200, 103) 歪 */
  const beam = (ang, now) => put(200, 103, 1, () => { box(-150, -5, 300, 10, '#6b7a8f', 2); for (let n = 0; n < 7; n++) mini(-126 + n * 42 + ang * 90, -5 - Math.abs(Math.sin(now * 1.3 + n)) * (ang ? 0.4 : 1.6), 1, MC[n]); }, ang);
  /** 收割机 */
  const harvester = (mx, now, a, driver = true) => fade(a, () => { box(mx - 46, G - 30, 36, 20, '#2fa39a', 3); box(mx - 40, G - 44, 18, 15, '#1f7f78', 2); box(mx - 37, G - 41, 12, 9, '#bfe8e2', 1); if (driver) mini(mx - 31, G - 30, 0.9, '#e9c46a'); poly([[mx - 10, G - 24], [mx + 2, G - 12], [mx + 2, G - 4], [mx - 10, G - 10]], '#1f7f78'); for (const u of [-38, -18]) { oval(mx + u, G - 6, 8, 8, '#2a2b36'); for (let n = 0; n < 2; n++) { const an = now * 6 + (n * Math.PI) / 2; limb([[mx + u + Math.cos(an) * 5, G - 6 + Math.sin(an) * 5], [mx + u - Math.cos(an) * 5, G - 6 - Math.sin(an) * 5]], '#c3c9d4', 1.4); } } for (let n = 0; n < 4; n++) { const an = now * 7 + (n * TAU) / 4; limb([[mx + 4, G - 10], [mx + 4 + Math.cos(an) * 10, G - 10 + Math.sin(an) * 10]], '#c3c9d4', 1.8); } ring(mx + 4, G - 10, 10, '#c3c9d4', 1.2); });
  const bowl = (x, y) => { g.beginPath(); g.arc(x, y, 6.4, 0, Math.PI); g.closePath(); g.fillStyle = '#e9e2cf'; g.fill(); g.strokeStyle = ink(0.4); g.lineWidth = 1; g.stroke(); };

  return [
    { // 一：人手里的梭子 → 梭子自己来回；织机一直织，梁伸过来、栏杆落下，人站进了笼子
      dur: 15, still: 13, label: { zh: '梭子自己来回织布了；站在旁边的人没有自由，工具长成了笼子。', en: 'The shuttle now weaves by itself; the person beside it is not freed, and the tool grows into a cage.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.6, 7.3), b = ramp(t, 6.8, 7.5);
        fade(a, () => {
          ground(); const back = ramp(t, 3.4, 5.2), ph = t * 0.5 + cl(t - 3.6, 0, 4) ** 2 * 0.1, px = lerp(140, 78, back);
          shade(px); person('randy', px, G, { k: 0.9, step: back > 0.02 && back < 0.98 ? now * 7 : null, h1: [lerp(26 + 10 * Math.cos(ph * TAU), 14, back), lerp(-32, -44, back)], h2: back > 0.5 ? [10, -42] : undefined, nod: 0.12 * back });
          loom(172, 112, 118, 0.08 + 0.5 * ramp(t, 0, 7.4), ph, ramp(t, 3.4, 4.4));
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.8 + n / 3); fade(ramp(t, 4, 5) * (1 - u), () => ring(228, 180, 70 + u * 26, 'rgba(255,214,120,.5)', 1)); }
        });
        fade(b, () => {
          ground(); const s = (t - 7) / 2.4, c = 0.2 + 0.5 * mod(s), n = Math.min(5, 2 + Math.floor(Math.max(0, s)));
          const e = ramp(t, 8.2, 10), x0 = lerp(203, 62, e);
          shade(110); person('randy', 110, G, { k: 0.9, nod: 0.3 * ramp(t, 9.4, 12), h1: [lerp(6, 18, e), lerp(-39.5, -46, e)], h2: [lerp(-5, 12, e), lerp(-39.5, -44, e)], breath: Math.sin(now * 1.4) * 0.5 });
          loom(214, 100, 124, c, t * 1.1, 1);
          [[346, 0], [364, 0], [355, -13], [337, -13], [346, -26]].forEach(([x, dy], i) => { if (i < n) roll(x, G + 3 + dy, 1.3); });
          box(x0, 117, 204 - x0, 7, WOOD, 2);
          for (let i = 0; i < 6; i++) { const bx = 68 + i * 17, d = ramp(t, 10 + i * 0.28, 11 + i * 0.28); if (d > 0.01) limb([[bx, 124], [bx, lerp(124, G + 2, d)]], ink(0.62), 2.2); }
          fade(ramp(t, 11.8, 12.6), () => limb([[62, G + 3], [159, G + 3]], ink(0.62), 2.6));
        });
      },
    },
    { // 二：一座山两面两种颜色，两人各说各的，合起来才是整座山 → 站在同一处、同一盏灯下看同一块石头，再看一次，说黑的那个看错了
      dur: 15, still: 12.8, label: { zh: '两人各站一面山，都只看到一半；站到同一处还相反，才有人看错。', en: 'Each sees one slope of the mountain; only when they stand in one spot and still disagree is someone wrong.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.9, 7.6), b = ramp(t, 7.1, 7.8), PALE = '#d8cfbc', SLATE = '#55627e';
        fade(a, () => {
          ground(); const R = [[200, 104], [191, 140], [208, 176], [196, 214], [206, G + 3]];
          poly([[86, G + 3], ...R], PALE); poly([[314, G + 3], ...R], SLATE); limb([[86, G + 3], [200, 104], [314, G + 3]], ink(0.35), 1.2);
          for (const [x, y, w] of [[150, 200, 16], [168, 160, 10], [130, 232, 14]]) limb([[x, y], [x + w, y - w * 0.8]], '#bfb49c', 2); for (const [x, y, w] of [[250, 200, 16], [236, 164, 10], [276, 232, 12]]) limb([[x, y], [x - w, y - w * 0.8]], '#445069', 2);
          const say = (n) => 1 + 0.14 * Math.max(0, Math.sin(now * 3.4 + n * Math.PI)) * ramp(t, 2.2, 2.8) * (1 - ramp(t, 4.2, 4.6)), m = ramp(t, 4.4, 6);
          shade(48); person('a1', 48, G, { k: 0.85, h1: [34, -70 + Math.sin(now * 3.4) * 4] }); shade(352); person('a2', 352, G, { k: 0.85, face: -1, h1: [34, -70 + Math.sin(now * 3.4 + Math.PI) * 4] });
          [[66, PALE, -1, ramp(t, 0.6, 1.4)], [334, SLATE, 1, ramp(t, 1.6, 2.4)]].forEach(([x, c, side, on], i) => {
            bubble(x, 130, 18 * say(i), on * (1 - m), () => {});
            const cx = lerp(x, 200, m), cy = lerp(130, 62, m) - Math.sin(Math.PI * m) * 14, s = lerp(11, 20, m) * say(i);
            fade(on, () => { half(cx, cy, s, c, side); fade(1 - m, () => half(cx, cy, s, c, -side)); });
          });
          fade(ramp(t, 5.8, 6.4), () => { glow(200, 62, 44, 0.3, '255,214,120'); limb([[180, 76], [200, 48], [220, 76], [180, 76]], ink(0.5), 1.2); });
        });
        fade(b, () => {
          ground(); const look = ramp(t, 9.6, 11), judge = ramp(t, 11.2, 12.2);
          limb([[306, G + 3], [306, 150], [296, 136], [252, 136]], ink(0.55), 3); poly([[240, 150], [264, 150], [258, 136], [246, 136]], SLATE); glow(252, 196, 70, 0.3 + 0.05 * Math.sin(now * 5), '255,230,160'); oval(252, 152, 4, 2.4, '#ffe9a8');
          shade(252, 26); pebble(252, G - 12, 24, '#e6dfcd', ink(0.65));
          shade(104); person('a2', 104, G, { k: 0.86, nod: 0.3 * judge, h1: [lerp(34, 12, judge), lerp(-62, -42, judge)] }); shade(140); person('a1', 140, G, { k: 0.86, h1: [34, -62 + Math.sin(now * 2) * 2] });
          bubble(92, 128, 17, ramp(t, 8.4, 9.2) * (1 - 0.65 * judge), () => pebble(92, 128, 10, '#1c1a1f', ink(0.55))); bubble(160, 124, 17, ramp(t, 7.8, 8.6), () => pebble(160, 124, 10, '#e6dfcd', ink(0.65)));
          fade(judge, () => { limb([[78, 142], [106, 114]], '#e0563f', 2.6); ring(160, 124, 20 + Math.sin(now * 3) * 1.4, 'rgba(244,198,83,.9)', 1.8); });
          fade(ramp(t, 9.4, 9.9) * (1 - ramp(t, 12.4, 13)), () => { const x = lerp(128, 252, look), y = lerp(150, 226, look) - Math.sin(Math.PI * look) * 22 + Math.sin(now * 4) * 2 * look; ring(x, y, 15, ink(0.8), 2.4); limb([[x + 11, y + 11], [x + 23, y + 23]], ink(0.8), 3.4); });
        });
      },
    },
    { // 三：整根梁（和上面的大家）压在台子上那一个人身上，他一累梁就歪 → 换成许多根一样的柱子，台子空了，人从底下走过，柱子退成淡线
      dur: 15, still: 12.6, label: { zh: '整根梁压在一个人身上是赌运气；换成许多根一样的柱子，人从底下走过。', en: 'A beam resting on one person is a bet on luck; set it on many equal posts and people walk beneath.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.4, 7.1), b = ramp(t, 6.6, 7.3);
        fade(a, () => {
          ground(); const tire = ramp(t, 2.6, 5.2), ang = ramp(t, 2.4, 4.2) * 0.035 * Math.sin(now * 3.2) + ramp(t, 4.2, 6) * 0.1;
          [['a1', 76, 1], ['a3', 116, 1], ['early', 284, -1], ['a2', 324, -1]].forEach(([w, x, f], i) => { shade(x); person(w, x, G, { k: 0.7, face: f, nod: -0.16, h1: [lerp(8, 22, tire), lerp(-40, -74 + Math.sin(now * 5 + i) * 3, tire)], h2: i % 2 ? [lerp(-5, 16, tire), lerp(-40, -66, tire)] : undefined }); });
          plinth(200, 196, 44); glow(200, 150, 60, 0.22 * (1 - tire), '255,214,120');
          person('statue', 200, 196, { k: 0.78, lean: 0.14 * tire, nod: 0.3 * tire, h1: [9 + ang * 60, -113 + ang * 30], h2: [-8 + ang * 60, -113 + ang * 30], breath: Math.sin(now * (3 + tire * 9)) * (0.4 + tire) });
          beam(ang, now);
        });
        fade(b, () => {
          ground(); const back = ramp(t, 10.8, 13);
          plinth(200, 196, 44, lerp(1, 0.4, ramp(t, 7.6, 9.4))); fade(ramp(t, 7.4, 8.2), () => { g.beginPath(); g.ellipse(200, 194, 14, 3, 0, 0, TAU); g.setLineDash([3, 2]); g.strokeStyle = ink(0.5); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); });
          for (let n = 0; n < 10; n++) { const x = 66 + n * 29.8, p = ramp(t, 7.4 + n * 0.2, 8.4 + n * 0.2); if (p < 0.01) continue; fade(lerp(1, 0.3, back), () => { box(x - 2.6, lerp(G + 3, 108, p), 5.2, (G + 3 - 108) * p, '#8c9bb8', 1.5); if (p > 0.9) { box(x - 4.6, 108, 9.2, 4, '#8c9bb8', 1); box(x - 4.6, G - 2, 9.2, 5, '#8c9bb8', 1); box(x - 2.6, 176, 5.2, 2, '#55627e'); } }); }
          beam(0, now);
          ['randy', 'a2', 'a4'].forEach((w, i) => { const u = mod((t - 9.6) / 6.4 + i * 0.36), x = lerp(34, 366, u); fade(ramp(t, 9.4, 10.2) * Math.min(1, u * 9, (1 - u) * 9), () => { shade(x, 12); person(w, x, G, { k: 0.72, step: now * 7 + i * 2 }); }); });
        });
      },
    },
    { // 四：幕（一块布）后面，一样的灰小人不知道自己会落在哪一级 → 幕拉开，衣服各色、台阶高低不同 → 一条线拉平台阶，衣服照旧
      dur: 15, still: 13, label: { zh: '幕后没人知道自己落在哪一级；幕拉开后把台阶拉平，各人的衣服照旧。', en: 'Behind the veil no one knows which step is theirs; lift it, level the steps, and keep everyone’s own clothes.' },
      draw(t, now) {
        const X = [64, 132, 200, 268, 336], H = [118, 18, 74, 0, 44], W = ['a4', 'a2', 'a3', 'early', 'randy'];
        const lift = ramp(t, 4.8, 6.6), rule = ramp(t, 8.6, 9.8), lv = ramp(t, 10, 12.4);
        ground();
        X.forEach((x, i) => {
          const h = lerp(H[i], 50, lv), low = H[i] < 50 ? 1 - lv : 0, top = G + 3 - h;
          if (h > 1) { box(x - 26, top, 52, h, ink(i % 2 ? 0.13 : 0.18)); box(x - 26, top, 52, 3, ink(0.42)); }
          person(W[i], x, top - 1, { k: 0.62, nod: 0.26 * low - 0.1 * (1 - low) * (H[i] > 100 ? 1 - lv : 0), h1: low > 0.3 && i === 3 ? [16, -88 + Math.sin(now * 2) * 3] : undefined, breath: Math.sin(now * 1.3 + i) * 0.5 });
        });
        fade(rule, () => { g.beginPath(); g.moveTo(30, G + 3 - 50); g.lineTo(lerp(30, 370, rule), G + 3 - 50); g.setLineDash([5, 3]); g.strokeStyle = 'rgba(244,198,83,.95)'; g.lineWidth = 1.8; g.stroke(); g.setLineDash([]); });
        fade(ramp(t, 12.2, 13), () => glow(200, G - 50, 150, 0.14, '255,214,120'));
        // 幕：一块布，从杆子垂到脚下；拉开时卷到杆子上
        const bot = lerp(G + 5, 72, lift);
        g.beginPath(); g.moveTo(30, 56); g.lineTo(370, 56); g.lineTo(370, bot); for (let n = 17; n >= 0; n--) g.lineTo(30 + n * 20, bot + (n % 2 ? 4 : -1) * (0.4 + lift) + Math.sin(now * 1.6 + n) * 1.2); g.closePath(); g.fillStyle = THREAD; g.fill();
        for (let n = 0; n < 17; n++) { const x = 40 + n * 20 + Math.sin(now * 0.9 + n * 1.7) * 2; limb([[x, 60], [x, bot - 3]], THREAD2, 2.2 + lift * 2); }
        box(22, 50, 356, 7, WOOD, 3); oval(22, 53.5, 5, 5, WOOD); oval(378, 53.5, 5, 5, WOOD);
        // 一样的灰小人：晃来晃去，不知道落在哪一格，然后掉进幕后
        X.forEach((x, i) => {
          const o = [3, 0, 4, 1, 2][i], t0 = 0.4 + o * 0.7, slide = ramp(t, t0, t0 + 1), drop = ramp(t, t0 + 1.1, t0 + 1.6);
          if (t < t0 - 0.3 || drop >= 1) return; const mx = lerp(X[(i + 2) % 5], x, slide) + Math.sin(now * 5 + i) * 5 * (1 - slide);
          fade(ramp(t, t0 - 0.3, t0 + 0.2) * (1 - ramp(drop, 0.5, 1)), () => mini(mx, 47 + drop * 30, 1.6, '#8f8a80', '#a8a297'));
          if (drop > 0 && drop < 1) ring(x, 70, 4 + drop * 12, `rgba(255,236,200,${0.7 * (1 - drop)})`, 1.2);
        });
      },
    },
    { // 五：机器收田，九个干活的小人一个个褪成灰，只剩一个坐在机器上 → 仓里堆满粮和布，栅栏锁上，门外的人端着空碗、手里没有钱
      dur: 15, still: 12.4, label: { zh: '机器收完了田，仓里堆满粮和布；没了收入的人站在门外，买不起。', en: 'Machines bring in the harvest and the barn fills with grain and cloth; those without income stand outside, unable to buy.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.9, 7.6), b = ramp(t, 7.1, 7.8);
        fade(a, () => {
          // 三垄田，每垄一台机器、三个干活的小人；机器开过去，人逐个褪成灰，只有最下面那台上还坐着一个人
          for (let r = 0; r < 3; r++) put(-40, 112 + r * 70 - (G + 3) * 1.5, 1.5, () => {
            const mx = lerp(96, 262, cl((t - 1 - r * 0.45) / 4.5));
            limb([[50, G + 3], [272, G + 3]], ink(0.14), 1);
            for (let n = 0; n < 21; n++) { const x = 100 + n * 8; if (x > mx + 8) { const sw = Math.sin(now * 2 + n * 0.7 + r) * 1.4; limb([[x, G + 2], [x + sw, G - 13]], '#c99a2e', 1.4); oval(x + sw, G - 15, 1.8, 3.4, '#e9b53f'); } else if (n % 5 === 2 && x < mx - 52) sack(x, G + 3, 0.9); }
            harvester(mx, now, ramp(t, 0.5 + r * 0.45, 1.2 + r * 0.45), r === 2);
            for (let n = 0; n < 3; n++) { const x = 116 + n * 58 + r * 6, q = ramp(mx, x - 4, x + 22), c = [[233, 196, 106], [111, 143, 174], [176, 104, 138], [127, 174, 143], [201, 138, 90]][(n + r * 3) % 5]; mini(x, G + 4 - Math.abs(Math.sin(now * 4 + n + r * 2)) * 2.4 * (1 - q), 1.5, mix(c, GREY, q), mix([184, 133, 94], [168, 162, 151], q)); }
          });
        });
        fade(b, () => {
          ground(20, 232); const f = ramp(t, 7.4, 10.2), shut = ramp(t, 10.2, 11.2), sad = ramp(t, 11, 12.6);
          for (let n = 0; n < 6; n++) mini(34 + n * 32, G - 1, 1.15, '#8f8a80', '#a8a297');
          [['a1', 58], ['a2', 102], ['early', 146], ['a3', 190]].forEach(([w, x], i) => { const hy = -50 + Math.sin(now * 1.6 + i) * 1.6; shade(x, 13); person(w, x, G, { k: 0.78, nod: 0.3 * sad, h1: [26, hy] }); bowl(x + 26 * 0.78 + 1, G + hy * 0.78 - 1); });
          ring(214, 196 + Math.sin(now * 1.6 + 3) * 1.2, 5.4, `rgba(244,198,83,${0.55 + 0.4 * Math.sin(now * 4)})`, 1.3, [2.4, 2]);
          box(242, 150, 126, G + 3 - 150, '#8a5f45', 2); poly([[232, 153], [305, 110], [378, 153]], '#6b7a8f'); box(256, 168, 98, G + 3 - 168, '#2a2430', 2);
          oval(305, 137, 6.4, 6.4, '#28324a'); ring(305, 137, 6.4, '#c3c9d4', 1.6);
          for (let n = 0; n < 16; n++) { const r = n >> 2, c = n & 3, s = cl(f * 16 - n); if (s <= 0) continue; const x = 270 + c * 23.4, y = G + 2 - r * 18 - (1 - s) * 18; fade(s, () => ((r + c) % 3 === 1 ? roll(x, y, 1.15) : sack(x, y, 1.15))); }
          fade(shut, () => { for (let n = 0; n < 7; n++) limb([[262 + n * 14.4, 168], [262 + n * 14.4, lerp(168, G + 2, shut)]], '#c3c9d4', 2.4); limb([[256, 196], [354, 196]], '#c3c9d4', 2.4); });
          padlock(305, 214, 1.5, ramp(t, 11, 11.6));
        });
      },
    },
    { // 六：有价签的东西可以换一个；人也挂着价签，梭子从手里走了，签上的币没了，人淡下去 → 钟还回来的时间流向看云的人、读书的人、牵着孩子的人，价签上都是空圈
      dur: 15, still: 12.8, label: { zh: '有价的东西可以替换，人没了工作像被摘了价；还回来的时间拿去看云、读书、陪家人。', en: 'Priced things can be swapped, and a person without work is priced at nothing; the hours given back go to clouds, a book, family.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.8, 7.5), b = ramp(t, 7, 7.7);
        fade(a, () => {
          ground(); put(190 * (1 - 1.2), (G + 3) * (1 - 1.2), 1.2, () => { const sw = ramp(t, 0.9, 2), sw2 = ramp(t, 2, 3.1), gone = ramp(t, 3.8, 5), zero = ramp(t, 5, 5.8);
          const crate = (x, y, c1, c2) => { box(x - 13, y - 24, 26, 24, c1, 2); box(x - 13, y - 15, 26, 4, c2); };
          const pot = (x, y, c1, c2) => { poly([[x - 9, y - 26], [x + 9, y - 26], [x + 12, y - 12], [x + 8, y], [x - 8, y], [x - 12, y - 12]], c1); box(x - 10, y - 30, 20, 5, c2, 2); };
          shade(52, 15); crate(52, G + 3, '#c9975a', '#a87840'); shade(184, 15); box(172, G - 20, 26, 5, '#8c9bb8', 2); for (const u of [174, 195]) limb([[u, G - 16], [u, G + 2]], '#8c9bb8', 3); limb([[174, G - 20], [174, G - 44]], '#8c9bb8', 3); box(171, G - 46, 6, 14, '#8c9bb8', 2);
          shade(118, 15); fade(1 - sw, () => pot(118, G + 3 - sw * 46, '#3f8fc7', '#3277a8')); fade(sw2, () => pot(118, G + 3 - (1 - sw2) * 46, '#7fae8f', '#6a9479'));
          for (const x of [52, 118, 184]) { limb([[x + 4, G - 30], [x + 20, G - 52]], ink(0.4), 1); tag(x + 22, G - 58 + Math.sin(now * 2 + x) * 1.4, 1.1, 1, 0.16); }
          const px = 304, hx = lerp(px - 30 * 0.86, 252, gone), hy = lerp(G - 54 * 0.86, 92, gone) - Math.sin(Math.PI * gone) * 20;
          shade(px); person('randy', px, G, { k: 0.86, face: -1, a: lerp(1, 0.5, zero), nod: 0.3 * zero, h1: [lerp(30, 12, ramp(t, 4.4, 5.6)), lerp(-54, -42, ramp(t, 4.4, 5.6))] });
          limb([[px + 2, G - 76], [px + 26, G - 56]], ink(0.4), 1); tag(px + 30, G - 48 + Math.sin(now * 2) * 1.2, 1.3, 1 - zero, -0.14);
          glow(hx, hy, 22, 0.55 * gone, '255,214,120'); shuttle(hx + (gone > 0.98 ? (pp(now * 0.8) - 0.5) * 44 : 0), hy, 1.1, lerp(-0.5, 0, gone));
          fade(zero, () => { g.beginPath(); g.ellipse(px, G - 50, 22, 56, 0, 0, TAU); g.setLineDash([4, 3]); g.strokeStyle = ink(0.4); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); });
          });
        });
        fade(b, () => {
          ground(); const give = ramp(t, 7.8, 10.4), zt = ramp(t, 11, 12), warm = ramp(t, 12, 13);
          oval(200, 62, 27, 27, ink(0.06)); g.beginPath(); g.moveTo(200, 62); g.arc(200, 62, 25, -Math.PI / 2, -Math.PI / 2 + give * TAU * 0.64); g.closePath(); g.fillStyle = '#f4c653'; g.fill();
          ring(200, 62, 27, ink(0.7), 2.4); for (let n = 0; n < 12; n++) { const an = (n * TAU) / 12; limb([[200 + Math.cos(an) * 22, 62 + Math.sin(an) * 22], [200 + Math.cos(an) * 25, 62 + Math.sin(an) * 25]], ink(0.6), 1.2); }
          { const an = -Math.PI / 2 + give * TAU * 0.64 + Math.sin(now * 2) * 0.03; limb([[200, 62], [200 + Math.cos(an) * 21, 62 + Math.sin(an) * 21]], ink(0.85), 2.4); oval(200, 62, 2.6, 2.6, ink(0.85)); }
          [[96, 196], [222, 190], [318, 186]].forEach(([tx, ty], i) => { glow(tx, ty + 14, 62, 0.2 * warm, '255,214,120'); for (let n = 0; n < 5; n++) { const u = mod(now * 0.36 + n / 5 + i * 0.07), x = lerp(200, tx, u) + Math.sin(Math.PI * u) * (i - 1) * 26, y = lerp(92, ty - 28, u * u); fade(give * Math.min(1, u * 6, (1 - u) * 6), () => oval(x, y, 2.6, 2.6, '#f4c653')); } });
          // 躺着看云
          shade(110, 46); put(152, G - 10, 1, () => person('randy', 0, 0, { k: 0.8, h1: [13, -58], h2: [-6, -112], breath: Math.sin(now * 1.2) * 0.6 }), -Math.PI / 2);
          for (let n = 0; n < 2; n++) { const u = mod(now * 0.05 + n * 0.5), x = lerp(40, 150, u); cloud(x, 176 - n * 16, 1 + n * 0.25, Math.min(1, u * 5, (1 - u) * 5)); }
          // 坐着读一本书
          box(194, G - 15, 28, 18, WOOD, 2); person('a2', 212, G, { k: 0.8, sit: 1, seat: 24, nod: 0.18, h1: [24, -47], h2: [20, -45] });
          put(233, G - 41, 1, () => { poly([[-9, -5], [0, -3], [0, 6], [-9, 4]], '#3f8fc7'); poly([[9, -5], [0, -3], [0, 6], [9, 4]], '#3f8fc7'); poly([[-8, -6], [0, -4], [0, 4], [-8, 2]], '#f3efe4'); poly([[8, -6], [0, -4], [0, 4], [8, 2]], '#f3efe4'); const fl = mod(now * 0.4); if (fl < 0.3) { const q = fl / 0.3; poly([[0, -4], [lerp(8, -8, q), -6 - Math.sin(Math.PI * q) * 5], [lerp(8, -8, q), 2 - Math.sin(Math.PI * q) * 5], [0, 4]], '#e3ddcc'); } });
          // 牵着孩子走
          { const px = lerp(292, 322, cl((t - 7) / 7.4)), cx = px + 25; shade(px, 13); shade(cx, 9); person('a3', px, G, { k: 0.82, step: now * 3.4, h1: [22, -46] }); person('kid', cx, G, { k: 0.5, step: now * 3.4 + 1.4, h2: [(px + 18 - cx) / 0.5, -74] }); }
          [[44, 222], [258, 232], [366, 226]].forEach(([x, y], i) => fade(zt, () => tag(x, y + Math.sin(now * 2 + i) * 1.2, 1, 0, 0.1 - i * 0.1)));
        });
      },
    },
    { // 七：大家等来台子上的一个好人，他老了、不在了，台子空了 → 一块摊开的布露出破洞，有人指出来，梭子一行一行把它补上（补过的地方看得见）
      dur: 15, still: 12.7, label: { zh: '等来的好人会老、会走，台子空了；摊开的布露出破洞，有人指出来，就补上。', en: 'The good ruler ages and is gone, the plinth stands empty; a cloth laid open shows its hole, someone points, and it is mended.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.5, 7.2), b = ramp(t, 6.7, 7.4);
        fade(a, () => {
          ground(); const come = ramp(t, 0.8, 1.8), old = ramp(t, 3.2, 5), gone = ramp(t, 5.1, 6.1), cheer = come * (1 - ramp(t, 3, 3.8));
          for (let n = 0; n < 5; n++) mini(30 + n * 34, G - 1, 1.15, MC[n + 1]);
          [['a1', 62], ['a2', 106], ['early', 150]].forEach(([w, x], i) => { shade(x, 13); person(w, x, G - Math.abs(Math.sin(now * 5 + i)) * 2.4 * cheer, { k: 0.78, nod: -0.16 * (1 - gone) + 0.3 * gone, h1: [lerp(8, 24, cheer), lerp(-40, -88, cheer)], h2: i === 1 ? [lerp(-5, 16, cheer), lerp(-40, -84, cheer)] : undefined }); });
          plinth(284, 190, 52); glow(284, 140, 70, 0.4 * come * (1 - old), '255,214,120');
          person('statue', 284, 190, { k: 0.9, face: -1, a: come * (1 - gone), lean: 0.3 * old, nod: 0.3 * old, h1: [lerp(26, 14, old), lerp(-84, -44, old)], breath: Math.sin(now * 1.4) * 0.5 });
          fade(old * (1 - gone), () => limb([[284 - 22, 190], [284 - 26 - old * 4, 190 - 44]], STONE2, 2.6));
          fade(gone, () => { g.beginPath(); g.ellipse(284, 188, 17, 3.4, 0, 0, TAU); g.setLineDash([3, 2]); g.strokeStyle = ink(0.55); g.lineWidth = 1.3; g.stroke(); g.setLineDash([]); });
        });
        fade(b, () => {
          ground(); const HW = [7, 15, 21, 21, 15, 7], show = ramp(t, 7.8, 8.6), done = ramp(t, 12.3, 13), T0 = 9.9, STEP = 0.42;
          for (let n = 0; n < 4; n++) { const u = mod(now * 0.07 + n * 0.25); fade(Math.min(1, u * 8, (1 - u) * 8), () => mini(lerp(134, 266, u), G + 1, 1.05, MC[(n * 2) % 7])); }
          box(116, 70, 6, G + 3 - 70, WOOD, 2); box(278, 70, 6, G + 3 - 70, WOOD, 2); box(110, 66, 180, 7, WOOD, 2);
          for (let n = 0; n <= 12; n++) limb([[128 + n * 12, 73], [128 + n * 12, 86]], ink(0.3), 0.9);
          let sx = 150, sy = 60, live = 0;
          for (let r = 0; r < 16; r++) {
            const y = 86 + r * 7, c = r % 2 ? THREAD2 : THREAD, h = r - 5;
            if (h < 0 || h > 5) { box(124, y, 152, 7.2, c); continue; }
            const hw = HW[h], m = ramp(t, T0 + h * STEP, T0 + (h + 1) * STEP), dir = h % 2 ? -1 : 1;
            box(124, y, 200 - hw - 124, 7.2, c); box(200 + hw, y, 276 - 200 - hw, 7.2, c);
            for (let n = 0; n < 4; n++) { const wx = 200 - hw + ((n + 0.5) * hw) / 2; if (Math.abs(wx - 200) < hw - 2) limb([[wx, y], [wx, y + 7]], ink(0.22 * (1 - m)), 0.8); }
            if (m > 0.01) box(dir > 0 ? 200 - hw : 200 + hw - 2 * hw * m, y + 0.6, 2 * hw * m, 6, r % 2 ? '#e0a531' : '#f4c653');
            if (m > 0 && m < 1) { sx = 200 + dir * (-hw - 10 + (2 * hw + 20) * m); sy = y + 3.5; live = 1; }
          }
          const go = ramp(t, 9.2, T0), home = ramp(t, T0 + 6 * STEP, T0 + 6 * STEP + 0.7);
          if (!live) { if (t < T0) { sx = lerp(150, 183, go); sy = lerp(60, 124.5, go) - Math.sin(Math.PI * go) * 10; } else { sx = lerp(183, 150, home); sy = lerp(159.5, 60, home) - Math.sin(Math.PI * home) * 10; } }
          fade(show * (1 - done), () => { ring(200, 128, 31 + Math.sin(now * 4) * 2, 'rgba(255,90,60,.95)', 2, [5, 3]); glow(200, 128, 46, 0.2, '255,90,60'); });
          fade(done, () => glow(200, 128, 60, 0.22, '255,214,120'));
          const pt = ramp(t, 7.6, 8.4) * (1 - ramp(t, 11.6, 12.6));
          shade(66); person('a2', 66, G, { k: 0.86, h1: [lerp(8, 36, pt), lerp(-40, -96 + Math.sin(now * 3) * 2, pt)] });
          const hp = ramp(t, 9, 9.8) * (1 - ramp(t, 12.4, 13.2));
          shade(334); person('randy', 334, G, { k: 0.86, face: -1, h1: [lerp(8, 34, hp), lerp(-40, (sy - G) / 0.86 - 6, hp)], h2: [lerp(-5, 26, hp), lerp(-40, (sy - G) / 0.86 + 12, hp)] });
          glow(sx, sy, 20, 0.5 * (live || t < T0 ? ramp(t, 9.2, 9.8) : 1 - home), '255,214,120'); shuttle(sx, sy, 1.05);
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
