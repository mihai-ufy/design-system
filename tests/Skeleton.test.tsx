import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Skeleton } from "../src/components/Skeleton";

const el = (c: HTMLElement) => c.querySelector(".ds-skeleton") as HTMLElement;
describe("Skeleton", () => {
  it("is aria-hidden", () => {
    const { container } = mount(() => <Skeleton />);
    expect(el(container).getAttribute("aria-hidden")).toBe("true");
  });
  it("defaults to text shape, animated", () => {
    const { container } = mount(() => <Skeleton />);
    expect(el(container).className).toContain("ds-skeleton--text");
    expect(el(container).className).not.toContain("static");
  });
  it.each(["rect", "circle"] as const)("shape %s", (s) => {
    const { container } = mount(() => <Skeleton shape={s} />);
    expect(el(container).classList.contains(`ds-skeleton--${s}`)).toBe(true);
  });
  it("static adds class", () => {
    const { container } = mount(() => <Skeleton static />);
    expect(el(container).classList.contains("ds-skeleton--static")).toBe(true);
  });
  it("numeric dimensions become px", () => {
    const { container } = mount(() => <Skeleton width={120} height={40} />);
    expect(el(container).style.getPropertyValue("--ds-skeleton-width")).toBe("120px");
    expect(el(container).style.getPropertyValue("--ds-skeleton-height")).toBe("40px");
  });
  it("string dimensions pass through", () => {
    const { container } = mount(() => <Skeleton width="50%" height="2rem" />);
    expect(el(container).style.getPropertyValue("--ds-skeleton-width")).toBe("50%");
    expect(el(container).style.getPropertyValue("--ds-skeleton-height")).toBe("2rem");
  });
  it("omitted dimensions set no vars", () => {
    const { container } = mount(() => <Skeleton />);
    expect(el(container).style.getPropertyValue("--ds-skeleton-width")).toBe("");
  });
  it("zero width becomes 0px", () => {
    const { container } = mount(() => <Skeleton width={0} />);
    expect(el(container).style.getPropertyValue("--ds-skeleton-width")).toBe("0px");
  });
  it("custom class appended", () => {
    const { container } = mount(() => <Skeleton class="mine" />);
    expect(el(container).classList.contains("mine")).toBe(true);
    expect(el(container).classList.contains("ds-skeleton")).toBe(true);
  });
});
