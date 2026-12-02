import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Suggestions, Suggestion, SuggestionList } from "../src/components/ai/Suggestion";

describe("Suggestion", () => {
  it("sends the suggestion text on click", async () => {
    const onSelect = vi.fn();
    const { container, user } = mount(() => <SuggestionList items={["One", "Two"]} onSelect={onSelect} />);
    expect(container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Suggestions");
    await user.click([...container.querySelectorAll("button")][1]);
    expect(onSelect).toHaveBeenCalledWith("Two");
  });
  it("calls a bound [handler, data] onKeyDown and still navigates", async () => {
    const onKeyDown = vi.fn();
    const { container, user } = mount(() => (
      <Suggestions onKeyDown={[onKeyDown, "x"]}><Suggestion suggestion="A" /><Suggestion suggestion="B" /></Suggestions>
    ));
    const b = [...container.querySelectorAll<HTMLButtonElement>("button")];
    b[0].focus();
    await user.keyboard("{ArrowRight}");
    expect(onKeyDown).toHaveBeenCalledWith("x", expect.any(KeyboardEvent));
    expect(document.activeElement).toBe(b[1]);
  });
  it("uses children as label instead of suggestion text", () => {
    const { container } = mount(() => <Suggestion suggestion="raw">Pretty</Suggestion>);
    expect(container.querySelector("button")!.textContent).toBe("Pretty");
  });
  it("arrow keys / Home / End move focus and wrap", async () => {
    const { container, user } = mount(() => <SuggestionList items={["A", "B", "C"]} />);
    const b = [...container.querySelectorAll<HTMLButtonElement>("button")];
    b[0].focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(b[1]);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(b[2]);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(b[0]);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(b[2]);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(b[0]);
  });
  it("still calls a user onKeyDown handler", async () => {
    const onKeyDown = vi.fn();
    const { container, user } = mount(() => <Suggestions onKeyDown={onKeyDown}><Suggestion suggestion="A" /></Suggestions>);
    container.querySelector("button")!.focus();
    await user.keyboard("a");
    expect(onKeyDown).toHaveBeenCalled();
  });
});
