import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { StatusDot } from "../src/components/StatusDot";

const d = (c: HTMLElement) => c.querySelector(".ds-status-dot")!;
describe("StatusDot", () => {
  it("is decorative without label", () => {
    const { container } = mount(() => <StatusDot />);
    expect(d(container).getAttribute("aria-hidden")).toBe("true");
    expect(d(container).hasAttribute("role")).toBe(false);
    expect(d(container).hasAttribute("aria-label")).toBe(false);
  });
  it("with label is an img with accessible name", () => {
    const { container } = mount(() => <StatusDot label="Online" />);
    expect(d(container).getAttribute("role")).toBe("img");
    expect(d(container).getAttribute("aria-label")).toBe("Online");
    expect(d(container).hasAttribute("aria-hidden")).toBe(false);
  });
  it("defaults to neutral, no pulse", () => {
    const { container } = mount(() => <StatusDot />);
    expect(d(container).className).toContain("ds-status-dot--neutral");
    expect(d(container).className).not.toContain("pulse");
  });
  it.each(["info", "success", "warning", "danger"] as const)("tone %s", (t) => {
    const { container } = mount(() => <StatusDot tone={t} />);
    expect(d(container).classList.contains(`ds-status-dot--${t}`)).toBe(true);
  });
  it("pulse adds class", () => {
    const { container } = mount(() => <StatusDot pulse />);
    expect(d(container).classList.contains("ds-status-dot--pulse")).toBe(true);
  });
  it("merges class and forwards attributes", () => {
    const { container } = mount(() => <StatusDot class="q" data-k="1" />);
    expect(d(container).classList.contains("q")).toBe(true);
    expect(d(container).getAttribute("data-k")).toBe("1");
  });
  it("exact class and omitted props are not leaked", () => {
    const { container } = mount(() => <StatusDot tone="success" pulse label="ok" />);
    expect(d(container).className.trim()).toBe("ds-status-dot ds-status-dot--success ds-status-dot--pulse");
    for (const a of ["tone", "pulse"]) expect(d(container).hasAttribute(a)).toBe(false);
    expect(mount(() => <StatusDot />).container.querySelector(".ds-status-dot")!.className.trim()).toBe("ds-status-dot ds-status-dot--neutral");
  });
});
