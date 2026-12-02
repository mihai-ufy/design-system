import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, painted } from "./helpers";
import { ModelSelector, ReasoningEffortSelector, ModelSelectorBar } from "../src/components/ai/ModelSelector";

const models = [
  { id: "a", name: "Alpha", provider: "Acme", context: "200K" },
  { id: "b", name: "Beta", provider: "Acme", badge: "New" },
  { id: "c", name: "Gamma", provider: "Zed", disabled: true },
];
const radios = () => [...document.querySelectorAll<HTMLElement>("[role=menuitemradio]")];
const open = async (c: HTMLElement, user: any) => { await user.click(c.querySelector("button")!); await settle(); };

describe("ModelSelector", () => {
  it("keyboard open keeps focus on the highlighted model after the menu has painted", async () => {
    const { user } = mount(() => <ModelSelector models={models} />);
    await user.tab();
    await user.keyboard("{ArrowDown}"); await settle();
    await vi.waitFor(() => expect(radios()).toContain(document.activeElement));
    const focused = document.activeElement;
    await painted();
    expect(document.activeElement).toBe(focused);
  });
  it("trigger shows the default (first) model and a name", () => {
    const { container } = mount(() => <ModelSelector models={models} />);
    const b = container.querySelector("button")!;
    expect(b.textContent).toContain("Alpha");
    expect(b.getAttribute("aria-label")).toBe("Select model");
  });
  it("lists models grouped by provider with the current one checked", async () => {
    const { container, user } = mount(() => <ModelSelector models={models} defaultValue="b" />);
    await open(container, user);
    expect(radios().map((r) => r.textContent!.includes("Alpha") ? "a" : r.textContent!.includes("Beta") ? "b" : "c")).toEqual(["a", "b", "c"]);
    expect([...document.querySelectorAll(".ds-model-selector__group")].map((g) => g.textContent)).toEqual(["Acme", "Zed"]);
    expect(radios().map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
    expect(radios()[2].getAttribute("aria-disabled")).toBe("true");
  });
  it("choosing updates trigger (uncontrolled) and fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ModelSelector models={models} onChange={fn} />);
    await open(container, user);
    await user.click(radios()[1]); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith("b");
    expect(container.querySelector("button")!.textContent).toContain("Beta");
  });
  it("controlled value does not change until the parent says so", async () => {
    const fn = vi.fn();
    const [v, setV] = createSignal("a");
    const { container, user } = mount(() => <ModelSelector models={models} value={v()} onChange={fn} />);
    await open(container, user);
    await user.click(radios()[1]); await settle();
    expect(fn).toHaveBeenCalledWith("b");
    expect(container.querySelector("button")!.textContent).toContain("Alpha");
    setV("b"); await settle();
    expect(container.querySelector("button")!.textContent).toContain("Beta");
  });
  it("disabled trigger does not open", async () => {
    const { container, user } = mount(() => <ModelSelector models={models} disabled />);
    await user.click(container.querySelector("button")!); await settle();
    expect(radios().length).toBe(0);
  });
});

describe("ReasoningEffortSelector", () => {
  it("keyboard open keeps focus on the highlighted effort after the menu has painted", async () => {
    const { user } = mount(() => <ReasoningEffortSelector />);
    await user.tab();
    await user.keyboard("{ArrowDown}"); await settle();
    await vi.waitFor(() => expect(radios()).toContain(document.activeElement));
    const focused = document.activeElement;
    await painted();
    expect(document.activeElement).toBe(focused);
  });
  it("defaults to medium; selecting fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ReasoningEffortSelector onChange={fn} />);
    const b = container.querySelector("button")!;
    expect(b.textContent).toContain("Medium");
    await open(container, user);
    expect(radios().length).toBe(4);
    await user.click(radios()[3]); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith("max");
    expect(b.textContent).toContain("Max");
  });
  it("efforts limits options; empty disables the trigger", async () => {
    const { container, user } = mount(() => <ReasoningEffortSelector efforts={["low", "high"]} />);
    await open(container, user);
    expect(radios().length).toBe(2);
    const e = mount(() => <ReasoningEffortSelector efforts={[]} />).container;
    expect(e.querySelector("button")!.disabled).toBe(true);
  });
  it("bar groups both", () => {
    const { container } = mount(() => <ModelSelectorBar><ModelSelector models={models} /></ModelSelectorBar>);
    expect(container.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Model settings");
  });
});
