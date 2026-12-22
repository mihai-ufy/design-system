import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Spinner, type SpinnerProps } from "../packages/core/src/components/Spinner";

const el = (c: HTMLElement) => c.querySelector(".ds-spinner")!;

describe("Spinner", () => {
  // One table for role/name, sizes, colors, forwarded attributes and degenerate inputs: an unknown
  // size/color has no stylesheet rule, a blank label would announce nothing, and a direct
  // aria-label used to be silently dropped.
  it.each<[SpinnerProps, string, string]>([
    [{}, "ds-spinner ds-spinner--md", "Loading"],
    [{ size: "sm" }, "ds-spinner ds-spinner--sm", "Loading"],
    [{ size: "lg", color: "primary", label: "Saving" }, "ds-spinner ds-spinner--lg ds-spinner--primary", "Saving"],
    [{ color: "current" }, "ds-spinner ds-spinner--md ds-spinner--current", "Loading"],
    [{ color: "muted" }, "ds-spinner ds-spinner--md", "Loading"],
    [{ size: "lg", color: "primary", label: "L", class: "x", "data-a": "1" }, "ds-spinner ds-spinner--lg ds-spinner--primary x", "L"],
    // Degenerate inputs read as the defaults.
    [{ size: "xl" as SpinnerProps["size"] }, "ds-spinner ds-spinner--md", "Loading"],
    [{ size: "SM" as SpinnerProps["size"], color: "red" as SpinnerProps["color"] }, "ds-spinner ds-spinner--md", "Loading"],
    [{ size: "" as SpinnerProps["size"], color: "" as SpinnerProps["color"] }, "ds-spinner ds-spinner--md", "Loading"],
    [{ label: "" }, "ds-spinner ds-spinner--md", "Loading"],
    [{ label: "   " }, "ds-spinner ds-spinner--md", "Loading"],
    [{ label: "   ", "aria-label": "Direct" }, "ds-spinner ds-spinner--md", "Direct"],
    [{ "aria-label": "Fetching" }, "ds-spinner ds-spinner--md", "Fetching"],
    [{ label: "Named", "aria-label": "Direct" }, "ds-spinner ds-spinner--md", "Named"],
  ])("renders %j as a labelled status with class %s", (props, cls, label) => {
    const { container } = mount(() => <Spinner {...props} />);
    const spinner = el(container);
    expect(spinner.getAttribute("role")).toBe("status");
    expect(spinner.getAttribute("aria-label")).toBe(label);
    expect(spinner.className.replace(/\s+/g, " ").trim()).toBe(cls);
    // size/color/label never leak as attributes, and a data-* attribute is forwarded.
    for (const a of ["size", "color", "label"]) expect(spinner.hasAttribute(a)).toBe(false);
    expect(spinner.getAttribute("data-a") ?? null).toBe(("data-a" in props ? (props as Record<string, unknown>)["data-a"] : null) as string | null);
  });

  it("svg is hidden from AT and has track and arc", () => {
    const { container } = mount(() => <Spinner />);
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ds-spinner__track")).not.toBeNull();
    expect(container.querySelector(".ds-spinner__arc")).not.toBeNull();
  });
});

