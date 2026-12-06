import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Spinner, type SpinnerProps } from "../src/components/Spinner";

const el = (c: HTMLElement) => c.querySelector(".ds-spinner")!;
const classes = (p: SpinnerProps) => el(mount(() => <Spinner {...p} />).container).className.replace(/\s+/g, " ").trim();
describe("Spinner", () => {
  it("has status role and default or custom label", () => {
    const { container } = mount(() => <Spinner />);
    expect(el(container).getAttribute("role")).toBe("status");
    expect(el(container).getAttribute("aria-label")).toBe("Loading");
    expect(el(mount(() => <Spinner label="Saving" />).container).getAttribute("aria-label")).toBe("Saving");
  });
  it("svg is hidden from AT and has track and arc", () => {
    const { container } = mount(() => <Spinner />);
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ds-spinner__track")).not.toBeNull();
    expect(container.querySelector(".ds-spinner__arc")).not.toBeNull();
  });
  it("color primary/current add modifier; muted does not", () => {
    expect(el(mount(() => <Spinner color="primary" />).container).classList.contains("ds-spinner--primary")).toBe(true);
    expect(el(mount(() => <Spinner color="current" />).container).classList.contains("ds-spinner--current")).toBe(true);
    expect(el(mount(() => <Spinner color="muted" />).container).className).not.toContain("--muted");
  });
  it("exact classes, forwarded attributes and omitted props not leaked", () => {
    const { container } = mount(() => <Spinner size="lg" color="primary" label="L" class="x" data-a="1" />);
    expect(el(container).className.replace(/\s+/g, " ").trim()).toBe("ds-spinner ds-spinner--lg ds-spinner--primary x");
    expect(el(container).getAttribute("data-a")).toBe("1");
    for (const a of ["size", "color", "label"]) expect(el(container).hasAttribute(a)).toBe(false);
    expect(classes({})).toBe("ds-spinner ds-spinner--md");
    expect(classes({ size: "sm" })).toBe("ds-spinner ds-spinner--sm");
  });
});
