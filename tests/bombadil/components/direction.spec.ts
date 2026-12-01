import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { pageProperties } from "../shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = pageProperties("/components/direction");

const dirs = extract((s: State) => [...s.document.querySelectorAll(".ds-direction")].map((d) => d.getAttribute("dir")));
export const providers_have_valid_dir = always(() => dirs.current.every((d) => d === "ltr" || d === "rtl"));
