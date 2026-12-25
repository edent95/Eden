// 《旧骗局，新外衣：MBI》的故事版画面。主角按史料演：说明会上的 Randy Ang（芥末黄上衣），办 MBI 的张誉发（深蓝西装、红领带）。
// 贯穿全片的是那枚币和一级一级往上的台阶：有人接，币就往上走；没人接，它掉下来。不写字，招牌上只有三块色砖。
import { TAU, cl, lerp, ramp, makeFilm } from './kit.js';
import { RN, chain, cast } from './people.js';

const START = {
  hall: { cx: 200, cy: 150, z: 0.8, car: 0, tell: 0, lean: 0, fomo: 0, any: 0, ask: 0, glit: 0 },
  desk: { cx: 200, cy: 150, z: 1, give: 0, sign: 0 },
  crowd: { cx: 200, cy: 150, z: 1, fill: 0 },
  penang: { cx: 200, cy: 150, z: 0.9, flip: 0, night: 0, raid: 0 },
  steps: { cx: 290, cy: 176, z: 0.72, s1: 0, s2: 0, s3: 0, red: 0, leave: 0 },
  mall: { cx: 150, cy: 150, z: 1.1, flood: 0, back: 0 },
  stairs: { cx: 150, cy: 170, z: 1, n: 3, pass: 0, stop: 0 },
  pool: { cx: 200, cy: 150, z: 0.95, tap: 1, level: 0.8, open: 0, marks: 0 },
  spread: { cx: 230, cy: 160, z: 1, go: 0 },
  skyline: { cx: 200, cy: 150, z: 0.95, buy: 0 },
  office: { cx: 200, cy: 150, z: 0.95, lock: 0, safe: 0 },
  thai: { cx: 200, cy: 150, z: 0.95, arrest: 0 },
  plane: { cx: 200, cy: 160, z: 0.9, walk: 0 },
  protest: { cx: 150, cy: 150, z: 0.95, court: 0, empty: 0 },
  haul: { cx: 120, cy: 160, z: 1, tag: 0, men: 0 },
  coats: { cx: 200, cy: 150, z: 0.95, show: 0, off: 0 },
};

export const BEATS = chain(START, [
  // 一、台上那辆法拉利
  ['走进了一场投资说明会', 'hall', 7, { cx: 190, cy: 150, z: 0.8 }],
  ['台上的灯很亮', 'hall', 6, { cx: 262, cy: 132, z: 1.5, tell: 1 }],
  ['从开普通车变成开法拉利', 'hall', 8, { cx: 266, cy: 84, z: 2.1, car: 1, tell: 1 }],
  ['Randy Ang 也听着', 'hall', 6, { cx: 96, cy: 176, z: 2.2, lean: 1, car: 1, tell: 1 }],
  ['他投进了一笔五位数的钱', 'desk', 7, { cx: 214, cy: 170, z: 1.7, give: 1 }],
  ['收钱的那家公司', 'desk', 6, { cx: 200, cy: 78, z: 2.3, give: 1, sign: 1 }],
  ['据估计约有两百万人', 'crowd', 9, { cx: 200, cy: 150, z: 0.9, fill: 1 }],
  ['要从槟城说起', 'penang', 8, { cx: 170, cy: 128, z: 1 }],
  // 二、只有三步
  ['一个叫张誉发的人', 'penang', 6, { cx: 214, cy: 176, z: 1.9 }],
  ['三个字母倒过来念', 'penang', 7, { cx: 200, cy: 156, z: 2.8, flip: 1 }],
  ['玩法拆开，只有三步', 'steps', 6, { cx: 290, cy: 176, z: 0.72 }],
  ['第一步，你交钱', 'steps', 7, { cx: 90, cy: 174, z: 1.7, s1: 1 }],
  ['第二步，你拿到一枚币', 'steps', 7, { cx: 250, cy: 166, z: 1.8, s1: 1, s2: 1 }],
  ['第三步，你去拉人', 'steps', 8, { cx: 432, cy: 160, z: 1.5, s1: 1, s2: 1, s3: 1 }],
  ['就该亮红灯了', 'steps', 6, { cx: 440, cy: 112, z: 1.25, s1: 1, s2: 1, s3: 1, red: 1 }],
  ['他们先看见一座商城', 'mall', 8, { cx: 150, cy: 150, z: 1.1 }],
  // 三、一座商城
  ['稍有警惕的人转身就走', 'steps', 7, { cx: 320, cy: 170, z: 1.3, s1: 1, s2: 1, s3: 1, red: 1, leave: 1 }],
  ['叫 M Mall', 'mall', 7, { cx: 176, cy: 118, z: 1.4 }],
  ['这枚币，凭什么值钱', 'mall', 6, { cx: 282, cy: 190, z: 3 }],
  ['币能在商城里花', 'mall', 7, { cx: 160, cy: 178, z: 1.9 }],
  ['小得可怜', 'mall', 9, { cx: 372, cy: 140, z: 0.6, flood: 1, back: 1 }],
  ['是后面一直有新人', 'stairs', 7, { cx: 130, cy: 176, z: 1.4, n: 4, pass: 3 }],
  ['价钱一级一级往上走', 'stairs', 9, { cx: 250, cy: 120, z: 0.95, n: 7, pass: 6 }],
  // 四、三个老问题
  ['有三个老问题', 'pool', 6, { cx: 200, cy: 150, z: 0.95 }],
  ['第一问，回报从哪里来', 'pool', 8, { cx: 200, cy: 140, z: 1.2 }],
  ['第二问，底下有没有真东西', 'pool', 7, { cx: 200, cy: 204, z: 2.4, open: 1, marks: 1 }],
  ['第三问，新钱断了', 'pool', 9, { cx: 200, cy: 150, z: 1, open: 1, tap: 0, level: 0, marks: 2 }],
  ['三条全中', 'pool', 5, { cx: 200, cy: 84, z: 2.2, open: 1, tap: 0, level: 0, marks: 3 }],
  ['2016 年前后，它已经伸到', 'spread', 9, { cx: 250, cy: 170, z: 1.05, go: 4 }],
  ['最大的房产买家之一', 'skyline', 9, { cx: 230, cy: 140, z: 1, buy: 1 }],
  // 五、纸包不住火
  ['马来西亚国家银行上门了', 'penang', 7, { cx: 200, cy: 172, z: 1.6, night: 1, raid: 1 }],
  ['账户被冻结', 'office', 7, { cx: 96, cy: 150, z: 1.7, lock: 1 }],
  ['追回来的，只有约', 'office', 7, { cx: 322, cy: 184, z: 2, lock: 1, safe: 1 }],
  ['他去了泰国', 'thai', 8, { cx: 220, cy: 160, z: 1.2 }],
  ['在马来西亚和平示威', 'protest', 8, { cx: 150, cy: 160, z: 1.1 }],
  ['告到吉隆坡高等法院', 'protest', 8, { cx: 560, cy: 140, z: 1.05, court: 1 }],
  ['张誉发在泰国被捕', 'thai', 7, { cx: 232, cy: 172, z: 1.7, arrest: 1 }],
  ['他被引渡到中国', 'plane', 9, { cx: 200, cy: 170, z: 1.15, walk: 1 }],
  ['追钱的人还在追', 'haul', 12, { cx: 560, cy: 170, z: 1.05, tag: 5 }],
  ['被捕的人里', 'haul', 7, { cx: 1150, cy: 176, z: 1.3, tag: 5, men: 1 }],
  ['谁有罪，由法庭来定', 'protest', 7, { cx: 590, cy: 96, z: 1.7, court: 1, empty: 1 }],
  // 六、换了一件衣服
  ['查尔斯·庞氏用的是邮票票券', 'coats', 6, { cx: 96, cy: 150, z: 1.7, show: 1 }],
  ['香港的佳宁用的是地产', 'coats', 6, { cx: 200, cy: 150, z: 1.7, show: 2 }],
  ['MBI 用的是一枚币', 'coats', 6, { cx: 304, cy: 150, z: 1.7, show: 3 }],
  ['里面是同一副骨架', 'coats', 9, { cx: 200, cy: 160, z: 1.1, show: 4, off: 1 }],
  ['一是看不懂', 'hall', 7, { cx: 266, cy: 84, z: 2, any: 1, glit: 1, tell: 1 }],
  ['二是怕错过', 'hall', 7, { cx: 60, cy: 180, z: 1.5, any: 1, glit: 1, tell: 1, fomo: 1 }],
  ['再回到那场说明会', 'hall', 7, { cx: 190, cy: 150, z: 0.8, any: 1, car: 1, tell: 1, glit: 0, fomo: 0 }],
  ['可以在心里问三句话', 'hall', 9, { cx: 92, cy: 168, z: 2.1, any: 1, car: 1, tell: 1, ask: 3 }],
  ['只看一件很冷的事', 'stairs', 7, { cx: 300, cy: 96, z: 1.5, n: 7, pass: 6 }],
  ['接的人没了', 'stairs', 9, { cx: 330, cy: 150, z: 0.9, n: 7, pass: 6, stop: 1 }],
]);

