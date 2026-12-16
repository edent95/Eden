import React from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { prefersReducedMotion, usePlayStage } from '../app/play-stage';
import type { Language } from '../app/shared';
import {
  AGES, BACKGROUND, LIFE_COLS, LIFE_ROWS, LIVE_STYLES, TRAIL, TRAIL_STYLES, ageCells, createTrigramBoard, stepLife,
} from '../services/conwayLifeScene';

type View = { cols: number; rows: number };
type SeedId = 'trigrams' | 'r-pentomino' | 'glider' | 'pulsar' | 'random' | 'empty';

// The visible window sits in the middle of a larger world, so gliders fly out of the picture
// instead of crashing into an edge the visitor can see.
const WIDE_VIEW: View = { cols: 100, rows: 50 };
const PHONE_VIEW: View = { cols: 42, rows: 52 };
const FIRST_LOOK_MS = 1300; // time to recognise the opening shape before it starts moving
const GENERATION_MS = 110;
const PERIOD_WINDOW = 6; // catches patterns that repeat every 1, 2, 3 or 6 generations

const PULSAR_LINE = [2, 3, 4, 8, 9, 10];
const PULSAR: [number, number][] = [0, 5, 7, 12].flatMap((fixed) =>
  PULSAR_LINE.flatMap((along): [number, number][] => [[along, fixed], [fixed, along]]));
const R_PENTOMINO: [number, number][] = [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]];
const GLIDER: [number, number][] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];

const SEEDS: { id: SeedId; name: Record<Language, string>; note: Record<Language, string> }[] = [
  {
    id: 'trigrams',
    name: { en: 'Eight trigrams', zh: '八卦' },
    note: {
      en: 'The eight trigrams in their Earlier Heaven places. After the first frame nothing is arranged: every shape comes from the four rules.',
      zh: '八个卦按先天八卦摆好。之后没有任何安排，形状全是四条规则自己长出来的。',
    },
  },
  {
    id: 'r-pentomino',
    name: { en: 'R-pentomino', zh: 'R-pentomino' },
    note: {
      en: 'Only five cells, yet it takes 1,103 generations to calm down.',
      zh: '只有 5 格，却要乱上 1103 代才安定。',
    },
  },
  {
    id: 'glider',
    name: { en: 'Glider', zh: 'Glider 滑翔机' },
    note: {
      en: 'Five cells that walk. Every 4 generations the same shape is back, one cell further down and to the right.',
      zh: '会走路的 5 格。每 4 代变回原样，同时往右下移一格。',
    },
  },
  {
    id: 'pulsar',
    name: { en: 'Pulsar', zh: 'Pulsar 脉冲星' },
    note: {
      en: 'It beats like a heart: three shapes, over and over.',
      zh: '像心跳一样，三个形状一直循环。',
    },
  },
  {
    id: 'random',
    name: { en: 'Random', zh: '随机' },
    note: {
      en: 'Scattered cells. Most die within seconds, and what survives starts to look designed.',
      zh: '随便撒一把格子。大部分几秒内就死掉，活下来的看起来却像设计过。',
    },
  },
];

const EMPTY_NOTE = {
  en: 'An empty board. Tap or drag to draw a few cells, then press Run.',
  zh: '空的棋盘。点一下或拖着画几格，再按「运行」。',
};

const createSeed = (id: SeedId, view: View): Uint8Array => {
  if (id === 'trigrams') return createTrigramBoard();
  const board = new Uint8Array(LIFE_COLS * LIFE_ROWS);
  if (id === 'random') return board.map(() => (Math.random() < 0.22 ? 1 : 0));
  const place = (cells: [number, number][], left: number, top: number) =>
    cells.forEach(([x, y]) => { board[(top + y) * LIFE_COLS + left + x] = 1; });
  if (id === 'r-pentomino') place(R_PENTOMINO, (LIFE_COLS >> 1) - 1, (LIFE_ROWS >> 1) - 1);
  if (id === 'pulsar') place(PULSAR, (LIFE_COLS - 13) >> 1, (LIFE_ROWS - 13) >> 1);
  // the glider starts in the top-left corner of the picture, so its whole walk is visible
  if (id === 'glider') place(GLIDER, ((LIFE_COLS - view.cols) >> 1) + 4, ((LIFE_ROWS - view.rows) >> 1) + 4);
  return board;
};

