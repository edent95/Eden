// 《Penney's game：为什么后手稳赢》旁边那条片子：六节六段，连着演，没有背景。
// 贯穿全片的是那一串抛出来的硬币（金面 = 正面，深蓝面 = 反面）和两个人各自的牌：先手蓝框，后手绿框。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props, plain, SKIN, SKIN2, DARK } from './props.js';

const BLUE = '#4f86c6', GREEN = '#4fae7a', RGB = ['79,134,198', '79,174,122'], COL = [BLUE, GREEN], RED = '#d9624e';

export const chapters = (K) => {
  const { g } = K, S = cast(K, { ...LOOKS, first: plain(SKIN2, DARK, BLUE, '#3f6fa8', '#4a5270', '#3b425c'), second: plain(SKIN, '#2a2226', GREEN, '#3f9163', '#5f5874', '#4b455e') }), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, G, ground, shade, coin } = props(K, S);

  const ring = (x, y, r, c, w = 1.2) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const rbox = (x, y, w, h, c, lw = 2, r = 6, dash = null) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.strokeStyle = c; g.lineWidth = lw; if (dash) g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
  /** 硬币的一面：h 真 = 金面（正），假 = 深蓝面（反） */
  const face = (x, y, r, h, a = 1) => (h ? coin(x, y, r, a) : fade(a, () => { oval(x, y + r * 0.1, r, r, '#262c44'); oval(x, y, r * 0.96, r * 0.96, '#5b6791'); oval(x, y, r * 0.66, r * 0.66, '#434d76'); oval(x - r * 0.3, y - r * 0.42, r * 0.22, r * 0.12, '#aab4d8', -0.6); ring(x, y, r * 0.98, ink(0.3), 0.8); }));
  /** 翻着的硬币：ph = 0 时正好露出 h 那一面 */
  const spin = (x, y, r, h, ph, a = 1) => { const w = Math.cos(ph); g.save(); g.translate(x, y); g.scale(Math.max(0.12, Math.abs(w)), 1); face(0, 0, r, w >= 0 ? h : !h, a); g.restore(); };
  const cardX = (cx, i, n, r) => cx + (i - (n - 1) / 2) * (r * 2 + 4);
  /** 一个人挑的序列：who 0 先手（蓝框）1 后手（绿框）；show 已经放上去几枚 */
  const card = (cx, cy, pat, r, who, { lit = 0, a = 1, show = pat.length } = {}) => fade(a, () => {
    const n = pat.length, w = n * (r * 2 + 4) + 6, h = r * 2 + 10;
    if (lit > 0.02) glow(cx, cy, w * 0.9, 0.55 * lit, RGB[who]);
    box(cx - w / 2, cy - h / 2, w, h, ink(0.07), r * 0.6); rbox(cx - w / 2, cy - h / 2, w, h, COL[who], Math.max(1.4, r * 0.2), r * 0.6);
    for (let i = 0; i < n; i++) { const x = cardX(cx, i, n, r); if (i < show) face(x, cy, r, pat[i] === 'H'); else ring(x, cy, r * 0.9, ink(0.22), 1); }
  });
  /** 一排小圆点：n 局里后手赢 win 局（绿），其余先手（蓝）；中间一道线是一半 */
  const pips = (cx, y, n, win, grow = 1, a = 1) => fade(a, () => { limb([[cx, y - 11], [cx, y + 11]], ink(0.5), 1.4); for (let i = 0; i < n; i++) { const k = cl(grow * n - i); if (k > 0.02) oval(cx + (i - (n - 1) / 2) * 16, y, 5.8 * k, 5.8 * k, i < win ? GREEN : BLUE); } });

  /** 同一串里赛跑：s 是抛出来的那一串，p1 先手、p2 后手；第 i 枚在 t0 + i * gap 落下 */
  const race = (p1, p2, s, t, now, t0, gap) => {
    const n = s.length, X = (i) => 200 - (n - 1) * 20 + i * 40, Y = 84, L = (i) => t0 + i * gap;
    const end = (p) => { const k = s.indexOf(p); return k < 0 ? -1 : k + 2; }, e1 = end(p1), e2 = end(p2);
    const w2 = e2 >= 0 ? ramp(t, L(e2), L(e2) + 0.5) : 0, w1 = e1 >= 0 ? ramp(t, L(e1), L(e1) + 0.5) : 0, beat = 0.75 + 0.25 * Math.sin(now * 4);
    ground(30, 370); limb([[X(0) - 26, Y + 22], [X(n - 1) + 26, Y + 22]], ink(0.2), 1.4);
    if (w2 > 0.02) { glow(X(e2 - 1), Y, 86, 0.4 * w2 * beat, RGB[1]); fade(w2, () => { g.setLineDash([3, 4]); limb([[X(e2 - 1) + 30, Y + 20], [330, 134]], GREEN, 1.6); g.setLineDash([]); }); }
    let landed = 0;
    for (let i = 0; i < n; i++) { const u = cl((t - (L(i) - 0.7)) / 0.7); if (u >= 1) { landed = i + 1; face(X(i), Y, 13, s[i] === 'H'); } else { ring(X(i), Y, 12, ink(0.18), 1.2); if (u > 0) spin(X(i), lerp(38, Y, u * u), 13, s[i] === 'H', (1 - u) * TAU * 1.5, Math.min(1, u * 4)); } }
    if (landed >= 3 && w2 < 0.5) rbox(X(Math.min(landed, e2 < 0 ? n : e2 + 1) - 3) - 18, Y - 18, 116, 36, ink(0.5), 1.4, 9, [3, 3]);
    fade(w2, () => rbox(X(e2 - 2) - 18, Y - 18, 116, 36, GREEN, 3, 9));
    fade(w1 * 0.75, () => rbox(X(e1 - 2) - 23, Y - 23, 126, 46, BLUE, 1.6, 11, [4, 4]));
    shade(70); person('first', 70, G, { k: 0.8, nod: 0.3 * w2, h1: w2 > 0.5 ? undefined : [26, -58 + Math.sin(now * 1.4) * 2] }); card(70, 150, p1, 7, 0);
    shade(330); person('second', 330, G, { k: 0.8, face: -1, h1: w2 > 0.5 ? [24, -86 + Math.sin(now * 5) * 3] : [26, -58 + Math.sin(now * 1.4 + 1) * 2] }); card(330, 150, p2, 7, 1, { lit: w2 * beat });
  };

  const ALL = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
  /** 天平：tilt > 0 左边沉；返回两个盘子的位置 */
  const scale = (cx, tilt) => {
    const by = 112, hl = 92, dx = Math.cos(tilt) * hl, dy = Math.sin(tilt) * hl, Lp = [cx - dx, by + dy], Rp = [cx + dx, by - dy];
    limb([[cx, by], [cx, G]], ink(0.5), 4); poly([[cx - 26, G + 3], [cx + 26, G + 3], [cx + 8, G - 10], [cx - 8, G - 10]], ink(0.5));
    poly([[cx - 5, by - 34], [cx + 5, by - 34], [cx, by - 26]], ink(0.6)); limb([[cx, by], [cx + Math.sin(tilt) * -22, by - Math.cos(tilt) * 22]], ink(0.75), 2);
    limb([Lp, Rp], ink(0.75), 4); oval(cx, by, 5, 5, '#c9975a');
    for (const p of [Lp, Rp]) { limb([[p[0] - 30, p[1] + 40], p, [p[0] + 30, p[1] + 40]], ink(0.35), 1.2); limb([[p[0] - 40, p[1] + 40], [p[0] + 40, p[1] + 40]], ink(0.7), 3.4); }
    return [[Lp[0], Lp[1] + 24], [Rp[0], Rp[1] + 24]];
  };

  return [
    { // 一：八格一样大的转盘；换成同一串里赛跑，后手的先到
      dur: 16, still: 13.4, label: { zh: '八种结果机会一样大；可是在同一串里赛跑，后选的序列先到。', en: 'All eight outcomes are equally likely, yet in one running stream the second pick shows up first.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.8, 6.5), b = ramp(t, 6, 6.7);
        fade(a, () => {
          ground(30, 370); const cx = 200, cy = 140, R = 90, W = TAU / 8, A0 = Math.PI - W / 2, ang = t * 1.5, hit = Math.floor(mod(ang, TAU) / W);
          for (let i = 0; i < 8; i++) {
            const a0 = A0 + i * W, am = a0 + W / 2;
            g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a0 + W); g.closePath(); g.fillStyle = i === hit ? 'rgba(244,198,83,0.3)' : ink(i % 2 ? 0.05 : 0.11); g.fill();
            for (let j = 0; j < 3; j++) face(cx + Math.cos(am) * (R * 0.42 + j * 14.5), cy + Math.sin(am) * (R * 0.42 + j * 14.5), 6, ALL[i][j] === 'H');
            if (i === 0 || i === 4) { g.beginPath(); g.arc(cx, cy, R + 5, a0 + 0.04, a0 + W - 0.04); g.strokeStyle = i ? GREEN : BLUE; g.lineWidth = 4; g.lineCap = 'round'; g.stroke(); }
          }
          ring(cx, cy, R, ink(0.4), 1.4); const pa = A0 + mod(ang, TAU); limb([[cx, cy], [cx + Math.cos(pa) * 26, cy + Math.sin(pa) * 26]], ink(0.8), 2.6); oval(cx, cy, 5, 5, '#c9975a');
          shade(52); person('first', 52, G, { k: 0.85, h1: [36, -86 + Math.sin(now * 1.6) * 2] }); shade(348); person('second', 348, G, { k: 0.85, face: -1, h1: [36, -86 + Math.sin(now * 1.6 + 2) * 2] });
        });
        fade(b, () => race('HHT', 'THH', 'HTTHH', t, now, 7.6, 1.1));
      },
    },
    { // 二：抄前两个，补上中间那个的反面；反错成第一个，就输多赢少
      dur: 16, still: 4.7, label: { zh: '抄先手的前两个，前面补上中间那个的反面；反错一个就输多赢少。', en: 'Copy the first two flips and put the opposite of the middle one in front; flip the wrong one and you lose more than you win.' },
      draw(t, now) {
        ground(30, 370); const wrong = ramp(t, 13.2, 14);
        shade(56); person('first', 56, G, { k: 0.85, h1: [40, -96 + Math.sin(now * 1.5) * 2] }); shade(344); person('second', 344, G, { k: 0.85, face: -1, nod: 0.32 * wrong, h1: wrong > 0.5 ? undefined : [40, -62 + Math.sin(now * 1.5 + 1) * 2] });
        const X = (i) => 166 + i * 34, Y1 = 96, Y2 = 180, R = 13;
        const rule = (p, reply, tt, a, miss, n, win) => fade(a, () => {
          card(200, Y1, p, R, 0); card(200, Y2, reply, R, 1, { show: 0, lit: ramp(tt, 3.6, 4.1) * (miss ? 0 : 0.7) });
          const H = (i) => p[i] === 'H', mark = miss ? 0 : 1, pulse = ramp(tt, 1.9, 2.3) * (1 - ramp(tt, 3.4, 3.8));
          if (pulse > 0.02) ring(X(mark), Y1, R + 4 + Math.sin(now * 6) * 1.2, `rgba(217,98,78,${pulse})`, 2.4);
          if (miss) { // 错的做法：三枚照抄下来，再把第一枚翻面
            const d = ramp(tt, 0.5, 1.8), f = ramp(tt, 2.3, 3.5);
            for (let i = 0; i < 3; i++) { const y = lerp(Y1, Y2, d); if (d < 0.02) continue; if (i === 0) spin(X(0), y, R, H(0), f * Math.PI, d); else face(X(i), y, R, H(i), d); }
          } else { // 对的做法：前两枚往右下挪一格，中间那枚翻面绕到最前面
            const d = ramp(tt, 0.5, 1.8), f = ramp(tt, 2.2, 3.6);
            for (let i = 0; i < 2; i++) if (d > 0.02) face(lerp(X(i), X(i + 1), d), lerp(Y1, Y2, d), R, H(i), Math.min(1, d * 3));
            if (f > 0.02) spin(lerp(X(1), X(0), f) - Math.sin(Math.PI * f) * 52, lerp(Y1, Y2, f), R, H(1), f * Math.PI, Math.min(1, f * 4));
          }
          pips(200, 224, n, win, ramp(tt, 3.7, 4.6));
        });
        rule('HHT', 'THH', t, 1 - ramp(t, 4.9, 5.5), 0, 8, 6);
        rule('HTH', 'HHT', t - 5.1, ramp(t, 5.1, 5.7) * (1 - ramp(t, 9.9, 10.5)), 0, 6, 4);
        rule('HHT', 'THT', t - 10.1, ramp(t, 10.1, 10.7), 1, 8, 3);
      },
    },
    { // 三：八种对局逐行；最极端那一行：三连正面前出过反面，后手已先完成
      dur: 16, still: 13.6, label: { zh: '八种对局后手都占多数；三连正面前只要出过反面，后手已先完成。', en: 'In all eight match-ups the second player holds the larger share; once a tail lands before three heads, their pattern is already done.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.6, 7.3), b = ramp(t, 6.8, 7.5);
        fade(a, () => {
          const ROWS = [['HHH', 'THH', 7 / 8], ['HHT', 'THH', 3 / 4], ['HTH', 'HHT', 2 / 3], ['HTT', 'HHT', 2 / 3], ['THH', 'TTH', 2 / 3], ['THT', 'TTH', 2 / 3], ['TTH', 'HTT', 3 / 4], ['TTT', 'HTT', 7 / 8]];
          for (const x0 of [26, 206]) { g.setLineDash([2, 3]); limb([[x0 + 114 + 36, 44], [x0 + 114 + 36, 228]], ink(0.5), 1.2); g.setLineDash([]); }
          ROWS.forEach(([p, q, f], i) => {
            const x0 = i < 4 ? 26 : 206, y = 66 + (i % 4) * 46, s = 0.4 + i * 0.55, in1 = ramp(t, s, s + 0.4), in2 = ramp(t, s + 0.3, s + 0.7), gr = ramp(t, s + 0.6, s + 1.5);
            card(x0 + 27, y, p, 5.5, 0, { a: in1 }); card(x0 + 83, y, q, 5.5, 1, { a: in2 });
            fade(in2, () => { box(x0 + 114, y - 5, 54, 10, BLUE, 3); if (gr > 0.02) box(x0 + 114, y - 5, 54 * f * gr, 10, GREEN, 3); const u = mod(now * 0.5 + i * 0.13); if (gr > 0.98) box(x0 + 114 + u * 54 * f - 2, y - 5, 4, 10, 'rgba(255,255,255,0.4)', 2); });
          });
        });
        fade(b, () => race('HHH', 'THH', 'HHTHHH', t, now, 8, 1));
      },
    },
    { // 四：等的长短不一样；可是胜负绕成一个圈
      dur: 16, still: 12.6, label: { zh: '等待有长有短，胜负却绕成一圈：没有最强的序列，只有最好的回应。', en: 'Waits differ in length, but the wins go round in a circle: no strongest sequence, only a best reply.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.4, 7.1), b = ramp(t, 6.6, 7.3);
        fade(a, () => {
          const p = cl((t - 0.7) / 4.4) * 14;
          [['HHH', 14], ['HTH', 10], ['THH', 8]].forEach(([pat, n], r) => {
            const y = 78 + r * 62, X = (i) => 104 + i * 19.5, done = cl(p - n + 1);
            card(50, y, pat, 6, r === 2 ? 1 : 0); limb([[X(0) - 8, y + 14], [X(13) + 8, y + 14]], ink(0.14), 1.2);
            if (done > 0.5) glow(X(n - 2), y, 44, 0.4 * (0.75 + 0.25 * Math.sin(now * 4)), '255,214,120');
            for (let i = 0; i < 14; i++) { const k = cl(p - i); if (i >= n) { if (r) continue; } if (i >= n - 3 && i < n) { if (k > 0.02) face(X(i), y, 7.4 * k, pat[i - n + 3] === 'H'); else ring(X(i), y, 6.6, ink(0.2), 1); } else if (i < n) { oval(X(i), y, 2.2 + 1.6 * k, 2.2 + 1.6 * k, ink(0.16 + 0.4 * k)); } }
            if (p < n && p > 0) { const hx = X(Math.min(n - 1, p)); limb([[hx, y - 15], [hx, y - 10]], ink(0.7), 2); }
          });
        });
        fade(b, () => {
          const cx = 200, cy = 140, rx = 116, ry = 84, C = [['THH', 0, -1], ['HHT', 1, 0], ['HTT', 0, 1], ['TTH', -1, 0]], on = Math.floor(mod((t - 7.4) / 1.5, 4)), u = mod((t - 7.4) / 1.5, 1);
          const P = (q) => [cx + Math.cos(q) * rx, cy + Math.sin(q) * ry];
          for (let i = 0; i < 4; i++) {
            const base = -Math.PI / 2 + i * Math.PI / 2, a0 = base + (i % 2 ? 0.3 : 0.52), a1 = base + Math.PI / 2 - (i % 2 ? 0.52 : 0.3), sh = ramp(t, 7.2 + i * 0.5, 7.9 + i * 0.5), hot = i === on, w = i % 2 ? 2.2 : 4.4, c = hot ? '#f0a23a' : ink(0.5);
            fade(sh, () => {
              g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, a0, a1 - 0.06); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
              const e = P(a1), tx = -Math.sin(a1) * rx, ty = Math.cos(a1) * ry, l = Math.hypot(tx, ty), ux = tx / l, uy = ty / l, s = 6 + w;
              poly([e, [e[0] - ux * s * 1.5 - uy * s * 0.8, e[1] - uy * s * 1.5 + ux * s * 0.8], [e[0] - ux * s * 1.5 + uy * s * 0.8, e[1] - uy * s * 1.5 - ux * s * 0.8]], c);
              if (hot) { const d = P(lerp(a0, a1, u)); glow(d[0], d[1], 16, 0.7, '255,190,90'); oval(d[0], d[1], 3.4, 3.4, '#ffd98a'); }
            });
          }
          C.forEach(([pat, dx, dy], i) => { const hot = i === on, lost = i === (on + 1) % 4; card(cx + dx * rx, cy + dy * ry, pat, 9, hot ? 1 : 0, { a: ramp(t, 6.9 + i * 0.5, 7.5 + i * 0.5) * (lost ? 1 - 0.35 * Math.sin(Math.PI * u) : 1), lit: hot ? 0.8 : 0 }); });
          oval(cx, cy, 3, 3, ink(0.3)); const q = (t - 7.4) / 1.5 * Math.PI / 2 - Math.PI / 2 + Math.PI / 4; limb([[cx, cy], [cx + Math.cos(q) * 20, cy + Math.sin(q) * 14]], ink(0.4), 1.6);
        });
      },
    },
    { // 五：错开对齐，对得上就亮一盏灯；灯换成珠子相减，七比一
      dur: 17, still: 15.4, label: { zh: '把两个序列错开对齐，对得上就亮一盏灯；灯数相减，得出七比一。', en: 'Slide one pattern under the other and light a lamp where they match; subtract the lamp counts and the odds come out seven to one.' },
      draw(t, now) {
        const PA = 'HHH', PB = 'THH', CMP = [[PA, PA, 0, 0], [PA, PB, 0, 1], [PB, PB, 1, 1], [PB, PA, 1, 0]];
        const bits = CMP.map(([A, B]) => [0, 1, 2].map((k) => (A.slice(k) === B.slice(0, 3 - k) ? 1 : 0))), V = bits.map((r) => r[0] * 4 + r[1] * 2 + r[2]);
        const a = 1 - ramp(t, 8.5, 9.1), c = cl(Math.floor((t - 0.6) / 2), 0, 3), loc = t - 0.6 - c * 2, k = cl(Math.floor(loc / 0.6), 0, 2), fr = ramp(loc, k * 0.6, k * 0.6 + 0.25), off = k === 0 ? 0 : k - 1 + fr;
        const RY = (r) => 70 + r * 40, LX = (j) => 268 + j * 28;
        fade(a * ramp(t, 0.2, 0.7), () => {
          const [A, B, oa, ob] = CMP[c], X = (i) => 62 + i * 30, sw = Math.min(ramp(loc, 0, 0.3), 1 - ramp(loc, 1.75, 2)) || 0;
          fade(t > 8 ? 1 : sw, () => {
            rbox(X(0) - 17, 82, 94, 36, COL[oa], 2, 9); for (let i = 0; i < 3; i++) face(X(i), 100, 12, A[i] === 'H');
            rbox(X(off) - 17, 126, 94, 36, COL[ob], 2, 9); for (let i = 0; i < 3; i++) face(X(i + off), 144, 12, B[i] === 'H');
            if (fr > 0.9) for (let i = k; i < 3; i++) { const ok = A[i] === B[i - k]; limb([[X(i), 114], [X(i), 130]], ok ? GREEN : RED, 3.4); if (!ok) limb([[X(i) - 5, 122], [X(i) + 5, 122]], RED, 3); }
            g.setLineDash([2, 4]); limb([[X(2) + 80, 122], [LX(0) - 44, RY(c)]], ink(0.3), 1.2); g.setLineDash([]);
          });
        });
        for (let r = 0; r < 4; r++) {
          const y = RY(r), sh = ramp(t, 0.4 + r * 2, 0.8 + r * 2); if (sh < 0.02) continue;
          fade(sh, () => { box(LX(0) - 34, y - 9, 10, 8, COL[CMP[r][2]], 2); box(LX(0) - 34, y + 1, 10, 8, COL[CMP[r][3]], 2); });
          for (let j = 0; j < 3; j++) { const at = 0.6 + r * 2 + j * 0.6 + 0.35, seen = ramp(t, at, at + 0.2), on = bits[r][j] * seen, cur = r === c && j === k && t < 8.6; if (on > 0.02) glow(LX(j), y, 20, 0.6 * on * (0.8 + 0.2 * Math.sin(now * 5 + j)), '255,226,150'); box(LX(j) - 9, y - 9, 18, 18, on > 0.5 ? '#ffd35c' : ink(0.06 + 0.08 * seen), 4); rbox(LX(j) - 9, y - 9, 18, 18, ink(cur ? 0.8 : on > 0.5 ? 0.5 : 0.3), cur ? 2 : 1, 4); if (seen > 0.5 && !bits[r][j]) limb([[LX(j) - 4, y], [LX(j) + 4, y]], ink(0.35), 1.6); }
        }
        // 灯换成珠子（亮的灯从左到右各算四、二、一颗），下面一行从上面一行里减掉
        const gone = ramp(t, 12.3, 12.9), up = ramp(t, 11.2, 12.2), m = ramp(t, 13.2, 14.6);
        for (let r = 0; r < 4; r++) for (let i = 0; i < V[r]; i++) {
          const s = ramp(t, 9.3 + i * 0.12 + r * 0.15, 9.7 + i * 0.12 + r * 0.15); if (s < 0.02) continue;
          let x = 214 - i * 16, y = RY(r), al = s, keep = r === 0 || (r === 2 && i === 0);
          if (r === 3) { y = lerp(RY(3), RY(2) + 11, up); x -= 16 * up; al *= 1 - gone; } else if (r === 2 && i > 0) al *= 1 - gone;
          if (keep) { const tx = r === 0 ? 192 - i * 15 : 220; x = lerp(x, tx, m); y = lerp(y, 232, m); }
          fade(al, () => { oval(x, y, 6, 6, ink(0.7)); if (keep && m > 0.02) fade(m, () => oval(x, y, 6.4, 6.4, r === 0 ? GREEN : BLUE)); });
        }
        card(56, 232, PB, 6, 1, { a: m, lit: m * (0.7 + 0.3 * Math.sin(now * 4)) }); card(266, 232, PA, 6, 0, { a: m });
      },
    },
    { // 六：只有两个时最多打平；硬币五次四次正面，天平反倒向先手
      dur: 16, still: 13.5, label: { zh: '只有两个时最多打平；硬币偏向正面，天平反倒向先手。', en: 'With two flips the best reply only ties; with a coin that favours heads, the scale tips back to the first player.' },
      draw(t, now) {
        const a = 1 - ramp(t, 6.6, 7.3), b = ramp(t, 6.9, 7.6), tip = ramp(t, 10, 12.6), tilt = 0.085 * tip + Math.sin(now * 1.3) * 0.012 * (1 - tip * 0.6);
        ground(30, 370); const [Lp, Rp] = scale(200, tilt);
        shade(34, 13); person('first', 34, G, { k: 0.72, h1: tip > 0.6 ? [22, -86 + Math.sin(now * 5) * 3] : [24, -56] }); shade(366, 13); person('second', 366, G, { k: 0.72, face: -1, nod: 0.3 * tip, h1: tip > 0.6 ? undefined : [24, -56] });
        fade(a, () => { card(Lp[0], Lp[1], 'HT', 10, 0); card(Rp[0], Rp[1], 'HH', 10, 1, { show: 0 }); for (let i = 0; i < 2; i++) spin(cardX(Rp[0], i, 2, 10), Rp[1], 10, i === 0, now * 2.6 + i * 1.4); });
        fade(b, () => {
          card(Lp[0], Lp[1], 'HHH', 9, 0, { lit: tip * 0.7 }); card(Rp[0], Rp[1], 'THH', 9, 1);
          const per = 5 * 25 + 16, sc = mod(t * 24, per);
          for (let j = 0; j < 20; j++) { const x = 30 + j * 25 + Math.floor(j / 5) * 16 - sc, al = Math.min(1, (x - 34) / 30, (366 - x) / 30); if (al > 0.02) face(x, 42, 9.5, j % 5 !== 4, al); }
          g.setLineDash([2, 4]); limb([[64, 60], [336, 60]], ink(0.2), 1.2); g.setLineDash([]);
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
