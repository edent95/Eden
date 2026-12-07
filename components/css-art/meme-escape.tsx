import React from 'react';
import type { CssArtComponent } from './index';

/* /meme — "no escape" loop. A small runner tries four exits (door, sky, window, tunnel); a big hand comes out of
   each one and pushes it back to the middle; on the fifth beat it gives up and gets a pat on the head.
   The page drives `attempt` / `tick`; without them (registry / reduced motion) the art rests on the final pose.
   Styles: styles/css-art/meme-escape.css. No real person is drawn: the hand is only a hand. */

export const MEME_ESCAPE_ATTEMPTS = ['door', 'sky', 'window', 'tunnel', 'pat'] as const;
export type MemeEscapeAttempt = (typeof MEME_ESCAPE_ATTEMPTS)[number];

/* mx / my: which way the runner bolts; rot: which edge the hand comes from (0 = top, clockwise) */
const DIRECTION: Record<MemeEscapeAttempt, { mx: number; my: number; rot: number; face: number }> = {
  door: { mx: 1, my: 0, rot: 90, face: 1 },
  sky: { mx: 0, my: -1, rot: 0, face: 1 },
  window: { mx: -1, my: 0, rot: -90, face: -1 },
  tunnel: { mx: 0, my: 1, rot: 180, face: 1 },
  pat: { mx: 0, my: 0, rot: 0, face: 1 },
};

export const MemeEscapeArt: CssArtComponent & React.FC<{ label: string; attempt?: MemeEscapeAttempt; tick?: number; playing?: boolean }> = ({
  label,
  attempt = 'pat',
  tick = 0,
  playing = false,
}) => {
  const direction = DIRECTION[attempt];
  const style = {
    '--meme-mx': direction.mx,
    '--meme-my': direction.my,
    '--meme-rot': `${direction.rot}deg`,
    '--meme-face': direction.face,
    '--meme-dist': direction.mx !== 0 ? '31cqw' : '22cqw',
  } as React.CSSProperties;

  return (
    <div
      className={`meme-escape is-${attempt}${playing ? ' is-playing' : ''}`}
      style={style}
      role="img"
      aria-label={label}
    >
      {/* four exits */}
      <span className="meme-escape-door"><i /></span>
      <span className="meme-escape-cloud"><i /><i /><i /></span>
      <span className="meme-escape-window"><i /><i /></span>
      <span className="meme-escape-hole" />

      {/* the runner; key restarts its keyframes on every attempt */}
      <span className="meme-escape-runner" key={`runner-${tick}`}>
        <span className="meme-escape-body">
          <i className="meme-escape-eye eye-a" />
          <i className="meme-escape-eye eye-b" />
          <i className="meme-escape-leg leg-a" />
          <i className="meme-escape-leg leg-b" />
        </span>
        <i className="meme-escape-sweat sweat-a" />
        <i className="meme-escape-sweat sweat-b" />
      </span>

      {/* the hand: a rig turned to face the exit, the hand slides along it */}
      <span className="meme-escape-rig">
        <span className="meme-escape-hand" key={`hand-${tick}`}>
          <i className="meme-escape-sleeve" />
          <i className="meme-escape-palm" />
          <i className="meme-escape-thumb" />
          <i className="meme-escape-finger finger-a" />
          <i className="meme-escape-finger finger-b" />
          <i className="meme-escape-finger finger-c" />
          <i className="meme-escape-finger finger-d" />
        </span>
      </span>
    </div>
  );
};
