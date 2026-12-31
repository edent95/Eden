// 《会走的灯》(Life 里的三种生物):山谷里每家一盏灯,亮不亮只看邻居。孙女搬到对岸,用五盏灯给爷爷寄了一封会自己走的信。
// 灯海每一格都照 Conway 的四条规则算,方块、闪烁子、滑翔机都是真的跑出来的;开头讲规矩的九格只看中间那盏。人物虚构。
import { makeFilm } from './stage.js';
import { kit } from './props.js';

const GPA = { id: 1, skin: '#c98f68', hair: '#e6e0d6', brow: '#a8a29a', beard: '#efe9dd', old: 1, top: '#5a6a9a', far: '#48567e', pants: '#4a4455' };
const DOT = { id: 2, skin: '#dba67e', hair: '#3a2a30', style: 'tails', head: 1.18, top: '#e08a4a', far: '#bb703a', pants: '#e08a4a', skirt: 46, scarf: '#5fb0a0', leg: '#f3ead6' };
const DOTBIG = { ...DOT, style: 'long', head: 1, pants: '#5a4a6a', skirt: 56 };
const GLIDER = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
const next = (cells) => { const n = new Map(), on = new Set(cells.map(String)); for (const [x, y] of cells) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) { const k = `${x + a},${y + b}`; n.set(k, (n.get(k) ?? 0) + 1); } return [...n].filter(([k, c]) => c === 3 || (c === 2 && on.has(k))).map(([k]) => k.split(',').map(Number)); };
const run = (seed, steps) => { const out = [seed]; for (let i = 0; i < steps; i++) out.push(next(out[i])); return out; };
const SOUP = run(Array.from({ length: 300 }, (_, i) => [(i * 37 + (i * i) % 13) % 34 - 5, (i * 17 + (i * i) % 7) % 20 - 2]), 40), WALK = run(GLIDER, 80), BLINK = run([[0, 1], [1, 1], [2, 1]], 6);

