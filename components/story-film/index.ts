// 哪几篇 Notes 配了「跟着字走的画面」。键是 essay 的 story.film；加一篇就加一行，页面读到那一篇才载入它的文件。
type StoryFilm = {
  index: number;
  held: boolean;
  go(n: number): void;
  step(dt: number): void;
  paint(width: number, height: number): void;
};
type StoryFilmModule = {
  BEATS: Array<{ at: string }>;
  createFilm(g: CanvasRenderingContext2D, options?: { still?: boolean }): StoryFilm;
};

export const STORY_FILMS: Record<string, () => Promise<StoryFilmModule>> = {
  'mbi-case': () => import('./mbi-case.js') as Promise<StoryFilmModule>,
};

/** 每一刻落在第几段：at 是中文稿里只出现一次的几个字。找不到的那一刻跟着上一刻。 */
export function beatParagraphs(beats: Array<{ at: string }>, zhParagraphs: string[]): number[] {
  let last = 0;
  return beats.map((beat) => {
    const found = zhParagraphs.findIndex((text) => text.includes(beat.at));
    if (found >= 0) last = found;
    return last;
  });
}
