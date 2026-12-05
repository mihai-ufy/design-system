import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/direction", { widths: [1280, 390] });

const dirs = extract((s: State) => [...s.document.querySelectorAll(".ds-direction")].map((d) => d.getAttribute("dir")));
export const providers_have_valid_dir = always(() => dirs.current.every((d) => d === "ltr" || d === "rtl"));