const SKIN = '#c99a72', SKIN2 = '#b8855e', DARK = '#1c1a1f';
const plain = (skin, hair, top, topFar, cloth, shade, more = {}) => ({ skin, hair, top, topFar, edge: skin, cloth, shade, sash: '#2a2430', far: '#a87c58', belt: 1, pants: 1, shoe: DARK, plain: 1, short: 1, ...more });
const suit = (c, d, tie, more = {}) => plain(SKIN, DARK, c, d, c, d, { sleeve: 1, tie, collar: '#f2efe6', ...more });
const LOOKS = {
  randy: plain(SKIN, DARK, '#e9c46a', '#cfa94f', '#3d4a66', '#2f3a52'),
  teow: suit('#2b3a66', '#1f2a4c', '#c2413c'),
  speaker: suit('#7a2d3a', '#5e2230', '#f2c14e'),
  clerk: plain(SKIN2, DARK, '#3f8fc7', '#3277a8', '#2d3348', '#232839', { sleeve: 1 }),
  a1: plain(SKIN2, DARK, '#6f8fae', '#5b7893', '#4a4458', '#3a3546'),
  a2: plain(SKIN, '#2a2226', '#b0688a', '#955673', '#514a63', '#3f3a4e', { short: 0 }),
  a3: plain('#d4a880', '#3a3035', '#7fae8f', '#6a9479', '#4e5a6b', '#3d4755'),
  a4: plain(SKIN, DARK, '#d9d2c4', '#bdb5a5', '#3d4a66', '#2f3a52'),
  early: plain(SKIN2, '#55504f', '#c98a5a', '#ad7548', '#57493f', '#453a32'),
  cop: plain(SKIN2, DARK, '#3c5a7a', '#304a66', '#27384f', '#1e2c3f', { sleeve: 1, turban: '#27384f' }),
  thaiCop: plain(SKIN2, DARK, '#8a7a55', '#736545', '#5f5540', '#4d4534', { sleeve: 1, turban: '#5f5540' }),
  boss1: suit('#4a4a55', '#393944', '#8fa3c7', { hair: '#8d8686' }),
  boss2: suit('#5a4636', '#46362a', '#c9975a'),
  boss3: suit('#2f4a4a', '#243a3a', '#d9d2c4', { hair: '#6a6466' }),
};

