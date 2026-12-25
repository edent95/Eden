// 《没有国家的人权》旁边那条片子：五节五段，连着演，没有背景。
// 贯穿全片的是那张证件：国家发的一张纸，带一枚印；有它，门一扇扇打开；没有它（只剩一圈虚线），门都不开。
// 画得克制：不画国旗、宗教符号、地图、武器、真人长相；人是不分族群的平涂小人，两群人只用两种中性颜色区分。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, SKIN, SKIN2, DARK } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, ref: plain(SKIN, '#2a2226', '#c98a5a', '#ad7548', '#5a546c', '#474258'), walker: plain(SKIN2, DARK, '#6f8fae', '#5b7893', '#5a546c', '#474258') }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade, mini, coin } = props(K, S);
  const OCHRE = '#c98a5a', TEAL = '#4f9a94', SLATE = '#7d8fa8', WOOD = '#8a5f45', CREAM = '#f3ecd9', BLUE = '#3f8fc7';
  const bell = (t, c, w = 0.35) => Math.exp(-(((t - c) / w) ** 2));

  const line = (p, c, w, dash) => { g.setLineDash(dash ?? []); limb(p, c, w); g.setLineDash([]); };
  /** 沿着一串点画到 p（0 到 1）为止：房子的轮廓一笔笔画出来 */
  const partial = (pts, p, c, w) => {
    if (p <= 0.001) return; let L = 0; const seg = pts.slice(1).map((q, i) => { const d = Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]); L += d; return d; });
    let rem = L * cl(p); const out = [pts[0]];
    for (let i = 0; i < seg.length && rem > 0; i++) { const k = Math.min(1, rem / seg[i]); out.push([lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]); rem -= seg[i]; }
    limb(out, c, w);
  };
  /** 国家的印：一枚蓝色圆章 */
  const seal = (x, y, r, a = 1) => fade(a, () => { oval(x, y, r, r, BLUE); oval(x, y, r * 0.64, r * 0.64, '#9ccdea'); oval(x, y, r * 0.3, r * 0.3, BLUE); });
  const ring = (x, y, r, a = 1) => fade(a, () => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.setLineDash([2.2, 2.2]); g.strokeStyle = ink(0.6); g.lineWidth = 1; g.stroke(); g.setLineDash([]); });
  /** 证件。lines 上面还剩几行（1 = 三行都在）；sealA 印还在不在；dash 1 = 只剩一圈虚线（没有证件） */
  const paper = (x, y, k, { rot = 0, sealA = 1, lines = 1, dash = 0, a = 1 } = {}) => fade(a, () => put(x, y, k, () => {
    fade(dash, () => { g.setLineDash([2.4, 2.4]); g.strokeStyle = ink(0.65); g.lineWidth = 1.1; g.strokeRect(-8, -11, 16, 22); g.setLineDash([]); ring(3.2, 6, 3.2); });
    fade(1 - dash, () => {
      box(-8.7, -11.7, 17.4, 23.4, ink(0.3), 2); box(-8, -11, 16, 22, CREAM, 1.5);
      for (let n = 0; n < 3; n++) { const w = [11, 11, 7][n] * cl(lines * 3 - (2 - n)); if (w > 0.3) box(-5.5, -7.6 + n * 3.8, w, 1.5, '#8a8474'); }
      seal(3.2, 6, 3.3, sealA); if (sealA < 0.98) ring(3.2, 6, 3.2, 1 - sealA);
    });
  }, rot));
  /** 一扇门。(x, y) 是门槛正中；open 0 关 → 1 开，开了里面有光 */
  const door = (x, y, w, h, open, c, a = 1) => fade(a, () => {
    const x0 = x - w / 2, lw = w * (1 - 0.8 * cl(open)), d = cl(open) * h * 0.06;
    box(x0 - 2.5, y - h - 2.5, w + 5, h + 2.5, ink(0.45), 2);
    if (open > 0.02) { box(x0, y - h, w, h, '#f6d98a'); glow(x, y - h / 2, h * 0.9, 0.32 * open, '255,214,130'); }
    poly([[x0, y - h], [x0 + lw, y - h + d], [x0 + lw, y - d], [x0, y]], c);
    oval(x0 + lw - Math.max(2, w * 0.14), y - h * 0.46, w * 0.05 + 0.7, w * 0.05 + 0.7, '#f2c14e');
  });
  const suitcase = (x, y, k, c = '#9a6a48') => put(x, y, k, () => { g.beginPath(); g.arc(0, -13, 3.6, Math.PI, 0); g.strokeStyle = c; g.lineWidth = 1.8; g.stroke(); box(-9, -13, 18, 13, c, 2); box(-9, -9.4, 18, 1.5, 'rgba(0,0,0,.28)'); box(-9, -4.6, 18, 1.5, 'rgba(0,0,0,.28)'); });
  const chair = (x, y, k) => put(x, y, k, () => { const c = '#8a6a4a'; limb([[-9, 0], [-9, -38]], c, 3); limb([[9, 0], [9, -17]], c, 3); box(-11, -19, 22, 4, c, 1.5); box(-10.5, -38, 3, 14, c, 1); limb([[-9, -30], [-9, -36]], '#a88560', 3); });
  /** 一个「受公法保障」的家：底下一块带印的基石，轮廓一笔笔画出来 */
  const home = (x, y, w, h, p, { open = 0, paperA = 0 } = {}) => {
    fade(cl(p * 5), () => { box(x - w / 2 - 6.7, y - 6.7, w + 13.4, 7.4, ink(0.3), 2); box(x - w / 2 - 6, y - 6, w + 12, 6, CREAM, 1.5); seal(x - w / 2 + 2, y - 3, 2.2); });
    partial([[x - w / 2, y - 6], [x - w / 2, y - 6 - h], [x, y - 6 - h - w * 0.36], [x + w / 2, y - 6 - h], [x + w / 2, y - 6]], p, ink(0.75), 2.4);
    door(x + w * 0.2, y - 6, w * 0.24, h * 0.6, open, WOOD, ramp(p, 0.75, 1)); paper(x - w * 0.2, y - 6 - h * 0.52, 0.72, { a: paperA });
  };
  const ship = (x, y, k, flip, now) => put(x, y, k, () => {
    for (let n = 0; n < 4; n++) { const u = mod(now * 0.35 + n / 4); oval(-2 - u * 26, -44 - u * 20, 3 + u * 5, 3 + u * 4, ink(0.2 * (1 - u))); }
    box(-6, -40, 10, 15, '#b5653f', 1); box(-6, -40, 10, 3.4, '#3d3a44', 1);
    box(-26.7, -26.7, 49.4, 13.4, ink(0.3), 2); box(-26, -26, 48, 13, '#ece5d3', 1.5); for (let n = 0; n < 6; n++) box(-22 + n * 7.2, -22, 4, 4, '#46536e', 1);
    poly([[-42, -14], [47, -14], [36, 0], [-36, 0]], '#46536e'); box(-41, -14, 87, 2.6, '#c2584a');
  }, 0, flip);
  const waves = (x0, x1, y, now) => { for (let r = 0; r < 2; r++) { g.beginPath(); for (let x = x0; x <= x1; x += 5) { const yy = y + r * 6 + Math.sin(x * 0.11 + now * 2 + r * 2) * 1.6; if (x === x0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.strokeStyle = ink(0.34 - r * 0.12); g.lineWidth = 1.3; g.setLineDash([]); g.stroke(); } };
  const umbrella = (x, y, r, c) => { limb([[x, y], [x, G]], ink(0.5), 2); g.beginPath(); g.ellipse(x, y, r, r * 0.5, 0, Math.PI, TAU); g.closePath(); g.fillStyle = c; g.fill(); for (let n = -1; n <= 1; n++) limb([[x + n * r * 0.5, y], [x + n * r * 0.34, y - r * 0.44]], 'rgba(0,0,0,.16)', 1.2); };
  const link = (x, y, w, h, c, lw) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.strokeStyle = c; g.lineWidth = lw; g.setLineDash([]); g.stroke(); };
  const hourglass = (x, y, k, f, rot) => put(x, y, k, () => {
    const sand = '#e0a531', s = 1 - f, q = Math.sqrt(cl(f));
    poly([[0, -1], [-6.5 * s, -1 - 9.5 * s], [6.5 * s, -1 - 9.5 * s]], sand); poly([[-6.5 * q, 11], [6.5 * q, 11], [0, 11 - 8 * f]], sand); if (f > 0.03 && f < 0.97) limb([[0, -1], [0, 10]], sand, 0.8);
    limb([[-8, -12], [8, -12], [1, 0], [8, 12], [-8, 12], [-1, 0], [-8, -12]], ink(0.6), 1.5); box(-10, -14.4, 20, 2.6, '#8a6a4a', 1); box(-10, 11.8, 20, 2.6, '#8a6a4a', 1);
  }, rot);
  /** 门后面的东西：0 工作 1 房子 2 学校 3 旅行 4 投票 5 医疗 6 身份 7 出路 */
  const icon = (i, x, y, k = 1, a = 1) => fade(a, () => put(x, y, k, () => {
    if (i === 0) { limb([[-4, 6], [2, -2]], '#8a6a4a', 2.2); box(-3, -7, 11, 4.6, '#7d8796', 1); }
    if (i === 1) { poly([[-6.5, 6], [-6.5, -1], [0, -7.5], [6.5, -1], [6.5, 6]], '#c9975a'); box(-1.6, 0.6, 3.2, 5.4, '#6f4a30'); }
    if (i === 2) { poly([[-7.6, -4.6], [0, -2.6], [0, 6.6], [-7.6, 4.6]], ink(0.3)); poly([[7.6, -4.6], [0, -2.6], [0, 6.6], [7.6, 4.6]], ink(0.3)); poly([[-7, -4], [0, -2], [0, 6], [-7, 4]], '#e9e2cf'); poly([[7, -4], [0, -2], [0, 6], [7, 4]], '#cfc6ae'); }
    if (i === 3) suitcase(0, 6.5, 0.72, '#5f9e97');
    if (i === 4) { box(-3.2, -8.6, 6.4, 8, ink(0.3), 1); box(-2.6, -8, 5.2, 7, CREAM, 0.6); box(-6.5, -1.6, 13, 8.6, '#55627e', 1.2); box(-3.6, -2, 7.2, 1.4, DARK); }
    if (i === 5) { const c = '#d9605a'; oval(-2.7, -2, 3.3, 3.3, c); oval(2.7, -2, 3.3, 3.3, c); poly([[-5.7, -0.4], [5.7, -0.4], [0, 6.6]], c); }
    if (i === 6) paper(0, 0, 0.62);
    if (i === 7) door(0, 7, 9, 13, 0.7, WOOD);
  }));

  /** 第一节下半：五扇门（工作、房子、学校、旅行、投票）。has 有证件就一路打开；brk 链断了 */
  const row = (has, u, brk, who, now) => {
    ground(30, 370); limb([[66, 152], [350, 152]], ink(0.3), 2);
    const px = lerp(48, 338, u), moving = u > 0.01 && u < 0.99;
    // 那条默认的链：出生 → 国家承认 → 证件 → 一扇扇门
    seal(58, 38, 7); for (let n = 0; n < 3; n++) { const cut = n === 1 ? brk : 0; fade(1 - cut, () => put(88 + n * 22, 38 + cut * cut * 34, 1, () => link(0, 0, 28, 11, ink(0.6), 2.6), cut * 0.9)); }
    paper(160, 38, 0.86, { dash: brk });
    for (let i = 0; i < 5; i++) {
      const dx = 96 + i * 56, open = has ? ramp(px, dx - 34, dx - 8) : 0, near = bell(px, dx - 14, 12), jx = has ? 0 : Math.sin(now * 34) * 1.3 * near;
      line([[171, 44], [dx, 72]], ink(lerp(0.4, 0.14, brk)), 1.1, brk > 0.5 ? [3, 4] : null);
      icon(i, dx, 84, 1, has ? 0.55 + 0.45 * open : lerp(1, 0.5, brk)); door(dx + jx, 152, 32, 52, open, i % 2 ? SLATE : WOOD);
      if (has && near > 0.2 && open < 0.98) line([[px + 16, 168], [dx, 154]], ink(0.4 * near), 1, [2, 3]);
    }
    shade(px); person(who, px, G, { k: 0.8, step: moving ? now * 7 : null, h1: has ? [20, -92] : [20, -60], nod: has ? -0.08 : 0.26 * cl(u * 4), breath: Math.sin(now * 2) * 0.4 });
    if (has) paper(px + 16, G - 77, 0.72); else paper(px + 18, G - 52, 0.72, { dash: 1, a: 0.6 + 0.4 * Math.sin(now * 3) });
  };

  return [
    { // 一：难民带着证件越过边界；无国籍者没离开家，却没有证件。证件是打开五扇门的那一环
      dur: 17, still: 9.6, label: { zh: '难民带着证件离开，无国籍者没走却没有证件；这一环断了，门都不开。', en: 'A refugee leaves with papers; a stateless person stays with none. Break that link and the doors stay shut.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.6, 6.4), b = ramp(t, 5.8, 6.6) * (1 - ramp(t, 11.2, 12)), c = ramp(t, 11.4, 12.2);
        fade(a, () => {
          ground(24, 376);
          glow(44, G - 30, 58, 0.26 + 0.14 * Math.sin(now * 3), '255,84,60'); door(44, G, 30, 58, 0, WOOD);
          line([[122, 132], [122, G]], ink(0.5), 1.6, [5, 4]);
          const w = ramp(t, 0.7, 4), x = lerp(74, 176, w), mv = w > 0.01 && w < 0.99;
          suitcase(x - 7, G - 17, 0.9); shade(x); person('a1', x, G, { k: 0.9, step: mv ? now * 7 : null, h1: [17, -60] }); paper(x + 15, G - 55, 0.74);
          door(350, G, 30, 58, 0.3 + 0.06 * Math.sin(now * 1.3), WOOD);
          shade(294); person('a2', 294, G, { k: 0.9, h1: [20, -58 + Math.sin(now * 1.6) * 2], nod: 0.18, breath: Math.sin(now * 2) * 0.5 }); paper(313, G - 53 + Math.sin(now * 1.6) * 1.8, 0.74, { dash: 1, a: 0.55 + 0.45 * Math.sin(now * 2.6) });
          ring(294, 132, 8, 0.5 + 0.4 * Math.sin(now * 2.6)); line([[294, 142], [294, 150]], ink(0.3), 1, [2, 3]);
        });
        fade(b, () => row(true, ramp(t, 6.4, 10.9), 0, 'a1', now));
        fade(c, () => row(false, ramp(t, 12.8, 16.2), ramp(t, 11.9, 12.9), 'a2', now));
      },
    },
    { // 二：证件上的权利一行行被划掉，印被收走；32 扇门几乎全关，一艘船被三个港口拒绝；空椅子，然后是一个受公法保障的家
      dur: 17, still: 9.9, label: { zh: '权利一行行被划掉，国籍被收走；三十二扇门几乎全关，船被三个港口拒绝。', en: 'Rights struck off line by line, then nationality; 32 doors nearly all shut, and three ports turn a ship away.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.4, 6.2), b = ramp(t, 5.6, 6.4) * (1 - ramp(t, 11.4, 12.2)), c = ramp(t, 11.6, 12.4);
        fade(a, () => {
          ground(40, 360); const lines = 1 - ramp(t, 0.9, 3), sealA = 1 - ramp(t, 3.9, 4.4), dash = ramp(t, 4.5, 5.1), press = ramp(t, 3.2, 3.9) * (1 - ramp(t, 4.4, 5)), o = { lines, sealA, dash };
          shade(96); person('ref', 96, G, { k: 1, h1: [30, -62], nod: 0.3 * ramp(t, 3.8, 5), breath: Math.sin(now * 2) * 0.5 }); paper(128, G - 60, 0.8, o);
          line([[136, G - 70], [198, 96]], ink(0.22), 1, [3, 4]); line([[136, G - 50], [198, 206]], ink(0.22), 1, [3, 4]);
          paper(240, 150, 5, o);
          for (let n = 0; n < 3; n++) { const k = cl((1 - lines) * 3 - n); if (k > 0.02 && dash < 0.5) limb([[210, 153.7 - n * 19], [210 + (n ? 60 : 40) * k, 153.7 - n * 19]], `rgba(194,65,60,${0.85 * (1 - dash * 2)})`, 2.4); }
          put(256, lerp(84, 168, press), 1, () => { box(-5, -34, 10, 26, '#6f4a30', 3); box(-14, -12, 28, 12, '#3d3a44', 2); });
        });
        fade(b, () => {
          for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const n = r * 8 + i, shut = ramp(t, 6.3 + n * 0.075, 6.8 + n * 0.075); door(74 + i * 36, 52 + r * 30, 18, 22, n === 19 ? lerp(0.7, 0.3, shut) : 0.7 * (1 - shut), (r + i) % 2 ? SLATE : WOOD); }
          const sx = lerp(72, 226, ramp(t, 6.4, 9.2)) - 130 * ramp(t, 10.1, 11.9), flip = lerp(1, -1, ramp(t, 9.6, 10.2));
          waves(34, 282, 238, now); ship(sx, 236 + Math.sin(now * 1.8) * 1.2, 0.8, Math.abs(flip) < 0.05 ? 0.05 : flip, now);
          box(284, 236, 92, 5, ink(0.4), 2); for (let j = 0; j < 3; j++) { limb([[294 + j * 30, 241], [294 + j * 30, 256]], ink(0.3), 2.4); door(300 + j * 30, 236, 18, 36, 0.6 * (1 - ramp(t, 8.6 + j * 0.4, 9.1 + j * 0.4)), SLATE); }
        });
        fade(c, () => {
          ground(40, 360); door(66, G, 34, 64, 0, '#6c5a50'); shade(140, 18); chair(140, G, 1.25); paper(142, G - 31, 0.62, { dash: 1, rot: 0.2 }); suitcase(182, G, 1.15);
          for (let n = 0; n < 7; n++) { const u = mod(now * 0.16 + n / 7); oval(112 + n * 13 + Math.sin(now * 0.8 + n) * 4, lerp(196, 120, u), 1.2, 1.2, ink(0.42 * Math.sin(Math.PI * u))); }
          const p = ramp(t, 13.2, 15.4); home(292, G, 78, 56, p, { open: 0.55 * ramp(t, 15.2, 16), paperA: ramp(t, 14.8, 15.6) });
        });
      },
    },
    { // 三：一边建起了家；原来住在这片地上的人走到线外面；后来另一群人也离开别处的家到这里来。然后：两把伞，问题传给下一代
      dur: 16, still: 9.2, label: { zh: '一边建起了有保障的家，另一边七十多万人离开家园，问题传给了下一代。', en: 'One people gains a secured home; over 700,000 others leave theirs, and the problem passes to the next generation.' },
      draw(t, now) {
        const a = 1 - ramp(t, 10.6, 11.4), b = ramp(t, 10.8, 11.6);
        fade(a, () => {
          limb([[70, G + 3], [262, G + 3]], ink(0.3), 2.4); line([[24, G + 3], [64, G + 3]], ink(0.25), 1.4, [3, 4]); line([[268, G + 3], [376, G + 3]], ink(0.25), 1.4, [3, 4]);
          const L = ramp(t, 0.6, 1.6); if (L > 0.01) line([[168, G - (G - 104) * L], [168, G]], ink(0.55), 1.6, [5, 4]);
          home(112, G, 70, 66, ramp(t, 2, 4.2), { open: 0.5 * ramp(t, 4.2, 5), paperA: ramp(t, 3.8, 4.6) });
          for (let n = 0; n < 3; n++) mini([88, 104, 150][n], G, 1.4, OCHRE);
          // 原来住在这里的七个小人，带着包袱走到线外
          [84, 132, 182, 202, 222, 240, 256].forEach((x0, i) => { const u = ramp(t, 5.8 - i * 0.26, 8.6 - i * 0.26), x = lerp(x0, 290 + i * 13, u), hop = u > 0.01 && u < 0.99 ? Math.abs(Math.sin(now * 9 + i)) * 1.8 : 0; if (u > 0.02) box(x + 3.4, G - 8 - hop, 4.6, 5.4, '#9a6a48', 1.2); mini(x, G - hop, 1.4, TEAL); });
          paper(330, G - 46 + Math.sin(now * 1.6) * 1.5, 0.74, { dash: 1, a: ramp(t, 8.2, 9) * (0.6 + 0.4 * Math.sin(now * 2.6)) });
          // 后来：另一边的门也关上，八个小人从别处来到这里
          const inA = ramp(t, 6.2, 6.9); door(36, G, 20, 40, 0.55 * inA * (1 - ramp(t, 9.4, 10.2)), SLATE, inA);
          for (let j = 0; j < 8; j++) { const u = ramp(t, 7 + j * 0.16, 9.4 + j * 0.16), x = lerp(52 - j * 0.6, 150 - j * 9.6, u), hop = u > 0.01 && u < 0.99 ? Math.abs(Math.sin(now * 9 + j * 2)) * 1.8 : 0; fade(inA, () => { box(x + 3.4, G - 8 - hop, 4.6, 5.4, '#9a6a48', 1.2); mini(x, G - hop, 1.4, OCHRE); }); }
        });
        fade(b, () => {
          ground(24, 376); const U = [[112, 150, 80], [302, 166, 58]], top = (x) => { for (const [x0, y0, r] of U) if (Math.abs(x - x0) < r) return y0 - 0.5 * Math.sqrt(r * r - (x - x0) ** 2); return G; };
          for (let n = 0; n < 14; n++) { const x = 34 + n * 25.4, u = mod(now * 0.8 + n * 0.37), y = lerp(62, top(x), u); limb([[x, y - 6], [x, y]], ink(0.3 * Math.min(1, u * 5, (1 - u) * 12)), 1.1); }
          umbrella(112, 150, 80, '#5b7893'); umbrella(302, 166, 58, '#a9805c');
          for (let n = 0; n < 10; n++) mini(52 + n * 13.2, G - Math.abs(Math.sin(now * 1.2 + n)) * 0.8, 1.4, '#8c93a3');
          for (let n = 0; n < 7; n++) mini(264 + n * 12.6, G, 1.4, TEAL);
          for (let n = 0; n < 6; n++) { const p = ramp(t, 12.4 + n * 0.2, 12.9 + n * 0.2); fade(p, () => mini(270 + n * 12.6, G + (1 - p) * 4, 1.02, '#62b0a9')); }
          for (let n = 0; n < 5; n++) { const p = ramp(t, 13.9 + n * 0.2, 14.4 + n * 0.2); fade(p, () => mini(276 + n * 12.6, G + (1 - p) * 4, 0.72, '#7cc4bd')); }
          const h1 = ramp(t, 12.8, 13.6), h2 = ramp(t, 14.3, 15.1); paper(lerp(lerp(286, 304, h1), 322, h2), lerp(lerp(G - 46, G - 37, h1), G - 29, h2) - Math.sin(Math.PI * h1) * 9 - Math.sin(Math.PI * h2) * 9, lerp(lerp(0.74, 0.62, h1), 0.5, h2), { dash: 1 });
        });
      },
    },
    { // 四：公约挡得住「送回去」；三条出路的门都只开一条缝，队伍尽头没有柜台；250 个点里只走了不到 4 个
      dur: 17, still: 14.8, label: { zh: '公约挡得住送回去，却不保证出口：约二百五十万人要安置，一年只走约三万七。', en: 'The convention blocks sending people back but promises no exit: about 2.5 million need resettling, about 37,000 left.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.4, 6.2), b = ramp(t, 5.6, 6.4) * (1 - ramp(t, 11, 11.8)), c = ramp(t, 11.2, 12);
        fade(a, () => {
          ground(30, 370); glow(56, G - 44, 66, 0.3 + 0.16 * Math.sin(now * 3), '255,84,60');
          const px = 256 - 82 * ramp(t, 0.8, 2.4) + 12 * ramp(t, 2.5, 3.1) - 12 * ramp(t, 3.6, 4.4), hit = Math.max(bell(t, 2.45), bell(t, 4.45)), mv = (t > 0.8 && t < 2.4) || (t > 3.6 && t < 4.4);
          limb([[128, G], [128, G - 40]], ink(0.6), 3.4); glow(128, G - 74, 62, 0.6 * hit, '120,190,255'); paper(128, G - 74, 2.7);
          for (let n = 0; n < 3; n++) { const u = mod(now * 0.55 + n / 3), x = lerp(366, px + 22, u); limb([[x + 7, G - 60], [x, G - 52], [x + 7, G - 44]], ink(0.6 * Math.sin(Math.PI * u)), 2.2); }
          shade(px); person('walker', px, G, { k: 0.92, step: mv ? now * 7 : null, lean: 0.12 * (mv ? 1 : 0.3), h1: [22, -60], breath: Math.sin(now * 2) * 0.5 }); paper(px + 20, G - 55, 0.7, { dash: 1 });
        });
        fade(b, () => {
          ground(24, 376);
          for (let n = 0; n < 10; n++) { const k = n < 7 ? ramp(t, 7 + n * 0.5, 8 + n * 0.5) : 0; mini(40 + n * 17 + Math.sin(now * 0.9 + n) * 1.2, G, 1.5, mix([111, 143, 174], [138, 134, 142], k), mix([184, 133, 94], [150, 138, 130], k)); }
          g.setLineDash([3, 3]); g.strokeStyle = ink(0.5); g.lineWidth = 1.2; g.strokeRect(212, G - 30, 32, 30); g.setLineDash([]);
          for (let j = 0; j < 3; j++) { const x = 278 + j * 39; icon([1, 0, 3][j], x, 172, 1.05, 0.9); door(x, G, 26, 56, 0.14 * Math.max(0, Math.sin(now * 0.9 + j * 2.1)), j % 2 ? WOOD : SLATE); }
          const cyc = cl((t - 6.4) / 0.9, 0, 4.999), f = mod(cyc), n5 = Math.floor(cyc); hourglass(118, 132, 1.5, cl(f / 0.82), f > 0.82 ? Math.PI * (f - 0.82) / 0.18 : 0);
          for (let n = 0; n < 5; n++) oval(98 + n * 10, 168, 2.4, 2.4, n <= n5 && t > 6.4 ? '#e0a531' : ink(0.25));
        });
        fade(c, () => {
          ground(24, 376);
          for (let j = 0; j < 5; j++) door(264 + j * 24, G, 18, 42, j === 2 ? 0.2 + 0.45 * ramp(t, 12.6, 13.2) : 0.3 * Math.max(0, Math.sin(now * 1.3 - j * 1.2)) ** 2, j % 2 ? WOOD : SLATE);
          // 250 个点，一个点一万人；走掉的不到 4 个
          for (let r = 0; r < 10; r++) for (let i = 0; i < 25; i++) {
            const x0 = 30 + i * 8.4, y0 = 142 + r * 9 + Math.sin(now * 1.4 + i * 0.7 + r) * 0.7, j = i === 24 && r >= 3 && r <= 6 ? r - 3 : -1;
            if (j < 0) { oval(x0, y0, 2.6, 2.6, '#8fa3bf'); continue; }
            const u = ramp(t, 13 + j * 0.7, 14.5 + j * 0.7), x = lerp(x0, 312, u), y = lerp(y0, G - 20, u) - Math.sin(Math.PI * u) * 20; fade(1 - ramp(u, 0.9, 1), () => { if (u > 0.02) glow(x, y, 12, 0.5, '255,214,120'); oval(x, y, 3, 3, mix([143, 163, 191], [242, 193, 78], u * 4)); });
          }
        });
      },
    },
    { // 五：全关把人困在危险里，全开压歪了住房、学校、钱；留着边界，脚下铺六块最低权利；早点把链剪断
      dur: 17, still: 9.8, label: { zh: '不是全关也不是全开：留着边界，脚下铺一层最低权利，早点把链剪断。', en: 'Neither sealed nor borderless: keep the border, lay a floor of rights underfoot, and cut the chain early.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.2, 6), b = ramp(t, 5.4, 6.2) * (1 - ramp(t, 11.2, 12)), c = ramp(t, 11.4, 12.2);
        fade(a, () => {
          ground(24, 376); glow(46, G - 44, 62, 0.3 + 0.16 * Math.sin(now * 3), '255,84,60');
          for (let r = 0; r < 7; r++) box(140 + (r % 2) * 3, G - 16 - r * 16, 22, 15, ink(r % 2 ? 0.4 : 0.55), 1.5);
          const push = Math.sin(now * 2.4) * 2; shade(104); person('walker', 104, G, { k: 0.92, lean: 0.14, h1: [34 + push, -72], h2: [32 + push, -52], breath: Math.sin(now * 2) * 0.5 });
          line([[186, 120], [186, G]], ink(0.2), 1, [2, 5]);
          const tilt = (0.02 + 0.1 * ramp(t, 0.8, 4.6)) * Math.sin(now * 2.3) + 0.06 * ramp(t, 2, 5);
          put(318, G, 1, () => { for (let n = 0; n < 3; n++) { box(-20, -28 - n * 28, 40, 27, ink(0.16), 2); limb([[-20, -28 - n * 28], [20, -28 - n * 28], [20, -1 - n * 28], [-20, -1 - n * 28], [-20, -28 - n * 28]], ink(0.45), 1.2); if (n < 2) icon(n + 1, 0, -14 - n * 28, 1.3); else coin(0, -70, 8); } }, tilt);
          for (let n = 0; n < 11; n++) { const u = mod(now * 0.22 + n / 11), x = lerp(200, 292, u); fade(Math.min(1, u * 6, (1 - u) * 5), () => mini(x, G - Math.abs(Math.sin(now * 9 + n)) * 1.6, 1.3, [OCHRE, TEAL, '#8c93a3', '#b0688a'][n % 4])); }
        });
        fade(b, () => {
          const F = 232, C = ['#5b7893', '#7fae8f', '#c9975a', '#b0688a', '#6f8fae', '#a9805c'];
          limb([[300, F], [374, F]], ink(0.3), 2);
          [6, 0, 2, 5, 1, 7].forEach((ic, i) => { const p = ramp(t, 6.2 + i * 0.7, 6.7 + i * 0.7), x = 36 + i * 44; fade(p, () => put(0, -(1 - p) * 26, 1, () => { box(x + 1, F, 42, 28, ink(0.14), 3); box(x + 1, F, 42, 4, C[i], 2); icon(ic, x + 22, F + 16.5, 0.92); })); });
          line([[338, 44], [338, 108]], ink(0.5), 1.6, [5, 4]); for (let r = 0; r < 4; r++) box(326 + (r % 2) * 3, 110 + r * 16, 22, 15, ink(r % 2 ? 0.4 : 0.55), 1.5);
          door(338, F, 26, 54, 0.75 * ramp(t, 10.2, 11), SLATE);
          const u = ramp(t, 7.2, 11), px = lerp(58, 286, u); person('walker', px, F, { k: 0.76, step: u > 0.01 && u < 0.99 ? now * 7 : null, h1: [18, -60], breath: Math.sin(now * 2) * 0.4 }); paper(px + 15, F - 46, 0.66, { dash: 1 - ramp(t, 6.5, 7.1) });
        });
        fade(c, () => {
          ground(24, 376); const cut = ramp(t, 12.8, 13.4), blue = ramp(t, 13.4, 14.2);
          for (let i = 4; i >= 0; i--) {
            const x = 78 + i * 61, q = i ? ramp(t, 13.4 + i * 0.14, 14.6 + i * 0.14) : 0, sway = Math.sin(now * 1.6 + i) * 1.4 * (1 - q);
            fade(1 - q, () => put(x, 92 + sway + q * q * 70, 1, () => {
              link(0, 0, 70, 22, i ? mix([125, 143, 168], [204, 84, 70], i / 4) : mix([125, 143, 168], [63, 143, 199], blue), 5);
              if (i === 0) { limb([[0, 40], [0, 51]], ink(0.5), 1.2); g.beginPath(); g.ellipse(0, 40, 12, 8, 0, Math.PI, TAU); g.closePath(); fade(blue, () => { g.fillStyle = BLUE; g.fill(); }); g.setLineDash([2.4, 2.4]); g.strokeStyle = ink(0.6 * (1 - blue)); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); }
              if (i === 1) paper(0, 40, 0.66, { dash: 1 });
              if (i === 2) { line([[-4, 28], [-4, 52]], ink(0.4), 1, [2, 3]); mini(-13, 50, 1.1, '#8c93a3'); mini(-22, 50, 1.1, '#8c93a3'); mini(10, 50, 1.1, '#6f8fae'); }
              if (i === 3) { mini(-5, 50, 1.2, '#6f8fae'); mini(6, 50, 0.76, '#93b3d0'); }
              if (i === 4) { glow(0, 42, 22, 0.5 + 0.2 * Math.sin(now * 4), '255,84,60'); box(-13, 35, 12, 14, ink(0.55), 1.5); box(1, 35, 12, 14, ink(0.4), 1.5); }
            }, q * (i % 2 ? 0.5 : -0.5)));
          }
          fade(1 - ramp(t, 13.6, 14.4), () => put(109, lerp(52, 92, ramp(t, 12, 12.8)), 1, () => { const o = 0.5 * (1 - cut); for (const s of [-1, 1]) { limb([[s * Math.sin(o) * -9, -20], [s * Math.sin(o) * 9, 12]], '#aab3c2', 2.6); oval(s * Math.sin(o) * -9 - s * 2, -24, 3.6, 3.6, '#c2584a'); } }));
          const u = ramp(t, 14.2, 16.3), px = lerp(74, 268, u); door(326, G, 36, 64, 0.75 * ramp(t, 14.4, 15.4), WOOD);
          shade(px); person('walker', px, G, { k: 0.85, step: u > 0.01 && u < 0.99 ? now * 7 : null, h1: [19, -60], nod: 0.2 * (1 - blue), breath: Math.sin(now * 2) * 0.5 }); paper(px + 17, G - 52, 0.72, { dash: 1 - ramp(t, 13.6, 14.2) });
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
