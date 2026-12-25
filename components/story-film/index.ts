// 哪几篇 Notes 旁边配了片子。键是 essay 的 film；加一篇就加一行，页面读到那一篇才载入它的文件。
type Flow = {
  index: number;
  ink: string;
  go(n: number): void;
  step(dt: number): void;
  paint(width: number, height: number): void;
};
export type NotesFilmModule = {
  CHAPTERS: Array<{ dur: number; label: Record<'en' | 'zh', string> }>;
  createFilm(g: CanvasRenderingContext2D, options?: { still?: boolean; ink?: string }): Flow;
};
const film = (load: () => Promise<unknown>) => load as () => Promise<NotesFilmModule>;

export const NOTES_FILMS: Record<string, () => Promise<NotesFilmModule>> = {
  'mbi-case': film(() => import('./mbi-case.js')),
  'carrian-case': film(() => import('./carrian-case.js')),
  'modern-finance-ponzi': film(() => import('./modern-finance-ponzi.js')),
  'korea-2026-crash': film(() => import('./korea-2026-crash.js')),
  'what-is-wealth': film(() => import('./what-is-wealth.js')),
  'conway-game-of-life-patterns-explained': film(() => import('./conway-game-of-life-patterns-explained.js')),
  'judgment-is-not-more-information': film(() => import('./judgment-is-not-more-information.js')),
  'elementary-cellular-automata-256-rules': film(() => import('./elementary-cellular-automata-256-rules.js')),
  'human-nature-is-a-design-condition': film(() => import('./human-nature-is-a-design-condition.js')),
  'elementary-cellular-automata-rule-30-complexity': film(() => import('./elementary-cellular-automata-rule-30-complexity.js')),
  'turn-chaos-into-systems': film(() => import('./turn-chaos-into-systems.js')),
  'systems-thinking-for-solo-founders': film(() => import('./systems-thinking-for-solo-founders.js')),
  'win-before-you-fight': film(() => import('./win-before-you-fight.js')),
  'no-great-men-needed': film(() => import('./no-great-men-needed.js')),
  'bible-israel-us-evidence-map': film(() => import('./bible-israel-us-evidence-map.js')),
  'iraq-war-evidence-map': film(() => import('./iraq-war-evidence-map.js')),
  'refugee-statelessness-evidence-map': film(() => import('./refugee-statelessness-evidence-map.js')),
  'rohingya-malaysia-statelessness': film(() => import('./rohingya-malaysia-statelessness.js')),
  'penneys-game-probability-intuition': film(() => import('./penneys-game-probability-intuition.js')),
};
