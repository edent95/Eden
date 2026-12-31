// 几支片都用得上的景与道具。用法:const { tree, door, … } = kit(S);长相 FOLK 是路人,演员各片自己定。
export const FOLK = ['#c98f4a', '#7c93b8', '#b06a7a', '#7fa07a', '#a58bc0', '#c9a56a'].map((top, i) => ({ id: 20 + i, skin: ['#d9a47a', '#bd8560', '#e0b08a'][i % 3], hair: ['#2a2028', '#5a4030', '#8d877f'][(i * 2) % 3], style: i % 2 ? 'long' : undefined, top, far: top, pants: '#3a3a52' }));

export function kit(S) {
  const { g, INK, R, line, box, oval, poly, shape, put, sky, glow, person, limb } = S;
  /** 树,(x, y) 是树根 */
  const tree = (x, y, k = 1, c = '#5f8f4e', bare = 0) => put(x, y, k, () => {
    limb([[0, 0], [0, -92]], '#8a6040', 16); limb([[0, -62], [28, -96]], '#8a6040', 8); limb([[0, -70], [-26, -104]], '#8a6040', 8); if (bare) return;
    const w = Math.sin(S.tick * 1.6 + x) * 3, B = [[-36, -112, 34], [36, -114, 35], [0, -146, 42], [0, -108, 40]];
    for (const [a, b, r] of B) oval(a + w, b, r + 3, r + 3, INK, 0); for (const [a, b, r] of B) oval(a + w, b, r - 1, r - 1, c, 0);
  });
  /** 海面,y 是水平线 */
  const sea = (t, y = 470, a = '#5a6f94', b = '#c9b8a8', c = '#3f6a86', amp = 7) => {
    sky(a, b, 0, y); const v = S.view, x0 = Math.floor(v[0] / 40) * 40 - 40;
    g.fillStyle = c; g.beginPath(); g.moveTo(x0, v[3] + 40); for (let x = x0; x <= v[2] + 60; x += 40) g.lineTo(x, y + Math.sin(x * 0.02 + t * 2) * amp); g.lineTo(v[2] + 60, v[3] + 40); g.fill();
    for (let r = 0; r < 6; r++) { g.beginPath(); for (let x = x0; x <= v[2] + 60; x += 40) g.lineTo(x, y + 26 + r * 30 + Math.sin(x * 0.024 + t * 2 + r) * amp); g.strokeStyle = 'rgba(200,226,236,.3)'; g.lineWidth = 3; g.stroke(); }
  };
  /** 木船,(x, y) 是船舷中间 */
  const hull = (x, y, k = 1, c = '#a06a3e', w = 150) => put(x, y, k, () => { shape(`M${-w},0 L${w},0 L${w * 0.72},52 L${-w * 0.72},52 Z`, c, 4.4); line([[-w * 0.92, 16], [w * 0.92, 16]], '#6a4030', 3); });
  /** 门,(x, y) 是门槛中间;open 0–1,lit 门里透出的光 */
  const door = (x, y, { w = 104, h = 196, c = '#8a5f3c', open = 0, lit = 1, frame = '#4a3530' } = {}) => {
    box(x - w / 2 - 10, y - h - 10, w + 20, h + 10, frame, 4); box(x - w / 2, y - h, w, h, open > 0.02 ? (lit ? '#ffe0a0' : '#2b2230') : c, 3.4);
    if (open > 0.02 && lit) glow(x, y - h / 2, 190 * open, '255,214,130', 0.5 * open);
    const q = w * (1 - open * 0.78); poly([[x - w / 2, y - h], [x - w / 2 + q, y - h + open * 12], [x - w / 2 + q, y - open * -10], [x - w / 2, y]], c, 3.4);
    if (open < 0.5) { box(x - w / 2 + q * 0.18, y - h + 22, q * 0.64, h * 0.32, 'rgba(0,0,0,.12)', 2); box(x - w / 2 + q * 0.18, y - h * 0.48, q * 0.64, h * 0.36, 'rgba(0,0,0,.12)', 2); } oval(x - w / 2 + q * 0.88, y - h * 0.48, 5, 5, '#f0c24c', 2);
  };
  const table = (x, y, w = 240, c = '#a06a3e') => { box(x - w / 2 + 14, y - 82, 14, 82, '#7f5130', 3); box(x + w / 2 - 28, y - 82, 14, 82, '#7f5130', 3); box(x - w / 2, y - 98, w, 18, c, 3.4); };
  /** 椅子,坐面高 58;dir 1 = 椅背在左(人朝右坐) */
  const chair = (x, y, k = 1, dir = 1, c = '#c0713f', rot = 0) => put(x, y, k, () => { for (const a of [-22, 20]) limb([[a, -54], [a * 1.12, 0]], c, 7); limb([[-22, -56], [-27, -128]], c, 7); limb([[-26, -122], [-24, -92]], c, 15); box(-28, -64, 56, 12, c, 3, 3); }, rot, dir);
  const win = (x, y, w = 110, h = 120, c = '#8fb0c9') => { box(x, y, w, h, c, 4.4); line([[x + w / 2, y], [x + w / 2, y + h]], INK, 3.4); line([[x, y + h / 2], [x + w, y + h / 2]], INK, 3.4); };
  const house = (x, y, w = 200, h = 190, c = '#d9b99a', roof = '#a0554a', lit = 1) => { box(x - w / 2, y - h, w, h, c, 4.4); poly([[x - w / 2 - 22, y - h], [x + w / 2 + 22, y - h], [x, y - h - w * 0.46]], roof, 4.4); for (const s of w > 150 ? [-1, 1] : [0]) box(x + s * w * 0.27 - 20, y - h + 34, 40, 46, lit ? '#ffe0a0' : '#4a4a66', 3); };
  const stars = (n = 50, y = 420, a = 0.8) => { for (let i = 0; i < n; i++) { const r = 1 + R(i + 9) * 2; g.globalAlpha = a * (0.5 + 0.5 * Math.sin(S.tick * 2 + i)); oval(R(i) * 1500 - 270, R(i + 200) * (y + 200) - 200, r, r, '#fff3cf', 0); } g.globalAlpha = 1; };
  const rain = (t, n = 70, a = 0.5) => { const v = S.view, w = v[2] - v[0], h = v[3] - v[1]; for (let i = 0; i < n; i++) { const x = v[0] + R(i) * w, y = v[1] + ((R(i + 70) * h + t * 900) % h); line([[x, y], [x - 7, y + 30]], `rgba(210,226,240,${a})`, 2.4); } };
  const snow = (t, n = 60) => { const v = S.view, w = v[2] - v[0], h = v[3] - v[1]; for (let i = 0; i < n; i++) oval(v[0] + ((R(i) * w + Math.sin(t + i) * 14 + w) % w), v[1] + ((R(i + 60) * h + t * 60) % h), 3.2, 3.2, '#ffffff', 0); };
  const flame = (x, y, k, t, a = 0.5) => put(x, y, k, () => { glow(0, -24, 120, '255,170,70', a); for (let i = 0; i < 5; i++) { const h = 44 + Math.sin(t * 10 + i * 2) * 13; shape(`M${-24 + i * 11},0 C${-34 + i * 11},${-h * 0.5} ${-20 + i * 11},${-h * 0.7} ${-18 + i * 11},${-h} C${-8 + i * 11},${-h * 0.6} ${-6 + i * 11},${-h * 0.4} ${-10 + i * 11},0 Z`, i % 2 ? '#ffb03a' : '#ff7a2f', 0); } oval(-1, -8, 15, 10, '#ffe08a', 0); });
  const torch = (x, y, t, on = 1) => { limb([[x, y + 34], [x, y - 14]], '#7a5236', 8); if (on) flame(x, y - 12, 0.62, t, 0.36); };
  /** 证件卡:一个人头剪影加几道线,不写字 */
  const card = (x, y, k = 1, rot = 0) => put(x, y, k, () => { box(-30, -20, 60, 40, '#e9f0f4', 3, 5); box(-24, -13, 18, 24, '#7fa9c4', 1.8, 2); oval(-15, -5, 4.4, 5, '#3f5f78', 0); shape('M-23,11 C-22,1 -8,1 -7,11 Z', '#3f5f78', 0); for (let i = 0; i < 3; i++) line([[1, -9 + i * 9], [i === 2 ? 14 : 23, -9 + i * 9]], '#8fa4b2', 3); }, rot);
  const bucket = (x, y, k = 1, c = '#7a94a8', full = 1) => put(x, y, k, () => { shape('M-24,-44 L24,-44 L18,0 L-18,0 Z', c, 3.4); oval(0, -44, 24, 7, full ? '#8fd0e8' : '#3a4658', 3); });
  /** 一排路人;o 可以是函数 (i) => 姿势 */
  const crowd = (n, x0, dx, y, o = {}, from = 0) => { for (let i = 0; i < n; i++) person(FOLK[(i + from) % 6], x0 + i * dx, y, { k: 0.95, face: i % 2 ? 1 : -1, ...(typeof o === 'function' ? o(i) : o) }); };
  return { tree, sea, hull, door, table, chair, win, house, stars, rain, snow, flame, torch, card, bucket, crowd };
}
