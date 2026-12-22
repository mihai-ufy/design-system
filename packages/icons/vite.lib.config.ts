import { readdirSync, readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import solid from "vite-plugin-solid";

// Library build for @neaguio/design-system-icons (`npm run build:lib`, driven by scripts/build-lib.mjs).
// Output mirrors src/ one module per file (preserveModules), so a consumer importing one set pulls only that set.
// Stylesheet imports are kept verbatim and copied next to the JS by the build script, as in the core package.

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const deps = [...Object.keys(pkg.peerDependencies ?? {})];
const isDependency = (id: string) => deps.some((d) => id === d || id.startsWith(`${d}/`));
const sets = readdirSync("src/icons/sets").filter((f) => f.endsWith(".ts")).map((f) => f.slice(0, -3));

function keepCssImports(): Plugin {
  return {
    name: "keep-css-imports",
    enforce: "pre",
    resolveId: (source) => (source.endsWith(".css") ? { id: source, external: "relative" } : undefined),
  };
}

export default defineConfig({
  plugins: [keepCssImports(), solid()],
  publicDir: false,
  build: {
    outDir: "lib",
    emptyOutDir: false,
    target: "es2022",
    minify: true,
    sourcemap: false,
    lib: {
      formats: ["es"],
      entry: {
        "icons/index": "src/icons/index.ts",
        "icons/glyphs": "src/icons/glyphs.ts",
        ...Object.fromEntries(sets.map((s) => [`icons/sets/${s}`, `src/icons/sets/${s}.ts`])),
      },
    },
    rollupOptions: {
      external: isDependency,
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
});
