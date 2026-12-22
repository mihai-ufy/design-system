import { describe, it, expect, afterEach } from "vitest";
import { themeToCss, applyTheme, resetTheme, onColor, randomTheme, BASES, FONTS, DEFAULT_THEME } from "../packages/core/src/theme/theme";

afterEach(() => resetTheme());

describe("theme engine", () => {
  it("emits light and dark blocks with the accent", () => {
    const css = themeToCss({ ...DEFAULT_THEME, accent: "#ff0000" });
    expect(css).toContain(":root {");
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("--ds-primary: #ff0000");
  });
  it("scales radii from the base radius", () => {
    const css = themeToCss({ ...DEFAULT_THEME, radius: 12 });
    expect(css).toContain("--ds-radius-md: 12px");
    expect(css).toContain("--ds-radius-lg: 24px");
  });
  it("falls back on invalid accent and unknown base", () => {
    const css = themeToCss({ ...DEFAULT_THEME, accent: "nope", base: "x" });
    expect(css).toContain(`--ds-primary: ${DEFAULT_THEME.accent}`);
  });
  it("picks readable text on accents", () => {
    expect(onColor("#ffffff")).toBe("#000000");
    expect(onColor("#18181b")).toBe("#ffffff");
  });
  it("applyTheme replaces rather than stacks the style element", () => {
    applyTheme(DEFAULT_THEME); applyTheme({ ...DEFAULT_THEME, radius: 2 });
    expect(document.querySelectorAll("#ds-theme-overrides")).toHaveLength(1);
    resetTheme();
    expect(document.getElementById("ds-theme-overrides")).toBeNull();
  });
});

describe("randomTheme", () => {
  it("yields valid values", () => {
    for (let i = 0; i < 50; i++) {
      const t = randomTheme();
      expect(BASES.map((b) => b.name)).toContain(t.base);
      expect(FONTS.map((f) => f.value)).toContain(t.font);
      expect(t.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(t.radius).toBeGreaterThanOrEqual(0);
      expect(t.radius).toBeLessThanOrEqual(20);
      expect(t.shadow).toBeGreaterThanOrEqual(0);
      expect(t.shadow).toBeLessThanOrEqual(2);
    }
  });
});
