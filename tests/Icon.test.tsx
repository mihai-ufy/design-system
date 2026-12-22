import { readFileSync, globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Icon, IconProvider, lucide, resolveIcon, useIconSet, type IconSet } from "../packages/icons/src/icons";
import { Icon as GlyphIcon } from "../packages/icons/src/icons/Icon";
import * as glyphs from "../packages/icons/src/icons/glyphs";
import { ICON_NAMES } from "../packages/icons/src/icons/names";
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

describe("per-glyph fallbacks", () => {
  const camel = (n: string) => n.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

  it("exports every Lucide glyph on its own, shared with the full map", () => {
    for (const n of ICON_NAMES) expect((glyphs as Record<string, unknown>)[camel(n)], n).toBe(lucide.icons[n]);
    expect(glyphs.lucideBase).toMatchObject({ id: lucide.id, viewBox: lucide.viewBox, stroke: true, icons: {} });
  });

  it("draws the fallback as Lucide when the active set lacks the name", () => {
    const { container } = mount(() => (
      <><GlyphIcon name="check" fallback={glyphs.check} /><IconProvider set={custom}><GlyphIcon name="check" fallback={glyphs.check} /></IconProvider></>
    ));
    const [root, inCustom] = container.querySelectorAll("svg");
    for (const svg of [root, inCustom]) {
      expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
      expect(svg.classList.contains("ds-icon--lucide")).toBe(true);
      expect(svg.querySelector("path")).not.toBeNull();
    }
  });

  it("lets the active set and per-icon overrides win over the fallback", () => {
    const { container } = mount(() => (
      <>
        <IconProvider set={custom}><GlyphIcon name="x" fallback={glyphs.x} /></IconProvider>
        <IconProvider icons={{ x: '<circle r="1"/>' }}><GlyphIcon name="x" fallback={glyphs.x} /></IconProvider>
      </>
    ));
    const [set, override] = container.querySelectorAll("svg");
    expect(set.getAttribute("viewBox")).toBe("0 0 10 10");
    expect(set.querySelector("rect")).not.toBeNull();
    expect(override.innerHTML).toBe("<circle r=\"1\"></circle>");
  });

  it("renders an empty svg, not a crash, when there is neither a glyph nor a fallback", () => {
    const { container } = mount(() => <GlyphIcon name="bot" />);
    expect(container.querySelector("svg")!.innerHTML).toBe("");
  });

  it("keeps the public API on the full Lucide map", () => {
    let root!: () => IconSet, patched!: () => IconSet;
    mount(() => {
      root = useIconSet();
      return <IconProvider icons={{ x: "<g/>" }}>{(() => { patched = useIconSet(); return null; })()}</IconProvider>;
    });
    expect(root()).toBe(lucide);
    expect(patched().icons.x).toBe("<g/>");
    expect(patched().icons.bot).toBe(lucide.icons.bot);
    expect(resolveIcon(custom, "bot")).toEqual({ def: lucide.icons.bot, set: lucide });
  });

  // Tree-shaking guard: only the public API (src/icons/public.tsx) may reach the full Lucide map.
  it("keeps components and the icon runtime off the full Lucide map", () => {
    const files = [...globSync("packages/core/src/components/**/*.tsx"), "packages/icons/src/icons/Icon.tsx", "packages/icons/src/icons/context.tsx", "packages/icons/src/icons/glyphs.ts"];
    const offenders = files.filter((f) => /from\s*"(?:@neaguio\/design-system-icons(?:\/sets\/lucide)?|(\.\.?\/)+(?:icons(?:\/index|\/public|\/sets\/lucide)?|index|public|sets\/lucide))"/.test(readFileSync(f, "utf8").replace(/^import type .*$/gm, "")));
    expect(offenders).toEqual([]);
  });
});
