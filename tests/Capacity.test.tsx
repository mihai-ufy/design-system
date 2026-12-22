import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Capacity } from "../packages/core/src/components/Capacity";

const m = (c: HTMLElement) => c.querySelector<HTMLElement>('[role="meter"]')!;
/** Segments in order, "1" filled and "0" empty. */
const segs = (c: HTMLElement) => [...c.querySelectorAll(".ds-capacity__seg")].map((s) => (s.classList.contains("ds-capacity__seg--on") ? "1" : "0")).join("");
const OWN = ["aria-label", "aria-valuemax", "aria-valuemin", "aria-valuenow", "class", "role"];

describe("Capacity", () => {
  it.each([
    { props: { value: 30 }, now: "30", on: "1110000000", tone: "ok" },
    { props: { value: 25 }, now: "25", on: "1110000000", tone: "ok" },
    { props: { value: 24 }, now: "24", on: "1100000000", tone: "ok" },
    { props: { value: 0 }, now: "0", on: "0000000000", tone: "ok" },
    { props: { value: -50 }, now: "0", on: "0000000000", tone: "ok" },
    { props: { value: 500 }, now: "100", on: "1111111111", tone: "danger" },
    { props: { value: 69 }, now: "69", on: "1111111000", tone: "ok" },
    { props: { value: 70 }, now: "70", on: "1111111000", tone: "warning" },
    { props: { value: 89 }, now: "89", on: "1111111110", tone: "warning" },
    { props: { value: 90 }, now: "90", on: "1111111110", tone: "danger" },
    { props: { value: 100 }, now: "100", on: "1111111111", tone: "danger" },
    { props: { value: 50, segments: 4 }, now: "50", on: "1100", tone: "ok" },
    { props: { value: 9, max: 10 }, now: "9", max: "10", on: "1111111110", tone: "danger" },
    // Degenerate inputs sanitize instead of leaking NaN or a negative bound into the meter.
    { props: { value: NaN }, now: "0", on: "0000000000", tone: "ok" },
    { props: { value: Infinity }, now: "100", on: "1111111111", tone: "danger" },
    { props: { value: -Infinity }, now: "0", on: "0000000000", tone: "ok" },
    { props: { value: 30, max: 0 }, max: "100", now: "30", on: "1110000000", tone: "ok" },
    { props: { value: 30, max: -5 }, max: "100", now: "30", on: "1110000000", tone: "ok" },
    { props: { value: 30, max: NaN }, max: "100", now: "30", on: "1110000000", tone: "ok" },
    { props: { value: 30, segments: 0 }, now: "30", on: "1110000000", tone: "ok" },
    { props: { value: 30, segments: -3 }, now: "30", on: "1110000000", tone: "ok" },
    { props: { value: 30, segments: NaN }, now: "30", on: "1110000000", tone: "ok" },
    { props: { value: 30, segments: 2.7 }, now: "30", on: "10", tone: "ok" },
    { props: { value: 30, segments: 100000 }, now: "30", on: "1".repeat(30) + "0".repeat(70), tone: "ok" },
    // A non-number value would coerce through Math.max into aria-valuenow="NaN".
    { props: { value: undefined as any }, now: "0", on: "0000000000", tone: "ok" },
    { props: { value: null as any }, now: "0", on: "0000000000", tone: "ok" },
    { props: { value: "30" as any }, now: "0", on: "0000000000", tone: "ok" },
    { props: { value: true as any }, now: "0", on: "0000000000", tone: "ok" },
    // A blank or non-string label would leave the meter unnamed.
    { props: { value: 10, label: "" }, name: "Capacity", now: "10", on: "1000000000", tone: "ok" },
    { props: { value: 10, label: "   " }, name: "Capacity", now: "10", on: "1000000000", tone: "ok" },
    { props: { value: 10, label: 42 as any }, name: "Capacity", now: "10", on: "1000000000", tone: "ok" },
    { props: { value: 30, class: 123 as any }, now: "30", on: "1110000000", tone: "ok" },
    { props: { value: 5, max: 10, segments: 3, label: "Disk" }, now: "5", max: "10", label: "Disk", on: "110", tone: "ok" },
    {
      props: { value: 1, class: "k", "data-q": "1", "aria-label": "Used", role: "progressbar", children: "kids" },
      now: "1", on: "0000000000", tone: "ok", cls: " k", extra: ["data-q"],
    },
  ])("value $props.value, max $props.max, segments $props.segments: meter aria, leading segments filled (rounded), tone $tone", ({ props, now, max = "100", label = "Capacity", name, on, tone, cls = "", extra = [] }) => {
    const { container } = mount(() => <Capacity {...props} />);
    const e = m(container);
    expect(e.getAttribute("aria-valuenow")).toBe(now);
    expect(e.getAttribute("aria-valuemin")).toBe("0");
    expect(e.getAttribute("aria-valuemax")).toBe(max);
    expect(e.getAttribute("aria-label")).toBe(name ?? label);
    expect(segs(container)).toBe(on);
    expect(e.textContent).toBe("");
    expect(e.className).toBe(`ds-capacity ds-capacity--${tone}${cls}`);
    expect([...e.attributes].map((a) => a.name).sort()).toEqual([...OWN, ...extra].sort());
    if (extra.length) expect(e.getAttribute("data-q")).toBe("1");
  });

  it("follows a changing value", async () => {
    const [v, setV] = createSignal(10);
    const { container } = mount(() => <Capacity value={v()} />);
    expect(segs(container)).toBe("1000000000");
    expect(m(container).className).toBe("ds-capacity ds-capacity--ok");
    setV(95); await settle();
    expect(segs(container)).toBe("1111111111");
    expect(m(container).className).toBe("ds-capacity ds-capacity--danger");
    expect(m(container).getAttribute("aria-valuenow")).toBe("95");
  });
});
