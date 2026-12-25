import React from 'react';
import type { Language } from '../app/shared';
import { STORY_FILMS, beatParagraphs } from './story-film/index';

// Notes 的「故事版」：画面固定在上面，字在下面滑，读到哪一段就演到哪一刻。
// 字永远不等画面；演到那一刻就停住。没有 JS、载入失败或没登记画面时，故事版照旧只有字。
// 规矩在 docs/notes-told-story.md；放映的做法从 scripture 仓库的 src/story-stage.js 搬来。

export type NotesStoryData = {
  film?: string;
  scenes: Array<{
    title: Record<Language, string>;
    paras: Record<Language, string[]>;
  }>;
};

export const NotesStoryFilm: React.FC<{ story: NotesStoryData; language: Language }> = ({ story, language }) => {
  const isZh = language === 'zh';
  const rootRef = React.useRef<HTMLElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = React.useState(false);
  const hasFilm = Boolean(story.film && STORY_FILMS[story.film]) && !failed;

  React.useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const load = story.film ? STORY_FILMS[story.film] : undefined;
    if (!root || !stage || !canvas || !load) return undefined;
    let stop = () => {};
    let dead = false;
    load().then(({ BEATS, createFilm }) => {
      if (dead) return;
      const g = canvas.getContext('2d');
      if (!g) throw new Error('no 2d context');
      const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      const film = createFilm(g, { still });
      // 每一刻在第几段：按中文稿对，英文版段对段共用
      const where = beatParagraphs(BEATS, story.scenes.flatMap((scene) => scene.paras.zh));
      const paragraphs = Array.prototype.slice.call(root.querySelectorAll('[data-story-p]')) as HTMLElement[];
      const marks = where.map((index, beat) => ({ el: paragraphs[index], beat })).filter((mark) => mark.el);
      let W = 0, H = 0, ratio = 1, timer = 0, raf = 0, last = 0, rest = 0, dirty = true, near = true;

      // 眼睛大约停在画面下面那块的 42% 处：那一行属于哪一段，就演那一段
      const reading = () => {
        const bottom = stage.getBoundingClientRect().bottom;
        const eye = bottom + (window.innerHeight - bottom) * 0.42;
        let n = 0;
        for (const mark of marks) if (mark.el.getBoundingClientRect().top <= eye) n = mark.beat;
        return n;
      };
      const size = () => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width) return false;
        W = rect.width; H = rect.height; ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); dirty = true;
        return true;
      };
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (t - last) / 1000); last = t; rest += dt;
        if (still && !dirty) return;
        if (film.held && !dirty && rest < 0.03) return; // 停着等人读时隔帧画就够
        film.step(rest); rest = 0; dirty = false;
        g.setTransform(ratio, 0, 0, ratio, 0, 0); film.paint(W, H);
        stage.dataset.at = String(film.index);
      };
      // 只在标签页看得见、画面还在屏幕上时才画
      const wake = () => {
        const on = !document.hidden && near;
        if (on && !raf && size()) { film.go(reading()); last = performance.now(); raf = requestAnimationFrame(loop); }
        if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
      };
      const seen = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; wake(); });
      seen.observe(stage);
      const resized = new ResizeObserver(() => size());
      resized.observe(canvas);
      // 一下子滑过好几段时，等停稳了再切，不要一路闪
      const onScroll = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => { if (!raf) return; const n = reading(); if (n !== film.index) { film.go(n); dirty = true; } }, 140);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('visibilitychange', wake);
      wake();
      stop = () => {
        if (raf) cancelAnimationFrame(raf);
        window.clearTimeout(timer);
        seen.disconnect(); resized.disconnect();
        window.removeEventListener('scroll', onScroll);
        document.removeEventListener('visibilitychange', wake);
      };
    }).catch((error) => { console.error('story film failed to load', error); if (!dead) setFailed(true); });
    return () => { dead = true; stop(); };
  }, [story]);

  let paragraphIndex = 0;
  return (
    <section ref={rootRef} id="story" className={`notes-story${hasFilm ? ' has-film' : ''}`} aria-label={isZh ? '故事版' : 'Story version'}>
      {hasFilm && (
        <div ref={stageRef} className="notes-story-stage" aria-hidden>
          <canvas ref={canvasRef} />
        </div>
      )}
      <div className="notes-story-text">
        <p className="notes-story-note">
          {isZh
            ? '故事版：人名、数字和引号里的话都出自文末的来源，场面与动作是改编。完整的论证和出处在下面的原文。'
            : 'Story version: the names, figures and quoted words come from the sources listed below; the staging and gestures are adapted. The full argument and references are in the essay underneath.'}
        </p>
        {story.scenes.map((scene) => (
          <div key={scene.title.en} className="notes-story-scene">
            <h2 className="notes-story-title">{scene.title[language]}</h2>
            {scene.paras[language].map((text) => (
              <p key={text} data-story-p={paragraphIndex++}>{text}</p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};
