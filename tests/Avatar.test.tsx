import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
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

describe("Avatar image loading", () => {
  it("shows the image once it loads and drops the fallback", async () => {
    const { container } = mount(() => <Avatar name="Ada Lovelace" src="http://x/y.png" />);
    const img = container.querySelector<HTMLImageElement>(".ds-avatar__image")!;
    expect(img.style.display).toBe("none");
    expect(img.getAttribute("alt")).toBe("");
    img.dispatchEvent(new Event("load")); await settle();
    expect(img.style.display).toBe("");
    expect(container.querySelector(".ds-avatar__fallback")).toBeNull();
  });
  it("keeps initials and removes the image when it fails", async () => {
    const { container } = mount(() => <Avatar name="Ada Lovelace" src="http://x/broken.png" />);
    container.querySelector(".ds-avatar__image")!.dispatchEvent(new Event("error")); await settle();
    expect(container.querySelector(".ds-avatar__image")).toBeNull();
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("AL");
  });
  it("a new src starts loading again after an error", async () => {
    const [src, setSrc] = createSignal("http://x/broken.png");
    const { container } = mount(() => <Avatar name="Ada Lovelace" src={src()} />);
    container.querySelector(".ds-avatar__image")!.dispatchEvent(new Event("error")); await settle();
    setSrc("http://x/ok.png"); await settle();
    expect(container.querySelector<HTMLImageElement>(".ds-avatar__image")!.src).toBe("http://x/ok.png");
  });
});

describe("Avatar src changes", () => {
  it("falls back to initials when src is removed after an image loaded", async () => {
    const [src, setSrc] = createSignal<string | undefined>("http://x/y.png");
    const { container } = mount(() => <Avatar name="Ada Lovelace" src={src()} />);
    const img = container.querySelector<HTMLImageElement>(".ds-avatar__image")!;
    Object.defineProperty(img, "complete", { value: true });
    Object.defineProperty(img, "naturalWidth", { value: 10 });
    img.dispatchEvent(new Event("load")); await settle();
    expect(container.querySelector(".ds-avatar__fallback")).toBeNull();
    setSrc(undefined); await settle();
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("AL");
  });
  it("class and title go on the root; AvatarGroup takes class and aria-label", () => {
    const { container } = mount(() => <AvatarGroup class="grp" aria-label="Assignees"><Avatar name="Ada Lovelace" class="me" title="Ada Lovelace" /></AvatarGroup>);
    const g = container.querySelector('[role="group"]')!, a = container.querySelector(".ds-avatar")!;
    expect(g.className).toBe("ds-avatar-group grp");
    expect(g.getAttribute("aria-label")).toBe("Assignees");
    expect(a.classList.contains("me")).toBe(true);
    expect(a.getAttribute("title")).toBe("Ada Lovelace");
  });
});
