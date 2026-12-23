import { describe, it, expect } from "vitest";
import { mount, settle } from "./helpers";
import { AiContext, AiContextContent, AiContextRing } from "../packages/core/src/components/ai/AiContext";

describe("AiContext", () => {
  it("trigger button has an accessible name with the percentage", () => {
    const { container } = mount(() => <AiContext usedTokens={50} maxTokens={200} />);
    const b = container.querySelector("button")!;
    expect((b.textContent ?? "").replace(/\s+/g, " ")).toContain("Context window 25% used");
    expect(b.querySelector("[aria-label]")).toBeNull();
  });
  it("opens a popover with usage rows and cost", async () => {
    const { container, user } = mount(() => (
      <AiContext usedTokens={1500} maxTokens={3000} modelId="m-1"
        usage={{ input: 1000, output: 500 }} pricing={{ input: 3, output: 15 }} />
    ));
    await user.click(container.querySelector("button")!); await settle();
    const body = document.querySelector(".ds-aictx__content")!;
    expect(body.textContent).toContain("50.0%");
    expect(body.textContent).toContain("1.5K / 3K");
    expect(body.textContent).toContain("Input");
    expect(body.textContent).not.toContain("Reasoning");
    expect(body.textContent).toContain("$0.0105");
    expect(body.textContent).toContain("m-1");
  });
  // Over, zero and degenerate windows all read one sanitized percentage in the head, the bar and the ring tone.
  it.each([
    { used: 500, max: 100, pct: "100.0%", now: "100" },
    { used: 5, max: 0, pct: "0.0%", now: "0" },
    { used: -10, max: 100, pct: "0.0%", now: "0" },
    { used: NaN, max: 100, pct: "0.0%", now: "0" },
    { used: Infinity, max: 100, pct: "0.0%", now: "0" },
    { used: 10, max: NaN, pct: "0.0%", now: "0" },
    { used: 10, max: -5, pct: "0.0%", now: "0" },
    { used: 10, max: Infinity, pct: "0.0%", now: "0" },
    { used: 175, max: 200, pct: "87.5%", now: "87.5" },
  ])("percentage sanitizes used=$used max=$max", ({ used, max, pct, now }) => {
    const { container } = mount(() => <AiContextContent usedTokens={used} maxTokens={max} />);
    expect(container.textContent).toContain(pct);
    expect(container.querySelector("[role=progressbar]")!.getAttribute("aria-valuenow")).toBe(now);
    expect(container.textContent).not.toMatch(/NaN|∞/);
  });
  // Degenerate rows, prices, model ids and ring geometry draw nothing (or the default) instead of NaN text.
  it.each([
    { props: { usedTokens: -10, maxTokens: NaN, usage: { input: -5, output: NaN, reasoning: Infinity, cached: 10 }, pricing: { input: NaN, output: -3 }, modelId: "   " }, has: ["0.0%", "Cached"], lacks: ["Input", "Output", "Reasoning", "Total cost", "NaN", "∞"] },
    { props: { usedTokens: 10, maxTokens: 100, pricing: { input: 3, output: 15 } }, has: ["10.0%"], lacks: ["Total cost"] },
  ])("degenerate content sanitizes $props", ({ props, has, lacks }) => {
    const { container } = mount(() => <AiContextContent {...props} />);
    for (const t of has) expect(container.textContent).toContain(t);
    for (const t of lacks) expect(container.textContent).not.toContain(t);
  });
  it.each([
    { percent: -20, size: 20, width: "20", dash: 0, tone: "ok" },
    { percent: 150, size: 20, width: "20", dash: 2 * Math.PI * 8.5, tone: "danger" },
    { percent: NaN, size: 20, width: "20", dash: 0, tone: "ok" },
    { percent: 50, size: 0, width: "20", dash: Math.PI * 8.5, tone: "ok" },
    { percent: 50, size: 2, width: "20", dash: Math.PI * 8.5, tone: "ok" },
    { percent: 50, size: NaN, width: "20", dash: Math.PI * 8.5, tone: "ok" },
    { percent: 50, size: -4, width: "20", dash: Math.PI * 8.5, tone: "ok" },
  ])("ring sanitizes percent=$percent size=$size", ({ percent, size, width, dash, tone }) => {
    const { container } = mount(() => <AiContextRing percent={percent} size={size} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("width")).toBe(width);
    expect(svg.classList.contains(`ds-aictx__ring--${tone}`)).toBe(true);
    expect(Number((svg.querySelector(".ds-aictx__ring-fg")!.getAttribute("stroke-dasharray") ?? "").split(" ")[0])).toBeCloseTo(dash);
  });
});
  it("AiContextContent takes no placement (type-level): the standalone body has no popover to place", () => {
    // @ts-expect-error placement is an AiContext prop, not an AiContextContent prop
    void (() => <AiContextContent placement="top" usedTokens={1} maxTokens={2} />);
  });

