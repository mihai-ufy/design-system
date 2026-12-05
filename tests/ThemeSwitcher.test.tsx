import { describe, it, expect, vi, beforeEach } from "vitest";
import { mount, settle } from "./helpers";
import { ThemeSwitcher, ThemeToggle } from "../src/components/ThemeSwitcher";

const radios = (c: HTMLElement) => [...c.querySelectorAll('[role="radio"]')] as HTMLElement[];
const checked = (c: HTMLElement) => radios(c).filter((r) => r.getAttribute("aria-checked") === "true").map((r) => r.dataset.value);
const mm = (dark: boolean) => vi.stubGlobal("matchMedia", (q: string) => ({ matches: dark, media: q, addEventListener() {}, removeEventListener() {} }));

beforeEach(() => { delete document.documentElement.dataset.theme; document.head.querySelector('meta[name="theme-color"]')?.remove(); mm(false); });

describe("ThemeSwitcher", () => {
  it("radiogroup with three labelled radios, default system", () => {
    const { container } = mount(() => <ThemeSwitcher />);
    const g = container.firstElementChild!;
    expect(g.getAttribute("role")).toBe("radiogroup");
    expect(g.getAttribute("aria-label")).toBe("Theme");
    expect(radios(container).map((r) => r.getAttribute("aria-label"))).toEqual(["Light", "System", "Dark"]);
    expect(radios(container).map((r) => r.title)).toEqual(["Light", "System", "Dark"]);
    expect(checked(container)).toEqual(["system"]);
    expect(radios(container).map((r) => r.getAttribute("tabindex"))).toEqual(["-1", "0", "-1"]);
    expect(radios(container).every((r) => (r as HTMLButtonElement).type === "button")).toBe(true);
  });
  it("custom aria-label and class", () => {
    const { container } = mount(() => <ThemeSwitcher aria-label="Mode" class="c" />);
    expect(container.firstElementChild!.getAttribute("aria-label")).toBe("Mode");
    expect(container.firstElementChild!.className).toContain("ds-theme");
    expect(container.firstElementChild!.className).toContain("c");
  });
  it("defaultValue selects initial", () => {
    const { container } = mount(() => <ThemeSwitcher defaultValue="dark" />);
    expect(checked(container)).toEqual(["dark"]);
  });
  it("defaults to html data-theme when set", () => {
    document.documentElement.dataset.theme = "dark";
    const a = mount(() => <ThemeSwitcher />);
    expect(checked(a.container)).toEqual(["dark"]);
    document.documentElement.dataset.theme = "light";
    const b = mount(() => <ThemeSwitcher />);
    expect(checked(b.container)).toEqual(["light"]);
  });
  it("click selects, applies theme, fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ThemeSwitcher onChange={fn} />);
    await user.click(radios(container)[2]); await settle();
    expect(fn).toHaveBeenCalledWith("dark");
    expect(checked(container)).toEqual(["dark"]);
    expect(document.documentElement.dataset.theme).toBe("dark");
    await user.click(radios(container)[0]); await settle();
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(checked(container)).toEqual(["light"]);
  });
  it("system follows prefers-color-scheme", async () => {
    mm(true);
    const { container, user } = mount(() => <ThemeSwitcher defaultValue="light" />);
    await user.click(radios(container)[1]); await settle();
    expect(document.documentElement.dataset.theme).toBe("dark");
    mm(false);
    await user.click(radios(container)[0]);
    await user.click(radios(container)[1]); await settle();
    expect(document.documentElement.dataset.theme).toBe("light");
  });
  it("arrow keys move selection with wrap and focus", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ThemeSwitcher defaultValue="system" onChange={fn} />);
    await user.tab();
    expect(document.activeElement).toBe(radios(container)[1]);
    await user.keyboard("{ArrowRight}"); await settle();
    expect(checked(container)).toEqual(["dark"]);
    expect(document.activeElement).toBe(radios(container)[2]);
    await user.keyboard("{ArrowRight}"); await settle();
    expect(checked(container)).toEqual(["light"]);
    expect(document.activeElement).toBe(radios(container)[0]);
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(checked(container)).toEqual(["dark"]);
    await user.keyboard("{ArrowUp}"); await settle();
    expect(checked(container)).toEqual(["system"]);
    await user.keyboard("{ArrowDown}"); await settle();
    expect(checked(container)).toEqual(["dark"]);
    expect(fn).toHaveBeenCalledTimes(5);
  });
  it("arrow keys step from the focused radio when the theme changed elsewhere under it", async () => {
    const { container, user } = mount(() => <><ThemeSwitcher defaultValue="system" /><ThemeSwitcher class="other" /></>);
    const [a, b] = [container.querySelector<HTMLElement>(".ds-theme:not(.other)")!, container.querySelector<HTMLElement>(".ds-theme.other")!];
    await user.click(radios(b)[0]); await settle(); // the other switcher picks Light; this one follows
    expect(checked(a)).toEqual(["light"]);
    radios(a)[1].focus(); // focus was on System, now unchecked
    await user.keyboard("{ArrowRight}"); await settle();
    expect(checked(a)).toEqual(["dark"]); // System's next, not Light's
    expect(document.activeElement).toBe(radios(a)[2]);
  });
  it("other keys do nothing", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ThemeSwitcher onChange={fn} />);
    await user.tab();
    await user.keyboard("a{Tab}");
    expect(fn).not.toHaveBeenCalled();
    expect(checked(container)).toEqual(["system"]);
  });
  it("Space/Enter activates focused radio", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ThemeSwitcher onChange={fn} />);
    radios(container)[0].focus();
    await user.keyboard("{Enter}"); await settle();
    expect(fn).toHaveBeenCalledWith("light");
  });
});

