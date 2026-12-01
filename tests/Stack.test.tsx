import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Stack } from "../src/components/Stack";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-stack")!;

describe("Stack", () => {
  it("defaults", () => {
    const { container } = mount(() => <Stack>hi</Stack>);
    const r = root(container);
    expect(r.className).toContain("ds-stack--column");
    expect(r.className).toContain("ds-stack--align-stretch");
    expect(r.className).toContain("ds-stack--justify-start");
    expect(r.className).not.toContain("wrap");
    expect(r.style.getPropertyValue("--ds-stack-gap")).toBe("var(--ds-space-3)");
    expect(r.textContent).toBe("hi");
  });
  it("props map to classes and gap", () => {
    const { container } = mount(() => <Stack direction="row" align="center" justify="between" wrap gap={5} class="k" />);
    const r = root(container);
    expect(r.className).toContain("ds-stack--row");
    expect(r.className).toContain("ds-stack--align-center");
    expect(r.className).toContain("ds-stack--justify-between");
    expect(r.className).toContain("ds-stack--wrap");
    expect(r.className).toContain("k");
    expect(r.style.getPropertyValue("--ds-stack-gap")).toBe("var(--ds-space-5)");
  });
  it("merges custom style and forwards attributes", () => {
    const { container } = mount(() => <Stack style={{ color: "red" }} data-x="1" id="s" />);
    const r = root(container);
    expect(r.style.color).toBe("red");
    expect(r.style.getPropertyValue("--ds-stack-gap")).toBe("var(--ds-space-3)");
    expect(r.getAttribute("data-x")).toBe("1");
    expect(r.id).toBe("s");
    expect(r.hasAttribute("direction")).toBe(false);
  });
  it("does not leak own props; exact class", () => {
    const { container } = mount(() => <Stack direction="row" gap={2} align="end" justify="center" wrap class="k">c</Stack>);
    const r = root(container);
    expect([...r.attributes].map((a) => a.name).sort()).toEqual(["class", "style"]);
    expect(r.className).toBe("ds-stack ds-stack--row ds-stack--align-end ds-stack--justify-center ds-stack--wrap k");
    expect(root(mount(() => <Stack />).container).className.trim()).toBe("ds-stack ds-stack--column ds-stack--align-stretch ds-stack--justify-start");
  });
});
