import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";

// Properties shared by the page specs. (always/eventually/extract come from the root entry: the "/browser"
// entry fails at load in 0.8.0.)

/**
 * Properties every docs page must hold while Bombadil explores it.
 * `route` is the hash path without "#", e.g. "/components/button".
 */
export function pageProperties(route: string) {
  const onPage = extract((s: State) => s.window.location.hash === `#${route}`);
  const rootText = extract((s: State) => (s.document.getElementById("root")?.textContent ?? "").trim());
  return {
    // Interacting with a demo must never blank the app.
    page_never_blank: always(() => !onPage.current || rootText.current.length > 0),
  };
}

/** No two elements on the page share an id (labels and aria-* references would resolve to the wrong one). */
export function noDuplicateIds() {
  const dupes = extract((s: State) => {
    const ids = [...s.document.querySelectorAll("[id]")].map((e) => e.id);
    return ids.length - new Set(ids).size;
  });
  return always(() => dupes.current === 0);
}

/**
 * `focused` holds within a second, every time. Dialogs move focus in after the first paint (menus on a deferred timer)
 * and back to the trigger while the content is still animating out, so focus gets a moment to settle; a dialog that
 * never gets (or loses) focus still fails after 1s.
 */
export const focusSettles = (focused: () => boolean) => always(eventually(focused).within(1, "seconds"));
