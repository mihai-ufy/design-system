import { describe, it, expect, afterEach } from "vitest";
import { themeToCss, applyTheme, resetTheme, onColor, DEFAULT_THEME } from "../src/theme/theme";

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