describe("Spinner determinate (CircularProgress)", () => {
  it("value makes a progressbar with a track, fixed arc and percentage label", () => {
    const { container } = mount(() => <Spinner value={40} label="Upload" />);
    const spinner = el(container);
    expect(spinner.getAttribute("role")).toBe("progressbar");
    expect(spinner.getAttribute("aria-label")).toBe("Upload");
    expect(spinner.getAttribute("aria-valuemin")).toBe("0");
    expect(spinner.getAttribute("aria-valuemax")).toBe("100");
    expect(spinner.getAttribute("aria-valuenow")).toBe("40");
    expect(spinner.className).toContain("ds-spinner--determinate");
    expect(container.querySelector(".ds-spinner__track")).not.toBeNull();
    const arc = container.querySelector(".ds-spinner__arc")!;
    expect(arc.getAttribute("pathLength")).toBe("100");
    expect(arc.style.strokeDasharray).toBe("40 100");
    const value = container.querySelector(".ds-spinner__value")!;
    expect(value.textContent).toBe("40%");
    expect(value.getAttribute("aria-hidden")).toBe("true");
    // value/showValue never leak as attributes.
    expect(spinner.hasAttribute("value")).toBe(false);
    expect(spinner.hasAttribute("showValue")).toBe(false);
  });

  it("value 0 is determinate, not indeterminate", () => {
    const { container } = mount(() => <Spinner value={0} />);
    expect(el(container).getAttribute("role")).toBe("progressbar");
    expect(el(container).getAttribute("aria-valuenow")).toBe("0");
    expect(container.querySelector(".ds-spinner__value")!.textContent).toBe("0%");
  });

  it("clamps to 0-100 and sanitizes degenerate values", () => {
    for (const [value, now, text] of [[250, "100", "100%"], [-5, "0", "0%"], [Infinity, "100", "100%"], [-Infinity, "0", "0%"], [NaN, "0", "0%"], [33.6, "33.6", "34%"]] as const) {
      const { container } = mount(() => <Spinner value={value} />);
      expect(el(container).getAttribute("aria-valuenow")).toBe(now);
      expect(container.querySelector(".ds-spinner__value")!.textContent).toBe(text);
    }
    // A non-number value reads as 0 rather than leaking NaN into aria-valuenow.
    const { container } = mount(() => <Spinner value={"50" as never} />);
    expect(el(container).getAttribute("aria-valuenow")).toBe("0");
    expect(container.querySelector(".ds-spinner__value")!.textContent).toBe("0%");
  });

  it("showValue hides the label only on explicit false, and never draws it indeterminate", () => {
    expect(containerValue(mount(() => <Spinner value={40} showValue={false} />))).toBeNull();
    expect(containerValue(mount(() => <Spinner value={40} showValue />))).toBe("40%");
    expect(containerValue(mount(() => <Spinner value={40} />))).toBe("40%");
    expect(containerValue(mount(() => <Spinner showValue />))).toBeNull();
    const indeterminate = mount(() => <Spinner showValue />).container;
    expect(el(indeterminate).getAttribute("role")).toBe("status");
    expect(el(indeterminate).hasAttribute("aria-valuenow")).toBe(false);
    expect(el(indeterminate).hasAttribute("aria-valuemin")).toBe(false);
    expect(el(indeterminate).hasAttribute("aria-valuemax")).toBe(false);
  });

  it("keeps size/color/label guards in determinate mode", () => {
    const { container } = mount(() => <Spinner value={10} size={"xl" as never} color={"red" as never} label="  " />);
    expect(el(container).className.replace(/\s+/g, " ").trim()).toBe("ds-spinner ds-spinner--md ds-spinner--determinate");
    expect(el(container).getAttribute("aria-label")).toBe("Loading");
    const sized = mount(() => <Spinner value={10} size="lg" color="primary" />).container;
    expect(el(sized).className.replace(/\s+/g, " ").trim()).toBe("ds-spinner ds-spinner--lg ds-spinner--primary ds-spinner--determinate");
  });

  it("does not rotate the determinate ring in the stylesheet", () => {
    useStyles("packages/core/src/components/Spinner.css");
    const { container } = mount(() => <Spinner value={40} />);
    const svg = container.querySelector(".ds-spinner--determinate .ds-spinner__svg")!;
    expect(getComputedStyle(svg).animationName).toBe("none");
    expect(getComputedStyle(svg).transform).toContain("rotate(-90deg)");
    expect(getComputedStyle(el(container)).display).toBe("inline-flex");
  });

  function containerValue(m: { container: HTMLElement }) {
    return m.container.querySelector(".ds-spinner__value")?.textContent ?? null;
  }
});
