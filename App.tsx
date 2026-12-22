/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { motion } from 'framer-motion';
import { applyPageSeo } from './seo';
import {
  asiaIgamingUrl,
  localizedCanonicalRoutePath,
  movedRouteUrl,
  routeSeoForPath,
  stripLocaleFromRoutePath,
} from './seo-routes';
import { 
  Linkedin, 
  UserRound
} from 'lucide-react';

import { siteEssayNotes, wikiEntries } from './generated/content';
import { HeaderControls, joinBasePath, resolveAssetPath, type Language, type Theme, type ThemePreference } from './app/shared';
import { useSiteKaleido } from './app/kaleido-routes';
import NotFoundPage from './pages/NotFoundPage';
import MovedPage from './pages/MovedPage';
import IconPromptsPage from './pages/IconPromptsPage';
import {
  DrRacingFullPage,
  ETReportHubFullPage,
  ETReportHubSalesPage,
  JijuPetFullPage,
  LifeOsFullPage,
  PokerFullPage,
  PukimonFullPage,
} from './pages/ProductPages';
import { GuestTopicsPage, NotesPage, SiteEssayNotePage, WikiPage } from './pages/ContentPages';
import { CellularAutomataLabFullPage, ConwayGameOfLifeFullPage } from './pages/ConwayPages';
import { FilmGalleryFullPage } from './pages/FilmGalleryPage';
import { BrandGuideFullPage } from './pages/BrandGuidePage';
import { ArchivedWorkPage, ProjectCssGalleryPage } from './pages/ArchiveAndGalleryPages';
import { archivedWorks } from './app/archive';
import { JijuRevampFullPage } from './pages/JijuRevampPage';
import { LifeFullPage } from './pages/LifePage';
import { AboutPage } from './pages/AboutPage';
import { GoalsPage } from './pages/GoalsPage';
import { MemePage } from './pages/MemePage';
import { RiskTerminalPage } from './pages/RiskTerminalPage';
import { Door80Page } from './pages/Door80Page';
import { ScripturePage } from './pages/ScripturePage';
import { ProjectHomePage } from './pages/ProjectHomePage';
import { DelayedAboutProfileVideo, HomeCollage } from './app/home-collage';
import { IGAMING_CASES as igamingCases } from './components/igaming-cases-content';


const PenneysGamePage = React.lazy(() => import('./components/PenneysGamePage'));
const MiyaPrivacyPage = React.lazy(() => import('./components/MiyaPrivacyPage'));
const MiyaBrandPage = React.lazy(() => import('./components/MiyaBrandPage'));
const IGamingHubPage = React.lazy(() => import('./components/IGamingHubPage'));
const IGamingCasesPage = React.lazy(() => import('./components/IGamingCasesPage'));
const IGamingResumePage = React.lazy(() => import('./components/IGamingResumePage'));
const ArzumyAdvisorPage = React.lazy(() => import('./pages/ArzumyAdvisorPage'));
const InkfindPlanPage = React.lazy(() => import('./pages/InkfindPlanPage'));
const SocialVideoProposalPage = React.lazy(() => import('./pages/SocialVideoProposalPage'));
const JijuAutopilotPage = React.lazy(() => import('./pages/JijuAutopilotPage'));
const IGamingAutopilotPage = React.lazy(() => import('./pages/IGamingAutopilotPage'));

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const normalizePath = (value: string) => {
  if (!value) return '/';
  const trimmed = value.replace(/\/+$/, '');
  return trimmed || '/';
};

const LANGUAGE_STORAGE_KEY = 'eden-portfolio-language';
const THEME_STORAGE_KEY = 'eden-portfolio-theme';
const AUTO_THEME_DAY_START_HOUR = 7;
const AUTO_THEME_NIGHT_START_HOUR = 19;

const readStoredLanguage = (): Language | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw === 'en' || raw === 'zh') return raw;
  } catch {
    // ignore (private mode, storage disabled, etc.)
  }
  return null;
};

const readUrlLanguage = (): Language | null => {
  if (typeof window === 'undefined') return null;
  return /(?:^|\/)zh(?:\/|$)/.test(window.location.pathname) ? 'zh' : null;
};

