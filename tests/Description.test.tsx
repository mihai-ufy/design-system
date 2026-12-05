import { describe, it, expect } from "vitest";
import { getByRole } from "@testing-library/dom";
import { mount, settle, tap, useStyles } from "./helpers";
import { Description } from "../src/components/Description";

const tip = () => document.querySelector('[role="tooltip"]') as HTMLElement | null;
describe("Description", () => {
  it("renders title and content", () => {
    const { container } = mount(() => <Description title="Name">Bob</Description>);
    expect(container.querySelector(".ds-description__title")!.textContent).toBe("Name");
    expect(container.querySelector(".ds-description__content")!.textContent).toBe("Bob");
    expect(container.querySelector(".ds-description__hint")).toBeNull();
  });
  it("class and attrs forwarded; title not leaked as attribute", () => {
    const { container } = mount(() => <Description title="N" class="k" data-x="1" />);
    const r = container.querySelector(".ds-description")!;
    expect(r.className).toContain("k");
    expect(r.getAttribute("data-x")).toBe("1");
    expect(r.hasAttribute("title")).toBe(false);
  });
  it("the hint is a button named after its title, drawn with the circle-help icon", () => {
    const { container } = mount(() => <Description title="Build time" hint="Help text">x</Description>);
    const h = container.querySelector(".ds-description__hint")!;
    expect(getByRole(container, "button", { name: "More information Build time" })).toBe(h);
    expect(h.getAttribute("type")).toBe("button");
    expect(h.getAttribute("aria-label")).toBe("More information");
    expect(h.textContent).toBe("");
    const icon = h.querySelector("svg")!;
    expect(icon.getAttribute("data-icon")).toBe("circle-help");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ds-description__title")!.contains(h)).toBe(true);
    expect(container.querySelector(".ds-description__title")!.textContent).toBe("Build time");
  });
  it("two descriptions on a page have their own ids", () => {
    const { container } = mount(() => <><Description title="A" hint="a" /><Description title="B" hint="b" /></>);
    const [a, b] = container.querySelectorAll(".ds-description__hint");
    expect(getByRole(container, "button", { name: "More information A" })).toBe(a);
    expect(getByRole(container, "button", { name: "More information B" })).toBe(b);
    const ids = [...container.querySelectorAll("[id]")].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("focus shows the hint and describes the button with it", async () => {
    const { container, user } = mount(() => <Description title="N" hint="Help text">x</Description>);
    await user.tab(); await settle();
    const h = container.querySelector(".ds-description__hint")!;
    expect(document.activeElement).toBe(h);
    expect(tip()!.textContent).toBe("Help text");
    expect(h.getAttribute("aria-describedby")).toBe(tip()!.id);
  });
  it("a click or tap on the hint shows it and keeps it open; a second one hides it", async () => {
    const { container, user } = mount(() => <Description title="N" hint="Help text">x</Description>);
    const h = container.querySelector<HTMLElement>(".ds-description__hint")!;
    await tap(h);
    expect(tip()!.textContent).toBe("Help text");
    await tap(h);
    expect(tip()).toBeNull();
    await user.click(h); await settle();
    expect(tip()!.textContent).toBe("Help text");
    await user.unhover(h); await settle();
    expect(tip()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(tip()).toBeNull();
  });
  it("does not leak own props; exact class", () => {
    const { container } = mount(() => <Description title="T" hint="h" class="k">c</Description>);
    const r = container.querySelector(".ds-description")!;
    expect([...r.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(r.className).toBe("ds-description k");
    expect(mount(() => <Description title="T" />).container.querySelector(".ds-description")!.className.trim()).toBe("ds-description");
  });
  it("the hint button drops the browser's button look and is a 24px target", () => {
    useStyles("src/components/Description.css");
    const { container } = mount(() => <Description title="T" hint="h">c</Description>);
    const s = getComputedStyle(container.querySelector(".ds-description__hint")!);
    expect([s.width, s.height]).toEqual(["24px", "24px"]);
    expect(s.borderTopWidth === "0px" || s.borderTopStyle === "none").toBe(true);
    expect(s.paddingTop).toBe("0px");
    expect(s.cursor).toBe("help");
  });
});
