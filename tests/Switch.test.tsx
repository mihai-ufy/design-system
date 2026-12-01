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
