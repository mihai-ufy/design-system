import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/snippet");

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
