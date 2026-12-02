import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import { SplitButton } from "../src/components/SplitButton";

// NOTE: items use href because Menu.tsx currently passes `as={undefined}` for plain items, which crashes Kobalte's Polymorphic.
const mk = (extra: any = {}, onSel = vi.fn()) => ({
  onSel,
  items: [{ label: "Copy", href: "#copy", onSelect: onSel }, { label: "Paste", href: "#paste" }] as any,
  extra,
});
const main = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-split__main")!;
const toggle = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-split__toggle")!;

describe("SplitButton", () => {
  it("renders main and toggle with defaults", () => {
    const { items } = mk();
    const { container } = mount(() => <SplitButton items={items}>Run</SplitButton>);
    expect(main(container).textContent).toBe("Run");
    expect(main(container).className).toContain("ds-btn--primary");
    expect(toggle(container).getAttribute("aria-label")).toBe("More actions");
    const tc = toggle(container).className;
    for (const k of ["ds-btn--primary", "ds-btn--md", "ds-btn--square"]) expect(tc).toContain(k);
    expect(toggle(container).getAttribute("aria-haspopup")).toBe("true");
    expect(container.querySelector(".ds-split")!.className.trim()).toBe("ds-split ds-split--md");
    expect(main(container).className.trim()).toBe("ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main");
  });
  it("does not leak items/menuLabel to the main button", () => {
    const { items } = mk();
    const { container } = mount(() => <SplitButton items={items} menuLabel="m">Run</SplitButton>);
    for (const a of ["items", "menulabel"]) expect(main(container).hasAttribute(a)).toBe(false);
  });
  it("variant, size, menuLabel, class propagate", () => {
    const { items } = mk();
    const { container } = mount(() => <SplitButton items={items} variant="secondary" size="lg" menuLabel="More" class="zz">Run</SplitButton>);
    expect(container.querySelector(".ds-split")!.className).toContain("zz");
    expect(container.querySelector(".ds-split")!.className).toContain("ds-split--lg");
    expect(main(container).className).toContain("ds-btn--secondary");
    expect(main(container).className).toContain("ds-btn--lg");
    const tc = toggle(container).className;
    expect(tc).toContain("ds-btn--secondary");
    expect(tc).toContain("ds-btn--lg");
    expect(toggle(container).getAttribute("aria-label")).toBe("More");
  });
  it("main click fires onClick", async () => {
    const fn = vi.fn();
    const { items } = mk();
    const { container, user } = mount(() => <SplitButton items={items} onClick={fn}>Run</SplitButton>);
    await user.click(main(container));
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("toggle opens menu, selecting item calls onSelect", async () => {
    const { items, onSel } = mk();
    const { container, user } = mount(() => <SplitButton items={items}>Run</SplitButton>);
    await user.click(toggle(container)); await settle();
    expect(toggle(container).getAttribute("aria-expanded")).toBe("true");
    const mi = Array.from(document.querySelectorAll("[role=menuitem]"));
    expect(mi.map((m) => m.textContent)).toEqual(["Copy", "Paste"]);
    await user.click(mi[0]); await settle();
    expect(onSel).toHaveBeenCalledTimes(1);
    expect(document.querySelector("[role=menu]")).toBeNull();
  });
  it("toggle opens with keyboard and Escape closes", async () => {
    const { items } = mk();
    const { container, user } = mount(() => <SplitButton items={items}>Run</SplitButton>);
    toggle(container).focus();
    await user.keyboard("{Enter}"); await settle();
    expect(document.querySelector("[role=menu]")).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(document.querySelector("[role=menu]")).toBeNull();
  });
  it("disabled disables both parts", async () => {
    const fn = vi.fn();
    const { items } = mk();
    const { container, user } = mount(() => <SplitButton items={items} disabled onClick={fn}>Run</SplitButton>);
    expect(main(container).disabled).toBe(true);
    await user.click(toggle(container)); await settle();
    expect(document.querySelector("[role=menu]")).toBeNull();
    expect(fn).not.toHaveBeenCalled();
  });
  it("loading on main shows busy", () => {
    const { items } = mk();
    const { container } = mount(() => <SplitButton items={items} loading>Run</SplitButton>);
    expect(main(container).getAttribute("aria-busy")).toBe("true");
  });
});
