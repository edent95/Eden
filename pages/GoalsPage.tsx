// /goals — the owner's goal as an honest scoreboard (copy: components/goals-content.ts).
// Reuses the /about reading column (about-* classes); the board and lists are in goals.css.
// The one figure: seven seats tick on one by one when scrolled into view (useCountUp, which
// already shows the final state under prefers-reduced-motion).

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { HeaderControls, joinBasePath, type Language, type Theme, type ThemePreference } from '../app/shared';
import { useCountUp } from '../components/ProductStorePage';
import {
  GOAL_ALREADY,
  GOAL_MISSING,
  GOAL_SEATS,
  GOALS_PAGE,
  SEAT_STATUS_LABEL,
  type ExtraSeat,
  type SeatStatus,
} from '../components/goals-content';

const STATUS_ORDER: SeatStatus[] = ['running', 'half', 'none'];

const SeatBoard: React.FC<{ language: Language; href: (path: string) => string }> = ({ language, href }) => {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const progress = useCountUp(ref, 2100);
  const shown = Math.round(progress * GOAL_SEATS.length);
  const counts = STATUS_ORDER.map((status) => GOAL_SEATS.filter((seat) => seat.status === status).length);
  const summary = STATUS_ORDER.map((status, index) => `${SEAT_STATUS_LABEL[status][language]} ${counts[index]}`).join(' · ');
  const label = GOAL_SEATS.map((seat) => `${seat.role[language]}: ${SEAT_STATUS_LABEL[seat.status][language]}`).join(', ');

  return (
    <figure className="goals-board">
      <div ref={ref} className="goals-tally" role="img" aria-label={label}>
        <div className="goals-tally-bar" aria-hidden="true">
          {GOAL_SEATS.map((seat, index) => (
            <span key={seat.id} className={`goals-tally-cell is-${seat.status}${index < shown ? ' is-on' : ''}`} />
          ))}
        </div>
        <p className="goals-tally-text">{summary}</p>
      </div>
      <ol className="goals-seats">
        {GOAL_SEATS.map((seat, index) => (
          <li key={seat.id} className={`goals-seat is-${seat.status}${index < shown ? ' is-on' : ''}`}>
            <div className="goals-seat-head">
              <span className="goals-seat-mark" aria-hidden="true" />
              <h3>{seat.role[language]}</h3>
              <span className="goals-seat-status">{SEAT_STATUS_LABEL[seat.status][language]}</span>
            </div>
            <p className="goals-seat-line"><b>{GOALS_PAGE.board.doesLabel[language]}</b>{seat.does[language]}</p>
            <p className="goals-seat-line"><b>{GOALS_PAGE.board.gapLabel[language]}</b>{seat.gap[language]}</p>
            {seat.proof ? (
              <a className="about-text-cta goals-seat-proof" href={href(seat.proof.path)}>
                {seat.proof.label[language]} <span aria-hidden>›</span>
              </a>
            ) : null}
          </li>
        ))}
      </ol>
      <figcaption className="goals-caption">{GOALS_PAGE.board.caption[language]}</figcaption>
    </figure>
  );
};

const ExtraList: React.FC<{ items: ExtraSeat[]; language: Language; tone: 'running' | 'none' }> = ({ items, language, tone }) => (
  <ul className="goals-extra">
    {items.map((item) => (
      <li key={item.id} className={`goals-extra-item is-${tone}`}>
        <span className="goals-seat-mark" aria-hidden="true" />
        <div>
          <strong>{item.role[language]}</strong>
          <span>{item.text[language]}</span>
        </div>
      </li>
    ))}
  </ul>
);

export const GoalsPage: React.FC<{
  homeHref: string;
  baseUrl: string;
  language: Language;
  setLanguage: React.Dispatch<React.SetStateAction<Language>>;
  themePreference: ThemePreference;
  theme: Theme;
  setThemePreference: React.Dispatch<React.SetStateAction<ThemePreference>>;
}> = ({ homeHref, baseUrl, language, setLanguage, themePreference, theme, setThemePreference }) => {
  const isZh = language === 'zh';
  const href = (path: string) => joinBasePath(baseUrl, path.replace(/^\//, ''));
  const { board, already, missing, done, keep, next } = GOALS_PAGE;

  return (
    <div className="page-shell about-page goals-page min-h-screen">
      <div className="about-topbar">
        <a href={homeHref} className="about-back-link inline-flex items-center gap-2 text-sm font-medium">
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

      <main className="about-main">
        <header className="about-hero">
          <p className="about-kicker">{GOALS_PAGE.kicker[language]}</p>
          <h1 className="about-title">{GOALS_PAGE.title[language]}</h1>
          <p className="about-lede">{GOALS_PAGE.lede[language]}</p>
        </header>

        <section className="about-section" aria-labelledby="goals-board">
          <p className="about-label">{board.label[language]}</p>
          <h2 id="goals-board">{board.title[language]}</h2>
          <SeatBoard language={language} href={href} />
        </section>

        <section className="about-section" aria-labelledby="goals-already">
          <p className="about-label">{already.label[language]}</p>
          <h2 id="goals-already">{already.title[language]}</h2>
          <p className="about-paragraph">{already.intro[language]}</p>
          <ExtraList items={GOAL_ALREADY} language={language} tone="running" />
        </section>

        <section className="about-section" aria-labelledby="goals-missing">
          <p className="about-label">{missing.label[language]}</p>
          <h2 id="goals-missing">{missing.title[language]}</h2>
          <p className="about-paragraph">{missing.intro[language]}</p>
          <ExtraList items={GOAL_MISSING} language={language} tone="none" />
        </section>

        {[done, keep].map((block, blockIndex) => (
          <section key={block.label.en} className="about-section" aria-labelledby={`goals-rules-${blockIndex}`}>
            <p className="about-label">{block.label[language]}</p>
            <h2 id={`goals-rules-${blockIndex}`}>{block.title[language]}</h2>
            <ol className="goals-rules">
              {block.items.map((item, index) => (
                <li key={item.en}><span aria-hidden="true">{index + 1}</span>{item[language]}</li>
              ))}
            </ol>
          </section>
        ))}

        <section className="about-section about-closing" aria-labelledby="goals-next">
          <p className="about-label">{next.label[language]}</p>
          <h2 id="goals-next">{next.title[language]}</h2>
          <p className="about-paragraph">{next.body[language]}</p>
        </section>
      </main>
    </div>
  );
};
