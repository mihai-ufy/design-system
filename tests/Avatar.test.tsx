import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Avatar, AvatarGroup } from "../packages/core/src/components/Avatar";

describe("Avatar", () => {
  it("exposes img role with accessible name", () => {
    const { container } = mount(() => <Avatar name="Ada Lovelace" />);
    const el = container.querySelector(".ds-avatar")!;
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("Ada Lovelace");
  });
  it.each([
    ["  ada  byron  lovelace ", "AL"],
    ["plato", "P"],
    ["", ""],
    ["🚀 Star", "🚀S"], // first code point, not a lone surrogate half of the emoji
    ["🚀", "🚀"],
  ])("derives initials from %j", async (name, expected) => {
    const { container } = mount(() => <Avatar name={name} />);
    await settle();
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe(expected);
  });
  it("fallback prop overrides initials", async () => {
    const { container } = mount(() => <Avatar name="Ada Lovelace" fallback="??" />);
    await settle();
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("??");
  });
  it("defaults to md circle; size and square shape apply", () => {
    useStyles("packages/core/src/components/Avatar.css");
    const { container } = mount(() => <Avatar name="Ada Lovelace" />);
    const fallback = getComputedStyle(container.querySelector(".ds-avatar__fallback")!);
    expect(fallback.overflowWrap).toBe("anywhere"); // a long custom fallback breaks inside its box
    expect(fallback.minWidth).toBe("0px");
    expect(fallback.overflow).toBe("hidden");
    // Derived initials stay on one line: at xs in a group the cover padding shrank the box below two letters and stacked them.
    expect(getComputedStyle(container.querySelector(".ds-avatar__initials")!).whiteSpace).toBe("nowrap");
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
    useStyles("packages/core/src/components/Avatar.css");
    const { container } = mount(() => <AvatarGroup><Avatar name="A B" /><Avatar name="C D" /></AvatarGroup>);
    const g = container.querySelector(".ds-avatar-group")!;
    expect(g.getAttribute("role")).toBe("group");
    const avatars = [...g.querySelectorAll(".ds-avatar")];
    expect(avatars.length).toBe(2);
    // 4px overlap (not 8): two initials stay visible at every size, and a covered avatar centres
    // its initials in the part the next avatar does not cover; the last avatar stays centred.
    expect(getComputedStyle(avatars[1]).marginInlineStart).toBe("-4px");
    expect(getComputedStyle(avatars[0].querySelector(".ds-avatar__fallback")!).paddingInlineEnd).toBe("4px");
    expect(getComputedStyle(avatars[1].querySelector(".ds-avatar__fallback")!).paddingInlineEnd).toBe("0px");
  });
  it("exact class names without extras", () => {
    expect(mount(() => <Avatar name="A" />).container.querySelector(".ds-avatar")!.className).toBe("ds-avatar ds-avatar--md");
    expect(mount(() => <Avatar name="A" shape="square" size="sm" />).container.querySelector(".ds-avatar")!.className).toBe("ds-avatar ds-avatar--sm ds-avatar--square");
  });
  // Degenerate props read as their documented defaults / draw nothing, as in Modal: a non-string name used to
  // throw in initials(), an unknown size drew a class with no stylesheet, and numeric class/src/title leaked.
  // One test for the whole table: each case is a separate mount, checked in turn.
  it("degenerate props read as defaults and draw nothing extra", async () => {
    for (const name of [42, null, undefined, {}] as never[]) {
      const { container } = mount(() => <Avatar name={name} />);
      await settle();
      expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("");
      expect(container.querySelector(".ds-avatar")!.hasAttribute("aria-label")).toBe(false);
    }
    for (const ui of [
      () => <Avatar name="Ada" size={"huge" as never} />,
      () => <Avatar name="Ada" size={32 as never} />,
    ]) {
      const { container } = mount(ui);
      expect(container.querySelector(".ds-avatar")!.className).toBe("ds-avatar ds-avatar--md");
    }
    const badClass = mount(() => <Avatar name="Ada" class={123 as never} />);
    expect(badClass.container.querySelector(".ds-avatar")!.className).toBe("ds-avatar ds-avatar--md");
    for (const src of ["   ", 123] as never[]) {
      const { container } = mount(() => <Avatar name="Ada Lovelace" src={src} />);
      await settle();
      expect(container.querySelector(".ds-avatar__image")).toBeNull();
      expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("AL");
    }
    const badTitle = mount(() => <Avatar name="Ada" title={5 as never} />);
    expect(badTitle.container.querySelector(".ds-avatar")!.hasAttribute("title")).toBe(false);
    for (const fallback of ["", false] as never[]) {
      const { container } = mount(() => <Avatar name="Ada Lovelace" fallback={fallback} />);
      await settle();
      expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("AL");
    }
    expect(mount(() => <Avatar name="Ada" shape={"round" as never} />).container.querySelector(".ds-avatar")!.className).not.toContain("square");
    const group = mount(() => <AvatarGroup class={9 as never} aria-label={3 as never}><Avatar name="A" /></AvatarGroup>);
    expect(group.container.querySelector(".ds-avatar-group")!.className).toBe("ds-avatar-group");
    expect(group.container.querySelector(".ds-avatar-group")!.hasAttribute("aria-label")).toBe(false);
    const blankGroup = mount(() => <AvatarGroup aria-label="  "><Avatar name="A" /></AvatarGroup>);
    expect(blankGroup.container.querySelector(".ds-avatar-group")!.hasAttribute("aria-label")).toBe(false);
    const emptyGroup = mount(() => <AvatarGroup>{false as never}</AvatarGroup>);
    expect(emptyGroup.container.querySelector(".ds-avatar-group")).toBeNull();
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
