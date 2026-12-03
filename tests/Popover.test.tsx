import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Popover } from "../src/components/Popover";

const pop = () => document.querySelector(".ds-popover") as HTMLElement | null;

describe("Popover", () => {
  it("toggles on trigger click, with aria-expanded", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Popover trigger="Open" onOpenChange={fn}>Hello</Popover>);
    const t = container.querySelector("button")!;
    expect(t.className).toBe("ds-popover__trigger");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(pop()).toBeNull();
    await user.click(t); await settle();
    expect(pop()).not.toBeNull();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(t.getAttribute("aria-haspopup")).toBe("dialog");
    expect(fn).toHaveBeenLastCalledWith(true);
    expect(document.querySelector(".ds-popover__body")!.textContent).toContain("Hello");
    await user.click(t); await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
    expect(pop()).toBeNull();
  });
  it("custom triggerClass", () => {
    const { container } = mount(() => <Popover trigger="x" triggerClass="mine" />);
    expect(container.querySelector("button")!.className).toBe("mine");
  });
  it("title names the popover; absent title is omitted", async () => {
    mount(() => <Popover defaultOpen trigger="x" title="Heading">B</Popover>);
    await settle();
    const t = document.querySelector(".ds-popover__title")!;
    expect(t.textContent).toBe("Heading");
    expect(pop()!.getAttribute("aria-labelledby")).toBe(t.id);
  });
  it("no title element without title", async () => {
    mount(() => <Popover defaultOpen trigger="x">B</Popover>);
    await settle();
    expect(document.querySelector(".ds-popover__title")).toBeNull();
  });
  it("arrow only when requested", async () => {
    mount(() => <Popover defaultOpen trigger="x" arrow>B</Popover>);
    await settle();
    expect(document.querySelector(".ds-popover__arrow")).not.toBeNull();
  });
  it("no arrow by default", async () => {
    mount(() => <Popover defaultOpen trigger="x">B</Popover>);
    await settle();
    expect(document.querySelector(".ds-popover__arrow")).toBeNull();
  });
  it("close button closes", async () => {
    const { user } = mount(() => <Popover defaultOpen trigger="x">B</Popover>);
    await settle();
    const c = document.querySelector(".ds-popover__close")!;
    expect(c.getAttribute("aria-label")).toBe("Close");
    await user.click(c); await settle();
    expect(pop()).toBeNull();
  });
  it("Escape closes", async () => {
    const { user } = mount(() => <Popover defaultOpen trigger="x">B</Popover>);
    await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(pop()).toBeNull();
  });
  it("keyboard Enter on trigger opens", async () => {
    const { user, container } = mount(() => <Popover trigger="x">B</Popover>);
    await user.tab();
    expect(document.activeElement).toBe(container.querySelector("button"));
    await user.keyboard("{Enter}"); await settle();
    expect(pop()).not.toBeNull();
  });
  it("controlled open", async () => {
    const [o, setO] = createSignal(false);
    mount(() => <Popover open={o()} trigger="x">B</Popover>);
    expect(pop()).toBeNull();
    setO(true); await settle();
    expect(pop()).not.toBeNull();
    setO(false); await settle();
    expect(pop()).toBeNull();
  });
  it("class goes on the popover panel", async () => {
    mount(() => <Popover defaultOpen trigger="Open" class="mine">x</Popover>);
    await settle();
    expect(document.querySelector(".ds-popover")!.classList.contains("mine")).toBe(true);
  });
});
