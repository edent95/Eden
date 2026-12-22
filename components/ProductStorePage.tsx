/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export type EpText = { en: string; zh: string };

export type EpBlock =
  | { kind: 'p'; text: EpText }
  | { kind: 'h'; text: EpText }
  | { kind: 'callout'; tone?: 'note' | 'warning'; label: EpText; text: EpText }
  | { kind: 'steps'; items: { title: EpText; text: EpText }[] }
  /** A row of big numbers that count up from 0 when scrolled into view (see useCountUp). */
  | { kind: 'stats'; items: { value: number; unit?: EpText; text: EpText }[] }
  /** A 16:9 third-party video player (e.g. Bilibili) placed in the prose flow. */
  | { kind: 'video'; src: string; title: EpText; caption?: EpText }
  /** A page-specific figure (chart, animated diagram) placed in the prose flow. */
  | { kind: 'node'; node: React.ReactNode };

export type EpLesson = {
  id: string;
  title: EpText;
  duration: string;
  src: string;
  poster?: string;
  points: EpText[];
  tip?: EpText;
};

export type EpTutorial = {
  title: EpText;
  intro: EpText;
  meta?: EpText[];
  lessons: EpLesson[];
  foot?: EpText;
};

export type EpLink = { href: string; label: EpText; external?: boolean };

export type EpAction = EpLink & { ghost?: boolean; icon?: React.ReactNode };

export type ProductStorePageProps = {
  isZh: boolean;
  /** Theme + language toggles rendered on the right of the sticky bar. */
  controls: React.ReactNode;
  pageClassName?: string;
  backHref: string;
  backLabel: EpText;
  icon: React.ReactNode;
  name: string;
  kicker: EpText;
  tagline: EpText;
  meta: EpText;
  primary: EpAction;
  secondary?: EpAction;
  quickLinks?: EpLink[];
  /** Optional full-width block between the hero and the stage, e.g. /life-os's animated 73% / 27% split. */
  feature?: React.ReactNode;
  /**
   * Default `iframe` embeds the live app; `embed` is a 16:9 third-party video player (e.g. Bilibili,
   * see EpEmbedPlayer); `custom` renders any node in the frame (e.g. /pukimon's playable demo).
   */
  stage?: (
    | { kind?: 'iframe' | 'embed'; src: string }
    /** Any element (e.g. a playable game) rendered inside the browser frame instead of an iframe. */
    | { kind: 'custom'; node: React.ReactNode }
  ) & { domain: string; title: EpText; caption?: EpText };
  body: EpBlock[];
  /** Optional video lessons, rendered as #tutorial between the prose body and the FAQ. */
  tutorial?: EpTutorial;
  faq: { q: EpText; a: EpText }[];
  specs: [EpText, EpText][];
  /** Optional playable block at the very bottom (#play, after Information), e.g. /pukimon's public edition. */
  play?: { title: EpText; intro: EpText; domain: string; node: React.ReactNode; note?: EpText };
  also?: { href: string; name: string; blurb: EpText; icon: React.ReactNode }[];
  alsoTitle?: EpText;
  /** false = no "Designed and built by" line in the footer (/door-80 is not signed). */
  signed?: boolean;
};

/**
 * 0 → 1 eased progress that starts once `ref` scrolls into view; jumps straight to 1 under
 * prefers-reduced-motion or without IntersectionObserver.
 */
export const useCountUp = (ref: React.RefObject<HTMLElement | null>, duration = 2400) => {
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const node = ref.current;
    if (typeof window === 'undefined' || !node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const x = Math.min(1, (now - start) / duration);
        setProgress(1 - Math.pow(1 - x, 3));
        if (x < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        run();
      }
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ref, duration]);

  return progress;
};

const EpStats: React.FC<{ items: { value: number; unit?: EpText; text: EpText }[]; t: (value: EpText) => string }> = ({ items, t }) => {
  const ref = React.useRef<HTMLDListElement | null>(null);
  const progress = useCountUp(ref, 1800);
  return (
    <dl ref={ref} className="ep-stats">
      {items.map((item) => (
        <div key={item.text.en}>
          <dt>
            <span className="ep-stats-num" aria-hidden="true">{Math.round(item.value * progress)}</span>
            <span className="sr-only">{item.value}</span>
            {item.unit && <span className="ep-stats-unit">{t(item.unit)}</span>}
          </dt>
          <dd>{t(item.text)}</dd>
        </div>
      ))}
    </dl>
  );
};

const linkProps = (external?: boolean) =>
  external ? { target: '_blank' as const, rel: 'noopener noreferrer' } : {};

