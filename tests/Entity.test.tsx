import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Entity } from "../src/components/Entity";

describe("Entity", () => {
  it("renders title and avatar with initials", () => {
    const { container } = mount(() => <Entity title="Ada Lovelace" />);
    expect(container.querySelector(".ds-entity__title")!.textContent).toBe("Ada Lovelace");
    const av = container.querySelector(".ds-avatar")!;
    expect(av.getAttribute("aria-label")).toBe("Ada Lovelace");
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("AL");
  });
  it("omits subtitle and action when absent", () => {
    const { container } = mount(() => <Entity title="x" />);
    expect(container.querySelector(".ds-entity__subtitle")).toBeNull();
    expect(container.querySelector(".ds-entity__action")).toBeNull();
  });
  it("renders subtitle and action", () => {
    const { container } = mount(() => <Entity title="x" subtitle={<em>sub</em>} action={<button>Go</button>} />);
    expect(container.querySelector(".ds-entity__subtitle em")!.textContent).toBe("sub");
    expect(container.querySelector(".ds-entity__action button")!.textContent).toBe("Go");
  });
  it("media replaces avatar", () => {
    const { container } = mount(() => <Entity title="x" media={<i class="m" />} />);
    expect(container.querySelector(".m")).not.toBeNull();
    expect(container.querySelector(".ds-avatar")).toBeNull();
  });
  it("merges class, forwards attrs, does not leak props", () => {
    const { container } = mount(() => <Entity title="x" class="c" id="e" />);
    const el = container.firstElementChild!;
    expect(el.className).toContain("ds-entity");
    expect(el.className).toContain("c");
    expect(el.id).toBe("e");
    expect(el.hasAttribute("title")).toBe(false);
  });
  it("does not leak own props as attributes; class has no stray text", () => {
    const { container } = mount(() => <Entity title="T" subtitle="S" src="a.png" media={<i />} action={<b />} class="k" />);
    expect([...container.firstElementChild!.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(mount(() => <Entity title="T" />).container.firstElementChild!.className.trim()).toBe("ds-entity");
  });
});
