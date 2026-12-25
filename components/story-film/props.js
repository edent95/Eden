// Notes 片子共用的道具和长相：每篇的 <slug>.js 从这里拿，同一样东西全站长一样。规矩在 docs/notes-film.md。
// 用法：const S = cast(K, { ...LOOKS, 自己加的长相 }); const P = props(K, S);
import { TAU, cl, lerp } from './kit.js';

const SKIN = '#c99a72', SKIN2 = '#b8855e', DARK = '#1c1a1f';
export { SKIN, SKIN2, DARK };
export const plain = (skin, hair, top, topFar, cloth, shade, more = {}) => ({ skin, hair, top, topFar, edge: skin, cloth, shade, sash: '#2a2430', far: '#a87c58', belt: 1, pants: 1, shoe: DARK, plain: 1, short: 1, ...more });
export const suit = (c, d, tie, more = {}) => plain(SKIN, DARK, c, d, c, d, { sleeve: 1, tie, collar: '#f2efe6', ...more });
export const LOOKS = {
  randy: plain(SKIN, DARK, '#e9c46a', '#cfa94f', '#4f5f86', '#3f4d70'),
  teow: suit('#3a4c86', '#2c3b6a', '#c2413c'),
  speaker: suit('#8f3646', '#73293a', '#f2c14e'),
  clerk: plain(SKIN2, DARK, '#3f8fc7', '#3277a8', '#4a5270', '#3b425c', { sleeve: 1 }),
  a1: plain(SKIN2, DARK, '#6f8fae', '#5b7893', '#5a546c', '#474258'),
  a2: plain(SKIN, '#2a2226', '#b0688a', '#955673', '#5f5874', '#4b455e', { short: 0 }),
  a3: plain('#d4a880', '#3a3035', '#7fae8f', '#6a9479', '#5a677a', '#485362'),
  a4: plain(SKIN, DARK, '#d9d2c4', '#bdb5a5', '#4f5f86', '#3f4d70'),
  early: plain(SKIN2, '#55504f', '#c98a5a', '#ad7548', '#6a5a4e', '#55483e'),
  cop: plain(SKIN2, DARK, '#4a6c90', '#3c5a7a', '#3a4f6c', '#2e4058', { sleeve: 1, turban: '#3a4f6c' }),
  thaiCop: plain(SKIN2, DARK, '#9a8a62', '#827450', '#6f6450', '#5a5140', { sleeve: 1, turban: '#6f6450' }),
};