/**
 * 16:9 third-party video player (stage `kind: 'embed'` and body `kind: 'video'`).
 * Browsers mute autoplay until the visitor interacts; the player's own volume control unmutes it.
 */
const EpEmbedPlayer: React.FC<{ src: string; title: string }> = ({ src, title }) => (
  <div className="ep-stage-embed-wrap">
    <iframe
      className="ep-stage-embed"
      src={src}
      title={title}
      loading="lazy"
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
      referrerPolicy="no-referrer-when-downgrade"
    />
  </div>
);

const ProductStorePage: React.FC<ProductStorePageProps> = ({
  isZh,
  controls,
  pageClassName,
  backHref,
  backLabel,
  icon,
  name,
  kicker,
  tagline,
  meta,
  primary,
  secondary,
  quickLinks = [],
  feature,
  stage,
  body,
  tutorial,
  faq,
  specs,
  play,
  also = [],
  alsoTitle,
  signed = true,
}) => {
  const t = (value: EpText) => (isZh ? value.zh : value.en);
  const [stuck, setStuck] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const node = sentinelRef.current;
      if (!node) return;
      setStuck(node.getBoundingClientRect().top <= 56);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Landing directly on /page#faq should still jump to the section once it renders.
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const id = window.location.hash.slice(1);
    if (!id) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={`page-shell eden-product-page min-h-screen ${pageClassName ?? ''}`}>
      <div className="ep-bar" data-stuck={stuck ? 'true' : 'false'}>
        <div className="ep-bar-inner">
          <div className="ep-bar-lead">
            <a href={backHref} className="ep-bar-back">
              <span aria-hidden>←</span>
              {t(backLabel)}
            </a>
            <div className="ep-bar-id" aria-hidden={!stuck}>
              <span className="ep-bar-icon">{icon}</span>
              <span className="ep-bar-name">{name}</span>
            </div>
          </div>
          <span className="ep-bar-spacer" />
          {quickLinks.length > 0 && (
            <nav className="ep-bar-nav">
              {quickLinks.map((link) => (
                <a key={link.href} href={link.href} {...linkProps(link.external)}>
                  {t(link.label)}
                </a>
              ))}
            </nav>
          )}
          <a
            href={primary.href}
            className="ep-get ep-bar-get"
            tabIndex={stuck ? 0 : -1}
            {...linkProps(primary.external)}
          >
            {t(primary.label)}
          </a>
          {controls}
        </div>
      </div>

      <main>
        <div className="ep-shell">
          <header className="ep-hero">
            <div className="ep-hero-icon">{icon}</div>
            <p className="ep-hero-kicker">{t(kicker)}</p>
            <h1 className="ep-hero-title">{name}</h1>
            <p className="ep-hero-tagline">{t(tagline)}</p>
            <div className="ep-hero-actions">
              <a href={primary.href} className="ep-get" {...linkProps(primary.external)}>
                {primary.icon}
                {t(primary.label)}
              </a>
              {secondary && (
                <a
                  href={secondary.href}
                  className={`ep-get${secondary.ghost === false ? '' : ' ep-get-ghost'}`}
                  {...linkProps(secondary.external)}
                >
                  {secondary.icon}
                  {t(secondary.label)}
                </a>
              )}
            </div>
            {quickLinks.length > 0 && (
              <nav className="ep-hero-links">
                {quickLinks.map((link) => (
                  <a key={link.href} href={link.href} {...linkProps(link.external)}>
                    {t(link.label)}
                  </a>
                ))}
              </nav>
            )}
            <p className="ep-hero-meta">{t(meta)}</p>
          </header>
          <div ref={sentinelRef} aria-hidden="true" />

          {feature}

          {stage && (
            <section className="ep-stage" aria-label={t(stage.title)}>
              <div className="ep-stage-frame">
                <div className="ep-stage-toolbar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <p>{stage.domain}</p>
                </div>
                {stage.kind === 'custom' ? (
                  stage.node
                ) : stage.kind === 'embed' ? (
                  <EpEmbedPlayer src={stage.src} title={t(stage.title)} />
                ) : (
                  <iframe src={stage.src} title={t(stage.title)} loading="lazy" />
                )}
              </div>
              {stage.caption && <p className="ep-stage-caption">{t(stage.caption)}</p>}
            </section>
          )}

          <section className="ep-prose" id="overview">
            {body.map((block, index) => {
              if (block.kind === 'p') return <p key={index}>{t(block.text)}</p>;
              if (block.kind === 'h') return <h2 key={index}>{t(block.text)}</h2>;
              if (block.kind === 'stats') return <EpStats key={index} items={block.items} t={t} />;
              if (block.kind === 'node') return <React.Fragment key={index}>{block.node}</React.Fragment>;
              if (block.kind === 'video') {
                return (
                  <figure key={index} className="ep-video">
                    <EpEmbedPlayer src={block.src} title={t(block.title)} />
                    {block.caption && <figcaption>{t(block.caption)}</figcaption>}
                  </figure>
                );
              }
              if (block.kind === 'callout') {
                return (
                  <div
                    key={index}
                    className={`ep-callout${block.tone === 'warning' ? ' ep-callout-warning' : ''}`}
                  >
                    <span>{t(block.label)}</span>
                    <p>{t(block.text)}</p>
                  </div>
                );
              }
              return (
                <ol key={index} className="ep-steps">
                  {block.items.map((item) => (
                    <li key={item.title.en}>
                      <strong>{t(item.title)}</strong>
                      <p>{t(item.text)}</p>
                    </li>
                  ))}
                </ol>
              );
            })}
          </section>

          {tutorial && (
            <section className="ep-tutorial" id="tutorial">
              <h2>{t(tutorial.title)}</h2>
              <p className="ep-tutorial-intro">{t(tutorial.intro)}</p>
              {tutorial.meta && tutorial.meta.length > 0 && (
                <ul className="ep-tutorial-meta">
                  {tutorial.meta.map((item) => (
                    <li key={item.en}>{t(item)}</li>
                  ))}
                </ul>
              )}
              <ol className="ep-tutorial-list">
                {tutorial.lessons.map((lesson, index) => (
                  <li key={lesson.id} id={lesson.id} className="ep-lesson">
                    <div className="ep-lesson-head">
                      <span className="ep-lesson-num">{String(index + 1).padStart(2, '0')}</span>
                      <h3>{t(lesson.title)}</h3>
                      <span className="ep-lesson-dur">{lesson.duration}</span>
                    </div>
                    <video
                      className="ep-lesson-video"
                      src={lesson.src}
                      poster={lesson.poster}
                      controls
                      playsInline
                      preload="none"
                    />
                    <ol className="ep-lesson-points">
                      {lesson.points.map((point) => (
                        <li key={point.en}>{t(point)}</li>
                      ))}
                    </ol>
                    {lesson.tip && <p className="ep-lesson-tip">{t(lesson.tip)}</p>}
                  </li>
                ))}
              </ol>
              {tutorial.foot && <p className="ep-tutorial-foot">{t(tutorial.foot)}</p>}
            </section>
          )}

          {faq.length > 0 && (
            <section className="ep-faq" id="faq">
              <h2>{isZh ? '常见问题' : 'Frequently Asked Questions'}</h2>
              <div className="ep-faq-list">
                {faq.map((item) => (
                  <details key={item.q.en}>
                    <summary>{t(item.q)}</summary>
                    <p>{t(item.a)}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {specs.length > 0 && (
            <section className="ep-specs" id="information">
              <h2>{isZh ? '产品资料' : 'Information'}</h2>
              <dl>
                {specs.map(([term, value]) => (
                  <div key={term.en}>
                    <dt>{t(term)}</dt>
                    <dd>{t(value)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {play && (
            <section className="ep-play" id="play" aria-label={t(play.title)}>
              <h2>{t(play.title)}</h2>
              <p className="ep-play-intro">{t(play.intro)}</p>
              <div className="ep-stage-frame">
                <div className="ep-stage-toolbar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <p>{play.domain}</p>
                </div>
                {play.node}
              </div>
              {play.note && <p className="ep-stage-caption">{t(play.note)}</p>}
            </section>
          )}

          {also.length > 0 && (
            <section className="ep-also" id="more">
              <h2>{alsoTitle ? t(alsoTitle) : isZh ? '你可能也会喜欢' : 'You Might Also Like'}</h2>
              <div className="ep-also-grid">
                {also.map((item) => (
                  <a key={item.href} href={item.href} className="ep-also-card">
                    <span className="ep-also-icon">{item.icon}</span>
                    <strong>{item.name}</strong>
                    <span>{t(item.blurb)}</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          <footer className="ep-foot">
            <a href={backHref}>
              <span aria-hidden>←</span> {t(backLabel)}
            </a>
            {signed && <span>{isZh ? '由 Eden Tan 设计与构建' : 'Designed and built by Eden Tan'}</span>}
          </footer>
        </div>
      </main>
    </div>
  );
};

export default ProductStorePage;
