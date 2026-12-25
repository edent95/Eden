// 《被保护，却不被承认：罗兴亚人在马来西亚》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是那张卡：先是一张空的虚线卡（没有国籍），到了以后领到一张卡，它挡得住一些事，却打不开学校、合法工作、身份三扇门；最后是文章提的几条办法（画成虚线的图纸）。
// 克制：不画国旗、宗教符号、地图、武器；人都是便装的平涂小人；数量用数得出来的点和小人，不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, SKIN, SKIN2, DARK } from './props.js';

const TEAL = '#2f9a8f', AMBER = '#d9a23f', TERRA = '#b9785a', SLATE = '#8c9bb8', PAPER = '#eef0ea', GREEN = '#7fae8f';

export const chapters = (K) => {
  const { g } = K, S = cast(K, {
    ...LOOKS,
    amin: plain(SKIN2, DARK, TERRA, '#9c6349', '#4f5f86', '#3f4d70'),
    sara: plain(SKIN, '#2a2226', '#7f9a8a', '#6a8474', '#5f5874', '#4b455e', { short: 0 }),
    kid: plain(SKIN2, DARK, '#e0b24f', '#c4983d', '#5a677a', '#485362'),
    clerk2: plain(SKIN, DARK, '#a8894e', '#8f7440', '#5a546c', '#474258', { sleeve: 1 }),
  }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin, padlock } = props(K, S);

  const dash = (p, c, w, d = [4, 4]) => { g.setLineDash(d); limb(p, c, w); g.setLineDash([]); };
  /** 那张卡：kind 0 是联合国机构发的（青色条），1 是政府新发的那种（琥珀色条） */
  const card = (x, y, k = 1, rot = 0, a = 1, kind = 0) => fade(a, () => put(x, y, k, () => { box(-12, -8, 24, 16, ink(0.4), 2.6); box(-11, -7, 22, 14, PAPER, 2); box(-11, -7, 22, 4.4, kind ? AMBER : TEAL, 2); box(-8, -0.6, 6, 6, '#9aa7b0', 1); oval(-5, 1.6, 1.5, 1.5, '#5d6b75'); box(1, -0.4, 7, 1.6, '#9aa7b0'); box(1, 3, 5, 1.6, '#9aa7b0'); }, rot));
  /** 空的卡：只有虚线框 */
  const ghost = (x, y, k = 1, rot = 0, a = 1) => fade(a, () => put(x, y, k, () => { g.setLineDash([3, 2.4]); g.strokeStyle = ink(0.8); g.lineWidth = 1.3; g.beginPath(); g.roundRect(-11, -7, 22, 14, 2); g.stroke(); g.setLineDash([]); }, rot));
  const door = (x, w, h, open, c, by = G) => { box(x - w / 2 - 3, by - h - 3, w + 6, h + 3, ink(0.45), 3); box(x - w / 2, by - h, w, h, mix([27, 34, 54], [243, 217, 160], open)); const pw = w * (1 - cl(open) * 0.8); box(x - w / 2, by - h, pw, h, c, 1.5); oval(x - w / 2 + pw - Math.min(5, pw * 0.3), by - h * 0.48, Math.min(1.8, w * 0.1), Math.min(1.8, w * 0.1), '#28324a'); };
  const water = (x0, x1, y, now, a = 0.5) => { for (let x = x0; x < x1; x += 6) { const u = (x - x0) / (x1 - x0), e = Math.min(1, u * 5, (1 - u) * 5); limb([[x, y + Math.sin(x * 0.09 + now * 1.2) * 1.6], [x + 6, y + Math.sin((x + 6) * 0.09 + now * 1.2) * 1.6]], ink(a * e), 1.4); } };
  const boat = (x, y, k, face = 1, n = 4) => put(x, y, k, () => { poly([[-16, -5], [16, -5], [11, 2], [-12, 2]], '#6b5647'); limb([[-16, -5], [18, -6.5]], '#8a7260', 1.6); for (let i = 0; i < n; i++) oval(-8 + i * 5.4, -8.4, 2, 2.2, SKIN2); }, 0, face);
  const tent = (x, y, k) => put(x, y, k, () => { poly([[-16, 0], [0, -20], [16, 0]], '#c9b48a'); poly([[-4, 0], [0, -9], [4, 0]], '#7a6a50'); limb([[-16, 0], [0, -20], [16, 0]], '#a8946c', 1.2); });
  const house = (x, y, k, c, roof, bar = 0) => put(x, y, k, () => { box(-22, -30, 44, 30, c, 2); poly([[-28, -30], [0, -50], [28, -30]], roof); box(-6, -18, 12, 18, '#2b2630', 1); fade(bar, () => { limb([[-10, -13], [10, -13]], '#d8cfbd', 2.4); limb([[-10, -6], [10, -6]], '#d8cfbd', 2.4); }); });
  const houseDash = (x, y, k, a) => put(x, y, k, () => { g.setLineDash([4, 3]); g.strokeStyle = ink(a); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-22, 0); g.lineTo(-22, -30); g.lineTo(-28, -30); g.lineTo(0, -50); g.lineTo(28, -30); g.lineTo(22, -30); g.lineTo(22, 0); g.closePath(); g.stroke(); g.setLineDash([]); });
  const scales = (x, y, k, tilt) => put(x, y, k, () => { limb([[0, 0], [0, -40]], ink(0.6), 2.4); limb([[-10, 0], [10, 0]], ink(0.6), 3); const bx = Math.cos(tilt) * 26, by = Math.sin(tilt) * 26; limb([[-bx, -40 - by], [bx, -40 + by]], ink(0.7), 2.2); for (const s of [-1, 1]) { const px = s * bx, py = -40 + s * by; limb([[px - 8, py + 16], [px, py], [px + 8, py + 16]], ink(0.4), 1); g.beginPath(); g.arc(px, py + 16, 9, 0, Math.PI); g.fillStyle = ink(0.5); g.fill(); } oval(0, -40, 2.6, 2.6, ink(0.8)); });
  const book = (x, y) => { for (const s of [-1, 1]) { poly([[x, y - 3], [x + s * 10, y - 6], [x + s * 10, y + 4], [x, y + 7]], PAPER); limb([[x, y - 3], [x + s * 10, y - 6], [x + s * 10, y + 4], [x, y + 7]], ink(0.45), 1); limb([[x + s * 3, y - 1], [x + s * 8, y - 2.4]], '#9aa7b0', 1); limb([[x + s * 3, y + 2.4], [x + s * 8, y + 1]], '#9aa7b0', 1); } limb([[x, y - 3], [x, y + 7]], ink(0.5), 1.2); };
  const briefcase = (x, y) => { g.beginPath(); g.arc(x, y - 4, 4, Math.PI, 0); g.strokeStyle = '#8a5f45'; g.lineWidth = 2; g.stroke(); box(x - 10, y - 4, 20, 12, '#8a5f45', 2); box(x - 10, y, 20, 2, '#c9975a'); box(x - 2, y - 1, 4, 4, '#e9c46a', 1); };
  const seal = (x, y) => { poly([[x - 5, y + 3], [x - 8, y + 13], [x - 3, y + 10], [x, y + 13], [x + 1, y + 3]], '#c2674f'); poly([[x + 5, y + 3], [x + 8, y + 13], [x + 3, y + 10], [x, y + 13], [x - 1, y + 3]], '#a9543f'); oval(x, y, 7.4, 7.4, AMBER); oval(x, y, 4.6, 4.6, '#f0cd7a'); };
  const heart = (x, y, k) => put(x, y, k, () => { oval(-3, -2, 3.6, 3.6, '#c2674f'); oval(3, -2, 3.6, 3.6, '#c2674f'); poly([[-6.4, -0.6], [6.4, -0.6], [0, 7]], '#c2674f'); });
  const walker = (x, y, k, c, now, i = 0, mv = 1) => mini(x, y - Math.abs(Math.sin(now * 7 + i * 1.7)) * 1.6 * mv, k, c);
  /** 摊位：一张桌子加一条彩色檐；shut 0→1 卷帘落下 */
  const stall = (x, c, who, lit, shut) => {
    fade(lerp(0.35, 1, lit), () => { limb([[x - 34, G], [x - 34, G - 92]], ink(0.5), 2); limb([[x + 34, G], [x + 34, G - 92]], ink(0.5), 2); person(who, x - 4, G, { k: 0.8, h1: [20, -50] }); box(x - 30, G - 38, 60, 38, '#8a5f45', 2); box(x - 34, G - 42, 68, 6, '#c9975a', 2); box(x - 9, G - 28, 18, 12, c, 2); box(x - 40, G - 100, 80, 12, c, 3); });
    if (shut > 0.01) { const h = 88 * shut; box(x - 33, G - 88, 66, h, '#9aa3ad'); for (let y = G - 84; y < G - 88 + h - 1; y += 6) limb([[x - 32, y], [x + 32, y]], '#7b858f', 1); box(x - 33, G - 88 + h - 3, 66, 3, '#6b7480'); }
  };

  return [
    { // 一：名单上有一百三十五格，没有他们那一格；七十多万人离开，营地里一百二十万；回去的路拦着，案子还没判
      dur: 16, still: 14.6, label: { zh: '名单上有一百三十五个民族，没有他们；七十多万人被赶到邻国，回去的路不通，案子还没判。', en: 'A list of 135 peoples leaves them out; over 700,000 are driven next door, the way back is shut and the case is undecided.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6, 6.8), b = ramp(t, 6.2, 7);
        fade(a, () => {
          ground(250, 380); box(34, 40, 206, 172, ink(0.3), 4); box(35.2, 41.2, 203.6, 169.6, PAPER, 3);
          const n = ramp(t, 0.4, 3.8) * 135, C = ['#c2674f', '#3f8fc7', GREEN, AMBER, '#8a6fa8'];
          for (let i = 0; i < 135; i++) { const m = cl(n - i); if (m <= 0.02) continue; const x = 44 + (i % 15) * 12.6, y = 50 + Math.floor(i / 15) * 17.6; fade(m, () => { box(x, y, 9.6, 13, C[(i * 7 + Math.floor(i / 15)) % 5], 1.4); box(x + 1.6, y + 7.4, 6.4, 1.4, 'rgba(255,255,255,.7)'); }); }
          const go = ramp(t, 3.9, 4.8), back = ramp(t, 5.3, 6), seek = go > 0.98 && back < 0.02;
          shade(306); shade(342); shade(368, 10);
          person('sara', 342, G, { k: 0.86, face: -1, breath: Math.sin(now) * 0.4 }); person('kid', 368, G, { k: 0.6, face: -1 });
          person('amin', 306, G, { k: 0.9, face: -1, h1: [lerp(20, 34, go * (1 - back)), lerp(-80, -92, go * (1 - back))], breath: Math.sin(now + 1) * 0.4 });
          const gx = lerp(lerp(286, 250, go), 286, back) + (seek ? Math.sin(now * 13) * 2 : 0), gy = lerp(lerp(178, 128 + (seek ? Math.sin(now * 2.6) * 34 : 0), go), 178, back);
          ghost(gx, gy, 1.25, Math.sin(now * 2) * 0.06);
        });
        fade(b, () => {
          ground(26, 374); const turn = ramp(t, 7, 8.2);
          house(66, G, 1.25, mix([138, 122, 102], [122, 70, 62], turn), mix([107, 90, 74], [86, 46, 44], turn), ramp(t, 12, 12.8));
          for (const x of [262, 294, 326, 358]) tent(x, G - 20, 1);
          const slot = (i) => [258 + (i % 6) * 21 + Math.floor(i / 6) * 8, G - 5 + Math.floor(i / 6) * 10];
          for (let i = 0; i < 12; i++) {
            const [sx, sy] = slot(i), k = i === 11 ? 0.75 : 1.2;
            if (i < 3) { mini(sx, sy, k, TERRA); continue; }
            const td = i < 10 ? 7.2 + (i - 3) * 0.42 : 10.9 + (i - 10) * 0.5, u = cl((t - td) / (i < 10 ? 2.6 : 1.8)); if (t < td) continue;
            fade(ramp(t, td, td + 0.3), () => walker(lerp(92, sx, u), lerp(G, sy, u), k, TERRA, now, i, u < 1 ? 1 : 0));
          }
          ghost(312, 196 + Math.sin(now * 1.4) * 3, 1.3, Math.sin(now) * 0.05, ramp(t, 9, 10));
          const r = ramp(t, 12.6, 13.6), dn = ramp(t, 13, 13.7);
          fade(r, () => { dash([[246, G - 34], [246 - 44 * r, G - 34]], ink(0.6), 1.6); poly([[196 + (1 - r) * 44, G - 34], [205 + (1 - r) * 44, G - 39], [205 + (1 - r) * 44, G - 29]], ink(0.6)); });
          fade(ramp(t, 12.8, 13.2), () => { box(150, G - 36, 4, 36, ink(0.6), 1); put(152, G - 30, 1, () => { for (let n = 0; n < 5; n++) box(n * 9, -2.5, 9, 5, n % 2 ? '#d8cfbd' : '#c2674f'); }, lerp(-Math.PI / 2, 0, dn)); });
          fade(ramp(t, 13.5, 14.3), () => scales(176, 150, 1.25, Math.sin(now * 1.3) * 0.13));
        });
      },
    },
    { // 二：三年的船；到了的登记领卡；门有时开、有时关
      dur: 17, still: 10.9, label: { zh: '坐船过海，二〇二五年每七个人里约有一个没到；到了的登记领卡，那扇门有时开、有时关。', en: 'By boat across the sea, about one in seven was lost in 2025; those who land register for a card, and the door opens and shuts.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.4, 7.2), b = ramp(t, 6.6, 7.4) * (1 - ramp(t, 11.6, 12.4)), c = ramp(t, 11.8, 12.6);
        fade(a, () => {
          oval(44, 148, 20, 6, ink(0.22)); oval(356, 148, 20, 6, ink(0.22)); water(56, 344, 150, now); water(84, 316, 160, now + 2, 0.25);
          boat(lerp(86, 314, ramp(t, 0.4, 6.2)), 146 + Math.sin(now * 1.5) * 1.2, 1.15);
          // 一个点 = 五百人：2023 年 9 个里 1 个没到，2024 年 16 个里 1 个，2025 年 13 个里 2 个
          [[9, [4]], [16, [9]], [13, [3, 9]]].forEach(([n, lost], r) => {
            const t0 = 0.5 + r * 1.2, y = 188 + r * 26; limb([[30, y + 8], [370, y + 8]], ink(0.08), 1);
            for (let i = 0; i < n; i++) {
              const u = ramp(t, t0 + i * 0.05, t0 + 2.6 + i * 0.05), gone = lost.includes(i), uu = gone ? Math.min(u, 0.44 + i * 0.012) : u, m = gone ? ramp(u, 0.44, 0.62) : 0, x = lerp(34 + i * 8, 246 + i * 8, uu), yy = y + m * 3 + (u > 0.02 && u < 0.98 && !m ? Math.sin(now * 3 + i) * 0.8 : 0);
              if (m < 1) fade(1 - m, () => oval(x, yy, 3.5, 3.5, '#d99a5b'));
              if (m > 0.02) { g.beginPath(); g.arc(x, yy, 3.5, 0, TAU); g.strokeStyle = ink(0.7 * m); g.lineWidth = 1.3; g.stroke(); }
            }
          });
        });
        fade(b, () => {
          ground(24, 190); const give = ramp(t, 7.6, 8.8), lift = ramp(t, 9, 9.8), h = [lerp(lerp(20, 34, give), 22, lift), lerp(-58, -88, lift)];
          shade(52); person('clerk', 52, G, { k: 0.86, h1: [lerp(22, 34, give * (1 - lift)), -56] }); box(72, 212, 44, 40, '#8a5f45', 2); box(68, 208, 52, 6, '#c9975a', 2); box(84, 222, 20, 12, TEAL, 2);
          shade(178, 10); person('kid', 178, G, { k: 0.6, face: -1 }); shade(150); person('amin', 150, G, { k: 0.86, face: -1, h1: h });
          const hx = 150 - 0.86 * h[0] - 3, hy = G + 0.86 * h[1] - 2, cx = lerp(86, hx, give), cy = lerp(203, hy, give) - Math.sin(Math.PI * give) * 8;
          glow(cx, cy, 30, 0.45 * lift, '47,154,143'); card(cx, cy, lerp(0.9, 1.15, lift), Math.sin(now * 2) * 0.05 * lift);
          // 一个小人 = 五千人：43 个登记在册，39 个来自缅甸，其中 25 个是罗兴亚人；差不多三分之一是孩子（小的）
          const n = ramp(t, 8.6, 11.2) * 43;
          for (let i = 0; i < 43; i++) { const m = cl(n - i); if (m <= 0.02) continue; const x = 212 + (i % 11) * 15.6, y = 118 + Math.floor(i / 11) * 40; fade(m, () => mini(x, y - (1 - m) * 6, i % 3 === 2 ? 0.74 : 1.15, i < 25 ? TERRA : i < 39 ? SLATE : '#9a958c')); }
        });
        fade(c, () => {
          ground(24, 376);
          water(214, 372, 86, now, 0.4); const bu = ramp(t, 12.4, 14), bk = ramp(t, 14.3, 16.4); limb([[250, 64], [250, 92]], ink(0.55), 2.6); for (let n = 0; n < 3; n++) box(244 - n * 0, 66 + n * 8, 12, 4, n % 2 ? '#d8cfbd' : '#c2674f');
          boat(lerp(lerp(352, 286, bu), 354, bk), 82 + Math.sin(now * 1.5) * 1.2, 0.8, bk > 0.04 ? 1 : -1);
          const dop = ramp(t, 12.4, 13) * (1 - ramp(t, 14.8, 15.4)); door(70, 40, 84, dop, '#7d8fa8'); briefcase(70, G - 104);
          for (let j = 0; j < 3; j++) { const td = 12.9 + j * 0.45, u = cl((t - td) / 1.5), x = lerp(132 + j * 14, 74, u); fade(1 - ramp(u, 0.75, 1), () => walker(x, G, 1.2, TERRA, now, j, u > 0 && u < 1 ? 1 : 0)); }
          const out = ramp(t, 14.2, 16.6), up = ramp(t, 13.4, 14.1);
          for (let j = 0; j < 11; j++) { const x = 178 + j * 13 + out * 110; fade(cl((382 - x) / 36), () => walker(x, G + (j % 2) * 5, 1.15, j % 3 ? SLATE : TERRA, now, j, out > 0.01 && out < 0.99 ? 1 : 0)); }
          fade(up, () => { limb([[196, G], [196, G - 62]], ink(0.5), 2); put(196, G - 78 + (1 - up) * 10, 1, () => { box(-12, -16, 24, 32, ink(0.4), 2); box(-11, -15, 22, 30, PAPER, 1.5); for (let n = 0; n < 3; n++) box(-7, -10 + n * 5, 14 - n * 3, 1.6, '#9aa7b0'); oval(4, 8, 3.6, 3.6, '#c2674f'); }, Math.sin(now * 8) * 0.05 * (out > 0.02 ? 1 : 0)); });
        });
      },
    },
    { // 三：卡换来默许；三扇门打不开；二〇二六年发卡的窗口换了
      dur: 17, still: 10.3, label: { zh: '那张卡换来的是默许；学校、合法工作、身份这三扇门都打不开，二〇二六年发卡的窗口也换了。', en: 'The card buys tolerance, not status: the doors to school, legal work and papers stay shut, and in 2026 the desk that issues it changed.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5, 5.8), b = ramp(t, 5.2, 6) * (1 - ramp(t, 11, 11.8)), c = ramp(t, 11.2, 12);
        fade(a, () => {
          ground(24, 376);
          // 没有期限的拘留：一个小人 = 五千人，约四个；钟一直转，没有刻度
          for (let j = 0; j < 4; j++) mini(301 + j * 18.4, G, 1.2, ['#9a958c', SLATE, '#9a958c', TERRA][j]);
          for (let x = 286; x <= 372.1; x += 10.75) limb([[x, G + 2], [x, G - 50]], ink(0.55), 1.6); limb([[286, G - 42], [372, G - 42]], ink(0.55), 1.6); limb([[286, G - 12], [372, G - 12]], ink(0.55), 1.6);
          oval(329, 168, 16, 16, ink(0.4)); oval(329, 168, 14.4, 14.4, PAPER); limb([[329, 168], [329 + Math.cos(now * 1.5) * 10, 168 + Math.sin(now * 1.5) * 10]], '#28324a', 1.8); limb([[329, 168], [329 + Math.cos(now * 0.24) * 6.5, 168 + Math.sin(now * 0.24) * 6.5]], '#28324a', 2.2); oval(329, 168, 1.8, 1.8, '#28324a');
          const show = ramp(t, 1.4, 2.2), come = ramp(t, 0.5, 2.4), leave = ramp(t, 3.7, 5.2), ox = lerp(lerp(256, 172, come), 256, leave), mv = (come > 0.02 && come < 0.98) || (leave > 0.02 && leave < 0.98), h = [lerp(8, 30, show), lerp(-44, -80, show)];
          shade(62, 10); person('kid', 62, G, { k: 0.6 }); shade(98); person('amin', 98, G, { k: 0.95, h1: h });
          const cx = 98 + 0.95 * h[0] + 4, cy = G + 0.95 * h[1] - 3; glow(cx, cy, 34, 0.5 * show * (0.75 + 0.25 * Math.sin(now * 4)), '47,154,143');
          g.beginPath(); g.arc(90, G - 52, 66, -0.95, 0.9); g.strokeStyle = `rgba(47,154,143,${0.55 * show})`; g.lineWidth = 2.4; g.stroke();
          card(cx, cy, 1.15);
          shade(ox); person('cop', ox, G, { k: 0.95, face: leave > 0.02 ? 1 : -1, step: mv ? now * 7 : null, nod: mv ? 0 : 0.14, h1: mv ? undefined : [22, -60] });
        });
        fade(b, () => {
          ground(24, 376); const X = [128, 226, 324], C = ['#c2674f', '#7d8fa8', '#8a6fa8'], hx = 60 + 0.8 * 26 + 4, hy = G - 0.8 * 72;
          shade(32, 10); person('kid', 32, G, { k: 0.6 }); shade(60); person('amin', 60, G, { k: 0.8, h1: [26, -72] });
          // 学习中心：门旁边的小棚；上排 10 个点是小学年龄，亮 4.7 个；下排 10 个是中学年龄，亮 2.6 个
          const sa = ramp(t, 7.4, 8.4), wa = ramp(t, 8.7, 9.5);
          fade(lerp(0.3, 1, sa), () => { poly([[152, G - 30], [202, G - 40], [202, G - 34], [152, G - 24]], '#a8946c'); box(156, G - 28, 42, 28, '#c9975a', 1.5); box(168, G - 20, 14, 20, '#5d4034', 1); const u = mod(now * 0.45); fade(sa * Math.sin(Math.PI * u), () => mini(lerp(150, 172, u), G, 0.72, '#e0b24f')); });
          [[4.7, 2.1, G - 62], [2.6, 2.5, G - 51]].forEach(([lit, r, y], row) => { for (let i = 0; i < 10; i++) { const x = 154.5 + i * 5.1, m = cl(lit - i) * cl(sa * 12 - i - row * 2); g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = ink(0.5); g.lineWidth = 0.9; g.stroke(); if (m > 0.02) fade(m, () => oval(x, y, r, r, AMBER)); } });
          // 不能合法工作，就在门外打零工
          fade(wa, () => { const x = 272 + Math.sin(now * 1.5) * 15; dash([[250, G + 8], [296, G + 8]], ink(0.5), 1.2, [3, 3]); walker(x, G, 1.25, TERRA, now, 2); box(x - 6, G - 33 - Math.abs(Math.sin(now * 7 + 3.4)) * 1.6, 12, 9, '#c9975a', 1.5); });
          X.forEach((x, i) => { door(x, 40, 88, 0, C[i]); [book, briefcase, seal][i](x, G - 108); });
          let cx = hx, cy = hy;
          X.forEach((x, i) => { const u = cl((t - 6.2 - i * 1.3) / 1.15), p = Math.sin(Math.PI * u), hit = Math.exp(-(((u - 0.5) * 7) ** 2)) * (u > 0 && u < 1 ? 1 : 0); if (u > 0 && u < 1) { cx = lerp(hx, x - 26, p); cy = lerp(hy, G - 46, p) - Math.sin(Math.PI * p) * 8; } padlock(x + Math.sin(now * 34) * 2.4 * hit, G - 42, 1.15); if (hit > 0.05) { g.beginPath(); g.arc(x - 20, G - 46, 6 + hit * 8, 0, TAU); g.strokeStyle = ink(0.5 * hit); g.lineWidth = 1.2; g.stroke(); } });
          card(cx, cy, 1.05, (cx - hx) * 0.004);
        });
        fade(c, () => {
          ground(24, 376); const lit = ramp(t, 11.8, 12.6), shut = ramp(t, 14, 15), iss = ramp(t, 12.7, 13.7), old = mod((t - 11.4) / 1.3);
          stall(70, TEAL, 'clerk', 1, shut); stall(232, AMBER, 'clerk2', lit, 0);
          for (let j = 0; j < 4; j++) mini(122 + j * 15, G, 1.2, j % 2 ? SLATE : TERRA);
          if (t < 14) card(lerp(96, 118, old), G - 44 - Math.sin(Math.PI * old) * 6, 0.7, 0, Math.sin(Math.PI * old));
          mini(288, G, 1.25, TERRA); card(lerp(254, 286, iss), G - 44 - Math.sin(Math.PI * iss) * 8 - ramp(t, 13.7, 14.3) * 6, 0.8, 0, ramp(t, 12.6, 12.9) * lit, 1);
          // 跟新文件挂钩的工作计划：宣布了，门还没开
          const wk = ramp(t, 14.8, 15.4), hit = wk * Math.max(0, Math.sin(now * 2.2)) ** 6;
          fade(lerp(0.45, 1, wk), () => { door(350, 32, 76, 0, '#7d8fa8'); briefcase(350, G - 94); padlock(350 + Math.sin(now * 34) * 2 * hit, G - 38, 1.05); });
          fade(wk, () => dash([[298, G - 52], [330, G - 52]], AMBER, 1.6, [3, 3]));
        });
      },
    },
    { // 四：两条线：家变了脸，邻居关门；岔路：一条通向自己的国家（那里原来的人离开），另一条没有国家可建
      dur: 16, still: 13.6, label: { zh: '两段历史里，原来的国家都变了脸，邻居都在关门；一条路后来通向自己的国家，另一条没有。', en: 'In both histories the home state turned and the neighbours shut their doors; one road led to a state of its own, the other has none to build.' },
      draw(t, now) {
        const a = 1 - ramp(t, 7, 7.8), b = ramp(t, 7.2, 8);
        fade(a, () => {
          dash([[24, 142], [376, 142]], ink(0.2), 1, [2, 5]);
          [[126, SLATE], [G, TERRA]].forEach(([by, col], r) => {
            limb([[24, by + 3], [376, by + 3]], ink(0.14), 1.4); const turn = ramp(t, 0.6 + r * 0.4, 1.8 + r * 0.4);
            for (let j = 0; j < 5; j++) { const td = 1.5 + r * 0.4 + j * 0.34, u = ramp(t, td, td + 2.2); fade(ramp(t, td - 0.1, td + 0.25), () => walker(lerp(78, 190 - j * 14, u), by, 1.15, col, now, j + r * 3, u > 0.01 && u < 0.99 ? 1 : 0)); }
            house(56, by, 1.1, mix([138, 122, 102], [122, 70, 62], turn), mix([107, 90, 74], [86, 46, 44], turn), ramp(t, 3.8, 4.6));
            if (!r) for (let i = 0; i < 32; i++) { const x = 214 + (i % 11) * 14.6, y = by - Math.floor(i / 11) * 22, ct = 2.6 + ((i * 11) % 32) * 0.1, cls = ramp(t, ct, ct + 0.35) * (i === 20 ? 0.6 : 1), pw = 10 * lerp(0.2, 1, cls); box(x - 1, y - 19, 12, 19, ink(0.45), 1); box(x, y - 18, 10, 18, '#f3d9a0'); box(x, y - 18, pw, 18, '#6f7f9c'); oval(x + pw - 1.8, y - 9, 0.9, 0.9, '#28324a'); }
            else for (let i = 0; i < 4; i++) door(240 + i * 38, 24, 52, cl((0.5 + 0.4 * Math.sin(now * 1.5 + i * 1.7)) * (1 - 0.8 * ramp(t, 4.6, 6.6))), ['#c2674f', '#7d8fa8', GREEN, '#8a6fa8'][i], by);
          });
        });
        fade(b, () => {
          const P0 = [32, 176], F = [128, 176], U = [276, 98], L = [276, G - 2], along = (u, E) => (u < 0.4 ? [lerp(P0[0], F[0], u / 0.4), P0[1]] : [lerp(F[0], E[0], (u - 0.4) / 0.6), lerp(F[1], E[1], (u - 0.4) / 0.6)]);
          limb([P0, F, U, [376, 98]], ink(0.25), 2); limb([F, L, [376, G - 2]], ink(0.25), 2);
          const w = ramp(t, 8, 11.8), build = ramp(t, 10.4, 12.8), mvd = ramp(t, 11.2, 14);
          // 上面那条：盖起了自己的国家；原来在那里的人离开
          for (let j = 0; j < 3; j++) { const x = 352 + j * 9 + mvd * 22; fade(0.9 * cl((384 - x) / 22) * (1 - mvd * 0.6), () => walker(x, 97, 1.05, GREEN, now, j, mvd > 0.02 && mvd < 0.98 ? 1 : 0)); }
          for (let i = 0; i < 9; i++) { const m = cl(build * 11 - i); if (m > 0.02) fade(m, () => box(296 + (i % 3) * 14.4, 86 - Math.floor(i / 3) * 11 - (1 - m) * 8, 13.6, 10.2, i % 2 ? '#a3b0c8' : '#93a1bb', 1)); }
          fade(cl(build * 11 - 9), () => { poly([[290, 64], [317.6, 44], [345, 64]], '#6f7f9c'); box(312, 82, 11, 15, '#2b2630', 1); });
          // 下面那条：没有国家可建，只有一圈虚线和手里那张卡
          houseDash(318, G - 2, 1.35, 0.4 + 0.25 * Math.sin(now * 2.2)); card(318, G - 88 + Math.sin(now * 1.5) * 3, 1.2, Math.sin(now) * 0.05, ramp(t, 11.6, 12.6));
          for (let j = 0; j < 4; j++) for (const [E, col, o] of [[U, SLATE, -3], [L, TERRA, 3]]) { const u = cl(lerp(-j * 0.07, 1 - j * 0.085, w)), [x, y] = along(u, E); walker(x - (u <= 0 ? j * 3 : 0), y + (u < 0.4 ? o : 0) - 1, 1.15, col, now, j + o, w > 0.01 && w < 0.99 ? 1 : 0); }
        });
      },
    },
    { // 五：关门推回海上；独自全开撑不住；第三国的出口变窄，孩子长大；文章提的几条办法（虚线图纸）
      dur: 17, still: 15.9, label: { zh: '关门把人推回海上，独自全开也撑不住；文章提的是保护的底线、上学、合法工作、各国分担和定期复审。', en: 'A shut door sends people back to sea and a door opened alone cannot hold; the essay proposes a floor of protection, school, lawful work, shared burden and a review date.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.6, 6.4), b = ramp(t, 5.8, 6.6) * (1 - ramp(t, 10.8, 11.6)), c = ramp(t, 11, 11.8);
        fade(a, () => {
          const open = ramp(t, 2.2, 2.8) * (1 - ramp(t, 5, 5.4)), push = ramp(t, 0.7, 1.8), tilt = ramp(t, 3.5, 4.9) * 0.2, py = G - 24;
          limb([[96, G + 3], [376, G + 3]], ink(0.14), 1.4); water(22, 96, G + 2, now, 0.5); boat(50, G - 1 + Math.sin(now * 1.5) * 1.2, 0.8, -1, 2);
          for (const x of [200, 330]) { g.setLineDash([3, 3]); g.strokeStyle = ink(0.4); g.lineWidth = 1.2; g.strokeRect(x - 4, py, 8, G - py); g.setLineDash([]); }
          box(260, py, 9, G - py + 2, '#8a7a66', 1);
          put(264, py, 1, () => box(-94, -6, 188, 6, '#a8946c', 2), tilt);
          door(152, 36, 84, open, '#7d8fa8');
          for (let j = 0; j < 6; j++) { const u = ramp(t, 2.7 + j * 0.16, 3.7 + j * 0.16), x = lerp(132 - j * 10 - push * 16, 196 + j * 27 + ramp(t, 4, 5) * 10, u), on = x > 172, y = on ? py - 6 + (x - 264) * Math.tan(tilt) : G; walker(x, y, 1.15, j % 3 === 1 ? SLATE : TERRA, now, j, (push > 0.02 && push < 0.98) || (u > 0.02 && u < 0.98) ? 1 : 0); }
          fade(Math.sin(Math.PI * cl((t - 0.5) / 1.9)), () => { for (let n = 0; n < 2; n++) { const y = G - 44 - n * 12; dash([[136, y], [100, y]], ink(0.6), 1.6); poly([[92, y], [101, y - 5], [101, y + 5]], ink(0.6)); } });
        });
        fade(b, () => {
          ground(24, 376); const grow = ramp(t, 8.2, 10.6), nar = ramp(t, 7.9, 8.7);
          shade(62); person('amin', 62, G, { k: 0.9, h1: [22, -64], breath: Math.sin(now) * 0.4 }); card(62 + 0.9 * 22 + 4, G - 0.9 * 64 - 3, 1.05);
          shade(104, 12); person('kid', 104, G, { k: lerp(0.6, 0.86, grow) });
          const pages = ramp(t, 6.6, 10.7) * 13; for (let i = 0; i < 13; i++) { const m = cl(pages - i); if (m > 0.02) fade(m, () => { box(131, G - 3.6 - i * 3.5 - (1 - m) * 14, 20, 3.2, PAPER, 0.6); limb([[131, G - 0.4 - i * 3.5 - (1 - m) * 14], [151, G - 0.4 - i * 3.5 - (1 - m) * 14]], ink(0.4), 0.8); }); }
          // 一个点 = 五百人：二〇二四年 17 个走成，二〇二五年只有 4 个
          door(334, 44, 90, lerp(0.95, 0.16, nar), GREEN);
          [[17, 6.5, 0.085, 136], [4, 9, 0.38, 150]].forEach(([n, t0, gap, ty]) => { for (let i = 0; i < n; i++) { const td = t0 + i * gap, u = cl((t - td) / 0.95), x = 196 + i * 8.2; g.beginPath(); g.arc(x, ty, 2.7, 0, TAU); g.strokeStyle = ink(0.4); g.lineWidth = 0.9; g.stroke(); if (u >= 1) oval(x, ty, 2.7, 2.7, GREEN); else if (u > 0) fade(Math.min(1, u * 5, (1 - u) * 5), () => oval(lerp(172, 328, u), lerp(G - 30, G - 46, u) - Math.sin(Math.PI * u) * 22, 3, 3, GREEN)); } });
        });
        fade(c, () => {
          const st = (i) => ramp(t, 11.7 + i * 0.72, 12.5 + i * 0.72), f = st(0), s1 = st(1), s2 = st(2), s3 = st(3), s4 = st(4), s5 = st(5);
          // 保护的底线：一条地板；身份文件和看病
          limb([[26, G + 6], [374, G + 6]], ink(0.14), 1.4); if (f > 0.01) limb([[26, G + 6], [lerp(26, 374, f), G + 6]], TEAL, 4);
          shade(50); person('amin', 50, G, { k: 0.84, h1: [22, -64] }); card(50 + 0.84 * 22 + 4, G - 0.84 * 64 - 3, 1); fade(f, () => heart(76, G - 78 + Math.sin(now * 3) * 1.2, 0.9 + 0.08 * Math.sin(now * 6)));
          // 孩子上学
          fade(lerp(0.4, 1, s1), () => { door(124, 34, 74, s1, '#c2674f'); book(124, G - 92); }); { const u = mod(now * 0.4); fade(s1 * Math.sin(Math.PI * u), () => walker(lerp(92, 122, u), G, 0.78, '#e0b24f', now, 1)); }
          // 合法工作，缴税
          fade(lerp(0.4, 1, s2), () => { door(188, 34, 74, s2, '#7d8fa8'); briefcase(188, G - 92); box(218, G - 22, 18, 22, '#6b7a8f', 2); box(222, G - 18, 10, 2, '#28324a', 1); }); { const u = mod(now * 0.5 + 0.3); coin(lerp(196, 227, u), G - 30 - Math.sin(Math.PI * u) * 14 + u * 10, 3.2, s2 * Math.sin(Math.PI * u)); }
          // 各国分担：一根柱子变四根；第三国的出口开大
          [270, 300, 330, 360].forEach((x, i) => { const m = i ? cl(s3 * 3 - (i - 1)) : 1; g.setLineDash([3, 3]); g.strokeStyle = ink(0.4); g.lineWidth = 1.1; g.strokeRect(x - 4, G - 44, 8, 44); g.setLineDash([]); if (m > 0.01) box(x - 4, G - 44 * m, 8, 44 * m, i ? '#a3b0c8' : '#8a7a66', 1); });
          box(258, G - 50, 114, 6, '#a8946c', 2); for (let j = 0; j < 4; j++) mini(272 + j * 13, G - 50, 1, j % 2 ? SLATE : TERRA);
          fade(lerp(0.4, 1, s4), () => door(346, 30, 50, lerp(0.16, 0.95, s4), GREEN, G - 50)); for (let n = 0; n < 4; n++) { const u = mod(now * 0.45 + n / 4); fade(s4 * Math.sin(Math.PI * u), () => oval(lerp(326, 368, u), G - 76 - u * 34, 2.6, 2.6, GREEN)); }
          // 自愿、安全的回程：只是一条虚线，灯没亮就不走
          fade(lerp(0.3, 0.9, s4), () => { houseDash(52, 96, 0.8, 0.6); g.setLineDash([4, 4]); g.strokeStyle = ink(0.45); g.lineWidth = 1.4; g.beginPath(); g.moveTo(150, 150); g.quadraticCurveTo(118, 96, 78, 92); g.stroke(); g.setLineDash([]); limb([[104, 84], [104, 108]], ink(0.55), 2); oval(104, 80, 4.4, 4.4, ink(0.35)); oval(104, 80, 3.2, 3.2, mix([150, 150, 160], [217, 162, 63], 0.5 + 0.5 * Math.sin(now * 2.4))); });
          // 固定的复审日期：日历上圈出一格
          fade(lerp(0.3, 1, s5), () => { box(196, 48, 66, 50, ink(0.35), 3); box(197, 49, 64, 48, PAPER, 2); box(197, 49, 64, 9, '#c2674f', 2); for (let i = 0; i < 15; i++) box(201 + (i % 5) * 12, 62 + Math.floor(i / 5) * 11, 8.6, 7.6, '#c5ccd0', 1); });
          if (s5 > 0.02) { g.beginPath(); g.arc(241.3, 76.8, 8.4, -Math.PI / 2, -Math.PI / 2 + TAU * s5); g.strokeStyle = '#c2674f'; g.lineWidth = 2.2; g.stroke(); }
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
