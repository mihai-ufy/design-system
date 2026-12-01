import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import solid from "vite-plugin-solid";
import { generateLlmsTxt, parseNavSource } from "./src/docs/llms";

/** Serves /llms.txt in dev and emits it on build, generated from nav.ts and cli/registry.json. */
function llmsTxt(): Plugin {
  const build = () =>
    generateLlmsTxt(
      parseNavSource(readFileSync("src/docs/nav.ts", "utf8")),
      JSON.parse(readFileSync("cli/registry.json", "utf8")).components,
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

export default defineConfig({
  base: "./",
  plugins: [solid(), llmsTxt()],
});
