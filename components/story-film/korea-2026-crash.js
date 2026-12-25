// 《「疯牛」撞墙：韩国股市 2026》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是两样东西：红色的牛（价格）和装着芯片的木箱（真实的生意）。箱子一直稳稳地走，牛先跑远、撞墙、再跌到箱子下面。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, suit } from './props.js';

const RED = '#d2493f', RED2 = '#a8362f', GOLD = '#e9b53f', WOOD = '#c9975a', WOOD2 = '#8a5f45', CHIP = '#3f8a68', CHIP2 = '#7cc49d', STEEL = '#6b7a8f', SLATE = '#55627e';
const lin = (t, a, b) => cl((t - a) / (b - a));

// 第四节的两条线：V 是生意（慢慢往上），P 是价格（先远远在上，再跌到下面）
const V = (u) => 196 - 22 * u;
const P = (u) => { const w = Math.sin(u * 46) * 2.6; if (u < 0.6) return V(u) - 118 * Math.pow(u / 0.6, 1.6) + w; if (u < 0.8) return lerp(V(u) - 118, V(u) + 36, Math.pow(lin(u, 0.6, 0.8), 0.85)) + w; return V(u) + 36 - 8 * ramp(u, 0.8, 1) + w; };
const UC = (() => { for (let u = 0.6; u < 0.8; u += 0.002) if (P(u) > V(u)) return u; return 0.75; })();

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, lender: suit('#55627e', '#444f66', '#e9b53f'), b1: plain('#c99a72', '#1c1a1f', '#7fae8f', '#6a9479', '#5a677a', '#485362') }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin, bill, padlock, car, palm, stairs } = props(K, S);

  const dash = (p, c, w, d = [4, 4]) => { g.setLineDash(d); limb(p, c, w); g.setLineDash([]); };
  /** 一条线画到 u1 为止；f(u) 返回 [x, y] */
  const path = (f, u1, c, w, u0 = 0, n = 60) => { if (u1 - u0 < 0.004) return; const m = Math.max(2, Math.ceil(n * (u1 - u0))), p = []; for (let i = 0; i <= m; i++) p.push(f(lerp(u0, u1, i / m))); limb(p, c, w); };
  /** 牛：(x, y) 是蹄子踩的地方；run 是跑的相位（null 站着） */
  const bull = (x, y, k, { run = null, face = 1, rot = 0, a = 1, c = RED, d = RED2, now = 0, head = 0 } = {}) => fade(a, () => put(x, y, k, () => {
    const mv = run === null ? 0 : 1, ph = run ?? 0, bob = mv * Math.abs(Math.sin(ph)) * 2;
    const leg = (hx, o, col) => { const s = Math.sin(ph + o) * 13 * mv, up = Math.max(0, Math.cos(ph + o)) * 6 * mv; limb([[hx, -26 - bob], [hx + s * 0.3 + 2, -13 - up * 0.5], [hx + s, -up]], col, 6); };
    leg(-21, 0.6, d); leg(15, 2.2, d);
    limb([[-38, -44 - bob], [-49, -47 - bob + Math.sin(now * 6) * 3], [-53, -36 - bob]], d, 3); oval(-53, -34 - bob, 3, 4, d);
    oval(-2, -37 - bob, 32, 16, c); oval(-24, -38 - bob, 15, 15, c); oval(15, -43 - bob, 19, 17, c);
    leg(-27, 3.7, c); leg(21, 5.3, c);
    put(26, -45 - bob, 1, () => { limb([[0, 0], [12, 8]], c, 16); oval(14, 11, 11, 9.5, c, 0.5); oval(21, 17, 6.5, 5.5, d, 0.4); oval(5, 1, 5, 2.6, d, -0.5); g.beginPath(); g.moveTo(11, 3); g.quadraticCurveTo(14, -10, 25, -8); g.strokeStyle = GOLD; g.lineWidth = 3.4; g.lineCap = 'round'; g.stroke(); }, head);
  }, rot, face));
  const chip = (x, y, s, c = CHIP, c2 = CHIP2) => { for (let i = -1; i <= 1; i++) { box(x - s * 1.3, y + i * s * 0.56 - s * 0.1, s * 2.6, s * 0.2, GOLD); box(x + i * s * 0.56 - s * 0.1, y - s * 1.3, s * 0.2, s * 2.6, GOLD); } box(x - s, y - s, s * 2, s * 2, c, s * 0.2); box(x - s * 0.5, y - s * 0.5, s, s, c2, s * 0.12); };
  /** 木箱：(x, y) 是底边中点，正面印一块芯片 */
  const crate = (x, y, w, h = w * 0.62) => { box(x - w / 2, y - h, w, h, WOOD, 2); box(x - w / 2, y - h, w, h * 0.16, WOOD2, 2); box(x - w / 2, y - h * 0.16, w, h * 0.16, WOOD2, 2); chip(x, y - h / 2, h * 0.17); };
  const cart = (x, y, k, now) => put(x, y, k, () => { crate(0, -6, 30, 20); for (const u of [-9, 9]) { oval(u, -4, 4.6, 4.6, SLATE); limb([[u, -4], [u + Math.cos(now * 3) * 3.4, -4 + Math.sin(now * 3) * 3.4]], '#c3c9d4', 1.2); } });
  /** 一叠币；tag = 1 是借来的（红边、挂一张红签） */
  const pile = (x, y, n, tag = 0, r = 7) => { for (let i = 0; i < n; i++) { oval(x, y - i * 4, r, r * 0.4, tag ? RED2 : '#b97a1e'); oval(x, y - i * 4 - 1.4, r, r * 0.37, i % 2 ? '#f4c653' : '#eeb942'); } if (tag === 1 && n > 0) { limb([[x + r, y - n * 2], [x + r + 3, y - n * 2 + 2]], RED, 1); box(x + r + 1.5, y - n * 2 + 1, 4, 6.4, RED, 1); } };

  /** 码头：n 是已经装上船的箱数（0 到 6，可以是小数，小数部分是吊在半空的那一箱） */
  const dock = (n, now, who = true) => {
    ground(30, 192); for (let i = 0; i < 2; i++) path((u) => [198 + 180 * u, 255 + i * 4.5 + Math.sin(u * 22 + now * 2 + i) * 1.3], 1, ink(0.3), 1.2, 0, 30);
    poly([[200, 216], [378, 216], [360, 251], [212, 251]], SLATE); box(202, 216, 174, 4, '#8c9bb8'); box(338, 190, 30, 26, '#8c9bb8', 2); box(343, 196, 20, 7, '#d6e8f0', 1); box(350, 176, 10, 14, RED, 1);
    limb([[160, G], [160, 82]], ink(0.55), 4); limb([[138, 92], [312, 92]], ink(0.55), 3); limb([[160, 82], [250, 92]], ink(0.35), 1.2); limb([[160, 82], [138, 92]], ink(0.35), 1.2);
    dash([[224, 169], [306, 169]], ink(0.5), 1.2, [3, 3]); limb([[224, 165], [224, 173]], ink(0.5), 1.2); limb([[306, 165], [306, 173]], ink(0.5), 1.2);
    const done = Math.min(6, Math.floor(n)), f = n - done, slot = (i) => [246 + (i % 2) * 38, 216 - (i >> 1) * 23];
    for (let i = 0; i < done; i++) crate(...slot(i), 36, 22);
    const left = 6 - done - (f > 0.02 ? 1 : 0); for (let j = 0; j < Math.min(2, left); j++) crate(118, G - j * 23, 36, 22);
    let tx = 118; if (done < 6 && f > 0.02) { const [sx, sy] = slot(done), e = ramp(f, 0.12, 0.88), x = lerp(118, sx, e), y = Math.max(126, lerp(G - Math.min(2, left) * 23, sy, e) - Math.sin(Math.PI * f) * 110); tx = x; limb([[x, 92], [x, y - 22]], ink(0.6), 1.2); crate(x, y, 36, 22); }
    box(tx - 6, 88, 12, 8, STEEL, 2);
    if (n >= 5) { const w = Math.sin(now * 5) * 2; glow(265, 150, 60, 0.3, '255,214,120'); limb([[312, 170], [312, 138]], ink(0.6), 1.4); poly([[312, 138], [330 + w, 143], [312, 149]], GOLD); }
    if (who) { shade(66); person('clerk', 66, G, { k: 0.8, h1: [24, -84 + Math.sin(now * 3) * 4] }); }
  };
  /** 一个月里的价格：先在高处，再一路跌下来；牛跟着线头滑下去 */
  const fallF = (u) => [64 + 280 * u, u < 0.4 ? 92 - 15 * u + Math.sin(u * 50) * 2 : u < 0.9 ? lerp(86, 174, lin(u, 0.4, 0.9) + 0.05 * Math.sin(lin(u, 0.4, 0.9) * TAU * 4)) + Math.sin(u * 50) * 2 * (1 - lin(u, 0.4, 0.5)) : 174 - 6 * Math.sin(lin(u, 0.9, 1) * 2.4)];
  const fallChart = (u, now, k = 0.5) => {
    limb([[60, 64], [60, 206], [352, 206]], ink(0.3), 1.4); for (let i = 0; i < 4; i++) limb([[56, 86 + i * 30], [60, 86 + i * 30]], ink(0.3), 1.2);
    const [x, y] = fallF(u); if (u > 0.4) { dash([[fallF(0.4)[0], 86], [x + 16, 86]], ink(0.35), 1.2); limb([[x + 16, 86], [x + 16, y]], ink(0.4), 1.4); limb([[x + 12, 86], [x + 20, 86]], ink(0.4), 1.4); limb([[x + 12, y], [x + 20, y]], ink(0.4), 1.4); }
    path(fallF, u, RED, 3); const down = lin(u, 0.4, 0.5) * (1 - lin(u, 0.9, 1));
    bull(x - 6, y - 2, k, { run: now * (4 + down * 8), rot: 0.55 * down, now, head: 0.3 * down });
  };
  const calendar = (x, y, p) => { box(x, y, 64, 56, '#f4efe6', 4); limb([[x + 2, y], [x + 62, y], [x + 64, y + 2], [x + 64, y + 54], [x + 62, y + 56], [x + 2, y + 56], [x, y + 54], [x, y + 2], [x + 2, y]], ink(0.3), 1); box(x, y, 64, 12, RED, 4); for (const u of [16, 48]) oval(x + u, y + 1, 2.4, 3.6, '#8c9bb8'); for (let i = 0; i < 31; i++) box(x + 5 + (i % 7) * 8, y + 17 + Math.floor(i / 7) * 7.4, 5.6, 5, i < p * 31 ? SLATE : 'rgba(85,98,126,0.22)', 1); };

  return [
    { // 一：同一个月，货装到新高，价格却跌得最凶
      dur: 16, still: 14.6, label: { zh: '同一个月：装船出口的货堆过了旧纪录，股价却跌出史上最大的单月跌幅。', en: 'Same month: export crates stack past the old record while share prices take their biggest monthly fall.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.2, 5.9), b = ramp(t, 5.3, 6) * (1 - ramp(t, 10.2, 10.9)), c = ramp(t, 10.3, 11);
        fade(a, () => dock(lin(t, 0.5, 4.9) * 6, now));
        fade(b, () => fallChart(lin(t, 6, 9.8), now));
        fade(c, () => {
          const p = lin(t, 11, 14.6);
          calendar(168, 24, p); dash([[180, 84], [112, 142]], ink(0.35), 1.2); dash([[220, 84], [290, 142]], ink(0.35), 1.2);
          put(-92, 92, 0.62, () => dock(lerp(2.5, 6, p), now, false)); put(182, 112, 0.56, () => fallChart(lerp(0.3, 1, p), now, 0.62));
        });
      },
    },
    { // 二：钱涌向两家芯片厂；牛一路冲，半年近乎翻倍；有人借钱加码
      dur: 16, still: 14.4, label: { zh: '全世界的钱涌向两家芯片厂，指数半年近乎翻倍；很多人还借了钱加码。', en: 'The world’s money pours into two chipmakers, the index nearly doubles in six months, and many borrow to add more.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.6, 5.3), b = ramp(t, 4.7, 5.4) * (1 - ramp(t, 10.3, 11)), c = ramp(t, 10.4, 11.1);
        fade(a, () => {
          const grow = ramp(t, 0.4, 4.4);
          glow(200, 150, 80 + 40 * grow, 0.35 * grow, '255,214,120');
          for (let n = 0; n < 24; n++) { const u = mod(now * 0.4 + n / 24 + (n % 3) * 0.11), th = n * 2.4 + 0.5, x = lerp(200 + Math.cos(th) * 185, 200 + Math.cos(th) * 34, u), y = lerp(150 + Math.sin(th) * 125, 150 + Math.sin(th) * 20, u); fade(Math.min(1, u * 5, (1 - u) * 6), () => (n % 3 ? bill(x, y, 0.8, th) : coin(x, y, 4.2))); }
          const s = 20 + 5 * grow + Math.sin(now * 3) * 0.6; chip(170, 150, s); chip(232, 150, s, '#3f7fb0', '#86bfe6');
        });
        fade(b, () => {
          ground(30, 370); const u = lin(t, 5.6, 9.8), f = (q) => [60 + 270 * q, 192 - 60 * Math.pow(q, 1.2) - Math.sin(q * 20) * 2.4], [x, y] = f(u);
          box(40, 192, 9, 60, ink(0.4), 2); dash([[49, 192], [352, 192]], ink(0.22), 1); dash([[60, 172], [340, 172]], ink(0.35), 1.2, [2, 4]);
          fade(ramp(u, 0.86, 1), () => { box(344, 192, 9, 60, ink(0.4), 2); box(344, 130, 9, 60, RED, 2); glow(348, 132, 30, 0.5, '255,170,90'); });
          glow(x, 172, 26, 0.6 * Math.sin(Math.PI * lin(u, 0.2, 0.42)), '255,214,120');
          path(f, u, RED, 3); bull(x - 8, y - 1, 0.62, { run: now * 11, rot: -0.24, now });
          for (let n = 0; n < 7; n++) { const mx = x - 34 - n * 24, al = lin(mx, 22, 44); fade(al, () => { const hop = Math.abs(Math.sin(now * 8 + n)) * 3; mini(mx, G - hop, 1.7, ['#e9c46a', '#6f8fae', '#b0688a', '#7fae8f'][n % 4]); bill(mx + 3, G - 40 - hop, 0.62, 0.2); }); }
        });
        fade(c, () => {
          ground(30, 370); const u = lin(t, 10.6, 16.4), f = (q) => [50 + 300 * q, 104 - 52 * q - Math.sin(q * 22) * 2.2], [x, y] = f(u);
          path(f, u, RED, 2.6); bull(x - 6, y - 1, 0.42, { run: now * 11, rot: -0.2, now });
          const come = ramp(t, 11.3, 12.7), set = ramp(t, 12.5, 13), gain = lin(t, 13.1, 15.6);
          shade(62); person('a1', 62, G, { k: 0.8, h1: [20, -78] }); pile(92, G - 1, 3); pile(110, G - 1, Math.floor(gain * 3.01));
          shade(178); person('a2', 178, G, { k: 0.8, h1: [22, -80 + Math.sin(now * 4) * 2] }); pile(208, G - 1, 3); pile(226, G - 1, Math.floor(gain * 12.01));
          const lx = lerp(352, 300, come); shade(lx); person('lender', lx, G, { k: 0.8, face: -1, step: come > 0.02 && come < 0.98 ? now * 7 : null, h1: [28, lerp(-46, -22, set)], h2: [24, lerp(-44, -20, set)] });
          pile(lx - 40, lerp(G - 30, G - 1, set), 9, 1);
          for (const [px, r] of [[110, 1], [226, 4]]) if (gain > 0 && gain < 1) { const q = mod(t * r * 1.2); coin(px, lerp(y + 30, G - 30, q), 3, Math.min(1, q * 4, (1 - q) * 4)); }
        });
      },
    },
    { // 三：撞墙；熔断一次次跳；追缴 → 强卖 → 更低
      dur: 17, still: 13.6, label: { zh: '牛撞了墙，熔断一次次跳闸；借钱的人被追缴，强制卖出又把价格砸得更低。', en: 'The bull hits the wall and breakers keep tripping; margin calls force sales, and each sale pushes the price lower.' },
      draw(t, now) {
        const a = 1 - ramp(t, 2.9, 3.6), b = ramp(t, 3, 3.7) * (1 - ramp(t, 7.2, 7.9)), c = ramp(t, 7.3, 8);
        fade(a, () => {
          ground(30, 340); const hit = 2.3, run = Math.pow(lin(t, 0.4, hit), 1.2), back = t > hit ? 1 - Math.exp(-(t - hit) * 5) : 0, bx = lerp(76, 250, run) - 26 * back, sh = t > hit ? Math.sin((t - hit) * 44) * 3 * Math.exp(-(t - hit) * 5) : 0;
          put(sh, 0, 1, () => { box(302, 92, 28, 160, '#8c9bb8', 2); for (let r = 0; r < 11; r++) { limb([[302, 106 + r * 14], [330, 106 + r * 14]], ink(0.35), 1); limb([[r % 2 ? 311 : 321, 92 + r * 14], [r % 2 ? 311 : 321, 106 + r * 14]], ink(0.35), 1); } });
          for (let i = 0; i < 2; i++) { const px = bx - 78 - i * 40; fade(lin(px, 18, 40), () => { shade(px); person(i ? 'a3' : 'a1', px, G, { k: 0.72, step: t < hit ? now * 8 + i * 2 : null, nod: 0.3 * back, h1: t < hit ? [24, -60] : undefined }); }); }
          shade(bx, 34); bull(bx, G, 0.9, { run: t < hit ? now * 13 : null, rot: -0.2 * back * Math.exp(-Math.max(0, t - hit - 0.3) * 3), head: 0.5 * back, now });
          if (t > hit) { const e = Math.exp(-(t - hit) * 3); for (let n = 0; n < 7; n++) { const th = Math.PI * (0.62 + n * 0.13), r0 = 10 + (1 - e) * 14; limb([[298 + Math.cos(th) * r0, 204 + Math.sin(th) * r0], [298 + Math.cos(th) * (r0 + 9), 204 + Math.sin(th) * (r0 + 9)]], `rgba(233,181,63,${e})`, 2); } }
        });
        fade(b, () => {
          limb([[40, 60], [40, 222], [272, 222]], ink(0.3), 1.4); const u = lin(t, 3.8, 6.9);
          const rise = (q) => [50 + 100 * q, 190 - 106 * Math.pow(q, 1.15) + Math.sin(q * 30) * 2], fall = (q) => [150 + 110 * q, 84 + 55 * (0.33 * ramp(q, 0.02, 0.1) + 0.67 * cl(lin(q, 0.12, 1) + 0.06 * Math.sin(q * 40) * lin(q, 0.12, 0.3))) + Math.sin(q * 60) * 1.2 * (1 - lin(q, 0, 0.05))];
          g.globalAlpha *= 0.5; path(rise, 1, RED, 2.6); g.globalAlpha /= 0.5; dash([[150, 84], [262, 84]], ink(0.3), 1.2); path(fall, u, RED, 3.2);
          const [x, y] = fall(u); bull(x - 4, y - 1, 0.46, { run: now * 6, rot: 0.5, head: 0.4, now });
          const k7 = lin(t, 3.9, 6.8) * 7.001, n7 = Math.floor(k7), trip = n7 < 7 && k7 - n7 < 0.55 && t > 3.9;
          limb([[272, 150], [292, 150]], ink(0.4), 2); box(292, 96, 72, 112, STEEL, 5); box(322, 108, 12, 46, '#28324a', 3); oval(328, trip ? 146 : 116, 7, 7, trip ? RED : '#d9d2c4');
          for (let i = 0; i < 7; i++) { const lx = i < 4 ? 304 + i * 16 : 312 + (i - 4) * 16, ly = i < 4 ? 172 : 190, on = i < n7 || (i === n7 && trip); if (on) glow(lx, ly, 14, 0.7, '255,84,60'); oval(lx, ly, 4.4, 4.4, on ? '#ff5a40' : '#28324a'); }
        });
        fade(c, () => {
          ground(70, 374); const T = (i) => 8.7 + i * 0.66, SOLD = [2, 5, 8], C = ['#e9c46a', '#6f8fae', '#b0688a', '#7fae8f', '#d9d2c4'];
          let L = 0.86 - 0.5 * lin(t, 8.4, 15.2); for (const i of SOLD) L -= 0.06 * ramp(t, T(i) + 0.9, T(i) + 1.2);
          const ly = 213 - 144 * L;
          box(30, 64, 22, 152, ink(0.08), 4); box(33, ly, 16, 213 - ly, RED, 3); limb([[30, 64], [30, 216], [52, 216], [52, 64]], ink(0.6), 2);
          dash([[52, ly], [372, ly]], 'rgba(210,73,63,0.6)', 1.4); bull(42, ly, 0.3, { now, head: 0.4 });
          for (let i = 0; i < 10; i++) {
            const x = 86 + i * 30, lit = t > T(i), sold = SOLD.includes(i), q = sold ? lin(t, T(i) + 0.3, T(i) + 0.95) : 0, gone = q > 0.02;
            if (lit) glow(x, G - 50, 13, 0.5 + 0.3 * Math.sin(now * 9 + i), '255,84,60'); oval(x, G - 50, 3.4, 3.4, lit ? '#ff5a40' : ink(0.3));
            mini(x, G, 1.9, gone ? ink(0.3) : C[i % 5], gone ? ink(0.3) : undefined);
            if (!gone) { const add = lit && !sold && t > T(i) + 0.5 ? 1 : 0; pile(x + 13, G - 1, 2 + add, 0, 5); pile(x + 13, G - 9 - add * 4, 3, 2, 5); if (lit && !sold && t < T(i) + 0.5) coin(x + 13, lerp(G - 40, G - 22, lin(t, T(i), T(i) + 0.5)), 3); }
            else if (q < 1) pile(lerp(x + 13, 41, q), lerp(G - 10, ly - 6, q) - Math.sin(Math.PI * q) * 50, 4, 2, 5);
          }
        });
      },
    },
    { // 四：生意一箱一箱稳稳地出；价格先远远在上面，再跌到下面
      dur: 17, still: 15.2, label: { zh: '生意一箱一箱稳稳地走；价格先远远跑在它上面，再狠狠跌到它下面。', en: 'The business moves crate by steady crate; the price first runs far above it, then drops well below.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.4, 6.1), b = ramp(t, 5.5, 6.2);
        fade(a, () => {
          ground(24, 376); shade(214); person('clerk', 214, G, { k: 0.82, face: -1, h1: [22, -62 + Math.sin(now * 4) * 2], h2: [14, -60] });
          box(34, 150, 58, 102, STEEL, 4); box(42, 160, 42, 20, '#28324a', 3); glow(52, 170, 12, 0.5 + 0.4 * Math.sin(now * 4), '120,220,160'); oval(52, 170, 3, 3, '#7cdc9f'); { const r = now * 1.5; oval(72, 216, 13, 13, SLATE); for (let n = 0; n < 6; n++) limb([[72, 216], [72 + Math.cos(r + n * TAU / 6) * 15, 216 + Math.sin(r + n * TAU / 6) * 15]], SLATE, 4); oval(72, 216, 4, 4, '#c3c9d4'); }
          box(92, 196, 204, 8, SLATE, 4); for (let n = 0; n < 9; n++) limb([[100 + mod(now * 26 + n * 22.6, 204) * 0.94, 197.5], [100 + mod(now * 26 + n * 22.6, 204) * 0.94, 202.5]], '#c3c9d4', 1.4); for (const x of [104, 284]) limb([[x, 204], [x, G]], SLATE, 4);
          for (let n = 0; n < 5; n++) { const s = mod(now * 26 + n * 44, 220), x = 92 + s, drop = lin(s, 204, 220); chip(x, 187 + drop * 22, 6.4); }
          box(296, 214, 40, 38, WOOD, 2); box(296, 214, 40, 6, WOOD2, 2); box(300, 208, 32, 8, '#28324a', 2);
          const n = 1 + Math.floor(t / 1.8), f = lin(mod(t, 1.8), 0, 0.5); for (let i = 0; i < Math.min(n, 4); i++) crate(358, G - i * 24 - (i === n - 1 ? (1 - f) * 14 : 0), 36, 23);
        });
        fade(b, () => {
          limb([[40, 44], [40, 240], [364, 240]], ink(0.3), 1.4); const u = lin(t, 6.4, 14.6), X = (q) => 44 + 306 * q, pf = (q) => [X(q), P(q)], vf = (q) => [X(q), V(q)];
          const region = (u0, u1, c) => { if (u1 - u0 < 0.01) return; const p = []; for (let i = 0; i <= 40; i++) p.push(pf(lerp(u0, u1, i / 40))); for (let i = 40; i >= 0; i--) p.push(vf(lerp(u0, u1, i / 40))); poly(p, c); };
          region(0, Math.min(u, UC), 'rgba(210,73,63,0.2)'); region(UC, u, 'rgba(90,130,190,0.28)');
          const pop = 1 - ramp(u, 0.62, 0.72); if (u > 0.2 && pop > 0.02) for (let n = 0; n < 7; n++) { const q = 0.2 + n * 0.062; if (q > u) break; const m = mod(now * 0.3 + n * 0.37), by = lerp(V(q) - 6, P(q) + 8, m); g.beginPath(); g.arc(X(q), by, 2.4 + (n % 3), 0, TAU); g.strokeStyle = `rgba(210,73,63,${0.7 * pop * Math.sin(Math.PI * m)})`; g.lineWidth = 1.2; g.stroke(); }
          path(vf, u, CHIP, 3); path(pf, u, RED, 3, 0, 110);
          const [vx, vy] = vf(u), [px, py] = pf(u), rot = cl(Math.atan2(P(Math.min(1, u + 0.012)) - P(Math.max(0, u - 0.012)), 306 * 0.024), -0.8, 1);
          dash([[vx, vy - 14], [px, py]], ink(0.45), 1.2, [2, 3]); cart(vx, vy, 0.8, now); bull(px - 5, py - 1, 0.42, { run: now * (u < 1 ? 11 : 3), rot, head: rot > 0.3 ? 0.4 : 0, now });
        });
      },
    },
    { // 五：假的开箱是空的；真的货还在，价格照样崩；币一级级往上传，最后一个人没人接
      dur: 17, still: 6.4, label: { zh: '假的一开箱是空的；真的货还在，价格照样吹高再崩。别做最后接棒的人。', en: 'The fake crate opens empty; the real one still holds goods, yet its price inflates and crashes too. Don’t hold the last baton.' },
      draw(t, now) {
        const a = 1 - ramp(t, 7.2, 7.9), b = ramp(t, 7.3, 8);
        fade(a, () => {
          ground(24, 376); const up = lin(t, 0.5, 3), open = ramp(t, 3.3, 4.4), crash = lin(t, 4.9, 6.1);
          [106, 294].forEach((x, i) => {
            const f = (q) => [x - 44 + 58 * q, 150 - 76 * Math.pow(q, 1.3) + Math.sin(q * 24) * 2], f2 = (q) => [x + 14 + 30 * q, 74 + 62 * Math.pow(q, 0.8) + Math.sin(q * 20) * 1.6];
            box(x - 40, G - 62, 80, 62, ink(0.1), 2);
            if (i) { glow(x, G - 30, 50, 0.35 * open, '120,220,160'); for (let n = 0; n < 6; n++) chip(x - 24 + (n % 3) * 24, G - 44 + Math.floor(n / 3) * 26 + Math.sin(now * 2 + n) * 0.8, 6.6); }
            else { dash([[x - 34, G - 56], [x + 34, G - 56], [x + 34, G - 6], [x - 34, G - 6], [x - 34, G - 56]], ink(0.35), 1, [3, 4]); limb([[x - 40, G - 62], [x - 22, G - 44], [x - 40, G - 30]], ink(0.3), 0.8); limb([[x - 34, G - 56], [x - 26, G - 40]], ink(0.3), 0.8); for (let n = 0; n < 4; n++) oval(x - 14 + n * 12 + Math.sin(now + n) * 3, G - 28 + Math.cos(now * 0.7 + n) * 8, 1.1, 1.1, ink(0.5)); }
            fade(1 - open, () => { box(x - 40, G - 62, 80, 62, WOOD, 2); box(x - 40, G - 62, 80, 9, WOOD2, 2); box(x - 40, G - 9, 80, 9, WOOD2, 2); limb([[x - 14, G - 53], [x - 14, G - 9]], WOOD2, 2); limb([[x + 14, G - 53], [x + 14, G - 9]], WOOD2, 2); });
            limb([[x - 40, G - 62], [x - 40, G], [x + 40, G], [x + 40, G - 62]], WOOD2, 3); fade(1 - open, () => box(x - 42, G - 70 - open * 16, 84, 6, WOOD2, 2));
            fade(i ? 1 : 1 - 0.55 * open, () => { path(f, up, RED, 3, 0, 30); if (i && crash > 0) path(f2, crash, RED, 3, 0, 30); const [bx, by] = i && crash > 0 ? f2(crash) : f(up); bull(bx - 4, by - 1, 0.34, { run: now * (up < 1 || (i && crash > 0 && crash < 1) ? 11 : 3), rot: i && crash > 0 ? 0.6 : -0.4, now }); });
            for (let n = 0; n < 3; n++) { const mx = x + (n - 1) * 62 + (n === 1 ? 52 : 0) * 0, side = n === 0 ? -1 : n === 2 ? 1 : 0; if (!side) continue; const px = x + side * lerp(74, 54, up), hop = up < 1 ? Math.abs(Math.sin(now * 8 + n + i)) * 3 : 0; mini(px, G - hop, 1.7, ['#e9c46a', '#6f8fae', '#b0688a'][(n + i) % 3]); bill(px + 2, G - 40 - hop, 0.6, 0.2); }
          });
        });
        const dropAt = 12.9; stairs(lin(t, 8.1, 12.6) * 4, t > dropAt ? 1 : 0, t - dropAt, now, b);
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
