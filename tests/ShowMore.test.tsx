import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { ShowMore } from "../packages/core/src/components/ShowMore";

const btn = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-showmore__toggle")!;
const content = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-showmore__content")!;

describe("ShowMore", () => {
  it("collapsed by default at 80px, toggles by click and keyboard, fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ShowMore onChange={fn}>Long</ShowMore>);
    expect(btn(container).textContent).toBe("Show more");
    expect(btn(container).getAttribute("aria-expanded")).toBe("false");
    expect(btn(container).type).toBe("button");
    expect(container.querySelector(".ds-showmore")!.className).not.toContain("ds-showmore--open");
    expect(content(container).id).toBeTruthy();
    expect(btn(container).getAttribute("aria-controls")).toBe(content(container).id);
    expect(content(container).textContent).toBe("Long");
    expect(content(container).style.getPropertyValue("--ds-showmore-height")).toBe("80px");
    await user.tab();
    expect(document.activeElement).toBe(btn(container));
    await user.click(btn(container)); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(btn(container).textContent).toBe("Show less");
    expect(btn(container).getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector(".ds-showmore")!.className).toContain("ds-showmore--open");
    await user.click(btn(container)); await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
    expect(btn(container).getAttribute("aria-expanded")).toBe("false");
    // Enter on the toggle (focused by the Tab above) expands it too.
    await user.keyboard("{Enter}"); await settle();
    expect(btn(container).getAttribute("aria-expanded")).toBe("true");
    expect(fn).toHaveBeenLastCalledWith(true);
    // Degenerate heights read as 80 (NaN/Infinity/0/negative/non-number would draw "NaNpx" or hide everything);
    // a usable height and blank labels keep the defaults.
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, 0, -5, "80" as never]) {
      expect(content(mount(() => <ShowMore collapsedHeight={bad}>Long</ShowMore>).container).style.getPropertyValue("--ds-showmore-height")).toBe("80px");
    }
    expect(content(mount(() => <ShowMore collapsedHeight={48}>Long</ShowMore>).container).style.getPropertyValue("--ds-showmore-height")).toBe("48px");
    const blank = mount(() => <ShowMore moreLabel="   " lessLabel="">Long</ShowMore>);
    expect(btn(blank.container).textContent).toBe("Show more");
    await blank.user.click(btn(blank.container)); await settle();
    expect(btn(blank.container).textContent).toBe("Show less");
    // Only boolean true opens: truthy strings read as closed, both controlled and initial.
    expect(btn(mount(() => <ShowMore expanded={"false" as never}>Long</ShowMore>).container).getAttribute("aria-expanded")).toBe("false");
    expect(btn(mount(() => <ShowMore defaultExpanded={"yes" as never}>Long</ShowMore>).container).getAttribute("aria-expanded")).toBe("false");
  });
  it("controlled expanded", async () => {
    const [e, setE] = createSignal(false);
    const fn = vi.fn();
    const { container, user } = mount(() => <ShowMore expanded={e()} onChange={fn}>x</ShowMore>);
    await user.click(btn(container)); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(btn(container).getAttribute("aria-expanded")).toBe("false");
    setE(true); await settle();
    expect(btn(container).getAttribute("aria-expanded")).toBe("true");
    await user.click(btn(container)); await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
    // A truthy string is not controlled-open: the click still reports the expansion the parent must grant.
    const strFn = vi.fn();
    const str = mount(() => <ShowMore expanded={"true" as never} onChange={strFn}>x</ShowMore>);
    expect(btn(str.container).getAttribute("aria-expanded")).toBe("false");
    await str.user.click(btn(str.container)); await settle();
    expect(strFn).toHaveBeenCalledWith(true);
    expect(btn(str.container).getAttribute("aria-expanded")).toBe("false");
  });
  it("custom height, labels and class; forwards rest props but not its own; toggles without onChange", async () => {
    const { container } = mount(() => (
      <ShowMore collapsedHeight={40} expanded={false} defaultExpanded={false} onChange={() => {}} moreLabel="More" lessLabel="Less" class="k" style={{ color: "red" }} data-x="1">c</ShowMore>
    ));
    const r = container.querySelector<HTMLElement>(".ds-showmore")!;
    expect([...r.attributes].map((a) => a.name).sort()).toEqual(["class", "data-x", "style"]);
    expect(r.getAttribute("data-x")).toBe("1");
    expect(r.style.color).toBe("red");
    expect(r.className).toBe("ds-showmore k");
    expect(content(container).style.getPropertyValue("--ds-showmore-height")).toBe("40px");
    expect(btn(container).textContent).toBe("More");
    const o = mount(() => <ShowMore defaultExpanded moreLabel="More" lessLabel="Less" class="k">c</ShowMore>);
    expect(o.container.querySelector(".ds-showmore")!.className).toBe("ds-showmore ds-showmore--open k");
    expect(btn(o.container).textContent).toBe("Less");
    btn(o.container).click(); await settle();
    expect(btn(o.container).textContent).toBe("More");
    // Blank content draws nothing at all, not a toggle for nothing to expand.
    for (const blank of ["   ", false, undefined] as const) {
      expect(mount(() => <ShowMore>{blank}</ShowMore>).container.querySelector(".ds-showmore")).toBeNull();
    }
    expect(mount(() => <ShowMore><span>{" "}</span></ShowMore>).container.querySelector(".ds-showmore")).not.toBeNull();
    // The toggle keeps its 24px hit strip and AA text color (computed, not just declared).
    useStyles("packages/core/src/components/ShowMore.css");
    const style = getComputedStyle(btn(mount(() => <ShowMore>Long</ShowMore>).container));
    expect(style.minHeight).toBe("24px");
    expect(style.color).toBe("rgb(79, 70, 229)");
  });
});
