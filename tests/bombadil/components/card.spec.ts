import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/card");
const cards = extract((s: State) => [...s.document.querySelectorAll(".ds-card")].map((c) => ({ tag: c.tagName, title: c.querySelector(":scope > .ds-card__title")?.tagName ?? null, cls: c.className })));
export const card_structure = always(() => cards.current.every((c) => c.tag === "SECTION" && (c.title === null || c.title === "H3") && !/undefined|\s{2,}|\s$/.test(c.cls)));
