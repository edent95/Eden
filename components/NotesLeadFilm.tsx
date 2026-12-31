import React from 'react';
import type { Language } from '../app/shared';
import { LEAD_FILMS, type LeadFilmModule } from './lead-film/index';

// 文章开头的短片:先是一张停住的画,点了才演,带声音(按钮上写明),演一遍就停。画面跟着声音的时钟走,所以鼓点和切镜对得上。规矩在 docs/notes-film.md「开头的短片」。

export const NotesLeadFilm: React.FC<{ film: string; language: Language; title: string }> = ({ film, language, title }) => {
  const isZh = language === 'zh';
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const barRef = React.useRef<HTMLInputElement>(null);
  const drawRef = React.useRef<(t: number) => void>(() => {});
  const scoreRef = React.useRef<(() => Promise<AudioBuffer>) | null>(null);
  const audioRef = React.useRef<{ context: AudioContext; gain: GainNode; track: Promise<AudioBuffer> } | null>(null);
  const timeRef = React.useRef<number | null>(null); // null = 还没开始,显示封面那一格
  const languageRef = React.useRef(language);
  const [mod, setMod] = React.useState<LeadFilmModule | null>(null);
  const [state, setState] = React.useState<'cover' | 'playing' | 'paused' | 'ended'>('cover');
  const [sound, setSound] = React.useState(true);
  const soundRef = React.useRef(true);
  const info = LEAD_FILMS[film];

  React.useEffect(() => {
    const canvas = canvasRef.current, load = LEAD_FILMS[film]?.load;
    if (!canvas || !load) return undefined;
    let dead = false;
    let stop = () => {};
    const start = () => load().then((loaded) => {
      const g = canvas.getContext('2d');
      if (dead || !g) return;
      const flow = loaded.createLeadFilm(g, getComputedStyle(canvas).fontFamily);
      const paint = (t: number) => flow.draw(t, languageRef.current);
      const size = () => {
        const width = Math.min(1600, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
        if (!width || width === canvas.width) return;
        canvas.width = width;
        canvas.height = Math.round(width * 0.75);
        paint(timeRef.current ?? loaded.STILL);
      };
      drawRef.current = paint;
      scoreRef.current = flow.score;
      size();
      const resized = new ResizeObserver(size);
      resized.observe(canvas);
      // 中文字体是分片载入的:到了就把停着的那一格重画一次,不然标点会用后备字体排歪
      const redraw = () => paint(timeRef.current ?? loaded.STILL);
      document.fonts?.addEventListener?.('loadingdone', redraw);
      stop = () => { resized.disconnect(); document.fonts?.removeEventListener?.('loadingdone', redraw); };
      setMod(loaded);
    }).catch((error) => console.error('lead film failed to load', error));
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); void start(); } }, { rootMargin: '600px' });
    near.observe(canvas);
    return () => { dead = true; near.disconnect(); stop(); };
  }, [film]);

  React.useEffect(() => {
    languageRef.current = language;
    if (mod) drawRef.current(timeRef.current ?? mod.STILL);
  }, [language, mod]);

  React.useEffect(() => {
    if (state !== 'playing' || !mod || !canvasRef.current) return undefined;
    let raf = 0, dead = false, source: AudioBufferSourceNode | null = null;
    const from = timeRef.current ?? 0;
    const run = (clock: () => number) => {
      const loop = () => {
        if (dead) return;
        const to = Math.min(mod.DUR, from + Math.max(0, clock()));
        timeRef.current = to;
        drawRef.current(to);
        if (barRef.current) barRef.current.value = String(to);
        if (to >= mod.DUR) setState('ended'); else raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    };
    const audio = audioRef.current;
    // 声音合成不出来(旧浏览器)就静音照演
    const silent = () => { const began = performance.now(); run(() => (performance.now() - began) / 1000); };
    if (!audio) silent();
    else Promise.all([audio.track, audio.context.resume()]).then(([track]) => {
      if (dead) return;
      const { context, gain } = audio, began = context.currentTime + 0.04;
      source = context.createBufferSource();
      source.buffer = track;
      source.connect(gain);
      source.start(began, from);
      run(() => context.currentTime - (context.outputLatency || 0) - began);
    }).catch((error) => { console.error('lead film sound failed', error); if (!dead) silent(); });
    const pause = () => setState((current) => (current === 'playing' ? 'paused' : current));
    const hidden = () => { if (document.hidden) pause(); };
    const seen = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pause(); });
    seen.observe(canvasRef.current);
    document.addEventListener('visibilitychange', hidden);
    return () => { dead = true; cancelAnimationFrame(raf); source?.stop(); seen.disconnect(); document.removeEventListener('visibilitychange', hidden); };
  }, [state, mod]);

  React.useEffect(() => () => { void audioRef.current?.context.close(); }, []);

  const toggle = () => {
    if (!mod) return;
    if (state === 'playing') { setState('paused'); return; }
    if (state === 'cover' || state === 'ended') timeRef.current = 0;
    if (!audioRef.current && scoreRef.current) {
      const context = new AudioContext(), gain = context.createGain();
      gain.gain.value = soundRef.current ? 1 : 0;
      gain.connect(context.destination);
      audioRef.current = { context, gain, track: scoreRef.current() };
    }
    setState('playing');
  };
  const seek = (value: number) => { timeRef.current = value; setState('paused'); drawRef.current(value); };
  const toggleSound = () => {
    soundRef.current = !soundRef.current;
    if (audioRef.current) audioRef.current.gain.gain.value = soundRef.current ? 1 : 0;
    setSound(soundRef.current);
  };

  const playLabel = state === 'playing' ? (isZh ? '暂停' : 'Pause') : state === 'ended' ? (isZh ? '重播' : 'Replay') : (isZh ? '播放' : 'Play');
  return (
    <figure className="notes-lead-film" aria-label={isZh ? `短片：${title}` : `Short film: ${title}`}>
      <div className="notes-lead-stage">
        <canvas ref={canvasRef} width={960} height={720} role="img" aria-label={info?.alt[language]} onClick={toggle} />
        {state === 'cover' && (
          <button type="button" className="notes-lead-start" onClick={toggle} disabled={!mod}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></svg>
            {isZh ? `有声短片 · ${Math.round(mod?.DUR ?? 0) || ''} 秒` : `Film with sound · ${Math.round(mod?.DUR ?? 0) || ''} s`}
          </button>
        )}
      </div>
      {state !== 'cover' && mod && (
        <div className="notes-lead-controls">
          <button type="button" onClick={toggle}>{playLabel}</button>
          <input ref={barRef} type="range" min={0} max={mod.DUR} step={0.01} defaultValue={0} aria-label={isZh ? '进度' : 'Position'} onChange={(event) => seek(Number(event.target.value))} />
          <button type="button" aria-pressed={sound} onClick={toggleSound}>{sound ? (isZh ? '关声音' : 'Mute') : (isZh ? '开声音' : 'Sound on')}</button>
        </div>
      )}
      <figcaption>{info?.note[language]}</figcaption>
    </figure>
  );
};
