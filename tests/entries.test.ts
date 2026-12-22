import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error -- plain .mjs build script without declarations
import { componentEntries, entrySource, kebab } from "../scripts/entries.mjs";

type Entry = { name: string; module: string; values: string[]; types: string[] };

// Per-component entry points (`@neaguio/design-system/button`) are generated from the root barrel by build:lib.
describe("per-component entry points", () => {
  const index = readFileSync("packages/core/src/index.ts", "utf8");
  const entries: Entry[] = componentEntries(index);

  it("names subpaths after the module file in kebab-case", () => {
    expect(["Button", "PromptInput", "AiContext", "InputOtp", "TablePagination"].map(kebab))
      .toEqual(["button", "prompt-input", "ai-context", "input-otp", "table-pagination"]);
    const byName = Object.fromEntries(entries.map((e) => [e.name, e.module]));
    expect(byName["button"]).toBe("components/Button");
    expect(byName["prompt-input"]).toBe("components/ai/PromptInput");
  });

  it("covers every component module the root re-exports, with the same names", () => {
    const fromIndex = [...index.matchAll(/^export \{([^}]*)\} from "\.\/(components\/[^"]+)";/gm)];
    expect(entries.map((e) => e.module)).toEqual(fromIndex.map((m) => m[2]));
    for (const e of entries) expect(e.values.length, e.module).toBeGreaterThan(0);
    const select = entries.find((e) => e.name === "select")!;
    expect(select.values).toEqual(["Select"]);
    expect(select.types).toEqual(["SelectProps", "SelectOption"]);
  });

  it("gives every subpath a distinct name that cannot shadow another export", () => {
    const names = entries.map((e) => e.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.filter((n) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n) || n === "icons" || n === "index" || n === "styles")).toEqual([]);
  });

  it("rejects two modules that map to the same subpath", () => {
    const clash = `export { A } from "./components/Chat";\nexport { B } from "./components/ai/Chat";\n`;
    expect(() => componentEntries(clash)).toThrow(/"chat"/);
  });

  it("emits a module that loads the global styles and re-exports the component", () => {
    const select = entries.find((e) => e.name === "select")!;
    expect(entrySource(select)).toBe(`import "../styles.js";\nexport { Select } from "../components/Select.js";\n`);
    expect(entrySource(select, { ext: ".jsx" })).toContain(`from "../components/Select.jsx"`);
    expect(entrySource(select, { declaration: true }))
      .toBe(`export { Select, type SelectProps, type SelectOption } from "../components/Select.js";\n`);
  });
});
