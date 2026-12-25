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

export const NOTES_FILMS: Record<string, () => Promise<NotesFilmModule>> = {
  'mbi-case': () => import('./mbi-case.js') as unknown as Promise<NotesFilmModule>,
};
