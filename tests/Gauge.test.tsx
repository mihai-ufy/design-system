import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Gauge, type GaugeProps } from "../packages/core/src/components/Gauge";

const attrs = (e: Element) => Object.fromEntries([...e.attributes].map((a) => [a.name, a.value]));
/** Every attribute of the meter, the arc's dash, the number shown and the meter's children (by class). */
const look = (c: HTMLElement) => {
  const m = c.firstElementChild!;
  return {
    meter: attrs(m),
    svgHidden: m.querySelector("svg")!.getAttribute("aria-hidden"),
    dash: m.querySelector(".ds-gauge__arc")!.getAttribute("stroke-dasharray"),
    shown: m.querySelector(".ds-gauge__value")?.textContent ?? null,
    children: [...m.children].map((e) => e.getAttribute("class")),
  };
};
const meter = (now: string, own: Record<string, string> = {}) => ({
  role: "meter", "aria-label": "Gauge", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": now, class: "ds-gauge ds-gauge--md ds-gauge--primary", ...own,
});
const base = { meter: meter("30"), svgHidden: "true", dash: "30 100", shown: "30" as string | null, children: ["ds-gauge__svg", "ds-gauge__value"] };

describe("Gauge", () => {
  it.each<[GaugeProps, Partial<typeof base>]>([
    [{ value: 30 }, {}],
    // The number shown is the percentage of max, not the value.
    [{ value: 5, max: 10, label: "CPU" }, { meter: meter("5", { "aria-label": "CPU", "aria-valuemax": "10" }), dash: "50 100", shown: "50" }],
    [{ value: 66.6 }, { meter: meter("66.6"), dash: "66.6 100", shown: "67" }],
    [{ value: 66, showValue: true }, { meter: meter("66"), dash: "66 100", shown: "66" }],
    [{ value: 66, showValue: false }, { meter: meter("66"), dash: "66 100", shown: null, children: ["ds-gauge__svg"] }],
    [{ value: 150 }, { meter: meter("100"), dash: "100 100", shown: "100" }],
    [{ value: -10 }, { meter: meter("0"), dash: "0 100", shown: "0" }],
    [{ value: 15, max: 10 }, { meter: meter("10", { "aria-valuemax": "10" }), dash: "100 100", shown: "100" }],
    // Degenerate values: NaN reads as 0, infinities clamp to the ends.
    [{ value: NaN }, { meter: meter("0"), dash: "0 100", shown: "0" }],
    [{ value: Infinity }, { meter: meter("100"), dash: "100 100", shown: "100" }],
    // A non-finite or non-positive max falls back to 100, so the ratio and aria-valuemax stay readable.
    [{ value: 50, max: 0 }, { meter: meter("50"), dash: "50 100", shown: "50" }],
    [{ value: 50, max: -5 }, { meter: meter("50"), dash: "50 100", shown: "50" }],
    [{ value: 50, max: NaN }, { meter: meter("50"), dash: "50 100", shown: "50" }],
    [{ value: 50, max: Infinity }, { meter: meter("50"), dash: "50 100", shown: "50" }],
    // Unknown tones/sizes have no stylesheet rule (an uncoloured arc); blank labels would unname the meter.
    [{ value: 50, tone: "bogus" as never, size: "huge" as never }, { meter: meter("50"), dash: "50 100", shown: "50" }],
    [{ value: 50, label: "" }, { meter: meter("50"), dash: "50 100", shown: "50" }],
    [{ value: 50, label: "   " }, { meter: meter("50"), dash: "50 100", shown: "50" }],
    // An own aria-label is dropped: label (default "Gauge") names the meter.
    [{ value: 30, "aria-label": "CPU" }, {}],
    [{ value: 1, size: "lg", tone: "success", class: "z" }, { meter: meter("1", { class: "ds-gauge ds-gauge--lg ds-gauge--success z" }), dash: "1 100", shown: "1" }],
    // Own props aren't leaked as attributes, other attributes are forwarded, children aren't rendered.
    [{ value: 5, max: 10, tone: "danger", size: "sm", label: "l", showValue: false, id: "g", title: "Disk", "data-x": "y", children: "kid" }, {
      meter: meter("5", { "aria-label": "l", "aria-valuemax": "10", class: "ds-gauge ds-gauge--sm ds-gauge--danger", id: "g", title: "Disk", "data-x": "y" }),
      dash: "50 100", shown: null, children: ["ds-gauge__svg"],
    }],
  ])("renders %j", (props, expected) => {
    const { container } = mount(() => <Gauge {...props} />);
    expect(look(container)).toEqual({ ...base, ...expected });
  });

  it("follows changes to value, max and showValue", async () => {
    const [value, setValue] = createSignal(10);
    const [max, setMax] = createSignal(100);
    const [show, setShow] = createSignal(true);
    const { container } = mount(() => <Gauge value={value()} max={max()} showValue={show()} />);
    setValue(80); await settle();
    expect(look(container)).toEqual({ ...base, meter: meter("80"), dash: "80 100", shown: "80" });
    setMax(160); await settle();
    expect(look(container)).toEqual({ ...base, meter: meter("80", { "aria-valuemax": "160" }), dash: "50 100", shown: "50" });
    setShow(false); await settle();
    expect(look(container)).toEqual({ ...base, meter: meter("80", { "aria-valuemax": "160" }), dash: "50 100", shown: null, children: ["ds-gauge__svg"] });
  });
});
