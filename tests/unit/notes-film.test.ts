import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { siteEssayNotes } from '../../generated/content.ts';
import { checkFilm, checkLeadFilm } from '../../scripts/wiki/film-check.mjs';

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

test('every lead film is registered and complete, and a wrong name is rejected', async () => {
  const withLead = siteEssayNotes.filter((note) => note.leadFilm);
  assert.ok(withLead.length > 0);
  for (const note of withLead) assert.deepEqual(await checkLeadFilm(note, note.slug), []);
  assert.match((await checkLeadFilm({ ...withLead[0], leadFilm: 'no-such-film' }, 'x'))[0], /has no components/);
});

test('every essay opens with a film and every published note has its cover picture', () => {
  const picture = (name: string) => existsSync(new URL(`../../public/notes-covers/${name}.webp`, import.meta.url));
  for (const note of siteEssayNotes) {
    assert.ok(note.leadFilm, `${note.slug} has no leadFilm`);
    assert.ok(picture(note.leadFilm), `run: node scripts/notes-covers.mjs ${note.leadFilm}`);
  }
  for (const slug of ['button-feedback', 'background-music', 'firebase-lifetime-storage', 'vite']) assert.ok(picture(slug) && picture(`${slug}-wide`), slug);
});
