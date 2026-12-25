// 《旧骗局，新外衣：MBI》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是那枚币：交钱换来它，一级一级有人接它，池子靠新钱养它，最后没人接，它掉下来。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, LOOKS), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin, bill, padlock, car, palm, stairs } = props(K, S);

  return [
    { // 一：说明会上的法拉利；交钱 → 配套 → 一枚币 → 拉人
      dur: 16, still: 13.5, label: { zh: '跟着做，就开法拉利；交了钱，换来一枚币，再去拉人。', en: 'Follow along and drive a Ferrari; pay in, get a coin, then recruit.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.6, 5.4), b = ramp(t, 5, 5.8);
        fade(a, () => { ground(60, 340); shade(110); person('speaker', 110, G, { k: 1.05, h1: [34, -92 + Math.sin(now * 1.6) * 3], h2: [16, -52] }); const m = ramp(t, 1.4, 3.4); shade(268, 60); glow(268, 200, 90, 0.35 * m, '255,170,90'); car(268, G, 2, m, mix([150, 158, 172], [213, 52, 47], m)); for (let n = 0; n < 4; n++) { const u = mod(now * 0.9 + n / 4); limb([[190 - u * 30, 216 + n * 8], [176 - u * 30, 216 + n * 8]], ink(0.3 * m * (1 - u)), 1.4); } });
        fade(b, () => {
          ground(); const pay = ramp(t, 5.8, 7.4), pack = ramp(t, 7.2, 8), rise = ramp(t, 8, 9.6), L = ramp(t, 9.6, 14) * 3.4;
          shade(44); person('randy', 44, G, { k: 0.86, h1: [lerp(18, 40, pay), lerp(-46, -58, pay)] }); for (let n = 0; n < 3; n++) bill(lerp(60, 92, pay) + n, lerp(214, 204, pay) - n * 2.4, 0.8, 0.1);
          shade(150); person('clerk', 150, G, { k: 0.86, face: -1, h1: [30, -54] }); box(84, 210, 60, 42, '#8a5f45', 2); box(80, 206, 68, 6, '#c9975a', 2);
          fade(pack * (1 - rise * 0.6), () => { box(104, 186, 26, 20, '#d95f4a', 3); box(115, 186, 4, 20, '#f6e3b0'); box(104, 194, 26, 3, '#f6e3b0'); });
          if (rise > 0.02 && L < 0.3) { const x = lerp(117, 286, rise), y = lerp(186, 64, rise) - Math.sin(Math.PI * rise) * 20; glow(x, y, 22, 0.5, '255,214,120'); coin(x, y, 8); }
          const C = ['#e9c46a', '#6f8fae', '#b0688a', '#7fae8f'];
          for (let r = 0; r < 4; r++) for (let n = 0; n < 2 ** r; n++) { const a3 = r ? cl(L - r + 0.4) : ramp(t, 9.2, 9.8); if (a3 <= 0.02) continue; const sp = 190 / 2 ** r, x = 286 + (n - (2 ** r - 1) / 2) * sp * 1.1, y = 96 + r * 48; if (r) { const m = n >> 1, psp = 190 / 2 ** (r - 1), px = 286 + (m - (2 ** (r - 1) - 1) / 2) * psp * 1.1, py = y - 48; limb([[px, py], [x, y - 24]], ink(0.35 * a3), 1.2); const u = mod(now * 0.6 + n * 0.13 + r * 0.3); if (a3 > 0.9) coin(lerp(x, px, u), lerp(y - 24, py, u), 2.6, Math.sin(Math.PI * u)); } fade(a3, () => mini(x, y, 1.5 - r * 0.16, C[r])); }
        });
      },
    },
    { // 二：商城只进一点点，涌进来的钱都在旁边的大桶里；币涨，是因为一直有人接
      dur: 16, still: 13, label: { zh: '商城里的买卖很小；币涨，是因为后面一直有人接。', en: 'The mall’s trade is tiny; the coin rises because someone always buys next.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.6, 7.4), b = ramp(t, 6.8, 7.6);
        fade(a, () => {
          ground(); box(30, 104, 190, 148, '#f4efe6', 3); box(30, 104, 190, 26, '#e0563f', 3); for (let n = 0; n < 4; n++) box(86 + n * 22, 110, 16, 14, '#fff3e0', 3);
          for (let n = 0; n < 9; n++) poly([[30 + n * 21.1, 130], [51.1 + n * 21.1, 130], [49 + n * 21.1, 144], [28 + n * 21.1, 144]], n % 2 ? '#f6e3b0' : '#e0563f');
          box(40, 150, 170, 102, '#bfe0ea'); for (let r = 0; r < 3; r++) { box(46, 178 + r * 24, 92, 3, '#8a7a66'); for (let n = 0; n < 6; n++) box(49 + n * 15, 166 + r * 24, 10, 12, ['#e0563f', '#f2c14e', '#3f8fc7', '#7fae8f', '#b0688a'][(n + r) % 5], 1.5); }
          person('clerk', 190, G, { k: 0.62, face: -1, h1: [30, -50] }); box(150, 226, 30, 26, '#8a5f45', 2); box(158, 212, 12, 14, 'rgba(240,250,255,.85)', 3); box(160, 222, 8, 3, '#e9b53f', 1);
          { const u = mod(t * 0.25); coin(164, u < 0.3 ? lerp(180, 218, u / 0.3) : 218, 3.2, u < 0.3 ? 1 : 0.6); }
          const lv = 0.15 + 0.78 * ramp(t, 0.6, 6); box(270, 96, 96, 156, '#6b7a8f', 6); box(262, 88, 112, 12, '#55627e', 4); box(300, 108, 36, 136, '#28324a', 4); box(303, 241 - 130 * lv, 30, 130 * lv, '#e9b53f', 3);
          for (let n = 0; n < 18; n++) { const u = mod(now * 0.5 + n / 18), x = lerp(394, 318, u), y = 86 - Math.sin(Math.PI * u) * 62 + u * 6 - (1 - u) * 40; fade(Math.min(1, u * 6, (1 - u) * 6), () => (n % 3 ? bill(x, y, 0.85, u * 7 + n) : coin(x, y, 4.4))); }
        });
        stairs(ramp(t, 8, 14.6) * 4, 0, 0, now, b);
      },
    },
    { // 三：三个老问题
      dur: 16, still: 14, label: { zh: '回报是后面的人交的，底下是空的，新钱一停就见底。', en: 'Returns come from later money, nothing is underneath, and it empties when new money stops.' },
      draw(t, now) {
        ground(); const open = ramp(t, 5, 6.4), T = 1 - ramp(t, 8.4, 9.6), L = lerp(0.82, 0, ramp(t, 9, 12.4)), marks = ramp(t, 3.4, 4) + ramp(t, 6.4, 7) + ramp(t, 12.2, 12.8);
        box(118, 34, 164, 7, ink(0.3), 3); for (let n = 0; n < 3; n++) { const m = cl(marks - n), r = m * (0.78 + 0.22 * Math.sin(now * 5 + n)); limb([[160 + n * 40, 41], [160 + n * 40, 50]], ink(0.3), 2); glow(160 + n * 40, 56, 26, 0.7 * r, '255,70,50'); oval(160 + n * 40, 56, 6.4, 6.4, mix([150, 150, 160], [255, 84, 60], r)); }
        box(140, 80, 120, 110, ink(0.06), 4); if (L > 0.01) { box(144, 186 - 98 * L, 112, 98 * L, '#e9b53f', 3); for (let n = 0; n < 9; n++) oval(152 + n * 12, 186 - 98 * L + Math.sin(now * 2.4 + n) * 1.6, 5, 2, '#fff0c0'); }
        limb([[140, 80], [140, 190], [260, 190], [260, 80]], ink(0.8), 3);
        limb([[72, 112], [72, 92], [152, 92], [152, 104]], ink(0.45), 6); poly([[58, 98], [86, 98], [78, 114], [66, 114]], ink(0.45));
        if (T > 0.3) for (let n = 0; n < 6; n++) { const u = mod(now * 0.5 + n / 6); coin(u < 0.7 ? lerp(72, 152, u / 0.7) : 152, u < 0.7 ? 92 : lerp(92, 130, (u - 0.7) / 0.3), 3.4, T); }
        [[46, 'a1'], [16, 'a2']].forEach(([x, w], i) => fade(T, () => { shade(x); person(w, x, G, { k: 0.74, h1: i ? [18, -50] : [30, -108 + Math.sin(now * 2) * 3] }); box(x + (i ? 10 : 20), i ? 208 : 160 + Math.sin(now * 2) * 3, 13, 11, '#c9975a', 2); }));
        limb([[260, 176], [300, 176], [300, 188]], ink(0.45), 6); box(294, 166, 12, 6, '#c2413c', 2);
        const out = T > 0.3 && L > 0.05; if (out) for (let n = 0; n < 4; n++) { const u = mod(now * 0.6 + n / 4); coin(300, lerp(190, 232, u), 3.2); }
        [[336, 'early'], [374, 'a4']].forEach(([x, w], i) => { shade(x); person(w, x, G, { k: 0.8, face: -1, nod: out ? 0 : 0.3, h1: i ? [18, -50] : [34, -18] }); box(x - (i ? 26 : 42), i ? 208 : 236, 14, 11, '#c9975a', 2); if (out) box(x - (i ? 24 : 40), i ? 210 : 238, 10, 4, '#e9b53f', 1); });
        box(134, 194, 132, 58, ink(0.22), 3); box(148, 202, 104, 44, ink(0.5), 2);
        if (open > 0.02) { limb([[152, 206], [172, 218], [158, 236]], ink(0.3), 0.8); for (let n = 0; n < 5; n++) oval(180 + n * 14 + Math.sin(now + n) * 3, 224 + Math.cos(now * 0.7 + n) * 6, 1, 1, ink(0.5)); }
        const w = 104 * (1 - open * 0.86); box(148, 202, w, 44, '#8c9bb8', 2); oval(148 + w - 6, 224, 2.2, 2.2, '#28324a');
      },
    },
    { // 四：查封，人去了泰国；被捕，引渡
      dur: 17, still: 11, label: { zh: '账户冻结时钱已四散；人去了泰国，后来被捕、引渡。', en: 'The money had scattered before the freeze; he went to Thailand, was arrested and extradited.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.8, 5.6), b = ramp(t, 5, 5.8) * (1 - ramp(t, 11.6, 12.4)), c = ramp(t, 11.8, 12.6);
        fade(a, () => {
          ground(); box(60, 120, 90, 132, '#7d5a4a', 4); box(72, 134, 66, 118, '#5d4034', 3); oval(128, 196, 2.4, 2.4, '#f2c14e');
          const tape = ramp(t, 0.8, 1.8); fade(tape, () => { for (const d of [-1, 1]) limb([[105 - d * 34, 140], [105 + d * 34 * tape, 140 + 104 * tape]], '#f2c14e', 5); }); padlock(105, 196, 1.5, ramp(t, 1.6, 2.2));
          shade(196); person('cop', 196, G, { k: 0.9, face: -1, h1: [22, -58], h2: [16, -54] }); box(170, 190, 16, 20, '#e9e2cf', 2);
          const door = ramp(t, 2.4, 3.4); box(256, 150, 90, 102, '#6c7a99', 5); box(266, 160, 70, 82, '#1b2236', 3); poly([[336, 160], [336 + 34 * door, 152], [336 + 34 * door, 250], [336, 242]], '#8c9bb8');
          fade(door, () => { for (const [x, y] of [[282, 236], [294, 236], [288, 229]]) coin(x, y, 5); for (let n = 0; n < 5; n++) { g.beginPath(); g.arc(300 + n * 9, 200 - n * 9, 4, 0, TAU); g.strokeStyle = `rgba(244,198,83,${0.6 - n * 0.1})`; g.setLineDash([2, 2]); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); } });
        });
        fade(b, () => {
          ground(); palm(330, G, 1.15, now); palm(70, G + 2, 0.9, now + 2);
          const walk = ramp(t, 5.6, 8.4), x = lerp(110, 210, walk), mv = walk > 0.02 && walk < 0.98, caught = ramp(t, 9, 10);
          shade(x); person('teow', x, G, { k: 0.95, step: mv ? now * 7 : null, nod: 0.3 * caught, h1: caught > 0.5 ? [12, -44] : undefined, h2: caught > 0.5 ? [9, -44] : undefined });
          fade(caught, () => { for (const [d, f] of [[-52, 1], [52, -1]]) { const cx = 210 + d * lerp(2, 1, caught); shade(cx); person('thaiCop', cx, G + 2, { k: 0.97, face: f, h1: [32, -62] }); } });
        });
        fade(c, () => {
          ground(30, 250); g.beginPath(); g.moveTo(270, 96); g.quadraticCurveTo(214, 100, 198, 130); g.quadraticCurveTo(214, 160, 276, 162); g.lineTo(400, 162); g.lineTo(400, 96); g.closePath(); { const q = g.createLinearGradient(330, 0, 398, 0); q.addColorStop(0, '#eef1f5'); q.addColorStop(1, 'rgba(238,241,245,0)'); g.fillStyle = q; g.fill(); } g.beginPath(); g.moveTo(352, 96); g.lineTo(270, 96); g.quadraticCurveTo(214, 100, 198, 130); g.quadraticCurveTo(214, 160, 276, 162); g.lineTo(352, 162); g.strokeStyle = ink(0.3); g.lineWidth = 1.4; g.stroke();
          { const q = g.createLinearGradient(330, 0, 398, 0); q.addColorStop(0, '#3f8fc7'); q.addColorStop(1, 'rgba(63,143,199,0)'); g.fillStyle = q; g.fillRect(270, 138, 130, 4); } poly([[210, 118], [234, 106], [250, 106], [250, 120], [214, 126]], '#28324a'); for (let n = 0; n < 3; n++) fade(1 - n * 0.33, () => box(326 + n * 18, 114, 9, 11, '#28324a', 3)); box(288, 106, 24, 50, '#28324a', 3);
          poly([[150, G], [288, 156], [312, 156], [312, G]], '#8c9bb8'); for (let n = 0; n < 10; n++) box(158 + n * 13.4, G - 6 - n * 9.4, 17, 2.4, '#55627e');
          const walk = ramp(t, 12.6, 16.2); [[0, 'cop'], [-0.17, 'teow'], [-0.34, 'cop']].forEach(([o, w]) => { const u = cl(walk * 1.25 + o + 0.04), x = lerp(60, 300, u), y = x < 150 ? G : x > 288 ? 156 : lerp(G, 156, (x - 150) / 138); if (u >= 1) return; person(w, x, y + 2, { k: 0.72, step: walk < 0.99 ? now * 7 + o * 9 : null, nod: w === 'teow' ? 0.3 : 0, h1: w === 'teow' ? [10, -42] : undefined, h2: w === 'teow' ? [8, -42] : undefined }); });
        });
      },
    },
    { // 五：三件衣服一副骨架；没人接，币掉下来
      dur: 17, still: 6.6, label: { zh: '邮票、地产、虚拟币，脱下来是同一副骨架；没人接，币就掉下来。', en: 'Stamps, property, a coin: the same frame underneath; when no one buys, the coin falls.' },
      draw(t, now) {
        const a = 1 - ramp(t, 8.6, 9.4), b = ramp(t, 8.8, 9.6), O = ramp(t, 4.6, 6.4);
        fade(a, () => {
          ground();
          [76, 200, 324].forEach((x, i) => {
            const lit = ramp(t, 0.4 + i * 1.2, 1.2 + i * 1.2), up = O * 150, hop = Math.sin(Math.PI * cl((t - 0.4 - i * 1.2) / 1)) * 6;
            shade(x, 24); limb([[x, G], [x, 100]], '#8a6a4a', 4); limb([[x - 30, 110], [x + 30, 110]], '#8a6a4a', 4); oval(x, 94, 8, 9, '#8a6a4a');
            fade(ramp(O, 0.2, 0.8), () => put(x, 0, 1, () => { box(-22, 130, 44, 46, ink(0.08), 3); box(-19, 152, 38, 21, '#e9b53f', 2); limb([[-22, 130], [-22, 176], [22, 176], [22, 130]], ink(0.8), 2); limb([[-52, 140], [-24, 140]], ink(0.45), 4); limb([[24, 166], [52, 166]], ink(0.45), 4); const u = mod(now * 0.6 + i * 0.3); coin(lerp(-54, -22, u), 140, 3); coin(lerp(22, 54, u), 166, 3); box(-22, 186, 44, 26, ink(0.5), 3); limb([[-22, 186], [22, 186], [22, 212], [-22, 212], [-22, 186]], ink(0.5), 1.4); }));
            fade((0.35 + 0.65 * lit) * (1 - ramp(O, 0.4, 1)), () => put(x, -up - hop, 1, () => {
              const C = [['#d8c7a4', '#bfad88'], ['#7d8fa8', '#66778f'], ['#474c74', '#383c5e']][i];
              poly([[-34, 110], [34, 110], [44, 226], [-44, 226]], C[0]); poly([[-34, 110], [-56, 190], [-42, 194], [-27, 134]], C[1]); poly([[34, 110], [56, 190], [42, 194], [27, 134]], C[1]); poly([[-10, 110], [0, 130], [10, 110]], C[1]);
              if (i === 0) for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { const sx = -28 + q * 21 + (r % 2) * 3, sy = 140 + r * 20; box(sx, sy, 15, 12, '#f6f1e4', 1); box(sx + 2.4, sy + 2.4, 10, 7, q % 2 ? '#c2413c' : '#3f8fc7'); }
              if (i === 1) for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) box(-28 + q * 16, 140 + r * 16, 10, 11, (r + q) % 3 ? '#f2c14e' : '#28324a', 1);
              if (i === 2) for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) coin(-20 + q * 20 + (r % 2) * 5, 148 + r * 19, 6);
            }));
          });
        });
        const dropAt = 12.2; stairs(4, t > dropAt ? 1 : 0, t - dropAt, now, b);
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
