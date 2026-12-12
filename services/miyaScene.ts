/**
 * The homepage MiYa card, drawn by code: a heartbeat crosses the card in real time (72 bpm),
 * the same line bends into a recovery ring, and the numbers give way to one plain sentence —
 * which is what the app does. The numbers are samples and the card says so.
 *
 * A frame is a function of time alone. Coordinates are a 640 × 360 plate scaled to the card;
 * the smallest card is ~280 px wide, so reading text stays at 28 units (12 px there) or more.
 */
import { clamp01, createSceneLoop, fitCanvas, smooth, type CanvasScene } from './canvasScene.ts';

const PLATE_W = 640;
const PLATE_H = 360;

const BPM = 72;
const SWEEP = 4.4;
const BEND_AT = 4.7;
const BEND = 1.7;
const ROWS_AT = 6.2;
const SAY_AT = 9.6;
const FADE_AT = 14;
export const MIYA_SCENE_SECONDS = 14.8;

export const RECOVERY = 82;
const RING = { x: 168, y: 180, r: 96 };
const COLUMN = { left: 322, right: 606 };
const BASELINE = 222;
const POINTS = 900;

const COPY = {
  zh: {
    recovery: '恢复',
    rows: [['HRV', '62 ms'], ['静息心率', '56'], ['血氧', '97%']],
    says: 'MiYa 说',
    sentence: ['比平时恢复得好。', '今天可以', '多动一点。'],
    sample: '示例数字',
  },
  en: {
    recovery: 'Recovery',
    rows: [['HRV', '62 ms'], ['Resting HR', '56'], ['Oxygen', '97%']],
    says: 'MiYa says',
    sentence: ['Better rested', 'than usual.', 'Go for a walk.'],
    sample: 'Sample data',
  },
} as const;

const ROSE = '#ff6b74';
const GOLD = '#e6c770';
const MINT = '#7fd3c3';
const INK = '#f3f1ec';
const MUTED = '#a3a7ae';

const bump = (x: number, centre: number, width: number) => Math.exp(-(((x - centre) / width) ** 2));

/** One heartbeat over phase 0–1, in units of the R peak: P, Q, R, S, T. */
export const ecg = (phase: number): number => {
  const p = phase - Math.floor(phase);
  return 0.12 * bump(p, 0.2, 0.035) - 0.13 * bump(p, 0.365, 0.013) + bump(p, 0.4, 0.016)
    - 0.26 * bump(p, 0.435, 0.015) + 0.24 * bump(p, 0.66, 0.06);
};

/**
 * Where a point of the line (0–1 along it) sits when it is `bent` (0 = heartbeat, 1 = ring).
 * The line is an arc whose total turn grows from 0 to a full circle, so it curls up like a
 * strip of paper; the beats stand on its outer side and flatten as it closes.
 */
export const linePoint = (along: number, bent: number): [number, number] => {
  const length = PLATE_W + (2 * Math.PI * RING.r - PLATE_W) * bent;
  const turn = Math.max(1e-4, 2 * Math.PI * bent);
  const start = -Math.PI * bent * (1 - bent);
  const radius = length / turn;
  const heading = start + turn * along;
  const x = radius * (Math.sin(heading) - Math.sin(start));
  const y = radius * (Math.cos(start) - Math.cos(heading));
  // the arc's own centre of mass travels from the middle of the card to the ring's centre
  const meanX = radius * ((Math.cos(start) - Math.cos(start + turn)) / turn - Math.sin(start));
  const meanY = radius * (Math.cos(start) - (Math.sin(start + turn) - Math.sin(start)) / turn);
  const centreX = PLATE_W / 2 + (RING.x - PLATE_W / 2) * bent;
  const centreY = BASELINE + (RING.y - BASELINE) * bent;
  const lift = 118 * (1 - bent) * ecg(along * SWEEP * (BPM / 60));
  return [centreX + x - meanX + Math.sin(heading) * lift, centreY + y - meanY - Math.cos(heading) * lift];
};

