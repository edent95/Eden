import assert from 'node:assert/strict';
import test from 'node:test';
import { siteEssayNotes } from '../../generated/content.ts';
import { checkFilm } from '../../scripts/wiki/film-check.mjs';

const withFilm = siteEssayNotes.filter((note) => note.film);

test('every note with a film has one chapter per section', async () => {
  assert.ok(withFilm.length > 0);
  for (const note of withFilm) assert.deepEqual(await checkFilm(note, note.slug), []);
});

test('a film that does not match the sections is rejected', async () => {
  const note = structuredClone(withFilm[0]);
  note.sections.pop();
  assert.match((await checkFilm(note, 'x'))[0], /one chapter per section/);
  assert.match((await checkFilm({ ...note, film: 'no-such-film' }, 'x'))[0], /has no components/);
});
