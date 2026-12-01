import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Gauge } from "../src/components/Gauge";

const g = (c: HTMLElement) => c.querySelector('[role="meter"]')!;
const arc = (c: HTMLElement) => c.querySelector(".ds-gauge__arc")!;
describe("Gauge", () => {
  it("meter role and aria values", () => {
    const { container } = mount(() => <Gauge value={30} />);
    expect(g(container).getAttribute("aria-valuenow")).toBe("30");
    expect(g(container).getAttribute("aria-valuemin")).toBe("0");
    expect(g(container).getAttribute("aria-valuemax")).toBe("100");
    expect(g(container).getAttribute("aria-label")).toBe("Gauge");
  });
  it("custom label and max", () => {
    const { container } = mount(() => <Gauge value={5} max={10} label="CPU" />);
    expect(g(container).getAttribute("aria-label")).toBe("CPU");
    expect(g(container).getAttribute("aria-valuemax")).toBe("10");
    expect(arc(container).getAttribute("stroke-dasharray")).toBe("50 100");
    expect(container.querySelector(".ds-gauge__value")!.textContent).toBe("50");
  });
  it("shows rounded value by default and can hide it", () => {
    expect(mount(() => <Gauge value={66.6} />).container.querySelector(".ds-gauge__value")!.textContent).toBe("67");
    expect(mount(() => <Gauge value={66} showValue={false} />).container.querySelector(".ds-gauge__value")).toBeNull();
    expect(mount(() => <Gauge value={66} showValue />).container.querySelector(".ds-gauge__value")).not.toBeNull();
  });
  it("clamps arc and displayed value", () => {
    const a = mount(() => <Gauge value={150} />).container;
    expect(arc(a).getAttribute("stroke-dasharray")).toBe("100 100");
    expect(a.querySelector(".ds-gauge__value")!.textContent).toBe("100");
    const b = mount(() => <Gauge value={-10} />).container;
    expect(arc(b).getAttribute("stroke-dasharray")).toBe("0 100");
    expect(b.querySelector(".ds-gauge__value")!.textContent).toBe("0");
  });
  it("svg is aria-hidden", () => {
    expect(mount(() => <Gauge value={1} />).container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
  });
  it("classes and defaults", () => {
    const a = g(mount(() => <Gauge value={1} />).container);
    expect(a.className).toContain("ds-gauge--md");
    expect(a.className).toContain("ds-gauge--primary");
    const b = g(mount(() => <Gauge value={1} size="lg" tone="success" class="z" />).container);
    expect(b.classList.contains("ds-gauge--lg")).toBe(true);
    expect(b.classList.contains("ds-gauge--success")).toBe(true);
    expect(b.classList.contains("z")).toBe(true);
    expect(g(mount(() => <Gauge value={1} size="sm" tone="danger" />).container).className).toContain("ds-gauge--danger");
  });
  it("reactive value", async () => {
    const [v, setV] = createSignal(10);
    const { container } = mount(() => <Gauge value={v()} />);
    setV(80); await settle();
    expect(arc(container).getAttribute("stroke-dasharray")).toBe("80 100");
    expect(g(container).getAttribute("aria-valuenow")).toBe("80");
  });
  it("exact class and omitted props not leaked", () => {
    const e = g(mount(() => <Gauge value={5} max={10} tone="danger" size="sm" label="l" showValue={false} />).container);
    expect(e.className.trim()).toBe("ds-gauge ds-gauge--sm ds-gauge--danger");
    for (const a of ["value", "max", "tone", "size", "label", "showvalue", "showValue"]) expect(e.hasAttribute(a)).toBe(false);
    expect(g(mount(() => <Gauge value={1} />).container).className.trim()).toBe("ds-gauge ds-gauge--md ds-gauge--primary");
  });
});

describe("Gauge aria-valuenow bounds", () => {
  it("clamps aria-valuenow into [0, max]", () => {
    const { container } = mount(() => <><Gauge value={150} /><Gauge value={-5} /></>);
    const [a, b] = [...container.querySelectorAll("[role=meter]")];
    expect(a.getAttribute("aria-valuenow")).toBe("100");
    expect(b.getAttribute("aria-valuenow")).toBe("0");
  });
});
