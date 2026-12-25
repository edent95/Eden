// Notes 故事版的校验（规矩在 docs/notes-told-story.md）：
// 引号里的话必须原样出现在这篇文章自己的正文或参考资料里（不许替真人编台词）；中英一幕对一幕、一段对一段；
// 画面的每一刻都要在中文稿里找得到、只出现一次、按先后排。
import { existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from '../harness/lib.mjs';

const plain = (text) => text.replace(/==/g, '').replace(/\[\[note:[^\]|]+\|([^\]]+)\]\]/g, '$1').replace(/\[\[[^\]]+\]\]/g, '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"');

/** 文章里除故事版以外的全部文字：引语只能从这里来 */
export function essayCorpus(payload, language) {
  const out = [payload.title?.[language], payload.summary?.[language], payload.thesis?.[language], payload.referencesNote?.[language]];
  for (const section of payload.sections ?? []) out.push(section.title?.[language], ...(section.paragraphs?.[language] ?? []));
  for (const ref of payload.references ?? []) out.push(ref.label?.[language]);
  return plain(out.filter(Boolean).join('\n')).toLowerCase();
}

export function storyQuotes(text, language) {
  const found = language === 'zh' ? text.match(/「[^」]*」/g) : text.match(/“[^”]*”/g);
  return (found ?? []).map((quote) => quote.slice(1, -1));
}

export function checkStoryText(payload, relative) {
  const problems = [];
  const scenes = payload.story?.scenes;
  if (!Array.isArray(scenes) || scenes.length === 0) return [`${relative} story needs at least one scene`];
  scenes.forEach((scene, index) => {
    const at = `${relative} story.scenes[${index}]`;
    if (!scene.title?.en || !scene.title?.zh) problems.push(`${at} title must be bilingual`);
    const en = scene.paras?.en ?? [], zh = scene.paras?.zh ?? [];
    if (en.length === 0 || en.length !== zh.length) problems.push(`${at} needs the same number of en and zh paragraphs (en ${en.length}, zh ${zh.length})`);
    for (const [language, paras] of [['en', en], ['zh', zh]]) {
      const corpus = essayCorpus(payload, language);
      for (const text of paras) {
        if (/—|--/.test(text)) problems.push(`${at} ${language} has a dash: ${text.slice(0, 40)}`);
        if (language === 'en' && /"/.test(text)) problems.push(`${at} en uses straight quotes: ${text.slice(0, 40)}`);
        if (language === 'zh' && /[“”"]/.test(text)) problems.push(`${at} zh must quote with 「」: ${text.slice(0, 40)}`);
        for (const quote of storyQuotes(text, language)) {
          const needle = plain(quote).toLowerCase().replace(/[,.，。]+$/, '');
          if (!corpus.includes(needle)) problems.push(`${at} quotes words that are not in the essay or its references: ${quote}`);
        }
      }
    }
  });
  return problems;
}

export async function checkStory(payload, relative) {
  const problems = checkStoryText(payload, relative);
  const film = payload.story?.film;
  if (film === undefined) return problems;
  const file = path.join(root, 'components/story-film', `${film}.js`);
  if (!/^[a-z0-9-]+$/.test(film) || !existsSync(file)) return [...problems, `${relative} story.film "${film}" has no components/story-film/${film}.js`];
  const { BEATS } = await import(pathToFileURL(file).href);
  const zh = (payload.story.scenes ?? []).flatMap((scene) => scene.paras?.zh ?? []);
  let last = -1;
  for (const beat of BEATS) {
    const hits = zh.map((text, index) => (text.includes(beat.at) ? index : -1)).filter((index) => index >= 0);
    if (hits.length !== 1 || zh[hits[0]].split(beat.at).length !== 2) { problems.push(`${relative} film beat "${beat.at}" must appear exactly once in the zh story (found ${hits.length})`); continue; }
    if (hits[0] <= last) problems.push(`${relative} film beat "${beat.at}" is out of order or shares a paragraph with the previous beat`);
    last = hits[0];
  }
  return problems;
}
