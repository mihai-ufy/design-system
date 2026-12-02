import { readdirSync, readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import solid from "vite-plugin-solid";

/**
 * Library build (`npm run build:lib`, driven by scripts/build-lib.mjs). The docs site uses vite.config.ts.
 *
 * Output mirrors src/ one module per file (preserveModules) so consumers tree-shake per component.
 * Stylesheet imports (`import "./Button.css"`) are kept verbatim and the .css files are copied next to
 * the JS by the build script: importing a component brings in its CSS, exactly like the source does.
 *
 * No sourcemaps: they doubled the unpacked package size, and the output is unminified (lib/solid/ is
 * plain JSX), so stepping into the library stays readable without them.
 */
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const deps = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})];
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
    minify: false,
    sourcemap: false,
    lib: {
      formats: ["es"],
      entry: {
        index: "src/index.ts",
        "icons/index": "src/icons/index.ts",
        ...Object.fromEntries(sets.map((s) => [`icons/sets/${s}`, `src/icons/sets/${s}.ts`])),
      },
    },
    rollupOptions: {
      external: isDependency,
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
});
