/**
 * Waits for `el`'s closing CSS animation, for parts that stay mounted until they have animated out (disclosure
 * content, tooltips, hover cards). Call it right after the element switched to its closed state: `done` runs once
 * the closing animation ends or is cancelled, or right away when the element has no animation (reduced motion,
 * jsdom). Returns the listener cleanup.
 */
export function afterExitAnimation(el: HTMLElement, done: () => void): (() => void) | undefined {
  const style = getComputedStyle(el);
  const animated = style.animationName && style.animationName !== "none" && style.animationDuration.split(",").some((d) => parseFloat(d) > 0);
  if (!animated) { done(); return; }
  // Only the closing animation counts: closing mid-opening cancels the opening one, and that cancel event arrives
  // after this listener is attached.
  const closing = style.animationName.split(",").map((n) => n.trim());
  const end = (e: AnimationEvent) => { if (e.target === el && closing.includes(e.animationName)) done(); };
  el.addEventListener("animationend", end);
  el.addEventListener("animationcancel", end);
  return () => { el.removeEventListener("animationend", end); el.removeEventListener("animationcancel", end); };
}
