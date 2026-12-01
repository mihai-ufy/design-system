import { describe, it, expect } from "vitest";
import { mount, settle } from "./helpers";
import { Description } from "../src/components/Description";

describe("Description", () => {
  it("renders title and content", () => {
    const { container } = mount(() => <Description title="Name">Bob</Description>);
    expect(container.querySelector(".ds-description__title")!.textContent).toBe("Name");
    expect(container.querySelector(".ds-description__content")!.textContent).toBe("Bob");
    expect(container.querySelector(".ds-description__hint")).toBeNull();
  });
  it("class and attrs forwarded; title not leaked as attribute", () => {
    const { container } = mount(() => <Description title="N" class="k" data-x="1" />);
    const r = container.querySelector(".ds-description")!;
    expect(r.className).toContain("k");
    expect(r.getAttribute("data-x")).toBe("1");
    expect(r.hasAttribute("title")).toBe(false);
  });
  it("hint renders a focusable labelled trigger", () => {
    const { container } = mount(() => <Description title="N" hint="Help text">x</Description>);
    const h = container.querySelector(".ds-description__hint")!;
    expect(h.textContent).toBe("?");
    expect(h.getAttribute("role")).toBe("img");
    expect(h.getAttribute("aria-label")).toBe("More information");
    expect(h.getAttribute("tabindex")).toBe("0");
    expect(container.querySelector(".ds-description__title")!.contains(h)).toBe(true);
  });
  it("does not leak own props; exact class", () => {
    const { container } = mount(() => <Description title="T" hint="h" class="k">c</Description>);
    const r = container.querySelector(".ds-description")!;
    expect([...r.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(r.className).toBe("ds-description k");
    expect(mount(() => <Description title="T" />).container.querySelector(".ds-description")!.className.trim()).toBe("ds-description");
  });
});
