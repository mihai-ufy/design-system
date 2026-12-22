import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { ButtonGroup, ButtonGroupSeparator } from "../packages/core/src/components/ButtonGroup";
import { Button } from "../packages/core/src/components/Button";

const el = (c: HTMLElement) => c.querySelector(".ds-btn-group")!;
describe("ButtonGroup", () => {
  it("renders role=group with buttons inside", () => {
    const { container } = mount(() => <ButtonGroup><Button>A</Button><Button>B</Button></ButtonGroup>);
    expect(el(container).getAttribute("role")).toBe("group");
    expect(el(container).querySelectorAll("button.ds-btn").length).toBe(2);
  });
  it("defaults to horizontal and vertical sets data-orientation and class", () => {
    const h = mount(() => <ButtonGroup><Button>A</Button></ButtonGroup>);
    expect(el(h.container).getAttribute("data-orientation")).toBe("horizontal");
    expect(el(h.container).className.trim()).toBe("ds-btn-group ds-btn-group--horizontal");
    const v = mount(() => <ButtonGroup orientation="vertical"><Button>A</Button></ButtonGroup>);
    expect(el(v.container).getAttribute("data-orientation")).toBe("vertical");
    expect(el(v.container).classList.contains("ds-btn-group--vertical")).toBe(true);
    // Degenerate orientations read as the default, never a class or data value with no stylesheet.
    for (const orientation of ["diagonal", "", "VERTICAL", 42, null] as const) {
      const d = mount(() => <ButtonGroup orientation={orientation as never}><Button>A</Button></ButtonGroup>);
      expect(el(d.container).getAttribute("data-orientation")).toBe("horizontal");
      expect(el(d.container).className.trim()).toBe("ds-btn-group ds-btn-group--horizontal");
    }
  });
  it("label becomes aria-label and is not leaked as attribute", () => {
    const { container } = mount(() => <ButtonGroup label="Text style"><Button>A</Button></ButtonGroup>);
    expect(el(container).getAttribute("aria-label")).toBe("Text style");
    expect(el(container).hasAttribute("label")).toBe(false);
    expect(el(container).hasAttribute("orientation")).toBe(false);
    // A blank or non-string label draws no aria-label; a direct aria-label still names the group.
    for (const label of ["", "   ", 42, null] as const) {
      const d = mount(() => <ButtonGroup label={label as never}><Button>A</Button></ButtonGroup>);
      expect(el(d.container).hasAttribute("aria-label")).toBe(false);
    }
    const direct = mount(() => <ButtonGroup aria-label="Direct"><Button>A</Button></ButtonGroup>);
    expect(el(direct.container).getAttribute("aria-label")).toBe("Direct");
    const blankLabel = mount(() => <ButtonGroup label="  " aria-label="Fallback"><Button>A</Button></ButtonGroup>);
    expect(el(blankLabel.container).getAttribute("aria-label")).toBe("Fallback");
  });
  it("merges class and attributes", () => {
    const { container } = mount(() => <ButtonGroup class="x" data-a="1"><Button>A</Button></ButtonGroup>);
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).getAttribute("data-a")).toBe("1");
  });
  it("separator is a decorative-free semantic separator with orientation", () => {
    const { container } = mount(() => <ButtonGroup><Button>A</Button><ButtonGroupSeparator /><Button>B</Button></ButtonGroup>);
    const s = container.querySelector(".ds-btn-group__separator")!;
    expect(s.getAttribute("role")).toBe("separator");
    expect(s.getAttribute("aria-orientation")).toBe("vertical");
  });
  it("a separator with no orientation takes the enclosing group's direction", () => {
    const v = mount(() => <ButtonGroup orientation="vertical"><Button>A</Button><ButtonGroupSeparator /></ButtonGroup>);
    expect(v.container.querySelector(".ds-btn-group__separator")!.getAttribute("aria-orientation")).toBe("horizontal");
    // An explicit orientation still wins over the group, even when it is the other axis.
    const e = mount(() => <ButtonGroup orientation="vertical"><Button>A</Button><ButtonGroupSeparator orientation="horizontal" /></ButtonGroup>);
    expect(e.container.querySelector(".ds-btn-group__separator")!.getAttribute("aria-orientation")).toBe("horizontal");
    const explicit = mount(() => <ButtonGroup orientation="horizontal"><Button>A</Button><ButtonGroupSeparator orientation="horizontal" /></ButtonGroup>);
    expect(explicit.container.querySelector(".ds-btn-group__separator")!.getAttribute("aria-orientation")).toBe("horizontal");
    // An invalid orientation reads as no orientation and falls back to the group.
    for (const orientation of ["weird", "", 42] as const) {
      const d = mount(() => <ButtonGroup orientation="vertical"><Button>A</Button><ButtonGroupSeparator orientation={orientation as never} /></ButtonGroup>);
      expect(d.container.querySelector(".ds-btn-group__separator")!.getAttribute("aria-orientation")).toBe("horizontal");
    }
    // Outside a group a separator renders (vertical, as before) instead of throwing.
    const alone = mount(() => <ButtonGroupSeparator />);
    expect(alone.container.querySelector(".ds-btn-group__separator")!.getAttribute("aria-orientation")).toBe("vertical");
    const aloneExplicit = mount(() => <ButtonGroupSeparator orientation="horizontal" />);
    expect(aloneExplicit.container.querySelector(".ds-btn-group__separator")!.getAttribute("aria-orientation")).toBe("horizontal");
  });
  it("clicks on buttons still work", () => {
    let n = 0;
    const { container } = mount(() => <ButtonGroup><Button onClick={() => n++}>A</Button></ButtonGroup>);
    (container.querySelector("button") as HTMLButtonElement).click();
    expect(n).toBe(1);
  });
  it("buttons shrink below their longest word and keep only their size's control-height floor", () => {
    useStyles("packages/core/src/components/Button.css", "packages/core/src/components/ButtonGroup.css");
    const { container } = mount(() => <ButtonGroup>
      <Button size="sm">A</Button><Button>B</Button><Button size="lg">C</Button>
    </ButtonGroup>);
    const [sm, md, lg] = [...container.querySelectorAll(".ds-btn")];
    const style = (b: Element) => getComputedStyle(b);
    // min-width: 0 / white-space: normal / overflow-wrap: anywhere let a long unbreakable label wrap
    // inside the button instead of pushing the group past its container (measured: 534px in a 200px host).
    for (const b of [sm, md, lg]) {
      expect(style(b).minWidth).toBe("0px");
      expect(style(b).whiteSpace).toBe("normal");
      expect(style(b).overflowWrap).toBe("anywhere");
      // height: auto (not the fixed control height) lets align-items: stretch equalise mixed sizes.
      expect(style(b).height).toBe("auto");
    }
    // Each size keeps its control height as a floor, so a wrapped label grows instead of clipping.
    expect([style(sm).minHeight, style(md).minHeight, style(lg).minHeight]).toEqual(["32px", "40px", "48px"]);
    expect(style(md.querySelector(".ds-btn__label")!).minWidth).toBe("0px");
  });
  it("seam merging applies only between adjacent buttons; separators keep their own size", () => {
    useStyles("packages/core/src/components/Button.css", "packages/core/src/components/ButtonGroup.css");
    const { container } = mount(() => <ButtonGroup>
      <Button>A</Button><ButtonGroupSeparator /><Button>B</Button><Button>C</Button>
    </ButtonGroup>);
    const [a, b, c] = [...container.querySelectorAll(".ds-btn")];
    const s = container.querySelector(".ds-btn-group__separator")!;
    // B follows a separator, not a button: no -1px pull over the divider, and its start corner stays rounded.
    expect(getComputedStyle(b).marginInlineStart).toBe("0px");
    expect(getComputedStyle(b).borderStartStartRadius).toBe("6px");
    // A precedes a separator: its end corner stays rounded too.
    expect(getComputedStyle(a).borderStartEndRadius).toBe("6px");
    // C is directly adjacent to B, so only that seam merges.
    expect(getComputedStyle(c).marginInlineStart).toBe("-1px");
    expect(getComputedStyle(c).borderStartStartRadius).toBe("0px");
    expect(getComputedStyle(b).borderStartEndRadius).toBe("0px");
    // A vertical separator is 1px wide and stretches; a horizontal one is 1px tall.
    expect(getComputedStyle(s).width).toBe("1px");
    const v = mount(() => <ButtonGroup orientation="vertical"><Button>A</Button><ButtonGroupSeparator /></ButtonGroup>);
    expect(getComputedStyle(v.container.querySelector(".ds-btn-group__separator")!).height).toBe("1px");
    // An explicit orientation mismatched with the group still sizes along its own axis.
    const odd = mount(() => <ButtonGroup><Button>A</Button><ButtonGroupSeparator orientation="horizontal" /></ButtonGroup>);
    expect(getComputedStyle(odd.container.querySelector(".ds-btn-group__separator")!).height).toBe("1px");
    // A button after a non-button child is not merged either.
    const gap = mount(() => <ButtonGroup><Button>A</Button><span>or</span><Button>B</Button></ButtonGroup>);
    const [, gapB] = [...gap.container.querySelectorAll(".ds-btn")];
    expect(getComputedStyle(gapB).marginInlineStart).toBe("0px");
  });
});
