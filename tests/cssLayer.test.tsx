import { describe, it, expect } from "vitest";
import { globSync, readFileSync } from "node:fs";
import { mount, useStyles } from "./helpers";
import { Button } from "../packages/core/src/components/Button";
import { Text } from "../packages/core/src/components/Text";

/**
 * Every library stylesheet is wrapped in `@layer ds`, so an app's own (unlayered) rules win over the library's
 * whatever their specificity and whatever order the stylesheets load in.
 */
describe("@layer ds", () => {
  const files = [...globSync("packages/core/src/{components,tokens,theme}/**/*.css"), ...globSync("packages/icons/src/icons/**/*.css")];
  it.each(files)("%s is wrapped in @layer ds", (file) => {
    const css = readFileSync(file, "utf8");
    expect(css.startsWith("@layer ds {\n")).toBe(true);
    // Only @property rules (which layers do not affect) may follow the layer block.
    const after = css.slice(css.lastIndexOf("\n}\n") + 3).trim();
    expect(after.split("\n").filter((l) => l && !l.startsWith("@property "))).toEqual([]);
  });
  it("an app's one-class rule beats the library's, even when the library loads later", () => {
    const app = document.createElement("style");
    app.textContent = ".app-btn { padding-left: 3px; margin-top: 5px; } .app-text { font-size: 11px; }";
    document.head.append(app);
    try {
      useStyles("packages/core/src/components/Button.css", "packages/core/src/components/Text.css");
      const { container } = mount(() => <>
        <Button size="sm" class="app-btn">Save</Button>
        <Text size="lg" class="app-text">Title</Text>
      </>);
      const btn = getComputedStyle(container.querySelector(".ds-btn")!);
      expect(btn.paddingLeft).toBe("3px");
      expect(btn.marginTop).toBe("5px");
      expect(getComputedStyle(container.querySelector(".ds-text")!).fontSize).toBe("11px");
    } finally { app.remove(); }
  });
});
