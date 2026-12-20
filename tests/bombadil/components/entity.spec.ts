import { always, eventually, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/entity", { widths: [1280, 390] });

const items = extract((s: State) => [...s.document.querySelectorAll(".ds-entity")].map((e) => {
  const rect = e.getBoundingClientRect();
  const parentRect = e.parentElement?.getBoundingClientRect();
  const text = e.querySelector(".ds-entity__text");
  return {
    title: e.querySelector(".ds-entity__title")?.textContent?.trim() ?? "",
    classAttr: e.getAttribute("class") ?? "",
    // The narrow-container demo: the action wraps and the media gives up width, the row stays in its
    // parent and the text never goes below its 64px floor.
    fitsParent: !parentRect || (rect.left >= parentRect.left - 1 && rect.right <= parentRect.right + 1),
    textWidth: text ? text.getBoundingClientRect().width : 0,
    noInnerOverflow: e.scrollWidth <= e.clientWidth + 1,
  };
}));
export const has_title = always(() => items.current.every((e) => e.title.length > 0));
export const no_stray_class_text = always(() => items.current.every((e) => !/undefined|null/.test(e.classAttr)));
export const entity_fits_parent_and_text_keeps_its_floor = always(eventually(() => items.current.every((e) => e.fitsParent && e.textWidth >= 60)).within(1, "seconds"));
export const entity_no_inner_sideways_scroll = always(eventually(() => items.current.every((e) => e.noInnerOverflow)).within(1, "seconds"));
