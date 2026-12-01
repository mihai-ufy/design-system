import { describe, expect, it } from "vitest";
import { Icon, IconProvider, lucide, type IconSet } from "../src/icons";
import { ICON_NAMES } from "../src/icons/names";
import { mount } from "./helpers";

const custom: IconSet = { id: "custom", name: "Custom", viewBox: "0 0 10 10", stroke: false, icons: { x: '<rect width="10" height="10"/>' } };

describe("Icon", () => {
  it("draws the Lucide glyph by default and is decorative without a label", () => {
    const { container } = mount(() => <Icon name="check" size="sm" />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.classList.contains("ds-icon--sm")).toBe(true);
    expect(svg.classList.contains("ds-icon--stroke")).toBe(true);
    expect(svg.querySelector("path")).not.toBeNull();
    expect(svg.innerHTML).not.toContain("stroke-width");
  });

  it("labels the icon when given a label and sizes it in px", () => {
    const { container } = mount(() => <Icon name="search" label="Search" size={18} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.getAttribute("aria-label")).toBe("Search");
    expect(svg.getAttribute("width")).toBe("18");
    expect(svg.hasAttribute("aria-hidden")).toBe(false);
  });

  it("uses the provider's set and falls back to Lucide for missing names", () => {
    const { container } = mount(() => (
      <IconProvider set={custom}><Icon name="x" /><Icon name="check" /></IconProvider>
    ));
    const [x, check] = container.querySelectorAll("svg");
    expect(x.getAttribute("viewBox")).toBe("0 0 10 10");
    expect(x.querySelector("rect")).not.toBeNull();
    expect(check.getAttribute("viewBox")).toBe("0 0 24 24");
  });

  it("accepts per-icon component overrides", () => {
    const { container } = mount(() => (
      <IconProvider icons={{ x: (p) => <i class={p.class} aria-hidden={p["aria-hidden"]} data-testid="mine" /> }}><Icon name="x" size="lg" /></IconProvider>
    ));
    const el = container.querySelector("[data-testid=mine]")!;
    expect(el.className).toContain("ds-icon--lg");
    expect(el.getAttribute("aria-hidden")).toBe("true");
  });

  it("Lucide covers every semantic name", () => {
    for (const n of ICON_NAMES) expect(lucide.icons[n], n).toBeTruthy();
  });

  it("gives component icons size, style and data-icon but not the SVG paint reset", () => {
    const { container } = mount(() => (
      <IconProvider icons={{ x: (p) => <i class={p.class} style={p.style} data-icon={p["data-icon"]} /> }}>
        <Icon name="x" size={32} style={{ color: "red" }} />
      </IconProvider>
    ));
    const el = container.querySelector("i")!;
    expect(el.classList.contains("ds-icon")).toBe(true);
    expect(el.classList.contains("ds-icon--svg")).toBe(false);
    expect(el.style.width).toBe("32px");
    expect(el.style.color).toBe("red");
    expect(el.getAttribute("data-icon")).toBe("x");
  });
});
