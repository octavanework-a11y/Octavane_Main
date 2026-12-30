// Keep scroll transitions moving if the browser stops delivering animation frames.
export function createMotionFrame(callback) {
  let frame = null;
  let timer = null;

  function cancel() {
    if (frame !== null) cancelAnimationFrame(frame);
    if (timer !== null) clearTimeout(timer);
    frame = timer = null;
  }

  function run() {
    cancel();
    callback(performance.now());
  }

  return {
    schedule() {
      if (timer !== null) return;
      frame = requestAnimationFrame(run);
      timer = setTimeout(run, 50);
    },
    cancel,
  };
}