describe("ThemeToggle", () => {
  const btn = (c: HTMLElement) => c.querySelector("button")!;
  it("icon button labelled with the theme it switches to", () => {
    const { container } = mount(() => <ThemeToggle class="c" />);
    const b = btn(container);
    expect(b.type).toBe("button");
    expect(b.className).toContain("ds-theme-toggle");
    expect(b.className).toContain("c");
    expect(b.getAttribute("aria-label")).toBe("Switch to dark theme");
    expect(b.title).toBe("Switch to dark theme");
    expect(b.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("flips light and dark, fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ThemeToggle onChange={fn} />);
    await user.click(btn(container)); await settle();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(fn).toHaveBeenLastCalledWith("dark");
    expect(btn(container).getAttribute("aria-label")).toBe("Switch to light theme");
    expect(btn(container).querySelector("svg")!.getAttribute("data-icon")).toBe("sun");
    await user.click(btn(container)); await settle();
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(fn).toHaveBeenLastCalledWith("light");
    expect(btn(container).querySelector("svg")!.getAttribute("data-icon")).toBe("moon");
  });
  it("from system, flips what the OS shows", async () => {
    mm(true);
    document.documentElement.dataset.theme = "dark";
    const { container, user } = mount(() => <ThemeToggle />);
    expect(btn(container).getAttribute("aria-label")).toBe("Switch to light theme");
    await user.click(btn(container)); await settle();
    expect(document.documentElement.dataset.theme).toBe("light");
  });
  it("stays in sync with ThemeSwitcher both ways", async () => {
    const { container, user } = mount(() => <><ThemeSwitcher /><ThemeToggle /></>);
    await user.click(container.querySelector<HTMLElement>(".ds-theme-toggle")!); await settle();
    expect(checked(container)).toEqual(["dark"]);
    await user.click(radios(container)[0]); await settle();
    expect(container.querySelector(".ds-theme-toggle")!.getAttribute("aria-label")).toBe("Switch to dark theme");
  });
  it("updates meta theme-color when the page has one", async () => {
    const meta = document.createElement("meta");
    meta.name = "theme-color"; meta.content = "#ffffff";
    document.head.appendChild(meta);
    document.documentElement.style.setProperty("--ds-surface", "#123456");
    const { container, user } = mount(() => <ThemeToggle />);
    await user.click(btn(container)); await settle();
    expect(meta.content).toBe("#123456");
    document.documentElement.style.removeProperty("--ds-surface");
  });
});
