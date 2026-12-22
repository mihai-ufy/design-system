import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "../packages/core/src/components/Accordion";

const ui = (p: any = {}) => () => (
  <Accordion {...p}>
    <AccordionItem value="a"><AccordionTrigger>One</AccordionTrigger><AccordionContent>Body A</AccordionContent></AccordionItem>
    <AccordionItem value="b"><AccordionTrigger>Two</AccordionTrigger><AccordionContent>Body B</AccordionContent></AccordionItem>
    <AccordionItem value="c" disabled><AccordionTrigger>Three</AccordionTrigger><AccordionContent>Body C</AccordionContent></AccordionItem>
  </Accordion>
);
const btn = (c: HTMLElement, n: number) => c.querySelectorAll<HTMLButtonElement>("button")[n];

describe("Accordion", () => {
  it("renders classes and merges custom class", () => {
    const { container } = mount(ui({ class: "x" }));
    const root = container.querySelector(".ds-accordion")!;
    expect(root.classList.contains("x")).toBe(true);
    expect(container.querySelectorAll(".ds-accordion__item").length).toBe(3);
    expect(container.querySelector("h3.ds-accordion__header")).toBeTruthy();
  });
  it("starts collapsed with aria-expanded=false", () => {
    const { container } = mount(ui());
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("false");
  });
  it("opens on click and sets aria-controls", async () => {
    const { container, user, settle } = mount(ui());
    await user.click(btn(container, 0));
    await settle();
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("true");
    const id = btn(container, 0).getAttribute("aria-controls")!;
    const region = document.getElementById(id)!;
    expect(region.textContent).toContain("Body A");
    expect(region.getAttribute("role")).toBe("region");
  });
  it("single mode closes the other item and is collapsible", async () => {
    const { container, user, settle } = mount(ui());
    await user.click(btn(container, 0)); await settle();
    await user.click(btn(container, 1)); await settle();
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("false");
    expect(btn(container, 1).getAttribute("aria-expanded")).toBe("true");
    await user.click(btn(container, 1)); await settle();
    expect(btn(container, 1).getAttribute("aria-expanded")).toBe("false");
  });
  it("collapsible=false keeps the open item open", async () => {
    const { container, user, settle } = mount(ui({ collapsible: false, defaultValue: ["a"] }));
    await user.click(btn(container, 0)); await settle();
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("true");
  });
  it("multiple mode allows several open", async () => {
    const { container, user, settle } = mount(ui({ type: "multiple" }));
    await user.click(btn(container, 0)); await settle();
    await user.click(btn(container, 1)); await settle();
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("true");
    expect(btn(container, 1).getAttribute("aria-expanded")).toBe("true");
  });
  it("defaultValue opens item; onValueChange fires", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(ui({ defaultValue: ["b"], onValueChange: fn }));
    expect(btn(container, 1).getAttribute("aria-expanded")).toBe("true");
    await user.click(btn(container, 0)); await settle();
    expect(fn).toHaveBeenCalledWith(["a"]);
  });
  it("disabled item cannot be opened", async () => {
    const { container, user, settle } = mount(ui());
    await user.click(btn(container, 2)); await settle();
    expect(btn(container, 2).disabled || btn(container, 2).hasAttribute("data-disabled")).toBe(true);
    expect(btn(container, 2).getAttribute("aria-expanded")).toBe("false");
  });
  it("keyboard: Enter toggles, ArrowDown moves focus", async () => {
    const { container, user, settle } = mount(ui());
    btn(container, 0).focus();
    await user.keyboard("{Enter}"); await settle();
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(btn(container, 1));
  });
});

describe("Accordion classes", () => {
  it("no stray whitespace and custom classes reach each part", () => {
    const { container } = mount(() => (
      <Accordion class="r"><AccordionItem value="a" class="i"><AccordionTrigger class="t">T</AccordionTrigger><AccordionContent class="c">B</AccordionContent></AccordionItem></Accordion>
    ));
    expect(container.querySelector(".ds-accordion")!.className).toBe("ds-accordion r");
    expect(container.querySelector(".ds-accordion__item")!.classList.contains("i")).toBe(true);
    expect(container.querySelector(".ds-accordion__trigger")!.classList.contains("t")).toBe(true);
    expect(container.querySelector(".ds-accordion__item")!.className).not.toMatch(/\s$|undefined/);
  });
});

