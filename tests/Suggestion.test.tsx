import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Suggestions, Suggestion, SuggestionList } from "../src/components/ai/Suggestion";

const attrs = (el: Element) => [...el.attributes].map((a) => a.name).sort();

describe("Suggestion", () => {
  it("renders a labelled group of pill buttons with variant, size, class and attributes; a click sends `suggestion`, not the children", async () => {
    const onSelect = vi.fn();
    const { container, user } = mount(() => <SuggestionList items={["One", "Two"]} onSelect={onSelect} />);
    expect(container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Suggestions");
    await user.click([...container.querySelectorAll("button")][1]);
    expect(onSelect).toHaveBeenCalledWith("Two");
    const one = container.querySelector("button")!;
    expect(one.className).toBe("ds-btn ds-btn--secondary ds-btn--sm ds-btn--pill ds-suggestion");
    expect(attrs(one)).toEqual(["class", "type"]);
    expect(one.type).toBe("button");
    expect(mount(() => <SuggestionList items={["A"]} label="Prompts" />).container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Prompts");

    const fn = vi.fn();
    const off = vi.fn();
    const m = mount(() => (
      <Suggestions label="Try" aria-label="Ignored" role="toolbar" class="c" data-x="1">
        <Suggestion suggestion="raw" onSuggestionClick={fn}>Pretty</Suggestion>
        <Suggestion suggestion="Go" onSuggestionClick={off} variant="primary" size="md" class="z" aria-label="Go now" type="submit" disabled />
      </Suggestions>
    ));
    const g = m.container.querySelector(".ds-suggestions")!;
    expect(g.className).toBe("ds-suggestions c");
    expect(attrs(g)).toEqual(["aria-label", "class", "data-x", "role"]);
    expect(g.getAttribute("role")).toBe("group");
    expect(g.getAttribute("aria-label")).toBe("Try");
    expect(g.getAttribute("data-x")).toBe("1");
    const [pretty, go] = [...m.container.querySelectorAll("button")];
    expect(pretty.textContent).toBe("Pretty");
    await m.user.click(pretty);
    expect(fn).toHaveBeenCalledExactlyOnceWith("raw");
    expect(go.className).toBe("ds-btn ds-btn--primary ds-btn--md ds-btn--pill ds-suggestion z");
    expect(attrs(go)).toEqual(["aria-label", "class", "disabled", "type"]);
    expect(go.getAttribute("aria-label")).toBe("Go now");
    expect(go.type).toBe("submit");
    await m.user.click(go);
    expect(off).not.toHaveBeenCalled();
  });

  it.each([
    { dir: "ltr", fwd: "ArrowRight", back: "ArrowLeft" },
    { dir: "rtl", fwd: "ArrowLeft", back: "ArrowRight" },
  ])("$dir: arrows move focus and wrap, Home/End jump, Up/Down do nothing; each suggestion is a Tab stop and Enter or Space sends it", async ({ dir, fwd, back }) => {
    const onSelect = vi.fn();
    const { container, user } = mount(() => <div dir={dir} style={{ direction: dir }}><SuggestionList items={["A", "B", "C"]} onSelect={onSelect} /></div>);
    const b = [...container.querySelectorAll<HTMLButtonElement>("button")];
    b[0].focus();
    await user.keyboard(`{${fwd}}`);
    expect(document.activeElement).toBe(b[1]);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(b[2]);
    await user.keyboard(`{${fwd}}`);
    expect(document.activeElement).toBe(b[0]);
    await user.keyboard(`{${back}}`);
    expect(document.activeElement).toBe(b[2]);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(b[0]);
    await user.keyboard("{ArrowDown}{ArrowUp}");
    expect(document.activeElement).toBe(b[0]);
    await user.tab();
    expect(document.activeElement).toBe(b[1]);
    await user.keyboard("{Enter}");
    await user.tab();
    expect(document.activeElement).toBe(b[2]);
    await user.keyboard(" ");
    expect(onSelect.mock.calls).toEqual([["B"], ["C"]]);
  });

  it("calls onKeyDown (a function or a bound [handler, data]) first; preventDefault() in it skips the move; disabled suggestions are skipped", async () => {
    const onKeyDown = vi.fn();
    const { container, user } = mount(() => (
      <Suggestions onKeyDown={[onKeyDown, "x"]}><Suggestion suggestion="A" /><Suggestion suggestion="B" /></Suggestions>
    ));
    const b = [...container.querySelectorAll<HTMLButtonElement>("button")];
    b[0].focus();
    await user.keyboard("{ArrowRight}");
    expect(onKeyDown).toHaveBeenCalledWith("x", expect.any(KeyboardEvent));
    expect(document.activeElement).toBe(b[1]);

    const fn = vi.fn((e: KeyboardEvent) => { if (e.key === "End") e.preventDefault(); });
    const m = mount(() => (
      <Suggestions onKeyDown={fn}><Suggestion suggestion="A" /><Suggestion suggestion="B" disabled /><Suggestion suggestion="C" /></Suggestions>
    ));
    const [a, , c] = [...m.container.querySelectorAll<HTMLButtonElement>("button")];
    a.focus();
    await m.user.keyboard("a");
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.calls[0][0].defaultPrevented).toBe(false);
    await m.user.keyboard("{End}");
    expect(fn).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(a);
    await m.user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(c);
  });
});
