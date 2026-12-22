/**
 * Calls `fn` on the frame after `el`'s width changes, for auto-growing text fields: a narrower field rewraps its text onto
 * more lines, so its height must be fitted again. Waiting a frame keeps a height set by `fn` from being a ResizeObserver
 * loop. Does nothing without ResizeObserver (jsdom). Returns the cleanup.
 */
export function onWidthChange(el: HTMLElement, fn: () => void): () => void {
  if (typeof ResizeObserver === "undefined") return () => {};
  let width = el.clientWidth, frame = 0;
  const ro = new ResizeObserver(() => {
    if (el.clientWidth === width) return;
    width = el.clientWidth;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fn);
  });
  ro.observe(el);
  return () => { ro.disconnect(); cancelAnimationFrame(frame); };
}
