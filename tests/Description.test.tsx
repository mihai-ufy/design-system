import { describe, it, expect } from "vitest";
import { getByRole } from "@testing-library/dom";
import { mount, settle, tap, useStyles } from "./helpers";
import { Description } from "../src/components/Description";

const tip = () => document.querySelector('[role="tooltip"]') as HTMLElement | null;
describe("Description", () => {
  it("renders title and content; forwards class and attributes, not its own props", () => {
    const { container } = mount(() => <Description title="Name">Bob</Description>);
    const r = container.querySelector(".ds-description")!;
    expect(r.className).toBe("ds-description");
    expect([...r.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(container.querySelector(".ds-description__title")!.textContent).toBe("Name");
    expect(container.querySelector(".ds-description__content")!.textContent).toBe("Bob");
    expect(container.querySelector(".ds-description__hint")).toBeNull();
    const o = mount(() => <Description title="T" hint="h" class="k" data-x="1">c</Description>);
    const r2 = o.container.querySelector(".ds-description")!;
    expect(r2.className).toBe("ds-description k");
    expect([...r2.attributes].map((a) => a.name).sort()).toEqual(["class", "data-x"]);
    expect(r2.getAttribute("data-x")).toBe("1");
  });
  it("the hint is a 24px button named after its title, drawn with the circle-help icon; each Description has its own ids", () => {
    useStyles("src/components/Description.css");
    const { container } = mount(() => <><Description title="Build time" hint="Help text">x</Description><Description title="B" hint="b" /></>);
    const [h, b] = container.querySelectorAll(".ds-description__hint");
    expect(getByRole(container, "button", { name: "More information Build time" })).toBe(h);
    expect(getByRole(container, "button", { name: "More information B" })).toBe(b);
    const ids = [...container.querySelectorAll("[id]")].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(h.getAttribute("type")).toBe("button");
    expect(h.getAttribute("aria-label")).toBe("More information");
    expect(h.textContent).toBe("");
    const icon = h.querySelector("svg")!;
    expect(icon.getAttribute("data-icon")).toBe("circle-help");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ds-description__title")!.contains(h)).toBe(true);
    expect(container.querySelector(".ds-description__title")!.textContent).toBe("Build time");
    // Drops the browser's button look.
    const s = getComputedStyle(h);
    expect([s.width, s.height]).toEqual(["24px", "24px"]);
    expect(s.borderTopWidth === "0px" || s.borderTopStyle === "none").toBe(true);
    expect(s.paddingTop).toBe("0px");
    expect(s.cursor).toBe("help");
  });
  it("a click or tap on the hint shows it and keeps it open, a second one hides it; focus shows it and Space toggles it", async () => {
    const { container, user } = mount(() => <><Description title="N" hint="Help text">x</Description><button>after</button></>);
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
    expect(h.hasAttribute("aria-describedby")).toBe(false);
    await user.tab(); await user.tab({ shift: true }); await settle();
    expect(document.activeElement).toBe(h);
    expect(tip()!.textContent).toBe("Help text");
    expect(h.getAttribute("aria-describedby")).toBe(tip()!.id);
    await user.keyboard(" "); await settle();
    expect(tip()).not.toBeNull();
    await user.keyboard(" "); await settle();
    expect(tip()).toBeNull();
  });
});
