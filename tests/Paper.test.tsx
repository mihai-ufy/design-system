import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Paper } from "../packages/core/src/components/Paper";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-paper");

describe("Paper", () => {
  it("renders a bare div with the default elevation, forwarding native attributes and handlers", async () => {
    const click = vi.fn();
    const { container, user } = mount(() => (
      <Paper id="panel" data-x="1" onClick={click}>Body</Paper>
    ));
    const el = root(container)!;
    expect(el.tagName).toBe("DIV");
    expect(el.className).toBe("ds-paper ds-paper--variant-elevation ds-paper--elev-1");
    expect(el.getAttribute("data-elevation")).toBe("1");
    expect(el.getAttribute("id")).toBe("panel");
    expect(el.getAttribute("data-x")).toBe("1");
    expect(el.textContent).toBe("Body");
    await user.click(el);
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("buckets elevation 0-24 onto the three shadow steps; non-numbers read as 1", () => {
    const cases: Array<[unknown, string, string]> = [
      [undefined, "1", "ds-paper--elev-1"],
      [0, "0", "ds-paper--elev-0"],
      [1, "1", "ds-paper--elev-1"],
      [2.9, "2", "ds-paper--elev-1"],
      [3, "3", "ds-paper--elev-2"],
      [8, "8", "ds-paper--elev-2"],
      [9, "9", "ds-paper--elev-3"],
      [24, "24", "ds-paper--elev-3"],
      [99, "24", "ds-paper--elev-3"],
      [-5, "0", "ds-paper--elev-0"],
      ["12", "1", "ds-paper--elev-1"],
      [Number.NaN, "1", "ds-paper--elev-1"],
      [Number.POSITIVE_INFINITY, "1", "ds-paper--elev-1"],
      [true, "1", "ds-paper--elev-1"],
    ];
    for (const [elevation, data, step] of cases) {
      const el = root(mount(() => <Paper elevation={elevation as number}>x</Paper>).container)!;
      expect(el.getAttribute("data-elevation")).toBe(data);
      expect(el.classList.contains(step)).toBe(true);
    }
  });

  it("outlined draws a border and no elevation class, however high the elevation; unknown variants read as elevation", () => {
    const outlined = root(mount(() => <Paper variant="outlined" elevation={24}>x</Paper>).container)!;
    expect(outlined.className).toBe("ds-paper ds-paper--variant-outlined");
    expect(outlined.getAttribute("data-elevation")).toBe("24");
    const bad = root(mount(() => <Paper variant={"raised" as never}>x</Paper>).container)!;
    expect(bad.className).toBe("ds-paper ds-paper--variant-elevation ds-paper--elev-1");
  });

  it("only boolean true counts for square, and blank or non-string classes draw nothing", () => {
    const truthy = root(mount(() => <Paper square={1 as never}>x</Paper>).container)!;
    expect(truthy.classList.contains("ds-paper--square")).toBe(false);
    expect(root(mount(() => <Paper square>x</Paper>).container)!.classList.contains("ds-paper--square")).toBe(true);
    expect(root(mount(() => <Paper class={42 as never}>x</Paper>).container)!.className)
      .toBe("ds-paper ds-paper--variant-elevation ds-paper--elev-1");
    expect(root(mount(() => <Paper square class="k">x</Paper>).container)!.className)
      .toBe("ds-paper ds-paper--variant-elevation ds-paper--elev-1 ds-paper--square k");
  });

  it("applies the surface, shadow steps, border and square corners from the stylesheet", () => {
    useStyles("packages/core/src/components/Paper.css");
    const plain = root(mount(() => <Paper>x</Paper>).container)!;
    const plainStyle = getComputedStyle(plain);
    expect(plainStyle.backgroundColor).toBe("rgb(255, 255, 255)");
    expect(plainStyle.borderRadius).toBe("12px");
    expect(plainStyle.borderTopWidth).toBe("0px");
    expect(plainStyle.boxShadow).not.toBe("none");
    expect(getComputedStyle(root(mount(() => <Paper elevation={0}>x</Paper>).container)!).boxShadow).toBe("none");
    const outlined = getComputedStyle(root(mount(() => <Paper variant="outlined" elevation={24}>x</Paper>).container)!);
    expect([outlined.boxShadow, outlined.borderTopWidth, outlined.borderTopStyle]).toEqual(["none", "1px", "solid"]);
    expect(getComputedStyle(root(mount(() => <Paper square>x</Paper>).container)!).borderRadius).toBe("0px");
  });
});
