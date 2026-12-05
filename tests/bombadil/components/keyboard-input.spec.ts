import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/keyboard-input", { widths: [1280, 390] });
const kbds = extract((s: State) => [...s.document.querySelectorAll("kbd.ds-kbd")].map((k) => ({ text: (k.textContent ?? "").trim(), cls: k.className })));
export const kbd_has_content = always(() => kbds.current.every((k) => k.text.length > 0));
export const kbd_class_clean = always(() => kbds.current.every((k) => !/undefined|null/.test(k.cls) && /ds-kbd--(sm|md)/.test(k.cls)));
