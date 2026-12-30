import {createMotionFrame} from '../motion-frame.mjs';

/** Reveal the Playground once, with a timed transition independent of scroll speed. */
export function connectV5Handoff(v5Section, playgroundRoot, playground) {
  if (!v5Section || !playgroundRoot || !playground) throw new Error('Missing V5 section, playground element, or playground instance');
  let motion;
  let entryTimer;
  let started = false;
  const stopWatching = () => {
    clearInterval(entryTimer);
    window.removeEventListener('scroll', checkEntry);
    window.removeEventListener('resize', checkEntry);
  };
  function checkEntry() {
    if (document.hidden) return;
    const bounds = playgroundRoot.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < innerHeight * .85) reveal();
  }
  const reveal = () => {
    if (started) return;
    started = true;
    stopWatching();
    const start = performance.now();
    motion = createMotionFrame(now => {
      const t = Math.min(1, (now - start) / 1500);
      const eased = t * t * (3 - 2 * t);
      playground.setHandoffProgress(eased);
      if (t < 1) motion.schedule();
    });
    motion.schedule();
  };
  const alreadyVisible = playgroundRoot.getBoundingClientRect().top < window.innerHeight * .25;
  if ((matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('motion-opt-in')) || location.hash === '#services' || alreadyVisible) {
    started = true;
    playground.setHandoffProgress(1);
  } else {
    playground.setHandoffProgress(0);
    window.addEventListener('scroll', checkEntry, {passive:true});
    window.addEventListener('resize', checkEntry);
    entryTimer = setInterval(checkEntry, 160);
    checkEntry();
  }
  window.addEventListener('pagehide', () => {
    if (started) {
      motion?.cancel();
      playground.setHandoffProgress(1);
    }
  });
  return () => { stopWatching(); motion?.cancel(); };
}
