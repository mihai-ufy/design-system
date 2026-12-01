import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Badge } from "../src/components/Badge";

const el = (c: HTMLElement) => c.querySelector(".ds-badge")!;
describe("Badge", () => {
  it("renders children", () => {
    const { container } = mount(() => <Badge>New</Badge>);
    expect(el(container).textContent).toBe("New");
  });
  it("defaults to neutral md, no mono", () => {
    const { container } = mount(() => <Badge>x</Badge>);
    const c = el(container).className;
    expect(c).toContain("ds-badge--neutral");
    expect(c).toContain("ds-badge--md");
    expect(c).not.toContain("mono");
    expect(c).not.toContain("undefined");
  });
  it.each(["neutral", "info", "success", "warning", "danger", "solid", "outline"] as const)("tone %s", (t) => {
    const { container } = mount(() => <Badge tone={t}>x</Badge>);
    expect(el(container).classList.contains(`ds-badge--${t}`)).toBe(true);
  });
  it.each(["sm", "md", "lg"] as const)("size %s", (s) => {
    const { container } = mount(() => <Badge size={s}>x</Badge>);
    expect(el(container).classList.contains(`ds-badge--${s}`)).toBe(true);
  });
  it("mono adds class", () => {
    const { container } = mount(() => <Badge mono>x</Badge>);
    expect(el(container).classList.contains("ds-badge--mono")).toBe(true);
  });
  it("merges custom class and forwards attributes", () => {
    const { container } = mount(() => <Badge class="extra" data-id="7" title="t">x</Badge>);
    expect(el(container).classList.contains("extra")).toBe(true);
    expect(el(container).classList.contains("ds-badge")).toBe(true);
    expect(el(container).getAttribute("data-id")).toBe("7");
    expect(el(container).getAttribute("title")).toBe("t");
  });
  it("exact class and omitted props are not leaked as attributes", () => {
    const { container } = mount(() => <Badge tone="info" size="sm" mono>x</Badge>);
    expect(el(container).className.trim()).toBe("ds-badge ds-badge--info ds-badge--sm ds-badge--mono");
    expect(el(container).hasAttribute("tone")).toBe(false);
    expect(el(container).hasAttribute("size")).toBe(false);
    expect(el(container).hasAttribute("mono")).toBe(false);
    expect(mount(() => <Badge>x</Badge>).container.querySelector(".ds-badge")!.className.trim()).toBe("ds-badge ds-badge--neutral ds-badge--md");
  });
});
