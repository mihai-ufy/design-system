import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Grid, GridItem } from "../packages/core/src/components/Grid";

const grid = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-grid")!;
const item = (c: HTMLElement, i = 0) => c.querySelectorAll<HTMLElement>(".ds-grid-item")[i];

describe("Grid", () => {
  it("renders a grid div with the default 12 columns and zero spacing", () => {
    const { container } = mount(() => (
      <Grid id="layout" data-x="1">
        <GridItem xs={6}>A</GridItem>
        <GridItem xs={6}>B</GridItem>
      </Grid>
    ));
    expect(grid(container).tagName).toBe("DIV");
    expect(grid(container).getAttribute("id")).toBe("layout");
    expect(grid(container).getAttribute("data-x")).toBe("1");
    expect(grid(container).style.getPropertyValue("--ds-grid-columns")).toBe("12");
    expect(grid(container).style.getPropertyValue("--ds-grid-gap")).toBe("calc(var(--ds-space-2) * 0)");
    expect(grid(container).classList.contains("ds-grid--justify-start")).toBe(true);
    expect(grid(container).classList.contains("ds-grid--align-stretch")).toBe(true);
  });

  it("honours valid columns and spacing, and keeps a caller's string style", () => {
    const { container } = mount(() => (
      <Grid columns={6} spacing={2} justify="between" align="center" style="color: red">
        <GridItem xs={3}>A</GridItem>
      </Grid>
    ));
    expect(grid(container).style.getPropertyValue("--ds-grid-columns")).toBe("6");
    expect(grid(container).style.getPropertyValue("--ds-grid-gap")).toBe("calc(var(--ds-space-2) * 2)");
    expect(grid(container).style.getPropertyValue("color")).toBe("red");
    expect(grid(container).classList.contains("ds-grid--justify-between")).toBe(true);
    expect(grid(container).classList.contains("ds-grid--align-center")).toBe(true);
  });

  it("bad columns, spacing, justify and align read as the defaults", () => {
    for (const [columns, spacing] of [[0, -1], [25, 13], [2.5, 1.5], ["6", "2"], [undefined, undefined]] as const) {
      const el = grid(mount(() => <Grid columns={columns as never} spacing={spacing as never}><GridItem>A</GridItem></Grid>).container);
      expect(el.style.getPropertyValue("--ds-grid-columns")).toBe("12");
      expect(el.style.getPropertyValue("--ds-grid-gap")).toBe("calc(var(--ds-space-2) * 0)");
    }
    const weird = grid(mount(() => <Grid justify={"diagonal" as never} align={"middle" as never}><GridItem>A</GridItem></Grid>).container);
    expect(weird.classList.contains("ds-grid--justify-start")).toBe(true);
    expect(weird.classList.contains("ds-grid--align-stretch")).toBe(true);
    const edge = grid(mount(() => <Grid columns={24} spacing={12}><GridItem>A</GridItem></Grid>).container);
    expect(edge.style.getPropertyValue("--ds-grid-columns")).toBe("24");
    expect(edge.style.getPropertyValue("--ds-grid-gap")).toBe("calc(var(--ds-space-2) * 12)");
  });

  it("applies display:grid from the stylesheet", () => {
    useStyles("packages/core/src/components/Grid.css");
    const { container } = mount(() => (
      <Grid><GridItem xs={4}>A</GridItem></Grid>
    ));
    expect(getComputedStyle(grid(container)).display).toBe("grid");
  });
});

describe("GridItem", () => {
  it("publishes valid spans as data attributes and CSS variables, mobile-first", () => {
    const { container } = mount(() => (
      <Grid>
        <GridItem xs={12} md={6} xl={4}>Wide</GridItem>
        <GridItem md={6}>Tablet only</GridItem>
      </Grid>
    ));
    expect(item(container).getAttribute("data-span-xs")).toBe("12");
    expect(item(container).getAttribute("data-span-md")).toBe("6");
    expect(item(container).getAttribute("data-span-xl")).toBe("4");
    expect(item(container).hasAttribute("data-span-sm")).toBe(false);
    expect(item(container).style.getPropertyValue("--ds-grid-span-xs")).toBe("12");
    expect(item(container).style.getPropertyValue("--ds-grid-span-md")).toBe("6");
    expect(item(container).style.getPropertyValue("--ds-grid-span-xl")).toBe("4");
    // No xs: below md it inherits the full-width fallback in CSS, so no xs variable is set.
    expect(item(container, 1).hasAttribute("data-span-xs")).toBe(false);
    expect(item(container, 1).style.getPropertyValue("--ds-grid-span-xs")).toBe("");
    expect(item(container, 1).getAttribute("data-span-md")).toBe("6");
  });

  it("ignores out-of-range, fractional and non-number spans per level", () => {
    const { container } = mount(() => (
      <Grid>
        <GridItem xs={0} sm={13} md={2.5} lg={"6" as never} xl={6}>Bad</GridItem>
        <GridItem xs={1} sm={12}>Edges</GridItem>
      </Grid>
    ));
    const bad = item(container);
    expect(bad.hasAttribute("data-span-xs")).toBe(false);
    expect(bad.hasAttribute("data-span-sm")).toBe(false);
    expect(bad.hasAttribute("data-span-md")).toBe(false);
    expect(bad.hasAttribute("data-span-lg")).toBe(false);
    expect(bad.getAttribute("data-span-xl")).toBe("6");
    expect(bad.style.getPropertyValue("--ds-grid-span-xs")).toBe("");
    expect(item(container, 1).getAttribute("data-span-xs")).toBe("1");
    expect(item(container, 1).getAttribute("data-span-sm")).toBe("12");
  });

  it("merges span variables into a string or object style and forwards attributes", () => {
    const { container } = mount(() => (
      <Grid>
        <GridItem id="cell" data-x="1" xs={6} style="color: blue">String</GridItem>
        <GridItem xs={3} style={{ color: "green" }}>Object</GridItem>
      </Grid>
    ));
    expect(item(container).getAttribute("id")).toBe("cell");
    expect(item(container).getAttribute("data-x")).toBe("1");
    expect(item(container).style.getPropertyValue("color")).toBe("blue");
    expect(item(container).style.getPropertyValue("--ds-grid-span-xs")).toBe("6");
    expect(item(container, 1).style.getPropertyValue("color")).toBe("green");
    expect(item(container, 1).style.getPropertyValue("--ds-grid-span-xs")).toBe("3");
  });
});
