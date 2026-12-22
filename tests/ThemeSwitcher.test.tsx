import { describe, it, expect, vi, beforeEach } from "vitest";
import { mount, settle, painted, useStyles } from "./helpers";
import { ThemeSwitcher, ThemeToggle, type Theme, type ThemeSwitcherProps, type ThemeToggleProps } from "../packages/core/src/components/ThemeSwitcher";

const html = document.documentElement;
const radios = (c: Element) => [...c.querySelectorAll<HTMLElement>('[role="radio"]')];
const checked = (c: Element) => radios(c).filter((r) => r.getAttribute("aria-checked") === "true").map((r) => r.dataset.value);
const attrs = (e: Element) => Object.fromEntries([...e.attributes].map((a) => [a.name, a.value]));
const mm = (dark: boolean) => vi.stubGlobal("matchMedia", (q: string) => ({ matches: dark, media: q, addEventListener() {}, removeEventListener() {} }));
/** The style apply() adds to switch transitions off until the next frame. */
const pauses = () => [...document.head.querySelectorAll("style")].filter((s) => s.textContent!.includes("transition:none")).length;
/** A `<meta name="theme-color">` and a --ds-surface for syncThemeColor to copy into it. */
const themeColorMeta = (surface: string) => {
  const meta = document.createElement("meta");
  meta.name = "theme-color"; meta.content = "#ffffff";
  document.head.appendChild(meta);
  html.style.setProperty("--ds-surface", surface);
  return meta;
};

beforeEach(async () => {
  await painted(); // lets a previous test's transition pause end
  delete html.dataset.theme;
  html.removeAttribute("style");
  document.head.querySelector('meta[name="theme-color"]')?.remove();
  mm(false);
});

