import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Progress } from "../packages/core/src/components/Progress";

const bar = (c: HTMLElement) => c.querySelector('[role="progressbar"]')!;
const fill = (c: HTMLElement) => c.querySelector(".ds-progress__bar") as HTMLElement;
describe("Progress", () => {
  it("determinate aria and width, value text off by default", () => {
    const { container } = mount(() => <Progress value={40} />);
    expect(bar(container).getAttribute("aria-valuenow")).toBe("40");
    expect(bar(container).getAttribute("aria-valuemin")).toBe("0");
    expect(bar(container).getAttribute("aria-valuemax")).toBe("100");
    expect(fill(container).style.width).toBe("40%");
    expect(bar(container).className).not.toContain("indeterminate");
    expect(container.querySelector(".ds-progress__value")).toBeNull();
  });
  it("value 0 is determinate, not indeterminate", () => {
    const { container } = mount(() => <Progress value={0} showValue />);
    expect(bar(container).getAttribute("aria-valuenow")).toBe("0");
    expect(bar(container).className).not.toContain("indeterminate");
    expect(container.querySelector(".ds-progress__value")!.textContent).toBe("0%");
  });
  it("indeterminate when value omitted", () => {
    const { container } = mount(() => <Progress showValue />);
    expect(bar(container).classList.contains("ds-progress__track--indeterminate")).toBe(true);
    expect(bar(container).hasAttribute("aria-valuenow")).toBe(false);
    expect(fill(container).style.width).toBe("");
    expect(container.querySelector(".ds-progress__value")).toBeNull();
  });
  it("custom max scales percentage", () => {
    const { container } = mount(() => <Progress value={5} max={20} showValue />);
    expect(bar(container).getAttribute("aria-valuemax")).toBe("20");
    expect(fill(container).style.width).toBe("25%");
    expect(container.querySelector(".ds-progress__value")!.textContent).toBe("25%");
  });
  it("clamps above max and below zero, and sanitizes degenerate inputs", () => {
    const a = mount(() => <Progress value={250} showValue />);
    expect(bar(a.container).getAttribute("aria-valuenow")).toBe("100");
    expect(fill(a.container).style.width).toBe("100%");
    expect(a.container.querySelector(".ds-progress__value")!.textContent).toBe("100%");
    const b = mount(() => <Progress value={-5} showValue />);
    expect(bar(b.container).getAttribute("aria-valuenow")).toBe("0");
    expect(fill(b.container).style.width).toBe("0%");
    expect(b.container.querySelector(".ds-progress__value")!.textContent).toBe("0%");
    // Infinities clamp to the ends and NaN reads as 0, so aria and the bar never report NaN/Infinity.
    for (const [value, now, width] of [[Infinity, "100", "100%"], [-Infinity, "0", "0%"], [NaN, "0", "0%"]] as const) {
      const c = mount(() => <Progress value={value} showValue />);
      expect(bar(c.container).getAttribute("aria-valuenow")).toBe(now);
      expect(fill(c.container).style.width).toBe(width);
    }
    // A non-finite or non-positive max falls back to 100 instead of corrupting the ratio.
    for (const max of [0, -5, NaN, Infinity]) {
      const c = mount(() => <Progress value={40} max={max} showValue />);
      expect(bar(c.container).getAttribute("aria-valuemax")).toBe("100");
      expect(bar(c.container).getAttribute("aria-valuenow")).toBe("40");
      expect(fill(c.container).style.width).toBe("40%");
    }
  });
  it("rounds displayed value", () => {
    const { container } = mount(() => <Progress value={33.6} showValue />);
    expect(container.querySelector(".ds-progress__value")!.textContent).toBe("34%");
  });
  it("label default and custom", () => {
    expect(bar(mount(() => <Progress value={1} />).container).getAttribute("aria-label")).toBe("Progress");
    expect(bar(mount(() => <Progress value={1} label="Upload" />).container).getAttribute("aria-label")).toBe("Upload");
    // A blank label would unname the bar; a direct aria-label still names it when label is blank or absent.
    expect(bar(mount(() => <Progress value={1} label="" />).container).getAttribute("aria-label")).toBe("Progress");
    expect(bar(mount(() => <Progress value={1} label="   " />).container).getAttribute("aria-label")).toBe("Progress");
    expect(bar(mount(() => <Progress value={1} aria-label="Upload" />).container).getAttribute("aria-label")).toBe("Upload");
    expect(bar(mount(() => <Progress value={1} label="  " aria-label="Upload" />).container).getAttribute("aria-label")).toBe("Upload");
    expect(bar(mount(() => <Progress value={1} label="Label" aria-label="Upload" />).container).getAttribute("aria-label")).toBe("Label");
  });
  it("updates reactively", async () => {
    const [v, setV] = createSignal(10);
    const { container } = mount(() => <Progress value={v()} />);
    setV(60); await settle();
    expect(fill(container).style.width).toBe("60%");
    expect(bar(container).getAttribute("aria-valuenow")).toBe("60");
  });
  it("exact classes, forwarded attributes and omitted props not leaked", () => {
    const a = mount(() => <Progress value={5} max={10} tone="success" size="sm" label="l" showValue data-x="y" />).container;
    const root = a.querySelector(".ds-progress")!;
    expect(root.className.trim()).toBe("ds-progress ds-progress--sm ds-progress--success");
    expect(root.getAttribute("data-x")).toBe("y");
    for (const x of ["value", "max", "tone", "size", "label", "showvalue", "showValue"]) expect(root.hasAttribute(x)).toBe(false);
    expect(bar(a).className).toBe("ds-progress__track");
    expect(mount(() => <Progress />).container.querySelector(".ds-progress")!.className.trim()).toBe("ds-progress ds-progress--md ds-progress--primary");
    expect(mount(() => <Progress value={1} tone="danger" size="lg" class="k" />).container.querySelector(".ds-progress")!.className.trim()).toBe("ds-progress ds-progress--lg ds-progress--danger k");
    // Unknown tones/sizes have no stylesheet rule (invisible bar), so they read as the defaults.
    expect(mount(() => <Progress value={1} tone={"bogus" as never} size={"xl" as never} />).container.querySelector(".ds-progress")!.className.trim()).toBe("ds-progress ds-progress--md ds-progress--primary");
  });
});