export const createMiyaScene = (canvas: HTMLCanvasElement, language: 'en' | 'zh'): CanvasScene | null => {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;
  const copy = COPY[language];
  const family = getComputedStyle(canvas).fontFamily || 'system-ui, sans-serif';

  const text = (value: string, x: number, y: number, size: number, weight: number, color: string, alpha: number, align: CanvasTextAlign = 'left') => {
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
    ctx.globalAlpha = 1;
  };

  /** A wide faint stroke under a thin bright one: a glow without shadowBlur, which is slow. */
  const glowStroke = (path: Path2D, color: string, width: number, alpha: number) => {
    ctx.strokeStyle = color;
    ([[5, 0.07], [2.6, 0.16], [1, 1]] as const).forEach(([scale, strength]) => {
      ctx.lineWidth = width * scale;
      ctx.globalAlpha = alpha * strength;
      ctx.stroke(path);
    });
    ctx.globalAlpha = 1;
  };

  const linePath = (from: number, to: number, bent: number) => {
    const path = new Path2D();
    const start = Math.floor(from * POINTS);
    const end = Math.ceil(to * POINTS);
    for (let i = start; i <= end; i += 1) {
      const along = Math.min(to, Math.max(from, i / POINTS));
      const [x, y] = linePoint(along, bent);
      if (i === start) path.moveTo(x, y); else path.lineTo(x, y);
    }
    return path;
  };

  const draw = (seconds: number) => {
    fitCanvas(canvas);
    const t = ((seconds % MIYA_SCENE_SECONDS) + MIYA_SCENE_SECONDS) % MIYA_SCENE_SECONDS;
    const scale = Math.max(canvas.width / PLATE_W, canvas.height / PLATE_H);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - PLATE_W * scale) / 2, (canvas.height - PLATE_H * scale) / 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.textBaseline = 'alphabetic';

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0a0c10';
    ctx.fillRect(-2, -2, PLATE_W + 4, PLATE_H + 4);

    const swept = clamp01(t / SWEEP);
    const bendAll = smooth((t - BEND_AT) / BEND);
    const phase = t * (BPM / 60);
    const beat = Math.max(0, 1 - ((phase - 0.4 + 1) % 1) / 0.5) * (t < SWEEP ? 1 : 0.35);

    // rose while it is a heartbeat, gold once it is a score
    const line = `rgb(${[255, 107, 116].map((from, i) => Math.round(from + ([230, 199, 112][i] - from) * bendAll)).join(' ')})`;
    const glowX = swept * PLATE_W * (1 - bendAll) + RING.x * bendAll;
    const glow = ctx.createRadialGradient(glowX, RING.y, 0, glowX, RING.y, 300);
    glow.addColorStop(0, line.replace(')', ' / .17)'));
    glow.addColorStop(1, 'rgb(10 12 16 / 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, PLATE_W, PLATE_H);

    // ECG paper, leaving as the line bends
    ctx.strokeStyle = ROSE;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.1 * (1 - bendAll);
    ctx.beginPath();
    for (let x = 20; x < PLATE_W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, PLATE_H); }
    for (let y = 20; y < PLATE_H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(PLATE_W, y); }
    ctx.stroke();
    ctx.globalAlpha = 1;

    const leave = 1 - smooth((t - FADE_AT) / (MIYA_SCENE_SECONDS - FADE_AT));
    const pulseIn = smooth(t / 0.5) * (1 - smooth((t - BEND_AT) / 0.5));

    // heart and rate
    if (pulseIn > 0) {
      const s = 15 * (1 + 0.22 * beat);
      const heart = new Path2D();
      heart.moveTo(50, 53 + s);
      heart.bezierCurveTo(50 - 1.9 * s, 53 - 0.2 * s, 50 - 1.1 * s, 53 - 1.4 * s, 50, 53 - 0.5 * s);
      heart.bezierCurveTo(50 + 1.1 * s, 53 - 1.4 * s, 50 + 1.9 * s, 53 - 0.2 * s, 50, 53 + s);
      ctx.globalAlpha = pulseIn;
      ctx.fillStyle = ROSE;
      ctx.fill(heart);
      text(String(BPM), 84, 68, 46, 700, INK, pulseIn);
      ctx.font = `700 46px ${family}`;
      text('bpm', 84 + ctx.measureText(String(BPM)).width + 10, 68, 28, 600, MUTED, pulseIn);
    }

    // the line: heartbeat, then ring
    if (bendAll < 1) {
      if (swept > 0) glowStroke(linePath(0, swept, bendAll), line, 4, 0.55 + 0.45 * Math.max(bendAll, smooth((t - SWEEP) / 0.3)));
      if (swept < 1) {
        glowStroke(linePath(Math.max(0, swept - 0.14), swept, bendAll), ROSE, 4.5, 1);
        const [x, y] = linePoint(swept, 0);
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const ring = new Path2D();
      ring.arc(RING.x, RING.y, RING.r, 0, Math.PI * 2);
      const settle = smooth((t - BEND_AT - BEND) / 0.5);
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 4 + 10 * settle;
      ctx.globalAlpha = leave * (1 - 0.84 * settle);
      ctx.stroke(ring);
      ctx.globalAlpha = 1;
    }

    const fill = smooth((t - BEND_AT - BEND) / 1.5);
    if (fill > 0) {
      const arc = new Path2D();
      arc.arc(RING.x, RING.y, RING.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (RECOVERY / 100) * fill);
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 14;
      ctx.globalAlpha = leave;
      ctx.stroke(arc);
      ctx.globalAlpha = 1;
    }
    const scoreIn = smooth((t - ROWS_AT) / 0.5) * leave;
    text(String(Math.round(RECOVERY * fill)), RING.x, RING.y + 14, 76, 700, INK, scoreIn, 'center');
    text(copy.recovery, RING.x, RING.y + 46, 26, 600, GOLD, scoreIn, 'center');

    // the numbers, then what they mean
    const rowsOut = 1 - smooth((t - SAY_AT) / 0.45);
    copy.rows.forEach(([label, value], index) => {
      const shown = smooth((t - ROWS_AT - 0.5 - index * 0.35) / 0.5);
      const y = 122 + index * 68 + 14 * (1 - shown);
      const alpha = shown * rowsOut;
      text(label, COLUMN.left, y, 28, 500, MUTED, alpha);
      text(value, COLUMN.right, y, 36, 700, [GOLD, ROSE, MINT][index], alpha, 'right');
      ctx.globalAlpha = alpha * 0.16;
      ctx.fillStyle = INK;
      if (index < 2) ctx.fillRect(COLUMN.left, y + 22, COLUMN.right - COLUMN.left, 1.5);
      ctx.globalAlpha = 1;
    });
    const say = t - SAY_AT - 0.35;
    text(copy.says, COLUMN.left, 98, 28, 600, ROSE, smooth(say / 0.5) * leave);
    copy.sentence.forEach((line, index) => {
      const shown = smooth((say - 0.3 - index * 0.4) / 0.6);
      text(line, COLUMN.left, 152 + index * 52 + 14 * (1 - shown), 36, 700, INK, shown * leave);
    });
    text(copy.sample, COLUMN.right, 334, 22, 500, MUTED, 0.75 * smooth((t - ROWS_AT - 0.5) / 0.5) * leave, 'right');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };

  return createSceneLoop(draw);
};
