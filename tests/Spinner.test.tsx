import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Spinner, type SpinnerProps } from "../packages/core/src/components/Spinner";

const el = (c: HTMLElement) => c.querySelector(".ds-spinner")!;

describe("Spinner", () => {
  // One table for role/name, sizes, colors, forwarded attributes and degenerate inputs: an unknown
  // size/color has no stylesheet rule, a blank label would announce nothing, and a direct
  // aria-label used to be silently dropped.
  it.each<[SpinnerProps, string, string]>([
    [{}, "ds-spinner ds-spinner--md", "Loading"],
    [{ size: "sm" }, "ds-spinner ds-spinner--sm", "Loading"],
    [{ size: "lg", color: "primary", label: "Saving" }, "ds-spinner ds-spinner--lg ds-spinner--primary", "Saving"],
    [{ color: "current" }, "ds-spinner ds-spinner--md ds-spinner--current", "Loading"],
    [{ color: "muted" }, "ds-spinner ds-spinner--md", "Loading"],
    [{ size: "lg", color: "primary", label: "L", class: "x", "data-a": "1" }, "ds-spinner ds-spinner--lg ds-spinner--primary x", "L"],
    // Degenerate inputs read as the defaults.
    [{ size: "xl" as SpinnerProps["size"] }, "ds-spinner ds-spinner--md", "Loading"],
    [{ size: "SM" as SpinnerProps["size"], color: "red" as SpinnerProps["color"] }, "ds-spinner ds-spinner--md", "Loading"],
    [{ size: "" as SpinnerProps["size"], color: "" as SpinnerProps["color"] }, "ds-spinner ds-spinner--md", "Loading"],
    [{ label: "" }, "ds-spinner ds-spinner--md", "Loading"],
    [{ label: "   " }, "ds-spinner ds-spinner--md", "Loading"],
    [{ label: "   ", "aria-label": "Direct" }, "ds-spinner ds-spinner--md", "Direct"],
    [{ "aria-label": "Fetching" }, "ds-spinner ds-spinner--md", "Fetching"],
    [{ label: "Named", "aria-label": "Direct" }, "ds-spinner ds-spinner--md", "Named"],
  ])("renders %j as a labelled status with class %s", (props, cls, label) => {
    const { container } = mount(() => <Spinner {...props} />);
    const spinner = el(container);
    expect(spinner.getAttribute("role")).toBe("status");
    expect(spinner.getAttribute("aria-label")).toBe(label);
    expect(spinner.className.replace(/\s+/g, " ").trim()).toBe(cls);
    // size/color/label never leak as attributes, and a data-* attribute is forwarded.
    for (const a of ["size", "color", "label"]) expect(spinner.hasAttribute(a)).toBe(false);
    expect(spinner.getAttribute("data-a") ?? null).toBe(("data-a" in props ? (props as Record<string, unknown>)["data-a"] : null) as string | null);
  });

  it("svg is hidden from AT and has track and arc", () => {
    const { container } = mount(() => <Spinner />);
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ds-spinner__track")).not.toBeNull();
    expect(container.querySelector(".ds-spinner__arc")).not.toBeNull();
  });
});
