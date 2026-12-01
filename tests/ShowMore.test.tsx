import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { ShowMore } from "../src/components/ShowMore";

const btn = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-showmore__toggle")!;

describe("ShowMore", () => {
  it("collapsed by default, toggles and fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ShowMore onChange={fn}>Long</ShowMore>);
    expect(btn(container).textContent).toBe("Show more");
    expect(btn(container).getAttribute("aria-expanded")).toBe("false");
    expect(btn(container).type).toBe("button");
    expect(container.querySelector(".ds-showmore")!.className).not.toContain("ds-showmore--open");
    await user.click(btn(container)); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(btn(container).textContent).toBe("Show less");
    expect(btn(container).getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector(".ds-showmore")!.className).toContain("ds-showmore--open");
    await user.click(btn(container)); await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
  });
  it("aria-controls points at content", () => {
    const { container } = mount(() => <ShowMore>Long</ShowMore>);
    const content = container.querySelector(".ds-showmore__content")!;
    expect(content.id).toBeTruthy();
    expect(btn(container).getAttribute("aria-controls")).toBe(content.id);
    expect(content.textContent).toBe("Long");
  });
  it("defaultExpanded and custom labels", () => {
    const { container } = mount(() => <ShowMore defaultExpanded moreLabel="More" lessLabel="Less">x</ShowMore>);
    expect(btn(container).textContent).toBe("Less");
    const b = mount(() => <ShowMore moreLabel="More">x</ShowMore>);
    expect(btn(b.container).textContent).toBe("More");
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
  });
  it("collapsedHeight css variable, default 80", () => {
    const a = mount(() => <ShowMore>x</ShowMore>);
    expect(a.container.querySelector<HTMLElement>(".ds-showmore__content")!.style.getPropertyValue("--ds-showmore-height")).toBe("80px");
    const b = mount(() => <ShowMore collapsedHeight={40}>x</ShowMore>);
    expect(b.container.querySelector<HTMLElement>(".ds-showmore__content")!.style.getPropertyValue("--ds-showmore-height")).toBe("40px");
  });
  it("forwards rest props and class, not custom ones", () => {
    const { container } = mount(() => <ShowMore class="k" data-x="1" collapsedHeight={10}>x</ShowMore>);
    const r = container.querySelector(".ds-showmore")!;
    expect(r.className).toContain("k");
    expect(r.getAttribute("data-x")).toBe("1");
    expect(r.hasAttribute("collapsedheight")).toBe(false);
  });
  it("keyboard toggles", async () => {
    const { container, user } = mount(() => <ShowMore>x</ShowMore>);
    await user.tab();
    await user.keyboard("{Enter}"); await settle();
    expect(btn(container).getAttribute("aria-expanded")).toBe("true");
  });
  it("does not leak own props; exact class", () => {
    const { container } = mount(() => (
      <ShowMore collapsedHeight={10} expanded={false} defaultExpanded={false} onChange={() => {}} moreLabel="m" lessLabel="l" class="k" style={{ color: "red" }}>c</ShowMore>
    ));
    const r = container.querySelector(".ds-showmore")!;
    expect([...r.attributes].map((a) => a.name).sort()).toEqual(["class", "style"]);
    expect((r as HTMLElement).style.color).toBe("red");
    expect(r.className).toBe("ds-showmore k");
    const o = mount(() => <ShowMore defaultExpanded class="k">c</ShowMore>);
    expect(o.container.querySelector(".ds-showmore")!.className).toBe("ds-showmore ds-showmore--open k");
  });
});