const resolveThemeFromLocalTime = (date = new Date()): Theme => {
  const hour = date.getHours();
  return hour >= AUTO_THEME_DAY_START_HOUR && hour < AUTO_THEME_NIGHT_START_HOUR ? 'light' : 'dark';
};

const readStoredThemePreference = (): ThemePreference => {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'auto' || raw === 'light' || raw === 'dark') return raw;
  } catch {
    // ignore (private mode, storage disabled, etc.)
  }
  return 'auto';
};

type ActiveBuildSkill = {
  label: string;
  kind: 'hard' | 'soft';
};

// Split an essay paragraph on inline tokens and render each one:
//   [[n]]                     → a superscript citation that jumps to reference n
//                               (and carries an id so the reference can link back).
//   [[note:slug|display]]     → an internal link to another note (/notes/<slug>).
// Plain text segments are returned unchanged.
const App: React.FC = () => {
  const [language, setLanguageState] = React.useState<Language>(() => readUrlLanguage() ?? readStoredLanguage() ?? 'en');
  const [themePreference, setThemePreference] = React.useState<ThemePreference>(() => readStoredThemePreference());
  const [autoTheme, setAutoTheme] = React.useState<Theme>(() => resolveThemeFromLocalTime());

  React.useEffect(() => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  React.useEffect(() => {
    if (themePreference !== 'auto') return;
    const updateAutoTheme = () => setAutoTheme(resolveThemeFromLocalTime());
    updateAutoTheme();
    const intervalId = window.setInterval(updateAutoTheme, 60_000);
    const handleVisibilityChange = () => {
      if (!document.hidden) updateAutoTheme();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [themePreference]);

  const theme = themePreference === 'auto' ? autoTheme : themePreference;

  React.useEffect(() => {
    const root = window.document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themePreference);
    } catch {
      // ignore
    }
  }, [theme, themePreference]);

  const isZh = language === 'zh';
  const baseUrl = import.meta.env.BASE_URL || '/';
  const setLanguage = React.useCallback<React.Dispatch<React.SetStateAction<Language>>>((nextValue) => {
    const nextLanguage = typeof nextValue === 'function' ? nextValue(language) : nextValue;
    setLanguageState(nextLanguage);
    const basePath = normalizePath(baseUrl);
    const current = normalizePath(window.location.pathname);
    const relative = basePath !== '/' && current.startsWith(basePath)
      ? normalizePath(current.slice(basePath.length))
      : current;
    const logical = stripLocaleFromRoutePath(relative).path;
    const localized = localizedCanonicalRoutePath(logical, nextLanguage);
    const destination = basePath === '/' ? localized : `${basePath}${localized}`;
    window.location.assign(`${destination}${window.location.search}${window.location.hash}`);
  }, [baseUrl, language]);
  const homeHref = joinBasePath(baseUrl, '');
  const fullPageHref = joinBasePath(baseUrl, 'jiju-pet');
  const projectsHref = homeHref;
  const etReportHubHref = joinBasePath(baseUrl, 'etreporthub');
  const drRacingHref = joinBasePath(baseUrl, 'dr-racing');
  const pokerHref = joinBasePath(baseUrl, 'poker');
  const filmGalleryHref = joinBasePath(baseUrl, 'film-gallery');
  const notesHref = joinBasePath(baseUrl, 'notes');
  const aboutHref = joinBasePath(baseUrl, 'about');
  const lifeHref = joinBasePath(baseUrl, 'life');
  const brandGuideHref = joinBasePath(baseUrl, 'brand-guide');
  const topicsHref = joinBasePath(baseUrl, 'topics');
  const conwayHref = joinBasePath(baseUrl, 'conways-game-of-life');
  const penneyHref = joinBasePath(baseUrl, 'penneys-game');
  const projectHomeHref = joinBasePath(baseUrl, 'project');
  const miyaHref = joinBasePath(baseUrl, 'project/miya');
  const lifeOsHref = joinBasePath(baseUrl, 'life-os');
  const door80Href = joinBasePath(baseUrl, 'door-80');
  const scriptureHref = joinBasePath(baseUrl, 'scripture');
  const igamingHref = joinBasePath(baseUrl, 'igaming');
  // The full guide moved to Asia iGaming (2026-11-25): pages that stayed link to it with an absolute URL.
  const igamingFullHref = asiaIgamingUrl('/guide/', language);
  const igamingCasesHref = joinBasePath(baseUrl, 'igaming/cases');
  const cellularAutomataLabHref = joinBasePath(baseUrl, 'cellular-automata-lab');
  const homeSystemFiles: Array<{
    title: string;
    copy: string;
    href: string;
    cta: string;
    visual?: 'jiju' | 'poker' | 'etreporthub' | 'crm';
  }> = isZh
    ? [
        {
          title: 'Jiju Knowledge System',
          copy: '把地点、场景和真实出门经验整理成可查询的本地发现系统。',
          href: fullPageHref,
          cta: '看 Jiju 复盘',
          visual: 'jiju',
        },
        {
          title: 'Friday Poker Club',
          copy: '给熟人局使用的浏览器牌桌，处理房间、邀请、买入和游戏流程。',
          href: pokerHref,
          cta: '看 Poker Club',
          visual: 'poker',
        },
        {
          title: 'ETReportHub',
          copy: '把每日 Excel、会员、渠道和趋势变成可复盘的运营数据层。',
          href: etReportHubHref,
          cta: '看 ETReportHub',
          visual: 'etreporthub',
        },
      ]
    : [
        {
          title: 'Jiju Knowledge System',
          copy: 'A local discovery system that turns places, scenes, and real outings into usable knowledge.',
          href: fullPageHref,
          cta: 'Read Jiju review',
          visual: 'jiju',
        },
        {
          title: 'Friday Poker Club',
          copy: 'A browser poker table for private games, with rooms, invites, buy-ins, and game flow.',
          href: pokerHref,
          cta: 'Open Poker Club',
          visual: 'poker',
        },
        {
          title: 'ETReportHub',
          copy: 'A daily-report data layer for Excel, members, channels, trends, and reviewable operations.',
          href: etReportHubHref,
          cta: 'Open ETReportHub',
          visual: 'etreporthub',
        },
      ];
  const homeInterestLinks: Array<{ title: string; href: string; visual?: 'bagua-mirror' | 'gramophone' | 'conway-magic-circle' | 'archive-evolution' }> = isZh
    ? [
        { title: 'Film Gallery', href: filmGalleryHref, visual: 'gramophone' },
        { title: 'Topic Board', href: topicsHref, visual: 'archive-evolution' },
        { title: 'Pattern Archive', href: 'https://edent95.github.io/8g/', visual: 'bagua-mirror' },
        { title: "Conway's Game of Life", href: conwayHref, visual: 'conway-magic-circle' },
      ]
    : [
        { title: 'Film Gallery', href: filmGalleryHref, visual: 'gramophone' },
        { title: 'Topic Board', href: topicsHref, visual: 'archive-evolution' },
        { title: 'Pattern Archive', href: 'https://edent95.github.io/8g/', visual: 'bagua-mirror' },
        { title: "Conway's Game of Life", href: conwayHref, visual: 'conway-magic-circle' },
      ];
  const currentPath = typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/';
  const normalizedBase = normalizePath(baseUrl);
  const pathWithOptionalLocale =
    normalizedBase !== '/' && currentPath.startsWith(normalizedBase)
      ? normalizePath(currentPath.slice(normalizedBase.length))
      : currentPath;
  const pathWithoutBase = stripLocaleFromRoutePath(pathWithOptionalLocale).path;

  React.useEffect(() => {
    if (pathWithoutBase !== '/analog-tech') return;
    const nextPath = joinBasePath(baseUrl, 'film-gallery');
    window.history.replaceState(
      window.history.state,
      '',
      `${nextPath}${window.location.search}${window.location.hash}`,
    );
  }, [baseUrl, pathWithoutBase]);

  React.useEffect(() => {
    if (pathWithoutBase !== '/daja') return;
    // 保留语言：/zh/daja → /zh/pukimon/，/daja → /pukimon/
    const { language: urlLanguage } = stripLocaleFromRoutePath(pathWithOptionalLocale);
    const localized = localizedCanonicalRoutePath('/pukimon', urlLanguage);
    const nextPath = normalizedBase === '/' ? localized : `${normalizedBase}${localized}`;
    window.history.replaceState(
      window.history.state,
      '',
      `${nextPath}${window.location.search}${window.location.hash}`,
    );
  }, [normalizedBase, pathWithOptionalLocale, pathWithoutBase]);

  const isJijuPetFullPage = pathWithoutBase === '/jiju-pet';
  const isJijuAutopilotPage = pathWithoutBase === '/jiju-autopilot';
  const isIGamingAutopilotPage = pathWithoutBase === '/igaming-ai';
  const isJijuRevampFullPage = pathWithoutBase === '/jiju-revamp';
  const isProjectCssGalleryPage = pathWithoutBase === '/project-css';
  const isETReportHubFullPage = pathWithoutBase === '/etreporthub';
  const isETReportHubSalesPage = pathWithoutBase === '/etreporthub-sales';
  const isDrRacingFullPage = pathWithoutBase === '/dr-racing';
  const isPokerFullPage = pathWithoutBase === '/poker';
  const wikiSlug = pathWithoutBase.startsWith('/wiki/')
    ? pathWithoutBase.replace('/wiki/', '')
    : '';
  const activeWikiEntry = wikiEntries.find((item) => item.slug === wikiSlug);
  const isWikiPage = pathWithoutBase === '/wiki' || Boolean(activeWikiEntry);
  const isFilmGalleryFullPage = pathWithoutBase === '/film-gallery' || pathWithoutBase === '/analog-tech';
  const siteEssaySlug = pathWithoutBase.startsWith('/notes/') ? pathWithoutBase.replace('/notes/', '') : '';
  const activeSiteEssay = siteEssayNotes.find((note) => note.slug === siteEssaySlug);
  const isNotesPage = pathWithoutBase === '/notes';
  const isLifeOsFullPage = pathWithoutBase === '/life-os';
  // 旧的 /daja（Pukimon 公开版的独立页）并进了 /pukimon：照样渲染 /pukimon，上面的 effect 把网址换过去
  const isPukimonFullPage = pathWithoutBase === '/pukimon' || pathWithoutBase === '/daja';
  const isScripturePage = pathWithoutBase === '/scripture';
  const isDoor80Page = pathWithoutBase === '/door-80';
  const isLifeFullPage = pathWithoutBase === '/life';
  const isBrandGuideFullPage = pathWithoutBase === '/brand-guide';
  const isAboutPage = pathWithoutBase === '/about';
  const isGoalsPage = pathWithoutBase === '/goals';
  const isMemePage = pathWithoutBase === '/meme';
  const isRiskTerminalPage = pathWithoutBase === '/4d-risk-terminal';
  const isTopicsFullPage = pathWithoutBase === '/topics';
  const isConwayGameOfLifeFullPage = pathWithoutBase === '/conways-game-of-life';
  const isPenneysGamePage = pathWithoutBase === '/penneys-game';
  const isCellularAutomataLabFullPage = pathWithoutBase === '/cellular-automata-lab';
  const isProjectHomePage = pathWithoutBase === '/project';
  const isMiyaPrivacyPage = pathWithoutBase === '/project/miya';
  const isMiyaBrandPage = pathWithoutBase === '/project/miya/brand';
  const isIGamingPage = pathWithoutBase === '/igaming';
  const isIGamingCasesPage = pathWithoutBase === '/igaming/cases';
  const isIGamingResumePage = pathWithoutBase === '/igaming/resume';
  const isArzumyAdvisorPage = pathWithoutBase === '/for/arzumy';
  const isSocialVideoProposalPage = pathWithoutBase === '/for/social-video';
  const isInkfindPlanPage = pathWithoutBase === '/for/inkfind';
  // Moved to Asia iGaming (2026-11-25). One literal per path: the route harness reads these, it does
  // not resolve the `movedTo` entries in seo-routes.ts. `index.tsx` already called
  // `location.replace()` before this renders; MovedPage is only the visible fallback link.
  const isMovedToAsiaIGaming =
    pathWithoutBase === '/igaming/full' ||
    pathWithoutBase === '/igaming/atlas' ||
    pathWithoutBase === '/igaming/ggr-vs-ngr' ||
    pathWithoutBase === '/igaming/provider-promotions' ||
    pathWithoutBase === '/igaming/promotion-launch-checklist' ||
    pathWithoutBase === '/igaming/crm-player-lifecycle' ||
    pathWithoutBase === '/igaming/marketing-report-beyond-cpa' ||
    pathWithoutBase === '/igaming/rtp-explained' ||
    pathWithoutBase === '/igaming/wagering-requirements';
  const movedTargetUrl = isMovedToAsiaIGaming
    ? movedRouteUrl(routeSeoForPath(pathWithoutBase), stripLocaleFromRoutePath(pathWithOptionalLocale).language)
    : undefined;
  const igamingCaseSlug = pathWithoutBase.startsWith('/igaming/cases/')
    ? pathWithoutBase.replace('/igaming/cases/', '')
    : '';
  const activeIGamingCase = igamingCases.find((item) => item.slug === igamingCaseSlug);
  const isIconPromptsPage = pathWithoutBase === '/icon-prompts';
  const archivedWorkSlug = pathWithoutBase.startsWith('/archive/')
    ? pathWithoutBase.replace('/archive/', '')
    : '';
  const activeArchivedWork = archivedWorks.find((item) => item.slug === archivedWorkSlug);
  const seoPath = pathWithoutBase === '/analog-tech'
    ? '/film-gallery'
    : pathWithoutBase === '/daja' ? '/pukimon' : pathWithoutBase;
  const isHomePath = pathWithoutBase === '' || pathWithoutBase === '/';

  React.useEffect(() => {
    applyPageSeo(seoPath, language, activeArchivedWork);
  }, [seoPath, language, activeArchivedWork]);

  // Site-wide kaleidoscope skeleton: the page's own math emblem, grid, grain and blended menu.
  useSiteKaleido(pathWithoutBase, theme);

  if (isJijuPetFullPage) {
    return (
      <JijuPetFullPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isIGamingAutopilotPage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <IGamingAutopilotPage
          homeHref={homeHref}
          baseUrl={baseUrl}
          language={language}
          setLanguage={setLanguage}
          themePreference={themePreference}
          theme={theme}
          setThemePreference={setThemePreference}
        />
      </React.Suspense>
    );
  }

  if (isJijuAutopilotPage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <JijuAutopilotPage
          homeHref={homeHref}
          baseUrl={baseUrl}
          language={language}
          setLanguage={setLanguage}
          themePreference={themePreference}
          theme={theme}
          setThemePreference={setThemePreference}
        />
      </React.Suspense>
    );
  }

  if (isJijuRevampFullPage) {
    return (
      <JijuRevampFullPage
        homeHref={homeHref}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }


  if (isProjectCssGalleryPage) {
    return (
      <ProjectCssGalleryPage
        homeHref={homeHref}
        projectsHref={projectsHref}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isETReportHubFullPage) {
    return (
      <ETReportHubFullPage
        homeHref={homeHref}
        projectsHref={projectsHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isETReportHubSalesPage) {
    return (
      <ETReportHubSalesPage
        homeHref={homeHref}
        projectsHref={projectsHref}
        productHref={etReportHubHref}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isDrRacingFullPage) {
    return (
      <DrRacingFullPage
        homeHref={homeHref}
        projectsHref={projectsHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isPokerFullPage) {
    return (
      <PokerFullPage
        homeHref={homeHref}
        projectsHref={projectsHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isWikiPage) {
    return (
      <WikiPage
        entry={activeWikiEntry}
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }


  if (isFilmGalleryFullPage) {
    return (
      <FilmGalleryFullPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (activeSiteEssay) {
    return (
      <SiteEssayNotePage
        note={activeSiteEssay}
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isNotesPage) {
    return (
      <NotesPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isLifeFullPage) {
    return (
      <LifeFullPage
        homeHref={homeHref}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isLifeOsFullPage) {
    return (
      <LifeOsFullPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isScripturePage) {
    return (
      <ScripturePage
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isDoor80Page) {
    return (
      <Door80Page
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isPukimonFullPage) {
    return (
      <PukimonFullPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isGoalsPage) {
    return (
      <GoalsPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isAboutPage) {
    return (
      <AboutPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isMemePage) {
    return (
      <MemePage
        homeHref={homeHref}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isRiskTerminalPage) {
    return (
      <RiskTerminalPage
        homeHref={homeHref}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isBrandGuideFullPage) {
    return (
      <BrandGuideFullPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isTopicsFullPage) {
    return (
      <GuestTopicsPage
        homeHref={homeHref}
        projectsHref={projectsHref}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }


  if (isPenneysGamePage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <PenneysGamePage
          isZh={isZh}
          homeHref={homeHref}
          conwayHref={conwayHref}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
              compactThemeOnSelection
              compactLanguageOnSelection
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isConwayGameOfLifeFullPage) {
    return (
      <ConwayGameOfLifeFullPage
        homeHref={homeHref}
        labHref={cellularAutomataLabHref}
        patternsEssayHref={joinBasePath(baseUrl, 'notes/conway-game-of-life-patterns-explained')}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isCellularAutomataLabFullPage) {
    return (
      <CellularAutomataLabFullPage
        homeHref={homeHref}
        conwayHref={conwayHref}
        essayHrefs={{
          rule30: joinBasePath(baseUrl, 'notes/elementary-cellular-automata-rule-30-complexity'),
          rules256: joinBasePath(baseUrl, 'notes/elementary-cellular-automata-256-rules'),
        }}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (isProjectHomePage) {
    return (
      <ProjectHomePage
        homeHref={homeHref}
        jijuHref={fullPageHref}
        pokerHref={pokerHref}
        etReportHubHref={etReportHubHref}
        drRacingHref={drRacingHref}
        filmGalleryHref={filmGalleryHref}
        conwayHref={conwayHref}
        penneyHref={penneyHref}
        lifeOsHref={lifeOsHref}
        door80Href={door80Href}
        scriptureHref={scriptureHref}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (movedTargetUrl) {
    return <MovedPage language={language} targetUrl={movedTargetUrl} />;
  }

  if (isArzumyAdvisorPage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <ArzumyAdvisorPage
          language={language}
          jijuHref={fullPageHref}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isInkfindPlanPage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <InkfindPlanPage
          language={language}
          homeHref={homeHref}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isSocialVideoProposalPage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <SocialVideoProposalPage
          language={language}
          homeHref={homeHref}
          baseUrl={baseUrl}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isIGamingResumePage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <IGamingResumePage
          language={language}
          igamingHref={igamingHref}
          starterHref={asiaIgamingUrl('/', language)}
          fullHref={igamingFullHref}
          casesHref={igamingCasesHref}
          etReportHubHref={etReportHubHref}
          cvHref={joinBasePath(baseUrl, 'igaming/Eden-Tan-Resume.pdf')}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isIGamingCasesPage || activeIGamingCase) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <IGamingCasesPage
          language={language}
          caseSlug={activeIGamingCase?.slug}
          igamingHref={igamingHref}
          casesHref={igamingCasesHref}
          fullHref={igamingFullHref}
          etReportHubHref={etReportHubHref}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isIGamingPage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <IGamingHubPage
          language={language}
          homeHref={homeHref}
          casesHref={igamingCasesHref}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isMiyaBrandPage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <MiyaBrandPage
          language={language}
          baseUrl={baseUrl}
          privacyHref={miyaHref}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isMiyaPrivacyPage) {
    return (
      <React.Suspense fallback={<main className="min-h-screen" aria-busy="true" />}>
        <MiyaPrivacyPage
          language={language}
          projectsHref={projectHomeHref}
          controls={
            <HeaderControls
              language={language}
              setLanguage={setLanguage}
              themePreference={themePreference}
              theme={theme}
              setThemePreference={setThemePreference}
            />
          }
        />
      </React.Suspense>
    );
  }

  if (isIconPromptsPage) {
    return <IconPromptsPage homeHref={homeHref} />;
  }

  if (activeArchivedWork) {
    return (
      <ArchivedWorkPage
        homeHref={homeHref}
        baseUrl={baseUrl}
        work={activeArchivedWork}
        language={language}
        setLanguage={setLanguage}
        themePreference={themePreference}
        theme={theme}
        setThemePreference={setThemePreference}
      />
    );
  }

  if (!isHomePath && !routeSeoForPath(pathWithoutBase)) {
    return <NotFoundPage homeHref={homeHref} baseUrl={baseUrl} language={language} pathWithoutBase={pathWithoutBase} />;
  }

  return (
    <div className="page-shell eden-home">
      <nav className="eden-home-nav" aria-label="Primary navigation">
        <div className="eden-home-island eden-nav-inner">
          <a href={homeHref} className="eden-wordmark">Eden Tan</a>
          <div className="eden-nav-actions">
            <HeaderControls language={language} setLanguage={setLanguage} themePreference={themePreference} theme={theme} setThemePreference={setThemePreference} compactThemeOnSelection compactLanguageOnSelection />
          </div>
        </div>
      </nav>

      <main>
        <motion.section className="eden-hero eden-home-island" initial="initial" animate="animate" variants={staggerContainer}>
          <motion.p variants={fadeIn} className="eden-eyebrow">{isZh ? 'EDEN · 人、系统、PRODUCT' : 'EDEN · HUMAN SYSTEMS & PRODUCT'}</motion.p>
          <motion.h1 variants={fadeIn}>
            {isZh ? <span>一个有趣的蛋散</span> : <><span>Build systems</span><br /><span>from chaos.</span></>}
          </motion.h1>
          <motion.p variants={fadeIn} className="eden-hero-copy">
            {isZh ? '人很乱，现实更乱。我把它们做成能用的 product、data 和 AI 系统。' : 'I turn complex human behavior and messy realities into useful products, data, and AI systems.'}
          </motion.p>
          <motion.div variants={fadeIn} className="eden-hero-actions">
            <a className="eden-button" href={projectHomeHref}>{isZh ? '看看我做了什么' : 'Explore my work'}</a>
          </motion.div>
        </motion.section>

        <section className="eden-collage-section" id="work">
          <HomeCollage language={language} baseUrl={baseUrl} />
        </section>

        <section className="eden-about eden-home-island" id="about">
          <div className="eden-about-photo">
            <DelayedAboutProfileVideo
              baseUrl={baseUrl}
              label={isZh ? 'Eden 的漫画 Joker 变身短片' : "Eden's comic Joker transformation video"}
            />
          </div>
          <div className="eden-about-copy">
            <p className="eden-section-label">01 · About Eden</p>
            <h2>{isZh ? <>嗨，我是 Eden。</> : <>Hey, I’m Eden.</>}</h2>
            <div className="eden-about-body eden-about-body-compact">
              {isZh ? (
                <>
                  <p>别人收集知识，我收集 pattern。</p>
                  <p>AI、product growth、营销、心理学、哲学、符号系统，我都在看。我要找的是它们底下共用的那套结构。</p>
                  <p>很多事情不是复杂，是没人翻译清楚。我做的就是翻译：用软件、AI agent、文章，还有 Jiju 这样的 product，把零散的想法变成清楚的系统。</p>
                  <p>技术不是终点。它是一种语言，用来把现实讲得更准。</p>
                  <p>我做 framework，帮人看清楚自己、自己的生意，还有这个世界。</p>
                  <p className="eden-about-now"><strong>看得清系统，就改得了系统。看得清人，就搞人。</strong></p>
                  <p><a className="eden-about-more" href={aboutHref}>完整故事 ›</a></p>
                </>
              ) : (
                <>
                  <p>Most people collect knowledge. I collect patterns.</p>
                  <p>I explore AI, product growth, marketing, psychology, philosophy, and symbolic systems to find the structures they share.</p>
                  <p>I believe complexity is often a translation problem. My work turns scattered ideas into clear systems—through software, AI agents, essays, and products like Jiju.</p>
                  <p>Technology is not the destination. It is a language for expressing better models of reality.</p>
                  <p>I build frameworks that help people see themselves, their businesses, and the world more clearly.</p>
                  <p className="eden-about-now"><strong>Because once you can see the system, you can change it.</strong></p>
                  <p><a className="eden-about-more" href={aboutHref}>The full story ›</a></p>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="eden-footer"><div className="eden-home-island"><div><strong>EDEN</strong><p>{isZh ? '给人、产品和看不清的未来做系统。' : 'Building systems for people, products, and uncertain futures.'}</p></div><div className="eden-footer-links"><a href={aboutHref}>About</a><a href="mailto:d.tytern@gmail.com">Email</a><a href="https://www.linkedin.com/in/edentan95/" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://github.com/edent95" target="_blank" rel="noreferrer">GitHub</a><a href={notesHref}>Notes</a></div></div></footer>

    </div>
  );
};

export default App;
