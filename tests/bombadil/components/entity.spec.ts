import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/entity", { widths: [1280, 390] });

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-entity")].map((e) => ({
  title: e.querySelector(".ds-entity__title")?.textContent?.trim() ?? "",
  classAttr: e.getAttribute("class") ?? "",
})));
export const has_title = always(() => items.current.every((e) => e.title.length > 0));
export const no_stray_class_text = always(() => items.current.every((e) => !/undefined|null/.test(e.classAttr)));
