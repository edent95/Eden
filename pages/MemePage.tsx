import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { HeaderControls, type Language, type Theme, type ThemePreference } from '../app/shared';
import { MEME_ESCAPE_ATTEMPTS, MemeEscapeArt } from '../components/css-art/meme-escape';

/* /meme — one code-drawn meme: "逃离不到 Nicky 的魔掌". The scene lives in components/css-art/meme-escape.tsx;
   this page owns the loop (one beat every 3s, only while the stage is on screen) and the words around it.
   Hidden route: noindex, not in the sitemap, not linked from the site. */

const BEAT_MS = 3000;
const LAST = MEME_ESCAPE_ATTEMPTS.length - 1;

const PLANS: { plan: Record<Language, string>; result: Record<Language, string> }[] = [
  { plan: { zh: '计划 A：走正门', en: 'Plan A: the front door' }, result: { zh: '门后面是 Nicky。', en: 'Nicky is behind the door.' } },
  { plan: { zh: '计划 B：飞上天', en: 'Plan B: fly away' }, result: { zh: '天上也是 Nicky。', en: 'Nicky is in the sky too.' } },
  { plan: { zh: '计划 C：爬窗', en: 'Plan C: the window' }, result: { zh: '窗外还是 Nicky。', en: 'Nicky is outside the window.' } },
  { plan: { zh: '计划 D：挖地道', en: 'Plan D: dig a tunnel' }, result: { zh: '地底下，还是 Nicky。', en: 'Nicky is underground as well.' } },
  { plan: { zh: '计划 E：不逃了', en: 'Plan E: stop running' }, result: { zh: 'Nicky：乖。', en: 'Nicky: good.' } },
];

/** Counts beats while `ref` is on screen. Reduced motion (or no IntersectionObserver) never starts: tick stays null. */
const useBeat = (ref: React.RefObject<HTMLElement | null>) => {
  const [tick, setTick] = React.useState<number | null>(null);
  React.useEffect(() => {
    const node = ref.current;
    if (typeof window === 'undefined' || !node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    let timer = 0;
    const stop = () => { if (timer) window.clearInterval(timer); timer = 0; };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        if (!timer) {
          setTick((value) => (value === null ? 0 : value + 1));
          timer = window.setInterval(() => setTick((value) => (value === null ? 0 : value + 1)), BEAT_MS);
        }
      } else {
        stop();
      }
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => { observer.disconnect(); stop(); };
  }, [ref]);
  return tick;
};

export const MemePage: React.FC<{
  homeHref: string;
  language: Language;
  setLanguage: React.Dispatch<React.SetStateAction<Language>>;
  themePreference: ThemePreference;
  theme: Theme;
  setThemePreference: React.Dispatch<React.SetStateAction<ThemePreference>>;
}> = ({ homeHref, language, setLanguage, themePreference, theme, setThemePreference }) => {
  const isZh = language === 'zh';
  const stageRef = React.useRef<HTMLElement | null>(null);
  const tick = useBeat(stageRef);
  const playing = tick !== null;
  const step = playing ? tick % MEME_ESCAPE_ATTEMPTS.length : LAST;
  // escapes tried so far: four per full loop, the fifth beat is the surrender
  const tried = playing ? Math.floor(tick / MEME_ESCAPE_ATTEMPTS.length) * LAST + Math.min(step + 1, LAST) : LAST;

  return (
    <div className="page-shell meme-page min-h-screen">
      <div className="meme-topbar">
        <a href={homeHref} className="meme-back-link inline-flex items-center gap-2 text-sm font-medium">
          <ArrowLeft size={16} />
          {isZh ? '返回主页' : 'Back to Home'}
        </a>
        <HeaderControls
          language={language}
          setLanguage={setLanguage}
          themePreference={themePreference}
          theme={theme}
          setThemePreference={setThemePreference}
        />
      </div>

      <main className="meme-main">
        <header className="meme-hero">
          <p className="meme-kicker">Meme · {isZh ? '用代码画的' : 'drawn in code'}</p>
          <h1 className="meme-title font-display">{isZh ? '逃离不到 Nicky 的魔掌' : 'No escape from Nicky’s grasp'}</h1>
          <p className="meme-lede">
            {isZh ? '门、天空、窗、地道，都试过了。' : 'The door, the sky, the window, the tunnel. All tried.'}
          </p>
        </header>

        <figure className="meme-figure" ref={stageRef}>
          <MemeEscapeArt
            label={isZh
              ? '循环动画：小人依次从门、天空、窗、地道逃跑，每次都有一只大手从出口伸出来把它推回原地；最后它不逃了，大手摸了摸它的头。'
              : 'Looping animation: a small runner tries the door, the sky, the window and a tunnel; each time a big hand comes out of the exit and pushes it back; in the end it stops running and the hand pats its head.'}
            attempt={MEME_ESCAPE_ATTEMPTS[step]}
            tick={tick ?? 0}
            playing={playing}
          />

          <div className="meme-score" aria-live="off">
            <p className="meme-score-item">
              <strong>{tried}</strong>
              <span>{isZh ? '次逃跑' : tried === 1 ? 'escape tried' : 'escapes tried'}</span>
            </p>
            <p className="meme-score-item is-zero">
              <strong>0</strong>
              <span>{isZh ? '次成功' : 'succeeded'}</span>
            </p>
            <p className="meme-now" key={step}>
              <strong>{PLANS[step].plan[language]}</strong>
              <span>{PLANS[step].result[language]}</span>
            </p>
          </div>

          <ol className="meme-plans">
            {PLANS.map((item, index) => (
              <li key={item.plan.en} className={index === step ? 'is-now' : index < step || !playing ? 'is-done' : ''}>
                <i aria-hidden />
                {item.plan[language]}
              </li>
            ))}
          </ol>

          <figcaption className="meme-caption">
            {isZh
              ? '示意 · 纯 CSS 动画，没有图片；计数是你在这一页看它逃了几次。'
              : 'Illustration · pure CSS, no images; the counter is how many escapes you have watched on this page.'}
          </figcaption>
        </figure>
      </main>
    </div>
  );
};
