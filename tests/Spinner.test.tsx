import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Spinner } from "../src/components/Spinner";

const el = (c: HTMLElement) => c.querySelector(".ds-spinner")!;
describe("Spinner", () => {
  it("has status role and default label", () => {
    const { container } = mount(() => <Spinner />);
    expect(el(container).getAttribute("role")).toBe("status");
    expect(el(container).getAttribute("aria-label")).toBe("Loading");
  });
  it("custom label", () => {
    const { container } = mount(() => <Spinner label="Saving" />);
    expect(el(container).getAttribute("aria-label")).toBe("Saving");
  });
  it("svg is hidden from AT and has track and arc", () => {
    const { container } = mount(() => <Spinner />);
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ds-spinner__track")).not.toBeNull();
    expect(container.querySelector(".ds-spinner__arc")).not.toBeNull();
  });
  it("defaults to md with no color modifier", () => {
    const { container } = mount(() => <Spinner />);
    const c = el(container).className;
    expect(c).toContain("ds-spinner--md");
    expect(c).not.toContain("--muted");
    expect(c).not.toContain("--primary");
    expect(c).not.toContain("--current");
  });
  it.each(["sm", "lg"] as const)("size %s", (s) => {
    const { container } = mount(() => <Spinner size={s} />);
    expect(el(container).classList.contains(`ds-spinner--${s}`)).toBe(true);
  });
  it("color primary/current add modifier; muted does not", () => {
    expect(el(mount(() => <Spinner color="primary" />).container).classList.contains("ds-spinner--primary")).toBe(true);
    expect(el(mount(() => <Spinner color="current" />).container).classList.contains("ds-spinner--current")).toBe(true);
    expect(el(mount(() => <Spinner color="muted" />).container).className).not.toContain("--muted");
  });
  it("merges class and attributes", () => {
    const { container } = mount(() => <Spinner class="x" data-a="1" />);
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).getAttribute("data-a")).toBe("1");
  });
  it("exact class and omitted props are not leaked", () => {
    const { container } = mount(() => <Spinner size="lg" color="primary" label="L" />);
    expect(el(container).className.trim()).toBe("ds-spinner ds-spinner--lg ds-spinner--primary");
    for (const a of ["size", "color", "label"]) expect(el(container).hasAttribute(a)).toBe(false);
    expect(mount(() => <Spinner />).container.querySelector(".ds-spinner")!.className.replace(/\s+/g, " ").trim()).toBe("ds-spinner ds-spinner--md");
  });
});
