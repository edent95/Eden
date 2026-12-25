// Notes 旁边那条片子的放映员：没有背景，直接画在页面上；一直在演，不停。规矩在 docs/notes-film.md。
// 一篇文章一条片子，每一节一段（chapter）：读到哪一节就接着演那一段，段与段之间滑过去，不硬切；一段演完从头再来，接缝处淡出淡入。
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
export const ramp = (s, a, b) => ease((s - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const TAU = Math.PI * 2;
export const seeded = (n) => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

/**
 * chapters(K) 返回 [{ dur, still, label, draw(t, now) }]：t 是这一段演到第几秒（0 到 dur 循环），now 一直走；still 是不动时停在哪一秒。
 * 画板 400×300，原点在左上；K = { g, ink }，ink 是页面文字的颜色（"r,g,b"），线条用它，深浅主题都看得见。
 */
export function makeFlow(g, chapters, { still = false, ink = '240,236,228' } = {}) {
  const K = { g, ink }, CH = chapters(K), FADE = 0.6, SLIDE = 0.9;
  let c = -1, prev = -1, t = 0, tPrev = 0, mix = 1, now = 0;
  const one = (n, time, a, dx) => {
    const ch = CH[n], tt = still ? ch.still : time % ch.dur;
    const seam = still ? 1 : Math.min(ramp(tt, 0, FADE), 1 - ramp(tt, ch.dur - FADE, ch.dur));
    g.save(); g.globalAlpha = cl(a * seam); g.translate(dx, 0); ch.draw(tt, now); g.restore();
  };
  return {
    get index() { return c; },
    set ink(v) { K.ink = v; },
    go(n) {
      if (n === c || !CH[n]) return;
      prev = c; tPrev = t; c = n; t = 0; mix = prev < 0 || still ? 1 : 0;
    },
    step(dt) { if (c < 0 || still) return; now += dt; t += dt; tPrev += dt; mix = Math.min(1, mix + dt / SLIDE); },
    paint(W, H) {
      g.clearRect(0, 0, W, H);
      if (c < 0) return;
      const z = Math.min(W / 400, H / 300), e = ease(mix), dir = c > prev ? 1 : -1;
      g.save(); g.translate((W - 400 * z) / 2, (H - 300 * z) / 2); g.scale(z, z);
      if (mix < 1 && prev >= 0) one(prev, tPrev, 1 - e, -70 * e * dir);
      one(c, t, e, 70 * (1 - e) * dir);
      g.restore();
    },
  };
}
