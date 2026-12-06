import { describe, it, expect, vi, onTestFinished } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Avatar, AvatarGroup, type AvatarProps } from "../src/components/Avatar";

const attrs = (e: Element) => Object.fromEntries([...e.attributes].map((a) => [a.name, a.value]));

const looks: [AvatarProps, { cls: string; text: string; px: number; radius?: string }][] = [
  [{ name: "Ada Lovelace" }, { cls: "ds-avatar ds-avatar--md", text: "AL", px: 32 }],
  // First letters of the first and last words, whatever the spacing, uppercased.
  [{ name: "  ada  byron  lovelace " }, { cls: "ds-avatar ds-avatar--md", text: "AL", px: 32 }],
  [{ name: "plato" }, { cls: "ds-avatar ds-avatar--md", text: "P", px: 32 }],
  [{ name: "" }, { cls: "ds-avatar ds-avatar--md", text: "", px: 32 }],
  [{ name: "Ada Lovelace", fallback: "??" }, { cls: "ds-avatar ds-avatar--md", text: "??", px: 32 }],
  // A fallback is shown as given, in capitals (CSS).
  [{ name: "2 more people", fallback: "ab", size: "xs" }, { cls: "ds-avatar ds-avatar--xs", text: "ab", px: 20 }],
  [{ name: "A", size: "sm", shape: "square" }, { cls: "ds-avatar ds-avatar--sm ds-avatar--square", text: "A", px: 24, radius: "8px" }],
  [{ name: "A", size: "lg", shape: "circle" }, { cls: "ds-avatar ds-avatar--lg", text: "A", px: 40 }],
  [{ name: "A", size: "xl", shape: "square" }, { cls: "ds-avatar ds-avatar--xl ds-avatar--square", text: "A", px: 64, radius: "8px" }],
  [{ name: "Ada Lovelace", class: "me", title: "Ada Lovelace" }, { cls: "ds-avatar ds-avatar--md me", text: "AL", px: 32 }],
  // An empty src is no src: no <img>, straight to the initials.
  [{ name: "Ada Lovelace", src: "" }, { cls: "ds-avatar ds-avatar--md", text: "AL", px: 32 }],
];

describe("Avatar", () => {
  it.each(looks)("%j: a role=img span named by name, with exact classes, size (initials at 40% of it) and corners, showing the initials or fallback in capitals", (props, { cls, text, px, radius = "9999px" }) => {
    useStyles("src/components/Avatar.css");
    const { container } = mount(() => <Avatar {...props} />);
    const root = container.firstElementChild!;
    expect(attrs(root)).toEqual({ role: "img", "aria-label": props.name, class: cls, ...(props.title ? { title: props.title } : {}) });
    expect([...root.children].map((c) => c.outerHTML)).toEqual([`<span class="ds-avatar__fallback">${text}</span>`]);
    const s = getComputedStyle(root);
    expect([s.width, s.height, s.borderRadius, s.fontSize, getComputedStyle(root.firstElementChild!).textTransform]).toEqual([`${px}px`, `${px}px`, radius, `${+(px * 0.4).toFixed(1)}px`, "uppercase"]);
  });

  it("AvatarGroup: a role=group div with exact classes, named by aria-label, its avatars in order, each after the first overlapping the one before", () => {
    useStyles("src/components/Avatar.css");
    const { container } = mount(() => <>
      <AvatarGroup><Avatar name="A B" /><Avatar name="C D" /></AvatarGroup>
      <AvatarGroup class="grp" aria-label="Assignees"><Avatar name="Ada Lovelace" class="me" title="Ada Lovelace" /></AvatarGroup>
    </>);
    const groups = [...container.querySelectorAll(".ds-avatar-group")];
    expect(groups.map(attrs)).toEqual([{ class: "ds-avatar-group", role: "group" }, { class: "ds-avatar-group grp", role: "group", "aria-label": "Assignees" }]);
    expect(groups.map((g) => [...g.children].map(attrs))).toEqual([
      [{ role: "img", "aria-label": "A B", class: "ds-avatar ds-avatar--md" }, { role: "img", "aria-label": "C D", class: "ds-avatar ds-avatar--md" }],
      [{ role: "img", "aria-label": "Ada Lovelace", class: "ds-avatar ds-avatar--md me", title: "Ada Lovelace" }],
    ]);
    const [first, second] = [...groups[0].children].map((a) => getComputedStyle(a));
    // Pulled back by --ds-space-2, each with a 2px ring of the surface color.
    expect([first, second].map((s) => [s.marginInlineStart, s.boxShadow])).toEqual([["0px", "rgb(255, 255, 255) 0px 0px 0px 2px"], ["-8px", "rgb(255, 255, 255) 0px 0px 0px 2px"]]);
  });

  it("image: hidden (alt=\"\") behind the initials until it loads, then alone; a new src starts over, an error removes it, no src shows the initials; an image already complete shows at once", async () => {
    const [src, setSrc] = createSignal<string | undefined>("http://x/a.png");
    const { container } = mount(() => <Avatar name="Ada Lovelace" src={src()} />);
    const img = () => container.querySelector<HTMLImageElement>(".ds-avatar__image");
    const look = (c: HTMLElement = container) => {
      const i = c.querySelector<HTMLImageElement>(".ds-avatar__image");
      return { img: i && { src: i.getAttribute("src"), alt: i.getAttribute("alt"), shown: i.style.display !== "none" }, fallback: c.querySelector(".ds-avatar__fallback")?.textContent ?? null };
    };
    const loading = (url: string) => ({ img: { src: url, alt: "", shown: false }, fallback: "AL" });
    const loaded = (url: string) => ({ img: { src: url, alt: "", shown: true }, fallback: null });
    const initials = { img: null, fallback: "AL" };
    await settle();
    expect(look()).toEqual(loading("http://x/a.png"));
    img()!.dispatchEvent(new Event("load")); await settle();
    expect(look()).toEqual(loaded("http://x/a.png"));
    setSrc("http://x/b.png"); await settle();
    expect(look()).toEqual(loading("http://x/b.png"));
    img()!.dispatchEvent(new Event("error")); await settle();
    expect(look()).toEqual(initials);
    setSrc("http://x/c.png"); await settle();
    expect(look()).toEqual(loading("http://x/c.png"));
    img()!.dispatchEvent(new Event("load")); await settle();
    expect(look()).toEqual(loaded("http://x/c.png"));
    setSrc(undefined); await settle();
    expect(look()).toEqual(initials);
    setSrc("http://x/d.png"); await settle();
    img()!.dispatchEvent(new Event("load")); await settle();
    // An image already complete (from the cache) when its src is set, or at mount, may have finished before its load
    // listener ran: it shows without waiting for a load event.
    const spies = [vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(true), vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(10)];
    onTestFinished(() => spies.forEach((s) => s.mockRestore()));
    setSrc("http://x/e.png"); await settle();
    expect(look()).toEqual(loaded("http://x/e.png"));
    const cached = mount(() => <Avatar name="Ada Lovelace" src="http://x/f.png" />);
    await settle();
    expect(look(cached.container)).toEqual(loaded("http://x/f.png"));
  });
});