describe("Accordion behaviour", () => {
  it("collapsible=false marks the open trigger aria-disabled but keeps it focusable", async () => {
    const { container, user, settle } = mount(ui({ collapsible: false, defaultValue: ["a"] }));
    expect(btn(container, 0).getAttribute("aria-disabled")).toBe("true");
    expect(btn(container, 1).hasAttribute("aria-disabled")).toBe(false);
    btn(container, 1).focus();
    await user.keyboard("{ArrowUp}"); await settle();
    expect(document.activeElement).toBe(btn(container, 0));
  });
  it("Home/End and wrapping skip disabled triggers", async () => {
    const { container, user, settle } = mount(ui());
    btn(container, 0).focus();
    await user.keyboard("{End}"); await settle();
    expect(document.activeElement).toBe(btn(container, 1));
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(btn(container, 0));
    await user.keyboard("{ArrowUp}"); await settle();
    expect(document.activeElement).toBe(btn(container, 1));
    await user.keyboard("{Home}"); await settle();
    expect(document.activeElement).toBe(btn(container, 0));
  });
  it("a nested accordion's triggers are not part of the outer one", async () => {
    const { container, user, settle } = mount(() => (
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a"><AccordionTrigger>Outer A</AccordionTrigger><AccordionContent>
          <Accordion><AccordionItem value="x"><AccordionTrigger>Inner X</AccordionTrigger><AccordionContent>X</AccordionContent></AccordionItem></Accordion>
        </AccordionContent></AccordionItem>
        <AccordionItem value="b"><AccordionTrigger>Outer B</AccordionTrigger><AccordionContent>B</AccordionContent></AccordionItem>
      </Accordion>
    ));
    const byText = (t: string) => [...container.querySelectorAll("button")].find((b) => b.textContent === t)!;
    byText("Outer A").focus();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(byText("Outer B"));
    byText("Inner X").focus();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(byText("Inner X"));
  });
  it("controlled value follows the prop only", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(ui({ value: ["a"], onValueChange: fn }));
    await user.click(btn(container, 1)); await settle();
    expect(fn).toHaveBeenCalledWith(["b"]);
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("true");
    expect(btn(container, 1).getAttribute("aria-expanded")).toBe("false");
  });
});

