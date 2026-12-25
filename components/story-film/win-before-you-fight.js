// 《先胜后战》旁边那条片子：三节三段，连着演，没有背景。
// 贯穿全片的是手里那枚金色的棋子：跑着把它摆上一张歪向对面的桌子 → 落子前先看清五件事、分开三个目标 → 它有六条路，只落在值得的那一局。不写字。
import { TAU, cl, lerp, ramp, makeFlow } from './kit.js';
import { cast } from './people.js';
import { LOOKS, props } from './props.js';

export const chapters = (K) => {
  const { g } = K, S = cast(K, LOOKS), { poly, limb, box, oval, glow, fade, put, person } = S;
  const { mod, ink, mix, G, ground, shade } = props(K, S);
  const GOLD = '#f4c653', GOLD2 = '#b97a1e', WINE = '#b04a60', WINE2 = '#73293a', WOOD = '#8a5f45', WOOD2 = '#c9975a', RED = '#e0563f', PAPER = '#efe8d6';
  const es = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };

  const ringD = (x, y, rx, ry, c, w = 1.4, dash = null) => { if (rx <= 0 || ry <= 0) return; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash ?? []); g.stroke(); g.setLineDash([]); };
  const dashed = (pts, c, w, d = [4, 3]) => { g.setLineDash(d); limb(pts, c, w); g.setLineDash([]); };
  /** 侧面看的棋子，(x, y) 是底 */
  const pawn = (x, y, k, c, d, rot = 0) => put(x, y, k, () => { box(-8, -4, 16, 4, d, 1.5); poly([[-6, -4], [6, -4], [3, -17], [-3, -17]], c); box(-5.4, -19, 10.8, 3, d, 1.5); oval(0, -24, 5.6, 5.6, c); }, rot);
  /** 从上面看的棋子 */
  const disc = (x, y, r, c, d) => { oval(x, y + 1.4, r, r, d); oval(x, y, r, r, c); oval(x, y, r * 0.58, r * 0.58, d); oval(x, y, r * 0.36, r * 0.36, c); };
  /** 小旗：要赢的那样东西。hollow = 空的（没有好处） */
  const pennant = (x, y, h, now, hollow = 0, k = 1) => { const w = Math.sin(now * 3 + x) * 1.6 * k; limb([[x, y], [x, y - h]], ink(0.65), 1.6); const P = [[x, y - h], [x + 15 * k, y - h + 5 * k + w], [x, y - h + 10 * k]]; if (hollow) dashed([...P, P[0]], ink(0.55), 1.1, [2.4, 2.2]); else poly(P, GOLD); };
  const chip = (x, y, c, d) => { box(x - 8, y - 4.4, 16, 4.4, c, 1.6); box(x - 8, y - 1.4, 16, 1.4, d, 0.7); };
  /** 小桌：一块板两条腿 */
  const desk = (x, y, half) => { limb([[x - half + 10, y + 4], [x - half + 10, G + 2]], ink(0.45), 2.4); limb([[x + half - 10, y + 4], [x + half - 10, G + 2]], ink(0.45), 2.4); box(x - half, y, half * 2, 6, WOOD, 2); box(x - half, y, half * 2, 2, WOOD2, 1); };
  const along = (P, u) => { const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), sum = L.reduce((s, v) => s + v, 0); let d = cl(u) * sum; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? cl(d / L[i]) : 0; return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k)]; } d -= L[i]; } return P[0]; };
  const trail = (P, u, c, w, d = null) => { if (u <= 0.01) return; const pts = Array.from({ length: 31 }, (_, n) => along(P, cl(u) * n / 30)); g.setLineDash(d ?? []); limb(pts, c, w); g.setLineDash([]); };

  return [
    { // 一：跑着去 → 坐上去才发现桌子歪向对面、对面子多 → 这回先停在桌前看，不落子
      dur: 16, still: 13.9, label: { zh: '跑得快，只是更早坐上一张歪向对面的桌子；自己最弱、对方最强、规则不利，先不落子。', en: 'Running only gets you sooner to a table tilted the other way; weakest, facing the strongest, rules against you: do not place the piece yet.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.4, 5.1), b = ramp(t, 4.6, 5.3) * (1 - ramp(t, 10.3, 11)), c = ramp(t, 10.5, 11.2);
        const CX = 244, TY = 204, HALF = 84;
        const at = (th, lx, ly = -3) => [CX + lx * Math.cos(th) + ly * Math.sin(th), TY - lx * Math.sin(th) + ly * Math.cos(th)];
        /** 那张桌子：th 往对面翘多少，n 对面几枚子，grow 对面的子长多大，px 自己那枚在板上的位置 */
        const rig = (th, n, grow, px = null, shove = 0) => {
          limb([[CX - 17, G + 2], [CX, TY + 3], [CX + 17, G + 2]], ink(0.5), 3);
          put(CX, TY, 1, () => {
            box(-HALF, -3, HALF * 2, 7, WOOD, 2); box(-HALF, -3, HALF * 2, 2, WOOD2, 1);
            for (let i = 0; i < 5; i++) { const m = cl(n - i); if (m > 0.01) fade(m, () => pawn(74 - i * 15 - shove, -3, lerp(0.85, 1.16, grow) * (0.6 + 0.4 * m), WINE, WINE2)); }
            if (px !== null) pawn(px, -3, 0.72, GOLD, GOLD2);
          }, -th);
          oval(CX, TY + 2, 3.2, 3.2, ink(0.75));
        };
        const rival = () => { shade(366); person('speaker', 366, G, { k: 0.86, face: -1, h1: [30, -60], breath: Math.sin(now * 1.2) * 0.5 }); };
        const warn = (x, y, rx, ry, m, ph) => fade(m, () => { const p = 0.5 + 0.5 * Math.sin(now * 5 + ph); glow(x, y, Math.max(rx, ry) * 1.7, 0.2 + 0.2 * p, '255,90,60'); ringD(x, y, rx + p * 2, ry + p * 2, RED, 1.8, [4, 3]); });
        /** 板和水平线之间的那个夹角：规则不利 */
        const tiltMark = (th, m) => fade(m, () => { const p = 0.5 + 0.5 * Math.sin(now * 5 + 4); dashed([[CX, TY], [CX - HALF - 4, TY]], ink(0.6), 1.2, [3, 3]); g.beginPath(); g.moveTo(CX, TY); g.arc(CX, TY, 70, Math.PI - th, Math.PI); g.closePath(); g.fillStyle = `rgba(224,86,63,${0.4 + 0.3 * p})`; g.fill(); });

        fade(a, () => { // 想到就做：举着棋子一路跑过去，桌子还没看清
          ground(); const run = cl((t - 0.2) / 3.9), x = lerp(62, 134, run);
          for (let n = 0; n < 7; n++) { const u = mod(now * 1.5 + n / 7), tx = lerp(356, 30, u); limb([[tx, G + 10], [tx + 12, G + 10]], ink(0.34 * Math.sin(Math.PI * u)), 1.4); }
          fade(lerp(0.2, 0.5, run), () => { rig(0.03, 3, 0); rival(); });
          for (let n = 0; n < 5; n++) { const u = mod(now * 1.8 + n / 5), lx = x - 20 - u * 30; limb([[lx, 172 + n * 13], [lx - 12, 172 + n * 13]], ink(0.45 * (1 - u)), 1.5); }
          shade(x); person('randy', x, G, { k: 0.9, step: now * 12, lean: 0.2, h1: [24, -62], h2: [-18, -50] });
          glow(x + 22, G - 54, 16, 0.4, '255,214,120'); pawn(x + 21.6, G - 43, 0.6, GOLD, GOLD2);
        });

        fade(b, () => { // 子一落：桌子往对面翘，对面的子又多又大；往上推，滑回来，最后滑下桌
          ground(); const set = ramp(t, 5.3, 5.9), th = lerp(0.03, 0.16, ramp(t, 6, 7)), n = 3 + ramp(t, 6.3, 6.7) + ramp(t, 6.8, 7.2), grow = ramp(t, 6.2, 7.4);
          const on = t > 7.5 && t < 9.6, cyc = mod(t - 7.5, 1.05), push = on ? (cyc < 0.6 ? es(cyc / 0.6) : 1 - es((cyc - 0.6) / 0.45)) : 0;
          const off = cl((t - 9.6) / 0.7), f = cl((off - 0.35) / 0.65), lx = off > 0 ? lerp(-70, -90, cl(off / 0.35)) : -70 + 16 * push;
          const onT = at(th, lx), S0 = at(th, -90), X = 140, hold = [X + 20, G - 42];
          const pos = set < 1 ? [lerp(hold[0], onT[0], set), lerp(hold[1], onT[1], set)] : f > 0 ? [S0[0] - 13 * f, lerp(S0[1], G, f * f)] : onT;
          tiltMark(th, ramp(t, 7.1, 7.5));
          rig(th, n, grow, set >= 1 && f <= 0 ? lx : null, on ? 4 * (1 - push) : 0); rival();
          const sc = at(th, 44, -20); warn(sc[0], sc[1], 46, 25, ramp(t, 6.6, 7), 2);
          warn(pos[0], pos[1] - 9, 14, 14, ramp(t, 5.9, 6.3) * (1 - off), 0);
          const gone = off > 0.25;
          shade(X); person('randy', X, G, { k: 0.9, lean: gone ? 0.06 : lerp(0.12, 0.34, Math.max(push, set * 0.4)), nod: gone ? 0.3 : 0.05, h1: gone ? [22, -46] : [(pos[0] - X) / 0.9, (pos[1] - 15 - G) / 0.9], h2: gone ? undefined : [22, -50] });
          if (set < 1 || f > 0) pawn(pos[0], pos[1] - 3 * f, lerp(0.6, 0.72, set), GOLD, GOLD2, -1.45 * f);
        });

        fade(c, () => { // 这回走过去，停在桌前看：自己一枚、对面五枚、板是歪的。棋子收在手里，转身
          ground(); const th = 0.16, walk = cl((t - 10.9) / 1.4), back = cl((t - 14.2) / 1.5), x = lerp(42, 106, walk) - 46 * back, moving = (walk > 0 && walk < 1) || (back > 0 && back < 1), face = back > 0 ? -1 : 1;
          const m1 = ramp(t, 12.3, 12.7), m2 = ramp(t, 12.9, 13.3), m3 = ramp(t, 13.5, 13.9), look = t > 12.3 && back <= 0;
          fade(1 - 0.5 * es(back), () => { tiltMark(th, m3); rig(th, 5, 1); rival(); const sc = at(th, 44, -20); warn(sc[0], sc[1], 46, 25, m2, 2); });
          shade(x); person('randy', x, G, { k: 0.9, face, step: moving ? now * 7 : null, nod: look ? -0.04 + Math.sin(now * 1.3) * 0.1 : 0, h1: [15, -58], h2: look ? [11, -85] : undefined });
          const px = x + face * 13.5, py = G - 39;
          glow(px, py - 10, 24, 0.3 + 0.45 * es(back), '255,214,120'); pawn(px, py, 0.6, GOLD, GOLD2);
          warn(px, py - 9, 13, 13, m1 * (1 - es(back)), 0);
        });
      },
    },
    { // 二：落子前先看清五件事 → 叠在一起的三个目标分开 → 三个目标，三种走法
      dur: 16, still: 14, label: { zh: '落子前问赢什么、规则谁定、筹码、入口、退路；证明自己、赢过人、拿结果是三种走法。', en: 'Before placing: what the win is, whose rules, the chips, another way in, the way out. Proving yourself, beating someone and getting the result are three different moves.' },
      draw(t, now) {
        const a = 1 - ramp(t, 5.7, 6.4), b = ramp(t, 5.9, 6.6);
        fade(a, () => { // 一样一样指过去：旗、规则、筹码、别的入口、退路
          ground(); const L = (i) => ramp(t, 0.8 + i * 0.95, 1.3 + i * 0.95), k = cl(Math.floor((t - 0.8) / 0.95), 0, 4), lit = (i) => 0.38 + 0.62 * L(i);
          const halo = (x, y, r, i) => fade(L(i) * (k === i ? 1 : 0.4), () => { const p = 0.5 + 0.5 * Math.sin(now * 4); glow(x, y, r * 1.3, 0.24 + 0.1 * p, '255,206,110'); ringD(x, y, r + p * 1.6, r + p * 1.6, GOLD2, 1.8); });
          const CX = 222, TY = 204, HALF = 78;
          // 退路：身后那扇门开着
          fade(lit(4), () => { const open = L(4); limb([[24, G + 2], [24, 150], [56, 150], [56, G + 2]], ink(0.6), 2.4); poly([[26, 152], [lerp(54, 38, open), 152 + 7 * open], [lerp(54, 38, open), G + 1 - 5 * open], [26, G + 1]], WOOD); oval(lerp(49, 35, open), 204, 1.8, 1.8, GOLD); dashed([[84, G + 10], [44, G + 10]], ink(0.55), 1.3); poly([[44, G + 6], [36, G + 10], [44, G + 14]], ink(0.55)); const u = mod(now * 0.6); fade(L(4), () => oval(lerp(84, 44, u), G + 10, 2.4, 2.4, GOLD)); });
          halo(42, 202, 29, 4);
          // 桌子
          limb([[CX - 54, TY + 4], [CX - 54, G + 2]], ink(0.45), 2.6); limb([[CX + 54, TY + 4], [CX + 54, G + 2]], ink(0.45), 2.6); box(CX - HALF, TY, HALF * 2, 7, WOOD, 2); box(CX - HALF, TY, HALF * 2, 2, WOOD2, 1);
          // 筹码：自己两枚，对面六枚
          fade(lit(2), () => { for (let n = 0; n < 2; n++) chip(CX - 56, TY - n * 5, GOLD, GOLD2); for (let n = 0; n < 6; n++) chip(CX + 14, TY - n * 5, WINE, WINE2); });
          halo(CX - 56, TY - 6, 15, 2); halo(CX + 14, TY - 15, 22, 2);
          // 赢什么：那面小旗
          fade(lit(0), () => pennant(CX + 46, TY, 50, now, 0, 1.25)); halo(CX + 52, TY - 40, 22, 0);
          // 别的入口：不从桌面正面过去，绕上面
          fade(lit(3), () => { const Q = (u) => [(1 - u) * (1 - u) * 128 + 2 * u * (1 - u) * 196 + u * u * 264, (1 - u) * (1 - u) * 172 + 2 * u * (1 - u) * 48 + u * u * 144]; dashed(Array.from({ length: 21 }, (_, n) => Q(n / 20)), ink(0.6), 1.5); const e = Q(1); poly([[e[0] - 7, e[1] - 6], [e[0] + 2, e[1] + 3], [e[0] + 4, e[1] - 9]], ink(0.6)); const u = mod(now * 0.5), q = Q(u); fade(L(3) * Math.sin(Math.PI * u), () => oval(q[0], q[1], 3, 3, GOLD)); });
          // 规则：对面举着的那张纸
          shade(352); person('speaker', 352, G, { k: 0.84, face: -1, h1: [32, -112 + Math.sin(now * 1.4) * 1.5], h2: [20, -56] });
          fade(lit(1), () => { const y = 134 + Math.sin(now * 1.4) * 1.3; box(311, y - 17, 25, 33, PAPER, 2); g.strokeStyle = ink(0.35); g.lineWidth = 1; g.strokeRect(311, y - 17, 25, 33); for (let n = 0; n < 5; n++) box(315, y - 12 + n * 5.4, n === 4 ? 9 : 17, 1.6, 'rgba(58,54,64,.6)'); }); halo(323, 134, 25, 1);
          // 他：棋子收在后手里，另一只手一样一样指
          const T = [[38, -74], [38, -92], [36, -58], [30, -100], [30, -62]][k], face = k === 4 && t > 0.8 ? -1 : 1;
          shade(98); person('randy', 98, G, { k: 0.86, face, nod: k === 3 || k === 1 ? -0.14 : 0.02, h1: t > 0.8 ? [T[0], T[1] + Math.sin(now * 2.2) * 1.6] : undefined, h2: [14, -50] });
          pawn(98 + face * 12, G - 31, 0.58, GOLD, GOLD2);
        });

        fade(b, () => { // 三个圈叠着像一个；拉开是三样东西；每一样底下是不同的走法
          ground(34, 366); const sep = ramp(t, 7.2, 8.4), rise = ramp(t, 8.3, 9.1), X = [78, 200, 322], RC = ['95,143,199', '190,104,138', '226,170,50'];
          const icon = [
            () => { box(-13, 8, 26, 10, ink(0.4), 2); pawn(0, 8, 0.8, GOLD, GOLD2); for (let n = 0; n < 5; n++) { const an = -Math.PI / 2 + (n - 2) * 0.5, r0 = 30 + Math.sin(now * 4 + n) * 2; limb([[Math.cos(an) * 24, -6 + Math.sin(an) * 24], [Math.cos(an) * r0, -6 + Math.sin(an) * r0]], GOLD2, 1.8); } }, // 证明自己：站上台子发光
            () => { pawn(-9, 16, 0.95, GOLD, GOLD2); pawn(4, 16, 0.85, WINE, WINE2, 1.45 + Math.sin(now * 2) * 0.04); }, // 赢过某人：对面那枚倒了
            () => { pennant(2, 17, 32, now, 0, 1.1); pawn(-11, 17, 0.6, GOLD, GOLD2); }, // 拿到结果：旗到手
          ];
          for (let i = 0; i < 3; i++) {
            const x = lerp(200 + (i - 1) * 6 + Math.sin(now * 1.3 + i * 2.1) * 3 * (1 - sep), X[i], sep), y = lerp(126 + Math.cos(now * 1.1 + i * 1.7) * 3 * (1 - sep), 62, rise), r = lerp(50, 30, rise);
            oval(x, y, r, r, `rgba(${RC[i]},.16)`); ringD(x, y, r, r, `rgba(${RC[i]},.95)`, 2.2);
            fade(sep, () => put(x, y, r / 38, icon[i]));
          }
          fade(1 - sep, () => { glow(200, 126, 44, 0.3, '255,214,120'); pawn(200, 142, 1.25, GOLD, GOLD2); });
          const sc = (i) => ramp(t, 8.9 + i * 0.45, 9.6 + i * 0.45);
          for (let i = 0; i < 3; i++) fade(sc(i), () => { dashed([[X[i], 95], [X[i], 128]], ink(0.4), 1.2, [3, 3]); poly([[X[i] - 4, 126], [X[i] + 4, 126], [X[i], 133]], ink(0.4)); desk(X[i], 226, 46); });
          fade(sc(0), () => { // 证明自己：一级一级往高处跳，没有对手
            const x0 = X[0]; for (let j = 0; j < 3; j++) { box(x0 - 34 + j * 24, 226 - (j + 1) * 13, 72 - j * 24, 13, ink(0.16)); box(x0 - 34 + j * 24, 226 - (j + 1) * 13, 72 - j * 24, 2, ink(0.4)); }
            const P = (j) => [x0 - 22 + j * 24, 226 - (j + 1) * 13], u = mod(now * 0.34) * 4, s = Math.floor(u), f = es(u - s);
            let p = P(2), al = 1; if (s < 2) { const A = P(s), B = P(s + 1); p = [lerp(A[0], B[0], f), lerp(A[1], B[1], f) - Math.sin(Math.PI * f) * 11]; } else if (s === 2) { p = [P(2)[0], P(2)[1] - Math.abs(Math.sin(u * 7)) * 3]; glow(p[0], p[1] - 12, 30, 0.5, '255,214,120'); for (let n = 0; n < 5; n++) { const an = -Math.PI / 2 + (n - 2) * 0.5; limb([[p[0] + Math.cos(an) * 20, p[1] - 12 + Math.sin(an) * 20], [p[0] + Math.cos(an) * 26, p[1] - 12 + Math.sin(an) * 26]], GOLD2, 1.6); } } else { al = f < 0.5 ? 1 - f * 2 : f * 2 - 1; p = f < 0.5 ? P(2) : P(0); }
            fade(al, () => pawn(p[0], p[1], 0.8, GOLD, GOLD2));
          });
          fade(sc(1), () => { // 赢过某人：正面一下一下撞
            const x0 = X[1], cyc = mod(now * 0.75), q = cyc < 0.45 ? es(cyc / 0.45) : 1 - es((cyc - 0.45) / 0.55), hit = cl(1 - Math.abs(cyc - 0.45) * 7);
            pawn(x0 + 16 + hit * 3, 226, 0.9, WINE, WINE2, hit * 0.14); pawn(x0 - 34 + 34 * q, 226, 0.8, GOLD, GOLD2, -hit * 0.1);
            fade(hit, () => { for (const [dx, dy] of [[-2, -12], [3, -18], [-6, -20]]) limb([[x0 + 7 + dx, 212 + dy + 6], [x0 + 7 + dx * 2.2, 212 + dy * 1.5 + 6]], RED, 1.6); });
          });
          fade(sc(2), () => { // 拿到结果：绕过去，把旗拿到
            const x0 = X[2], cyc = mod(now * 0.36), p = es(cl(cyc / 0.55)), got = ramp(cyc, 0.55, 0.7) * (1 - ramp(cyc, 0.93, 1));
            pawn(x0 - 6, 226, 0.9, WINE, WINE2); dashed(Array.from({ length: 15 }, (_, n) => [lerp(x0 - 38, x0 + 22, n / 14), 226 - 12 - Math.sin(Math.PI * n / 14) * 40]), ink(0.4), 1.1, [2.6, 2.6]);
            glow(x0 + 38, 196, 26, 0.5 * got, '255,214,120'); pennant(x0 + 36, 226 - got * 5, 30, now, 0, 1 + got * 0.2);
            pawn(lerp(x0 - 38, x0 + 22, p), 226 - Math.sin(Math.PI * p) * 40, 0.8, GOLD, GOLD2);
          });
        });
      },
    },
    { // 三：只有打和不打的开关 → 同一枚子的六条路 → 没好处的那一桌不碰，落在值得的那一桌
      dur: 17, still: 11.6, label: { zh: '不只打和不打：一枚棋子有正打、绕、拖、退、换场、结盟六条路，只落在值得的那一局。', en: 'Not just fight or don’t: one piece has six moves (straight, around, wait, back off, switch boards, ally), and it goes down only on the board worth playing.' },
      draw(t, now) {
        const a = 1 - ramp(t, 4.3, 5), b = ramp(t, 4.5, 5.2) * (1 - ramp(t, 11.7, 12.4)), c = ramp(t, 11.9, 12.6);
        const BX = 170, BY = 38, CE = 26, C = (cx, r) => [BX + 13 + CE * cx, BY + 13 + CE * r], H = C(2, 2), GO = C(6, 2);
        const MV = [RED, '#3f8fc7', '#8c9bb8', '#c0688a', '#5f9e6c', '#9a7fd0'];
        const board = (shake = 0) => {
          box(BX + 4, BY + 5, CE * 7, CE * 5, ink(0.1), 4); box(BX, BY, CE * 7, CE * 5, ink(0.05), 4);
          for (let n = 1; n < 7; n++) limb([[BX + n * CE, BY], [BX + n * CE, BY + CE * 5]], ink(0.16), 1); for (let n = 1; n < 5; n++) limb([[BX, BY + n * CE], [BX + CE * 7, BY + n * CE]], ink(0.16), 1);
          g.strokeStyle = ink(0.5); g.lineWidth = 1.6; g.strokeRect(BX, BY, CE * 7, CE * 5);
          glow(GO[0], GO[1], 22, 0.4 + 0.12 * Math.sin(now * 2.4), '255,214,120'); pennant(GO[0] - 4, GO[1] + 10, 20, now);
          for (let r = 1; r < 4; r++) { const p = C(4, r); disc(p[0] + (r === 2 ? shake : shake * 0.4), p[1], 9, WINE, WINE2); }
        };
        const home = (al = 1) => { glow(H[0], H[1], 20, 0.35 * al, '255,214,120'); fade(al, () => disc(H[0], H[1], 9, GOLD, GOLD2)); };
        const sparks = (x, y, m) => fade(m, () => { for (const [dx, dy] of [[-3, -9], [1, -13], [-3, 9], [1, 13]]) limb([[x + dx, y + dy], [x + dx * 1.6, y + dy * 1.6]], RED, 1.6); });

        if (a > 0.01 || b > 0.01) fade(Math.max(a, b), () => { ground(44, 156); });
        fade(a, () => { // 只有两档的开关：扳上去就撞，扳下来就不动
          const ph = mod(t - 0.3, 2.1), sw = ph < 1.05 ? ramp(ph, 0, 0.16) : 1 - ramp(ph, 1.05, 1.21), q = ph < 1.05 ? cl((ph - 0.16) / 0.8) : 0;
          const bq = q < 0.45 ? es(q / 0.45) : 1 - es((q - 0.45) / 0.55), hit = q > 0 ? cl(1 - Math.abs(q - 0.45) * 6) : 0;
          board(hit * 2); limb([[H[0], H[1]], [H[0] + 34 * bq, H[1]]], RED, 2.4); sparks(H[0] + 44, H[1], hit);
          if (bq > 0.02) disc(H[0] + 34 * bq, H[1], 9, GOLD, GOLD2); else { home(0.55 + 0.45 * sw); ringD(H[0], H[1], 13, 13, ink(0.5 * (1 - sw)), 1.2, [2.4, 2.4]); }
          const ky = lerp(204, 186, sw);
          limb([[128, G + 2], [128, 212]], ink(0.45), 2.4); box(115, 176, 26, 38, '#55627e', 4); box(125, 183, 6, 24, '#28324a', 3); limb([[128, 195], [128, ky]], '#d9d2c4', 3); oval(128, ky, 5.2, 5.2, mix([150, 154, 168], [224, 86, 63], sw));
          fade(0.35 + 0.65 * sw, () => poly([[146, 181], [155, 186], [146, 191]], RED)); fade(1 - 0.65 * sw, () => box(146, 200, 8, 8, ink(0.5), 1.5));
          shade(94); person('randy', 94, G, { k: 0.9, nod: 0.05, h1: [(128 - 94) / 0.9, (ky - G) / 0.9] });
        });

        fade(b, () => { // 同一枚子，六条路，一条一条走给你看
          const p = (i) => cl((t - 4.9 - i * 1.1) / 1), cur = cl(Math.floor((t - 4.9) / 1.1), 0, 5), all = ramp(t, 11.2, 11.6), tr = (i) => (p(i) < 1 ? 1 : 0.5 + 0.45 * all), gh = (i) => (p(i) < 1 ? 1 : 0.42);
          const B2 = [196, 194], H2 = [B2[0] + 39, B2[1] + 26];
          board(p(0) > 0 && p(0) < 1 ? cl(1 - Math.abs(p(0) - 0.5) * 6) * 2 : 0);
          // 另一张桌（换场）
          fade(0.72 + 0.28 * p(4), () => { box(B2[0] + 3, B2[1] + 4, 78, 52, ink(0.1), 4); box(B2[0], B2[1], 78, 52, ink(0.05), 4); limb([[B2[0] + 26, B2[1]], [B2[0] + 26, B2[1] + 52]], ink(0.16), 1); limb([[B2[0] + 52, B2[1]], [B2[0] + 52, B2[1] + 52]], ink(0.16), 1); limb([[B2[0], B2[1] + 26], [B2[0] + 78, B2[1] + 26]], ink(0.16), 1); g.strokeStyle = MV[4]; g.lineWidth = 1.8; g.strokeRect(B2[0], B2[1], 78, 52); pennant(B2[0] + 62, B2[1] + 22, 15, now, 0, 0.8); });
          // 0 正打：直着撞上去
          { const m = p(0); if (m > 0) fade(tr(0), () => { const bq = m < 0.5 ? es(m / 0.5) : 1 - 0.3 * es((m - 0.5) / 0.5); limb([[H[0], H[1]], [H[0] + 34 * Math.min(1, m * 2), H[1]]], MV[0], 2.6); sparks(H[0] + 44, H[1], m < 1 ? cl(1 - Math.abs(m - 0.5) * 5) : 0); fade(gh(0), () => disc(H[0] + 34 * bq, H[1], 8, GOLD, GOLD2)); }); }
          // 1 绕打：从墙的上头绕到旗边
          { const m = p(1), AR = [H, C(2.7, 0.9), C(3.4, 0.15), C(4.6, 0.15), C(5.3, 0.8), [GO[0] - 15, GO[1] - 2]]; if (m > 0) fade(tr(1), () => { trail(AR, es(m), MV[1], 2.4); const q = along(AR, es(m)); fade(gh(1), () => disc(q[0], q[1], 8, GOLD, GOLD2)); }); }
          // 2 拖：不动，等沙漏漏完
          { const m = p(2); if (m > 0) fade(tr(2), () => { g.beginPath(); g.arc(H[0], H[1], 14, -Math.PI / 2, -Math.PI / 2 + TAU * m); g.strokeStyle = MV[2]; g.lineWidth = 2.6; g.setLineDash([]); g.stroke(); const [x, y] = C(1, 0.9); poly([[x - 7, y - 10], [x + 7, y - 10], [x + 1, y], [x + 7, y + 10], [x - 7, y + 10], [x - 1, y]], ink(0.14)); limb([[x - 8, y - 10], [x + 8, y - 10]], MV[2], 2); limb([[x - 8, y + 10], [x + 8, y + 10]], MV[2], 2); poly([[x - 5 * (1 - m), y - 8 + 7 * m], [x + 5 * (1 - m), y - 8 + 7 * m], [x, y - 1]], GOLD); poly([[x - 6 * m, y + 9], [x + 6 * m, y + 9], [x, y + 9 - 6 * m]], GOLD); if (m < 1) limb([[x, y - 1], [x, y + 8]], GOLD, 0.9); }); }
          // 3 退：往回走两格
          { const m = p(3); if (m > 0) fade(tr(3), () => { const x = H[0] - 52 * es(m); limb([[H[0], H[1]], [x, H[1]]], MV[3], 2.4); fade(gh(3), () => disc(x, H[1], 8, GOLD, GOLD2)); }); }
          // 4 换场：跳到下面那张桌上
          { const m = p(4), e = es(m), Q = (u) => [H[0] - Math.sin(Math.PI * u) * 16, lerp(H[1], H2[1], u)]; if (m > 0) fade(tr(4), () => { dashed(Array.from({ length: 17 }, (_, n) => Q(e * n / 16)), MV[4], 2.2, [4, 3]); const q = Q(e); fade(gh(4), () => disc(q[0], q[1], 8, GOLD, GOLD2)); }); }
          // 5 结盟：外面来一枚蓝的，并在一起
          { const m = p(5); if (m > 0) fade(tr(5), () => { const e = es(cl(m / 0.7)), A = C(3, 3), x = lerp(332, A[0], e), y = lerp(214, A[1], e), link = ramp(m, 0.7, 1); dashed([[332, 214], [x, y]], MV[5], 1.4, [3, 3]); fade(link, () => limb([[H[0], H[1]], [x, y]], MV[5], 3.4)); disc(x, y, 9, '#5f8fc7', '#3c5f8f'); }); }
          home(1);
          shade(94); person('randy', 94, G, { k: 0.9, nod: -0.12, h1: cur === 4 ? [36, -62 + Math.sin(now * 2) * 2] : [34, -98 + Math.sin(now * 2) * 2 + (cur % 2) * 6], h2: [14, -50] });
        });

        fade(c, () => { // 三桌：两桌的旗是空的，一桌是真的。差点为了逞勇落在空的那桌，收回来，走到值得的那桌才落子
          ground(); const TX = [148, 222, 328], TY = 208, lunge = ramp(t, 12.6, 13.1) * (1 - ramp(t, 13.3, 13.7)), walk = cl((t - 13.8) / 1.1), set = ramp(t, 14.9, 15.4), away = ramp(t, 15.5, 15.9), x = lerp(90, 276, es(walk)), moving = walk > 0 && walk < 1;
          TX.forEach((tx, i) => {
            desk(tx, TY, 28);
            if (i < 2) { [-6, 8].forEach((d, n) => pawn(tx + d, TY, n ? 1.08 : 0.95, WINE, WINE2)); pennant(tx + 21, TY, 34, now, 1); } else { pawn(tx + 4, TY, 0.7, WINE, WINE2); glow(tx + 26, TY - 28, 30, 0.45 + 0.15 * Math.sin(now * 3), '255,214,120'); pennant(tx + 21, TY, 34, now, 0, 1.15); }
          });
          fade(lunge, () => { const q = 0.5 + 0.5 * Math.sin(now * 6); glow(TX[0], TY - 14, 56, 0.22 + 0.16 * q, '255,90,60'); ringD(TX[0], TY - 14, 40 + q * 2, 30 + q * 2, RED, 1.8, [4, 3]); });
          const hold = [16, -58], hx = lerp(lerp(hold[0], 36, lunge), 40, set * (1 - away)), hy = lerp(lerp(hold[1], -56, lunge), -78, set * (1 - away)), hand = [x + hx * 0.8, G + hy * 0.8];
          shade(x); person('randy', x, G, { k: 0.8, step: moving ? now * 8 : null, lean: 0.2 * lunge + 0.1 * set * (1 - away), nod: t > 13.3 && t < 13.8 ? Math.sin((t - 13.3) * 14) * 0.16 : 0, h1: [hx, hy] });
          const down = [TX[2] - 20, TY], pp = set > 0 ? [lerp(hand[0], down[0], set), lerp(hand[1] + 15, down[1], set)] : [hand[0], hand[1] + 15];
          glow(pp[0], pp[1] - 10, 20 + 14 * set, 0.3 + 0.35 * set, '255,214,120'); pawn(pp[0], pp[1], lerp(0.58, 0.72, set), GOLD, GOLD2);
        });
      },
    },
  ];
};

/** 给校验和页面用：每一段的长度和一句说明（不用画布也读得到） */
export const CHAPTERS = chapters({ g: null, ink: '0,0,0' });
export const createFilm = (g, opt) => makeFlow(g, chapters, opt);
