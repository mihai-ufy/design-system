import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Capacity } from "../src/components/Capacity";

const m = (c: HTMLElement) => c.querySelector('[role="meter"]')!;
const on = (c: HTMLElement) => c.querySelectorAll(".ds-capacity__seg--on").length;
const all = (c: HTMLElement) => c.querySelectorAll(".ds-capacity__seg").length;
describe("Capacity", () => {
  it("meter aria", () => {
    const { container } = mount(() => <Capacity value={40} />);
    expect(m(container).getAttribute("aria-valuenow")).toBe("40");
    expect(m(container).getAttribute("aria-valuemin")).toBe("0");
    expect(m(container).getAttribute("aria-valuemax")).toBe("100");
    expect(m(container).getAttribute("aria-label")).toBe("Capacity");
  });
  it("custom label/max", () => {
    const { container } = mount(() => <Capacity value={5} max={10} label="Disk" />);
    expect(m(container).getAttribute("aria-label")).toBe("Disk");
    expect(m(container).getAttribute("aria-valuemax")).toBe("10");
  });
  it("defaults to 10 segments and fills proportionally", () => {
    const { container } = mount(() => <Capacity value={30} />);
    expect(all(container)).toBe(10);
    expect(on(container)).toBe(3);
  });
  it("custom segments", () => {
    const { container } = mount(() => <Capacity value={50} segments={4} />);
    expect(all(container)).toBe(4);
    expect(on(container)).toBe(2);
  });
  it("filled segments are the leading ones", () => {
    const { container } = mount(() => <Capacity value={20} />);
    const s = [...container.querySelectorAll(".ds-capacity__seg")];
    expect(s[0].classList.contains("ds-capacity__seg--on")).toBe(true);
    expect(s[1].classList.contains("ds-capacity__seg--on")).toBe(true);
    expect(s[2].classList.contains("ds-capacity__seg--on")).toBe(false);
  });
  it("zero and clamped values", () => {
    expect(on(mount(() => <Capacity value={0} />).container)).toBe(0);
    expect(on(mount(() => <Capacity value={-50} />).container)).toBe(0);
    expect(on(mount(() => <Capacity value={500} />).container)).toBe(10);
  });
  it("tone thresholds: ok <70, warning >=70, danger >=90", () => {
    const t = (v: number) => m(mount(() => <Capacity value={v} />).container).className;
    expect(t(69)).toContain("ds-capacity--ok");
    expect(t(70)).toContain("ds-capacity--warning");
    expect(t(89)).toContain("ds-capacity--warning");
    expect(t(90)).toContain("ds-capacity--danger");
    expect(t(100)).toContain("ds-capacity--danger");
  });
  it("tone respects max", () => {
    expect(m(mount(() => <Capacity value={9} max={10} />).container).className).toContain("danger");
  });
  it("reactive", async () => {
    const [v, setV] = createSignal(10);
    const { container } = mount(() => <Capacity value={v()} />);
    expect(on(container)).toBe(1);
    setV(95); await settle();
    expect(on(container)).toBe(10);
    expect(m(container).className).toContain("danger");
  });
  it("merges class/attrs", () => {
    const { container } = mount(() => <Capacity value={1} class="k" data-q="1" />);
    expect(m(container).classList.contains("k")).toBe(true);
    expect(m(container).getAttribute("data-q")).toBe("1");
  });
  it("exact class and omitted props not leaked", () => {
    const e = m(mount(() => <Capacity value={5} max={10} segments={3} label="l" />).container);
    expect(e.className.trim()).toBe("ds-capacity ds-capacity--ok");
    for (const a of ["value", "max", "segments", "label"]) expect(e.hasAttribute(a)).toBe(false);
  });
});

describe("Capacity aria bounds", () => {
  it("clamps aria-valuenow into [0, max]", () => {
    expect(m(mount(() => <Capacity value={500} />).container).getAttribute("aria-valuenow")).toBe("100");
    expect(m(mount(() => <Capacity value={-5} />).container).getAttribute("aria-valuenow")).toBe("0");
  });
});
