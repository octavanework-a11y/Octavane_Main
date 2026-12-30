export const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, value) => { const t = clamp((value - a) / (b - a)); return t * t * (3 - 2 * t); };
export const WORK_START = .37;
export const WORK_END = .96;

/** Pure scroll model: fully reversible, independent of event frequency. */
export function sceneAt(progress, count = 4) {
  const p = clamp(progress);
  const workProgress = clamp((p - WORK_START) / (WORK_END - WORK_START));
  const cursor = workProgress * (count - 1);
  const lower = Math.floor(cursor);
  const blend = smooth(.58, .94, cursor - lower);
  return {
    progress: p,
    flip: smooth(.035, .245, p),
    expand: smooth(.13, .285, p),
    heroFade: 1 - smooth(.035, .13, p),
    sheetsFade: 1 - smooth(.265, .305, p),
    handoff: smooth(.205, .275, p) * (1 - smooth(.315, .375, p)),
    workReveal: smooth(.325, WORK_START, p),
    workProgress,
    cursor,
    active: Math.min(count - 1, lower + (blend > .5 ? 1 : 0)),
    offsets: Array.from({ length: count }, (_, i) => (i - lower - blend) * 112),
  };
}

export function progressForProject(index, count = 4) {
  return mix(WORK_START, WORK_END, clamp(index, 0, count - 1) / Math.max(1, count - 1));
}
