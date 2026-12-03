import assert from 'node:assert/strict';
import test from 'node:test';
import { ROUTE_STATIC_COPY } from '../../seo-static-content.ts';

// GitHub Pages answers `/foo` with a 301 to `/foo/`. Ahrefs flags every crawlable link that
// lands on such a redirect (2026-12-03: /jiju-autopilot/, /zh/igaming-ai/ linked /jiju-pet, /dr-racing).
test('internal links in prerendered static copy point at the final trailing-slash URL', () => {
  const bad: string[] = [];
  for (const [route, copy] of Object.entries(ROUTE_STATIC_COPY)) {
    for (const section of copy.sections ?? []) {
      for (const link of section.links ?? []) {
        for (const href of Object.values(link.href)) {
          if (!href.startsWith('/') || href.startsWith('//')) continue;
          const path = href.split(/[?#]/)[0];
          if (/\.[a-z0-9]{2,5}$/i.test(path)) continue;
          if (!path.endsWith('/')) bad.push(`${route} → ${href}`);
        }
      }
    }
  }
  assert.deepEqual(bad, []);
});
