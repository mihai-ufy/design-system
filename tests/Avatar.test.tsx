import { describe, it, expect } from "vitest";
import { mount, settle } from "./helpers";
import { Avatar, AvatarGroup } from "../src/components/Avatar";

describe("Avatar", () => {
  it("exposes img role with accessible name", () => {
    const { container } = mount(() => <Avatar name="Ada Lovelace" />);
    const el = container.querySelector(".ds-avatar")!;
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("Ada Lovelace");
  });
  it("derives two-letter initials from first and last name", async () => {
    const { container } = mount(() => <Avatar name="  ada  byron  lovelace " />);
    await settle();
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("AL");
  });
  it("single name gives one initial", async () => {
    const { container } = mount(() => <Avatar name="plato" />);
    await settle();
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("P");
  });
  it("empty name gives empty fallback without crashing", async () => {
    const { container } = mount(() => <Avatar name="" />);
    await settle();
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("");
  });
  it("fallback prop overrides initials", async () => {
    const { container } = mount(() => <Avatar name="Ada Lovelace" fallback="??" />);
    await settle();
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("??");
  });
  it("defaults to md circle; size and square shape apply", () => {
    const a = mount(() => <Avatar name="A" />);
    const c = a.container.querySelector(".ds-avatar")!.className;
    expect(c).toContain("ds-avatar--md");
    expect(c).not.toContain("ds-avatar--square");
    const b = mount(() => <Avatar name="A" size="xl" shape="square" />);
    const d = b.container.querySelector(".ds-avatar")!.className;
    expect(d).toContain("ds-avatar--xl");
    expect(d).toContain("ds-avatar--square");
    const e = mount(() => <Avatar name="A" shape="circle" />);
    expect(e.container.querySelector(".ds-avatar")!.className).not.toContain("square");
  });
  it("shows fallback when image has not loaded", async () => {
    const { container } = mount(() => <Avatar name="Ada Lovelace" src="http://x/y.png" />);
    await settle();
    expect(container.querySelector(".ds-avatar__fallback")).not.toBeNull();
  });
  it("AvatarGroup renders a group with children", () => {
    const { container } = mount(() => <AvatarGroup><Avatar name="A B" /><Avatar name="C D" /></AvatarGroup>);
    const g = container.querySelector(".ds-avatar-group")!;
    expect(g.getAttribute("role")).toBe("group");
    expect(g.querySelectorAll(".ds-avatar").length).toBe(2);
  });
  it("exact class names without extras", () => {
    expect(mount(() => <Avatar name="A" />).container.querySelector(".ds-avatar")!.className).toBe("ds-avatar ds-avatar--md");
    expect(mount(() => <Avatar name="A" shape="square" size="sm" />).container.querySelector(".ds-avatar")!.className).toBe("ds-avatar ds-avatar--sm ds-avatar--square");
  });
});
