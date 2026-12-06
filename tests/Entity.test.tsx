import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Entity } from "../src/components/Entity";

describe("Entity", () => {
  it("renders title and avatar with initials; omits subtitle and action when absent", () => {
    const { container } = mount(() => <Entity title="Ada Lovelace" />);
    expect(container.querySelector(".ds-entity__title")!.textContent).toBe("Ada Lovelace");
    const av = container.querySelector(".ds-avatar")!;
    expect(av.getAttribute("aria-label")).toBe("Ada Lovelace");
    expect(container.querySelector(".ds-avatar__fallback")!.textContent).toBe("AL");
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
  it("merges class, forwards attrs, does not leak own props; class has no stray text", () => {
    const { container } = mount(() => <Entity title="T" subtitle="S" src="a.png" media={<i />} action={<b />} class="k" id="e" />);
    const el = container.firstElementChild!;
    expect(el.className).toBe("ds-entity k");
    expect(el.id).toBe("e");
    expect([...el.attributes].map((a) => a.name).sort()).toEqual(["class", "id"]);
    expect(mount(() => <Entity title="T" />).container.firstElementChild!.className.trim()).toBe("ds-entity");
  });
});
