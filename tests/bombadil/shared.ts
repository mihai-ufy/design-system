import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";

// Properties every component docs page must hold while Bombadil explores it.
// (extract/always come from the root entry: the "/browser" entry fails at load in 0.8.0.)
export function componentProperties(slug: string) {
  const onPage = extract((s: State) => s.window.location.hash === `#/components/${slug}`);
  const rootText = extract((s: State) => (s.document.getElementById("root")?.textContent ?? "").trim());
  return {
    // Interacting with a component demo must never blank the app.
    page_never_blank: always(() => !onPage.current || rootText.current.length > 0),
  };
}
