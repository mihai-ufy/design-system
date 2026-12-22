import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { ChainOfThought, ChainOfThoughtStep, ChainOfThoughtSearchResults } from "../packages/core/src/components/ai/ChainOfThought";

describe("ChainOfThought", () => {
  it("is collapsed by default and toggles via trigger", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => (
      <ChainOfThought title="Thinking" onOpenChange={fn}><ChainOfThoughtStep label="Step A" /></ChainOfThought>
    ));
    const t = container.querySelector("button")!;
    expect(t.textContent).toContain("Thinking");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("Step A");
    await user.click(t); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(fn).toHaveBeenLastCalledWith(true);
    expect(container.textContent).toContain("Step A");
  });

  it("defaultOpen, controlled open, default title and class; degenerate open/defaultOpen/title/class/onOpenChange read as uncontrolled, default, or ignored", async () => {
    const { container } = mount(() => <ChainOfThought defaultOpen><ChainOfThoughtStep label="S" /></ChainOfThought>);
    expect(container.querySelector("button")!.textContent).toContain("Chain of Thought");
    expect(container.querySelector(".ds-cot")!.getAttribute("class")).toBe("ds-cot");
    expect(container.textContent).toContain("S");

    expect(mount(() => <ChainOfThought open><ChainOfThoughtStep label="Shown" /></ChainOfThought>).container.textContent).toContain("Shown");
    expect(mount(() => <ChainOfThought open={false}><ChainOfThoughtStep label="Hidden" /></ChainOfThought>).container.textContent).not.toContain("Hidden");

    // Non-boolean open/defaultOpen must not open it, a blank title must not blank the trigger, a non-string class
    // must not stringify, and a non-function onOpenChange must not throw on toggle.
    const { container: d, user } = mount(() => (
      <ChainOfThought title="   " class={123 as never} open={"yes" as never} defaultOpen={"yes" as never} onOpenChange={"nope" as never}>
        <ChainOfThoughtStep label="Degenerate" />
      </ChainOfThought>
    ));
    const t = d.querySelector("button")!;
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(t.textContent).toContain("Chain of Thought");
    expect(d.querySelector(".ds-cot")!.getAttribute("class")).toBe("ds-cot");
    expect(d.textContent).not.toContain("Degenerate");
    await user.click(t); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
  });

  it("steps expose status to AT, mark the active one as current, sanitize an unknown status, and long text breaks inside", () => {
    useStyles("packages/core/src/components/ai/ChainOfThought.css");
    const { container } = mount(() => (
      <ChainOfThought defaultOpen title="SupercalifragilisticexpialidociousInternationalization">
        <ChainOfThoughtStep label="Done" />
        <ChainOfThoughtStep label="Now" status="active" description="https://example.com/supercalifragilisticexpialidocious">extra</ChainOfThoughtStep>
        <ChainOfThoughtStep label="Later" status="pending" />
        <ChainOfThoughtStep label="Bogus" status={"bogus" as never} />
      </ChainOfThought>
    ));
    const li = [...container.querySelectorAll("li.ds-cot__step")];
    expect(li.map((l) => l.querySelector(".ds-cot__sr")!.textContent!.trim())).toEqual(["(Completed)", "(In progress)", "(Pending)", "(Completed)"]);
    expect(li.map((l) => l.getAttribute("aria-current"))).toEqual([null, "step", null, null]);
    expect(li[3].className).toBe("ds-cot__step ds-cot__step--complete");
    expect(li[1].textContent).toContain("https://example.com/supercalifragilisticexpialidocious");
    expect(li[1].textContent).toContain("extra");
    // The title, label and description give up width first, so an unbreakable word breaks instead of pushing the chevron out.
    expect([getComputedStyle(container.querySelector(".ds-cot__title")!).minWidth, getComputedStyle(container.querySelector(".ds-cot__title")!).overflowWrap]).toEqual(["0px", "anywhere"]);
    expect([getComputedStyle(li[0].querySelector(".ds-cot__label")!).minWidth, getComputedStyle(li[0].querySelector(".ds-cot__label")!).overflowWrap]).toEqual(["0px", "anywhere"]);
    expect([getComputedStyle(li[1].querySelector(".ds-cot__desc")!).minWidth, getComputedStyle(li[1].querySelector(".ds-cot__desc")!).overflowWrap]).toEqual(["0px", "anywhere"]);
    expect([getComputedStyle(container.querySelector(".ds-cot")!).boxSizing, getComputedStyle(container.querySelector(".ds-cot")!).maxWidth]).toEqual(["border-box", "100%"]);
  });

  it("search results list each result once, cleaned; a non-array or empty list draws no list", () => {
    const { container } = mount(() => <ChainOfThoughtSearchResults results={["a.csv", "b.json"]} />);
    expect(container.querySelector("ul")!.getAttribute("aria-label")).toBe("Search results");
    expect([...container.querySelectorAll("li")].map((l) => l.textContent)).toEqual(["a.csv", "b.json"]);

    const { container: d } = mount(() => <ChainOfThoughtSearchResults results={["a", " a ", "", "a", 42 as never] as never} />);
    expect([...d.querySelectorAll("li")].map((l) => l.textContent)).toEqual(["a"]);

    expect(mount(() => <ChainOfThoughtSearchResults results={"abc" as never} />).container.querySelector("ul")).toBeNull();
    expect(mount(() => <ChainOfThoughtSearchResults results={[]} />).container.querySelector("ul")).toBeNull();
  });
});