describe("ThemeSwitcher", () => {
  const option = (value: Theme, label: string, on: Theme) => ({
    type: "button", role: "radio", class: "ds-theme__option", "data-value": value, "aria-checked": String(value === on), "aria-label": label, title: label, tabindex: value === on ? "0" : "-1",
  });
  it.each<[ThemeSwitcherProps, string | undefined, Theme, Record<string, string>?]>([
    [{}, undefined, "system"],
    [{ defaultValue: "dark" }, undefined, "dark"],
    [{}, "dark", "dark"],
    [{}, "light", "light"],
    [{ defaultValue: "system" }, "dark", "system"],
    // Only "light" and "dark" are read from <html>.
    [{}, "sepia", "system"],
    // An unknown or empty defaultValue reads as unset: fall back to <html>, else "system", so exactly one radio is checked and tabbable.
    [{ defaultValue: "sepia" as Theme }, "dark", "dark"],
    [{ defaultValue: "" as Theme }, undefined, "system"],
    // A blank group name falls back to "Theme".
    [{ "aria-label": "  " }, undefined, "system"],
    [{ "aria-label": "Mode", class: "c", id: "t", "data-x": "y" }, undefined, "system", { "aria-label": "Mode", class: "ds-theme c", id: "t", "data-x": "y" }],
  ])("renders %j with <html data-theme=%s>: three labelled radios with %s checked and tabbable; mounting leaves data-theme alone", (props, theme, on, group = {}) => {
    if (theme) html.dataset.theme = theme;
    useStyles("packages/core/src/components/ThemeSwitcher.css");
    const { container } = mount(() => <ThemeSwitcher {...props} />);
    // No UA button padding (it would floor every option at 12px and shrink the icon's box), and the icon
    // caps at the option instead of spilling past a squeezed one.
    const first = radios(container)[0];
    expect(getComputedStyle(first).padding).toBe("0px");
    expect(getComputedStyle(first.querySelector("svg")!).width).toContain("16px");
    const g = container.firstElementChild!;
    expect({
      group: attrs(g),
      radios: radios(g).map(attrs),
      icons: radios(g).map((r) => [r.querySelector("svg")!.getAttribute("data-icon"), r.querySelector("svg")!.getAttribute("aria-hidden")]),
      theme: html.dataset.theme,
    }).toEqual({
      group: { role: "radiogroup", "aria-label": "Theme", class: "ds-theme", ...group },
      radios: [option("light", "Light", on), option("system", "System", on), option("dark", "Dark", on)],
      icons: [["sun", "true"], ["monitor", "true"], ["moon", "true"]],
      theme,
    });
  });

  it("a click, Enter or Space picks a theme, also the one already checked: checks it, sets data-theme (System resolves prefers-color-scheme then), pauses transitions for a frame, copies the surface colour into meta theme-color and reports onChange", async () => {
    const meta = themeColorMeta("#123456");
    const fn = vi.fn();
    const { container, user } = mount(() => <ThemeSwitcher onChange={fn} />);
    const [light, system, dark] = radios(container);
    const state = () => [checked(container), html.dataset.theme, fn.mock.calls.at(-1)];
    await user.click(dark); await settle();
    expect([...state(), meta.content, pauses()]).toEqual([["dark"], "dark", ["dark"], "#123456", 1]);
    await painted();
    expect(pauses()).toBe(0);
    await user.click(light); await settle();
    expect(state()).toEqual([["light"], "light", ["light"]]);
    mm(true);
    await user.click(system); await settle();
    expect(state()).toEqual([["system"], "dark", ["system"]]);
    mm(false);
    await user.click(system); await settle();
    expect(state()).toEqual([["system"], "light", ["system"]]);
    dark.focus();
    await user.keyboard("{Enter}"); await settle();
    expect(state()).toEqual([["dark"], "dark", ["dark"]]);
    light.focus();
    await user.keyboard(" "); await settle();
    expect(state()).toEqual([["light"], "light", ["light"]]);
    expect(fn).toHaveBeenCalledTimes(6);
  });

  it("arrow keys move and select with wrap and move focus along (Left/Right mirrored in RTL, default action prevented); other keys and Tab do nothing; an own onKeyDown is dropped", async () => {
    const [fn, onKeyDown] = [vi.fn(), vi.fn()];
    const { container, user } = mount(() => <ThemeSwitcher onChange={fn} onKeyDown={onKeyDown} />);
    const r = radios(container);
    await user.tab();
    expect(document.activeElement).toBe(r[1]);
    const press = (key: string) => { const e = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }); document.activeElement!.dispatchEvent(e); return e.defaultPrevented; };
    expect(press("a")).toBe(false);
    await user.keyboard("a"); await settle();
    expect([checked(container), fn.mock.calls]).toEqual([["system"], []]);
    expect(press("ArrowDown")).toBe(true);
    await settle();
    expect([checked(container), document.activeElement]).toEqual([["dark"], r[2]]);
    for (const [key, i, theme] of [["{ArrowRight}", 0, "light"], ["{ArrowLeft}", 2, "dark"], ["{ArrowUp}", 1, "system"], ["{ArrowRight}", 2, "dark"]] as const) {
      await user.keyboard(key); await settle();
      expect([key, checked(container), document.activeElement, html.dataset.theme]).toEqual([key, [theme], r[i], theme === "system" ? "light" : theme]);
    }
    (container.firstElementChild as HTMLElement).style.direction = "rtl";
    for (const [key, i, theme] of [["{ArrowLeft}", 0, "light"], ["{ArrowRight}", 2, "dark"], ["{ArrowDown}", 0, "light"], ["{ArrowUp}", 2, "dark"]] as const) {
      await user.keyboard(key); await settle();
      expect(["rtl", key, checked(container), document.activeElement]).toEqual(["rtl", key, [theme], r[i]]);
    }
    await user.keyboard("{Tab}"); await settle();
    expect([fn.mock.calls.flat(), checked(container), document.activeElement]).toEqual([["dark", "light", "dark", "system", "dark", "light", "dark", "light", "dark"], ["dark"], document.body]);
    expect(onKeyDown).not.toHaveBeenCalled();
  });
});

