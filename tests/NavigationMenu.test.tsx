import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { NavigationMenu } from "../packages/core/src/components/NavigationMenu";

const items = [
  { value: "docs", label: "Docs", href: "/docs", active: true },
  { value: "products", label: "Products", content: <a href="/p1">Product one</a> },
  { value: "more", label: "More", content: <span>More stuff</span> },
  { value: "off", label: "Off", href: "/off", disabled: true },
];
const trig = (c: HTMLElement, v: string) => c.querySelector<HTMLElement>(`.ds-navigation-menu__trigger[data-value="${v}"]`)!;
const panel = (c: HTMLElement, v: string) => c.querySelector<HTMLElement>(`#${CSS.escape(trig(c, v).getAttribute("aria-controls")!)}`)!;

describe("NavigationMenu", () => {
  it("renders nav landmark with list and default label", () => {
    const { container } = mount(() => <NavigationMenu items={items} />);
    const nav = container.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Main");
    expect(nav.querySelectorAll("li").length).toBe(4);
  });
  it("custom aria-label, class merge, attrs, no prop leak", () => {
    const { container } = mount(() => <NavigationMenu items={items} aria-label="Site" class="x" data-a="1" />);
    const nav = container.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Site");
    expect(nav.className).toBe("ds-navigation-menu x");
    expect(nav.getAttribute("data-a")).toBe("1");
    expect(nav.hasAttribute("items")).toBe(false);
  });
  it("links: href, aria-current, disabled", () => {
    const { container } = mount(() => <NavigationMenu items={items} />);
    const links = container.querySelectorAll(".ds-navigation-menu__link");
    expect(links[0].getAttribute("href")).toBe("/docs");
    expect(links[0].getAttribute("aria-current")).toBe("page");
    expect(links[1].getAttribute("aria-disabled")).toBe("true");
    expect(links[1].hasAttribute("href")).toBe(false);
  });
  it("triggers start collapsed with ARIA wiring", () => {
    const { container } = mount(() => <NavigationMenu items={items} />);
    const t = trig(container, "products");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(panel(container, "products").hidden).toBe(true);
  });
  it("click opens and closes panel", async () => {
    const { container, user, settle } = mount(() => <NavigationMenu items={items} />);
    await user.click(trig(container, "products")); await settle();
    expect(trig(container, "products").getAttribute("aria-expanded")).toBe("true");
    expect(panel(container, "products").hidden).toBe(false);
    await user.click(trig(container, "products")); await settle();
    expect(panel(container, "products").hidden).toBe(true);
  });
  it("opening another closes the first", async () => {
    const { container, user, settle } = mount(() => <NavigationMenu items={items} />);
    await user.click(trig(container, "products")); await settle();
    await user.click(trig(container, "more")); await settle();
    expect(panel(container, "products").hidden).toBe(true);
    expect(panel(container, "more").hidden).toBe(false);
  });
  it("Escape closes and returns focus to trigger", async () => {
    const { container, user, settle } = mount(() => <NavigationMenu items={items} />);
    await user.click(trig(container, "products")); await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(panel(container, "products").hidden).toBe(true);
    expect(document.activeElement).toBe(trig(container, "products"));
  });
  it("outside pointerdown closes", async () => {
    const { container, user, settle } = mount(() => <NavigationMenu items={items} />);
    await user.click(trig(container, "products")); await settle();
    await user.click(document.body); await settle();
    expect(panel(container, "products").hidden).toBe(true);
  });
  it("arrow keys move focus between top-level items", async () => {
    const { container, user, settle } = mount(() => <NavigationMenu items={items} />);
    (container.querySelector(".ds-navigation-menu__link") as HTMLElement).focus();
    await user.keyboard("{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(trig(container, "products"));
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(document.activeElement?.getAttribute("data-value")).toBe("docs");
    await user.keyboard("{End}"); await settle();
    expect(document.activeElement?.getAttribute("data-value")).toBe("more");
  });
  it("disabled trigger does not open", async () => {
    const { container, user, settle } = mount(() => <NavigationMenu items={[{ value: "a", label: "A", content: "x", disabled: true }]} />);
    await user.click(trig(container, "a")); await settle();
    expect(trig(container, "a").getAttribute("aria-expanded")).toBe("false");
  });
  it("degenerate items sanitize into usable, unique controls", () => {
    const { container } = mount(() => <NavigationMenu items={[
      { value: "ok", label: "OK", href: "/ok" },
      { value: "js", label: "JS", href: "javascript:alert(1)" },
      { value: "tab", label: "Tab", href: "java\tscript:alert(1)" },
      { value: "dead", label: "Dead" },
      { value: "blank-label", label: "   ", href: "/b" },
      { value: "blank-content", label: "Blank panel", content: "", href: "/fallback" },
      { value: "ok", label: "Duplicate", content: "second" },
      { value: "", label: "Blank value", href: "/x" },
      { value: 42 as never, label: "Numeric value", href: "/y" },
      { label: "No value", href: "/z" } as never,
      null as never, "junk" as never,
      { value: "stringy", label: "Stringy", href: "/s", disabled: "false" as never, active: "yes" as never },
      { value: "panel", label: "Panel", content: "body", href: "javascript:alert(1)" },
    ]} />);
    const values = [...container.querySelectorAll("[data-value]")].map((e) => e.getAttribute("data-value"));
    expect(values).toEqual(["ok", "blank-content", "stringy", "panel"]);
    expect([...container.querySelectorAll("[id]")].map((e) => e.id)).toEqual([...new Set([...container.querySelectorAll("[id]")].map((e) => e.id))]);
    const links = [...container.querySelectorAll(".ds-navigation-menu__link")];
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["/ok", "/fallback", "/s"]);
    // Only boolean true disables or marks current; a blank panel falls back to its href, content wins over a dangerous href.
    expect(links[2].hasAttribute("aria-disabled")).toBe(false);
    expect(container.querySelectorAll("[aria-current]").length).toBe(0);
    expect(trig(container, "panel").getAttribute("aria-expanded")).toBe("false");
    expect(panel(container, "panel").textContent).toBe("body");
  });
  it("non-array or empty items draw no landmark, and a blank aria-label reads as Main", () => {
    for (const bad of [undefined, null, "x", {}, []] as never[])
      expect(mount(() => <NavigationMenu items={bad} />).container.querySelector("nav")).toBeNull();
    const { container } = mount(() => <NavigationMenu aria-label="   " items={[{ value: "a", label: "A", href: "/a" }]} />);
    expect(container.querySelector("nav")!.getAttribute("aria-label")).toBe("Main");
  });
  it("Escape returns focus for a value that is not a selector", async () => {
    const { container, user, settle } = mount(() => <NavigationMenu items={[{ value: 'a" ] x[', label: "Q", content: "panel" }]} />);
    const t = container.querySelector(".ds-navigation-menu__trigger") as HTMLElement;
    await user.click(t); await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(t);
  });
});

describe("NavigationMenu CSS", () => {
  it("caps the panel at the viewport, anchors it to the inline-end when aligned, and breaks long labels", () => {
    const css = readFileSync("packages/core/src/components/NavigationMenu.css", "utf8");
    expect(css).toMatch(/\.ds-navigation-menu__panel \{[^}]*box-sizing: border-box[^}]*min-width: min\(240px, calc\(100vw - 16px\)\)[^}]*max-width: calc\(100vw - 16px\)/);
    expect(css).toMatch(/\.ds-navigation-menu__panel\[data-align="end"\] \{ inset-inline-start: auto; inset-inline-end: 0; \}/);
    expect(css).toMatch(/\.ds-navigation-menu__trigger, \.ds-navigation-menu__link \{[^}]*min-width: 0[^}]*max-width: 100%[^}]*overflow-wrap: anywhere/);
  });
});
