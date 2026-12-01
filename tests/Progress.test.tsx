import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Progress } from "../src/components/Progress";

const bar = (c: HTMLElement) => c.querySelector('[role="progressbar"]')!;
const fill = (c: HTMLElement) => c.querySelector(".ds-progress__bar") as HTMLElement;
describe("Progress", () => {
  it("determinate aria and width", () => {
    const { container } = mount(() => <Progress value={40} />);
    expect(bar(container).getAttribute("aria-valuenow")).toBe("40");
    expect(bar(container).getAttribute("aria-valuemin")).toBe("0");
    expect(bar(container).getAttribute("aria-valuemax")).toBe("100");
    expect(fill(container).style.width).toBe("40%");
    expect(bar(container).className).not.toContain("indeterminate");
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
  it("clamps above max and below zero", () => {
    const a = mount(() => <Progress value={250} showValue />);
    expect(fill(a.container).style.width).toBe("100%");
    expect(a.container.querySelector(".ds-progress__value")!.textContent).toBe("100%");
    const b = mount(() => <Progress value={-5} showValue />);
    expect(fill(b.container).style.width).toBe("0%");
    expect(b.container.querySelector(".ds-progress__value")!.textContent).toBe("0%");
  });
  it("rounds displayed value", () => {
    const { container } = mount(() => <Progress value={33.6} showValue />);
    expect(container.querySelector(".ds-progress__value")!.textContent).toBe("34%");
  });
  it("showValue off by default", () => {
    const { container } = mount(() => <Progress value={10} />);
    expect(container.querySelector(".ds-progress__value")).toBeNull();
  });
  it("label default and custom", () => {
    expect(bar(mount(() => <Progress value={1} />).container).getAttribute("aria-label")).toBe("Progress");
    expect(bar(mount(() => <Progress value={1} label="Upload" />).container).getAttribute("aria-label")).toBe("Upload");
  });
  it("tone and size classes with defaults", () => {
    const a = mount(() => <Progress value={1} />).container.querySelector(".ds-progress")!;
    expect(a.className).toContain("ds-progress--md");
    expect(a.className).toContain("ds-progress--primary");
    const b = mount(() => <Progress value={1} tone="danger" size="lg" class="k" />).container.querySelector(".ds-progress")!;
    expect(b.classList.contains("ds-progress--danger")).toBe(true);
    expect(b.classList.contains("ds-progress--lg")).toBe(true);
    expect(b.classList.contains("k")).toBe(true);
    expect(mount(() => <Progress value={1} tone="success" size="sm" />).container.querySelector(".ds-progress--success.ds-progress--sm")).not.toBeNull();
  });
  it("updates reactively", async () => {
    const [v, setV] = createSignal(10);
    const { container } = mount(() => <Progress value={v()} />);
    setV(60); await settle();
    expect(fill(container).style.width).toBe("60%");
    expect(bar(container).getAttribute("aria-valuenow")).toBe("60");
  });
  it("forwards attributes to root", () => {
    const { container } = mount(() => <Progress value={1} data-x="y" />);
    expect(container.querySelector(".ds-progress")!.getAttribute("data-x")).toBe("y");
  });
  it("exact classes and omitted props not leaked", () => {
    const a = mount(() => <Progress value={5} max={10} tone="success" size="sm" label="l" showValue />).container;
    const root = a.querySelector(".ds-progress")!;
    expect(root.className.trim()).toBe("ds-progress ds-progress--sm ds-progress--success");
    for (const x of ["value", "max", "tone", "size", "label", "showvalue", "showValue"]) expect(root.hasAttribute(x)).toBe(false);
    expect(bar(a).className).toBe("ds-progress__track");
    expect(mount(() => <Progress />).container.querySelector(".ds-progress")!.className.trim()).toBe("ds-progress ds-progress--md ds-progress--primary");
  });
});
