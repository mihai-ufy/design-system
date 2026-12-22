import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { BottomNavigation } from "../packages/core/src/components/BottomNavigation";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { house, search, heart, user } from "@neaguio/design-system-icons/glyphs";

const items = [
  { value: "home", label: "Home", icon: <Icon name="house" fallback={house} /> },
  { value: "search", label: "Search", icon: <Icon name="search" fallback={search} /> },
  { value: "favorites", label: "Favorites", icon: <Icon name="heart" fallback={heart} /> },
  { value: "profile", label: "Profile", icon: <Icon name="user" fallback={user} /> },
];
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-bottom-navigation");
const actions = (c: HTMLElement) => [...c.querySelectorAll<HTMLButtonElement>(".ds-bottom-navigation__action")];

describe("BottomNavigation", () => {
  it("renders a nav with the first enabled item selected, as the single tab stop", () => {
    const { container } = mount(() => <BottomNavigation items={items} aria-label="Primary" id="bottom" data-x="1" />);
    const bar = root(container)!;
    expect(bar.tagName).toBe("NAV");
    expect(bar.className).toBe("ds-bottom-navigation ds-bottom-navigation--static");
    expect(bar.getAttribute("aria-label")).toBe("Primary");
    expect(bar.getAttribute("id")).toBe("bottom");
    expect(bar.getAttribute("data-x")).toBe("1");
    expect(actions(container).map((a) => a.getAttribute("aria-current"))).toEqual(["page", null, null, null]);
    expect(actions(container).map((a) => a.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1"]);
    expect(actions(container).map((a) => a.getAttribute("aria-label"))).toEqual(["Home", "Search", "Favorites", "Profile"]);
    expect(actions(container)[0].querySelector(".ds-bottom-navigation__icon")).not.toBeNull();
    expect(actions(container)[0].querySelector(".ds-bottom-navigation__label")?.textContent).toBe("Home");
    expect(actions(container).every((a) => a.type === "button")).toBe(true);
  });

  it("pressing a destination selects it and reports onChange; pressing it again does nothing", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <BottomNavigation items={items} onChange={onChange} />);
    await user.click(actions(container)[2]);
    await settle();
    expect(actions(container).map((a) => a.getAttribute("aria-current"))).toEqual([null, null, "page", null]);
    expect(actions(container).map((a) => a.getAttribute("tabindex"))).toEqual(["-1", "-1", "0", "-1"]);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("favorites");
    await user.click(actions(container)[2]);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("honours defaultValue and a controlled value, and still reports changes when controlled", async () => {
    const initial = mount(() => <BottomNavigation items={items} defaultValue="profile" />);
    expect(actions(initial.container).find((a) => a.getAttribute("aria-current") === "page")?.textContent).toContain("Profile");
    const onChange = vi.fn();
    const controlled = mount(() => <BottomNavigation items={items} value="search" onChange={onChange} />);
    expect(actions(controlled.container).map((a) => a.getAttribute("aria-current"))).toEqual([null, "page", null, null]);
    await controlled.user.click(actions(controlled.container)[0]);
    expect(onChange).toHaveBeenCalledWith("home");
    // Controlled: the parent did not update, so the drawn selection stays put.
    expect(actions(controlled.container).map((a) => a.getAttribute("aria-current"))).toEqual([null, "page", null, null]);
  });

  it("an unknown or blank value falls back to the first enabled item without reporting", () => {
    const onChange = vi.fn();
    const unknown = mount(() => <BottomNavigation items={items} value={"nope" as never} onChange={onChange} />);
    expect(actions(unknown.container)[0].getAttribute("aria-current")).toBe("page");
    expect(onChange).not.toHaveBeenCalled();
    const blank = mount(() => <BottomNavigation items={items} defaultValue="  " />);
    expect(actions(blank.container)[0].getAttribute("aria-current")).toBe("page");
  });

  it("disabled items cannot be selected and are skipped as the fallback and tab stop", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => (
      <BottomNavigation items={[
        { value: "a", label: "A", disabled: true },
        { value: "b", label: "B" },
        { value: "c", label: "C", disabled: true },
      ]} onChange={onChange} />
    ));
    expect(actions(container)[1].getAttribute("aria-current")).toBe("page");
    expect(actions(container).map((a) => a.getAttribute("tabindex"))).toEqual(["-1", "0", "-1"]);
    expect(actions(container)[0].disabled).toBe(true);
    await user.click(actions(container)[2]);
    expect(onChange).not.toHaveBeenCalled();
    // A non-boolean `disabled` does not disable.
    const loose = mount(() => <BottomNavigation items={[{ value: "x", label: "X", disabled: 1 as never }]} />);
    expect(actions(loose.container)[0].disabled).toBe(false);
  });

  it("cleans items: non-arrays draw nothing, bad entries drop, duplicates keep the first, numbers stringify", () => {
    expect(root(mount(() => <BottomNavigation items={"nope" as never} />).container)).toBeNull();
    expect(root(mount(() => <BottomNavigation items={[]} />).container)).toBeNull();
    expect(root(mount(() => <BottomNavigation items={[{ value: "", label: "Blank" }, { value: "x", label: "  " }, null as never]} />).container)).toBeNull();
    const { container } = mount(() => (
      <BottomNavigation items={[
        { value: 1, label: "One" },
        { value: "1", label: "Duplicate" },
        { value: "two", label: "Two" },
      ]} />
    ));
    expect(actions(container).map((a) => a.getAttribute("aria-label"))).toEqual(["One", "Two"]);
    expect(actions(container)[0].getAttribute("aria-current")).toBe("page");
  });

  it("only the selected label shows by default; showLabels shows every label", () => {
    useStyles("packages/core/src/components/BottomNavigation.css");
    const { container } = mount(() => <BottomNavigation items={items} />);
    expect(getComputedStyle(actions(container)[0].querySelector(".ds-bottom-navigation__label")!).display).toBe("block");
    expect(getComputedStyle(actions(container)[1].querySelector(".ds-bottom-navigation__label")!).display).toBe("none");
    const all = mount(() => <BottomNavigation items={items} showLabels />);
    expect(all.container.querySelector(".ds-bottom-navigation")!.className).toContain("ds-bottom-navigation--labels-all");
    expect(getComputedStyle(actions(all.container)[2].querySelector(".ds-bottom-navigation__label")!).display).toBe("block");
    const notBoolean = mount(() => <BottomNavigation items={items} showLabels={1 as never} />);
    expect(notBoolean.container.querySelector(".ds-bottom-navigation")!.className).not.toContain("labels-all");
  });

  it("unknown position reads as static; fixed pins to the bottom edge", () => {
    useStyles("packages/core/src/components/BottomNavigation.css");
    expect(root(mount(() => <BottomNavigation items={items} position={"floating" as never} />).container)!.className)
      .toBe("ds-bottom-navigation ds-bottom-navigation--static");
    const fixed = mount(() => <BottomNavigation items={items} position="fixed" />);
    expect(root(fixed.container)!.className).toBe("ds-bottom-navigation ds-bottom-navigation--fixed");
    expect(getComputedStyle(root(fixed.container)!).position).toBe("fixed");
    expect(getComputedStyle(root(fixed.container)!).bottom).toBe("0px");
  });

  it("arrows, Home and End move focus only — selection changes on activation, not on focus", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <BottomNavigation items={items} onChange={onChange} />);
    await user.tab();
    expect(document.activeElement).toBe(actions(container)[0]);
    await user.keyboard("{ArrowRight}"); await settle();
    expect(document.activeElement).toBe(actions(container)[1]);
    expect(onChange).not.toHaveBeenCalled();
    expect(actions(container)[0].getAttribute("aria-current")).toBe("page");
    await user.keyboard("{ArrowRight}"); await settle();
    await user.keyboard("{ArrowLeft}"); await settle();
    await user.keyboard("{End}"); await settle();
    expect(document.activeElement).toBe(actions(container)[3]);
    await user.keyboard("{Home}"); await settle();
    expect(document.activeElement).toBe(actions(container)[0]);
    await user.keyboard("{ArrowLeft}"); await settle(); // wraps
    expect(document.activeElement).toBe(actions(container)[3]);
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{Enter}"); await settle();
    expect(onChange).toHaveBeenCalledWith("profile");
  });

  it("in RTL ArrowLeft moves to the next destination", async () => {
    document.documentElement.dir = "rtl";
    try {
      const { container, user } = mount(() => <BottomNavigation items={items} />);
      await user.tab();
      await user.keyboard("{ArrowLeft}"); await settle();
      expect(document.activeElement).toBe(actions(container)[1]);
    } finally { document.documentElement.dir = ""; }
  });

  it("a custom class lands, a numeric one does not; forwarded handlers fire; a blank aria-label draws none", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => <BottomNavigation items={items} class="extra" aria-label="  " onClick={onClick} />);
    expect(root(container)!.classList.contains("extra")).toBe(true);
    expect(root(container)!.hasAttribute("aria-label")).toBe(false);
    await user.click(actions(container)[0]);
    expect(onClick).toHaveBeenCalledTimes(1);
    const bad = mount(() => <BottomNavigation items={items} class={42 as never} />);
    expect(root(bad.container)!.className).toBe("ds-bottom-navigation ds-bottom-navigation--static");
  });
});
