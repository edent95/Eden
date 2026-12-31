// Notes 旁边那条片子的校验（规矩在 docs/notes-film.md）：登记过、文件在、每一节正好一段。
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from '../harness/lib.mjs';

export async function checkFilm(payload, relative) {
  const film = payload.film;
  const file = path.join(root, 'components/story-film', `${film}.js`);
  if (typeof film !== 'string' || !/^[a-z0-9-]+$/.test(film) || !existsSync(file)) return [`${relative} film "${film}" has no components/story-film/${film}.js`];
  const { CHAPTERS } = await import(pathToFileURL(file).href);
  const want = (payload.sections ?? []).length;
  if (!Array.isArray(CHAPTERS) || CHAPTERS.length !== want) return [`${relative} film "${film}" needs exactly one chapter per section (has ${CHAPTERS?.length}, sections ${want})`];
  return CHAPTERS.flatMap((chapter, index) => (chapter.dur > 0 && typeof chapter.draw === 'function' && chapter.label?.en && chapter.label?.zh ? [] : [`${relative} film chapter ${index + 1} needs dur, draw and a bilingual label`]));
}

// 文章开头的短片:文件在、登记过,有长度、封面那一秒和画法。
export async function checkLeadFilm(payload, relative) {
  const film = payload.leadFilm;
  const file = path.join(root, 'components/lead-film', `${film}.js`);
  if (typeof film !== 'string' || !/^[a-z0-9-]+$/.test(film) || !existsSync(file)) return [`${relative} leadFilm "${film}" has no components/lead-film/${film}.js`];
  if (!readFileSync(path.join(root, 'components/lead-film/index.ts'), 'utf8').includes(`'${film}':`)) return [`${relative} leadFilm "${film}" is not registered in components/lead-film/index.ts`];
  const { DUR, STILL, createLeadFilm } = await import(pathToFileURL(file).href);
  const ok = DUR > 0 && STILL >= 0 && STILL <= DUR && typeof createLeadFilm === 'function';
  return ok ? [] : [`${relative} leadFilm "${film}" needs DUR, STILL and createLeadFilm`];
}
