import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { root } from '../harness/lib.mjs';

function parseMarkdown(file) {
  const source = readFileSync(file, 'utf8');
  const frontmatterMatch = source.match(/^---\n([\s\S]*?)\n---/);
  const payloadMatch = source.match(/```json\n([\s\S]*?)\n```/);
  if (!frontmatterMatch || !payloadMatch) {
    throw new Error(`${path.relative(root, file)} must contain frontmatter and one JSON payload block`);
  }
  const metadata = Object.fromEntries(
    frontmatterMatch[1].split('\n').filter(Boolean).map((line) => {
      const separator = line.indexOf(':');
      if (separator < 1) throw new Error(`${path.relative(root, file)} has invalid frontmatter: ${line}`);
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
    }),
  );
  const data = JSON.parse(payloadMatch[1]);
  // Content-driven freshness: the frontmatter carries the real publish/update dates,
  // and the compiler copies them onto the payload so JSON-LD and the sitemap can use them.
  for (const [key, field] of [['published', 'datePublished'], ['updated', 'dateModified']]) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(metadata[key] ?? '')) {
      throw new Error(`${path.relative(root, file)} frontmatter needs an ISO ${key}: date`);
    }
    data[field] = metadata[key];
  }
  return {
    file,
    metadata,
    data,
  };
}

function readCollection(directory) {
  const absolute = path.join(root, directory);
  return readdirSync(absolute)
    .filter((name) => name.endsWith('.md'))
    .map((name) => parseMarkdown(path.join(absolute, name)))
    .sort((left, right) => Number(left.metadata.order) - Number(right.metadata.order));
}

export function renderGeneratedContent() {
  const wiki = readCollection('wiki/pages').map((entry) => entry.data);
  const essays = readCollection('wiki/essays').map((entry) => entry.data);
  return `/* This file is generated from the Wiki Markdown sources by scripts/wiki/build.mjs. */
/* Edit the Markdown sources, then run npm run wiki:build. */

export type SiteEssayNoteData = {
  slug: string;
  title: Record<'en' | 'zh', string>;
  summary: Record<'en' | 'zh', string>;
  category: Record<'en' | 'zh', string>;
  thesis: Record<'en' | 'zh', string>;
  datePublished: string;
  dateModified: string;
  sources: string[];
  sections: Array<{
    title: Record<'en' | 'zh', string>;
    paragraphs: Record<'en' | 'zh', string[]>;
  }>;
  originalSource?: { url: string; label: Record<'en' | 'zh', string> };
  storySource?: { url: string; label: Record<'en' | 'zh', string> };
  cover?: 'book' | 'rivers' | 'coin-tower' | 'coin-spin' | 'chart-wall' | 'balance' | 'hourglass' | 'maze' | 'lens' | 'gears' | 'chess' | 'button' | 'vinyl' | 'chest' | 'bolt';
  storyboard?: Array<{ motif: 'mandelbrot' | 'spiral' | 'catenoid' | 'catenary' | 'penrose' | 'phyllotaxis' | 'lissajous'; kind: 'method' | 'fact' | 'overturned' | 'gap' | 'verdict' | 'idea' | 'example' | 'principle' | 'warning' | 'action'; beat: Record<'en' | 'zh', string> }>;
  story?: { film?: string; scenes: Array<{ title: Record<'en' | 'zh', string>; paras: Record<'en' | 'zh', string[]> }> };
  references?: Array<{ id: string; url: string; label: Record<'en' | 'zh', string> }>;
  referencesNote?: Record<'en' | 'zh', string>;
};

export const wikiEntries = ${JSON.stringify(wiki, null, 2)} as const;

export const siteEssayNotes: SiteEssayNoteData[] = ${JSON.stringify(essays, null, 2)};
`;
}

const outputPath = path.join(root, 'generated/content.ts');
const expected = renderGeneratedContent();
if (process.argv.includes('--check')) {
  const actual = readFileSync(outputPath, 'utf8');
  if (actual !== expected) {
    console.error('generated/content.ts is stale. Run npm run wiki:build and commit the result.');
    process.exit(1);
  }
  console.log('✓ generated/content.ts matches Wiki Markdown sources');
} else {
  mkdirSync(path.dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, expected, 'utf8');
  console.log('✓ generated/content.ts rebuilt from Wiki Markdown sources');
}
