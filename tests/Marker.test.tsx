import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Marker, MarkerIcon, MarkerContent, type MarkerProps, type MarkerContentProps } from "../packages/core/src/components/ai/Marker";

describe("Marker", () => {
  it("sets its variant's class and data-variant (default \"default\") and no role; forwards role, class and attributes without leaking variant; MarkerIcon is always aria-hidden; MarkerContent adds the shimmer class only with shimmer", () => {
    const { container } = mount(() => (
      <>
        <Marker>Hi</Marker>
        <Marker variant="border">Border</Marker>
        <Marker variant="separator">Today</Marker>
        <Marker variant={"bogus" as MarkerProps["variant"]}>Bogus</Marker>
        <Marker role="status" aria-live="polite" class="x" variant="border" id="m">
          <MarkerIcon class="i" id="ic" aria-hidden="false">*</MarkerIcon>
          <MarkerContent class="c" id="c">A</MarkerContent>
          <MarkerContent shimmer>B</MarkerContent>
          <MarkerContent shimmer={"false" as MarkerContentProps["shimmer"]}>C</MarkerContent>
        </Marker>
      </>
    ));
    const [d, border, sep, bogus, status] = container.querySelectorAll(".ds-marker");
    expect(d.className).toBe("ds-marker ds-marker--default");
    expect(d.getAttribute("data-variant")).toBe("default");
    expect(d.textContent).toBe("Hi");
    expect(border.className).toBe("ds-marker ds-marker--border");
    expect(border.getAttribute("data-variant")).toBe("border");
    expect(border.textContent).toBe("Border");
    expect(sep.className).toBe("ds-marker ds-marker--separator");
    expect(sep.getAttribute("data-variant")).toBe("separator");
    expect(sep.textContent).toBe("Today");
    expect([d, sep].map((m) => m.hasAttribute("role"))).toEqual([false, false]);
    // An unknown variant has no stylesheet; it reads as default.
    expect(bogus.className).toBe("ds-marker ds-marker--default");
    expect(bogus.getAttribute("data-variant")).toBe("default");
    expect(bogus.textContent).toBe("Bogus");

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
    const [plain, shimmer, fakeShimmer] = status.querySelectorAll(".ds-marker__content");
    expect(plain.className).toBe("ds-marker__content c");
    expect(plain.id).toBe("c");
    expect(plain.textContent).toBe("A");
    expect(shimmer.className).toBe("ds-marker__content ds-marker__content--shimmer");
    expect(shimmer.hasAttribute("shimmer")).toBe(false);
    expect(shimmer.textContent).toBe("B");
    // Only the boolean true shimmers; a truthy string does not.
    expect(fakeShimmer.className).toBe("ds-marker__content");
    expect(fakeShimmer.textContent).toBe("C");
    // Long words break inside the marker instead of spilling past a narrow host.
    useStyles("packages/core/src/components/ai/Marker.css");
    expect(getComputedStyle(d).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(d).minWidth).toBe("0px");
    expect(getComputedStyle(d).maxWidth).toBe("100%");
    expect(getComputedStyle(plain).overflowWrap).toBe("anywhere");
  });

  // Blank children draw only padding, or two separator rules with no label: draw nothing.
  it.each<[string, unknown]>([
    ["blank string", "   "],
    ["empty string", ""],
    ["no children", undefined],
    ["array of blank strings", ["  ", ""]],
    ["boolean", false],
  ])("renders no marker for %s children", (_name, children) => {
    const { container } = mount(() => <Marker variant="separator">{children as never}</Marker>);
    expect(container.querySelector(".ds-marker")).toBeNull();
  });
});
