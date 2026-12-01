import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import { ChainOfThought, ChainOfThoughtStep, ChainOfThoughtSearchResults } from "../src/components/ai/ChainOfThought";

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
  it("defaultOpen and default title; class has no trailing space", () => {
    const { container } = mount(() => <ChainOfThought defaultOpen><ChainOfThoughtStep label="S" /></ChainOfThought>);
    expect(container.querySelector("button")!.textContent).toContain("Chain of Thought");
    expect(container.querySelector(".ds-cot")!.getAttribute("class")).toBe("ds-cot");
    expect(container.textContent).toContain("S");
  });
  it("controlled open", async () => {
    const { container } = mount(() => <ChainOfThought open><ChainOfThoughtStep label="Shown" /></ChainOfThought>);
    expect(container.textContent).toContain("Shown");
  });
  it("steps expose status to AT and mark the active one as current", () => {
    const { container } = mount(() => (
      <ChainOfThought defaultOpen>
        <ChainOfThoughtStep label="Done" />
        <ChainOfThoughtStep label="Now" status="active" description="desc">extra</ChainOfThoughtStep>
        <ChainOfThoughtStep label="Later" status="pending" />
      </ChainOfThought>
    ));
    const li = [...container.querySelectorAll("li.ds-cot__step")];
    expect(li.map((l) => l.querySelector(".ds-cot__sr")!.textContent!.trim())).toEqual(["(Completed)", "(In progress)", "(Pending)"]);
    expect(li.map((l) => l.getAttribute("aria-current"))).toEqual([null, "step", null]);
    expect(li[1].textContent).toContain("desc");
    expect(li[1].textContent).toContain("extra");
  });
  it("search results list each result", () => {
    const { container } = mount(() => <ChainOfThoughtSearchResults results={["a.csv", "b.json"]} />);
    expect(container.querySelector("ul")!.getAttribute("aria-label")).toBe("Search results");
    expect([...container.querySelectorAll("li")].map((l) => l.textContent)).toEqual(["a.csv", "b.json"]);
  });
});
