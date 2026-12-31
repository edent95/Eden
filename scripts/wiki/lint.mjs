import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { exists, fail, pass, root } from '../harness/lib.mjs';
import { checkFilm, checkLeadFilm } from './film-check.mjs';

if (!exists('wiki')) {
  pass('Wiki Markdown scaffold is not active yet; hard-coded Wiki routes are covered by verify:routes');
  process.exit(0);
}

function markdownFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? markdownFiles(target) : entry.name.endsWith('.md') ? [target] : [];
  });
}

const files = markdownFiles(path.join(root, 'wiki'));
const ids = new Map();
const links = [];
const problems = [];

for (const file of files) {
  const source = readFileSync(file, 'utf8');
  const relative = path.relative(root, file);
  if (relative === 'wiki/index.md' || relative === 'wiki/log.md') continue;
  const frontmatter = source.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatter) {
    problems.push(`${relative} has no frontmatter`);
    continue;
  }
  const id = frontmatter[1].match(/^id:\s*([^\s]+)\s*$/m)?.[1];
  const type = frontmatter[1].match(/^type:\s*([^\s]+)\s*$/m)?.[1];
  const route = frontmatter[1].match(/^route:\s*([^\s]+)\s*$/m)?.[1];
  const order = frontmatter[1].match(/^order:\s*(\d+)\s*$/m)?.[1];
  if (!id) problems.push(`${relative} has no frontmatter id`);
  else if (ids.has(id)) problems.push(`${relative} duplicates id ${id} from ${ids.get(id)}`);
  else ids.set(id, relative);
  if (!['wiki', 'essay'].includes(type)) problems.push(`${relative} has invalid type ${type ?? '(missing)'}`);
  const expectedRoute = type === 'essay' ? `/notes/${id}` : `/wiki/${id}`;
  if (route !== expectedRoute) problems.push(`${relative} route must be ${expectedRoute}`);
  if (!order) problems.push(`${relative} has no numeric order`);
  const published = frontmatter[1].match(/^published:\s*(\S+)\s*$/m)?.[1];
  const updated = frontmatter[1].match(/^updated:\s*(\S+)\s*$/m)?.[1];
  const isoDate = /^\d{4}-\d{2}-\d{2}$/;
  if (!published || !isoDate.test(published)) problems.push(`${relative} needs an ISO published: date in frontmatter`);
  if (!updated || !isoDate.test(updated)) problems.push(`${relative} needs an ISO updated: date in frontmatter`);
  if (published && updated && updated < published) problems.push(`${relative} updated (${updated}) is earlier than published (${published})`);

  const payloadMatch = source.match(/```json\n([\s\S]*?)\n```/);
  if (!payloadMatch) {
    problems.push(`${relative} has no structured JSON payload`);
  } else {
    try {
      const payload = JSON.parse(payloadMatch[1]);
      if (payload.slug !== id) problems.push(`${relative} payload slug does not match ${id}`);
      for (const key of ['title', 'summary']) {
        if (!payload[key]?.en || !payload[key]?.zh) problems.push(`${relative} payload ${key} must be bilingual`);
      }
      const referenceIds = new Set((payload.references ?? []).map((reference) => String(reference.id)));
      const paragraphs = (payload.sections ?? []).flatMap((section) => [
        ...(section.paragraphs?.en ?? []),
        ...(section.paragraphs?.zh ?? []),
      ]).join('\n');
      // Notes format: ==key sentence== marks must open and close inside one paragraph.
      const allParagraphs = (payload.sections ?? []).flatMap((section) => [
        ...(section.paragraphs?.en ?? []), ...(section.paragraphs?.zh ?? []),
        ...(section.points?.en ?? []), ...(section.points?.zh ?? []),
      ]);
      for (const text of allParagraphs) {
        if (((text.match(/==/g) ?? []).length) % 2 !== 0) problems.push(`${relative} has an unclosed ==key sentence== mark: ${text.slice(0, 60)}`);
      }
      // Notes format: optional per-note cover scene.
      const covers = ['book', 'rivers', 'coin-tower', 'coin-spin', 'chart-wall', 'balance', 'hourglass', 'maze', 'lens', 'gears', 'chess', 'button', 'vinyl', 'chest', 'bolt'];
      if (payload.cover !== undefined && !covers.includes(payload.cover)) problems.push(`${relative} has unknown cover ${payload.cover} (known: ${covers.join(', ')})`);
      // Notes format: optional storyboard, one frame per section.
      if (payload.storyboard !== undefined) {
        const motifs = ['mandelbrot', 'spiral', 'catenoid', 'catenary', 'penrose', 'phyllotaxis', 'lissajous'];
        const kinds = ['method', 'fact', 'overturned', 'gap', 'verdict', 'idea', 'example', 'principle', 'warning', 'action'];
        if (!Array.isArray(payload.storyboard) || payload.storyboard.length !== (payload.sections ?? []).length) {
          problems.push(`${relative} storyboard must have exactly one frame per section`);
        } else {
          payload.storyboard.forEach((frame, index) => {
            if (!motifs.includes(frame.motif)) problems.push(`${relative} storyboard[${index}] has unknown motif ${frame.motif} (known: ${motifs.join(', ')})`);
            if (!kinds.includes(frame.kind)) problems.push(`${relative} storyboard[${index}] has unknown kind ${frame.kind}`);
            if (!frame.beat?.en || !frame.beat?.zh) problems.push(`${relative} storyboard[${index}] beat must be bilingual`);
          });
        }
      }
      // Notes film beside the essay (docs/notes-film.md).
      if (payload.film !== undefined) problems.push(...(await checkFilm(payload, relative)));
      if (payload.leadFilm !== undefined) problems.push(...(await checkLeadFilm(payload, relative)));
      for (const match of paragraphs.matchAll(/\[\[(\d+)\]\]/g)) {
        if (!referenceIds.has(match[1])) problems.push(`${relative} cites missing reference ${match[1]}`);
      }
      for (const match of paragraphs.matchAll(/\[\[note:([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
        links.push({ from: relative, target: match[1] });
      }
    } catch (error) {
      problems.push(`${relative} JSON payload is invalid: ${error.message}`);
    }
  }
}

for (const link of links) {
  if (!ids.has(link.target)) problems.push(`${link.from} links to missing note:${link.target}`);
}

if (problems.length > 0) fail('Wiki lint failed:', problems);
else pass(`${files.length} Wiki Markdown file(s) and ${links.length} internal link(s) are valid`);