const viewOrigin = (view: View) => ({ left: (LIFE_COLS - view.cols) >> 1, top: (LIFE_ROWS - view.rows) >> 1 });

const countVisible = (board: Uint8Array, view: View) => {
  const { left, top } = viewOrigin(view);
  let total = 0;
  for (let y = top; y < top + view.rows; y += 1) {
    for (let x = left; x < left + view.cols; x += 1) total += board[y * LIFE_COLS + x];
  }
  return total;
};

const sameVisible = (a: Uint8Array, b: Uint8Array, view: View) => {
  const { left, top } = viewOrigin(view);
  for (let y = top; y < top + view.rows; y += 1) {
    for (let x = left; x < left + view.cols; x += 1) {
      if (a[y * LIFE_COLS + x] !== b[y * LIFE_COLS + x]) return false;
    }
  }
  return true;
};

const isPhone = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches;

type World = { start: Uint8Array; board: Uint8Array; age: Uint8Array; gone: Uint8Array; generation: number; past: Uint8Array[] };
const createWorld = (start: Uint8Array): World => ({
  start,
  board: start,
  age: new Uint8Array(start.length).fill(3), // the opening shape is gold, not "just born"
  gone: new Uint8Array(start.length).fill(TRAIL),
  generation: 0,
  past: [],
});

