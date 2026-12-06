import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Stack, type StackProps } from "../src/components/Stack";

describe("Stack", () => {
  it.each([
    { name: "defaults", props: {}, cls: "ds-stack ds-stack--column ds-stack--align-stretch ds-stack--justify-start", gap: 3, css: ["column", "stretch", "flex-start", false] },
    { name: "row, center, between, wrap, gap 5", props: { direction: "row", align: "center", justify: "between", wrap: true, gap: 5, class: "k" }, cls: "ds-stack ds-stack--row ds-stack--align-center ds-stack--justify-between ds-stack--wrap k", gap: 5, css: ["row", "center", "space-between", true] },
    { name: "row, end, center, wrap, gap 2", props: { direction: "row", align: "end", justify: "center", wrap: true, gap: 2, class: "k" }, cls: "ds-stack ds-stack--row ds-stack--align-end ds-stack--justify-center ds-stack--wrap k", gap: 2, css: ["row", "flex-end", "center", true] },
    { name: "column, start, end, no wrap, gap 1, a string style (dropped)", props: { direction: "column", align: "start", justify: "end", wrap: false, gap: 1, style: "color: red" }, color: "", cls: "ds-stack ds-stack--column ds-stack--align-start ds-stack--justify-end", gap: 1, css: ["column", "flex-start", "flex-end", false] },
  ] as { name: string; props: StackProps; color?: string; cls: string; gap: number; css: [string, string, string, boolean] }[])(
    "$name: exact classes and flex styles, the gap step as --ds-stack-gap next to an object style; children and other attributes pass through, its own props don't",
    ({ props, color = "red", cls, gap, css: [direction, align, justify, wrap] }) => {
      useStyles("src/components/Stack.css");
      const { container } = mount(() => <Stack style={{ color: "red" }} {...props} id="s" data-x="1">hi</Stack>);
      const r = container.firstElementChild as HTMLElement;
      expect(r.className).toBe(cls);
      expect(r.style.getPropertyValue("--ds-stack-gap")).toBe(`var(--ds-space-${gap})`);
      expect(r.style.color).toBe(color);
      expect([r.id, r.getAttribute("data-x"), r.textContent]).toEqual(["s", "1", "hi"]);
      expect([...r.attributes].map((a) => a.name).sort()).toEqual(["class", "data-x", "id", "style"]);
      const s = getComputedStyle(r);
      expect([s.display, s.flexDirection, s.alignItems, s.justifyContent, s.flexWrap === "wrap"]).toEqual(["flex", direction, align, justify, wrap]);
    },
  );
});
