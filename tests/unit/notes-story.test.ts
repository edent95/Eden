import assert from 'node:assert/strict';
import test from 'node:test';
import { siteEssayNotes } from '../../generated/content.ts';
import { checkStory, checkStoryText, storyQuotes } from '../../scripts/wiki/story-check.mjs';
import { beatParagraphs } from '../../components/story-film/index.ts';

const withStory = siteEssayNotes.filter((note) => note.story);

test('every note with a story passes the story check (quotes, parity, film anchors)', async () => {
  assert.ok(withStory.length > 0);
  for (const note of withStory) assert.deepEqual(await checkStory(note, note.slug), []);
});

test('a quote that is not in the essay is rejected', () => {
  const note = structuredClone(withStory[0]);
  note.story!.scenes[0].paras.zh[0] = '他说：「这句话文章里没有」。';
  note.story!.scenes[0].paras.en[0] = 'He said, “these words are not in the essay.”';
  const problems = checkStoryText(note, 'x');
  assert.equal(problems.filter((line: string) => line.includes('quotes words')).length, 2);
});

test('en and zh must have the same number of paragraphs per scene', () => {
  const note = structuredClone(withStory[0]);
  note.story!.scenes[1].paras.en.pop();
  assert.ok(checkStoryText(note, 'x').some((line: string) => line.includes('same number')));
});

test('quotes are read per language', () => {
  assert.deepEqual(storyQuotes('买一个「配套」，号称「只涨不跌」。', 'zh'), ['配套', '只涨不跌']);
  assert.deepEqual(storyQuotes('a “package.” It would “only go up.”', 'en'), ['package.', 'only go up.']);
});

test('beats map to paragraphs in order; a missing anchor stays on the previous paragraph', () => {
  assert.deepEqual(beatParagraphs([{ at: '甲' }, { at: '没有' }, { at: '丙' }], ['甲一', '乙二', '丙三']), [0, 0, 2]);
});
