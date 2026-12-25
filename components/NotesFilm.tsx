import React from 'react';
import type { Language } from '../app/shared';
import { NOTES_FILMS, type NotesFilmModule } from './story-film/index';

// Notes 正文旁边的片子：没有背景，直接画在页面上，一直在演；读到哪一节就接着演那一节，节与节之间滑过去。
// 宽屏是右边固定的一块（section 跟着阅读位置变）；窄屏每一节标题下面各放一小块（section 固定）。规矩在 docs/notes-film.md。

const inkOf = (el: Element) => {
  const m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g);
  return m ? m.slice(0, 3).join(',') : '240,236,228';
};

export const NotesFilm: React.FC<{ film: string; section: number; language: Language; total: number; follow?: boolean }> = ({ film, section, language, total, follow = false }) => {
  const boxRef = React.useRef<HTMLElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const goRef = React.useRef<(n: number) => void>(() => {});
  const [mod, setMod] = React.useState<NotesFilmModule | null>(null);
  const at = Math.max(0, Math.min(total - 1, section));

  React.useEffect(() => {
    const box = boxRef.current, canvas = canvasRef.current, load = NOTES_FILMS[film];
    if (!box || !canvas || !load) return undefined;
    let stop = () => {}, dead = false;
    load().then((loaded) => {
      if (dead) return;
      setMod(loaded);
      const g = canvas.getContext('2d');
      if (!g) return;
      const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      let flow = loaded.createFilm(g, { still: quiet?.matches ?? false, ink: inkOf(box) });
      let W = 0, H = 0, ratio = 1, raf = 0, last = 0, near = false, want = at, dirty = true;
      const size = () => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width) return false;
        W = rect.width; H = rect.height; ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); dirty = true;
        return true;
      };
      const paint = () => { flow.ink = inkOf(box); g.setTransform(ratio, 0, 0, ratio, 0, 0); flow.paint(W, H); dirty = false; };
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        if (quiet?.matches) { if (dirty) paint(); return; }
        flow.step(dt); paint();
      };
      // 只在看得见的时候演：标签页在前台、这一块在屏幕上、没有被隐藏（窄屏时右边那一块是藏起来的）
      const wake = () => {
        const on = !document.hidden && near && size();
        if (on && !raf) { flow.go(want); last = performance.now(); raf = requestAnimationFrame(loop); }
        if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
      };
      goRef.current = (n) => { want = n; flow.go(n); dirty = true; };
      const seen = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; wake(); }, { rootMargin: '80px' });
      seen.observe(canvas);
      const resized = new ResizeObserver(() => { size(); wake(); });
      resized.observe(canvas);
      const remake = () => { const n = flow.index; flow = loaded.createFilm(g, { still: quiet?.matches ?? false, ink: inkOf(box) }); flow.go(n < 0 ? want : n); dirty = true; };
      quiet?.addEventListener?.('change', remake);
      document.addEventListener('visibilitychange', wake);
      stop = () => {
        if (raf) cancelAnimationFrame(raf);
        seen.disconnect(); resized.disconnect();
        quiet?.removeEventListener?.('change', remake);
        document.removeEventListener('visibilitychange', wake);
      };
    }).catch((error) => console.error('notes film failed to load', error));
    return () => { dead = true; stop(); };
    // `at` only seeds the first chapter; later changes go through goRef below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [film]);

  React.useEffect(() => { goRef.current(at); }, [at, mod]);

  const label = mod?.CHAPTERS[at]?.label[language] ?? '';
  return (
    <figure ref={boxRef} className={`notes-film${follow ? ' is-follow' : ''}`}>
      <canvas ref={canvasRef} role="img" aria-label={label || (language === 'zh' ? '这一节的动画' : 'Animation for this section')} />
      <figcaption>
        {follow && <span className="notes-film-at">{language === 'zh' ? '正在读' : 'Reading'} · {String(at + 1).padStart(2, '0')}</span>}
        <span className="notes-film-label">{label}</span>
      </figcaption>
    </figure>
  );
};
