// 四篇没有短片的 build notes,各画一格同样画法的封面。只给 scripts/notes-covers.mjs 出图用,页面不载入这个文件。
import { makeFilm } from './stage.js';
import { kit } from './props.js';

const WOMAN = { id: 2, skin: '#dba67e', hair: '#2a2028', style: 'bun', top: '#4f8a9a', far: '#3f7080', pants: '#4a4a66', apron: '#c98a3a' };
const MAN = { id: 3, skin: '#c9946c', hair: '#3a2a28', top: '#5a6a9a', far: '#48557c', pants: '#3a3a4c', glasses: 1 };
const still = (d, cover) => makeFilm({ key: 0, tune: [[0]], shots: (S) => [{ b: 4, cover, z: '', e: '', c: [[480, 360, 720]], d: () => d(S, kit(S)) }] });

/** 按下去,灯就回应 */
const button = still(({ INK, sky, floor, box, oval, line, glow, person, shape }) => {
  sky('#4a3f66', '#7a5a78'); floor(540, '#4a3a4e');
  line([[600, 460], [600, 230]], INK, 13); line([[600, 460], [600, 230]], '#8a7a9a', 7); glow(600, 190, 230, '255,214,120', 0.75);
  shape('M600,130 C650,130 660,180 636,212 L628,236 L572,236 L564,212 C540,180 550,130 600,130 Z', '#ffe08a', 5); box(574, 236, 52, 22, '#8a7a9a', 4, 4);
  box(510, 440, 180, 102, '#e6d3a8', 5, 10); oval(600, 440, 62, 17, '#8a2f2a', 5); oval(600, 428, 54, 15, '#e8604a', 5);
  person(WOMAN, 470, 540, { mood: 'happy', gaze: [0.8, -0.8], h1: [73, -116], h2: [-20, -70], lean: 0.06 });
}, [1, 550, 350, 440]);

/** 同一张牌桌,多了一台唱机 */
const music = still(({ INK, sky, floor, box, oval, line, glow, person, shape, lamp }, { table, chair }) => {
  sky('#3a2f52', '#6a4058'); floor(540, '#4a3040'); lamp(480, 150, 1, 340);
  chair(330, 540, 1, 1); chair(630, 540, 1, -1);
  person(MAN, 330, 540, { sit: 1, mood: 'happy', gaze: [0.8, -0.2], h1: [62, -112] }); person(WOMAN, 630, 540, { face: -1, sit: 1, mood: 'happy', gaze: [0.8, -0.2], h1: [62, -112] });
  table(480, 540, 230, '#3f7a5f'); for (const [x, r] of [[398, -8], [420, 0], [540, 0], [562, 8]]) { box(x - 11, 424, 22, 17, '#f3ead6', 2.6, 3); box(x - 6, 428, 12, 9, '#c0463a', 0, 2 + r * 0); }
  box(446, 410, 68, 32, '#a0603a', 4, 4); oval(480, 408, 30, 7, '#241c28', 3); line([[500, 404], [516, 360]], INK, 6); shape('M508,366 C500,330 520,290 566,274 C566,316 550,350 522,370 Z', '#f0b93a', 4);
  for (const [x, y, k] of [[600, 250, 1], [430, 250, 0.8], [560, 200, 0.8]]) { oval(x, y, 10 * k, 7.6 * k, '#ffe6a0', 3); line([[x + 9 * k, y], [x + 9 * k, y - 34 * k], [x + 22 * k, y - 26 * k]], '#ffe6a0', 4); }
}, [1, 480, 360, 470]);

/** 一墙的抽屉,有人记得每一张桌子 */
const memory = still(({ sky, floor, box, oval, line, glow, person }) => {
  sky('#5a4034', '#3f2c28'); box(250, -260, 460, 802, '#7a5236', 5);
  for (let r = 0; r < 11; r++) for (let c = 0; c < 5; c++) { const x = 264 + c * 88, y = -246 + r * 71; if (r === 7 && c === 3) continue; box(x, y, 80, 62, '#a06a3e', 3.4, 3); box(x + 22, y + 12, 36, 18, '#f3ead6', 2.4, 2); oval(x + 40, y + 45, 6, 6, '#f0b93a', 2.4); }
  box(528, 251, 80, 62, '#2a1c1c', 3.4, 3); glow(566, 290, 200, '255,214,120', 0.8); box(516, 278, 104, 56, '#c08a4a', 4.4, 4); box(540, 250, 56, 38, '#3f7a5f', 3.6, 6); for (const x of [548, 562, 576]) box(x, 258, 11, 16, '#f3ead6', 2, 2); box(516, 290, 104, 44, '#c08a4a', 4.4, 4); oval(568, 312, 8, 8, '#f0b93a', 3);
  floor(540, '#4a322a'); line([[250, 540], [710, 540]], '#2b1c1a', 4); person(MAN, 470, 540, { mood: 'smile', gaze: [0.8, -0.5], h1: [50, -206], h2: [30, -200] });
}, [1, 510, 350, 450]);

/** 一地的工具,真正留下的只有几样 */
const tools = still(({ sky, floor, box, line, poly, person, lamp, put, shape, INK }, { table }) => {
  sky('#c99a6a', '#a87048'); floor(540, '#6a4632'); lamp(600, 130, 1, 300); box(380, 170, 330, 14, '#7f5130', 4);
  const wrench = (x, y, r, k = 1) => put(x, y, k, () => { line([[0, 34], [0, -26]], INK, 16); line([[0, 34], [0, -26]], '#a8b4c0', 9); shape('M-16,-26 L-16,-50 L-6,-40 L6,-40 L16,-50 L16,-26 L0,-14 Z', '#a8b4c0', 3.4); }, r);
  const hammer = (x, y, r, k = 1) => put(x, y, k, () => { line([[0, 40], [0, -30]], INK, 14); line([[0, 40], [0, -30]], '#c08a4a', 8); box(-26, -48, 52, 24, '#6a7078', 4, 4); }, r);
  const saw = (x, y, r, k = 1) => put(x, y, k, () => { poly([[-46, -10], [40, -16], [40, 12], [30, 6], [20, 14], [10, 6], [0, 14], [-10, 6], [-20, 14], [-30, 6], [-46, 12]], '#c9d0d8', 3.4); box(36, -24, 28, 44, '#c0463a', 3.6, 8); }, r);
  wrench(420, 240, 0, 1.1); hammer(510, 236, 0, 1.1); saw(620, 226, 0, 1.1);
  person(WOMAN, 500, 540, { mood: 'smile', gaze: [0.8, -0.5], h1: [62, -186], h2: [-30, -90] }); table(620, 545, 200); hammer(640, 430, 1.3, 0.8);
  for (let i = 0; i < 9; i++) [wrench, hammer, saw][i % 3](330 + i * 44, 560 + (i * 17) % 30, i * 1.3, 0.62);
}, [1, 530, 350, 450]);

export const COVERS = { 'button-feedback': button, 'background-music': music, 'firebase-lifetime-storage': memory, vite: tools };
