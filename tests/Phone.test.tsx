import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Phone } from "../src/components/Phone";

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe("Phone", () => {
  it("renders children in a scrolling screen under a decorative notch, 240px wide by default at 9:19, shrinking to fit", () => {
    useStyles("src/components/Phone.css");
    const { container } = mount(() => <Phone><span class="kid" /></Phone>);
    const r = root(container);
    expect(container.querySelector(".ds-phone__screen .kid")).not.toBeNull();
    expect(container.querySelector(".ds-phone__notch")!.getAttribute("aria-hidden")).toBe("true");
    expect(r.style.getPropertyValue("--ds-phone-width")).toBe("240px");
    expect(r.className).toBe("ds-phone");
    expect([...r.attributes].map((a) => a.name).sort()).toEqual(["class", "style"]);
    expect(getComputedStyle(r).aspectRatio).toBe("9 / 19");
    expect(getComputedStyle(r).maxWidth).toBe("100%");
    expect(getComputedStyle(container.querySelector(".ds-phone__screen")!).overflow).toBe("auto");
  });
  it.each([{ width: undefined, px: "240px" }, { width: 300, px: "300px" }])(
    "width $width: --ds-phone-width is $px next to an object style; merges class, forwards other attributes, none of its own props",
    ({ width, px }) => {
      const { container } = mount(() => (
        <Phone width={width} class="c" id="p" role="figure" aria-label="Inbox preview" style={{ margin: "2px" }}>kid</Phone>
      ));
      const r = root(container);
      expect(r.style.getPropertyValue("--ds-phone-width")).toBe(px);
      expect(r.style.margin).toBe("2px");
      expect(r.className).toBe("ds-phone c");
      expect(r.id).toBe("p");
      expect(r.getAttribute("role")).toBe("figure");
      expect(r.getAttribute("aria-label")).toBe("Inbox preview");
      expect([...r.attributes].map((a) => a.name).sort()).toEqual(["aria-label", "class", "id", "role", "style"]);
      expect(r.querySelector(".ds-phone__screen")!.textContent).toBe("kid");
    },
  );
});