describe("ThemeToggle", () => {
  const btn = (c: HTMLElement) => c.querySelector("button")!;
  it.each<[string | undefined, ThemeToggleProps, Record<string, string>, string]>([
    [undefined, {}, { type: "button", class: "ds-theme-toggle", "aria-label": "Switch to dark theme", title: "Switch to dark theme" }, "moon"],
    ["dark", {}, { type: "button", class: "ds-theme-toggle", "aria-label": "Switch to light theme", title: "Switch to light theme" }, "sun"],
    ["dark", { "aria-label": "Theme", title: "Change theme", class: "c", id: "t" }, { type: "button", class: "ds-theme-toggle c", "aria-label": "Theme", title: "Change theme", id: "t" }, "sun"],
    // A blank name falls back to the dynamic one, and title follows a passed aria-label (docs: "Same as aria-label").
    [undefined, { "aria-label": "  " }, { type: "button", class: "ds-theme-toggle", "aria-label": "Switch to dark theme", title: "Switch to dark theme" }, "moon"],
    ["dark", { "aria-label": "Theme" }, { type: "button", class: "ds-theme-toggle", "aria-label": "Theme", title: "Theme" }, "sun"],
  ])("with <html data-theme=%s>, renders %j: an icon button labelled with the theme a tap switches to", (theme, props, expected, icon) => {
    if (theme) html.dataset.theme = theme;
    useStyles("packages/core/src/components/ThemeSwitcher.css");
    const b = btn(mount(() => <ThemeToggle {...props} />).container);
    // Gives up width to a narrower host (min-width: min(36px, 100%)) instead of pushing past it.
    expect(getComputedStyle(b).minWidth).toContain("36px");
    expect(getComputedStyle(b.querySelector("svg")!).width).toContain("18px");
    const svg = b.querySelector("svg")!;
    expect([attrs(b), svg.getAttribute("data-icon"), svg.getAttribute("aria-hidden"), html.dataset.theme]).toEqual([expected, icon, "true", theme]);
  });

  it("a tap flips data-theme between light and dark, updating its label, title, icon and meta theme-color", async () => {
    const meta = themeColorMeta("#123456");
    const { container, user } = mount(() => <ThemeToggle />);
    const b = btn(container);
    const state = () => [html.dataset.theme, b.getAttribute("aria-label"), b.title, b.querySelector("svg")!.getAttribute("data-icon"), meta.content];
    await user.click(b); await settle();
    expect(state()).toEqual(["dark", "Switch to light theme", "Switch to light theme", "sun", "#123456"]);
    html.style.setProperty("--ds-surface", "#abcdef");
    await user.click(b); await settle();
    expect(state()).toEqual(["light", "Switch to dark theme", "Switch to dark theme", "moon", "#abcdef"]);
  });
});

describe("ThemeSwitcher and ThemeToggle together", () => {
  it("a pick in one mounted switcher or toggle updates the others and calls their onChange when their value changes (System included); arrows step from the focused radio when the theme changed under it; from System the toggle flips what the OS shows", async () => {
    mm(true);
    const [fnS, fnT] = [vi.fn(), vi.fn()];
    const { container, user } = mount(() => <><ThemeSwitcher /><ThemeSwitcher class="other" onChange={fnS} /><ThemeToggle onChange={fnT} /></>);
    const [a, b] = container.querySelectorAll<HTMLElement>(".ds-theme");
    const toggle = container.querySelector<HTMLElement>(".ds-theme-toggle")!;
    const state = () => [checked(a), checked(b), html.dataset.theme, toggle.getAttribute("aria-label")];
    await user.click(toggle); await settle();
    expect(state()).toEqual([["dark"], ["dark"], "dark", "Switch to light theme"]);
    await user.click(radios(b)[0]); await settle();
    expect(state()).toEqual([["light"], ["light"], "light", "Switch to dark theme"]);
    radios(a)[1].focus(); // System, unchecked now
    await user.keyboard("{ArrowRight}"); await settle();
    expect([...state(), document.activeElement]).toEqual([["dark"], ["dark"], "dark", "Switch to light theme", radios(a)[2]]); // System's next, not Light's
    await user.click(radios(a)[1]); await settle(); // the OS is dark
    expect(state()).toEqual([["system"], ["system"], "dark", "Switch to light theme"]);
    await user.click(radios(a)[1]); await settle(); // already System everywhere: no onChange for the others
    expect([...state(), fnS.mock.calls.length, fnT.mock.calls.length]).toEqual([["system"], ["system"], "dark", "Switch to light theme", 4, 4]);
    await user.click(toggle); await settle();
    expect(state()).toEqual([["light"], ["light"], "light", "Switch to dark theme"]);
    expect([fnS.mock.calls.flat(), fnT.mock.calls.flat()]).toEqual([["dark", "light", "dark", "system", "light"], ["dark", "light", "dark", "system", "light"]]);
  });
});
