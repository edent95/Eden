// Notes 故事版的放映员（从 scripture 仓库 src/story-film/kit.js 搬来，只留放映的规矩；布景和演员在 people.js 与每篇自己的文件里）。
// 画板 400×290：中间一定看得见，宽屏两边露出更多。字永远不等画面：演到那一刻就停住，只剩会自己动的东西在动。
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
export const ramp = (s, a, b) => ease((s - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const TAU = Math.PI * 2;
export const seeded = (n) => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

/**
 * beats 每一刻：at 是正文那一段里的几个字，set 布景，dur 演几秒，p 要变到的样子；start 每个布景的起始样子；
 * sets({ g }) 返回 { 布景名: ({ s, now, p, B }) => 画 }：s 这一刻演了几秒（到 dur 停），now 一直走，B 是这一刻。
 */
export function makeFilm(g, { beats: BEATS, start: START, sets }, { still = false, fit = [400, 290] } = {}) {
  let i = -1, s = 0, now = 0, cut = 1, from = {}, p = {};
  const b = () => BEATS[i];
  const SETS = sets({ g });
  return {
    get index() { return i; },
    get held() { return i >= 0 && s >= b().dur; },
    go(n) {
      if (n === i || !BEATS[n]) return;
      const same = i >= 0 && BEATS[n].set === b().set && Math.abs(n - i) === 1;
      // 切布景：先摆成上一刻的样子（没有就用这个布景的起始样子），再演到这一刻
      if (!same) { const last = BEATS[n - 1]; p = { ...START[BEATS[n].set], ...(last?.set === BEATS[n].set ? last.p : {}) }; cut = still || i < 0 ? 1 : 0; }
      from = { ...p }; i = n; s = still ? b().dur : 0;
    },
    step(dt) {
      if (i < 0) return;
      const B = b();
      if (!still) { now += dt; s = Math.min(B.dur, s + dt); cut = Math.min(1, cut + dt / 0.45); }
      const k = still ? 1 : ease(s / Math.min(B.dur, 3.2)), base = START[B.set];
      for (const key of Object.keys(base)) p[key] = lerp(from[key] ?? base[key], B.p[key] ?? base[key], k);
    },
    /** 画到 W×H：中间 fit 一定看得见，两边和上面露出更多背景 */
    paint(W, H) {
      if (i < 0) return;
      const z = Math.min(W / fit[0], H / fit[1]);
      g.save(); g.translate(W / 2 - 200 * z, H - fit[1] * z); g.scale(z, z);
      SETS[b().set]({ s, now, p, B: b() });
      g.restore();
      if (cut < 1) { g.fillStyle = `rgba(12,14,28,${1 - ease(cut)})`; g.fillRect(0, 0, W, H); }
    },
  };
}
