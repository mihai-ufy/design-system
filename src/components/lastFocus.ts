/**
 * Remembers which element inside a container last had focus, for a component that moves focus on when its own update
 * removes, hides or disables that element. It is forgotten once the user moves focus away themselves (to another
 * element, or a press on plain text): the element is then still in the document and usable. A removed control fires
 * `focusout` while still in the document, so that check waits a microtask, for the update to finish.
 * Spread `onFocusIn`/`onFocusOut` on the container.
 */
export function createLastFocus() {
  let last: Element | null = null;
  return {
    get: () => last,
    onFocusIn: (e: FocusEvent) => { last = e.target as Element; },
    onFocusOut: (e: FocusEvent) => {
      const t = e.target as Element;
      queueMicrotask(() => { if (last === t && t.isConnected && !t.matches(":disabled")) last = null; });
    },
  };
}
