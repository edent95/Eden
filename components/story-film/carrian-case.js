// 《一座建在借来的钱上的帝国：佳宁案》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是那栋金色的楼，和垫在它底下的一沓沓借来的钞票：钱从银行流向它、把它垫高、钱一停它就沉下去，最后掀开底下看一眼。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, suit, SKIN, SKIN2, DARK } from './props.js';

const MINE = {
  tan: suit('#6a4f8c', '#553e73', '#e9b53f'),
  auditor: plain(SKIN2, DARK, '#8fb0c9', '#7797b0', '#4a5270', '#3b425c', { sleeve: 1, tie: '#28324a', collar: '#f2efe6' }),
  inv1: suit('#5b6470', '#474f5a', '#8a2f2f'),
  inv2: plain(SKIN, DARK, '#a39274', '#8a7a5e', '#4f4a44', '#3d3935', { sleeve: 1 }),
  aide: suit('#3f5a4f', '#30463d', '#d9d2c4'),
};

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, ...MINE }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin, bill, padlock } = props(K, S);
  const PI = Math.PI, GREEN = '#5f9e6c', BAND = '#f6e3b0', PAPER = '#efe7d2';
  const dash = (p, c, w, d = [4, 3]) => { g.setLineDash(d); limb(p, c, w); g.setLineDash([]); };

  /** 那栋楼：gold 0 灰 → 1 金；hollow 1 只剩虚线壳；crack 裂缝；rot 歪 */
  const tower = (x, by, w, h, { gold = 1, hollow = 0, crack = 0, rot = 0, now = 0 } = {}) => put(x, by, 1, () => {
    const c = mix([150, 152, 160], [233, 181, 63], gold), c2 = mix([118, 120, 130], [196, 140, 40], gold);
    fade(1 - hollow, () => {
      box(-w / 2, -h, w, h, c, 2); box(-w / 2, -h, w * 0.2, h, c2, 2); box(-w / 2 - 3, -h - 5, w + 6, 7, c2, 2); limb([[0, -h - 5], [0, -h - 19]], c2, 2);
      const cols = Math.max(2, Math.round(w / 15)), rows = Math.max(3, Math.round(h / 15)), cw = (w - 10) / cols, rh = (h - 10) / rows;
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) box(-w / 2 + 6.5 + q * cw, -h + 8 + r * rh, cw - 3.4, rh - 4.6, Math.sin(now * 0.7 + r * 2.1 + q * 1.3) > -0.3 ? mix([226, 230, 236], [255, 243, 196], gold) : mix([92, 94, 104], [150, 104, 30], gold), 1);
    });
    if (hollow > 0.02) fade(hollow, () => { dash([[-w / 2, 0], [-w / 2, -h], [w / 2, -h], [w / 2, 0]], ink(0.7), 1.6); dash([[-w / 2 - 3, -h - 2], [w / 2 + 3, -h - 2]], ink(0.5), 1.4); });
    if (crack > 0.02) { const L = Math.max(2, Math.ceil(crack * 7)), p = [[w * 0.18, -h], [w * 0.02, -h * 0.84], [w * 0.2, -h * 0.68], [-w * 0.04, -h * 0.52], [w * 0.14, -h * 0.36], [-w * 0.1, -h * 0.2], [w * 0.04, 0]]; limb(p.slice(0, L), 'rgba(40,28,20,.85)', 1.8); }
  }, rot);
  /** 一沓钞票；ghost 1 只剩虚线框 */
  const bundle = (cx, y, w = 28, h = 11, ghost = 0) => { fade(1 - ghost, () => { box(cx - w / 2, y, w, h, GREEN, 1.5); box(cx - w * 0.3, y, 5, h, BAND); if (w > 40) box(cx + w * 0.2, y, 5, h, BAND); }); if (ghost > 0.02) fade(ghost, () => dash([[cx - w / 2, y], [cx + w / 2, y], [cx + w / 2, y + h], [cx - w / 2, y + h], [cx - w / 2, y]], ink(0.55), 1.1, [3, 2.4])); };
  /** 一摞扁扁的币，数得出几枚 */
  const pile = (x, n, r = 9, by = G) => { for (let i = 0; i < n; i++) { const y = by - 2 - i * 6; oval(x, y + 1.8, r, 3.2, '#b97a1e'); oval(x, y, r, 3.2, i % 2 ? '#f4c653' : '#e9b53f'); } };
  /** 银行：一块颜色加柱子 */
  const bank = (x, by, k = 1, rot = 0) => put(x, by, k, () => { box(-32, -8, 64, 8, '#2f6168', 1); box(-27, -44, 54, 36, '#3f7f86'); for (let n = 0; n < 4; n++) box(-22 + n * 13, -42, 6, 34, '#cfe3e0', 1); poly([[-33, -44], [0, -62], [33, -44]], '#2f6168'); oval(0, -51, 3, 3, '#cfe3e0'); }, rot);
  /** 一条链：从 x1 往 x0 一环环长出来 */
  const chain = (x0, x1, y, p = 1) => { const n = Math.floor(Math.abs(x1 - x0) / 13), d = x1 > x0 ? -1 : 1; for (let i = 0; i < n * cl(p); i++) { g.beginPath(); g.ellipse(x1 + d * (i + 0.5) * 13, y, 7.6, i % 2 ? 1.8 : 4, 0, 0, TAU); g.strokeStyle = ink(0.6); g.lineWidth = 2; g.stroke(); } };
  const banana = (x, y, k, now) => put(x, y, k, () => {
    limb([[0, 0], [1, -30], [3, -58]], '#8a9a4e', 7);
    [[-2.75, 50], [-2.15, 58], [-1.5, 54], [-0.95, 58], [-0.35, 50]].forEach(([th, L], n) => { const w = Math.sin(now * 0.8 + n * 1.7) * 2.4, tx = 3 + Math.cos(th) * L + w, ty = -58 + Math.sin(th) * L * 0.62 + 20; g.beginPath(); g.moveTo(3, -58); g.quadraticCurveTo(3 + Math.cos(th) * L * 0.62, -58 + Math.sin(th) * L * 0.9 - 6, tx, ty); g.strokeStyle = n % 2 ? '#3f8a58' : '#56a56c'; g.lineWidth = 10; g.lineCap = 'round'; g.stroke(); g.strokeStyle = 'rgba(210,235,190,.5)'; g.lineWidth = 1.2; g.stroke(); });
    for (let n = 0; n < 4; n++) oval(9 + n * 2.6, -44 + n * 3.4, 2.4, 5.4, '#e9c13f', 0.5);
  });
  /** 摊开的账本；f 右边那页翘起多少 */
  const ledger = (x, y, k, f = 0) => put(x, y, k, () => {
    poly([[-18, 1.5], [18, 1.5], [18, -1], [-18, -1]], '#7a3b34'); poly([[-17, -1], [0, -3], [0, -15], [-17, -12]], PAPER); poly([[17, -1], [0, -3], [0, -15], [17, -12]], '#e2d8be');
    const c = Math.cos(f), s = Math.sin(f); poly([[0, -3], [0, -15], [15 * c, -12.6 - 9 * s], [15 * c, -1.6 - 9 * s]], PAPER);
    for (let n = 0; n < 3; n++) limb([[-14, -4.4 - n * 3], [-4, -5.6 - n * 3]], 'rgba(60,50,40,.55)', 0.9);
    limb([[-17, -1], [-17, -12], [0, -15], [17, -12], [17, -1]], 'rgba(60,50,40,.45)', 0.8);
  });
  /** 到期的单子 */
  const slip = (x, y, rot = 0) => put(x, y, 1, () => { box(-6.6, -8.6, 13.2, 17.2, 'rgba(60,50,40,.5)', 1.5); box(-6, -8, 12, 16, PAPER, 1); box(-6, -8, 12, 4.4, '#c2413c', 1); limb([[-3, 0.5], [3, 0.5]], 'rgba(60,50,40,.55)', 1); limb([[-3, 4], [1.5, 4]], 'rgba(60,50,40,.55)', 1); }, rot);
  /** 楼底下那一截：金色的面板拉开（open），露出垫着什么；kind 'bills' 钞票 / 'real' 砖和转着的齿轮；ghost 钞票变虚 */
  const under = (x, top, w, open, kind, ghost, now) => {
    const H = G - top, rows = 5, rh = H / rows;
    if (kind === 'real') {
      for (let r = 0; r < rows; r++) for (let q = 0; q < 4; q++) { const bw = w / 3.5, bx = x - w / 2 + q * bw - (r % 2 ? bw / 2 : 0), x0 = Math.max(bx, x - w / 2), x1 = Math.min(bx + bw - 1.6, x + w / 2); if (x1 - x0 > 2) box(x0, top + r * rh + 0.8, x1 - x0, rh - 1.6, (r + q) % 3 ? '#b5694a' : '#9c563b', 1); }
      put(x, top + H * 0.5, 1, () => { for (let n = 0; n < 8; n++) put(0, 0, 1, () => box(-3, -17, 6, 8, '#cfd6e2', 1), n * TAU / 8); oval(0, 0, 12, 12, '#cfd6e2'); oval(0, 0, 4.4, 4.4, '#55627e'); }, now * 0.9);
    } else for (let r = 0; r < rows; r++) for (let q = 0; q < 2; q++) bundle(x - w / 4 + q * w / 2 + (r % 2 ? 2 : -2), top + r * rh + 1, w / 2 - 5, Math.max(2, rh - 2.4), ghost);
    limb([[x - w / 2, top], [x - w / 2, G], [x + w / 2, G], [x + w / 2, top]], ink(0.35), 1.2);
    const cw = w * (1 - open * 0.88); box(x - w / 2, top, cw, H, '#c48c28', 1); for (let n = 0; n < 4; n++) if (6 + n * (w / 4) < cw - 3) oval(x - w / 2 + 6 + n * (w / 4), top + 7, 1.6, 1.6, '#f6dc8a');
  };
  const crowd = (x0, y, n, hop, now, a = 1) => fade(a, () => { const C = ['#6f8fae', '#b0688a', '#7fae8f', '#e9c46a', '#c98a5a']; for (let i = 0; i < n; i++) mini(x0 + i * 9.4, y - Math.abs(Math.sin(now * 4 + i * 1.3)) * 5 * hop, 1.25, C[i % 5]); });

  return [
    { // 一：核数师来查「钱为什么都借给同一家」；香蕉林里只剩账本；顺着往回查，楼是空壳，里面是借来的钱
      dur: 16, still: 14.6, label: { zh: '核数师来查钱为何全借给一家公司；人没了，顺着往回查，那栋楼的风光是借来的。', en: 'An auditor comes to ask why one firm got all the loans; tracing back from his death, the tower’s shine is borrowed.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5, 5.8), b = ramp(t, 5.2, 6) * (1 - ramp(t, 10.2, 11)), c = ramp(t, 10.4, 11.2);
        fade(a, () => {
          ground(); bank(60, G); glow(318, 160, 80, 0.4, '255,206,120'); tower(318, G, 66, 150, { now });
          for (let n = 0; n < 11; n++) { const u = mod(now * 0.32 + n / 11), x = lerp(74, 296, u), y = lerp(192, 150, u) - Math.sin(PI * u) * 78; fade(Math.min(1, u * 6, (1 - u) * 6), () => bill(x, y, 1, u * 5 + n)); }
          const w = ramp(t, 0.6, 3.6), x = lerp(108, 198, w), mv = w > 0.02 && w < 0.98;
          shade(x); person('auditor', x, G, { k: 0.9, step: mv ? now * 7 : null, nod: mv ? 0 : -0.3, h1: [16, -52] }); box(x + 8, G - 58, 13, 17, '#7a3b34', 2); box(x + 10, G - 56, 9, 3, PAPER, 1);
        });
        fade(b, () => {
          ground(30, 370); banana(78, G, 1, now); banana(128, G, 0.8, now + 1.3); banana(276, G, 0.9, now + 2.1); banana(326, G, 1.05, now + 3);
          const w = ramp(t, 6.4, 8.8), mv = w > 0.02 && w < 0.98, x1 = lerp(70, 176, w), x2 = lerp(30, 134, w);
          glow(222, G - 4, 40, 0.45 * w, '255,220,140'); ledger(222, G + 1, 1.3, 0.55 + 0.45 * Math.sin(now * 1.4));
          shade(x2); person('inv2', x2, G, { k: 0.86, step: mv ? now * 7 + 2 : null, nod: mv ? 0 : 0.25 });
          fade(w, () => poly([[x1 + 27, G - 46], [246, G + 2], [200, G + 2]], 'rgba(255,214,120,.28)'));
          shade(x1); person('inv1', x1, G, { k: 0.9, step: mv ? now * 7 : null, nod: mv ? 0.1 : 0.3, h1: [28, -52] }); box(x1 + 22, G - 50, 9, 5, '#2a2b36', 2);
        });
        fade(c, () => {
          ground(); const L = ramp(t, 11.2, 13), H = ramp(t, 12.8, 14.4);
          shade(58); person('inv1', 58, G, { k: 0.9, h1: [26, -62], h2: [18, -56], nod: L < 1 ? 0.25 : -0.1 }); ledger(84, G - 50, 0.8, 0.4);
          const P = Array.from({ length: 25 }, (_, n) => [lerp(102, 282, n / 24), 204 - Math.sin(PI * n / 24) * 44]), m = Math.max(2, Math.ceil(L * 25));
          dash(P.slice(0, m), ink(0.6), 1.6); { const q = P[Math.min(24, Math.floor(mod(now * 0.5) * m))]; oval(q[0], q[1], 3, 3, '#e9b53f'); }
          glow(318, 160, 80, 0.4 * (1 - H), '255,206,120');
          fade(H, () => { for (let r = 0; r < 10; r++) for (let q = 0; q < 2; q++) fade(ramp(H * 1.5 - r * 0.05, 0, 0.5), () => bundle(303 + q * 30 + (r % 2 ? 1.5 : -1.5), G - 13 - r * 14.6 + Math.sin(now * 2 + r + q) * 0.5, 27, 11)); });
          tower(318, G, 66, 150, { hollow: H, now });
        });
      },
    },
    { // 二：低价买地转手（5 枚出、12 枚回）；一栋楼约 10 买、约 17 卖；光环一圈圈长成两百多家公司
      dur: 17, still: 9.8, label: { zh: '低价买地、一年内高价转手；一栋楼几个月账面多出近七亿，光环长成两百多家公司。', en: 'Cheap land flipped within a year; then one tower resold for far more in months, and the halo grows into 200 companies.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.2, 6), b = ramp(t, 5.4, 6.2) * (1 - ramp(t, 11, 11.8)), c = ramp(t, 11.2, 12);
        fade(a, () => {
          ground(); const pay = ramp(t, 0.7, 2.3), got = ramp(t, 2.9, 4.9);
          poly([[92, G + 2], [176, G + 2], [166, G - 9], [102, G - 9]], '#9a7a52'); for (const x of [103, 165]) limb([[x, G - 9], [x, G - 20]], ink(0.5), 1.6); for (const x of [94, 174]) limb([[x, G + 1], [x, G - 11]], ink(0.5), 1.6);
          limb([[134, G - 5], [134, G - 44]], ink(0.6), 2); poly([[134, G - 44 + Math.sin(now * 3)], [154, G - 38], [134, G - 31]], got > 0.5 ? '#6b7a8f' : pay > 0.5 ? '#6a4f8c' : '#c98a5a');
          shade(48); person('early', 48, G, { k: 0.8, h1: pay > 0.3 ? [20, -50] : undefined });
          box(322, 178, 54, 74, '#6b7a8f', 2); box(316, 170, 66, 10, '#55627e', 2); for (let n = 0; n < 3; n++) box(329 + n * 15, 186, 9, 40, '#aeb9c9', 1); box(341, 232, 16, 20, '#3b4658', 2);
          let out = 0, home = 0, back = 0;
          for (let n = 0; n < 5; n++) { const u = cl(pay * 1.6 - n * 0.15); if (u <= 0) continue; out++; if (u >= 1) home++; else coin(lerp(190, 72, u), 214 - Math.sin(PI * u) * 56, 5); }
          for (let n = 0; n < 12; n++) { const u = cl(got * 1.9 - n * 0.08); if (u <= 0) continue; if (u >= 1) back++; else coin(lerp(318, 250, u), 200 - Math.sin(PI * u) * 46, 5); }
          pile(186, 5 - out, 8); pile(72, home, 8); pile(252, back, 8);
          shade(218); person('tan', 218, G, { k: 0.9, face: t > 2.6 ? 1 : -1, h1: [22, -56 + Math.sin(now * 2) * 2] });
        });
        fade(b, () => {
          ground(); const buy = ramp(t, 6.2, 7.6), sell = ramp(t, 8, 10.2);
          glow(200, 160, 132, 0.38 * sell, '255,206,120');
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.3 + n / 3); g.beginPath(); g.ellipse(200, G, 44 + u * 116, 90 + u * 100, 0, PI, TAU); g.strokeStyle = `rgba(233,181,63,${0.6 * sell * (1 - u)})`; g.lineWidth = 2; g.stroke(); }
          tower(200, G, 72, 150, { gold: lerp(0.2, 1, buy), now });
          pile(126, Math.round(10 * buy)); pile(274, Math.round(17 * sell));
          shade(64); person('tan', 64, G, { k: 0.9, h1: [30, -88 + Math.sin(now * 1.6) * 3], h2: [16, -52] });
          crowd(312, G, 7, sell, now);
        });
        fade(c, () => {
          ground(); const R = ramp(t, 11.8, 15.6), RX = [62, 114, 166], RY = [94, 128, 168], CN = [9, 14, 19], C = ['#3f8fc7', '#e0563f', '#7fae8f', '#b0688a', '#e9b53f'];
          glow(200, 196, 98, 0.35, '255,206,120');
          RX.forEach((rx, i) => {
            const ai = ramp(R * 3.2 - i, 0, 1); if (ai <= 0.01) return;
            g.beginPath(); g.ellipse(200, G, rx, RY[i], 0, PI, TAU); g.strokeStyle = `rgba(233,181,63,${0.4 * ai})`; g.lineWidth = 1.4; g.stroke();
            for (let n = 0; n < CN[i]; n++) { const th = PI * (0.07 + 0.86 * (n + 0.5) / CN[i]), x = 200 + rx * Math.cos(th), y = G - RY[i] * Math.sin(th), an = ramp(R * 3.2 - i - 0.5 * Math.abs(n + 0.5 - CN[i] / 2) / CN[i], 0, 0.5), s = an * (1 + 0.08 * Math.sin(now * 3 + n * 1.7 + i)), h = 9 + ((n * 7 + i * 3) % 4) * 4; if (an > 0.02) { box(x - 5 * s, y - h * s, 10 * s, h * s, C[(n + i * 2) % 5], 1.5); box(x - 3 * s, y - h * s + 2, 2.4 * s, 2.4 * s, '#fff3c4'); box(x + 0.8 * s, y - h * s + 2, 2.4 * s, 2.4 * s, '#fff3c4'); } }
          });
          { const u = mod(now * 0.35); g.beginPath(); g.ellipse(200, G, 30 + u * 150, 50 + u * 130, 0, PI, TAU); g.strokeStyle = `rgba(233,181,63,${0.5 * (1 - u)})`; g.lineWidth = 2; g.stroke(); }
          tower(200, G, 36, 58, { now });
        });
      },
    },
    { // 三：大家猜钱从哪来；掀开楼底，垫的是钞票，链子通到银行；一笔笔借来的钱把楼一层层垫高
      dur: 16, still: 12.4, label: { zh: '大家猜钱从哪来；掀开楼底是一沓沓借来的钱，一笔笔把楼垫高，做给市场看。', en: 'Everyone guesses the source; under the tower sit borrowed bundles, each new loan jacking it higher for the market to see.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6, 6.8), b = ramp(t, 6.2, 7);
        fade(a, () => {
          ground(); const open = ramp(t, 2.4, 4), ch = ramp(t, 3.8, 5.6), X = 232;
          glow(X, 120, 100, 0.3, '255,206,120'); under(X, 176, 84, open, 'bills', 0, now); tower(X, 178, 72, 110, { now });
          fade(1 - ramp(t, 3, 3.8), () => {
            crowd(40, G, 9, 0.4, now);
            [[66, 168, 0], [128, 138, 1]].forEach(([x, y, i]) => fade(0.55 + 0.45 * Math.sin(now * 1.6 + i * PI), () => {
              g.beginPath(); g.ellipse(x, y, 28, 22, 0, 0, TAU); g.fillStyle = ink(0.07); g.fill(); g.strokeStyle = ink(0.45); g.lineWidth = 1.4; g.stroke(); oval(x + (i ? -12 : 8), y + 28, 3.4, 3.4, ink(0.3)); oval(x + (i ? -18 : 12), y + 37, 2, 2, ink(0.3));
              if (i) for (let n = 0; n < 4; n++) box(x - 17 + n * 9, y + 10 - [16, 24, 12, 20][n], 7, [16, 24, 12, 20][n], '#6b7a8f', 1);
              else { mini(x, y + 12, 1.5, '#7a6aa8'); box(x - 5, y - 21, 10, 7, '#7a6aa8', 1); box(x - 8, y - 15, 16, 2.4, '#7a6aa8', 1); coin(x + 13, y + 6, 4); }
            }));
          });
          chain(98, X - 44, G - 8, ch); fade(ramp(ch, 0.55, 1), () => bank(60, G));
        });
        fade(b, () => {
          ground(); bank(58, G); const AR = [7.8, 9.2, 10.6, 12, 13.4], X = 232; let N = 1; for (const s of AR) N += ramp(t, s - 0.6, s);
          const by = G - N * 14; chain(94, X - 34, G - 5);
          for (const s of AR) { const u = cl((t - s + 2.4) / 2.4); if (u > 0 && u < 1) bundle(lerp(104, X, u), G - 13, 60, 12); }
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.5 + n / 3); oval(lerp(96, X - 36, u), G - 5, 1.8, 1.8, '#e9b53f'); }
          for (let j = 0; j < Math.floor(N + 0.001); j++) bundle(X + (j % 2 ? 2 : -2), by + j * 14 + 1, 60, 12);
          glow(X, by - 40, 62 + N * 7, 0.22 + 0.04 * N, '255,206,120'); tower(X, by, 64, 104, { now });
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.5 + n / 3); limb([[X + 44, by - 30 - n * 26 + 8 - u * 8], [X + 44, by - 30 - n * 26 - u * 8]], `rgba(233,181,63,${0.8 * Math.sin(PI * u)})`, 2); }
          shade(300); person('tan', 300, G, { k: 0.8, face: -1, h1: [22, -90 + Math.sin(now * 1.6) * 3] });
          crowd(326, G, 6, 0.3 + 0.7 * Math.max(...AR.map((s) => 1 - cl(Math.abs(t - s - 0.3) / 0.7))), now);
        });
      },
    },
    { // 四：新钱停了、旧债到期，底下的钱变虚、楼沉下去；核数师否决贷款、写笔记，然后只剩空椅子；封楼，窟窿由马来西亚填
      dur: 17, still: 14.6, label: { zh: '新钱借不进、旧债到期，楼沉了；查账的人只剩一张空椅子，窟窿由马来西亚纳税人填。', en: 'New loans stop, old debts fall due, the tower sinks; the auditor who refused a loan leaves an empty chair, and Malaysian taxpayers fill the hole.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.2, 6), b = ramp(t, 5.4, 6.2) * (1 - ramp(t, 10.4, 11.2)), c = ramp(t, 10.6, 11.4);
        fade(a, () => {
          ground(); bank(58, G); const stop = ramp(t, 0.8, 1.5), D = ramp(t, 1.8, 4.8) * 6, X = 232;
          chain(94, X - 34, G - 5);
          fade(1 - stop, () => { const u = mod(now * 0.4); bundle(lerp(104, 150, u), G - 13, 30, 11); });
          fade(stop, () => { limb([[158, G - 30], [158, G]], '#c2413c', 5); box(150, G - 36, 16, 7, '#c2413c', 2); });
          let y = G; for (let j = 5; j >= 0; j--) { const hj = cl(D - (5 - j)), hh = lerp(14, 5, hj); y -= hh; bundle(X + (j % 2 ? 2 : -2), y + 1, 60, hh - 2, hj); }
          const k = D / 6; glow(X, y - 56, 110, 0.4 * (1 - k), '255,206,120'); tower(X, y, 64, 104, { gold: 1 - 0.8 * k, crack: k, rot: 0.05 * k, now });
          for (let n = 0; n < 5; n++) { const u = cl((t - 1.8 - n * 0.55) / 1.3); if (u <= 0) continue; const tx = X - 18 + (n % 3) * 17, ty = y - 30 - Math.floor(n / 3) * 26 - (n % 2) * 6; slip(lerp(64, tx, u), lerp(196, ty, u) - Math.sin(PI * u) * 60, (1 - u) * 3 + (n - 2) * 0.12); }
          pile(300, Math.round(lerp(17, 7, k)), 8);
          crowd(326, G, 6, 0, now, 1 - 0.75 * k);
        });
        fade(b, () => {
          ground(60, 340); const push = ramp(t, 6.1, 6.9), back = ramp(t, 7.3, 8.1), write = ramp(t, 8.2, 8.5) * (1 - ramp(t, 9.3, 9.6)), gone = ramp(t, 9.5, 10.3);
          box(108, G - 25, 30, 4, '#8a5f45', 1); limb([[110, G - 24], [106, G - 66]], '#8a5f45', 4); for (const x of [112, 134]) limb([[x, G - 22], [x, G]], '#6f4a36', 3);
          fade(1 - gone, () => person('auditor', 128, G, { k: 0.9, sit: 1, seat: 27, h1: back > 0 && back < 1 ? [lerp(48, 72, back), -52] : write > 0.5 ? [52 + Math.sin(now * 9) * 3, -51] : [40, -51], h2: [34, -50] }));
          for (const x of [156, 262]) box(x, G - 40, 5, 40, '#6f4a36', 1); box(148, G - 46, 126, 6, '#8a5f45', 2);
          ledger(176, G - 46, 0.9, 0.3 + (write > 0.5 ? 0.12 * Math.sin(now * 5) : 0));
          limb([[258, G - 46], [258, G - 70], [246, G - 80]], ink(0.6), 2.4); poly([[236, G - 78], [254, G - 88], [258, G - 80], [242, G - 70]], '#c2413c'); glow(240, G - 62, 34, 0.42 + 0.1 * Math.sin(now * 7), '255,220,140');
          { const cx = lerp(lerp(246, 204, push), 244, back); box(cx - 12, G - 49, 24, 3, PAPER, 1); bundle(cx, G - 59, 22, 10); fade(ramp(back, 0.6, 1), () => limb([[cx - 11, G - 61], [cx + 11, G - 47]], '#c2413c', 3.4)); }
          fade(1 - gone, () => { shade(306); person('aide', 306, G, { k: 0.9, face: -1, nod: back > 0.6 ? 0.3 : 0, h1: push < 1 ? [lerp(52, 76, push) , -54] : [lerp(76, 50, ramp(t, 6.9, 7.3)), -54] }); });
        });
        fade(c, () => {
          const Y = 190, lock = ramp(t, 11.2, 12), f1 = ramp(t, 11.8, 13.2), f2 = ramp(t, 13.6, 16), fill = 0.22 * f1 + 0.62 * f2;
          limb([[20, Y], [128, Y]], ink(0.2), 1.4); limb([[236, Y], [380, Y]], ink(0.2), 1.4);
          box(128, Y, 108, G + 4 - Y, ink(0.07)); if (fill > 0.01) { const h = (G + 2 - Y) * fill; box(130, G + 3 - h, 104, h, '#e9b53f', 2); for (let n = 0; n < 9; n++) oval(138 + n * 11, G + 3 - h + Math.sin(now * 2.4 + n) * 1.4, 5, 2, '#fff0c0'); }
          limb([[128, Y], [128, G + 4], [236, G + 4], [236, Y]], ink(0.7), 2.4);
          tower(72, Y, 52, 100, { hollow: 1 }); fade(lock, () => { for (const d of [-1, 1]) limb([[72 - d * 24, Y - 86], [72 + d * 24 * lock, Y - 14]], '#f2c14e', 4.4); }); padlock(72, Y - 46, 1.5, ramp(t, 11.8, 12.4));
          bank(276, Y, 0.95, -0.2 * (1 - fill / 0.84));
          crowd(312, Y, 8, 0, now);
          const act = Math.max(f1 * (1 - ramp(t, 13, 13.4)), ramp(t, 13.6, 14) * (1 - ramp(t, 15.6, 16.2))), big = t > 13.4;
          for (let n = 0; n < (big ? 14 : 6); n++) { const u = mod(now * 0.55 + n / (big ? 14 : 6)); fade(act * Math.min(1, u * 6, (1 - u) * 6), () => coin(lerp(318 + (n % 7) * 9, 150 + (n % 5) * 16, u), lerp(Y - 26, Y + 14, u) - Math.sin(PI * u) * 84, big ? 4.6 : 3.6)); }
        });
      },
    },
    { // 五：查了十七格、纸堆成山，换来铁门上的三格；两栋一样的金楼，掀开底下：一栋垫着砖和在转的齿轮，一栋垫着借来的钱
      dur: 17, still: 13.2, label: { zh: '查了十七年、证物堆成山，只换来三年；两栋一样金的楼，掀开看底下垫的是不是真东西。', en: 'Seventeen years of evidence buy a three-year term; two towers shine alike, so look underneath: real work, or borrowed money.' },
      draw(t, now) {
        const a = 1 - ramp(t, 8.4, 9.2), b = ramp(t, 8.6, 9.4);
        fade(a, () => {
          ground(); const yrs = cl((t - 0.5) / 4.4) * 17;
          for (let n = 0; n < 17; n++) { const x = 37 + n * 19.4; box(x, 36, 13, 13, ink(0.14), 2); fade(cl(yrs - n), () => box(x, 36, 13, 13, ink(0.62), 2)); }
          for (let p = 0; p < 5; p++) { const h = cl(yrs / 17 * 1.15 - p * 0.04) * (58 + (p * 37) % 34), x = 34 + p * 31; if (h < 3) continue; box(x - 0.8, G - h - 0.8, 25.6, h + 1.6, 'rgba(60,50,40,.45)', 1); for (let s = 0; s * 3 < h; s++) box(x + (s % 3) - 1, G - 3 - s * 3, 24, 2.5, s % 2 ? PAPER : '#d9cfb4'); }
          if (yrs < 17) for (let n = 0; n < 3; n++) { const u = mod(now * 0.7 + n / 3); fade(Math.min(1, u * 5, (1 - u) * 5), () => put(lerp(204, 60 + n * 46, u), lerp(196, 150, u) - Math.sin(PI * u) * 40, 1, () => { box(-7, -5, 14, 10, 'rgba(60,50,40,.45)', 1); box(-6.4, -4.4, 12.8, 8.8, PAPER, 1); }, u * 4)); }
          shade(214); person('inv1', 214, G, { k: 0.86, face: -1, h1: [24, -58 + Math.sin(now * 2.8) * 5], h2: [18, -52 + Math.sin(now * 2.8) * 5] });
          const inn = ramp(t, 5, 5.9), out = ramp(t, 7.5, 8.5), x = lerp(lerp(262, 312, inn), 362, out), mv = (inn > 0.02 && inn < 0.98) || (out > 0.02 && out < 0.98);
          box(288, 148, 48, 104, ink(0.1), 2);
          const tanNow = () => { shade(x, 13); person('tan', x, G, { k: 0.86, step: mv ? now * 7 : null, nod: inn > 0.9 && out < 0.1 ? 0.25 : 0 }); };
          if (out < 0.5) tanNow();
          for (let n = 0; n < 6; n++) limb([[292 + n * 8, 152], [292 + n * 8, G]], ink(0.75), 2.2); limb([[288, 150], [336, 150]], ink(0.75), 3); limb([[288, 200], [336, 200]], ink(0.75), 2.2);
          if (out >= 0.5) tanNow();
          for (let n = 0; n < 3; n++) { const x3 = 291 + n * 15; box(x3, 124, 12, 12, ink(0.14), 2); fade(ramp(t, 6 + n * 0.45, 6.3 + n * 0.45), () => box(x3, 124, 12, 12, '#c2413c', 2)); }
        });
        fade(b, () => {
          ground(); const o1 = ramp(t, 10, 11.2), o2 = ramp(t, 11.8, 13), fail = ramp(t, 13.8, 15.6), sink = fail * 44;
          glow(108, 120, 100, 0.3, '255,206,120'); under(108, 176, 84, o1, 'real', 0, now); tower(108, 178, 72, 100, { now });
          glow(292, 120, 100, 0.3 * (1 - fail), '255,206,120'); under(292, 176 + sink, 84, o2, 'bills', fail, now); tower(292, 178 + sink, 72, 100, { gold: 1 - 0.75 * fail, crack: fail, rot: 0.045 * fail, now });
          if (o2 > 0.5 && fail < 1) for (let n = 0; n < 4; n++) { const u = mod(now * 0.4 + n / 4); g.beginPath(); g.arc(270 + n * 15 + Math.sin(now + n) * 3, G - 8 - u * 60, 2 + u * 3, 0, TAU); g.strokeStyle = ink(0.5 * (1 - u) * (1 - fail)); g.lineWidth = 1.2; g.stroke(); }
          const look = t < 11.5 ? -1 : 1; shade(200); person('a3', 200, G, { k: 0.86, face: look, lean: 0.3, nod: 0.15, h1: [30, -34 + Math.sin(now * 2) * 2] });
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
