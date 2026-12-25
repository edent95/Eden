// 《现代金融是庞氏骗局吗》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是那枚币，看它落到哪里：只在人手里转（庞氏），变成工厂和箱子（借贷），押在还没到的未来上（两边都指望未来），
// 和真东西一起上天平（债涨得比真东西快吗），最后停在一级还没砌实的台阶前（未来会做出更多，这是假设）。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, suit } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, {
    ...LOOKS,
    ponzi: suit('#6a5340', '#54412f', '#c2413c'),
    banker: suit('#4f6a7a', '#3e5563', '#e9b53f'),
    builder: plain('#b8855e', '#1c1a1f', '#e08a3c', '#c47430', '#55627e', '#454f66', { sleeve: 1 }),
  }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin, bill } = props(K, S);

  const RED = '#d0412f', TEAL = '#3fa58a', AMBER = [[240, 160, 48], '255,170,60'], GREEN = [[63, 175, 145], '70,200,165'];
  const dash = (p, c, w, d = [3, 3]) => { g.setLineDash(d); limb(p, c, w); g.setLineDash([]); };
  const ring = (x, y, r, c, w, d) => { if (r <= 0) return; g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.stroke(); g.setLineDash([]); };
  /** 真东西：一只木箱；ghost = 还没做出来的，只有虚线 */
  const crate = (x, y, s = 12, ghost = 0) => {
    if (ghost) { g.setLineDash([2, 2]); g.strokeStyle = ink(0.8); g.lineWidth = 1.1; g.strokeRect(x - s / 2, y - s, s, s); g.setLineDash([]); return; }
    box(x - s / 2, y - s, s, s, '#c9975a', 1.5); box(x - s / 2, y - s * 0.62, s, s * 0.2, '#8a5f45');
  };
  /** 欠条：一张纸，几道灰线，一个红印 */
  const sheet = (x, y, k, rot = 0) => put(x, y, k, () => { box(-8, -10, 16, 20, '#efe7d2', 1.5); g.strokeStyle = ink(0.3); g.lineWidth = 0.8; g.strokeRect(-8, -10, 16, 20); for (let n = 0; n < 3; n++) box(-5, -6 + n * 4, n === 2 ? 6 : 10, 1.3, '#9a9080'); oval(4, 6, 2, 2, '#c2413c'); }, rot);
  const factory = (x, y, k, p = 1, now = 0, smoke = 1) => put(x, y, k, () => {
    const h = 30 * cl(p / 0.6), r = cl((p - 0.6) / 0.4);
    if (h > 0.5) box(-30, -h, 60, h, '#8c9bb8', 1);
    if (r > 0.02) { for (let n = 0; n < 3; n++) poly([[-30 + n * 20, -30], [-30 + n * 20, -30 - 12 * r], [-10 + n * 20, -30]], '#6b7a8f'); box(16, -30 - 26 * r, 9, 26 * r, '#7d5a4a'); }
    if (p > 0.5) { box(-6, -16, 12, 16, '#28324a', 1); for (const u of [-22, 12]) box(u, -22, 9, 7, '#f2c14e', 1); }
    if (p >= 0.99 && smoke > 0.05) for (let n = 0; n < 3; n++) { const u = mod(now * 0.4 + n / 3); oval(20.5 + u * 8, -60 - u * 22, 3 + u * 4, 3 + u * 4, ink(0.22 * (1 - u) * smoke)); }
  });
  const bank = (x, y, k) => put(x, y, k, () => { box(-30, -34, 60, 28, '#3a4560'); for (let n = 0; n < 4; n++) box(-27 + n * 15.4, -34, 8, 28, '#9aa8c2'); box(-34, -6, 68, 6, '#55627e', 1); box(-34, -40, 68, 6, '#55627e', 1); poly([[-36, -40], [0, -58], [36, -40]], '#6b7a8f'); coin(0, -46, 4); });
  /** 红标签：孔在原点，身子朝 -x；上面两道浅杠，不是字 */
  const tag = (x, y, k, rot = 0) => put(x, y, k, () => { poly([[-30, -9], [-4, -9], [4, 0], [-4, 9], [-30, 9]], RED); box(-27, -4.6, 17, 2.2, '#f2a797'); box(-27, 1.6, 11, 2.2, '#f2a797'); oval(-1.6, 0, 1.8, 1.8, '#f6e3b0'); }, rot);
  /** 三盏灯：三条特点，亮橙 = 有点像，亮绿 = 不成立 */
  const lamps = (st, now) => { box(150, 26, 100, 6, ink(0.3), 3); st.forEach(([m, [rgb, gl]], n) => { const x = 170 + n * 30, r = m * (0.8 + 0.2 * Math.sin(now * 5 + n)); limb([[x, 32], [x, 42]], ink(0.3), 2); glow(x, 48, 24, 0.7 * r, gl); oval(x, 48, 6.4, 6.4, mix([150, 150, 160], rgb, r)); }); };
  const trunk = (x, w, h, open, inside) => {
    const y = G - h; box(x, y, w, h, '#3a2a22', 3); if (inside) inside();
    fade(1 - open, () => { box(x, y, w, h, '#8a5f45', 3); box(x + w * 0.16, y, w * 0.08, h, '#6a452f'); box(x + w * 0.76, y, w * 0.08, h, '#6a452f'); box(x + w * 0.41, y + h * 0.3, w * 0.18, h * 0.4, '#f6f1e4', 1); box(x + w * 0.45, y + h * 0.38, w * 0.1, h * 0.24, '#3f8fc7'); });
    put(x, y, 1, () => { box(0, -h * 0.22, w, h * 0.22, '#a06f4f', 3); box(0, -3, w, 3, '#6a452f'); }, -open * 0.95);
  };
  const ghost = (x, y, k) => { mini(x, y, k, ink(0.3), ink(0.3)); g.setLineDash([2, 2]); g.strokeStyle = ink(0.85); g.lineWidth = 1.1; g.strokeRect(x - 3 * k, y - 13 * k, 6 * k, 13 * k); g.setLineDash([]); };
  const hop = (x0, y0, x1, y1, u, up) => [lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(Math.PI * u) * up];
  const C4 = ['#e9c46a', '#6f8fae', '#b0688a', '#7fae8f'];

  return [
    { // 一：后来的人交钱，早来的人拿「利润」；箱子打开几乎是空的；报纸一戳破，一块钱剩不到三毛
      dur: 16, still: 4.4, label: { zh: '后来者交的本金成了早来者的「利润」；箱子里几乎是空的，一戳破就塌。', en: 'Later money becomes earlier “profit”; the trunk is nearly empty, and it collapses once exposed.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.2, 7), b = ramp(t, 6.4, 7.2) * (1 - ramp(t, 11, 11.8)), c = ramp(t, 11.2, 12);
        fade(a, () => {
          ground();
          for (let n = 0; n < 5; n++) fade(ramp(t, 0.8 + n * 0.9, 1.5 + n * 0.9), () => mini(340 + n * 9.5, G, 1.5, C4[n % 4]));
          [[36, 'early'], [82, 'a1']].forEach(([x, w], i) => { shade(x); person(w, x, G, { k: 0.78, h1: [26, -58 + Math.sin(now * 2.2 + i) * 3] }); });
          shade(160); person('ponzi', 160, G, { k: 0.95, h1: [30, -62], h2: [-22, -60] });
          trunk(190, 44, 30, 0);
          [[274, 'a3'], [314, 'randy']].forEach(([x, w]) => { shade(x); person(w, x, G, { k: 0.78, face: -1, h1: [28, -56] }); });
          for (let n = 0; n < 4; n++) { const u = mod(now * 0.45 + n / 4), [x, y] = hop(252, G - 44, 190, G - 59, u, 34), al = Math.min(1, u * 6, (1 - u) * 6); fade(al, () => (n % 2 ? bill(x, y, 0.85, u * 5) : coin(x, y, 4.4))); }
          for (let n = 0; n < 2; n++) { const u = mod(now * 0.45 + n / 2), [x, y] = n ? hop(139, G - 57, 58, G - 46, u, 46) : hop(139, G - 57, 103, G - 46, u, 22); coin(x, y, 4, Math.min(1, u * 6, (1 - u) * 6)); }
        });
        fade(b, () => {
          ground(); const open = ramp(t, 7.4, 8.8), news = ramp(t, 8.8, 9.8);
          shade(70); person('ponzi', 70, G, { k: 0.95, nod: 0.32 * news, h1: news > 0.5 ? undefined : [30, -62 + Math.sin(now * 2) * 2] });
          trunk(130, 140, 82, open, () => fade(open, () => {
            g.beginPath(); g.moveTo(142, 248); g.quadraticCurveTo(200, 150, 258, 248); g.strokeStyle = 'rgba(244,198,83,.6)'; g.lineWidth = 1.6; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
            for (let n = 0; n < 3; n++) { box(150 + n * 17, 237, 12, 10, '#f6f1e4', 1); box(152 + n * 17, 239, 8, 6, n % 2 ? '#c2413c' : '#3f8fc7'); }
            for (let n = 0; n < 6; n++) oval(160 + n * 16 + Math.sin(now + n) * 4, 204 + Math.cos(now * 0.7 + n) * 12, 1, 1, 'rgba(244,230,200,.6)');
          }));
          fade(news, () => {
            shade(324); person('a4', 324, G, { k: 0.9, face: -1, h1: [30, -84], h2: [22, -80] });
            put(290, 166 + Math.sin(now * 2) * 1.5, 1, () => { box(-20, -15, 40, 30, '#efe7d2', 1); g.strokeStyle = ink(0.35); g.lineWidth = 0.9; g.strokeRect(-20, -15, 40, 30); box(-17, -12, 34, 5, '#3a3a40'); box(-17, -4, 14, 12, '#8a8f9a'); for (let n = 0; n < 4; n++) box(0, -4 + n * 3.6, 16, 1.4, '#9a9080'); for (let n = 0; n < 2; n++) box(-17, 10 + n * 2.6, 33, 1.2, '#9a9080'); }, -0.08);
            for (let n = 0; n < 3; n++) { const u = mod(now * 0.8 + n / 3); limb([[266 - u * 26, 176 + n * 9 + u * 10], [258 - u * 26, 179 + n * 9 + u * 10]], ink(0.5 * (1 - u)), 1.6); }
          });
        });
        fade(c, () => {
          ground(); const f = lerp(1, 0.28, ramp(t, 12.4, 14.4));
          box(174, 216, 52, 4, ink(0.45), 2); box(197, 220, 6, 32, ink(0.3));
          ring(200, 188, 26, ink(0.5), 1.4, [3, 3]);
          g.save(); g.beginPath(); g.moveTo(200, 188); g.arc(200, 188, 30, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.closePath(); g.clip(); coin(200, 188, 26); g.restore();
          if (f < 0.98) for (let n = 0; n < 6; n++) { const u = mod(now * 0.5 + n / 6), q = -Math.PI / 2 - 0.3 - n * 0.42, d = 30 + u * 34; coin(200 + Math.cos(q) * d, 188 + Math.sin(q) * d, 3, (1 - u) * 0.8 * cl((f - 0.28) * 6 + 0.25)); }
          [[56, 'early', 1], [108, 'a1', 1], [292, 'a3', -1], [342, 'randy', -1]].forEach(([x, w, fc], i) => { shade(x); person(w, x, G, { k: 0.8, face: fc, nod: 0.3 * ramp(t, 12.6, 14), h1: [26, -44 + Math.sin(now * 1.4 + i) * 1.5] }); });
        });
      },
    },
    { // 二：三条一条条比。借新还旧，有点像；借来的钱建成工厂，做出箱子；钱一直转，会卡住，但没有死线
      dur: 17, still: 10.6, label: { zh: '借新还旧，有点像；但借来的钱建成工厂做出真东西，钱也能一直转。', en: 'Borrowing new to repay old looks alike; but loans build factories that make real things, and money keeps circulating.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5, 5.8), b = ramp(t, 5.2, 6) * (1 - ramp(t, 11.2, 12)), c = ramp(t, 11.4, 12.2);
        lamps([[ramp(t, 3.4, 4), AMBER], [ramp(t, 9.5, 10.1), GREEN], [ramp(t, 13.4, 14), GREEN]], now);
        fade(a, () => {
          ground(); bank(200, G, 1.25);
          shade(96); person('early', 96, G, { k: 0.85, h1: [28, -54 + Math.sin(now * 2) * 2] }); shade(304); person('randy', 304, G, { k: 0.85, face: -1, h1: [28, -56] });
          mini(350, G, 1.25, '#7fae8f'); ring(338, G - 22, 3.4, ink(0.45), 1, [2, 2]);
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.5 + n / 3), al = Math.min(1, u * 6, (1 - u) * 6), [x, y] = hop(280, G - 48, 244, G - 30, u, 22), [x2, y2] = hop(156, G - 30, 122, G - 46, u, 22); coin(x, y, 4.2, al); coin(x2, y2, 4.2, al); }
        });
        fade(b, () => {
          ground(); bank(60, G, 0.8);
          const give = ramp(t, 6, 6.9), fly = ramp(t, 7, 7.9), p = ramp(t, 7.8, 9.8);
          shade(112); person('banker', 112, G, { k: 0.85, h1: [lerp(12, 30, give) - fly * 14, -56] });
          shade(186); person('builder', 186, G, { k: 0.85, face: fly > 0.05 ? 1 : -1, h1: [28, lerp(-56, -70, p) + Math.sin(now * 3) * p * 2] });
          if (p < 0.9) fade(1 - p, () => dash([[248, G], [248, G - 36], [320, G - 36], [320, G]], ink(0.4), 1.2));
          factory(284, G, 1.2, p, now);
          if (fly < 0.02) { const [x, y] = hop(126, G - 48, 160, G - 48, give, 12); glow(x, y, 16, 0.45, '255,214,120'); coin(x, y, 5.4); } else if (fly < 1) { const [x, y] = hop(210, G - 48, 284, G - 14, fly, 46); glow(x, y, 16, 0.45, '255,214,120'); coin(x, y, 5.4, 1 - ramp(fly, 0.8, 1)); }
          for (let n = 0; n < 5; n++) { const s = ramp(t, 9.6 + n * 0.3, 10.2 + n * 0.3); if (s > 0.02) fade(Math.min(1, s * 3), () => crate(lerp(300, 336 + (n % 3) * 14, s), G - Math.floor(n / 3) * 13 * s, 12)); }
        });
        fade(c, () => {
          const stall = ramp(t, 14.2, 14.6) * (1 - ramp(t, 15.2, 15.6)), te = t - cl(t - 14.3, 0, 1);
          g.beginPath(); g.ellipse(200, 156, 118, 54, 0, 0, TAU); g.strokeStyle = ink(0.3); g.lineWidth = 1.4; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
          for (const [x, y] of [[188, 106], [202, 106], [195, 94]]) crate(x, y, 12);
          bank(82, 176, 0.6); factory(318, 176, 0.62, 1, now, 1 - stall);
          limb([[166, 228], [234, 228]], ink(0.14), 1.4); [182, 200, 218].forEach((x, n) => mini(x, 226, 1.35, C4[n + 1]));
          glow(104, 150, 16, 0.5 * (1 - stall), '255,214,120');
          for (let n = 0; n < 9; n++) { const u = mod(te * 0.11 + n / 9), q = Math.PI + u * TAU; coin(200 + Math.cos(q) * 118, 156 + Math.sin(q) * 54, 4.4, Math.min(1, u * 10, (1 - u) * 10) * (1 - 0.7 * stall)); }
        });
      },
    },
    { // 三：两个圆只叠一小块；两边都朝着还没到的未来，一边等不来人，一边押了一枚币
      dur: 15, still: 12.6, label: { zh: '两个圆只叠了一小块：都指望未来。一边是骗，一边是真押了宝。', en: 'Two circles overlap in one small patch: both lean on the future. One is a fraud, the other a real bet.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6, 6.8), b = ramp(t, 6.2, 7);
        fade(a, () => {
          const d = ramp(t, 1.4, 4.2), xa = lerp(104, 148, d), xb = lerp(296, 252, d), R = 62, cy = 146;
          for (const [x, col, f] of [[xa, RED, 'rgba(208,65,47,.1)'], [xb, TEAL, 'rgba(63,165,138,.1)']]) { g.beginPath(); g.arc(x, cy, R, 0, TAU); g.fillStyle = f; g.fill(); ring(x, cy, R, col, 2.4); }
          if (xb - xa < 2 * R) { g.save(); g.beginPath(); g.arc(xa, cy, R, 0, TAU); g.clip(); g.beginPath(); g.arc(xb, cy, R, 0, TAU); g.fillStyle = `rgba(244,198,83,${0.6 + 0.25 * Math.sin(now * 3)})`; g.fill(); g.restore(); glow(200, cy, 44, 0.35 * d, '255,214,120'); }
          const cx = xa - 14, P = [0, 1, 2].map((n) => [cx + Math.cos(n * TAU / 3 + 0.5) * 28, cy + 24 + Math.sin(n * TAU / 3 + 0.5) * 10]);
          [0, 1, 2].sort((m, n) => P[m][1] - P[n][1]).forEach((n) => mini(P[n][0], P[n][1], 1.4, C4[n]));
          { const s = now * 0.8, i = Math.floor(mod(s, 3)), u = mod(s), p0 = P[i], p1 = P[(i + 1) % 3], [x, y] = hop(p0[0], p0[1] - 30, p1[0], p1[1] - 30, u, 8); coin(x, y, 4.4); }
          factory(xb + 6, cy + 30, 0.6, 1, now); const nc = Math.min(6, 1 + Math.floor(t * 1.1)); for (let n = 0; n < nc; n++) crate(xb + 34 + (n % 2) * 12, cy + 30 - Math.floor(n / 2) * 12, 11);
        });
        fade(b, () => {
          ground(); dash([[200, 96], [200, G]], ink(0.25), 1.2, [2, 5]);
          ring(38, 78, 9, RED, 2); ring(228, 78, 9, TEAL, 2);
          // 左：等的是后面的人，等不来
          const gone = ramp(t, 10.4, 12);
          shade(56); person('ponzi', 56, G, { k: 0.85, nod: 0.3 * gone, h1: gone > 0.6 ? undefined : [32, -66 + Math.sin(now * 2) * 2] });
          for (let n = 0; n < 5; n++) fade((0.75 + 0.25 * Math.sin(now * 2.4 + n * 1.3)) * (1 - ramp(gone, n * 0.12, 0.5 + n * 0.12)) * ramp(t, 6.8 + n * 0.3, 7.4 + n * 0.3), () => ghost(108 + n * 18, G, 1.5));
          // 右：押一枚币，等的是以后做出来的东西；一部分慢慢成真，上面的还是虚线
          const bet = ramp(t, 7.4, 8.6), real = ramp(t, 9, 14);
          shade(238); person('banker', 238, G, { k: 0.85, h1: [lerp(16, 30, bet) - ramp(t, 8.6, 9.2) * 12, lerp(-54, -40, bet)] });
          box(258, G - 22, 24, 4, ink(0.5), 2); box(268, G - 18, 4, 18, ink(0.3));
          { const [x, y] = hop(254, G - 50, 270, G - 28, bet, 6); glow(x, y, 16, 0.5, '255,214,120'); coin(x, y, 5.6); }
          fade(0.4 + 0.45 * real, () => factory(322, G, 0.8, 1, now, real)); g.setLineDash([3, 3]); g.strokeStyle = ink(0.5 * (1 - real * 0.7)); g.lineWidth = 1; g.strokeRect(298, G - 34, 48, 34); g.setLineDash([]);
          for (let n = 0; n < 6; n++) { const x = 358 + (n % 2) * 13, y = G - Math.floor(n / 2) * 13, s = ramp(t, 9.4 + n * 1.1, 10.2 + n * 1.1); if (n < 4 && s > 0.02) fade(s, () => crate(x, y, 12)); if (n >= 4 || s < 0.98) fade((0.75 + 0.25 * Math.sin(now * 2.4 + n)) * (n < 4 ? 1 - s : 1), () => crate(x, y, 12, 1)); }
        });
      },
    },
    { // 四：举着标签喊，对面三句就驳倒；换成天平：欠条一边，真东西一边，看哪边涨得快
      dur: 17, still: 14.6, label: { zh: '喊「骗局」三句就被驳倒；该看的是欠条和真东西，哪一边涨得快。', en: 'Shout “scam” and three replies knock it down; watch instead whether the IOUs outgrow the real things.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.2, 6), b = ramp(t, 5.4, 6.2);
        fade(a, () => {
          ground(); const pops = [1.2, 2.2, 3.2].map((e) => ramp(t, e, e + 0.5)), dr = (pops[0] + pops[1] + pops[2]) / 3, fall = ramp(t, 3.8, 4.8);
          shade(112); person('a1', 112, G, { k: 0.95, h1: [24, lerp(-112, -46, fall) + Math.sin(now * 6) * 2 * (1 - dr)], nod: 0.25 * fall });
          tag(lerp(135, 168, fall), lerp(146, G - 4, fall * fall), 1.3, Math.PI / 2 + dr * 0.9 + fall * (Math.PI / 2 - 0.9));
          shade(296); person('a3', 296, G, { k: 0.95, face: -1, h1: [30, -72 + Math.sin(now * 2) * 2] });
          const pop = (m, x, y, f) => { if (m > 0.02) { limb([[262, 176], [x, y + 16]], ink(0.2 * m), 1); put(x, y, 0.6 + 0.4 * m, () => fade(m, f)); } };
          pop(pops[0], 208, 118, () => factory(0, 12, 0.5, 1, now));
          pop(pops[1], 252, 84, () => { ring(0, 0, 9, '#6f8fae', 4.4); for (let n = 0; n < 8; n++) { const q = n * TAU / 8 + now * 0.8; limb([[Math.cos(q) * 12, Math.sin(q) * 12], [Math.cos(q) * 15, Math.sin(q) * 15]], '#6f8fae', 3.6); } });
          pop(pops[2], 300, 102, () => { ring(0, 0, 12, ink(0.45), 1.4, [3, 3]); coin(Math.cos(now * 2) * 12, Math.sin(now * 2) * 12, 3.6); });
        });
        fade(b, () => {
          ground(); const E1 = [6.8, 7.8, 8.8, 9.8], E2 = [11, 11.8, 12.6, 13.4, 14.2, 15], ph = ramp(t, 10.4, 11);
          let wL = 0, wR = 0, nL = 0, nR = 0, n2 = 0;
          E1.forEach((e) => { const m = ramp(t, e + 0.8, e + 1); wL += m; wR += m; if (t >= e + 0.9) { nL++; nR++; } });
          E2.forEach((e) => { wL += 2 * ramp(t, e + 0.8, e + 1); n2 += ramp(t, e + 0.3, e + 0.8); if (t >= e + 0.9) nL += 2; });
          const th = Math.min(0.3, 0.028 * (wL - wR)) + Math.sin(now * 2) * 0.008, L = 90, Lx = 200 - L * Math.cos(th), Ly = 124 + L * Math.sin(th), Rx = 200 + L * Math.cos(th), Ry = 124 - L * Math.sin(th);
          shade(40); person('a1', 40, G, { k: 0.7, nod: -0.1, h1: [16, -52] }); shade(364); person('a3', 364, G, { k: 0.7, face: -1, nod: -0.1 });
          poly([[188, G + 3], [200, G - 26], [212, G + 3]], ink(0.3)); limb([[200, G - 20], [200, 112]], ink(0.55), 4); bank(200, 112, 0.45);
          limb([[Lx, Ly], [Rx, Ry]], ink(0.75), 3.4); oval(200, 124, 4.4, 4.4, '#e9b53f');
          for (const [x, y] of [[Lx, Ly], [Rx, Ry]]) { limb([[x - 28, y + 50], [x, y], [x + 28, y + 50]], ink(0.35), 1); box(x - 31, y + 50, 62, 4, ink(0.6), 2); }
          for (let n = 0; n < nL; n++) { const x = Lx + (n % 2 ? 1.6 : -1.6); box(x - 14, Ly + 47 - n * 3, 28, 2.6, '#efe7d2', 0.6); g.strokeStyle = ink(0.35); g.lineWidth = 0.6; g.strokeRect(x - 14, Ly + 47 - n * 3, 28, 2.6); } if (nL) oval(Lx + 8, Ly + 48.4 - (nL - 1) * 3, 1.6, 1, '#c2413c');
          for (let n = 0; n < nR; n++) crate(Rx - 19.5 + n * 13, Ry + 50, 12);
          // 上面两个去处：右边是工厂（变成真东西），左边是越吹越大的房价
          fade(lerp(1, 0.35, ph), () => factory(300, 76, 0.55, 1, now, 1 - ph));
          fade(lerp(0.4, 1, ph), () => { const s = 1 + 0.11 * n2, by = 70 + Math.sin(now * 1.6) * 1.5 * ph; put(100, by, s, () => { box(-11, -15, 22, 15, '#b0688a', 1); poly([[-14, -15], [0, -26], [14, -15]], '#8f5273'); box(-3, -8, 6, 8, '#f2c14e', 1); }); ring(100, by - 12 * s, 19 * s, `rgba(176,104,138,${0.4 + 0.4 * ph})`, 1.4, [3, 3]); });
          E1.forEach((e) => { const u = t - e; if (u < 0 || u > 0.9) return; if (u < 0.45) { const [x, y] = hop(204, 90, 296, 60, u / 0.45, 16); coin(x, y, 4.4); } else { const [x, y] = hop(300, 76, Rx, Ry + 44, (u - 0.45) / 0.45, 0); crate(x, y, 12); } if (u > 0.2) { const k = (u - 0.2) / 0.7, [x, y] = hop(196, 96, Lx, Ly + 40 - nL * 3, k, 30); sheet(x, y, 0.8, k * 5); } });
          E2.forEach((e) => { const u = t - e; if (u < 0 || u > 0.9) return; if (u < 0.45) { const [x, y] = hop(196, 90, 104, 60, u / 0.45, 16); coin(x, y, 4.4); } if (u > 0.2) { const k = (u - 0.2) / 0.7; for (const o of [0, 1]) { const [x, y] = hop(196 - o * 12, 96, Lx + o * 6, Ly + 40 - nL * 3, k, 30 + o * 14); sheet(x, y, 0.8, k * 5 + o); } } });
        });
      },
    },
    { // 五：标签一贴，两边背过身；撕下来，拆成三块一块块对；底下是一段还没砌实的台阶
      dur: 16, still: 14.4, label: { zh: '撕下标签，拆成三块一块块对；底下是一个假设：未来会做出更多。', en: 'Peel the label, take it apart piece by piece; underneath sits one assumption: the future will make more.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.8, 5.6), b = ramp(t, 5, 5.8) * (1 - ramp(t, 10.4, 11.2)), c = ramp(t, 10.6, 11.4);
        const PC = ['#8c9bb8', '#9c90ba', '#7f9fb0'];
        const pieces = (sep, lit) => PC.forEach((col, i) => {
          const x = 200 + (i - 1) * (40 + sep * 18);
          box(x - 20, G - 102, 40, 102, col, 3); if (sep < 0.5) fade(1 - sep * 2, () => { if (i) limb([[x - 20, G - 98], [x - 20, G - 4]], ink(0.25), 1); });
          fade(ramp(sep, 0.4, 1), () => {
            box(x - 15, G - 70, 30, 40, 'rgba(20,24,36,.28)', 3);
            if (i === 0) { const u = mod(now * 0.7); mini(x - 9, G - 36, 0.9, '#e9c46a'); mini(x + 9, G - 36, 0.9, '#b0688a'); coin(lerp(x - 9, x + 9, u), G - 56 - Math.sin(Math.PI * u) * 6, 2.6); }
            if (i === 1) { crate(x - 5, G - 36, 11); crate(x + 6, G - 36, 11); crate(x, G - 47, 11); }
            if (i === 2) { ring(x, G - 50, 10, 'rgba(240,236,228,.7)', 1.2, [2, 2]); coin(x + Math.cos(now * 2) * 10, G - 50 + Math.sin(now * 2) * 10, 2.8); }
          });
          const m = cl(lit - i); if (m > 0.02) { const r = m * (0.8 + 0.2 * Math.sin(now * 5 + i)), [rgb, gl] = i ? GREEN : AMBER; glow(x, G - 116, 22, 0.7 * r, gl); oval(x, G - 116, 6, 6, mix([150, 150, 160], rgb, r)); }
        });
        fade(a, () => {
          ground(); const slap = ramp(t, 0.7, 1.2), turn = t > 1.7;
          shade(82); person('a2', 82, G, { k: 0.9, face: turn ? -1 : 1, h1: turn ? [12, -58] : [26, -70], h2: turn ? [8, -54] : undefined, nod: turn ? 0.1 : 0 });
          shade(318); person('a4', 318, G, { k: 0.9, face: turn ? 1 : -1, h1: turn ? [26, -96 + Math.sin(now * 3) * 3] : [26, -70] });
          pieces(0, 0);
          if (slap > 0.02) { glow(196, 196, 70, 0.3 * slap * (1 - ramp(t, 1.2, 2.4)), '255,90,60'); tag(232, 198 + Math.sin(now * 1.4) * 1, lerp(4, 2.6, slap), -0.16); }
        });
        fade(b, () => {
          ground(); const peel = ramp(t, 5.8, 7), sep = ramp(t, 6.8, 8), lit = ramp(t, 7.9, 8.4) + ramp(t, 8.5, 9) + ramp(t, 9.1, 9.6);
          shade(64); person('a2', 64, G, { k: 0.9, lean: 0.12 * sep, h1: [30, -72 + Math.sin(now * 2) * 2] });
          pieces(sep, lit);
          tag(lerp(232, 344, peel), lerp(198, G - 9, peel * peel) - Math.sin(Math.PI * peel) * 50, lerp(2.6, 1.4, peel), lerp(-0.16, 0.06, peel) + Math.sin(Math.PI * peel) * 1.4);
        });
        fade(c, () => {
          const X = (i) => 20 + i * 72, Y = (i) => G - 16 - i * 34;
          for (let i = 0; i < 2; i++) { box(X(i), Y(i), 72, G + 3 - Y(i), ink(i % 2 ? 0.1 : 0.15)); box(X(i), Y(i), 72, 3, ink(0.3)); }
          person('a2', 42, Y(0) + 2, { k: 0.65, h1: [24, -84 + Math.sin(now * 2) * 2], nod: -0.2 }); crate(78, Y(0), 14);
          PC.forEach((col, n) => box(X(1) + 9 + n * 19, Y(1) - 36, 17, 36, col, 2)); { const y = Y(1) - 50 + Math.sin(now * 2) * 2; glow(X(1) + 36, y, 24, 0.5, '255,214,120'); coin(X(1) + 36, y, 9); }
          // 往上三级还是虚线：人 5、3、1 越来越少，木箱 2、3、4 要越来越多，最上面靠一只机械臂在摆
          for (let i = 2; i < 5; i++) fade((0.8 + 0.2 * Math.sin(now * 1.6 - i * 1.2)) * ramp(t, 11.2 + (i - 2) * 0.8, 12 + (i - 2) * 0.8), () => {
            dash([[X(i), Y(i - 1)], [X(i), Y(i)], [X(i) + 72, Y(i)], ...(i === 4 ? [[X(i) + 72, G + 3]] : [])], ink(0.8), 1.6, [5, 4]);
            const np = 9 - i * 2; for (let n = 0; n < np; n++) ghost(X(i) + 8 + n * 10.8, Y(i), 1.6);
            const u = 0.5 + 0.5 * Math.sin(now * 1.8), cx = X(i) + 63, top = i === 4 ? i - 1 : i;
            for (let n = 0; n < top; n++) crate(cx, Y(i) - n * 13, 13, 1);
            if (i === 4) {
              const bx = X(4) + 30, ex = bx - 3, ey = Y(4) - 46 + u * 5, hy = Y(4) - 39 - 17 - (1 - u) * 16;
              box(bx - 10, Y(4) - 9, 20, 9, '#6f8fae', 2); limb([[bx, Y(4) - 9], [ex, ey], [cx, hy - 6], [cx, hy]], '#6f8fae', 6); oval(ex, ey, 4.4, 4.4, '#55627e'); oval(bx, Y(4) - 9, 4, 4, '#55627e');
              limb([[cx - 8, hy + 5], [cx - 8, hy], [cx + 8, hy], [cx + 8, hy + 5]], '#55627e', 2.6); crate(cx, hy + 17, 13); 
            }
          });
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
