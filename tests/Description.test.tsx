import { describe, it, expect } from "vitest";
import { getByRole } from "@testing-library/dom";
import { mount, settle, tap, useStyles } from "./helpers";
import { Description } from "../packages/core/src/components/Description";
import type { JSX } from "@solidjs/web";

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
    useStyles("packages/core/src/components/Description.css");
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

describe("Description degenerate props", () => {
  // Blank parts draw nothing (as in Collapse/Card): a blank title takes its hint button with it, since the button
  // is named after the title, and a blank hint would open an empty tooltip.
  it.each<[string, () => JSX.Element, { title: boolean; hint: boolean; content: boolean }]>([
    ["blank title draws no title row or hint; content stays", () => <Description title={"   "} hint="Help">x</Description>, { title: false, hint: false, content: true }],
    ["empty title draws no title row", () => <Description title="">x</Description>, { title: false, hint: false, content: true }],
    ["null title draws no title row", () => <Description title={null as never}>x</Description>, { title: false, hint: false, content: true }],
    ["whitespace hint draws no button", () => <Description title="T" hint={"   "}>x</Description>, { title: true, hint: false, content: true }],
    ["empty hint draws no button", () => <Description title="T" hint="">x</Description>, { title: true, hint: false, content: true }],
    ["blank children draw no content box", () => <Description title="T">{"   "}</Description>, { title: true, hint: false, content: false }],
    ["no children draw no content box", () => <Description title="T" />, { title: true, hint: false, content: false }],
    ["all blank draws only the root", () => <Description title=" " hint=" ">{""}</Description>, { title: false, hint: false, content: false }],
    ["usable parts all draw", () => <Description title="T" hint="h">x</Description>, { title: true, hint: true, content: true }],
  ])("%s", (_, ui, want) => {
    const { container } = mount(ui);
    expect(!!container.querySelector(".ds-description__title")).toBe(want.title);
    expect(!!container.querySelector(".ds-description__hint")).toBe(want.hint);
    expect(!!container.querySelector(".ds-description__content")).toBe(want.content);
  });

  it("title and content break long words inside a narrow host; the hint keeps its target inside it", () => {
    useStyles("packages/core/src/components/Description.css");
    const { container } = mount(() => <Description title="LongTitle" hint="Help">LongContent</Description>);
    const root = container.querySelector(".ds-description")!;
    const row = container.querySelector(".ds-description__title")!;
    const span = row.querySelector("span")!;
    const hint = container.querySelector(".ds-description__hint")!;
    const content = container.querySelector(".ds-description__content")!;
    // The title row is full width but capped, and the title span shrinks below its longest word; the hint does
    // not shrink, and no negative inline-end margin pushes its box past the host.
    expect([getComputedStyle(root).minWidth, getComputedStyle(root).maxWidth]).toEqual(["0px", "100%"]);
    expect([getComputedStyle(row).display, getComputedStyle(row).maxWidth]).toEqual(["flex", "100%"]);
    expect([getComputedStyle(span).minWidth, getComputedStyle(span).overflowWrap]).toEqual(["0px", "anywhere"]);
    expect([getComputedStyle(row.querySelector(".ds-tooltip-trigger")!).flexShrink, getComputedStyle(row.querySelector(".ds-tooltip-trigger")!).flexBasis]).toEqual(["0", "auto"]);
    expect([getComputedStyle(hint).flexShrink, getComputedStyle(hint).marginRight]).toEqual(["0", "0px"]);
    expect(getComputedStyle(content).overflowWrap).toBe("anywhere");
  });
});
