import React from 'react';
import {
  ArrowLeft,
  CalendarDays,
  ChartColumn,
  Clapperboard,
  HeartHandshake,
  MessageSquareShare,
  PencilLine,
  Send,
  Smartphone,
  Target,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { resolveAssetPath, type Language } from '../app/shared';

/**
 * `/for/social-video` (2026-12-08) — a monthly social video service proposal the owner wrote for a
 * friend's team, moved here from a claude.ai draft. Unlisted: index false, sitemap false, no entry
 * points; it reaches clients only by link. No team or client names on the page.
 * Prices and scope are the owner's (2026-12-08): three plans RM 3,000 / 6,000 / 6,800 (the middle
 * one is the anchor that makes the last look cheap), a 水军 add-on of RM 1,200. Samples are the
 * team's own work from instagram.com/aneh.mamak (re-encoded H.264 / faststart in
 * public/media/social-video); the YouTube view count was read on 2026-12-08.
 * Styles: styles/pages/social-video.css, colours from the product page tokens (.eden-product-page).
 */

type T = { en: string; zh: string };

type Feature = { Icon: LucideIcon; text: T; strong?: boolean };

const SHORT: Feature = { Icon: Smartphone, text: { en: '12 one-minute videos (3 a week)', zh: '12 支 1 分钟视频(每周 3 支)' } };
const LONG: Feature = { Icon: Clapperboard, text: { en: '1 long video (MV)', zh: '1 支长视频(MV)' } };
const EDIT3: Feature = { Icon: PencilLine, text: { en: 'Up to 3 edits per video', zh: '每支最多改 3 次' } };
const EDIT5: Feature = { Icon: PencilLine, text: { en: 'Up to 5 edits per video', zh: '每支最多改 5 次' }, strong: true };
const POST: Feature = { Icon: Send, text: { en: 'We post for you: caption, hashtags, scheduling', zh: '帮你发布：文案、hashtag、排程' } };
const REPORT: Feature = { Icon: ChartColumn, text: { en: 'Monthly views report', zh: '每月观看数据报告' } };
const SHARE: Feature = { Icon: MessageSquareShare, text: { en: 'Share & comment on every video', zh: '每支视频分享与留言' }, strong: true };

const PLANS: { name: T; price: number; note: T; items: Feature[]; best?: boolean }[] = [
  { name: { en: 'Video only', zh: '只要视频' }, price: 3000, note: { en: 'Videos delivered to you, you post them.', zh: '视频交给你，你自己发。' }, items: [SHORT, LONG, EDIT3] },
  { name: { en: 'Video', zh: '视频全包' }, price: 6000, note: { en: 'Videos plus posting and a monthly report.', zh: '视频加代发布、每月报告。' }, items: [SHORT, LONG, EDIT5, POST, REPORT] },
  {
    name: { en: 'Video + share & comment', zh: '视频 + 分享留言' },
    price: 6800,
    note: { en: 'Only RM 800 more than Video, and every post gets pushed out.', zh: '只比「视频全包」多 RM 800,每支都帮你推出去。' },
    items: [SHORT, LONG, EDIT5, POST, REPORT, SHARE],
    best: true,
  },
];

const SHORTS: { file: string; code: string; dur: string; title: T }[] = [
  { file: 's1', code: 'DgoKhYdBliS', dur: '0:34', title: { en: 'Binge-watching short dramas', zh: '短剧看太多的下场' } },
  { file: 's2', code: 'DglumMthoxN', dur: '0:20', title: { en: 'Guess who works tomorrow', zh: '猜猜谁明天要上班' } },
  { file: 's3', code: 'DgqxfNno3_M', dur: '0:21', title: { en: 'When AI comes for the mamak', zh: '听说 AI 要来取代我们的工作' } },
];

const FLOW: { Icon: LucideIcon; label: T }[] = [
  { Icon: Smartphone, label: { en: 'First cut', zh: '初版' } },
  { Icon: PencilLine, label: { en: 'Edit 1', zh: '第 1 改' } },
  { Icon: PencilLine, label: { en: 'Edit 2', zh: '第 2 改' } },
  { Icon: PencilLine, label: { en: 'Edit 3', zh: '第 3 改' } },
  { Icon: Send, label: { en: 'Publish', zh: '发布' } },
];

const TERMS: { Icon: LucideIcon; item: T; detail: T }[] = [
  { Icon: Smartphone, item: { en: 'Short videos', zh: '短视频' }, detail: { en: '3 per week, about 1 minute each, 12 a month', zh: '每周 3 支，每支约 1 分钟，每月 12 支' } },
  { Icon: Clapperboard, item: { en: 'Long video', zh: '长视频' }, detail: { en: '1 per month (MV)', zh: '每月 1 支(MV)' } },
  { Icon: PencilLine, item: { en: 'Edits', zh: '修改' }, detail: { en: 'Up to 3 rounds per video on Video only, up to 5 on the other two plans', zh: '「只要视频」每支最多 3 次，另外两档每支最多 5 次' } },
  { Icon: Target, item: { en: 'Scope', zh: '范围' }, detail: { en: 'Video only. Posters and caption-only posts are not included. Posting for you starts from the Video plan.', zh: '只做视频。海报、纯文字贴文不包含。代发布从「视频全包」开始。' } },
  { Icon: Wallet, item: { en: 'Billing', zh: '付款' }, detail: { en: 'Monthly fee. Switch plans month to month.', zh: '按月付费。可以逐月换配套。' } },
];

const MAX_PRICE = 6800;
const rm = (n: number) => `RM ${n.toLocaleString('en-MY')}`;

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True while the element is on screen (reduced motion: always true, so the end state shows). */
const useOnScreen = (ref: React.RefObject<HTMLElement | null>, threshold = 0.3) => {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      setOn(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => setOn(entries.some((e) => e.isIntersecting)), { threshold });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return on;
};

/** The month board: 12 clips fill one by one, then the long video bar. Restarts each time it comes back on screen. */
const MonthBoard: React.FC<{ t: (v: T) => string; isZh: boolean }> = ({ t, isZh }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const on = useOnScreen(ref, 0.35);
  const [filled, setFilled] = React.useState(0);
  React.useEffect(() => {
    if (!on) {
      setFilled(13);
      return;
    }
    if (reducedMotion()) {
      setFilled(13);
      return;
    }
    setFilled(0);
    let n = 0;
    const timer = window.setInterval(() => {
      n += 1;
      setFilled(n);
      if (n >= 13) window.clearInterval(timer);
    }, 180);
    return () => window.clearInterval(timer);
  }, [on]);
  const shorts = Math.min(filled, 12);
  return (
    <div
      ref={ref}
      className="svp-board"
      role="img"
      aria-label={isZh ? '一个月:4 周，每周 3 支 1 分钟视频，共 12 支，加 1 支长视频' : 'One month: 4 weeks of 3 one-minute videos, 12 in all, plus 1 long video'}
    >
      <div className="svp-weeks">
        {[0, 1, 2, 3].map((w) => (
          <div key={w} className="svp-week">
            <p>{isZh ? `第 ${w + 1} 周` : `Week ${w + 1}`}</p>
            <div className="svp-clips">
              {[0, 1, 2].map((c) => {
                const i = w * 3 + c;
                return (
                  <span key={c} className={`svp-clip${i < shorts ? ' is-on' : ''}`}>
                    <Smartphone size={18} aria-hidden="true" />
                    <b>{i + 1}</b>
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className={`svp-long${filled >= 13 ? ' is-on' : ''}`}>
        <span className="svp-long-fill" aria-hidden="true" />
        <Clapperboard size={18} aria-hidden="true" />
        <span>{t({ en: '+ 1 long video (MV) every month', zh: '+ 每月 1 支长视频(MV)' })}</span>
      </div>
      <div className="svp-tally">
        {[
          { Icon: Smartphone, value: String(shorts), label: { en: '1-min videos a month', zh: '每月 1 分钟短视频' } },
          { Icon: CalendarDays, value: '3', label: { en: 'videos every week', zh: '每周视频' } },
          { Icon: Clapperboard, value: filled >= 13 ? '1' : '0', label: { en: 'long video a month', zh: '每月长视频' } },
          { Icon: PencilLine, value: '3–5×', label: { en: 'edits per video', zh: '每支可修改次数' } },
        ].map(({ Icon, value, label }) => (
          <div key={label.en}>
            <Icon size={22} aria-hidden="true" />
            <strong>{value}</strong>
            <span>{t(label)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Revision flow: a dot walks first cut → three edits → publish, only while visible. */
const RevisionFlow: React.FC<{ t: (v: T) => string; isZh: boolean }> = ({ t, isZh }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const on = useOnScreen(ref, 0.4);
  const [step, setStep] = React.useState(FLOW.length - 1);
  React.useEffect(() => {
    if (!on || reducedMotion()) {
      setStep(FLOW.length - 1);
      return;
    }
    setStep(0);
    const timer = window.setInterval(() => setStep((s) => (s + 1) % (FLOW.length + 1)), 1000);
    return () => window.clearInterval(timer);
  }, [on]);
  const at = Math.min(step, FLOW.length - 1);
  return (
    <div ref={ref} className="svp-flow" aria-label={isZh ? '初版 → 第 1 改 → 第 2 改 → 第 3 改 → 发布' : 'First cut, edit 1, edit 2, edit 3, publish'}>
      <span className="svp-flow-dot" aria-hidden="true" style={{ ['--at' as string]: at } as React.CSSProperties} />
      {FLOW.map(({ Icon, label }, i) => (
        <div key={label.en} className={`svp-stop${i <= at ? ' is-on' : ''}`}>
          <span className="svp-stop-ring"><Icon size={16} aria-hidden="true" /></span>
          <span>{t(label)}</span>
        </div>
      ))}
    </div>
  );
};

const Plans: React.FC<{ t: (v: T) => string; isZh: boolean }> = ({ t, isZh }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const on = useOnScreen(ref, 0.2);
  return (
    <div ref={ref} className={`svp-plans${on ? ' is-on' : ''}`}>
      {PLANS.map((plan) => (
        <article key={plan.price} className={`svp-plan${plan.best ? ' is-best' : ''}`}>
          {plan.best && <span className="svp-badge">{t({ en: 'Best value', zh: '最划算' })}</span>}
          <h3>{t(plan.name)}</h3>
          <p className="svp-price">
            {rm(plan.price)}
            <small>{isZh ? '/月' : '/month'}</small>
          </p>
          <div
            className="svp-meter"
            role="img"
            aria-label={isZh ? `${rm(plan.price)},最高一档 ${rm(MAX_PRICE)}` : `${rm(plan.price)} of the top plan ${rm(MAX_PRICE)}`}
          >
            <span className="svp-meter-base" style={{ width: `${((plan.best ? 6000 : plan.price) / MAX_PRICE) * 100}%` }} />
            {plan.best && <span className="svp-meter-extra" style={{ width: `${(800 / MAX_PRICE) * 100}%` }} />}
          </div>
          <p className="svp-plan-note">{t(plan.note)}</p>
          <ul>
            {plan.items.map(({ Icon, text, strong }) => (
              <li key={text.en} className={strong ? 'is-strong' : undefined}>
                <Icon size={18} aria-hidden="true" />
                <span>{t(text)}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
};

const SocialVideoProposalPage: React.FC<{
  language: Language;
  homeHref: string;
  baseUrl: string;
  controls: React.ReactNode;
}> = ({ language, homeHref, baseUrl, controls }) => {
  const isZh = language === 'zh';
  const t = (v: T) => v[language];
  const media = (name: string) => resolveAssetPath(baseUrl, `/media/social-video/${name}`);

  return (
    <div className={`eden-product-page svp-page${isZh ? ' is-zh' : ''}`} lang={isZh ? 'zh' : 'en'}>
      <nav className="project-home-nav svp-nav" aria-label="Primary navigation">
        <a href={homeHref} className="project-home-back">
          <ArrowLeft size={16} aria-hidden="true" />
          Eden
        </a>
        {controls}
      </nav>

      <main className="svp-main">
        <header className="svp-hero">
          <div className="svp-hero-text">
            <h1>{t({ en: 'Monthly social video plan', zh: '每月社交媒体视频方案' })}</h1>
            <p className="svp-standfirst">
              {t({
                en: 'We write, produce and edit your videos every week, so your page posts on a steady rhythm without you chasing it. Video only, one fixed monthly fee.',
                zh: '每周帮你策划、制作、剪辑视频，账号固定节奏更新，你不用追进度。只做视频，每月一个固定价。',
              })}
            </p>
          </div>
          <p className="svp-from">
            <span>{t({ en: 'Plans from', zh: '配套' })}</span>
            <strong>RM 3,000</strong>
            <span>{t({ en: 'per month', zh: '起，每月' })}</span>
          </p>
        </header>

        <MonthBoard t={t} isZh={isZh} />

        <section className="svp-section">
          <h2>{t({ en: 'See the kind of videos we make', zh: '看看我们做过的视频' })}</h2>
          <p className="svp-lead">
            {t({
              en: 'Three one-minute videos and one long music video from our own channel. Press play to watch here.',
              zh: '三支短视频、一支长 MV,都是团队自己账号上的作品。按播放就能在这里看。',
            })}
          </p>
          <div className="svp-demos">
            <div className="svp-shorts">
              {SHORTS.map((v) => (
                <figure key={v.file} className="svp-video">
                  <div className="svp-screen is-tall">
                    <span className="svp-tag">{v.dur}</span>
                    <video src={media(`${v.file}.mp4`)} poster={media(`${v.file}.jpg`)} controls playsInline preload="none" />
                  </div>
                  <figcaption>
                    <b>{t(v.title)}</b>
                    <a href={`https://www.instagram.com/reel/${v.code}/`} target="_blank" rel="noreferrer">
                      {t({ en: 'On Instagram ↗', zh: 'Instagram 原帖 ↗' })}
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
            <figure className="svp-video">
              <div className="svp-screen is-wide">
                <span className="svp-tag">{t({ en: 'Long video · 3:12', zh: '长视频 · 3:12' })}</span>
                <video src={media('mv.mp4')} poster={media('mv.jpg')} controls playsInline preload="none" />
              </div>
              <figcaption>
                <b>{t({ en: 'Chinese New Year song MV 《喜气洋洋》', zh: '新年歌 MV《喜气洋洋》' })}</b>
                <span>{t({ en: '74,476 views on YouTube', zh: 'YouTube 74,476 次观看' })}</span>
                <a href="https://youtu.be/LRn-cCx_TPs" target="_blank" rel="noreferrer">
                  {t({ en: 'On YouTube ↗', zh: 'YouTube 原片 ↗' })}
                </a>
              </figcaption>
            </figure>
          </div>
          <p className="svp-source">
            {t({ en: 'Samples from the team’s own channel ', zh: '示例来自团队自己的账号 ' })}
            <a href="https://www.instagram.com/aneh.mamak/" target="_blank" rel="noreferrer">@aneh.mamak</a>
            {t({ en: ', Malaysian AI comedy shorts. View count as on YouTube, 8 Dec 2026.', zh: '(马来西亚搞笑 AI 短剧)。观看数取自 YouTube,2026-12-08。' })}
          </p>
        </section>

        <section className="svp-section svp-two">
          <div>
            <h2>{t({ en: 'Every video gets rounds of edits', zh: '每支视频都可以改' })}</h2>
            <p className="svp-lead">
              {t({
                en: 'You see a first cut, tell us what to change, and we revise. Three rounds per video are included (five on the Video plans), so you approve something you are happy with before it goes live.',
                zh: '先给你看初版，你说要改哪里，我们照着改。每支含三次修改(「视频全包」以上五次),满意了才发布。',
              })}
            </p>
            <p className="svp-source">
              {t({
                en: 'Changes beyond your plan’s rounds, or a new idea for the same slot, count as a new video.',
                zh: '超过配套的修改次数再改，或者同一个档期换新题材，算作新的一支视频。',
              })}
            </p>
          </div>
          <RevisionFlow t={t} isZh={isZh} />
        </section>

        <section className="svp-section">
          <h2>{t({ en: 'Three plans', zh: '三个配套' })}</h2>
          <Plans t={t} isZh={isZh} />
          <div className="svp-addon">
            <span className="svp-addon-icon"><HeartHandshake size={24} aria-hidden="true" /></span>
            <div>
              <h3>{t({ en: 'Add-on: engagement boost (水军)', zh: '加购：水军' })}</h3>
              <p>
                {t({
                  en: 'Extra accounts like, comment and share each video to lift early reach. Add it to any plan.',
                  zh: '多个账号给每支视频点赞、留言、分享，推高初期热度。任何配套都可以加。',
                })}
              </p>
            </div>
            <p className="svp-price">
              + RM 1,200<small>{isZh ? '/月' : '/month'}</small>
            </p>
          </div>
          <p className="svp-source">{t({ en: 'Prices in RM per month. Change plans month to month.', zh: '价格以马币(RM)按月计，可以逐月换配套。' })}</p>
        </section>

        <section className="svp-section">
          <h2>{t({ en: 'What is included, and what is not', zh: '包含什么、不包含什么' })}</h2>
          <dl className="svp-terms">
            {TERMS.map(({ Icon, item, detail }) => (
              <div key={item.en}>
                <dt>
                  <Icon size={18} aria-hidden="true" />
                  {t(item)}
                </dt>
                <dd>{t(detail)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="svp-cta">
          <h2>{t({ en: 'Start next month', zh: '下个月就可以开始' })}</h2>
          <p>{t({ en: 'Tell us which plan you want and we will plan the first month’s 12 topics with you.', zh: '告诉我们选哪个配套，我们一起排好第一个月的 12 个题材。' })}</p>
        </section>
      </main>
    </div>
  );
};

export default SocialVideoProposalPage;
