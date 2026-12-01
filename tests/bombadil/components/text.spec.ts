import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/text");
const texts = extract((s: State) => [...s.document.querySelectorAll(".ds-text")].map((e) => e.getAttribute("class") ?? ""));
export const text_classes_clean = always(() => texts.current.every((c) => c === c.trim() && !c.includes("undefined")));
