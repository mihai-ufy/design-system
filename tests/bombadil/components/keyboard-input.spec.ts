import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/keyboard-input");
const kbds = extract((s: State) => [...s.document.querySelectorAll("kbd.ds-kbd")].map((k) => ({ text: (k.textContent ?? "").trim(), cls: k.className })));
export const kbd_has_content = always(() => kbds.current.every((k) => k.text.length > 0));
export const kbd_class_clean = always(() => kbds.current.every((k) => !/undefined|null/.test(k.cls) && /ds-kbd--(sm|md)/.test(k.cls)));
