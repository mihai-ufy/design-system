import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import solid from "vite-plugin-solid";

// Library build for @neaguio/design-system (`npm run build:lib`, driven by scripts/build-lib.mjs). The docs
// site uses the root vite.config.ts.
//
// Output mirrors src/ one module per file (preserveModules) so consumers tree-shake per component. Stylesheet
// imports (`import "./Button.css"`) are kept verbatim and the .css files are copied next to the JS by the build
// script: importing a component brings in its CSS, exactly like the source does. The compiled (default) tree is
// minified; lib/solid/ (tsc, JSX-preserving) is minified by build-lib.mjs so Solid-aware bundlers still compile
// it themselves. No sourcemaps: they doubled the unpacked package size.

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const deps = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})];
const isDependency = (id: string) => deps.some((d) => id === d || id.startsWith(`${d}/`));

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
      entry: { index: "src/index.ts", styles: "src/styles.ts" },
    },
    rollupOptions: {
      // src/index.ts and src/styles.ts are side-effect-only (the token/theme stylesheets); without this,
      // Rollup tree-shakes the styles import out of the compiled barrel.
      moduleSideEffects: (id) => id.includes("/src/index.ts") || id.includes("/src/styles.ts") || id.endsWith(".css"),
      external: isDependency,
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
});