const sets = (K) => {
  const { g } = K, S = cast(K, LOOKS), { poly, limb, box, oval, glow, fade, put, wash, lens, person } = S;
  const mod = (x, m = 1) => ((x % m) + m) % m;
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], cl(k)))).join(',')})`;
  const cam = (p, now) => ({ cx: p.cx + Math.sin(now * 0.5) * 0.9, cy: p.cy + Math.sin(now * 0.37) * 0.6, z: p.z });
  const flat = (y, c) => box(-1600, y, 3600, 1200, c);
  const ridge = (y, h, c, f = 0.013, o = 0) => { const q = [[-1500, 900]]; for (let x = -1500; x <= 1900; x += 20) q.push([x, y - h * (0.6 + 0.4 * Math.sin(x * f + o) + 0.22 * Math.sin(x * f * 2.7 + o * 2))]); q.push([1900, 900]); poly(q, c); };
  /** 远处的小人：一个头一块身子 */
  const mini = (x, y, k, c, h = SKIN2) => { box(x - 3 * k, y - 13 * k, 6 * k, 13 * k, c, 2 * k); oval(x, y - 16 * k, 3 * k, 3.2 * k, h); };
  const coin = (x, y, r, a = 1) => fade(a, () => { oval(x, y + r * 0.1, r, r, '#b97a1e'); oval(x, y, r * 0.96, r * 0.96, '#f4c653'); oval(x, y, r * 0.66, r * 0.66, '#e0a531'); oval(x - r * 0.3, y - r * 0.42, r * 0.22, r * 0.12, '#fff0c0', -0.6); });
  const bill = (x, y, k, rot = 0) => put(x, y, k, () => { box(-9, -5, 18, 10, '#5f9e6c', 1.5); box(-7, -3.4, 14, 6.8, '#8fc998', 1); oval(0, 0, 2.6, 2.6, '#5f9e6c'); }, rot);
  const envelope = (x, y, k, rot = 0) => put(x, y, k, () => { box(-10, -6, 20, 12, '#f1e6cc', 1.5); poly([[-10, -6], [0, 2], [10, -6]], '#d8c9a4'); }, rot);
  const padlock = (x, y, k, c = '#eef2f8', a = 1) => fade(a, () => put(x, y, k, () => { g.beginPath(); g.arc(0, -6, 5, Math.PI, 0); g.strokeStyle = c; g.lineWidth = 2.8; g.stroke(); box(-7.5, -6, 15, 12, c, 2.4); oval(0, 0, 1.8, 1.8, '#39465e'); }));
  /** 车：t 0 是方方的普通车，1 是又低又尖的跑车 */
  const car = (x, y, k, t, c, f = 1) => put(x, y, k, () => {
    const roof = lerp(-31, -21, t);
    poly([[-38, -5], [-38, lerp(-17, -11, t)], [lerp(-27, -31, t), lerp(-19, -13, t)], [lerp(-17, -13, t), roof], [lerp(13, 5, t), roof], [lerp(25, 22, t), lerp(-18, -12.5, t)], [39, lerp(-15, -9, t)], [41, -5]], c);
    poly([[lerp(-14, -10, t), roof + 3], [lerp(11, 4, t), roof + 3], [lerp(20, 17, t), lerp(-18, -12.6, t)], [lerp(-22, -24, t), lerp(-18, -13, t)]], '#d6e8f0');
    for (const u of [-23, 25]) { oval(u, -5, 7.4, 7.4, '#1b1c24'); oval(u, -5, 3.2, 3.2, '#c3c9d4'); }
  }, 0, f);
  /** 招牌上的三块色砖（不写字） */
  const tiles = (x, y, w, flip = 0, a = 1) => fade(a, () => ['#e0563f', '#f2c14e', '#3f8fc7'].forEach((c, i) => { const u = lerp(i, 2 - i, flip), hop = Math.sin(Math.PI * flip) * (i - 1) * w * 0.7; box(x + u * w * 1.25, y + hop, w, w * 0.86, c, w * 0.16); }));
  const palm = (x, y, k, now) => put(x, y, k, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -50, 8, -96); g.strokeStyle = '#6a4a3a'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); for (let n = 0; n < 7; n++) { const t = -2.9 + n * 0.45, w = Math.sin(now * 0.9 + n) * 2; g.beginPath(); g.moveTo(8, -96); g.quadraticCurveTo(8 + Math.cos(t) * 26, -96 + Math.sin(t) * 30 - 8, 8 + Math.cos(t) * 46 + w, -96 + Math.sin(t) * 22 + 16); g.strokeStyle = n % 2 ? '#2f7a5a' : '#3f9068'; g.lineWidth = 5; g.stroke(); } });
  const house = (x, y, k, c, r = '#8a4a40') => put(x, y, k, () => { box(-14, -20, 28, 20, c); poly([[-18, -19], [0, -34], [18, -19]], r); box(-4, -11, 8, 11, '#3a3040'); });

  /** 说明会：台在右边，听的人在左边 */
  const hall = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#120f24', '#231a3d', '#3b2550'], -140, 240);
    lens(v, 0.55, () => {
      for (let n = -20; n < 26; n++) box(n * 60, -260, 32, 470, '#2b1f47');
      box(170, 20, 188, 116, '#0e0c1c', 6); box(178, 28, 172, 100, '#efe7d2', 3);
      g.save(); g.beginPath(); g.rect(178, 28, 172, 100); g.clip();
      if (p.glit > 0.02) fade(p.glit, () => { box(178, 28, 172, 100, '#162447'); const N = [[206, 54], [246, 44], [288, 60], [322, 46], [224, 92], [266, 86], [306, 100], [334, 82]]; N.forEach(([x, y], i) => { const [u, w] = N[(i + 3) % N.length]; limb([[x, y], [u, w]], 'rgba(120,200,255,.5)', 1); }); N.forEach(([x, y], i) => { glow(x, y, 16, 0.5 + 0.3 * Math.sin(now * 2 + i), '120,200,255'); poly([0, 1, 2, 3, 4, 5].map((q) => [x + Math.cos(q * TAU / 6) * 5, y + Math.sin(q * TAU / 6) * 5]), '#8fd4ff'); }); });
      else { box(178, 100, 172, 28, '#d9cdb0'); glow(264, 86, 96, 0.55 * p.car, '255,170,90'); for (let n = 0; n < 5; n++) { const u = mod(now * 0.5 + n / 5); box(350 - u * 190, 112 + (n % 2) * 6, 22 * p.car, 2, 'rgba(120,100,70,.5)'); } car(264, 108, 1.55, p.car, mix([139, 147, 163], [213, 52, 47], p.car), -1); }
      g.restore();
      for (const [x, w] of [[170, 150], [470, 190]]) poly([[x, -260], [x + 26, -260], [x + w, 190], [x - w + 40, 190]], 'rgba(255,236,190,.07)');
    });
    lens(v, 1, () => {
      flat(232, '#1c1630');
      box(150, 190, 1800, 42, '#4a2f52'); box(150, 186, 1800, 6, '#c9975a');
      glow(252, 120, 130, 0.3, '255,236,190');
      box(296, 150, 26, 38, '#6a4560', 3); box(292, 146, 34, 6, '#8a5f78', 2);
      person('speaker', 250, 188, { k: 0.92, face: -1, lean: -0.03, h1: p.tell > 0.5 ? [-14, -100 + Math.sin(now * 1.6) * 3] : undefined, h2: [18, -54 + Math.sin(now * 1.2) * 2] });
      // 远处几排只有轮廓
      for (let r = 0; r < 2; r++) for (let n = 0; n < 44; n++) mini(128 - n * 24 - r * 11 + RN[n + r * 50] * 6, 214 - r * 10, 1.55 - r * 0.2, r ? '#2a2242' : '#332a4c', r ? '#3a3054' : '#46395c');
      const xs = [96, 50, 4, -42, -88, -134, -180], who = [p.any > 0.5 ? 'a4' : 'randy', 'a1', 'a2', 'a3', 'a1', 'a4', 'a2'];
      xs.forEach((x, i) => {
        box(x - 20, 178, 5, 54, '#3a2c4e', 2); box(x - 20, 208, 26, 5, '#3a2c4e', 2);
        const fw = i ? p.fomo * (0.16 + 0.06 * Math.sin(now * 2.2 + i)) : p.lean * 0.2 + p.fomo * 0.1;
        person(who[i], x - 4, 234, { k: 0.88, sit: 1, seat: 24, lean: 0.03 + fw, nod: -0.12 - 0.08 * (i ? p.fomo : p.lean), breath: Math.sin(now * 1.1 + i) * 0.5, h1: i && p.fomo > 0.5 && i % 2 ? [30, -74 + Math.sin(now * 3 + i) * 3] : undefined });
      });
      for (let n = 0; n < 3; n++) { const a = cl(p.ask - n); if (a > 0.02) { const x = 72 + n * 17, y = 136 - (n === 1 ? 7 : 0) - Math.sin(n * 1.3 + now * 0.9) * 1.5; glow(x, y, 13, 0.7 * a, '255,236,170'); oval(x, y, 3.4 * a, 3.4 * a, '#fff3cf'); limb([[x, y + 5], [88 + (n - 1) * 2, 152]], `rgba(255,236,170,${0.35 * a})`, 1); } }
    });
  };

  /** 收钱的桌子 */
  const desk = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#2a2038', '#4a3350', '#7a5560'], -140, 240);
    lens(v, 0.6, () => { for (let n = -14; n < 20; n++) box(n * 90, -200, 4, 420, '#3a2c48'); box(132, 46, 136, 58, '#1d1830', 8); glow(200, 76, 110, 0.5 * p.sign, '255,220,160'); tiles(150, 60, 28); for (const x of [40, 360]) { box(x - 16, 60, 32, 150, '#5a3f5e', 3); box(x - 10, 70, 20, 60, '#e0563f', 2); } });
    lens(v, 1, () => {
      flat(232, '#3a2b40');
      person('clerk', 300, 232, { k: 0.9, face: -1, sit: 1, seat: 26, h1: [26, -44], h2: [22, -42] });
      box(180, 188, 140, 8, '#c9975a', 2); box(188, 196, 124, 36, '#8a5f45');
      for (let n = 0; n < 6; n++) envelope(272 + (n % 2) * 3, 184 - n * 3.2, 0.9);
      [[96, 'a1'], [50, 'a2'], [4, 'a3'], [-42, 'a4'], [-90, 'a1']].forEach(([x, w], i) => { person(w, x, 234, { k: 0.9, h1: [20, -50], breath: Math.sin(now + i) * 0.5 }); envelope(x + 19, 188, 0.7, 0.2); });
      const gx = lerp(170, 232, p.give), gy = lerp(182, 181, p.give) - Math.sin(Math.PI * p.give) * 8;
      person('randy', 148, 234, { k: 0.94, lean: 0.1 * p.give, nod: 0.12, h1: [(gx - 148) / 0.94, (gy - 234) / 0.94] });
      envelope(gx + 2, gy, 1.05, 0.05); if (p.give > 0.6) bill(gx + 6, gy - 5, 0.7, -0.2);
    });
  };

  /** 两百万人：海这边一片，海那边一片 */
  const crowd = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#1b2140', '#4a3a66', '#c9785a', '#f2b96e'], -140, 170);
    lens(v, 0.15, () => glow(300, 130, 170, 0.6, '255,214,150'));
    lens(v, 0.5, () => { flat(128, '#3d5a80'); poly([[-1500, 132], [-200, 118], [60, 112], [330, 116], [700, 108], [1900, 124], [1900, 150], [-1500, 150]], '#4b4868'); for (let n = 0; n < 230; n++) { if (n / 230 > (p.fill - 0.45) * 2) break; const x = -240 + RN[n] * 900, y = 118 + RN[n + 230] * 26; oval(x, y, 1.3, 1.3, `rgba(255,224,150,${0.5 + 0.4 * Math.sin(now * 2 + n)})`); } for (let n = 0; n < 8; n++) limb([[-200 + n * 110 + Math.sin(now + n) * 8, 158 + (n % 3) * 7], [-160 + n * 110 + Math.sin(now + n) * 8, 158 + (n % 3) * 7]], '#6f8fb0', 1.4); });
    lens(v, 1, () => {
      poly([[-1600, 196], [-80, 186], [240, 180], [620, 190], [1900, 184], [1900, 900], [-1600, 900]], '#4a3f58');
      const C = ['#e9c46a', '#6f8fae', '#b0688a', '#7fae8f', '#d9d2c4', '#c98a5a'];
      for (let n = 0; n < 300; n++) { if (n / 300 > p.fill * 1.05) break; const d = RN[n + 300] ** 1.6, y = 198 + d * 100, k = 0.55 + d * 1.5, x = 200 + (RN[n] - 0.5) * (760 + d * 500); mini(x, y, k, C[n % 6]); box(x + 2 * k, y - 9 * k, 4.4 * k, 3 * k, '#f1e6cc', 0.5); }
    });
  };

  /** 槟城：山、海、大桥、一排店屋；中间那一间是 MBI */
  const penang = ({ now, p }) => {
    const v = cam(p, now), N = p.night, sky = (a, b) => mix(a, b, N);
    wash([sky([52, 74, 128], [14, 16, 40]), sky([226, 140, 110], [34, 36, 78]), sky([250, 200, 130], [60, 58, 104])], -140, 180);
    lens(v, 0.12, () => glow(80, 150, 160, 0.6 * (1 - N), '255,220,150'));
    lens(v, 0.3, () => ridge(128, 78, sky([86, 96, 128], [30, 34, 70]), 0.006, 1));
    lens(v, 0.45, () => { flat(172, sky([92, 136, 170], [30, 44, 84])); box(-1500, 160, 3400, 3, sky([58, 62, 92], [20, 22, 48])); for (let n = -30; n < 50; n++) box(n * 34, 163, 3, 12, sky([58, 62, 92], [20, 22, 48])); for (const x of [-60, 20]) { box(x - 3, 108, 6, 56, sky([58, 62, 92], [20, 22, 48])); for (let n = 1; n < 7; n++) { limb([[x, 110], [x - n * 12, 160]], sky([90, 94, 124], [40, 44, 80]), 0.8); limb([[x, 110], [x + n * 12, 160]], sky([90, 94, 124], [40, 44, 80]), 0.8); } } });
    lens(v, 1, () => {
      flat(232, sky([120, 104, 110], [40, 38, 62]));
      const C = [[226, 190, 150], [170, 196, 190], [232, 208, 150], [206, 160, 150], [176, 186, 214]];
      for (let n = -12; n < 16; n++) {
        const x = n * 84, me = n === 2, c = sky(C[mod(n, 5)], [52, 50, 84]);
        box(x, 118, 80, 114, c); poly([[x - 3, 120], [x + 6, 102], [x + 74, 102], [x + 83, 120]], sky([150, 84, 70], [50, 36, 56]));
        for (let w = 0; w < 3; w++) { box(x + 10 + w * 22, 128, 15, 26, me ? sky([60, 50, 60], [246, 206, 130]) : sky([70, 96, 100], N && (n + w) % 3 ? [34, 34, 62] : [230, 190, 120])); for (let q = 1; q < 4; q++) box(x + 10 + w * 22, 128 + q * 6.5, 15, 1, sky([40, 40, 52], [60, 50, 60])); }
        box(x + 6, 172, 68, 60, sky([52, 44, 56], [20, 18, 36])); g.beginPath(); g.arc(x + 40, 190, 26, Math.PI, 0); g.fillStyle = sky([52, 44, 56], [20, 18, 36]); g.fill();
        box(x, 166, 80, 6, sky([150, 84, 70], [50, 36, 56]));
        if (me) { box(x + 12, 140, 56, 22, '#1d1830', 4); glow(x + 40, 151, 40, 0.4 + 0.4 * N, '255,220,160'); tiles(x + 19, 144, 12, p.flip); box(x + 28, 182, 24, 50, sky([124, 88, 70], [70, 54, 60]), 2); oval(x + 47, 208, 1.6, 1.6, '#f2c14e'); }
      }
      for (let n = 0; n < 24; n++) limb([[-500 + n * 70, 262 + (n % 3) * 14], [-470 + n * 70, 262 + (n % 3) * 14]], sky([104, 90, 98], [34, 32, 54]), 2);
      if (p.raid < 0.5) person('teow', 136, 240, { k: 0.98, face: 1, lean: -0.03, breath: Math.sin(now * 1.1) * 0.6, h1: p.flip > 0.3 ? [26, -74] : undefined });
      else {
        fade(ramp(p.raid, 0.5, 1), () => { for (const d of [-1, 1]) limb([[208 - d * 22, 180], [208 + d * 22, 232]], '#f2c14e', 4); padlock(208, 208, 1.1); });
        person('cop', 130, 240, { k: 0.98, face: 1, h1: [30, -62] }); person('cop', 262, 242, { k: 0.98, face: -1 }); person('cop', 84, 244, { k: 1, face: 1, h1: [16, -48], h2: [12, -46] }); box(96, 190, 16, 20, '#e9e2cf', 2);
      }
    });
  };

  /** 三步：交钱买配套 → 拿到币 → 拉人 */
  const steps = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#efe6d2', '#e6d9bd', '#d8c7a4'], -140, 232);
    lens(v, 0.7, () => { box(-1600, 30, 3600, 4, '#cdbb96'); for (const x of [60, 230, 420]) box(x - 44, 44, 88, 3, '#bfa97e'); box(408, 40, 30, 16, '#4a4350', 4); const r = p.red * (0.6 + 0.4 * Math.sin(now * 6)); glow(423, 66, 70, 0.8 * r, '255,70,50'); oval(423, 64, 9, 9, mix([120, 70, 66], [255, 74, 52], r)); });
    lens(v, 1, () => {
      flat(232, '#b89b78'); for (let n = -10; n < 20; n++) limb([[n * 80, 232], [n * 80 - 50, 420]], '#a88c6a', 1.6);
      // 一
      person('clerk', 134, 234, { k: 0.9, face: -1, h1: [30, -52] }); box(66, 190, 64, 44, '#8a5f45', 2); box(62, 186, 72, 6, '#c9975a', 2);
      const a = ramp(p.s1, 0, 0.55), b = ramp(p.s1, 0.5, 1);
      person('a1', 30, 234, { k: 0.9, h1: [lerp(18, 38, a), lerp(-46, -56, a)] }); for (let n = 0; n < 3; n++) bill(lerp(48, 78, a) + n, lerp(192, 182, a) - n * 2.4, 0.8, 0.1);
      fade(b, () => { box(96, 166 - (1 - b) * 8, 28, 20, '#d95f4a', 3); box(108, 166 - (1 - b) * 8, 4, 20, '#f6e3b0'); box(96, 174 - (1 - b) * 8, 28, 3, '#f6e3b0'); });
      // 二
      box(224, 198, 36, 34, '#d8c7a4', 2); box(220, 194, 44, 6, '#c9b48a', 2); coin(242, 178 - Math.sin(now * 1.4) * 2 - 6 * p.s2, 13); glow(242, 176, 44, 0.5 * p.s2, '255,214,120');
      [22, 36, 54].forEach((h, i) => box(274 + i * 14, 232 - h * ramp(p.s2, i * 0.2, 0.6 + i * 0.2), 10, h * ramp(p.s2, i * 0.2, 0.6 + i * 0.2), '#3f9b76', 2)); fade(ramp(p.s2, 0.7, 1), () => poly([[300, 168], [316, 168], [308, 156]], '#3f9b76'));
      person('a3', 196, 234, { k: 0.9, h1: [34, lerp(-48, -62, p.s2)], nod: -0.1 * p.s2 });
      // 三：一个拉两个，两个拉四个
      const L = p.s3 * 3.4, C = ['#e9c46a', '#6f8fae', '#b0688a', '#7fae8f'];
      for (let r = 0; r < 4; r++) for (let n = 0; n < 2 ** r; n++) { const a3 = cl(L - r + 0.4); if (a3 <= 0.02 && r) continue; const x = 470 + (n - (2 ** r - 1) / 2) * (150 / 2 ** r) * 1.5, y = 122 + r * 34; if (r) { const m = n >> 1, px = 470 + (m - (2 ** (r - 1) - 1) / 2) * (150 / 2 ** (r - 1)) * 1.5, py = y - 34; limb([[px, py], [x, y - 20]], `rgba(120,96,70,${0.6 * a3})`, 1.2); const u = mod(now * 0.6 + n * 0.13 + r * 0.3); if (a3 > 0.9) coin(lerp(x, px, u), lerp(y - 20, py, u), 2.4, Math.sin(Math.PI * u)); } fade(r ? a3 : 1, () => mini(x, y, 1.25 - r * 0.12, C[r])); }
      person('a2', 336, 234, { k: 0.9, face: 1, h1: p.s3 > 0.3 ? [30, -78 + Math.sin(now * 3) * 4] : undefined });
      if (p.leave > 0.02) { const x = lerp(300, 196, p.leave), mv = p.leave > 0.03 && p.leave < 0.97; person('a4', x, 236, { k: 0.92, face: p.leave > 0.12 ? -1 : 1, step: mv ? now * 7 : null }); }
    });
  };

  /** 商城：正面是真的，绕到后面只有撑着它的架子；旁边那只大桶装的才是涌进来的钱 */
  const mall = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#8fc4e8', '#cfe6ee', '#f6e6c4'], -140, 220);
    lens(v, 0.3, () => { for (let n = -12; n < 20; n++) box(n * 70, 150 - RN[n + 20] * 60, 56, 200, n % 2 ? '#b9cbd8' : '#c8d6de'); });
    lens(v, 1, () => {
      flat(232, '#b9b3a6'); for (let n = -10; n < 22; n++) limb([[n * 60, 232], [n * 60 - 30, 420]], '#a8a294', 1.4);
      // 后面：撑着门面的斜架和沙袋（绕过去才看得见，之前是隔壁的楼）
      fade(ramp(p.back, 0.15, 0.7), () => {
      for (const x of [372, 420, 468]) { limb([[x + 60, 232], [344, 96 + (x - 372) * 0.5]], '#8a6a4a', 5); oval(x + 62, 230, 14, 5, '#9a8f7a'); }
      poly([[340, 70], [352, 76], [352, 232], [340, 232]], '#cfc7b6');
      // 大桶
      box(560, 70, 120, 162, '#6b7a8f', 6); box(552, 62, 136, 12, '#55627e', 4); box(600, 84, 40, 140, '#28324a', 4); const lv = 0.25 + 0.7 * p.flood; box(603, 221 - 134 * lv, 34, 134 * lv, '#e9b53f', 3); for (let n = 0; n < 5; n++) oval(608 + n * 6, 221 - 134 * lv + Math.sin(now * 3 + n) * 1.5, 3, 1.6, '#fff0c0');
      if (p.flood > 0.05) for (let n = 0; n < 26; n++) { const u = mod(now * 0.5 + n / 26), x = lerp(980, 620, u), y = 60 - Math.sin(Math.PI * u) * 120 + u * 8; fade(p.flood * Math.min(1, u * 5), () => (n % 3 ? bill(x, y, 0.9, u * 7 + n) : coin(x, y, 4.6))); }
      });
      fade(1 - ramp(p.back, 0, 0.5), () => { for (const [x, w, h, c] of [[344, 120, 150, '#d8cfbd'], [468, 140, 176, '#c9d3d8'], [612, 130, 140, '#e0d2c0'], [-96, 132, 160, '#cfd6d2'], [-240, 140, 136, '#e0d2c0']]) { box(x, 232 - h, w, h, c); for (let r = 0; r < Math.floor(h / 30); r++) for (let q = 0; q < Math.floor(w / 30); q++) box(x + 10 + q * 30, 240 - h + r * 30, 16, 18, '#9fb4c0', 2); } });
      // 门面
      box(40, 66, 300, 166, '#f4efe6'); box(40, 66, 300, 30, '#e0563f'); for (let n = 0; n < 5; n++) box(128 + n * 26, 73, 20, 16, '#fff3e0', 3);
      for (let n = 0; n < 15; n++) poly([[40 + n * 20, 96], [60 + n * 20, 96], [58 + n * 20, 112], [38 + n * 20, 112]], n % 2 ? '#f6e3b0' : '#e0563f');
      box(52, 118, 276, 114, '#bfe0ea'); box(52, 118, 276, 114, 'rgba(40,60,80,.18)');
      for (let r = 0; r < 3; r++) { box(60, 150 + r * 26, 150, 3, '#8a7a66'); for (let n = 0; n < 10; n++) box(63 + n * 15, 150 + r * 26 - 12 - RN[n + r * 11] * 6, 10, 12 + RN[n + r * 11] * 6, ['#e0563f', '#f2c14e', '#3f8fc7', '#7fae8f', '#b0688a'][(n + r) % 5], 1.5); }
      box(216, 126, 3, 106, '#f4efe6'); box(40, 116, 300, 4, '#d8cfbd');
      person('a2', 196, 234, { k: 0.86, face: -1, h1: [28, -58] }); person('a3', 246, 234, { k: 0.86, face: 1, h1: [26, -46] });
      box(262, 196, 60, 36, '#8a5f45', 2); box(258, 192, 68, 6, '#c9975a', 2); person('clerk', 316, 234, { k: 0.86, face: -1, h1: [30, -50] });
      // 收银台上的小罐：偶尔才掉进去一枚
      box(275, 178, 14, 14, 'rgba(230,244,250,.8)', 3); box(273, 176, 18, 3, '#8a7a66', 1); box(277, 188, 10, 3, '#e9b53f', 1); { const u = mod(now * 0.22); if (u < 0.25) coin(282, lerp(150, 186, u * 4), 3.4); else coin(282, 186, 3.4); }
    });
  };

  /** 台阶：一个人接一个人，币往上走；前面没人了，币掉下去 */
  const stairs = ({ s, now, p }) => {
    const v = cam(p, now);
    wash(['#10142c', '#1d2548', '#34406e'], -160, 240);
    lens(v, 0.2, () => { for (let n = 0; n < 60; n++) oval(-300 + RN[n] * 1000, -150 + RN[n + 60] * 280, 0.9, 0.9, `rgba(230,236,255,${0.4 + 0.3 * Math.sin(now * 1.3 + n)})`); });
    lens(v, 1, () => {
      flat(238, '#141a36');
      const N = Math.round(p.n), X = (i) => 26 + i * 50, Y = (i) => 226 - i * 26, W = ['a1', 'a2', 'a3', 'randy', 'a4', 'early', 'a2', 'a1'];
      for (let i = 0; i < 7; i++) { const a = cl(p.n - i + 0.5); fade(a, () => { box(X(i), Y(i), 50, 400, i % 2 ? '#2a3560' : '#313d6c'); box(X(i), Y(i), 50, 4, '#5a6aa0'); }); }
      const pass = Math.min(p.pass, N - 1), k = Math.floor(pass), f = pass - k, drop = p.stop;
      for (let i = 0; i < N; i++) {
        const has = Math.abs(i - pass) < 0.5 && drop < 0.2, last = i === N - 1 && drop > 0.2;
        person(W[i], X(i) + 22, Y(i) + 2, { k: 0.56, face: 1, nod: last ? 0.3 : i < pass - 0.5 ? -0.14 : 0, lean: last ? 0.1 : 0, h1: has || (i === k + 1 && f > 0.2) ? [26, -66] : last ? [30, -40] : undefined, h2: i === k + 1 && f > 0.2 ? [-18, -52] : undefined, breath: Math.sin(now + i) * 0.4 });
      }
      const hx = (i) => X(i) + 22 + 15, hy = (i) => Y(i) - 37;
      let x = lerp(hx(k), hx(Math.min(k + 1, N - 1)), ease3(f)), y = lerp(hy(k), hy(Math.min(k + 1, N - 1)), ease3(f)) - Math.sin(Math.PI * f) * 16;
      if (drop > 0.02) { const t = Math.max(0, s - 1.2), fall = Math.min(1, t / 2.4), q = fall * fall; x = hx(N - 1) + 30 * fall + 14; y = lerp(hy(N - 1), 232, q) - (fall >= 1 ? Math.abs(Math.sin((t - 2.4) * 5)) * 10 * Math.exp(-(t - 2.4) * 1.6) : 0); }
      glow(x, y, 26, 0.6, '255,214,120'); coin(x, y, 7);
    });
  };
  const ease3 = (t) => t * t * (3 - 2 * t);

  /** 池子：左边新人往里倒，右边旧人往外接；底下的柜子打开是空的；龙头一关，池子见底 */
  const pool = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#1f2a44', '#2e3d5e', '#4a5a7a'], -140, 240);
    lens(v, 0.6, () => { for (let n = -14; n < 20; n++) box(n * 90, -200, 3, 440, '#2a3854'); });
    lens(v, 1, () => {
      flat(232, '#26324c');
      box(118, 62, 164, 8, '#55627e', 3); for (let n = 0; n < 3; n++) { const a = cl(p.marks - n), r = a * (0.75 + 0.25 * Math.sin(now * 5 + n)); limb([[160 + n * 40, 70], [160 + n * 40, 78]], '#55627e', 2); glow(160 + n * 40, 84, 30, 0.8 * r, '255,70,50'); oval(160 + n * 40, 84, 6, 6, mix([84, 96, 120], [255, 84, 60], r)); }
      // 池子
      box(140, 100, 120, 98, 'rgba(190,220,240,.16)', 4); const L = p.level; if (L > 0.01) { box(144, 194 - 88 * L, 112, 88 * L, '#e9b53f', 3); for (let n = 0; n < 9; n++) oval(152 + n * 12, 194 - 88 * L + Math.sin(now * 2.4 + n) * 1.6, 5, 2, '#fff0c0'); }
      limb([[140, 100], [140, 198], [260, 198], [260, 100]], '#cfe3ee', 3);
      // 进：左边的管子
      limb([[66, 132], [66, 112], [150, 112], [150, 124]], '#8c9bb8', 7); poly([[52, 118], [80, 118], [72, 134], [60, 134]], '#8c9bb8');
      const T = p.tap; if (T > 0.3) for (let n = 0; n < 6; n++) { const u = mod(now * 0.5 + n / 6); coin(u < 0.7 ? lerp(66, 150, u / 0.7) : 150, u < 0.7 ? 112 : lerp(112, 150, (u - 0.7) / 0.3), 3.2, T); }
      [[30, 'a1'], [-16, 'a2'], [-62, 'a3'], [-108, 'a4']].forEach(([x, w], i) => fade(T, () => { person(w, x, 234, { k: 0.9, h1: i ? [18, -50] : [32, -96 + Math.sin(now * 2) * 3] }); box(x + (i ? 14 : 26), i ? 184 : 142 + Math.sin(now * 2) * 3, 14, 12, '#c9975a', 2); }));
      // 出：右边的龙头
      limb([[260, 186], [300, 186], [300, 196]], '#8c9bb8', 7); box(294, 176, 12, 6, '#c2413c', 2);
      const out = T > 0.3 && L > 0.05; if (out) for (let n = 0; n < 4; n++) { const u = mod(now * 0.6 + n / 4); coin(300, lerp(198, 222, u), 3); }
      [[340, 'early'], [386, 'boss2']].forEach(([x, w], i) => { person(w, x, 234, { k: 0.9, face: -1, nod: out ? 0 : 0.3, h1: i ? [18, -50] : [34, -16] }); box(x - (i ? 30 : 46), i ? 184 : 220, 16, 12, '#c9975a', 2); if (out || L > 0.3) box(x - (i ? 28 : 44), i ? 186 : 222, 12, 4, '#e9b53f', 1); });
      // 底下的柜子
      box(134, 198, 132, 34, '#55627e', 3); box(150, 203, 100, 25, '#0d1220', 2);
      if (p.open > 0.02) { limb([[152, 205], [170, 214], [156, 226]], 'rgba(200,214,236,.35)', 0.8); limb([[152, 214], [166, 205]], 'rgba(200,214,236,.3)', 0.8); for (let n = 0; n < 5; n++) oval(180 + n * 14 + Math.sin(now + n) * 3, 216 + Math.cos(now * 0.7 + n) * 5, 0.9, 0.9, 'rgba(220,230,250,.5)'); }
      const w = 100 * (1 - p.open * 0.86); box(150, 203, w, 25, '#6c7a99', 2); oval(150 + w - 6, 215, 2, 2, '#cfe3ee');
    });
  };

  /** 伸出去：从一个小点连到海那边的四块地 */
  const spread = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#0c1230', '#16224a', '#243a6a'], -140, 260);
    lens(v, 0.2, () => { for (let n = 0; n < 50; n++) oval(-300 + RN[n] * 1000, -140 + RN[n + 50] * 200, 0.9, 0.9, 'rgba(230,236,255,.5)'); });
    lens(v, 1, () => {
      oval(230, 700, 900, 600, '#1b2b55'); for (let n = 0; n < 7; n++) { g.beginPath(); g.ellipse(230, 700, 900 - n * 60, 600 - n * 16, 0, Math.PI * 1.2, Math.PI * 1.8); g.strokeStyle = 'rgba(120,150,210,.12)'; g.lineWidth = 1; g.stroke(); }
      const land = (x, y, rx, ry, r = 0) => { oval(x, y, rx, ry, '#2f5560', r); oval(x - rx * 0.2, y - ry * 0.2, rx * 0.6, ry * 0.5, '#3a6670', r); };
      land(110, 210, 26, 44, 0.3); land(260, 150, 90, 44, -0.1); land(352, 186, 9, 16, 0.2); land(396, 136, 14, 44, -0.5); land(430, 262, 12, 28, -0.6);
      const O = [118, 196], D = [[262, 152], [352, 186], [394, 138], [430, 262]];
      glow(O[0], O[1], 30, 0.8, '255,214,120'); oval(O[0], O[1], 3.4, 3.4, '#ffe3a0');
      D.forEach(([x, y], i) => { const a = cl(p.go - i); if (a <= 0.01) return; g.beginPath(); for (let q = 0; q <= 24 * a; q++) { const u = q / 24, px = lerp(O[0], x, u), py = lerp(O[1], y, u) - Math.sin(Math.PI * u) * (40 + i * 12); q ? g.lineTo(px, py) : g.moveTo(px, py); } g.strokeStyle = 'rgba(255,214,120,.8)'; g.lineWidth = 1.4; g.stroke(); if (a > 0.9) { glow(x, y, 26, 0.7, '255,214,120'); for (let n = 0; n < (i ? 7 : 26); n++) oval(x + (RN[n + i * 30] - 0.5) * (i ? 16 : 120), y + (RN[n + 40 + i * 30] - 0.5) * (i ? 26 : 50), 1.4, 1.4, `rgba(255,226,150,${0.6 + 0.4 * Math.sin(now * 2 + n)})`); } });
    });
  };

  /** 一栋一栋亮起来：买下的楼 */
  const skyline = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#2a2550', '#6a4a78', '#e08a5c', '#f6c27a'], -140, 220);
    lens(v, 0.2, () => glow(330, 170, 170, 0.55, '255,214,150'));
    lens(v, 0.4, () => ridge(196, 40, '#4a3c66', 0.007, 2));
    lens(v, 0.7, () => { for (let n = -14; n < 24; n++) box(n * 46, 150 - RN[n + 30] * 50, 36, 200, '#3d3560'); });
    lens(v, 1, () => {
      flat(236, '#2b2440');
      for (let n = 0; n < 12; n++) { const x = -60 + n * 58, h = 70 + RN[n + 5] * 96, w = 44, on = cl(p.buy * 13 - n); box(x, 236 - h, w, h, mix([52, 46, 84], [70, 58, 92], on)); for (let r = 0; r < Math.floor(h / 12) - 1; r++) for (let c = 0; c < 4; c++) box(x + 5 + c * 9.4, 242 - h + r * 12, 6, 7, mix([36, 32, 62], [255, 214, 130], on * (RN[n * 7 + r + c] > 0.25 ? 1 : 0.2))); if (on > 0.5) { glow(x + w / 2, 230 - h, 30, 0.5 * on, '255,214,120'); coin(x + w / 2, 224 - h, 5, on); } }
      for (let n = -8; n < 0; n++) box(-60 + n * 58, 236 - 60 - RN[n + 20] * 60, 44, 200, '#343056'); for (let n = 12; n < 30; n++) box(-60 + n * 58, 236 - 60 - RN[n] * 60, 44, 200, '#343056');
      person('teow', 96, 262, { k: 1.25, face: 1, lean: -0.04, breath: Math.sin(now) * 0.6 });
    });
  };

  /** 办公室：屏幕上了锁，椅子空着，保险柜里只剩几枚 */
  const office = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#1a2233', '#222d42', '#2c3a52'], -140, 240);
    lens(v, 0.7, () => { box(120, 40, 150, 90, '#101726', 3); for (let n = 0; n < 9; n++) box(120, 44 + n * 10, 150, 5, '#27344a'); });
    lens(v, 1, () => {
      flat(232, '#202a3c');
      [56, 96, 136].forEach((x, i) => { box(x - 17, 128, 34, 26, '#0e1422', 3); box(x - 14, 131, 28, 20, mix([52, 92, 120], [150, 190, 220], p.lock), 2); for (let r = 0; r < 3; r++) box(x - 11, 135 + r * 5, 14 + (i + r) % 3 * 4, 2, 'rgba(20,30,50,.5)'); box(x - 2, 154, 4, 8, '#0e1422'); padlock(x, 143, 0.8, '#f4f7fb', cl(p.lock * 3 - i)); });
      box(30, 162, 132, 7, '#6a5648', 2); box(36, 169, 6, 63, '#4a3c34'); box(150, 169, 6, 63, '#4a3c34');
      box(196, 132, 36, 62, '#3a2f3a', 9); box(190, 190, 48, 9, '#463846', 3); box(212, 199, 4, 26, '#2a2430'); limb([[196, 228], [232, 228]], '#2a2430', 4);
      box(292, 146, 76, 86, '#55627e', 5); box(300, 154, 60, 70, '#0d1220', 3); poly([[360, 154], [392, 142], [392, 236], [360, 224]], '#6c7a99'); oval(384, 190, 5, 5, '#cfe3ee');
      for (const [x, y] of [[312, 220], [322, 220], [317, 214]]) coin(x, y, 4.4);
      for (let n = 0; n < 14; n++) { const x = 410 + n * 26, a = 0.5 * (1 - n / 14); g.beginPath(); g.arc(x, 226 - (n % 3) * 3, 4, 0, TAU); g.strokeStyle = `rgba(244,198,83,${a})`; g.setLineDash([2, 2]); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); }
      person('cop', 250, 236, { k: 0.95, face: 1, lean: 0.12 * p.safe, nod: 0.2 * p.safe, h1: p.safe > 0.5 ? [30, -40] : undefined }); person('cop', -6, 238, { k: 0.97, face: 1, h1: [22, -58], h2: [16, -54] }); box(10, 172, 16, 20, '#e9e2cf', 2);
    });
  };

  /** 泰国：海边的屋檐下一张桌子 */
  const thai = ({ now, p }) => {
    const v = cam(p, now), A = p.arrest;
    wash(['#27406a', '#c8788a', '#f6b876'], -140, 200);
    lens(v, 0.15, () => glow(120, 160, 170, 0.6, '255,214,150'));
    lens(v, 0.35, () => { flat(176, '#3f6f96'); for (const [x, w, h] of [[-80, 50, 60], [40, 36, 84], [330, 60, 70], [470, 30, 50]]) { poly([[x - w, 178], [x - w * 0.6, 178 - h * 0.8], [x, 178 - h], [x + w * 0.5, 178 - h * 0.7], [x + w, 178]], '#3d5a6e'); } for (let n = 0; n < 9; n++) limb([[-200 + n * 90 + Math.sin(now + n) * 8, 196 + (n % 3) * 8], [-160 + n * 90 + Math.sin(now + n) * 8, 196 + (n % 3) * 8]], '#7fa8c4', 1.4); });
    lens(v, 1, () => {
      flat(232, '#8a6a58'); for (let n = -20; n < 30; n++) box(n * 46, 232, 44, 3, '#775a4a');
      palm(40, 234, 1.2, now); palm(388, 236, 1, now + 2);
      for (const x of [120, 330]) box(x - 5, 96, 10, 136, '#6a3f38'); poly([[90, 100], [226, 44], [362, 100]], '#b8433a'); poly([[78, 104], [90, 92], [362, 92], [374, 104]], '#8f3232'); for (const d of [-1, 1]) limb([[226 + d * 136, 100], [226 + d * 156, 88]], '#f2c14e', 3); poly([[214, 44], [226, 22], [238, 44]], '#f2c14e');
      box(196, 188, 90, 7, '#5d3d33', 2); box(204, 195, 6, 37, '#4a302a'); box(272, 195, 6, 37, '#4a302a');
      box(218, 184, 34, 4, '#cfd6e0', 1); poly([[220, 184], [214, 160], [246, 160], [250, 184]], '#2a3348'); glow(232, 172, 30, 0.5 * (1 - A), '150,200,255'); if (A < 0.5) for (let r = 0; r < 3; r++) box(221, 165 + r * 5, 18 + (r % 2) * 5, 2, '#8fd4ff');
      coin(262, 183, 4.4); coin(270, 184, 4.4);
      if (A < 0.5) { box(288, 204, 26, 6, '#5d3d33', 2); person('teow', 300, 234, { k: 0.9, face: -1, sit: 1, seat: 26, lean: 0.12, h1: [40, -46 + Math.sin(now * 6) * 1.2], h2: [34, -44] }); }
      else { const a = ramp(A, 0.5, 1); person('teow', 258, 238, { k: 0.95, face: -1, nod: 0.3, h1: [14, -42], h2: [10, -42] }); fade(a, () => { person('thaiCop', 310, 240, { k: 0.97, face: -1, h1: [34, -62] }); person('thaiCop', 196, 240, { k: 0.97, face: 1, h1: [30, -62] }); box(239, 196, 12, 4, '#cfd6e0', 2); }); }
    });
  };

  /** 停机坪：两个人一前一后，带着他走上舷梯 */
  const plane = ({ s, now, p }) => {
    const v = cam(p, now);
    wash(['#3a4a78', '#d98e8a', '#f6d08a'], -140, 220);
    lens(v, 0.2, () => glow(60, 180, 190, 0.6, '255,224,160'));
    lens(v, 0.4, () => ridge(206, 20, '#5a5a80', 0.006, 3));
    lens(v, 1, () => {
      flat(236, '#4a4f5e'); for (let n = -12; n < 24; n++) box(n * 80, 262, 40, 4, '#e9e2cf');
      g.beginPath(); g.moveTo(190, 108); g.quadraticCurveTo(140, 112, 124, 140); g.quadraticCurveTo(140, 168, 200, 170); g.lineTo(1500, 170); g.lineTo(1500, 108); g.closePath(); g.fillStyle = '#eef1f5'; g.fill();
      box(190, 150, 1310, 20, '#cfd6e0'); box(190, 146, 1310, 4, '#3f8fc7'); poly([[136, 128], [160, 116], [176, 116], [176, 130], [140, 136]], '#28324a');
      for (let n = 0; n < 24; n++) box(280 + n * 22, 124, 9, 11, '#28324a', 3);
      box(226, 116, 24, 48, '#28324a', 3); poly([[420, 160], [640, 160], [760, 214], [700, 214]], '#cfd6e0'); oval(560, 196, 42, 15, '#b9c0cc'); oval(528, 196, 11, 13, '#28324a');
      // 舷梯
      poly([[112, 236], [226, 164], [252, 164], [252, 236]], '#8c9bb8'); for (let n = 0; n < 9; n++) box(120 + n * 12, 229 - n * 7.6, 16, 2.4, '#55627e'); limb([[112, 212], [226, 140], [252, 140]], '#e9e2cf', 2.4);
      const mv = s < 6.5 && p.walk > 0.02 && p.walk < 0.999; [[0, 'cop'], [-0.16, 'teow'], [-0.32, 'cop']].forEach(([o, w]) => { const u = cl(p.walk * 1.1 + o + 0.02, 0, 1), x = lerp(60, 236, u), y = x < 112 ? 236 : x > 226 ? 164 : lerp(236, 164, (x - 112) / 114); if (u >= 1) return; person(w, x, y + 2, { k: 0.74, face: 1, step: mv ? now * 7 + o * 9 : null, nod: w === 'teow' ? 0.3 : 0, h1: w === 'teow' ? [10, -42] : undefined, h2: w === 'teow' ? [8, -42] : undefined }); });
    });
  };

  /** 示威与法院 */
  const protest = ({ now, p }) => {
    const v = cam(p, now), E = p.empty, sky = (a, b) => mix(a, b, E);
    wash([sky([159, 180, 200], [20, 24, 52]), sky([214, 221, 226], [44, 48, 88]), sky([239, 230, 214], [80, 78, 116])], -140, 232);
    lens(v, 0.5, () => { for (let n = -10; n < 6; n++) { box(n * 70 + 20, 150, 6, 84, sky([110, 96, 84], [34, 32, 54])); oval(n * 70 + 23, 138, 30, 26, sky([124, 160, 120], [36, 50, 66])); } });
    lens(v, 1, () => {
      flat(234, sky([167, 161, 150], [44, 44, 70]));
      // 法院
      const st = sky([226, 220, 206], [86, 88, 120]), sh = sky([196, 188, 172], [64, 66, 98]);
      for (let n = 0; n < 5; n++) box(440 - n * 8, 226 - n * 9 + 8, 320 + n * 16, 9, n % 2 ? sh : st);
      box(456, 96, 288, 96, sh); for (let n = 0; n < 7; n++) { box(466 + n * 44, 100, 16, 92, st, 2); box(462 + n * 44, 96, 24, 6, st); box(462 + n * 44, 186, 24, 6, st); }
      poly([[440, 96], [600, 40], [760, 96]], st); box(436, 92, 328, 8, sh);
      // 山墙上的天平
      limb([[600, 58], [600, 84]], '#c9975a', 2.4); const t = Math.sin(now * 0.8) * 0.05; limb([[600 - 26 * Math.cos(t), 62 + 26 * Math.sin(t)], [600 + 26 * Math.cos(t), 62 - 26 * Math.sin(t)]], '#c9975a', 2.4); for (const d of [-1, 1]) { const x = 600 + d * 26 * Math.cos(t), y = 62 - d * 26 * Math.sin(t); limb([[x, y], [x - 7, y + 14]], '#c9975a', 1); limb([[x, y], [x + 7, y + 14]], '#c9975a', 1); g.beginPath(); g.arc(x, y + 14, 8, 0, Math.PI); g.fillStyle = '#e0a531'; g.fill(); }
      if (E > 0.5) glow(600, 66, 60, 0.5, '255,214,150');
      box(584, 132, 32, 60, sky([70, 56, 52], [24, 22, 40]), 3);
      fade(1 - E, () => {
        const W = ['a1', 'a2', 'a3', 'a4', 'early', 'a2', 'a1', 'a3', 'a4', 'a2', 'a1', 'a3'];
        W.forEach((w, i) => { const x = -70 + i * 34, y = 236 + (i % 2) * 10, sign = i % 3 !== 1; if (sign) { const b = Math.sin(now * 1.2 + i) * 2; limb([[x + 16, y - 46], [x + 16, y - 104 + b]], '#8a6a4a', 2); box(x + 2, y - 124 + b, 28, 20, '#f6f1e4', 2); for (let r = 0; r < 2; r++) box(x + 6, y - 119 + b + r * 6, 20 - r * 6, 2, '#b8b0a0'); } person(w, x, y, { k: 0.84, face: 1, h1: sign ? [18, -52] : undefined, breath: Math.sin(now + i) * 0.5 }); });
        if (p.court > 0.3) [['a4', 0], ['a2', 0.33], ['early', 0.66]].forEach(([w, o]) => { const u = cl(ramp(p.court, 0.3, 1) * 0.8 + o * 0.3), x = lerp(420, 580, u), y = lerp(234, 194, cl((x - 440) / 40)); person(w, x, y, { k: 0.8, face: 1, h1: [16, -48] }); box(x + 8, y - 44, 12, 15, '#c9975a', 1.5); });
      });
    });
  };

  /** 查扣的东西排成一排，一样一样挂上锁；最右边是被带走的人 */
  const haul = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#28324e', '#4f5f86', '#c98f6e'], -140, 220);
    lens(v, 0.5, () => { for (let n = -8; n < 24; n++) { box(n * 110, 60, 96, 180, '#3a4566'); for (let r = 0; r < 5; r++) box(n * 110 + 6, 70 + r * 26, 84, 2, '#465278'); } });
    lens(v, 1, () => {
      flat(232, '#39405a'); for (let n = -6; n < 30; n++) limb([[n * 70, 232], [n * 70 - 40, 420]], '#333a52', 1.6);
      const tag = (x, y, i) => { const a = cl(p.tag - i); if (a <= 0.02) return; fade(a, () => { limb([[x, y - 16], [x + 3, y]], '#e9e2cf', 1); put(x + 4, y + 8, 1, () => box(-7, -8, 14, 16, '#f2c14e', 2), Math.sin(now * 1.5 + i) * 0.12); }); padlock(x - 12, y + 6, 0.8, '#eef2f8', a); };
      // 账户
      box(70, 196, 90, 36, '#55627e', 3); for (let n = 0; n < 5; n++) box(78 + n * 15, 172 - (n % 2) * 5, 12, 26, ['#3f8fc7', '#e0563f', '#7fae8f', '#f2c14e', '#b0688a'][n], 2); tag(160, 176, 0);
      // 房产
      house(250, 232, 1.5, '#d8c7a4'); house(304, 232, 1.9, '#c9b0a0', '#6a4a60'); box(340, 150, 34, 82, '#8c9bb8'); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) box(344 + c * 10, 156 + r * 12, 6, 7, '#28324a'); tag(382, 158, 1);
      // 股票
      limb([[452, 232], [470, 150], [488, 232]], '#8a6a4a', 3); box(446, 140, 48, 60, '#f6f1e4', 2); for (let r = 0; r < 5; r++) box(452, 148 + r * 8, 36 - (r % 2) * 10, 2, '#b8b0a0'); oval(482, 190, 6, 6, '#c2413c'); tag(506, 150, 2);
      // 车
      car(580, 232, 1.7, 1, '#d5342f'); car(700, 232, 1.7, 0.45, '#22242e'); tag(760, 190, 3);
      // 游艇
      put(880, 232, 1, () => { box(-70, -10, 150, 6, '#55627e', 2); for (const u of [-46, 50]) { oval(u, -2, 8, 8, '#1b1c24'); oval(u, -2, 3, 3, '#b9c0cc'); } poly([[-86, -52], [96, -52], [70, -14], [-64, -14]], '#f4f7fb'); poly([[-86, -52], [96, -52], [92, -44], [-82, -44]], '#3f8fc7'); poly([[-40, -52], [-26, -76], [40, -76], [56, -52]], '#e3e9f1'); for (let n = 0; n < 4; n++) box(-22 + n * 16, -70, 10, 9, '#28324a', 2); limb([[8, -76], [8, -108]], '#cfd6e0', 2); poly([[8, -108], [30, -100], [8, -94]], '#e0563f'); });
      tag(982, 176, 4);
      person('cop', 20, 238, { k: 0.95, face: 1, h1: [22, -58], h2: [16, -54] }); box(36, 172, 16, 20, '#e9e2cf', 2);
      // 被带走的人
      if (p.men > 0.02) fade(p.men, () => { box(1300, 150, 150, 76, '#27384f', 8); box(1310, 160, 50, 30, '#8fb6d0', 4); for (const u of [1330, 1420]) { oval(u, 228, 12, 12, '#1b1c24'); oval(u, 228, 5, 5, '#b9c0cc'); } box(1360, 142, 16, 8, '#3f8fc7', 2); const mv = p.men < 0.98; [['cop', 0], ['boss1', 1], ['boss2', 2], ['boss3', 3], ['cop', 4]].forEach(([w, i]) => { const x = 1010 + i * 44 + p.men * 60; person(w, x, 240 + (i % 2) * 4, { k: 0.86, face: 1, step: mv ? now * 6 + i : null, nod: w === 'cop' ? 0 : 0.28 }); }); });
    });
  };

  /** 三件衣服，一副骨架 */
  const coats = ({ now, p }) => {
    const v = cam(p, now);
    wash(['#241c2c', '#3a2a3a', '#5a3f44'], -140, 240);
    lens(v, 0.6, () => { for (let n = -14; n < 20; n++) box(n * 110, -200, 6, 440, '#33263a'); box(-1600, 60, 3600, 4, '#4a3648'); });
    lens(v, 1, () => {
      flat(232, '#2c2230'); const O = p.off;
      [90, 200, 310].forEach((x, i) => {
        const lit = cl(p.show - i), up = O * 130, a = 1 - ramp(O, 0.35, 1);
        glow(x, 150, 110, 0.35 * lit, '255,226,170');
        oval(x, 232, 26, 6, '#1a141e'); limb([[x, 232], [x, 110]], '#8a6a4a', 4); limb([[x - 26, 118], [x + 26, 118]], '#8a6a4a', 4); oval(x, 104, 7, 8, '#8a6a4a');
        // 骨架：三件都一样。小池子，左边进、右边出，底下一个空盒子
        fade(ramp(O, 0.2, 0.8), () => put(x, 150, 1.7, () => { const x0 = x; { const x = 0; g.translate(0, -150); box(x - 13, 134, 26, 26, 'rgba(190,220,240,.2)', 2); box(x - 11, 146, 22, 12, '#e9b53f', 1); limb([[x - 13, 134], [x - 13, 160], [x + 13, 160], [x + 13, 134]], '#cfe3ee', 1.6); limb([[x - 34, 140], [x - 15, 140]], '#8c9bb8', 3); limb([[x + 15, 154], [x + 34, 154]], '#8c9bb8', 3); const u = mod(now * 0.6 + i * 0.3); void x0; coin(lerp(x - 36, x - 14, u), 140, 2.4); coin(lerp(x + 14, x + 36, u), 154, 2.4); mini(x - 42, 152, 0.8, '#6f8fae'); mini(x + 44, 166, 0.8, '#c98a5a'); box(x - 13, 166, 26, 16, '#0d1220', 2); limb([[x - 13, 166], [x + 13, 166], [x + 13, 182], [x - 13, 182], [x - 13, 166]], '#8c9bb8', 1.2); } }));
        // 衣服
        fade(a, () => put(x, 0 - up, 1, () => {
          const C = [['#d8c7a4', '#bfad88'], ['#7d8fa8', '#66778f'], ['#2f3350', '#232640']][i];
          poly([[-28, 116], [28, 116], [36, 208], [-36, 208]], C[0]); poly([[-28, 116], [-46, 180], [-34, 184], [-22, 136]], C[1]); poly([[28, 116], [46, 180], [34, 184], [22, 136]], C[1]); poly([[-8, 116], [0, 132], [8, 116]], C[1]); limb([[0, 132], [0, 208]], C[1], 1.4);
          if (i === 0) for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const sx = -24 + c * 17 + (r % 2) * 3, sy = 140 + r * 16; box(sx, sy, 12, 10, '#f6f1e4', 1); box(sx + 2, sy + 2, 8, 6, c % 2 ? '#c2413c' : '#3f8fc7'); }
          if (i === 1) for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) box(-23 + c * 13, 140 + r * 13, 8, 9, (r + c) % 3 ? '#f2c14e' : '#28324a', 1);
          if (i === 2) for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) coin(-17 + c * 17 + (r % 2) * 4, 146 + r * 15, 5);
        }));
        // 旁边小桌上的东西
        box(x + 34, 214, 26, 4, '#6a4a3a', 1); box(x + 45, 218, 3, 14, '#6a4a3a');
        if (i === 0) { box(x + 37, 198, 20, 16, '#f6f1e4', 1); for (let q = 0; q < 4; q++) box(x + 39 + (q % 2) * 9, 200 + (q >> 1) * 7, 7, 5, q % 3 ? '#c2413c' : '#3f8fc7'); }
        if (i === 1) house(x + 47, 214, 0.7, '#d8c7a4');
        if (i === 2) coin(x + 47, 206, 8);
        if (lit < 0.98) box(x - 55, -200, 110, 440, `rgba(20,14,26,${0.6 * (1 - lit)})`);
      });
    });
  };

  return { hall, desk, crowd, penang, steps, mall, stairs, pool, spread, skyline, office, thai, plane, protest, haul, coats };
};

export const createFilm = (g, opt) => makeFilm(g, { beats: BEATS, start: START, sets }, opt);
