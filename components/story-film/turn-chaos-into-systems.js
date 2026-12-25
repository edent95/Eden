// 《把混乱变成系统》旁边那条片子：四节四段，连着演，没有背景。
// 贯穿全片的是那一叠纸条（进来的事）：先是一烧再烧，再是缠在三个环里，然后进了一只把复杂关在里面的箱子，最后落进一个人的收件盒。不写字。
// 三个环的颜色全片不变：橙 = 输入，青 = 判断，紫 = 行动；绿色的纸条 = 处理完的。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, suit } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, me: LOOKS.randy }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin, bill, padlock, car, palm, stairs } = props(K, S);

  const C3 = ['#e58a3c', '#3fa7a0', '#9a6fc4'], PAPER = '#efc15a', DONE = '#6fb37f', GREY = '#9b9ba3';
  const bump = (u, a, b, c, d) => ramp(u, a, b) * (1 - ramp(u, c, d));
  /** 一张纸条：进来的一件事 */
  const slip = (x, y, k = 1, rot = 0, c = PAPER) => put(x, y, k, () => { box(-8, -5, 16, 10, c, 1.5); box(-5, -2.4, 7, 1.6, 'rgba(60,40,15,.5)'); box(-5, 0.8, 10, 1.6, 'rgba(60,40,15,.3)'); }, rot);
  const ring = (x, y, r, c, w) => { if (r <= 0) return; g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  /** 火苗：(x, y) 是根，s 大小 */
  const flame = (x, y, s, now, o = 0) => {
    if (s <= 0.03) return; const w = Math.sin(now * 9 + o) * 1.6 * s, h = 1 + 0.14 * Math.sin(now * 13 + o);
    const tear = (r, hh, c, dx) => { const top = y - hh * h * s; g.beginPath(); g.moveTo(x + dx, top); g.quadraticCurveTo(x + r * s * 1.3, y - hh * 0.35 * s, x + r * s * 0.8, y - r * 0.2 * s); g.quadraticCurveTo(x, y + r * 0.9 * s, x - r * s * 0.8, y - r * 0.2 * s); g.quadraticCurveTo(x - r * s * 1.3, y - hh * 0.35 * s, x + dx, top); g.fillStyle = c; g.fill(); };
    tear(7, 22, '#e2562f', w); tear(4.8, 15, '#f39a2e', w * 0.6); tear(2.6, 8, '#ffd866', w * 0.3);
  };
  /** 水桶：原点在提手顶上 */
  const bucket = (x, y, rot = 0) => put(x, y, 1, () => { g.beginPath(); g.arc(0, 9, 8, Math.PI, 0); g.strokeStyle = ink(0.55); g.lineWidth = 1.4; g.stroke(); poly([[-8.5, 9], [8.5, 9], [6.4, 23], [-6.4, 23]], '#6f8fae'); box(-9.5, 7.6, 19, 3.2, '#55708c', 1.5); }, rot);
  const gear = (x, y, r, n, rot, c) => { g.beginPath(); for (let i = 0; i < n * 4; i++) { const q = rot + (i / (n * 4)) * TAU, rr = i % 4 < 2 ? r * 1.2 : r * 0.94, px = x + Math.cos(q) * rr, py = y + Math.sin(q) * rr; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fillStyle = c; g.fill(); oval(x, y, r * 0.34, r * 0.34, '#28324a'); };
  /** 一团乱线：只在脑子里的东西 */
  const scribble = (cx, cy, s, now, a) => { if (a <= 0.02) return; const p = []; for (let i = 0; i < 34; i++) { const q = i * 0.74, r = (8 + 5 * Math.sin(i * 1.9 + now * 2)) * s; p.push([cx + Math.cos(q) * r * 1.5, cy + Math.sin(q) * r]); } limb(p, ink(0.6 * a), 1.3); };

  // 第四段：什么时候进来一张、什么时候分掉一张
  const ARR = [0.5, 1.9, 3.3, 4.7, 6.1, 7.5, ...Array.from({ length: 19 }, (_, j) => 8.6 + j * 0.32)], TICK = [1.2, 2.6, 4, 5.4, 6.8, 8.2, 9.6];

  return [
    { // 一：同一把火烧了又救；给蜡烛加一个罩子，就不用再救
      dur: 16, still: 12.3, label: { zh: '同一把火烧了又救、救了又烧；给它加一个罩子，就不用再救第二次。', en: 'The same fire is put out again and again; set a guard around it and it never needs saving twice.' },
      draw(t, now) {
        const a = 1 - ramp(t, 7.8, 8.6), b = ramp(t, 8, 8.8);
        ground(30, 370);
        box(54, 212, 5, 40, '#8a5f45'); box(133, 212, 5, 40, '#8a5f45'); box(46, 206, 100, 7, '#c9975a', 2);
        for (let n = 0; n < 6; n++) slip(80 + (n % 2) * 2 - 1, 201 - n * 3.2, 1.25, ((n % 3) - 1) * 0.04);
        box(116.2, 183.2, 9.6, 23.6, ink(0.3), 2); box(117, 184, 8, 22, '#efe2bf', 2); limb([[121, 184], [121, 180]], ink(0.7), 1);
        glow(121, 174, 26, 0.35, '255,190,90'); flame(121, 181, 0.55, now);
        fade(a, () => {
          const p = t < 8 ? mod(t, 4) / 4 : 0.999, F = ramp(p, 0.03, 0.2) * (1 - ramp(p, 0.56, 0.7));
          if (p < 0.1) { const u = p / 0.1; oval(lerp(121, 86, u), 178 - Math.sin(Math.PI * u) * 16, 1.9, 1.9, '#ffd866'); }
          glow(80, 176, 50 * F, 0.5 * F, '255,120,50'); flame(71, 187, 1.5 * F, now, 1); flame(89, 187, 1.9 * F, now, 2.3); flame(80, 188, 1.2 * F, now, 4);
          const sm = ramp(p, 0.6, 0.7) * (1 - ramp(p, 0.86, 1)); for (let n = 0; n < 3; n++) { const u = mod(now * 0.5 + n / 3); oval(74 + n * 7 + Math.sin(now * 2 + n) * 3, 178 - u * 34, 5 + u * 3, 4 + u * 2, ink(0.24 * sm * (1 - u))); }
          const go = cl((p - 0.14) / 0.34), back = cl((p - 0.72) / 0.26), x = back > 0 ? lerp(178, 304, back) : lerp(304, 178, go);
          const mv = (go > 0 && go < 1) || (back > 0 && back < 1), face = back > 0 ? 1 : -1, th = bump(p, 0.48, 0.56, 0.62, 0.7), hx = lerp(20, 34, th), hy = lerp(-46, -66, th);
          shade(x); person('me', x, G, { k: 0.9, face, step: mv ? now * 9 : null, lean: mv && face < 0 ? 0.12 : 0, h1: [hx, hy] });
          bucket(x + face * hx * 0.9, G + hy * 0.9, face * th * 1.9);
          if (p > 0.52 && p < 0.72) for (let n = 0; n < 8; n++) { const u = (p - 0.52) / 0.1 - n * 0.07; if (u <= 0 || u >= 1) continue; oval(lerp(x - 42, 82, u), lerp(186, 190, u) - Math.sin(Math.PI * u) * 24, 2.6, 2.6, '#5aa9d6'); }
        });
        fade(b, () => {
          const walk = cl((t - 8.8) / 2), set = ramp(t, 10.9, 11.9), away = cl((t - 12.7) / 2.3), hold = t < 12.2;
          const x = away > 0 ? lerp(166, 300, away) : lerp(304, 166, walk), mv = (walk > 0 && walk < 1) || (away > 0 && away < 1), face = away > 0 ? 1 : -1;
          bucket(324, G - 23);
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.7 + n / 3), lim = set > 0.9 ? 0.3 : 1; if (u < lim) oval(lerp(121, 86, u), 178 - Math.sin(Math.PI * u) * 16, 1.7, 1.7, '#ffd866'); else if (u < lim + 0.25) { const q = (u - lim) / 0.25; fade(1 - q, () => oval(110.5, lerp(172, 203, q), 1.4, 1.4, '#ffd866')); } if (set < 0.9 && u > 0.9) glow(86, 194, 12, 0.6 * (1 - set), '255,120,50'); }
          const cx = lerp(x - 34, 121, set), cy = lerp(G - 30, 207, set) - Math.sin(Math.PI * set) * 26;
          shade(x); person('me', x, G, { k: 0.9, face, step: mv ? now * 7 : null, h1: hold ? [(x - cx - 10) / 0.9, (cy - 20 - G) / 0.9] : undefined, h2: hold ? [(x - cx - 14) / 0.9, (cy - 12 - G) / 0.9] : undefined });
          box(cx - 13, cy - 44, 26, 44, 'rgba(150,205,230,.26)', 5); g.beginPath(); g.roundRect(cx - 13, cy - 44, 26, 44, 5); g.strokeStyle = ink(0.55); g.lineWidth = 1.5; g.stroke();
          box(cx - 15, cy - 49, 30, 6, '#55627e', 2); oval(cx, cy - 51, 3.2, 3.2, '#55627e'); box(cx - 15, cy - 3, 30, 4, '#55627e', 1.5);
        });
      },
    },
    { // 二：三个环缠成一团，两边的人一直问；拆开排成一条线：收 → 判断 → 做
      dur: 16, still: 12, label: { zh: '输入、判断、行动缠成一团，谁都在问；拆开排成一条线，纸条就走得通。', en: 'Input, judgment and action are tangled and everyone asks; pull them into a line and the work flows.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.4, 7.2), b = ramp(t, 6.8, 7.6), sep = ramp(t, 6.6, 8.6), m = ramp(t, 6.4, 7.8), on = ramp(t, 8.2, 9);
        // 纸条在线上走到哪
        const FL = [0, 1, 2, 3, 4].map((n) => ({ n, u: mod((t - 8.2) * 0.2 + n / 5), no: n === 1 || n === 4 }));
        let feed = 0, judge = 0, press = 0, flap = 0, trap = 0;
        if (on > 0) for (const f of FL) { feed = Math.max(feed, bump(f.u, 0, 0.02, 0.07, 0.13)); judge = Math.max(judge, bump(f.u, 0.48, 0.52, 0.6, 0.66)); if (f.no) trap = Math.max(trap, bump(f.u, 0.58, 0.63, 0.74, 0.8)); else { flap = Math.max(flap, bump(f.u, 0.58, 0.63, 0.7, 0.76)); press = Math.max(press, bump(f.u, 0.84, 0.88, 0.9, 0.95)); } }
        ground();
        fade(a, () => {
          box(158, 220, 5, 32, '#8a5f45'); box(237, 220, 5, 32, '#8a5f45'); box(150, 214, 100, 6, '#c9975a', 2);
          for (let n = 0; n < 7; n++) { const u = cl((t - (n * 0.85 - 1.2)) / 0.7); if (u <= 0) continue; const tx = 200 + 24 * Math.cos(n * 2.4) + (u >= 1 ? Math.sin(now * 3 + n) * 3 : 0), ty = 174 + 15 * Math.sin(n * 2.4) + (u >= 1 ? Math.cos(now * 2.6 + n) * 3 : 0); slip(lerp(98, tx, u), lerp(172, ty, u) - Math.sin(Math.PI * u) * 30, 1.1, u >= 1 ? now * 0.8 + n : u * 3 + n); }
          const p = []; for (let i = 0; i < 26; i++) p.push([200 + 36 * Math.sin(i * 1.3 + now * 0.6), 174 + 24 * Math.sin(i * 2.1 + now * 0.8)]); limb(p, ink(0.32), 1.2);
        });
        fade(b, () => {
          for (let i = 0; i < 2; i++) { const x0 = 108 + 110 * i, x1 = 181 + 110 * i; limb([[x0, 58], [x1 - 5, 58]], ink(0.4), 1.6); poly([[x1, 58], [x1 - 7, 54], [x1 - 7, 62]], ink(0.5)); }
          for (let i = 0; i < 3; i++) limb([[90 + 110 * i, 78], [90 + 110 * i, 160]], ink(0.1), 1);
          for (const x of [128, 176, 224, 292]) box(x, 212, 3, 40, ink(0.2)); box(120, 208, 66, 4, ink(0.4), 2); box(214, 208, 90, 4, ink(0.4), 2);
          for (const x of [68, 109]) box(x, 212, 3, 40, ink(0.2)); limb([[62, 186], [62, 210], [118, 210], [118, 186]], C3[0], 4); slip(82, 204, 1.1); slip(100, 201, 1.1, 0.1);
          limb([[188, 230], [190, 250], [210, 250], [212, 230]], ink(0.5), 2.4); slip(199, 245, 0.9, 0.2, GREY); slip(202, 240, 0.9, -0.3, GREY);
          put(186, 210, 1, () => box(0, -2, 28, 4, ink(0.4), 2), trap * 1.25);
          limb([[186, 206], [186, 174], [214, 174], [214, 206]], C3[1], 4); limb([[200, 176], [200 + Math.sin(flap * 1.3) * 24, 176 + Math.cos(flap * 1.3) * 24]], C3[1], 3);
          const done = Math.min(8, 1 + Math.floor(Math.max(0, t - 9) * 0.6)); for (let n = 0; n < done; n++) slip(306, 249 - n * 3.2, 1.05, 0, DONE);
          fade(on, () => { for (const { u, no } of FL) {
            let x, y, rot = 0, c = PAPER, al = 1;
            if (u < 0.12) { const q = u / 0.12; x = lerp(70, 96, q); y = lerp(170, 197, q) - Math.sin(Math.PI * q) * 10; rot = (1 - q) * 0.6; }
            else if (u < 0.2) { const q = (u - 0.12) / 0.08; x = lerp(96, 126, q); y = lerp(197, 203, q) - Math.sin(Math.PI * q) * 12; }
            else if (u < 0.5) { x = lerp(126, 194, (u - 0.2) / 0.3); y = 203; }
            else if (u < 0.62) { x = lerp(194, 200, (u - 0.5) / 0.12); y = 203; }
            else if (no) { const q = cl((u - 0.62) / 0.16); x = 200; y = lerp(203, 242, q * q); rot = q * 1.4; c = mix([239, 193, 90], [155, 155, 163], q); al = 1 - ramp(u, 0.8, 0.9); }
            else if (u < 0.86) { x = lerp(200, 296, (u - 0.62) / 0.24); y = 203; }
            else { const q = (u - 0.86) / 0.14, d = ramp(q, 0.35, 1); x = lerp(296, 306, d); y = lerp(203, 232, d * d); c = mix([239, 193, 90], [111, 179, 127], ramp(q, 0.1, 0.4)); al = 1 - ramp(q, 0.85, 1); }
            fade(al, () => slip(x, y, 1.1, rot, c));
          } });
        });
        const x1 = lerp(66, 40, m), x2 = lerp(334, 330, m), ask = 1 - m;
        shade(x1); person('a1', x1, G, { k: 0.82, nod: Math.sin(now * 1.1) * 0.1 * ask, h1: [lerp(32, 36, m), lerp(-74 + Math.sin(now * 2.2) * 6, -97 + feed * 10, m)], h2: ask > 0.5 ? [22, -58 + Math.sin(now * 2.2 + 1) * 4] : undefined });
        shade(x2); person('a2', x2, G, { k: 0.82, face: -1, nod: Math.sin(now * 1.1 + 2) * 0.1 * ask, h1: [lerp(32, 34, m), lerp(-72 + Math.sin(now * 2.2 + 2) * 6, lerp(-78, -62, press), m)], h2: ask > 0.5 ? [20, -60 + Math.sin(now * 2.2 + 3) * 4] : undefined });
        const pulse = [feed, judge, press];
        for (let i = 0; i < 3; i++) { const tx = 200 + Math.cos(now * 1.3 + i * 2.1) * 15, ty = 172 + Math.sin(now * 1.7 + i * 2.1) * 11; ring(lerp(tx, 90 + 110 * i, sep), lerp(ty, 58, sep), lerp(27, 13 + pulse[i] * 3, sep), C3[i], lerp(5, 3.4, sep)); }
      },
    },
    { // 三：每天走同一条路、判断只在一个人脑子里，人一走就没人懂；箱子把复杂关在里面，外面一盏灯
      dur: 16, still: 12.4, label: { zh: '判断只在一个人脑子里，人一走就没人懂；好系统把复杂关在里面，外面只看一盏灯。', en: 'Judgment that lives in one head leaves with that person; a good system keeps complexity inside and shows one clear light.' },
      draw(t, now) {
        const a = 1 - ramp(t, 7, 7.8), b = ramp(t, 7.2, 8);
        fade(a, () => {
          ground(); const gone = ramp(t, 5.6, 6.6), wear = cl(t / 4.8);
          limb([[112, G + 3], [252, G + 3]], ink(0.1 + 0.4 * wear), 1.4 + 3.4 * wear);
          limb([[34, 148], [34, G]], ink(0.5), 2.4); limb([[86, 148], [86, G]], ink(0.5), 2.4);
          for (let r = 0; r < 3; r++) { box(34, 180 + r * 34, 52, 3, ink(0.45)); for (let q = 0; q < 3; q++) slip(47 + q * 13.5, 173 + r * 34, 0.78, ((q + r) % 3 - 1) * 0.1, mix([239, 193, 90], [155, 155, 163], gone)); }
          box(264, 208, 44, 44, '#8a5f45', 2); box(260, 202, 52, 6, '#c9975a', 2);
          const given = (t > 1.7 ? 1 : 0) + (t > 4.9 ? 1 : 0); for (let n = 0; n < given; n++) slip(284, 198 - n * 3.2, 1.05, 0, mix([239, 193, 90], [155, 155, 163], gone));
          let x, face, mv = true;
          if (t < 1.6) { x = lerp(112, 250, t / 1.6); face = 1; } else if (t < 3.2) { x = lerp(250, 112, (t - 1.6) / 1.6); face = -1; } else if (t < 4.8) { x = lerp(112, 250, (t - 3.2) / 1.6); face = 1; } else if (t < 5.3) { x = 250; face = 1; mv = false; } else { x = lerp(250, 124, cl((t - 5.3) / 1.6)); face = -1; }
          const here = 1 - ramp(t, 5.7, 6.7), carry = face > 0 && t < 4.8;
          fade(here, () => {
            shade(x); person('early', x, G, { k: 0.88, face, step: mv ? now * 8 : null, h1: carry ? [24, -56] : undefined });
            if (carry) slip(x + 24, G - 52, 1, 0.1);
            scribble(x + face * 2, G - 112, 1, now, 1); for (let i = 0; i < 3; i++) oval(x + face * 2 + Math.cos(now * 1.6 + i * 2.1) * 9, G - 112 + Math.sin(now * 2 + i * 2.1) * 5, 2.2, 2.2, C3[i]);
          });
          const want = bump(t, 1.2, 1.6, 2, 2.6) + bump(t, 4.4, 4.8, 5.2, 5.6);
          shade(336); person('a2', 336, G, { k: 0.82, face: -1, nod: 0.26 * gone, h1: [lerp(lerp(14, 34, want), 34, gone), lerp(lerp(-44, -60, want), -50 + Math.sin(now * 2) * 3, gone)], h2: gone > 0.5 ? [22, -46 - Math.sin(now * 2) * 3] : undefined });
          shade(368, 13); person('a3', 368, G, { k: 0.76, face: -1, nod: 0.2 * gone + Math.sin(now * 0.9) * 0.05 });
        });
        fade(b, () => {
          ground(); const close = ramp(t, 8.6, 10.4), T = t - 10.4, v = T > 0 ? mod(T, 2) / 2 : 1, out = T > 0 ? bump(v, 0, 0.12, 0.3, 0.5) : 0;
          gear(170, 178, 21, 10, now * 0.8, C3[0]); gear(211, 192, 15, 8, -now * 1.1 + 0.2, C3[1]); gear(212, 150, 12, 7, now * 1.4, C3[2]);
          { const p = []; for (let i = 0; i < 16; i++) p.push([148 + i * 5.6, 140 + 8 * Math.sin(i * 1.7 + now * 1.5) + (i % 3) * 3]); limb(p, ink(0.35), 1.1); }
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.3 + n / 3); slip(lerp(146, 232, u), 208 + Math.sin(u * 14 + n) * 4, 0.7, now * 1.5 + n * 2, n ? PAPER : GREY); }
          fade(close, () => { g.beginPath(); g.roundRect(126, 112, 128, 140, 8); g.roundRect(142, 128, 96, 92, 6); g.fillStyle = '#55627e'; g.fill('evenodd'); box(142, 128, 96, 92, 'rgba(20,26,40,.3)', 6); box(150, 230, 80, 4, '#3f4a63', 2); });
          limb([[44, 176], [126, 194]], ink(0.45), 3); box(123, 180, 7, 24, '#28324a', 2);
          for (let n = 0; n < 5; n++) { const u = mod(now * 0.25 + n / 5); fade(Math.min(1, u * 5, (1 - u) * 6), () => slip(lerp(50, 124, u), lerp(170, 186, u) - 1 + Math.sin(now * 5 + n * 2) * 1.2, 1, Math.sin(n * 3.1) * 0.6 + Math.sin(now * 2 + n) * 0.15, [PAPER, GREY, '#d98a6a', PAPER, GREY][n])); }
          fade(close, () => {
            box(250, 190, 7, 14, '#28324a', 2); box(254, 204, 48, 4, '#55627e', 2); box(296, 208, 3, 44, ink(0.25));
            const n = Math.min(4, Math.max(0, Math.floor(T / 2))); for (let i = 0; i < n; i++) slip(284, 200 - i * 3.2, 1.05, 0, DONE);
            if (T > 0 && Math.floor(T / 2) < 4) slip(lerp(256, 284, ramp(v, 0, 0.45)), lerp(198, 200 - n * 3.2, ramp(v, 0.3, 0.6)), 1.05, 0, DONE);
            limb([[236, 112], [236, 100]], '#55627e', 3.4); glow(236, 92, 26, 0.45 + 0.4 * out, '110,225,140'); oval(236, 92, 7.6, 7.6, ink(0.3)); oval(236, 92, 6.6, 6.6, '#57c27a'); oval(234, 90, 2, 1.4, '#d8f5df');
          });
          const take = out * close; shade(336); person('a2', 336, G, { k: 0.85, face: -1, nod: -0.08, h1: [lerp(12, 40, take), lerp(-42, -62, take)], breath: Math.sin(now * 1.4) * 0.5 });
        });
      },
    },
    { // 四：一个人的三个环：想到的先落进一个盒子，按节拍分成做、留、删；进得比分得快，盒子一直涨，人却在装修盒子
      dur: 16, still: 7.1, label: { zh: '想到的事先进一个盒子，按节拍分成做、留、删；进得比分得快，盒子就一直涨。', en: 'Everything lands in one tray and is sorted on a beat into do, keep, delete; when more arrives than is sorted, the tray keeps growing.' },
      draw(t, now) {
        ground();
        const walk = ramp(t, 9.3, 9.9), dec = cl((t - 10) / 2.6) * 4, painting = t > 9.9 && t < 12.7, leave = cl((t - 12.9) / 1.9);
        const px = leave > 0 ? lerp(104, 44, leave) : lerp(62, 104, walk), face = leave > 0 ? -1 : 1, mv = (walk > 0.02 && walk < 0.98) || (leave > 0 && leave < 1);
        const landed = ARR.filter((s) => s + 0.5 <= t).length, taken = TICK.filter((s) => s <= t).length, n = Math.max(0, 2 + landed - taken), shown = Math.min(n, 18), top = 200 - shown * 4.4;
        const did = (d) => TICK.filter((s, k) => k % 3 === d && s + 0.8 <= t).length, BX = 158;
        // 留：高柜子，新留下的放最上面一格
        limb([[336, 66], [336, G]], ink(0.5), 2.6); limb([[382, 66], [382, G]], ink(0.5), 2.6); for (const y of [66, 116, 162, 208]) box(336, y, 46, 3.4, ink(0.45));
        for (let i = 0; i < 3; i++) { slip(347 + i * 11, 150, 1, 1.45, GREY); if (i < 2) slip(347 + i * 11, 196, 1, 1.5, GREY); }
        for (let i = 0; i < did(1); i++) slip(348 + i * 12, 103, 1.15, 1.5);
        // 做：桌子
        box(266, 204, 54, 48, '#8a5f45', 2); box(260, 197, 66, 7, '#c9975a', 2); ring(293, 230, 9, C3[2], 3.2);
        TICK.forEach((s, k) => { if (k % 3 || s + 0.8 > t) return; const i = Math.floor(k / 3); slip(293, 190 - i * 4.2, 1.4, 0, mix([239, 193, 90], [111, 179, 127], ramp(t, s + 0.9, s + 1.9))); });
        // 删：桶
        poly([[219, 220], [251, 220], [247, G], [223, G]], ink(0.16)); limb([[219, 220], [223, G], [247, G], [251, 220]], ink(0.55), 2.4);
        // 判断：盒子正上方的摆，一直是同一个拍子
        { const q = 0.55 * Math.cos((Math.PI * (t - 1.2)) / 1.4), bx = BX + Math.sin(q) * 58, by = 34 + Math.cos(q) * 58; limb([[206, G], [206, 34], [BX - 6, 34]], ink(0.45), 3); box(198, G - 3, 16, 5, ink(0.45), 2); limb([[BX, 34], [bx, by]], ink(0.75), 2); oval(BX, 34, 3, 3, ink(0.75)); oval(bx, by, 10, 10, C3[1]); oval(bx - 3, by - 3.4, 2.6, 2.6, 'rgba(255,255,255,.55)'); } // 摆锤画成实心的球：线上吊一个空心圈容易被看成绳套
        // 输入：一个盒子
        for (const x of [126, 187]) box(x, 212, 4, 40, ink(0.25)); box(126, 233, 65, 2.6, ink(0.25)); ring(BX, 234, 9, C3[0], 3.2);
        for (let i = 0; i < shown; i++) slip(BX + Math.sin(now * 1.4 + i * 0.35) * i * 0.3 * cl((n - 5) / 10) + ((i % 2) - 0.5) * 2, 200 - i * 4.4, 1.6, ((i % 3) - 1) * 0.05);
        for (let i = 18; i < n; i++) { const d = i - 18; slip([108, 92, 100][d % 3], G - 6 - (d > 1 ? 5 : 0), 1.5, [0.5, -0.4, 1.1][d % 3]); }
        limb([[120, 190], [120, 210], [196, 210], [196, 190]], C3[0], 5);
        for (let i = 0; i < 4; i++) fade(cl(dec - i), () => { const fx = 127 + i * 14; poly([[fx, 214], [fx + 12, 214], [fx + 6, 229]], ['#d95f4a', '#f2c14e', '#3f8fc7', '#b0688a'][i]); });
        // 分出去的纸条：做在中间、留在高处、删在脚边
        TICK.forEach((s, k) => { const u = (t - s) / 0.8; if (u <= 0 || u >= 1) return; const d = k % 3, i = Math.floor(k / 3), to = [[293, 190 - i * 4.2], [348 + i * 12, 103], [235, 240]][d], H = [50, 64, 70][d], e = ease2(u); fade(d === 2 ? 1 - ramp(u, 0.8, 1) : 1, () => slip(lerp(BX, to[0], e), lerp(top - 6, to[1], e) - Math.sin(Math.PI * e) * H, lerp(1.6, [1.4, 1.15, 1.2][d], e), d === 1 ? e * 1.5 : e * TAU, d === 2 ? mix([239, 193, 90], [155, 155, 163], u) : PAPER)); });
        // 想到的事，从脑子里落进盒子
        const hx = px + face * 6, hy = G - 120;
        ARR.forEach((s) => scribble(hx, hy - 6, 0.8, now, bump(t, s - 0.9, s - 0.4, s, s + 0.25)));
        ARR.forEach((s) => { const u = (t - s) / 0.5; if (u <= 0 || u >= 1) return; slip(lerp(hx, BX, u), lerp(hy, top - 4, u) - Math.sin(Math.PI * u) * 26, lerp(0.5, 1.6, u), (1 - u) * 1.2); });
        // 人
        let h1, lean = 0; const cur = Math.min(3, Math.floor(dec)), tipX = 133 + cur * 14, tipY = 221 + Math.sin(now * 9) * 2.6, hdX = tipX - 38, hdY = tipY - 17;
        if (painting) { lean = 0.25; h1 = [hdX - px, hdY - G]; } else if (leave <= 0) { const k = TICK.reduce((mx, s) => Math.max(mx, bump(t, s - 0.25, s, s + 0.1, s + 0.45)), 0); h1 = [lerp(22, 38, k), lerp(-50, -78, k)]; }
        shade(px, 18); person('me', px, G, { k: 1, face, lean, nod: 0.24 * ramp(leave, 0, 0.4), step: mv ? now * 6.5 : null, h1 });
        if (painting) { limb([[hdX, hdY], [tipX - 4, tipY - 2]], '#8a5f45', 2.6); limb([[tipX - 4, tipY - 2], [tipX, tipY]], ['#d95f4a', '#f2c14e', '#3f8fc7', '#b0688a'][cur], 4); }
      },
    },
  ];
};
const ease2 = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
