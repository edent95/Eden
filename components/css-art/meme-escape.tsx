import React from 'react';
import type { CssArtComponent } from './index';

/* /meme — "no escape", told with the Journey to the West scene (chapter 7): the monkey somersault-clouds for a
   very long time, reaches five pillars at the edge of the sky, pees at the foot of one as a mark, and then the
   camera pulls back: the pillars are fingers and it never left the palm.
   Everything inside `.meme-escape-world` is laid out for the far view (whole hand visible); the close view is the
   same world scaled 4x around the monkey, so the reveal is one transform. The page passes `scene` + `playing`;
   without them (registry / reduced motion) the art rests on the last scene.
   Styles: styles/css-art/meme-escape.css. No real person is drawn: the hand is only a hand. */

export const MEME_ESCAPE_SCENES = ['fly', 'land', 'pee', 'reveal', 'caught'] as const;
export type MemeEscapeScene = (typeof MEME_ESCAPE_SCENES)[number];

export const MemeEscapeArt: CssArtComponent & React.FC<{ label: string; scene?: MemeEscapeScene; playing?: boolean }> = ({
  label,
  scene = 'caught',
  playing = false,
}) => (
  <div className={`meme-escape is-${scene}${playing ? ' is-playing' : ''}`} role="img" aria-label={label}>
    {/* clouds rushing past while it flies (screen space, behind the world) */}
    <span className="meme-escape-stream stream-a"><i /><i /></span>
    <span className="meme-escape-stream stream-b"><i /><i /></span>
    <span className="meme-escape-stream stream-c"><i /><i /></span>
    <span className="meme-escape-stream stream-d"><i /><i /></span>

    <span className="meme-escape-world">
      {/* two far clouds, only in frame once the camera has pulled back */}
      <span className="meme-escape-far far-a"><i /><i /></span>
      <span className="meme-escape-far far-b"><i /><i /></span>

      <span className="meme-escape-hand">
        <i className="meme-escape-thumb" />
        <i className="meme-escape-finger finger-a" />
        <i className="meme-escape-finger finger-b" />
        <i className="meme-escape-finger finger-c" />
        <i className="meme-escape-finger finger-d" />
        <i className="meme-escape-palm" />
      </span>

      <i className="meme-escape-puddle" />
      <span className="meme-escape-pee"><i /><i /><i /></span>

      <span className="meme-escape-monkey">
        <i className="meme-escape-nimbus" />
        <i className="meme-escape-staff" />
        <i className="meme-escape-tail" />
        <i className="meme-escape-leg leg-a" />
        <i className="meme-escape-leg leg-b" />
        <i className="meme-escape-robe" />
        <i className="meme-escape-ear ear-a" />
        <i className="meme-escape-ear ear-b" />
        <i className="meme-escape-head" />
        <i className="meme-escape-face" />
        <i className="meme-escape-eye eye-a" />
        <i className="meme-escape-eye eye-b" />
        <i className="meme-escape-band" />
      </span>
    </span>
  </div>
);