export const LifeBoard: React.FC<{ language: Language }> = ({ language }) => {
  const isZh = language === 'zh';
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [view, setView] = React.useState<View>(() => (isPhone() ? PHONE_VIEW : WIDE_VIEW));
  const worldRef = React.useRef<World | null>(null);
  if (!worldRef.current) worldRef.current = createWorld(createSeed('trigrams', view));
  const [seed, setSeed] = React.useState<SeedId>('trigrams');
  const [isRunning, setIsRunning] = React.useState(() => !prefersReducedMotion());
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [hasFocus, setHasFocus] = React.useState(false);
  const [cursor, setCursor] = React.useState(() => ({ x: LIFE_COLS >> 1, y: LIFE_ROWS >> 1 }));
  // the world lives in a ref; `frame` re-renders and repaints after it changes
  const [frame, setFrame] = React.useState(0);
  const onScreen = usePlayStage(rootRef);
  const repaint = () => setFrame((value) => value + 1);

  React.useEffect(() => {
    const query = window.matchMedia('(max-width: 640px)');
    const update = () => setView(query.matches ? PHONE_VIEW : WIDE_VIEW);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const advance = React.useCallback(() => {
    const world = worldRef.current!;
    const next = stepLife(world.board);
    ageCells(world.board, next, world.age, world.gone);
    world.past = [...world.past, world.board].slice(-PERIOD_WINDOW);
    world.board = next;
    world.generation += 1;
    repaint();
  }, []);

  React.useEffect(() => {
    if (!isRunning || isDrawing || !onScreen) return undefined;
    const delay = worldRef.current!.generation === 0 ? FIRST_LOOK_MS : GENERATION_MS;
    const timer = window.setTimeout(advance, delay);
    return () => window.clearTimeout(timer);
  }, [advance, frame, isDrawing, isRunning, onScreen]);

  const draw = React.useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !ctx) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const { board, age, gone } = worldRef.current!;
    const { left, top } = viewOrigin(view);
    const size = width / view.cols;
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgb(255 255 255 / .045)';
    for (let x = 1; x < view.cols; x += 1) ctx.fillRect(Math.round(x * size), 0, 1, height);
    for (let y = 1; y < view.rows; y += 1) ctx.fillRect(0, Math.round(y * size), width, 1);

    const live: number[][] = Array.from({ length: AGES }, () => []);
    const trails: number[][] = Array.from({ length: TRAIL }, () => []);
    for (let y = 0; y < view.rows; y += 1) {
      for (let x = 0; x < view.cols; x += 1) {
        const i = (top + y) * LIFE_COLS + left + x;
        if (board[i]) live[age[i]].push(x, y);
        else if (gone[i] < TRAIL) trails[gone[i]].push(x, y);
      }
    }
    const paint = (groups: number[][], styles: string[], scale: number) => groups.forEach((cells, index) => {
      if (!cells.length) return;
      ctx.fillStyle = styles[index];
      const inset = (size * (1 - scale)) / 2;
      for (let n = 0; n < cells.length; n += 2) {
        ctx.fillRect(cells[n] * size + inset, cells[n + 1] * size + inset, size * scale, size * scale);
      }
    });
    paint(trails, TRAIL_STYLES, 0.78);
    paint(live, LIVE_STYLES, 0.86);

    if (hasFocus) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = ratio * 1.5;
      ctx.strokeRect((cursor.x - left) * size, (cursor.y - top) * size, size, size);
    }
  }, [cursor, hasFocus, view]);

  React.useLayoutEffect(draw, [draw, frame]);
  React.useEffect(() => {
    if (!canvasRef.current || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => draw());
    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, [draw]);

  const load = (id: SeedId) => {
    worldRef.current = createWorld(createSeed(id, view));
    setSeed(id);
    setIsRunning(id !== 'empty' && !prefersReducedMotion());
    repaint();
  };

  const restart = () => {
    worldRef.current = createWorld(worldRef.current!.start);
    setIsRunning(seed !== 'empty' && !prefersReducedMotion());
    repaint();
  };

  const setCell = (index: number, alive: boolean) => {
    const world = worldRef.current!;
    const board = world.board.slice();
    board[index] = alive ? 1 : 0;
    world.age[index] = 0;
    world.gone[index] = TRAIL;
    world.past = [];
    // what is drawn before the first generation is the opening that Restart returns to
    if (world.generation === 0) world.start = board;
    world.board = board;
    repaint();
  };

  // Mouse: paint from the first press. Touch: a tap flips one cell and a sideways drag paints,
  // while an up-down swipe still scrolls the page (touch-action: pan-y).
  const stroke = React.useRef<{ alive: boolean; last: number; startX: number; startY: number; painting: boolean } | null>(null);
  const cellAt = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = Math.floor(((event.clientX - box.left) / box.width) * view.cols);
    const y = Math.floor(((event.clientY - box.top) / box.height) * view.rows);
    if (x < 0 || y < 0 || x >= view.cols || y >= view.rows) return -1;
    const { left, top } = viewOrigin(view);
    return (top + y) * LIFE_COLS + left + x;
  };
  const onPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    const index = cellAt(event);
    if (index < 0) return;
    const alive = !worldRef.current!.board[index];
    const painting = event.pointerType !== 'touch';
    stroke.current = { alive, last: index, startX: event.clientX, startY: event.clientY, painting };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDrawing(true);
    if (painting) setCell(index, alive);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const current = stroke.current;
    if (!current) return;
    if (!current.painting) {
      const dx = Math.abs(event.clientX - current.startX);
      if (dx < 8 || dx < Math.abs(event.clientY - current.startY)) return;
      current.painting = true;
      setCell(current.last, current.alive);
    }
    const index = cellAt(event);
    if (index < 0 || index === current.last) return;
    current.last = index;
    setCell(index, current.alive);
  };
  const endStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const current = stroke.current;
    if (current && !current.painting && event.type === 'pointerup') setCell(current.last, current.alive);
    stroke.current = null;
    setIsDrawing(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    const move = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[event.key];
    const { left, top } = viewOrigin(view);
    if (move) {
      event.preventDefault();
      setCursor(({ x, y }) => ({
        x: Math.min(left + view.cols - 1, Math.max(left, x + move[0])),
        y: Math.min(top + view.rows - 1, Math.max(top, y + move[1])),
      }));
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      const index = cursor.y * LIFE_COLS + cursor.x;
      setCell(index, !worldRef.current!.board[index]);
    }
  };

  const { board, generation, past } = worldRef.current;
  const population = countVisible(board, view);
  const period = past.length === PERIOD_WINDOW
    ? [1, 2, 3, 6].find((p) => sameVisible(board, past[PERIOD_WINDOW - p], view)) ?? 0
    : 0;
  const seedNote = SEEDS.find((item) => item.id === seed)?.note ?? EMPTY_NOTE;
  let outcome = '';
  if (generation > 0 && population === 0) outcome = isZh ? '画面空了。换一个开局，或自己画几格。' : 'The picture is empty. Pick another opening, or draw a few cells.';
  else if (period === 1) outcome = isZh ? '安定下来了，不再变化。换一个开局，或在上面加几格打乱它。' : 'It has settled and no longer changes. Pick another opening, or add a few cells to disturb it.';
  else if (period > 1) outcome = isZh ? `进入循环了：每 ${period} 代重复一次。在上面加几格就会打乱它。` : `It is in a loop now, repeating every ${period} generations. Add a few cells to disturb it.`;

  return (
    <div className="life-board" ref={rootRef}>
      <canvas
        ref={canvasRef}
        className="life-board-canvas"
        style={{ aspectRatio: `${view.cols} / ${view.rows}`, background: BACKGROUND }}
        tabIndex={0}
        role="application"
        aria-label={isZh
          ? '生命游戏棋盘。点击或拖动来点亮细胞；键盘用方向键移动、空格键切换生死。'
          : 'Game of Life board. Click or drag to switch cells on; with a keyboard, move with the arrow keys and toggle with the space bar.'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endStroke}
        onPointerCancel={endStroke}
        onKeyDown={onKeyDown}
        onFocus={(event) => setHasFocus(event.currentTarget.matches(':focus-visible'))}
        onBlur={() => setHasFocus(false)}
      />

      <div className="life-board-bar">
        <div className="life-board-actions">
          <button type="button" className="conway-control-button" onClick={() => setIsRunning((value) => !value)}>
            {isRunning ? <Pause size={16} /> : <Play size={16} />}
            <span>{isRunning ? (isZh ? '暂停' : 'Pause') : isZh ? '运行' : 'Run'}</span>
          </button>
          <button type="button" className="conway-control-button conway-control-button-muted" onClick={advance} disabled={isRunning}>
            <ArrowRight size={16} />
            <span>{isZh ? '单步' : 'Step'}</span>
          </button>
          <button type="button" className="conway-control-button conway-control-button-muted" onClick={restart}>
            <RotateCcw size={16} />
            <span>{isZh ? '重来' : 'Restart'}</span>
          </button>
          <button type="button" className="conway-control-button conway-control-button-muted" onClick={() => load('empty')}>
            <span>{isZh ? '清空' : 'Clear'}</span>
          </button>
        </div>
        <dl className="life-board-numbers">
          <div><dt>{isZh ? '第几代' : 'Generation'}</dt><dd>{generation}</dd></div>
          <div><dt>{isZh ? '活细胞' : 'Alive'}</dt><dd>{population}</dd></div>
        </dl>
      </div>

      <div className="life-board-seeds">
        <div className="life-board-seed-list" role="group" aria-label={isZh ? '选一个开局' : 'Pick an opening'}>
          {SEEDS.map((item) => (
            <button key={item.id} type="button" className={seed === item.id ? 'is-selected' : undefined} aria-pressed={seed === item.id} onClick={() => load(item.id)}>
              {item.name[language]}
            </button>
          ))}
        </div>
        <p className="life-board-note" aria-live="polite">{outcome || seedNote[language]}</p>
      </div>
    </div>
  );
};