export const { DUR, STILL, createLeadFilm } = makeFilm({
  key: 0,
  tune: [[0, null, 4, 7, null, 4, 9, 7, null, 4, 2, null, 4, null, 0, null], [7, null, 9, 12, null, 9, 7, 4, null, 2, 4, null, 7, null, null, null], [12, null, 11, 9, 7, null, 4, 7, 9, null, 7, 4, 2, null, 0, null]],
  shots: (S) => {
    const { mix, ss, R, line, box, oval, poly, put, fade, sky, floor, glow, person, limb } = S;
    const { house, stars, door, win, tree } = kit(S);
    /** 一格 = 一家的窗 */
    const cell = (x, y, s, on) => { if (on) glow(x, y, s * 1.5, '255,206,110', 0.4); box(x - s * 0.34, y - s * 0.3, s * 0.68, s * 0.66, on ? '#ffdf86' : '#2a3254', Math.max(1, s * 0.05), s * 0.08); poly([[x - s * 0.44, y - s * 0.28], [x + s * 0.44, y - s * 0.28], [x, y - s * 0.52]], on ? '#a0554a' : '#232845', Math.max(1, s * 0.05)); };
    const grid = (cells, x0, y0, s, w, h) => { const on = new Set(cells.map(String)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cell(x0 + i * s, y0 + j * s, s, on.has(`${i},${j}`)); };
    const night = () => sky('#12183a', '#2a3260', 0, 640);
    const valley = (cells, s = 40) => { night(); grid(cells, -100, 20, s, 30, 17); };
    /** 屋顶上,祖孙俩看山谷 */
    const roof = (cells) => { night(); stars(50, 160); grid(cells, 20, 300, 26, 38, 9); poly([[-200, 700], [-200, 560], [480, 520], [1160, 560], [1160, 700]], '#4a3a55', 5); };
    const few = (list, cells, s = 100, x = 330, y = 180) => { night(); const on = new Set(cells.map(String)); for (const [i, j] of list) cell(x + i * s, y + j * s, s, on.has(`${i},${j}`)); };
    const three = Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3)]);
    /** 爷爷的屋里:窗在右 */
    const den = (on = 1) => { sky(on ? '#6a5a5e' : '#2f2f48', on ? '#4a3e4a' : '#23233a'); win(610, 190, 190, 170, '#141a3c'); floor(540, '#3a3040'); box(640, 440, 140, 100, '#7a5236', 4); if (on) glow(708, 400, 230, '255,206,110', 0.55); box(690, 384, 36, 54, on ? '#ffe08a' : '#4a4a58', 3.4, 6); line([[694, 378], [722, 378]], '#1b1a24', 6); };
    const hillside = () => { night(); stars(60, 260); poly([[-300, 700], [-300, 520], [300, 540], [700, 570], [1300, 540], [1300, 700]], '#2f3a4a', 5); };

    return [
      { b: 4, z: '山谷里，每家一盏灯。', e: 'In the valley, every house kept a lamp.', c: [[480, 330, 520], [480, 330, 1000]], d: (b) => valley(SOUP[0]), i: 0.6, hit: [['ding', 0]] },
      { b: 3, z: '邻居太少，灯会灭。', e: 'Too few neighbours, and it goes out.', c: [[430, 300, 560]], d: (b) => few(three, b < 1.4 ? [[1, 1], [2, 0]] : []), i: 0.7, hit: [['off', 1.4]] },
      { b: 3, z: '太挤了，也会灭。', e: 'Too many, and it goes out too.', c: [[430, 300, 560]], d: (b) => few(three, b < 1.4 ? [[1, 1], [0, 0], [1, 0], [2, 1], [1, 2]] : [[0, 0], [1, 0], [2, 1], [1, 2]]), i: 0.7, hit: [['off', 1.4]] },
      { b: 3, z: '刚好三个，暗的会亮起来。', e: 'Exactly three, and a dark one lights.', c: [[430, 300, 560]], d: (b) => few(three, b < 1.4 ? [[0, 0], [2, 0], [1, 2]] : [[0, 0], [2, 0], [1, 2], [1, 1]]), i: 0.8, hit: [['ding', 1.4]] },
      { b: 5, z: '没有人指挥。只看邻居。', e: 'Nobody was in charge. Each just looked next door.', c: [[480, 330, 1000, 480, 330, 700]], d: (b, p, t) => valley(SOUP[Math.min(40, Math.floor(b * 4))]), i: 1, hit: [['tick', 0], ['tick', 1], ['tick', 2], ['tick', 3], ['tick', 4]] },
      { b: 4, z: '爷爷教小点，认灯。', e: 'Grandpa taught Dot to read the lamps.', c: [[480, 400, 760], [450, 400, 300]], d: (b, p, t) => { roof(SOUP[30 + Math.floor(b * 2) % 8]); person(GPA, 400, 548, { mood: 'smile', gaze: [0.7, -0.2], h1: [58, -178] }); person(DOT, 510, 548, { k: 0.7, mood: 'wow', gaze: [0.8, -0.4] }); }, i: 0.6 },
      { b: 3, z: '有的，从来不动。', e: 'Some never move.', c: [[480, 330, 520]], d: () => { night(); grid([[4, 3], [5, 3], [4, 4], [5, 4]], 120, 60, 80, 10, 8); }, i: 0.7, hit: [['stamp', 0]] },
      { b: 4, z: '有的，在原地眨眼。', e: 'Some blink where they stand.', c: [[480, 330, 520]], d: (b) => { night(); grid(BLINK[Math.floor(b) % 2].map(([x, y]) => [x + 3, y + 2]), 120, 90, 80, 10, 8); }, i: 0.8, hit: [['ding', 0], ['ding', 1], ['ding', 2], ['ding', 3]] },
      { b: 4, z: '还有五盏，会走。', e: 'And five of them walk.', c: [[400, 290, 520, 520, 380, 520]], d: (b) => { night(); grid(WALK[Math.floor(b * 3)].map(([x, y]) => [x + 2, y + 1]), 120, 60, 72, 14, 10); }, i: 1, hit: [['tick', 0], ['tick', 1], ['tick', 2], ['tick', 3]] },
      { b: 3, title: ['会走的灯', 'The Walking Lights'], z: '', e: '', c: [[480, 330, 800, 480, 330, 700]], d: () => valley(SOUP[36]) },
      { b: 4, z: '后来，小点搬到了河对岸。', e: 'Later, Dot moved across the river.', c: [[480, 400, 720], [586, 372, 200]], d: (b, p, t) => { sky('#a8c4d0', '#f0dcb8', 0, 540); floor(540, '#9ab070'); house(180, 540, 210, 180); tree(330, 540, 0.9); person(GPA, 320, 540, { mood: b > 2 ? 'sad' : 'smile', h1: [30, -200 + Math.sin(t * 6) * 8] }); const x = mix(460, 580, p); box(x + 34, 460, 48, 42, '#a0683f', 3.4, 5); person(DOTBIG, x, 540, { walk: t * 6, mood: 'flat', gaze: [-0.9, 0], h1: [48, -82] }); }, i: 0.5 },
      { b: 4, z: '爷爷那头，只剩他一家。', e: 'On his side, his was the only house left.', c: [[480, 380, 1000], [480, 440, 420]], d: () => { hillside(); house(480, 552, 150, 130, '#6a5a6a', '#4a3a50', 1); glow(480, 470, 130, '255,206,110', 0.4); }, i: 0.3, hit: [['bell', 0]] },
      { b: 4, z: '邻居太少，灯会灭。', e: 'Too few neighbours, and it goes out.', c: [[640, 390, 520], [540, 372, 190]], d: (b) => { den(b < 1 ? 1 : 0); person(GPA, 530, 540, { mood: 'sad', gaze: [0.8, 0.5] }); }, i: 0, hit: [['off', 1]] },
      { b: 4, z: '对岸，小点看见了。', e: 'Across the river, Dot saw it.', c: [[330, 372, 200], [600, 370, 700]], d: () => { night(); stars(60, 200); poly([[-300, 700], [-300, 530], [420, 540], [440, 700]], '#2f3a4a', 5); poly([[760, 700], [780, 530], [1300, 520], [1300, 700]], '#2f3a4a', 5); box(430, 580, 340, 200, '#2f5a7a', 0); house(900, 532, 110, 100, '#4a4458', '#3a3048', 0); person(DOTBIG, 320, 540, { mood: 'wow', gaze: [0.9, 0] }); }, i: 0, hit: [['thud', 0]] },
      { b: 4, z: '太远了。她走不过去。', e: 'It was too far for her to walk.', c: [[600, 370, 760, 640, 360, 940], [330, 372, 190]], d: (b, p, t) => { night(); stars(60, 200); poly([[-300, 700], [-300, 530], [420, 540], [440, 700]], '#2f3a4a', 5); poly([[760, 700], [780, 530], [1300, 520], [1300, 700]], '#2f3a4a', 5); box(430, 580, 340, 200, '#2f5a7a', 0); for (let i = 0; i < 4; i++) line([[450 + i * 80 + Math.sin(t * 2 + i) * 9, 600 + i * 14], [500 + i * 80 + Math.sin(t * 2 + i) * 9, 600 + i * 14]], '#7fb0c8', 3); house(900, 532, 110, 100, '#4a4458', '#3a3048', 0); person(DOTBIG, 320, 540, { mood: 'sad', gaze: [0.8, 0.3] }); }, i: 0 },
      { b: 4, z: '可是有一种灯，会走。', e: 'But there is a kind of lamp that walks.', c: [[330, 372, 180]], d: (b) => { night(); stars(40, 200); floor(540, '#2f3a4a'); if (b > 1.6) glow(330, 340, 170, '255,206,110', 0.5); person(DOTBIG, 320, 540, { mood: b > 1.6 ? 'smile' : 'flat', gaze: [0.4, b > 1.6 ? -0.6 : 0.6] }); }, i: 0, hit: [['ding', 1.6]] },
      { b: 5, cover: [4.4, 545, 420, 400], z: '五盏。一盏都不能放错。', e: 'Five lamps. Not one could be out of place.', c: [[530, 400, 560], [612, 420, 260], [540, 400, 500]], d: (b) => { night(); stars(50, 200); floor(540, '#2f3a4a'); const n = Math.min(5, Math.floor(b * 1.25) + 1); for (let i = 0; i < 9; i++) { const [x, y] = [i % 3, Math.floor(i / 3)], k = GLIDER.findIndex(([a, c]) => a === x && c === y); cell(560 + x * 62, 330 + y * 72, 62, k >= 0 && k < n); } person(DOTBIG, 410, 540, { mood: 'smile', gaze: [0.8, 0], h1: [72, -130] }); }, i: 0.4, hit: [['ding', 0], ['ding', 0.8], ['ding', 1.6], ['ding', 2.4], ['ding', 3.2]] },
      { b: 4, z: '她一松手，它们自己走了。', e: 'She let go, and off they went.', c: [[340, 230, 560, 400, 300, 560], [420, 320, 760]], d: (b) => { night(); grid(WALK[Math.floor(b * 4)].map(([x, y]) => [x + 1, y]), 40, 30, 60, 18, 12); }, i: 1.1, m: 'w', hit: [['cheer', 0], ['tick', 1], ['tick', 2], ['tick', 3]] },
      { b: 4, z: '走过田。走过河。', e: 'Over the fields. Over the river.', c: [[330, 300, 560, 420, 380, 560], [620, 400, 620, 700, 440, 620]], d: (b) => { sky(b < 2 ? '#1f3040' : '#16264a', b < 2 ? '#2f4a3a' : '#2f5a7a', 0, 700); grid(WALK[16 + Math.floor(b * 7)].map(([x, y]) => [x + 1, y]), 40, 30, 44, 30, 17); }, i: 1.2, hit: [['hoof', 0], ['hoof', 1], ['water', 2]] },
      { b: 4, z: '其实，没有一盏灯在走。', e: 'And yet no lamp ever moved.', c: [[480, 330, 480]], d: (b) => { night(); grid(WALK[Math.floor(b * 2)].map(([x, y]) => [x + 3, y + 2]), 120, 60, 80, 10, 8); }, i: 0, hit: [['tick', 0], ['tick', 1], ['tick', 2], ['tick', 3]] },
      { b: 4, z: '走过去的，是那个形状。', e: 'What travelled was the shape.', c: [[480, 340, 620]], d: (b) => { night(); const q = Math.floor(b * 4); grid([], 40, 30, 60, 18, 12); for (let k = 0; k <= q; k += 4) fade(k + 4 > q ? 1 : 0.4, () => { for (const [x, y] of WALK[k + (k + 4 > q ? q - k : 0)]) cell(40 + (x + 4) * 60, 30 + (y + 2) * 60, 60, 1); }); }, i: 0.4 },
      { b: 4, z: '爷爷的窗，亮了。', e: 'Grandpa’s window lit up.', c: [[640, 380, 520], [540, 372, 190]], d: (b) => { const on = ss(0.8, 1.4, b); den(on > 0.5 ? 1 : 0); if (b > 0.4) for (const [x, y] of GLIDER) cell(660 + x * 46, 232 + y * 46, 40, 1); person(GPA, 530, 540, { mood: b > 2 ? 'cry' : 'wow', gaze: [0.8, -0.4] }); }, i: 0, hit: [['ding', 0.8], ['bell', 1.2]] },
      { b: 4, z: '他认得，那五盏。', e: 'He knew those five.', c: [[706, 280, 260], [540, 372, 180]], d: (b) => { den(1); for (const [x, y] of GLIDER) cell(660 + x * 46, 232 + y * 46, 40, 1); person(GPA, 530, 540, { mood: 'happy', gaze: [0.8, -0.4] }); }, i: 0.3 },
      { b: 9, z: '他也摆了五盏，放回去。', e: 'He set out five of his own, and sent them back.', c: [[400, 420, 360], [480, 400, 520], [560, 330, 620, 480, 320, 1080]], d: (b) => { night(); stars(60, 220); const q = Math.max(0, Math.floor((b - 3) * 3)); if (b < 3) { floor(540, '#2f3a4a'); for (let i = 0; i < 9; i++) { const [x, y] = [i % 3, Math.floor(i / 3)], k = GLIDER.findIndex(([a, c]) => a === 2 - x && c === 2 - y); cell(430 + x * 58, 340 + y * 68, 58, k >= 0 && k < Math.floor(b * 2.4)); } person(GPA, 330, 540, { mood: 'smile', gaze: [0.8, 0.1], h1: [68, -136] }); } else { grid(WALK[q].map(([x, y]) => [16 - x, 9 - y]), 40, 30, 52, 20, 11); person(GPA, 850, 592, { k: 0.95, face: -1, mood: 'happy', h1: [30, -200] }); person(DOTBIG, 110, 592, { k: 0.92, mood: 'happy', h1: [34, -200] }); } }, i: 0.6, hit: [['ding', 0.4], ['ding', 0.9], ['ding', 1.3], ['ding', 1.7], ['ding', 2.1], ['cheer', 3.2]] },
    ];
  },
});
