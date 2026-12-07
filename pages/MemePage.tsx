import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { HeaderControls, type Language, type Theme, type ThemePreference } from '../app/shared';
import { MemeEscapeArt, type MemeEscapeScene } from '../components/css-art/meme-escape';

/* /meme — one code-drawn meme: "逃离不到 Nicky 的魔掌", told with the Journey to the West scene (chapter 7):
   fly for a very long time, pee at the foot of a pillar, pull back, still on the palm.
   The scene lives in components/css-art/meme-escape.tsx; this page owns the loop (one beat every 3s, only while
   the stage is on screen) and the words around it. Hidden route: noindex, not in the sitemap, not linked. */

const BEAT_MS = 3000;
const FULL_LI = 108000; // 十万八千里, one somersault cloud

type Beat = { scene: MemeEscapeScene; chip: number; li: number; title: Record<Language, string>; line: Record<Language, string> };

const BEATS: Beat[] = [
  { scene: 'fly', chip: 0, li: FULL_LI / 2, title: { zh: '一个筋斗云', en: 'One somersault cloud' }, line: { zh: '这次一定逃得掉。', en: 'This time it gets away.' } },
  { scene: 'fly', chip: 1, li: FULL_LI, title: { zh: '还在飞', en: 'Still flying' }, line: { zh: '飞了很久很久。', en: 'It flies for a very long time.' } },
  { scene: 'land', chip: 2, li: FULL_LI, title: { zh: '到天边了', en: 'The edge of the sky' }, line: { zh: '前面立着几根柱子。', en: 'Pillars stand ahead.' } },
  { scene: 'pee', chip: 3, li: FULL_LI, title: { zh: '留个记号', en: 'Leave a mark' }, line: { zh: '在柱子底下撒了一泡尿。', en: 'It pees at the foot of a pillar.' } },
  { scene: 'reveal', chip: 4, li: FULL_LI, title: { zh: '抬头一看', en: 'Then it looks up' }, line: { zh: '柱子是 Nicky 的手指。', en: 'The pillars are Nicky’s fingers.' } },
  { scene: 'caught', chip: 4, li: FULL_LI, title: { zh: '结局', en: 'The end' }, line: { zh: '飞了十万八千里，尿在 Nicky 手上。', en: '108,000 li later, it peed on Nicky’s hand.' } },
  { scene: 'caught', chip: 4, li: FULL_LI, title: { zh: '结局', en: 'The end' }, line: { zh: '飞了十万八千里，尿在 Nicky 手上。', en: '108,000 li later, it peed on Nicky’s hand.' } },
];
const LAST = BEATS.length - 1;

const CHIPS: Record<Language, string>[] = [
  { zh: '起飞', en: 'Take off' },
  { zh: '飞了很久', en: 'Fly for ages' },
  { zh: '到天边', en: 'Reach the edge' },
  { zh: '尿尿', en: 'Pee' },
  { zh: '抬头一看', en: 'Look up' },
];

/** Eases the shown number toward `target`; a lower target (loop restart) climbs again from 0. */
const useClimb = (target: number, ms: number, animate: boolean) => {
  const [value, setValue] = React.useState(target);
  const shown = React.useRef(target);
  React.useEffect(() => {
    if (!animate || target === shown.current) { shown.current = target; setValue(target); return; }
    const from = target < shown.current ? 0 : shown.current;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      shown.current = Math.round(from + (target - from) * t);
      setValue(shown.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, ms, animate]);
  return value;
};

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
  const step = playing ? tick % BEATS.length : LAST;
  const beat = BEATS[step];
  // the distance starts from 0 at the top of every loop and climbs through the two flying beats
  const li = useClimb(beat.li, BEAT_MS - 200, playing);
  const number = (value: number) => value.toLocaleString('en-US');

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
            {isZh ? '一个筋斗云十万八千里，够远了吧。' : 'One somersault cloud covers 108,000 li. Surely far enough.'}
          </p>
        </header>

        <figure className="meme-figure" ref={stageRef}>
          <MemeEscapeArt
            label={isZh
              ? '循环动画：小猴子踩着筋斗云飞了很久，到天边看到几根柱子，在柱子底下撒了一泡尿；镜头拉远，柱子是一只大手的手指，它一直站在手掌上，手指慢慢合拢。'
              : 'Looping animation: a small monkey rides a cloud for a long time, reaches pillars at the edge of the sky and pees at the foot of one; the camera pulls back, the pillars are the fingers of a giant hand, it has been standing on the palm all along, and the fingers slowly close.'}
            scene={beat.scene}
            playing={playing}
          />

          <div className="meme-score" aria-live="off">
            <p className="meme-score-item">
              <strong>{number(li)}</strong>
              <span>{isZh ? '里 · 飞了' : 'li flown'}</span>
            </p>
            <p className="meme-score-item is-zero">
              <strong>0</strong>
              <span>{isZh ? '里 · 离开手掌' : 'li from the palm'}</span>
            </p>
            <p className="meme-now" key={beat.line.en}>
              <strong>{beat.title[language]}</strong>
              <span>{beat.line[language]}</span>
            </p>
          </div>

          <ol className="meme-plans">
            {CHIPS.map((chip, index) => (
              <li key={chip.en} className={index === beat.chip && playing && step < LAST - 1 ? 'is-now' : index <= beat.chip ? 'is-done' : ''}>
                <i aria-hidden />
                {chip[language]}
              </li>
            ))}
          </ol>

          <figcaption className="meme-caption">
            {isZh
              ? '示意 · 纯 CSS 动画，没有图片。桥段出自《西游记》第七回：孙悟空翻不出如来佛的手掌心。'
              : 'Illustration · pure CSS, no images. The scene is from Journey to the West, chapter 7: the Monkey King cannot somersault out of the Buddha’s palm.'}
          </figcaption>
        </figure>
      </main>
    </div>
  );
};
