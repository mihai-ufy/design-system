import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/text", { widths: [1280, 390] });
const texts = extract((s: State) => [...s.document.querySelectorAll(".ds-text")].map((e) => e.getAttribute("class") ?? ""));
export const text_classes_clean = always(() => texts.current.every((c) => c === c.trim() && !c.includes("undefined")));
