import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { Reasoning } from "../src/components/ai/Reasoning";

const trigger = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-reasoning__trigger")!;

describe("Reasoning", () => {
  it("is closed by default and toggles from the trigger", async () => {
    const onOpenChange = vi.fn();
    const { container, user, settle } = mount(() => <Reasoning onOpenChange={onOpenChange}>why</Reasoning>);
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    await user.click(trigger(container));
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(container.querySelector(".ds-reasoning__body")!.textContent).toBe("why");
  });
  it("opens while streaming, then auto-closes after streaming ends with measured label", async () => {
    const [streaming, setStreaming] = createSignal(true);
    const { container, settle } = mount(() => <Reasoning streaming={streaming()}>x</Reasoning>);
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector(".ds-reasoning__label")!.textContent).toBe("Thinking...");
    setStreaming(false);
    await settle();
    expect(container.querySelector(".ds-reasoning__label")!.textContent).toBe("Thought for 1 second");
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    await new Promise((r) => setTimeout(r, 1100));
    await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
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
    expect(container.querySelector(".ds-reasoning__label")!.textContent).toBe("Thought for 2 seconds");
  });
  it("controlled open ignores internal toggles but reports them", async () => {
    const onOpenChange = vi.fn();
    const { container, user, settle } = mount(() => <Reasoning open={false} onOpenChange={onOpenChange}>x</Reasoning>);
    await user.click(trigger(container));
    await settle();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
  });
  it("a replayed log without a duration gets a neutral label, not an invented one", () => {
    const { container } = mount(() => <Reasoning>x</Reasoning>);
    expect(container.querySelector(".ds-reasoning__label")!.textContent).toBe("Reasoning");
  });
  it("a known duration is shown without streaming", () => {
    const { container } = mount(() => <Reasoning duration={1}>x</Reasoning>);
    expect(container.querySelector(".ds-reasoning__label")!.textContent).toBe("Thought for 1 second");
  });
});
