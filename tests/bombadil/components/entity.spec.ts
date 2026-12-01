import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/entity");

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-entity")].map((e) => ({
  title: e.querySelector(".ds-entity__title")?.textContent?.trim() ?? "",
  classAttr: e.getAttribute("class") ?? "",
})));
export const has_title = always(() => items.current.every((e) => e.title.length > 0));
export const no_stray_class_text = always(() => items.current.every((e) => !/undefined|null/.test(e.classAttr)));
