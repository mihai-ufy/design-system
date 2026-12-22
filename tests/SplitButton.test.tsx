import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import { SplitButton, type SplitButtonProps } from "../packages/core/src/components/SplitButton";
import type { MenuEntry } from "../packages/core/src/components/Menu";

const mk = (onSel = vi.fn()) => ({
  onSel,
  items: [{ label: "Copy", onSelect: onSel }, { label: "Paste" }] as MenuEntry[],
});
const main = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-split__main")!;
const toggle = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-split__toggle")!;
const menu = () => document.querySelector<HTMLElement>("[role=menu]");

describe("SplitButton", () => {
  it.each<{ name: string; props: Partial<SplitButtonProps>; items?: MenuEntry[]; wrapper: string; main: string; toggle: string; label: string; busy: string | null; mainDisabled?: boolean; toggleDisabled?: boolean }>([
    {
      name: "defaults",
      props: {},
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
    },
    {
      name: "variant, size, menuLabel, class and loading",
      props: { variant: "secondary", size: "lg", menuLabel: "More", class: "zz", loading: true },
      wrapper: "ds-split ds-split--lg zz",
      main: "ds-btn ds-btn--secondary ds-btn--lg ds-btn--square ds-btn--loading ds-split__main",
      toggle: "ds-btn ds-btn--secondary ds-btn--lg ds-btn--square ds-split__toggle",
      label: "More",
      busy: "true",
    },
    {
      name: "danger variant and an empty menuLabel falls back",
      props: { variant: "danger", menuLabel: "" },
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--danger ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--danger ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
    },
    {
      name: "fullWidth stretches the wrapper",
      props: { fullWidth: true },
      wrapper: "ds-split ds-split--md ds-split--full",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-btn--full ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
    },
    {
      name: "no selectable items disables the toggle",
      props: {},
      items: [{ type: "separator" }],
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
      toggleDisabled: true,
    },
    {
      name: "unknown variant and size read as primary/md",
      props: { variant: "bogus" as SplitButtonProps["variant"], size: "xl" as SplitButtonProps["size"] },
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
    },
    {
      name: "a whitespace menuLabel reads as the default",
      props: { menuLabel: "   " },
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
    },
    {
      name: "disabled as a string disables nothing",
      props: { disabled: "false" as unknown as boolean },
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
      mainDisabled: false,
      toggleDisabled: false,
    },
    {
      name: "only disabled items disables the toggle",
      props: {},
      items: [{ label: "Copy", disabled: true }, { label: "Paste", disabled: true }],
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
      toggleDisabled: true,
    },
    {
      name: "undefined items disable the toggle without throwing",
      props: {},
      items: undefined as unknown as MenuEntry[],
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
      toggleDisabled: true,
    },
    {
      name: "null entries and a group without items disable the toggle",
      props: {},
      items: [null, { type: "group", label: "G" } as unknown as MenuEntry],
      wrapper: "ds-split ds-split--md",
      main: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__main",
      toggle: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-split__toggle",
      label: "More actions",
      busy: null,
      toggleDisabled: true,
    },
  ])("renders the main button and the toggle: $name", (c) => {
    const items = "items" in c ? c.items : mk().items;
    const { container } = mount(() => <SplitButton items={items} {...c.props}>Run</SplitButton>);
    expect(container.querySelector(".ds-split")!.className.trim()).toBe(c.wrapper);
    expect(main(container).textContent).toBe("Run");
    expect(main(container).className.trim()).toBe(c.main);
    expect(main(container).getAttribute("aria-busy")).toBe(c.busy);
    expect(main(container).disabled).toBe(!!c.mainDisabled);
    // items and menuLabel are for the menu, not attributes of the main button.
    for (const a of ["items", "menulabel"]) expect(main(container).hasAttribute(a)).toBe(false);
    expect(toggle(container).className.trim()).toBe(c.toggle);
    expect(toggle(container).getAttribute("aria-label")).toBe(c.label);
    expect(toggle(container).disabled).toBe(!!c.toggleDisabled);
    expect(toggle(container).getAttribute("aria-haspopup")).toBe("true");
  });
  it("main click fires onClick; the toggle opens the menu (click or Enter), selecting or Escape closes it", async () => {
    const fn = vi.fn();
    const { items, onSel } = mk();
    const { container, user } = mount(() => <SplitButton items={items} onClick={fn}>Run</SplitButton>);
    await user.click(main(container));
    expect(fn).toHaveBeenCalledTimes(1);
    await user.click(toggle(container)); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(toggle(container).getAttribute("aria-expanded")).toBe("true");
    // The menu takes its accessible name (menuLabel) from the toggle.
    expect(menu()!.getAttribute("aria-labelledby")).toBe(toggle(container).id);
    const mi = Array.from(document.querySelectorAll("[role=menuitem]"));
    expect(mi.map((m) => m.textContent)).toEqual(["Copy", "Paste"]);
    await user.click(mi[0]); await settle();
    expect(onSel).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
    toggle(container).focus();
    await user.keyboard("{Enter}"); await settle();
    expect(menu()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(menu()).toBeNull();
  });
  it("disabled disables both parts", async () => {
    const fn = vi.fn();
    const { items } = mk();
    const { container, user } = mount(() => <SplitButton items={items} disabled onClick={fn}>Run</SplitButton>);
    expect(main(container).disabled).toBe(true);
    expect(toggle(container).disabled).toBe(true);
    await user.click(main(container));
    await user.click(toggle(container)); await settle();
    expect(menu()).toBeNull();
    expect(fn).not.toHaveBeenCalled();
  });
  it("drops unusable entries but keeps usable ones", async () => {
    const fn = vi.fn();
    const items = [null, { label: "Copy", onSelect: fn }, { type: "group", label: "G", items: [] }, { label: "Evil", href: "javascript:alert(1)", onSelect: "yes" as unknown as () => void }] as unknown as MenuEntry[];
    const { container, user } = mount(() => <SplitButton items={items}>Run</SplitButton>);
    await user.click(toggle(container)); await settle();
    const mi = Array.from(document.querySelectorAll("[role=menuitem]"));
    expect(mi.map((m) => m.textContent)).toEqual(["Copy", "Evil"]);
    expect(mi[1].tagName).toBe("DIV");
    expect(mi[1].hasAttribute("href")).toBe(false);
    await user.click(mi[0]); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(menu()).toBeNull();
  });
});
