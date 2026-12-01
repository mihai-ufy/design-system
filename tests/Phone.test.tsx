import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Phone } from "../src/components/Phone";

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe("Phone", () => {
  it("renders children in screen and decorative notch", () => {
    const { container } = mount(() => <Phone><span class="kid" /></Phone>);
    expect(container.querySelector(".ds-phone__screen .kid")).not.toBeNull();
    expect(container.querySelector(".ds-phone__notch")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("default and custom width", () => {
    const a = mount(() => <Phone />);
    expect(root(a.container).style.getPropertyValue("--ds-phone-width")).toBe("240px");
    const b = mount(() => <Phone width={300} />);
    expect(root(b.container).style.getPropertyValue("--ds-phone-width")).toBe("300px");
  });
  it("merges style, class and attrs", () => {
    const { container } = mount(() => <Phone class="c" id="p" style={{ margin: "2px" }} />);
    expect(root(container).style.margin).toBe("2px");
    expect(root(container).style.getPropertyValue("--ds-phone-width")).toBe("240px");
    expect(root(container).className).toContain("ds-phone");
    expect(root(container).className).toContain("c");
    expect(root(container).id).toBe("p");
    expect(root(container).hasAttribute("width")).toBe(false);
  });
  it("does not leak own props as attributes; class has no stray text", () => {
    const { container } = mount(() => <Phone width={5} class="k" style={{ margin: "1px" }}>kid</Phone>);
    expect([...root(container).attributes].map((a) => a.name).sort()).toEqual(["class", "style"]);
    expect(root(mount(() => <Phone />).container).className.trim()).toBe("ds-phone");
  });
});
