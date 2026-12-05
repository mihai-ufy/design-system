// Writes one spec per component/AI route in src/docs/nav.ts, at tests/bombadil/<section>/<slug>.spec.ts.
// The spec's path is its route: components/button.spec.ts tests #/components/button.
// Each starts with the properties every page gets (page.ts) and the actions to explore it; existing specs are left
// alone, so hand-written component properties survive a rerun.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const nav = readFileSync(new URL("../../src/docs/nav.ts", import.meta.url), "utf8");
for (const [, route, section, slug] of nav.matchAll(/path: "(\/(components|ai)\/([^"]+))"/g)) {
  const dir = new URL(`./${section}/`, import.meta.url);
  mkdirSync(dir, { recursive: true });
  const spec = new URL(`${slug}.spec.ts`, dir);
  if (existsSync(spec)) continue;
  writeFileSync(spec, `import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("${route}", { widths: [1280, 390] });
`);
}
