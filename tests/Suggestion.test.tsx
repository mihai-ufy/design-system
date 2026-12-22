import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Suggestions, Suggestion, SuggestionList } from "../packages/core/src/components/ai/Suggestion";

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
    const scrollIntoView = vi.fn();
    (HTMLElement.prototype as unknown as { scrollIntoView: unknown }).scrollIntoView = scrollIntoView;
    const onSelect = vi.fn();
    const { container, user } = mount(() => <div dir={dir} style={{ direction: dir }}><SuggestionList items={["A", "B", "C"]} onSelect={onSelect} /></div>);
    const b = [...container.querySelectorAll<HTMLButtonElement>("button")];
    b[0].focus();
    await user.keyboard(`{${fwd}}`);
    expect(document.activeElement).toBe(b[1]);
    // A focused chip is scrolled fully into view, not just revealed at its start.
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest", inline: "nearest" });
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

  it.each([
    { variant: "danger", size: "lg", want: "ds-btn ds-btn--secondary ds-btn--sm ds-btn--pill ds-suggestion" },
    { variant: "filled", size: "xl", want: "ds-btn ds-btn--secondary ds-btn--sm ds-btn--pill ds-suggestion" },
    { variant: "primary", size: "md", want: "ds-btn ds-btn--primary ds-btn--md ds-btn--pill ds-suggestion" },
  ])("unknown variant/size $variant/$size read as the default they draw as", ({ variant, size, want }) => {
    const m = mount(() => <Suggestion suggestion="X" variant={variant as never} size={size as never} />);
    expect(m.container.querySelector("button")!.className).toBe(want);
  });

  it("blank names, blank or duplicate items and a dropped onClick sanitize; modified arrows do not move focus", async () => {
    for (const label of ["", "   "]) {
      const m = mount(() => <Suggestions label={label}><Suggestion suggestion="A" /></Suggestions>);
      expect(m.container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Suggestions");
    }
    const list = mount(() => <SuggestionList items={["", "  ", null as never, 42 as never, " Ok ", "Ok", "Two"] as never} />);
    expect([...list.container.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["Ok", "Two"]);
    expect(mount(() => <SuggestionList items={"A" as never} />).container.querySelectorAll("button")).toHaveLength(0);
    // A blank suggestion with no label draws no empty pill; blank string children fall back to the suggestion.
    expect(mount(() => <Suggestion suggestion="  " />).container.querySelector("button")).toBeNull();
    const fallback = mount(() => <Suggestion suggestion="Raw">{"  "}</Suggestion>);
    expect(fallback.container.querySelector("button")!.textContent).toBe("Raw");
    // A caller's onClick runs before onSuggestionClick, and preventDefault() in it skips sending.
    const click = vi.fn(); const sent = vi.fn();
    const m = mount(() => <Suggestion suggestion="X" onClick={click} onSuggestionClick={sent} />);
    await m.user.click(m.container.querySelector("button")!);
    expect(click).toHaveBeenCalledTimes(1);
    expect(sent).toHaveBeenCalledWith("X");
    const vetoed = mount(() => <Suggestion suggestion="Y" onClick={(e) => e.preventDefault()} onSuggestionClick={sent} />);
    await m.user.click(vetoed.container.querySelector("button")!);
    expect(sent).toHaveBeenCalledTimes(1);
    const keys = mount(() => <SuggestionList items={["A", "B"]} />);
    const b = [...keys.container.querySelectorAll<HTMLButtonElement>("button")];
    b[0].focus();
    await keys.user.keyboard("{Control>}{ArrowRight}{/Control}");
    expect(document.activeElement).toBe(b[0]);
  });

  it("chips cap at their row and break long words, keeping the size's control height as a floor", () => {
    useStyles("packages/core/src/components/ai/Suggestion.css");
    const { container } = mount(() => (
      <Suggestions><Suggestion suggestion="supercalifragilisticexpialidocioussupercalifragilisticexpialidocious" /></Suggestions>
    ));
    const row = container.querySelector(".ds-suggestions")!;
    const chip = container.querySelector(".ds-suggestion")!;
    expect(getComputedStyle(row).boxSizing).toBe("border-box");
    expect(getComputedStyle(row).maxWidth).toBe("100%");
    expect(getComputedStyle(row).minWidth).toBe("0px");
    const cs = getComputedStyle(chip);
    expect(cs.maxWidth).toBe("100%");
    expect(cs.minWidth).toBe("0px");
    expect(cs.overflowWrap).toBe("anywhere");
    expect(cs.whiteSpace).toBe("normal");
    expect(cs.minHeight).toBe("32px");
  });
});
