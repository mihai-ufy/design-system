// Writes one spec per component route found in src/docs/nav.ts.
import { readFileSync, writeFileSync } from "node:fs";
const nav = readFileSync(new URL("../../src/docs/nav.ts", import.meta.url), "utf8");
for (const [, slug] of nav.matchAll(/path: "\/components\/([^"]+)"/g)) {
  writeFileSync(new URL(`./${slug}.spec.ts`, import.meta.url), `import { componentProperties } from "./shared.ts";
export * from "@antithesishq/bombadil/browser/defaults";
export const { page_never_blank } = componentProperties("${slug}");
`);
}
