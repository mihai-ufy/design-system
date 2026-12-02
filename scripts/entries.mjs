// Per-component entry points (`@neaguio/design-system/button`), derived from the root barrel src/index.ts so each
// subpath exports exactly what the root exports from that component module, under the same names.
//
// A subpath is the component module's file name in kebab-case (components/Button -> button, components/ai/PromptInput
// -> prompt-input). build-lib.mjs writes one small module per entry into lib/entries/ (and lib/solid/entries/): it
// imports the global stylesheets (src/styles.ts) and re-exports the component, so the component is styled on its own.

/** "PromptInput" -> "prompt-input", "AiContext" -> "ai-context", "InputOtp" -> "input-otp". */
export const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();

/**
 * Reads the root barrel's `export { ... } from "./components/..."` statements.
 * @returns {{ name: string, module: string, values: string[], types: string[] }[]} `module` is relative to src/, without extension.
 */
export function componentEntries(indexSource) {
  const entries = [];
  for (const [, list, module] of indexSource.matchAll(/^export\s*\{([^}]*)\}\s*from\s*["']\.\/(components\/[^"']+)["'];?/gm)) {
    const names = list.split(",").map((s) => s.trim()).filter(Boolean);
    const name = kebab(module.split("/").pop());
    const clash = entries.find((e) => e.name === name);
    if (clash) throw new Error(`entry "${name}" would serve both ${clash.module} and ${module}`);
    entries.push({
      name,
      module,
      values: names.filter((n) => !n.startsWith("type ")),
      types: names.filter((n) => n.startsWith("type ")).map((n) => n.slice(5).trim()),
    });
  }
  return entries;
}

/** The source of an entry module. `ext` is the component module's extension in the target tree (".js"/".jsx"). */
export function entrySource(entry, { declaration = false, ext = ".js" } = {}) {
  const from = `../${entry.module}${ext}`;
  if (declaration) {
    const names = [...entry.values, ...entry.types.map((t) => `type ${t}`)].join(", ");
    return `export { ${names} } from "${from}";\n`;
  }
  const exports = entry.values.length ? `export { ${entry.values.join(", ")} } from "${from}";\n` : "";
  return `import "../styles.js";\n${exports}`;
}
