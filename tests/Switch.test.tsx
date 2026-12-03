import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Switch } from "../src/components/Switch";

const input = (c: HTMLElement) => c.querySelector("input")!;

describe("Switch", () => {
  it("toggles and fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Switch label="Dark" onChange={fn} />);
    await user.click(container.querySelector(".ds-switch__control")!);
    await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(input(container).checked).toBe(true);
    await user.click(container.querySelector(".ds-switch__control")!);
    await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
  });
  it("has switch role and accessible label", () => {
    const { container } = mount(() => <Switch label="Dark mode" />);
    const i = input(container);
    expect(i.getAttribute("role")).toBe("switch");
    expect(container.querySelector(".ds-switch__label")!.textContent).toBe("Dark mode");
    expect(i.getAttribute("aria-labelledby")).toBe(container.querySelector(".ds-switch__label")!.id);
  });
  it("size class defaults to md and applies sm/lg", () => {
    const a = mount(() => <Switch label="x" />);
    expect(a.container.querySelector(".ds-switch")!.className).toContain("ds-switch--md");
    const b = mount(() => <Switch label="x" size="lg" />);
    expect(b.container.querySelector(".ds-switch")!.className).toContain("ds-switch--lg");
  });
  it("defaultChecked", () => {
    const { container } = mount(() => <Switch label="x" defaultChecked />);
    expect(input(container).checked).toBe(true);
  });
  it("controlled follows checked prop", async () => {
    const [c, setC] = createSignal(false);
    const { container } = mount(() => <Switch label="x" checked={c()} />);
    expect(input(container).checked).toBe(false);
    setC(true); await settle();
    expect(input(container).checked).toBe(true);
  });
  it("keyboard Space toggles", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Switch label="x" onChange={fn} />);
    await user.tab();
    expect(document.activeElement).toBe(input(container));
    await user.keyboard(" "); await settle();
    expect(fn).toHaveBeenCalledWith(true);
  });
  it("clicking label toggles", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Switch label="Lbl" onChange={fn} />);
    await user.click(container.querySelector(".ds-switch__label")!); await settle();
    expect(fn).toHaveBeenCalledWith(true);
  });
  it("disabled blocks interaction", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Switch label="x" disabled onChange={fn} />);
    await user.click(container.querySelector(".ds-switch__control")!); await settle();
    expect(fn).not.toHaveBeenCalled();
    expect(input(container).disabled).toBe(true);
  });
  it("name is forwarded to the input", () => {
    const { container } = mount(() => <Switch label="x" name="dark" />);
    expect(input(container).name).toBe("dark");
  });
});

describe("Switch (native input)", () => {
  it("controlled without a parent update stays off", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Switch label="x" checked={false} onChange={fn} />);
    await user.click(container.querySelector(".ds-switch__control")!); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(input(container).checked).toBe(false);
    expect(container.querySelector(".ds-switch__control")!.hasAttribute("data-checked")).toBe(false);
  });
  it("data-checked follows the state on control and thumb", async () => {
    const { container, user } = mount(() => <Switch label="x" />);
    await user.click(container.querySelector(".ds-switch__label")!); await settle();
    expect(container.querySelector(".ds-switch__control")!.hasAttribute("data-checked")).toBe(true);
    expect(container.querySelector(".ds-switch__thumb")!.hasAttribute("data-checked")).toBe(true);
  });
  it("posts with its form", () => {
    const { container } = mount(() => <form><Switch label="x" name="dark" defaultChecked /></form>);
    expect(new FormData(container.querySelector("form")!).get("dark")).toBe("on");
  });
});

describe("Switch form reset", () => {
  it("returns to defaultChecked", async () => {
    const { container, user } = mount(() => <form><Switch label="x" name="s" /></form>);
    await user.click(input(container)); await settle();
    expect(container.querySelector(".ds-switch")!.hasAttribute("data-checked")).toBe(true);
    container.querySelector("form")!.reset();
    await new Promise((r) => setTimeout(r, 0)); await settle();
    expect(input(container).checked).toBe(false);
    expect(container.querySelector(".ds-switch")!.hasAttribute("data-checked")).toBe(false);
  });
  it("class and title go on the root", () => {
    const { container } = mount(() => <Switch label="Wi-Fi" class="mine" title="Turns Wi-Fi on" />);
    const root = container.querySelector(".ds-switch")!;
    expect(root.classList.contains("mine")).toBe(true);
    expect(root.getAttribute("title")).toBe("Turns Wi-Fi on");
  });
});