/** K = { g, ink }；S = cast(K, LOOKS) 的结果。返回的东西都画在 400×300 的画板上，G 是脚下那条线的 y。 */
export function props(K, S) {
  const { g } = K, { poly, limb, box, oval, glow, fade, put, person } = S;
  const mod = (x, m = 1) => ((x % m) + m) % m, ink = (a) => `rgba(${K.ink},${a})`;
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], cl(k)))).join(',')})`;
  const G = 252; // 脚下的那条线
  /** 没有地面，只有一条淡淡的线和脚下的影子 */
  const ground = (x0 = 20, x1 = 380) => limb([[x0, G + 3], [x1, G + 3]], ink(0.14), 1.4);
  const shade = (x, w = 16) => oval(x, G + 3, w, 3.4, ink(0.12));
  const mini = (x, y, k, c, h = SKIN2) => { box(x - 3 * k, y - 13 * k, 6 * k, 13 * k, c, 2 * k); oval(x, y - 16 * k, 3 * k, 3.2 * k, h); };
  const coin = (x, y, r, a = 1) => fade(a, () => { oval(x, y + r * 0.1, r, r, '#b97a1e'); oval(x, y, r * 0.96, r * 0.96, '#f4c653'); oval(x, y, r * 0.66, r * 0.66, '#e0a531'); oval(x - r * 0.3, y - r * 0.42, r * 0.22, r * 0.12, '#fff0c0', -0.6); });
  const bill = (x, y, k, rot = 0) => put(x, y, k, () => { box(-9, -5, 18, 10, '#5f9e6c', 1.5); box(-7, -3.4, 14, 6.8, '#8fc998', 1); oval(0, 0, 2.6, 2.6, '#5f9e6c'); }, rot);
  const padlock = (x, y, k, a = 1) => fade(a, () => put(x, y, k, () => { g.beginPath(); g.arc(0, -6, 5, Math.PI, 0); g.strokeStyle = '#f2c14e'; g.lineWidth = 2.8; g.stroke(); box(-7.5, -6, 15, 12, '#f2c14e', 2.4); oval(0, 0, 1.8, 1.8, '#5a4a20'); }));
  const car = (x, y, k, t, c) => put(x, y, k, () => {
    const roof = lerp(-31, -21, t);
    poly([[-38, -5], [-38, lerp(-17, -11, t)], [lerp(-27, -31, t), lerp(-19, -13, t)], [lerp(-17, -13, t), roof], [lerp(13, 5, t), roof], [lerp(25, 22, t), lerp(-18, -12.5, t)], [39, lerp(-15, -9, t)], [41, -5]], c);
    poly([[lerp(-14, -10, t), roof + 3], [lerp(11, 4, t), roof + 3], [lerp(20, 17, t), lerp(-18, -12.6, t)], [lerp(-22, -24, t), lerp(-18, -13, t)]], '#d6e8f0');
    for (const u of [-23, 25]) { oval(u, -5, 7.4, 7.4, '#2a2b36'); oval(u, -5, 3.2, 3.2, '#c3c9d4'); }
  }, 0, -1);
  const palm = (x, y, k, now) => put(x, y, k, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -50, 8, -96); g.strokeStyle = '#8a6a52'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); for (let n = 0; n < 7; n++) { const t = -2.9 + n * 0.45, w = Math.sin(now * 0.9 + n) * 2; g.beginPath(); g.moveTo(8, -96); g.quadraticCurveTo(8 + Math.cos(t) * 26, -96 + Math.sin(t) * 30 - 8, 8 + Math.cos(t) * 46 + w, -96 + Math.sin(t) * 22 + 16); g.strokeStyle = n % 2 ? '#3f8a68' : '#52a07a'; g.lineWidth = 5; g.stroke(); } });

  /** 台阶：up 币传到第几个人（0 到 4），drop 0→1 掉下来；fall 掉了几秒 */
  const stairs = (up, drop, fall, now, a = 1) => fade(a, () => {
    const X = (i) => 44 + i * 58, Y = (i) => G - 12 - i * 34, W = ['a1', 'a2', 'a3', 'randy', 'early'];
    for (let i = 0; i < 5; i++) { box(X(i), Y(i), 58, G + 3 - Y(i), ink(i % 2 ? 0.1 : 0.15)); box(X(i), Y(i), 58, 3, ink(0.3)); }
    limb([[X(5), Y(4)], [X(5) + 40, Y(4)]], ink(0.25), 1.4); g.setLineDash([]);
    const k = Math.min(3, Math.floor(up)), f = cl(up - k);
    for (let i = 0; i < 5; i++) { const has = Math.abs(i - up) < 0.5 && drop < 0.1, next = i === k + 1 && f > 0.15 && f < 1, lost = i === 4 && drop > 0.1; person(W[i], X(i) + 24, Y(i) + 2, { k: 0.6, nod: lost ? 0.32 : i < up - 0.5 ? -0.12 : 0, lean: lost ? 0.08 : 0, h1: has || next ? [26, -66] : lost ? [30, -42] : undefined, h2: next ? [-16, -54] : undefined, breath: Math.sin(now + i) * 0.4 }); }
    const hx = (i) => X(i) + 40, hy = (i) => Y(i) - 38;
    let x = lerp(hx(k), hx(k + 1), f), y = lerp(hy(k), hy(k + 1), f) - Math.sin(Math.PI * f) * 16;
    if (drop > 0.02) { const q = Math.min(1, fall / 1.6), land = fall - 1.6; x = hx(4) + 26 * q + 8; y = lerp(hy(4), G - 6, q * q) - (land > 0 ? Math.abs(Math.sin(land * 6)) * 12 * Math.exp(-land * 2) : 0); }
    glow(x, y, 22, 0.5, '255,214,120'); coin(x, y, 8);
  });
  return { mod, ink, mix, G, ground, shade, mini, coin, bill, padlock, car, palm, stairs };
}
