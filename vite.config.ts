import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import solid from "vite-plugin-solid";
import { generateLlmsTxt, parseNavSource } from "./src/docs/llms";
import { buildCatalog, VARIANT_FILTERS, type IconifyJSON } from "./src/docs/pages/icons/catalog";
import { LIBRARIES } from "./scripts/icons/map.mjs";

/** Serves /llms.txt in dev and emits it on build, generated from nav.ts and cli/registry.json. */
function llmsTxt(): Plugin {
  const build = () =>
    generateLlmsTxt(
      parseNavSource(readFileSync("src/docs/nav.ts", "utf8")),
      JSON.parse(readFileSync("packages/cli/registry.json", "utf8")).components,
    );
  return {
    name: "llms-txt",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== "/llms.txt") return next();
        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.end(build());
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "llms.txt", source: build() });
    },
  };
}

/**
 * Icon gallery data (docs only). `virtual:icon-catalog/<prefix>` is one @iconify-json catalog trimmed
 * to the style the gallery shows (see VARIANT_FILTERS) with aliases resolved; the docs import it
 * lazily, so each library is its own chunk. `virtual:icon-catalog` holds just the per-library counts.
 */
function iconCatalog(): Plugin {
  const ID = "virtual:icon-catalog";
  const PREFIXES: string[] = LIBRARIES.map((l) => l.prefix);
  const cache = new Map<string, ReturnType<typeof buildCatalog>>();
  const catalog = (prefix: string) => {
    if (!cache.has(prefix)) {
      const json: IconifyJSON = JSON.parse(readFileSync(`node_modules/@iconify-json/${prefix}/icons.json`, "utf8"));
      cache.set(prefix, buildCatalog(json, VARIANT_FILTERS[prefix]));
    }
    return cache.get(prefix)!;
  };
  return {
    name: "icon-catalog",
    resolveId: (id) => (id === ID || id.startsWith(`${ID}/`) ? `\0${id}` : undefined),
    load(id) {
      if (!id.startsWith(`\0${ID}`)) return;
      const prefix = id.slice(ID.length + 2);
      if (!prefix) return `export const ICON_COUNTS = ${JSON.stringify(Object.fromEntries(PREFIXES.map((p) => [p, catalog(p).icons.length])))};`;
      if (!PREFIXES.includes(prefix)) this.error(`Unknown icon catalog "${prefix}"`);
      // JSON.parse of a string literal parses faster than an equivalent object literal.
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(catalog(prefix)))});`;
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [solid(), llmsTxt(), iconCatalog()],
});