describe("Accordion degenerate props", () => {
  // A non-array value must not match character-wise (as a string "a" did), duplicates/unknown/blank
  // entries open nothing extra, an unknown type reads as "single", and only boolean `false` locks an item.
  it.each([
    [{ defaultValue: "a" as any }, ["false", "false", "false"]],
    [{ defaultValue: ["a", "a", "zzz", "", 42] as any }, ["true", "false", "false"]],
    [{ defaultValue: null as any }, ["false", "false", "false"]],
    [{ value: "a" as any }, ["false", "false", "false"]],
  ])("value %j opens only usable, known items", (props, expanded) => {
    const { container } = mount(ui(props));
    expect(btnsExpanded(container)).toEqual(expanded);
  });

  it("unknown type is single, and a collapsible string does not lock the open item", async () => {
    const { container, user, settle } = mount(ui({ type: "weird" as any, collapsible: "false" as any }));
    await user.click(btn(container, 0)); await settle();
    await user.click(btn(container, 1)); await settle();
    expect(btnsExpanded(container)).toEqual(["false", "true", "false"]);
    await user.click(btn(container, 1)); await settle();
    expect(btnsExpanded(container)).toEqual(["false", "false", "false"]);
  });

  it("duplicate/blank/non-string item values draw once, disabled strings stay enabled, blank parts draw nothing", async () => {
    const { container, user, settle } = mount(() => (
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a"><AccordionTrigger>First</AccordionTrigger><AccordionContent>A1</AccordionContent></AccordionItem>
        <AccordionItem value="a"><AccordionTrigger>Duplicate</AccordionTrigger><AccordionContent>A2</AccordionContent></AccordionItem>
        <AccordionItem value="  "><AccordionTrigger>Blank</AccordionTrigger><AccordionContent>B</AccordionContent></AccordionItem>
        <AccordionItem value={42 as any}><AccordionTrigger>Number</AccordionTrigger><AccordionContent>N</AccordionContent></AccordionItem>
        <AccordionItem value="blank-trigger"><AccordionTrigger>   </AccordionTrigger><AccordionContent>Hidden</AccordionContent></AccordionItem>
        <AccordionItem value="blank-content"><AccordionTrigger>Blank content</AccordionTrigger><AccordionContent>   </AccordionContent></AccordionItem>
        <AccordionItem value="str-disabled" disabled={"false" as any}><AccordionTrigger>Enabled</AccordionTrigger><AccordionContent>E</AccordionContent></AccordionItem>
      </Accordion>
    ));
    // Only the first "a" is drawn; blank/duplicate/non-string values and the blank trigger draw no button.
    expect([...container.querySelectorAll("button")].map((b) => b.textContent?.trim())).toEqual(["First", "Blank content", "Enabled"]);
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("true");
    const enabled = btn(container, 2);
    expect(enabled.disabled).toBe(false);
    await user.click(enabled); await settle();
    expect(btnsExpanded(container)).toEqual(["false", "false", "true"]);
    // A blank content draws no panel, so its trigger has no aria-controls to point at nothing.
    await user.click(btn(container, 1)); await settle();
    expect(btn(container, 1).getAttribute("aria-expanded")).toBe("true");
    expect(btn(container, 1).getAttribute("aria-controls")).toBeNull();
    expect(container.querySelector(".ds-accordion__content")).toBeNull();
  });

  it("trigger onClick runs before the toggle and preventDefault blocks it", async () => {
    const fn = vi.fn((e: MouseEvent) => e.preventDefault());
    const { container, user, settle } = mount(() => (
      <Accordion>
        <AccordionItem value="a"><AccordionTrigger onClick={fn}>One</AccordionTrigger><AccordionContent>Body</AccordionContent></AccordionItem>
      </Accordion>
    ));
    await user.click(btn(container, 0)); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(btn(container, 0).getAttribute("aria-expanded")).toBe("false");
  });

  it("an unknown defaultValue value does not leak into onValueChange in multiple mode", async () => {
    const fn = vi.fn();
    const { container, user, settle } = mount(ui({ type: "multiple", defaultValue: ["zzz", "a", "a"] as any, onValueChange: fn }));
    await user.click(btn(container, 1)); await settle();
    expect(fn).toHaveBeenLastCalledWith(["a", "b"]);
  });

  it("long words break inside the title and body instead of pushing the chevron out", () => {
    useStyles("packages/core/src/components/Accordion.css");
    const { container } = mount(() => (
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a"><AccordionTrigger>https://example.com/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</AccordionTrigger><AccordionContent>Body</AccordionContent></AccordionItem>
      </Accordion>
    ));
    // The title is a flex item: min-width: 0 lets it shrink below its longest word, and overflow-wrap
    // breaks the unbreakable word inside, so the chevron stays in a narrow host.
    const title = getComputedStyle(container.querySelector(".ds-accordion__title")!);
    expect(title.minWidth).toBe("0px");
    expect(title.overflowWrap).toBe("anywhere");
    const body = getComputedStyle(container.querySelector(".ds-accordion__body")!);
    expect(body.overflowWrap).toBe("anywhere");
    const trigger = getComputedStyle(btn(container, 0));
    expect(trigger.minWidth).toBe("0px");
    expect(trigger.maxWidth).toBe("100%");
  });
});

function btnsExpanded(c: HTMLElement) {
  return [...c.querySelectorAll<HTMLButtonElement>("button")].map((b) => b.getAttribute("aria-expanded"));
}
