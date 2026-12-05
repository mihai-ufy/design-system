import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/snippet", { widths: [1280, 390] });

const snippets = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-snippet")].map((r) => {
    const b = r.querySelector("button")!;
    return {
      type: b.type, label: b.getAttribute("aria-label") ?? "", text: b.textContent ?? "",
      code: (r.querySelector("code")?.textContent ?? "").length,
    };
  }));
export const copy_button_well_formed = always(() =>
  snippets.current.every((x) => x.type === "button" && ["Copy", "Copied", "Copy failed"].includes(x.text) && x.label.length > 0));
export const snippet_shows_text = always(() => snippets.current.every((x) => x.code > 0));
