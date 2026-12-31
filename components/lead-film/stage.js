// 开头短片共用的舞台:镜头表、演员、道具、字幕、配乐。每支片只写自己的故事。
//
//   export const { DUR, STILL, createLeadFilm } = makeFilm({ key, tune, shots: (S) => [ …一行一句话… ] });
//
// 一行:{ b 拍数, z 中文字幕, e 英文字幕, c 镜头, d(b, p, t) 画面, i 鼓的强弱(0 = 停鼓), m:'w' 急摇进来, hit:[[音效, 第几拍], …], title:[中, 英] }
// c 是一串机位 [中心 x, 中心 y, 看多宽, (推到) x, y, 宽];写几个就把这一行平分成几刀,画面接着演。z 写 '+' 是接着用上一句。
// cover:[第几拍, x, y, 看多宽] 写在哪一行,列表卡片与文章封面就取哪一格(竖版,没有字幕);片子停着时也停在那一拍。
// 96 拍/分钟。画面只由秒数决定:物件每秒 12 格,镜头每帧都动。画面里不写字。演员全是虚构人物。
import { renderScore } from './sound.js';

const W = 960, H = 720, BEAT = 60 / 96, INK = '#1b1a24', TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** 弹出来:过头一点再回来 */
const pop = (a, x, d = 0.5) => { const k = cl((x - a) / d); return k <= 0 ? 0 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; };
/** 第 i 个固定的随机数 */
const R = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export function makeFilm({ key = 0, tune, shots }) {
  const plan = (S) => {
    let at = 0;
    const rows = shots(S).map((row) => { const r = { i: 0.8, hit: [], ...row, at }; at += row.b; return r; });
    rows.forEach((r, i) => { if (r.z === '+') { r.z = rows[i - 1].z; r.e = rows[i - 1].e; } });
    return { rows, beats: at };
  };
  const { rows: table, beats } = plan({});
  const DUR = beats * BEAT, front = table.find((r) => r.cover) ?? table[0], STILL = (front.at + (front.cover?.[0] ?? 0)) * BEAT;

  function createLeadFilm(g, FONT = '"Noto Serif SC","Songti SC",serif') {
    let tick = 0, view = [0, 0, 960, 640];
    // ── 笔 ──
    const path = (p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
    const edge = (lw) => { if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } };
    const poly = (p, c, lw = 3) => { path(p); g.closePath(); g.fillStyle = c; g.fill(); edge(lw); };
    const line = (p, c = INK, w = 3) => { path(p); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
    const box = (x, y, w, h, c, lw = 3, r = 0) => { g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = c; g.fill(); edge(lw); };
    const oval = (x, y, rx, ry, c, lw = 3, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } edge(lw); };
    const shape = (d, c, lw = 3) => { const p = new Path2D(d); if (c) { g.fillStyle = c; g.fill(p); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } };
    const put = (x, y, k, f, rot = 0, flip = 1) => { if (k <= 0) return; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(k * flip, k); f(); g.restore(); };
    const fade = (a, f) => { if (a <= 0.01) return; g.save(); g.globalAlpha *= cl(a); f(); g.restore(); };
    /** 铺满镜头的底色,上下两色,y 用世界坐标 */
    const sky = (a, b, y0 = view[1], y1 = view[3]) => { const G = g.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; g.fillRect(view[0] - 9, view[1] - 9, view[2] - view[0] + 18, view[3] - view[1] + 18); };
    const floor = (y, c, lw = 3) => { g.fillStyle = c; g.fillRect(view[0] - 9, y, view[2] - view[0] + 18, Math.max(0, view[3] - y + 300)); if (lw) line([[view[0] - 9, y], [view[2] + 9, y]], INK, lw); };
    const glow = (x, y, r, c = '255,205,110', a = 0.6) => { if (r <= 0 || a <= 0) return; const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(${c},${a})`); G.addColorStop(1, `rgba(${c},0)`); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); };
    /** 四周压黑,只留 (x, y) 一圈亮 */
    const dark = (x, y, r, a = 0.85, c = '10,12,26') => { const G = g.createRadialGradient(x, y, r * 0.25, x, y, r); G.addColorStop(0, `rgba(${c},0)`); G.addColorStop(1, `rgba(${c},${a})`); g.fillStyle = G; g.fillRect(view[0] - 9, view[1] - 9, view[2] - view[0] + 18, view[3] - view[1] + 18); };

    // ── 演员 ──
    const limb = (p, c, w) => { line(p, INK, w + 6); line(p, c, w); };
    const joint = (a, b, l, bend) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = cl(Math.hypot(dx, dy), 4, l * 2 - 0.5), t = Math.atan2(dy, dx), u = t + bend * Math.acos(cl(d / (2 * l), -1, 1)); return [a, [a[0] + Math.cos(u) * l, a[1] + Math.sin(u) * l], [a[0] + Math.cos(t) * d, a[1] + Math.sin(t) * d]]; };
    /** 脸:mood = flat smile happy sad cry wow angry shut */
    function face(L, mood, gaze) {
      const shut = mood === 'shut' || mood === 'happy' || (mood !== 'wow' && (tick + (L.id ?? 0) * 0.83) % 3.3 < 0.12), big = mood === 'wow' ? 1.35 : 1;
      for (const x of [1, 14]) {
        if (shut) { g.beginPath(); g.arc(x, mood === 'happy' ? 0 : -3, 4.6, mood === 'happy' ? Math.PI : 0, mood === 'happy' ? 0 : Math.PI); g.strokeStyle = INK; g.lineWidth = 2.4; g.lineCap = 'round'; g.stroke(); } else { oval(x, -2, 4.6 * big, 5.6 * big, '#fffaf0', 1.6); oval(x + gaze[0] * 2.2, -2 + gaze[1] * 2.6, 2.3, 2.7, INK, 0); }
        const up = mood === 'sad' || mood === 'cry' ? (x < 5 ? 2.5 : -2.5) : mood === 'angry' ? (x < 5 ? -2.5 : 2.5) : 0, y = mood === 'wow' ? -15 : mood === 'happy' || mood === 'smile' ? -12.5 : -11;
        line([[x - 5, y + (x < 5 ? up : -up)], [x + 5, y + (x < 5 ? -up : up)]], L.brow ?? L.hair ?? INK, 2.8);
      }
      line([[21, -1], [24, 5], [20, 6]], INK, 1.8);
      g.beginPath();
      if (mood === 'wow') { g.ellipse(11, 15, 4.6, 6.4, 0, 0, TAU); g.fillStyle = '#6b2430'; g.fill(); } else if (mood === 'happy') { g.arc(9, 10, 8, 0.1, Math.PI - 0.1); g.closePath(); g.fillStyle = '#6b2430'; g.fill(); } else if (mood === 'smile') g.arc(10, 8, 7, 0.35, Math.PI - 0.5); else if (mood === 'sad' || mood === 'cry' || mood === 'angry') g.arc(11, 19, 6, Math.PI + 0.5, -0.5); else { g.moveTo(6, 14); g.lineTo(16, 13.5); }
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      if (L.old) { line([[-5, 5], [-9, 8]], INK, 1.2); line([[-4, 1], [-9, 1]], INK, 1.2); line([[3, 8], [1, 13]], INK, 1.2); }
      if (L.glasses) { oval(1, -2, 7.6, 7.6, null, 2); oval(15, -2, 7.2, 7.6, null, 2); line([[-7, -3], [-20, -5]], INK, 2); }
      if (mood === 'cry') { const q = (tick * 0.8) % 1; oval(1, 6 + q * 14, 2.4, 3.6, '#9fd4ee', 1.2); oval(15, 6 + ((q + 0.5) % 1) * 14, 2.4, 3.6, '#9fd4ee', 1.2); }
    }
    /**
     * 一个人,(x, y) 是脚底,身高约 215×k。face 朝右 1 朝左 -1;h1 近手、h2 远手伸到哪(脚底为原点,朝前为正);
     * sit 坐着、seat 坐多高;walk 走路的相位;lean 往前弯;nod 低头;fly 两腿离地乱蹬
     */
    function person(L, x, y, { k = 1, face: dir = 1, lean = 0, nod = 0, sit = 0, seat = 58, walk = null, mood = 'flat', gaze = [0, 0], h1, h2, a = 1, rot = 0, back = 0 } = {}) {
      fade(a, () => put(x, y, k, () => {
        const st = walk === null ? 0 : Math.sin(walk), bob = walk === null ? Math.sin(tick * 1.9 + (L.id ?? 0)) * 0.8 : Math.abs(Math.cos(walk)) * 5;
        const hip = [sit ? -6 : 0, -(sit ? seat : 86) - bob], sh = [hip[0] + Math.sin(lean) * 62, hip[1] - Math.cos(lean) * 62], n = lean * 0.6 + nod, hd = [sh[0] + Math.sin(n) * 36, sh[1] - Math.cos(n) * 36];
        const foot = (s) => (sit ? [s > 0 ? 46 : 36, 0] : [s * (9 + st * 26), walk === null ? 0 : -Math.max(0, s * Math.cos(walk)) * 12]);
        const arm = (to, s, near) => { const p = joint([sh[0] + s, sh[1] + 9], to, 37, near ? 1 : 0.9), c = near ? L.top : (L.far ?? L.top); limb(p, L.skin, 9); limb(L.bare ? [p[0], p[1]] : [p[0], p[1], [mix(p[1][0], p[2][0], 0.78), mix(p[1][1], p[2][1], 0.78)]], c, 13); oval(p[2][0], p[2][1], 7.5, 7.5, L.skin, 2.6); };
        const leg = (s) => { const f = foot(s), p = joint([hip[0] + s * 6, hip[1]], f, 45, -0.7); if (L.skirt) { limb(p, L.leg ?? L.skin, 8); } else limb(p, L.pants, 14); poly([[f[0] - 8, f[1] + 2], [f[0] - 7, f[1] - 9], [f[0] + 5, f[1] - 9], [f[0] + 17, f[1] - 1], [f[0] + 17, f[1] + 2]], L.shoe ?? '#2b2733', 2.6); };
        arm(h2 ?? (sit ? [34, -seat - 12] : [-12 + st * 26, -68]), -13, 0);
        leg(-1); leg(1);
        const nx = Math.cos(lean), ny = Math.sin(lean), at = (u, w) => [mix(hip[0], sh[0], u) + nx * w, mix(hip[1], sh[1], u) + ny * w];
        if (L.skirt) { const b0 = sit ? [[44, -seat + 24], [-14, -seat + 20]] : [[24 + Math.abs(st) * 10, -86 + L.skirt], [-24 - Math.abs(st) * 10, -86 + L.skirt]]; poly([at(0.25, -15), at(0.25, 15), sit ? [40, -seat - 8] : b0[0], b0[0], b0[1]], L.pants, 3); }
        poly([at(-0.08, -15), at(0.55, -16), at(0.98, -22), at(1.1, -9), at(1.1, 9), at(0.98, 22), at(0.55, 17), at(-0.08, 15)], L.top, 3.4);
        if (L.vest) poly([at(-0.08, -14), at(1.02, -18), at(0.98, -5), at(0.3, 0), at(0.98, 9), at(1.02, 19), at(-0.08, 14)], L.vest, 2.4);
        if (L.apron) { poly([at(0.82, -9), at(0.82, 13), at(0, 15), ...(sit ? [] : [[hip[0] + 17, hip[1] + 40], [hip[0] - 9, hip[1] + 40]]), at(0, -10)], L.apron, 2.4); line([at(0.82, -8), at(1.08, -8)], L.apron, 3); line([at(0.82, 12), at(1.08, 9)], L.apron, 3); }
        if (L.buttons) for (const u of [0.2, 0.45, 0.7]) { oval(...at(u, 0), 2.6, 2.6, L.buttons, 1.2); oval(...at(u, 9), 2.6, 2.6, L.buttons, 1.2); }
        if (L.scarf) line([at(1.04, -12), at(1, 0), at(1.04, 13)], L.scarf, 8);
        limb([sh, hd], L.skin, 10);
        put(hd[0], hd[1], L.head ?? 1, () => {
          const c = L.hair;
          if (L.style === 'long') shape('M-20,-14 C-34,8 -32,34 -24,44 L2,40 L-2,0 Z', c, 3);
          if (L.style === 'tails') { const w = Math.sin(tick * 5 + st * 3) * 3; shape(`M-16,0 C-42,${-4 + w} -46,${22 + w} -36,${34 + w} C-28,24 -20,16 -12,8 Z`, c, 3); oval(-19, 1, 4, 5, L.scarf ?? '#c0392b', 1.8); }
          if (L.style === 'bun') oval(-18, -22, 12, 11, c, 3);
          if (c && L.style !== 'bald') oval(-4, -3, 24, 27, c, 3.2);
          oval(3, 1, 22, 25, L.skin, 3); if (!back) oval(-15, 4, 4.6, 6.4, L.skin, 2);
          if (back) oval(-1, -1, 23.6, 26, c ?? L.skin, 3);
          else {
            face(L, mood, gaze);
            if (c && L.style !== 'bald') shape(L.style === 'tails' ? 'M-20,-4 C-24,-32 14,-40 26,-10 C16,-12 12,-18 8,-20 C4,-12 -8,-10 -14,2 Z' : 'M-20,0 C-26,-34 18,-40 26,-11 C14,-13 6,-19 2,-20 C-2,-12 -10,-8 -14,3 Z', c, 2.8);
            if (L.beard) shape('M-14,8 C-12,18 -2,14 2,18 L18,18 C22,14 24,12 24,16 C22,34 4,40 -6,30 C-12,24 -16,16 -14,8 Z', L.beard, 2.4);
          }
          if (L.cap) { shape('M-24,-10 L-20,-32 L22,-34 L26,-13 Z', L.cap, 3); if (!back) shape('M4,-14 L34,-15 C36,-9 30,-7 24,-8 Z', '#2b2733', 2.6); line([[-22, -15], [25, -17]], L.trim ?? '#f2c14e', 4); }
          if (L.hat) { box(-18, -58, 38, 40, L.hat, 3, 3); line([[-17, -24], [19, -24]], L.trim ?? '#8f3646', 6); oval(2, -18, 34, 6, L.hat, 3); }
          if (L.chef) { oval(-12, -36, 14, 12, '#fdf8ec', 3); oval(16, -37, 14, 12, '#fdf8ec', 3); oval(2, -43, 15, 13, '#fdf8ec', 3); box(-17, -34, 38, 16, '#fdf8ec', 3); g.fillStyle = '#fdf8ec'; g.fillRect(-13, -38, 30, 8); }
          if (L.straw) { oval(2, -17, 42, 8, L.straw, 3); shape('M-18,-18 C-16,-42 20,-42 22,-18 Z', L.straw, 3); line([[-17, -20], [21, -20]], '#a0522d', 4); }
        }, n);
        arm(h1 ?? (sit ? [40, -seat - 10] : [16 - st * 26, -68]), 13, 1);
      }, rot, dir));
    }
    // ── 道具(好几支片都用的)──
    const coin = (x, y, r = 14) => { oval(x, y, r, r, '#f0b93a', Math.max(1.4, r * 0.18)); oval(x, y, r * 0.62, r * 0.62, '#ffd977', 0); line([[x - r * 0.45, y - r * 0.5], [x - r * 0.15, y - r * 0.68]], '#fff6d8', r * 0.14); };
    /** 借条:几道墨线加一个红手印 */
    const iou = (x, y, k = 1, rot = 0) => put(x, y, k, () => { box(-26, -18, 52, 36, '#f6ecd2', 2.2); for (let i = 0; i < 3; i++) line([[-19, -9 + i * 8], [i === 2 ? -4 : 12, -9 + i * 8]], '#8c8068', 2); oval(14, 8, 5.4, 6.6, '#c23b2e', 0, 0.3); }, rot);
    const bill = (x, y, k = 1, rot = 0) => put(x, y, k, () => { box(-28, -15, 56, 30, '#8fc08d', 2.2, 2); oval(0, 0, 9, 9, '#5e9468', 1.6); oval(-20, 0, 2.6, 2.6, '#5e9468', 0); oval(20, 0, 2.6, 2.6, '#5e9468', 0); }, rot);
    const lamp = (x, y, on = 1, len = 120) => { line([[x, y - len], [x, y]], INK, 3); if (on) glow(x, y + 20, 190, '255,205,110', 0.55 * on); poly([[x - 12, y], [x + 12, y], [x + 32, y + 22], [x - 32, y + 22]], '#3f6b5c'); oval(x, y + 25, 10, 8, on ? '#fff0b8' : '#7a7568', 2.4); };

    const S = { g, W, H, INK, BEAT, TAU, cl, mix, ss, pop, R, path, poly, line, box, oval, shape, put, fade, sky, floor, glow, dark, limb, person, coin, iou, bill, lamp, get tick() { return tick; }, get view() { return view; } };
    const { rows } = plan(S);
    // 一刀一刀:哪一行、第几个机位
    const cuts = rows.flatMap((row) => { const cams = row.c ?? [[480, 316, 960]], step = row.b / cams.length; return cams.map((cam, n) => ({ row, cam, n, a: (row.at + n * step) * BEAT, z: (row.at + (n + 1) * step) * BEAT })); });
    const kicks = rows.flatMap((row) => row.hit.map(([name, at = 0]) => [name, (row.at + at) * BEAT]));
    const HEAVY = { thud: 7, boom: 16, crack: 9, break: 6, stamp: 5, slam: 9 };

    function camera(t, cut) {
      const [x, y, w, x2 = x, y2 = y, w2 = w] = cut.cam, k = cl((t - cut.a) / (cut.z - cut.a)), e = mix(k, ss(0, 1, k), 0.5);
      let cx = mix(x, x2, e), cy = mix(y, y2, e), cw = w * (w2 / w) ** e * (w2 === w ? 1 - 0.035 * k : 1);
      if (cut.row.m && cut.n === 0) cx -= (cut.row.m === 'w' ? 1 : -1) * cw * 0.9 * (1 - ss(0, 0.26, t - cut.a)) ** 2;
      for (const [name, at] of kicks) { const d = t - at; if (HEAVY[name] && d >= 0 && d < 0.5) { const q = HEAVY[name] * (1 - d * 2) * cw / 960; cx += Math.sin(d * 71) * q; cy += Math.cos(d * 83) * q; } }
      return [cx, cy, cw];
    }
    function caption(t, en) {
      const G = g.createLinearGradient(0, 556, 0, 640);
      G.addColorStop(0, 'rgba(23,28,40,0)'); G.addColorStop(1, 'rgba(23,28,40,1)');
      g.fillStyle = G; g.fillRect(0, 556, W, 84); g.fillStyle = '#171c28'; g.fillRect(0, 639, W, 81);
      const i = rows.findIndex((r) => t < (r.at + r.b) * BEAT), row = rows[i < 0 ? rows.length - 1 : i], text = en ? row.e : row.z;
      if (!text || row.title) return;
      let a = row, z = row;
      for (let n = i - 1; n >= 0 && rows[n].z === row.z; n--) a = rows[n];
      for (let n = i + 1; i >= 0 && n < rows.length && rows[n].z === row.z; n++) z = rows[n];
      fade(Math.min(ss(a.at * BEAT - 0.02, a.at * BEAT + 0.12, t), 1 - ss((z.at + z.b) * BEAT - 0.08, (z.at + z.b) * BEAT, t) * (z === rows[rows.length - 1] ? 0 : 1)), () => {
        let f = 42; g.textAlign = 'center'; g.fillStyle = '#f3e8cf'; g.font = `700 ${f}px ${FONT}`;
        const w = g.measureText(text).width; if (w > 860) { f *= 860 / w; g.font = `700 ${f}px ${FONT}`; }
        g.fillText(text, 480, 684);
      });
    }
    return {
      /** 封面:同一格画面,照画布的长宽重新取景,不画字幕 */
      cover(wider = 1) {
        const { width, height } = g.canvas, row = rows[table.indexOf(front)], [b, x, y, w0] = row.cover ?? [0, 480, 330, 720], w = w0 * wider, s = width / w;
        tick = STILL; view = [x - w / 2, y - height / s / 2, x + w / 2, y + height / s / 2];
        g.setTransform(s, 0, 0, s, width / 2 - x * s, height / 2 - y * s); g.globalAlpha = 1; g.setLineDash([]); g.lineCap = g.lineJoin = 'round';
        g.save(); row.d(b, cl(b / row.b), tick); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
        const v = g.createRadialGradient(width / 2, height * 0.45, width * 0.4, width / 2, height / 2, Math.hypot(width, height) * 0.62); v.addColorStop(0, 'rgba(20,14,20,0)'); v.addColorStop(1, 'rgba(20,14,20,.4)'); g.fillStyle = v; g.fillRect(0, 0, width, height);
      },
      draw(time, language = 'zh') {
        const t = cl(time, 0, DUR - 0.001), en = language === 'en', cut = cuts.find((c) => t < c.z) ?? cuts[cuts.length - 1], row = cut.row, zoom = g.canvas.width / W;
        // 物件每秒 12 格;切镜那一格不跨到上一镜
        tick = Math.max(row.at * BEAT, Math.floor(t * 12 + 1e-6) / 12);
        const b = tick / BEAT - row.at, [cx, cy, cw] = camera(t, cut), s = W / cw;
        view = [cx - cw / 2, cy - 316 / s, cx + cw / 2, cy + 404 / s];
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.lineCap = g.lineJoin = 'round';
        g.fillStyle = '#171c28'; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        g.setTransform(zoom * s, 0, 0, zoom * s, zoom * (480 - cx * s), zoom * (316 - cy * s));
        g.save(); row.d(b, cl(b / row.b), tick); g.restore();
        g.setTransform(zoom, 0, 0, zoom, 0, 0); g.globalAlpha = 1;
        // 纸纹与四角压暗
        g.strokeStyle = 'rgba(30,20,10,.05)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 90; i++) { const x = R(i) * W, y = R(i + 300) * 640; g.moveTo(x, y); g.lineTo(x + 10 + R(i + 600) * 26, y + 5); } g.stroke();
        const v = g.createRadialGradient(480, 300, 300, 480, 330, 660); v.addColorStop(0, 'rgba(20,14,20,0)'); v.addColorStop(1, 'rgba(20,14,20,.46)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
        if (row.title) {
          const x = t - row.at * BEAT; g.fillStyle = `rgba(18,20,32,${0.62 * ss(0, 0.2, x)})`; g.fillRect(0, 0, W, H);
          fade(ss(0.12, 0.3, x), () => { g.textAlign = 'center'; g.fillStyle = '#f7ecd0'; const text = row.title[en ? 1 : 0]; let f = en ? 84 : 118; g.font = `700 ${f}px ${FONT}`; const w = g.measureText(text).width; if (w > 840) { f *= 840 / w; g.font = `700 ${f}px ${FONT}`; } g.fillText(text, 480, 378); });
        } else caption(t, en);
        const f = Math.max(1 - ss(0, 0.25, t), ss(DUR - 0.7, DUR, time)); if (f > 0) { g.fillStyle = `rgba(18,20,32,${f})`; g.fillRect(0, 0, W, H); }
      },
      cuts: cuts.map((c) => c.a), hits: kicks,
      score: () => renderScore(DUR, ({ osc, noise, doum, tak, shk, lute, pad, whoosh, fx }) => {
        const F = (n) => 146.8 * 2 ** ((n + key) / 12);
        const own = {
          ...fx,
          slam: (t) => { fx.thud(t); noise(t, 0.4, 0.001, 0.12, 'bandpass', 700); },
          ding: (t) => { osc(t, 1318, 0.2, 0.001, 0.9, 'sine', 0, 1); osc(t, 2637, 0.08, 0.001, 0.5, 'sine', 0, 1); },
          bell: (t) => { for (const [m, v] of [[1, 0.3], [2.01, 0.16], [2.99, 0.1], [4.2, 0.05]]) osc(t, 330 * m, v, 0.002, 1.9 / m, 'sine', 0, 1); },
          snip: (t) => { noise(t, 0.4, 0.001, 0.05, 'highpass', 3800); noise(t + 0.09, 0.55, 0.001, 0.06, 'highpass', 2600, 0, 1, 1); osc(t + 0.09, 2100, 0.12, 0.001, 0.1, 'triangle', 1500, 1); },
          paper: (t) => { for (let i = 0; i < 6; i++) noise(t + i * 0.06, 0.14, 0.004, 0.07, 'bandpass', 2400 + i * 260, 0, 1.4, 1); },
          water: (t) => { for (let i = 0; i < 14; i++) noise(t + i * 0.13, 0.2 * Math.sin((i + 1) / 15 * 3.1), 0.08, 0.24, 'bandpass', 420 + (i % 5) * 120, 900, 1.2, 1); osc(t, 58, 0.4, 0.05, 0.9, 'sine', 44); },
          fire: (t) => { for (let i = 0; i < 12; i++) noise(t + i * 0.09 + (i % 3) * 0.02, 0.16, 0.002, 0.04, 'bandpass', 900 + (i * 377) % 1500, 0, 3, 1); noise(t, 0.12, 0.2, 1.2, 'lowpass', 500); },
          cheer: (t) => { for (let i = 0; i < 9; i++) noise(t + i * 0.05, 0.13, 0.1, 0.5, 'bandpass', 700 + i * 170, 0, 1.6, 1); },
          fall: (t) => osc(t, 620, 0.2, 0.02, 1.2, 'triangle', 90, 1),
          tick: (t) => { osc(t, 1500, 0.16, 0.001, 0.04, 'square', 900, 0, 2400); },
          hoof: (t) => { for (const d of [0, 0.11, 0.3, 0.41]) { osc(t + d, 130, 0.4, 0.001, 0.09, 'sine', 60); noise(t + d, 0.16, 0.001, 0.04, 'bandpass', 900); } },
          knock: (t) => { for (const d of [0, 0.19]) { osc(t + d, 210, 0.5, 0.001, 0.09, 'triangle', 120); noise(t + d, 0.2, 0.001, 0.03, 'bandpass', 1400); } },
        };
        const at = (n) => rows.find((r) => n < r.at + r.b);
        for (let n = 0; n < beats; n++) {
          const t = n * BEAT, row = at(n), v = row.i, phrase = tune[Math.floor(n / 16) % tune.length], h = (n % 8) * 2;
          if (!v || row.title) { if (n % 4 === 0 || n === row.at) pad(t, [F(-12), F(-5)], 0.035, 0.5, 2.2); if (n === row.at + 1 && !row.title) lute(t, F(phrase[0]), 0.09); continue; }
          if (n % 2 === 0) doum(t, v); else tak(t, v * 0.8);
          if (v > 0.55) shk(t + BEAT / 2, v * 1.2);
          if (v > 0.9) { shk(t + BEAT / 4, v); shk(t + BEAT * 0.75, v); tak(t + BEAT / 2, v * 0.45); if (n % 4 === 2) doum(t + BEAT * 0.75, v * 0.6); }
          for (const j of [0, 1]) { const note = phrase[h + j]; if (note !== null && note !== undefined) { lute(t + j * BEAT / 2, F(note), 0.1 + v * 0.07); if (v > 1) lute(t + j * BEAT / 2, F(note + 12), 0.09); } }
          if (n % 8 === 0) pad(t, [F(phrase[0] - 12), F(phrase[0] - 5)], 0.03, 0.3, 2.6);
        }
        cuts.forEach((c, i) => { if (!i) return; if (c.row.m && c.n === 0) whoosh(c.a, c.row.i ? 1 : 0.6); else if (c.row.i) noise(c.a, 0.12, 0.001, 0.05, 'bandpass', 1500, 0, 1, 1); });
        for (const [name, t] of kicks) own[name](t);
        const title = rows.find((r) => r.title); if (title) { osc(title.at * BEAT, 70, 0.8, 0.004, 1.3, 'sine', 34, 1); noise(title.at * BEAT, 0.3, 0.001, 0.08, 'highpass', 1500, 0, 1, 1); }
        const end = (beats - 3) * BEAT; lute(end, F(0), 0.15); lute(end + BEAT, F(7), 0.12); lute(end + BEAT * 2, F(12), 0.1); pad(end, [F(-12), F(-5), F(0)], 0.04, 0.6, 2.6);
      }),
    };
  }
  return { DUR, STILL, createLeadFilm, table };
}
