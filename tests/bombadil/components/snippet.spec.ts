import { always, eventually, extract } from "@antithesishq/bombadil";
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

// A snippet stays one line tall, inside its host and inside the viewport, with its copy button inside it:
// a width: 100% strip in a 320px host used to measure 346px (content-box), and a newline grew the strip to two lines.
const fits = extract((s: State) => [...s.document.querySelectorAll(".ds-snippet")].map((r) => {
  const rect = r.getBoundingClientRect(), b = r.querySelector("button")!.getBoundingClientRect(),
    parent = r.parentElement?.getBoundingClientRect();
  return { h: rect.height, right: rect.right, vw: s.window.innerWidth, parentRight: parent?.right ?? rect.right,
    btnRight: b.right, btnW: b.width, btnH: b.height };
}));
// The first sample can precede the stylesheet, when the long text wraps unstyled; once painted it must hold.
export const snippets_fit_one_line_inside_their_host = always(eventually(() => fits.current.every((f) =>
  f.h <= 52 && f.h >= 32 && f.right <= f.vw + 1 && f.right <= f.parentRight + 1 && f.btnRight <= f.right + 1 && f.btnW >= 81 && f.btnH >= 32)).within(1, "seconds"));
