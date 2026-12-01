import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { NavigationMenu } from "../src/components/NavigationMenu";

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
});
