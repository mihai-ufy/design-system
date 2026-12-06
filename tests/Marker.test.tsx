import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Marker, MarkerIcon, MarkerContent } from "../src/components/ai/Marker";

describe("Marker", () => {
  it("sets its variant's class and data-variant (default \"default\") and no role; forwards role, class and attributes without leaking variant; MarkerIcon is always aria-hidden; MarkerContent adds the shimmer class only with shimmer", () => {
    const { container } = mount(() => (
      <>
        <Marker>Hi</Marker>
        <Marker variant="border" />
        <Marker variant="separator">Today</Marker>
        <Marker role="status" aria-live="polite" class="x" variant="border" id="m">
          <MarkerIcon class="i" id="ic" aria-hidden="false">*</MarkerIcon>
          <MarkerContent class="c" id="c">A</MarkerContent>
          <MarkerContent shimmer>B</MarkerContent>
        </Marker>
      </>
    ));
    const [d, border, sep, status] = container.querySelectorAll(".ds-marker");
    expect(d.className).toBe("ds-marker ds-marker--default");
    expect(d.getAttribute("data-variant")).toBe("default");
    expect(d.textContent).toBe("Hi");
    expect(border.className).toBe("ds-marker ds-marker--border");
    expect(border.getAttribute("data-variant")).toBe("border");
    expect(sep.className).toBe("ds-marker ds-marker--separator");
    expect(sep.getAttribute("data-variant")).toBe("separator");
    expect(sep.textContent).toBe("Today");
    expect([d, sep].map((m) => m.hasAttribute("role"))).toEqual([false, false]);

    expect(status.getAttribute("role")).toBe("status");
    expect(status.getAttribute("aria-live")).toBe("polite");
    expect(status.id).toBe("m");
    expect(status.className).toBe("ds-marker ds-marker--border x");
    expect(status.hasAttribute("variant")).toBe(false);

    const icon = status.querySelector(".ds-marker__icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.className).toBe("ds-marker__icon i");
    expect(icon.id).toBe("ic");
    expect(icon.textContent).toBe("*");
    const [plain, shimmer] = status.querySelectorAll(".ds-marker__content");
    expect(plain.className).toBe("ds-marker__content c");
    expect(plain.id).toBe("c");
    expect(plain.textContent).toBe("A");
    expect(shimmer.className).toBe("ds-marker__content ds-marker__content--shimmer");
    expect(shimmer.hasAttribute("shimmer")).toBe(false);
    expect(shimmer.textContent).toBe("B");
  });
});
