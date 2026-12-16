import React from 'react';

/**
 * For a page whose main thing is played with: is it on screen? Off screen it should stop running.
 * While it is on screen, `<html data-playing>` lets the floating chat orb step aside on phones,
 * where it would sit on top of the buttons (styles/pages/live-chat.css).
 */
export const usePlayStage = (ref: React.RefObject<HTMLElement | null>): boolean => {
  const [onScreen, setOnScreen] = React.useState(true);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => {
      setOnScreen(entry.isIntersecting);
      root.toggleAttribute('data-playing', entry.isIntersecting);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      root.removeAttribute('data-playing');
    };
  }, [ref]);
  return onScreen;
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
