import React from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { prefersReducedMotion, usePlayStage } from '../app/play-stage';
import type { Language, Theme } from '../app/shared';
import { growElementaryRule, triangleCols, type ElementaryStart } from '../services/elementaryRules';

const ROW_MS = 55;
const SPEEDS = [{ label: '0.5×', factor: 0.5 }, { label: '1×', factor: 1 }, { label: '2×', factor: 2 }] as const;
const COLOURS = {
  light: { paper: '#fafaf9', ink: '#0b0b0b', edge: '#e8683a' },
  dark: { paper: '#100e0d', ink: '#f5f3ee', edge: '#f0a15a' },
} as const;

type Grid = { cell: number; cols: number; rows: number; offsetX: number };

/** Whole device pixels per cell, so stripes stay even; the picture ends where the triangle touches both sides. */
const fitGrid = (width: number, height: number, ratio: number): Grid => {
  const cell = Math.max(2, Math.round((width / ratio < 560 ? 3 : 5) * ratio));
  const rows = Math.max(2, Math.min(Math.ceil(height / cell), Math.floor((Math.floor(width / cell) + 1) / 2)));
  const cols = triangleCols(rows);
  return { cell, cols, rows, offsetX: Math.floor((width - cols * cell) / 2) };
};

const hexToRgb = (hex: string) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));

/** The finished picture at one pixel per cell; a frame shows only its top rows. */
const paintRule = (rule: number, start: ElementaryStart, grid: Grid, theme: Theme): HTMLCanvasElement => {
  const picture = document.createElement('canvas');
  picture.width = grid.cols;
  picture.height = grid.rows;
  const ctx = picture.getContext('2d');
  if (!ctx) return picture;
  const cells = growElementaryRule(rule, grid.cols, grid.rows, start);
  const paper = hexToRgb(COLOURS[theme].paper);
  const ink = hexToRgb(COLOURS[theme].ink);
  const image = ctx.createImageData(grid.cols, grid.rows);
  cells.forEach((alive, i) => image.data.set([...(alive ? ink : paper), 255], i * 4));
  ctx.putImageData(image, 0, 0);
  return picture;
};

/** Grows one rule from its first row until the picture is full, then stops. Give it a new `key` per rule and start. */
export const ElementaryRuleStage: React.FC<{
  rule: number;
  start: ElementaryStart;
  onStartChange: (start: ElementaryStart) => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  language: Language;
  theme: Theme;
}> = ({ rule, start, onStartChange, speed, onSpeedChange, language, theme }) => {
  const isZh = language === 'zh';
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [size, setSize] = React.useState({ width: 0, height: 0, ratio: 1 });
  const [shown, setShown] = React.useState(() => (prefersReducedMotion() ? Number.MAX_SAFE_INTEGER : 1));
  const [isRunning, setIsRunning] = React.useState(() => !prefersReducedMotion());
  const onScreen = usePlayStage(rootRef);

  React.useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const measure = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      setSize((old) => (old.width === width && old.height === height && old.ratio === ratio ? old : { width, height, ratio }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  const grid = React.useMemo(() => (size.width ? fitGrid(size.width, size.height, size.ratio) : null), [size]);
  const picture = React.useMemo(() => (grid ? paintRule(rule, start, grid, theme) : null), [grid, rule, start, theme]);
  const rows = grid?.rows ?? 1;
  const visibleRows = Math.min(shown, rows);
  const isFull = grid !== null && visibleRows >= rows;

  React.useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !ctx || !grid || !picture) return;
    if (canvas.width !== size.width || canvas.height !== size.height) {
      canvas.width = size.width;
      canvas.height = size.height;
    }
    const { cell, cols, offsetX } = grid;
    ctx.fillStyle = COLOURS[theme].paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(picture, 0, 0, cols, visibleRows, offsetX, 0, cols * cell, visibleRows * cell);
    if (!isFull) {
      // the row being written
      ctx.fillStyle = COLOURS[theme].edge;
      ctx.fillRect(offsetX, visibleRows * cell, cols * cell, Math.max(1, cell / 3));
    }
  }, [grid, isFull, picture, size, theme, visibleRows]);

  React.useEffect(() => {
    if (!isRunning || isFull || !grid || !onScreen) return undefined;
    const timer = window.setInterval(() => setShown((value) => value + 1), ROW_MS / speed);
    return () => window.clearInterval(timer);
  }, [grid, isFull, isRunning, onScreen, speed]);

  const growAgain = () => { setShown(1); setIsRunning(true); };
  const starts: { id: ElementaryStart; label: string }[] = [
    { id: 'single', label: isZh ? '只有一格' : 'One cell' },
    { id: 'random', label: isZh ? '随机一行' : 'Random row' },
  ];

  return (
    <div className="rule-stage" ref={rootRef}>
      <canvas
        ref={canvasRef}
        className="rule-stage-canvas"
        style={{ background: COLOURS[theme].paper }}
        role="img"
        aria-label={isZh
          ? `规则 ${rule} 从${start === 'single' ? '一格' : '随机一行'}开始，一行一行往下长出来的图案`
          : `The pattern Rule ${rule} grows, row by row, from ${start === 'single' ? 'one cell' : 'a random row'}`}
      />
      <div className="rule-stage-bar">
        <div className="cellular-playback-actions">
          {isFull ? (
            <button type="button" className="conway-control-button" onClick={growAgain}>
              <RotateCcw size={16} />
              <span>{isZh ? '再长一次' : 'Grow again'}</span>
            </button>
          ) : (
            <button type="button" className="conway-control-button" onClick={() => setIsRunning((value) => !value)}>
              {isRunning ? <Pause size={16} /> : <Play size={16} />}
              <span>{isRunning ? (isZh ? '暂停' : 'Pause') : isZh ? '继续' : 'Continue'}</span>
            </button>
          )}
          <button type="button" className="conway-control-button conway-control-button-muted" onClick={() => setShown(visibleRows + 1)} disabled={isRunning || isFull}>
            <ArrowRight size={16} />
            <span>{isZh ? '下一行' : 'Next row'}</span>
          </button>
        </div>
        <span className="rule-stage-count">{isZh ? `第 ${visibleRows} / ${rows} 行` : `Row ${visibleRows} / ${rows}`}</span>
        <div className="cellular-speed-group" role="group" aria-label={isZh ? '第一行怎么开始' : 'First row'}>
          {starts.map((item) => (
            <button key={item.id} type="button" className={start === item.id ? 'is-selected' : ''} aria-pressed={start === item.id} onClick={() => onStartChange(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="cellular-speed-group" role="group" aria-label={isZh ? '播放速度' : 'Playback speed'}>
          {SPEEDS.map((item) => (
            <button key={item.label} type="button" className={speed === item.factor ? 'is-selected' : ''} aria-pressed={speed === item.factor} onClick={() => onSpeedChange(item.factor)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
