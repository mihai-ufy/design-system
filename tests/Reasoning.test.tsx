import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, useStyles } from "./helpers";
import { Reasoning } from "../packages/core/src/components/ai/Reasoning";

const trigger = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-reasoning__trigger")!;
const label = (c: HTMLElement) => c.querySelector(".ds-reasoning__label")!.textContent;

describe("Reasoning", () => {
  it("is closed by default and toggles from the trigger; degenerate class, label, callback and blank children draw nothing", async () => {
    useStyles("packages/core/src/components/ai/Reasoning.css");
    const onOpenChange = vi.fn();
    const { container, user, settle } = mount(() => <Reasoning onOpenChange={onOpenChange}>why</Reasoning>);
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    await user.click(trigger(container));
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(container.querySelector(".ds-reasoning__body")!.textContent).toBe("why");
    // The label and body break unbreakable words inside a narrow host instead of spilling past it.
    expect(getComputedStyle(container.querySelector(".ds-reasoning__label")!).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(container.querySelector(".ds-reasoning__body")!).overflowWrap).toBe("anywhere");
    // Degenerate props draw the default, not a stray class, an unnamed trigger or a throw: class={123}
    // leaked, a blank label left the trigger unnamed, and a non-function onOpenChange threw on click.
    const bad = mount(() => <Reasoning class={123 as any} label={"" as any} onOpenChange={"x" as any}>{"   "}</Reasoning>);
    expect(bad.container.querySelector(".ds-reasoning")!.getAttribute("class")).toBe("ds-reasoning");
    expect(label(bad.container)).toBe("Reasoning");
    await bad.user.click(trigger(bad.container));
    await settle();
    expect(trigger(bad.container).getAttribute("aria-expanded")).toBe("true");
    expect(bad.container.querySelector(".ds-reasoning__body")).toBeNull();
  });
  it("opens while streaming, then auto-closes after streaming ends with measured label; a string \"false\" does not stream", async () => {
    const [streaming, setStreaming] = createSignal(true);
    const { container, settle } = mount(() => <Reasoning streaming={streaming()}>x</Reasoning>);
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(label(container)).toBe("Thinking...");
    setStreaming(false);
    await settle();
    expect(label(container)).toBe("Thought for 1 second");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    await new Promise((r) => setTimeout(r, 1100));
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    // A truthy string is not streaming: no spinner, no shimmer, no auto-open.
    const bad = mount(() => <Reasoning streaming={"false" as any}>x</Reasoning>);
    expect(trigger(bad.container).getAttribute("aria-expanded")).toBe("false");
    expect(label(bad.container)).toBe("Reasoning");
    expect(bad.container.querySelector(".ds-spinner")).toBeNull();
    expect(bad.container.querySelector(".ds-reasoning__label--shimmer")).toBeNull();
  });
  it("autoClose=false keeps it open; duration prop wins", async () => {
    const [streaming, setStreaming] = createSignal(true);
    const { container, settle } = mount(() => <Reasoning streaming={streaming()} autoClose={false} duration={2}>x</Reasoning>);
    await settle();
    setStreaming(false);
    await settle();
    await new Promise((r) => setTimeout(r, 1100));
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(label(container)).toBe("Thought for 2 seconds");
  });
  it("controlled open ignores internal toggles but reports them; non-boolean open/defaultOpen read as uncontrolled/closed", async () => {
    const onOpenChange = vi.fn();
    const { container, user, settle } = mount(() => <Reasoning open={false} onOpenChange={onOpenChange}>x</Reasoning>);
    await user.click(trigger(container));
    await settle();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    // String "false" is not boolean false/true: it must not open the panel.
    expect(trigger(mount(() => <Reasoning open={"false" as any}>x</Reasoning>).container).getAttribute("aria-expanded")).toBe("false");
    expect(trigger(mount(() => <Reasoning defaultOpen={"false" as any}>x</Reasoning>).container).getAttribute("aria-expanded")).toBe("false");
  });
  it("duration labels: a known duration, none for a replayed log, and degenerate durations read as omitted", () => {
    const cases: Array<[unknown, string]> = [
      [undefined, "Reasoning"], [1, "Thought for 1 second"], [2, "Thought for 2 seconds"],
      [NaN, "Reasoning"], [Infinity, "Reasoning"], [-3, "Reasoning"], [0, "Reasoning"], ["12", "Reasoning"],
    ];
    for (const [duration, expected] of cases)
      expect(label(mount(() => <Reasoning duration={duration as any}>x</Reasoning>).container)).toBe(expected);
  });
});
