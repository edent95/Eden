// Notes 旁边那条片子的校验（规矩在 docs/notes-film.md）：登记过、文件在、每一节正好一段。
import { existsSync } from 'node:fs';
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
