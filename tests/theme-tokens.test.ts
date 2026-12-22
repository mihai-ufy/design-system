import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Component CSS must use semantic tokens (--ds-surface, --ds-text, ...) which flip in
// dark mode. Palette primitives (--ds-gray-*, --ds-indigo-*, ...) do not.
describe("component CSS uses theme-aware tokens", () => {
  const dir = "packages/core/src/components";
  for (const f of readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".css"))) {
    it(f, () => {
      const css = readFileSync(join(dir, f), "utf8");
      expect(css.match(/var\(--ds-(gray|indigo|red|green|amber)-\d+\)/g) ?? []).toEqual([]);
    });
  }
});

// iOS Safari zooms the page when a focused text control's font is under 16px. On touch screens every form control's
// font-size is floored by --ds-text-control-min, which typography.css raises to 16px under (pointer: coarse).
describe("form controls use 16px text on touch screens", () => {
  const read = (f: string) => readFileSync(join("packages/core/src", f), "utf8");
  const rules = (css: string) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }));

  it("--ds-text-control-min is 16px only on coarse pointers", () => {
    const css = read("tokens/typography.css");
    expect(css).toMatch(/--ds-text-control-min:\s*0px;/);
    const coarse = css.match(/@media\s*\(pointer:\s*coarse\)\s*\{([\s\S]*?\})\s*\}/);
    expect(coarse?.[1]).toMatch(/:root\s*\{\s*--ds-text-control-min:\s*16px;\s*\}/);
  });

  const controls: [file: string, cls: string][] = [
    ["components/input-base.css", "ds-input"],
    ["components/TextField.css", "ds-textfield__control"],
    ["components/TextField.css", "ds-textfield__input"],
    ["components/NativeSelect.css", "ds-native-select__select"],
    ["components/InputGroup.css", "ds-input-group__control"],
    ["components/Combobox.css", "ds-combobox__input"],
    ["components/CommandMenu.css", "ds-cmd__input"],
    ["components/Feedback.css", "ds-feedback__text"],
    ["components/ai/Chat.css", "ds-chat-input__field"],
    ["components/ai/Questionnaire.css", "ds-questionnaire__input"],
    ["components/ai/PromptInput.css", "ds-pi__textarea"],
  ];
  for (const [file, cls] of controls) {
    it(`.${cls} (${file})`, () => {
      const sizes = rules(read(file))
        .filter((r) => new RegExp(`\\.${cls}(?![\\w-])`).test(r.selector))
        .flatMap((r) => [...r.body.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1].trim()));
      expect(sizes.length).toBeGreaterThan(0);
      for (const s of sizes) expect(s).toMatch(/^max\(.+, var\(--ds-text-control-min\)\)$/);
    });
  }
});
