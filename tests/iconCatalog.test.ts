import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  VARIANT_FILTERS, applyTransform, buildCatalog, componentName, normalizeBody, resolveAlias, searchIcons, semanticIndex,
  toSolidComponent, toSvg, withSemantic, type CatalogIcon, type IconifyJSON,
} from "../src/docs/pages/icons/catalog";
import { ICON_LIBRARIES } from "../packages/icons/src/icons/libraries";
import { ICON_NAMES } from "../packages/icons/src/icons/names";

const json: IconifyJSON = {
  prefix: "t",
  width: 24,
  height: 24,
  icons: {
    house: { body: '<path stroke-width="2" d="M1 1"/>' },
    arrow: { body: '<path d="M2 2"/>' },
    old: { body: '<path d="M3 3"/>', hidden: true },
    star: { body: '<path d="M4 4"/>' },
    "star-fill": { body: '<path d="M5 5"/>' },
    wide: { body: '<path d="M6 6"/>', width: 32 },
  },
  aliases: {
    home: { parent: "house" },
    "home-alt": { parent: "home" },
    "arrow-left": { parent: "arrow", hFlip: true },
    "arrow-right": { parent: "arrow-left", hFlip: true },
    "arrow-down": { parent: "arrow", rotate: 1 },
    gone: { parent: "house", hidden: true },
    broken: { parent: "missing" },
    loop: { parent: "loop" },
  },
};

describe("resolveAlias", () => {
  it("follows chains and combines flips (toggle) and rotations (add)", () => {
    expect(resolveAlias(json, "home-alt")).toMatchObject({ root: "house", t: { hFlip: false, vFlip: false, rotate: 0 } });
    expect(resolveAlias(json, "arrow-left")?.t.hFlip).toBe(true);
    // Two hFlips cancel out.
    expect(resolveAlias(json, "arrow-right")?.t).toEqual({ hFlip: false, vFlip: false, rotate: 0 });
    expect(resolveAlias(json, "arrow-down")?.t.rotate).toBe(1);
  });
  it("returns undefined for broken and circular chains", () => {
    expect(resolveAlias(json, "broken")).toBeUndefined();
    expect(resolveAlias(json, "loop")).toBeUndefined();
  });
});

describe("buildCatalog", () => {
  const c = buildCatalog(json, (n) => !n.endsWith("-fill"));
  const by = (n: string) => c.icons.find((i) => i.name === n);

  it("drops hidden icons, filtered styles and broken aliases; sorts by name", () => {
    const names = c.icons.map((i) => i.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    for (const n of ["old", "star-fill", "gone", "broken", "loop"]) expect(names).not.toContain(n);
    expect(c).toMatchObject({ prefix: "t", width: 24, height: 24 });
  });
  it("folds plain aliases (also chained) into their parent instead of adding tiles", () => {
    expect(by("home")).toBeUndefined();
    expect(by("house")?.aliases).toEqual(["home", "home-alt"]);
  });
  it("gives transformed aliases their own tile with the transform baked in", () => {
    expect(by("arrow-left")?.body).toBe('<g transform="translate(24 0) scale(-1 1)"><path d="M2 2"/></g>');
    expect(by("arrow-down")?.body).toBe('<g transform="rotate(90 12 12)"><path d="M2 2"/></g>');
    // Flipped twice = the parent glyph again, so it is folded in as a plain alias.
    expect(by("arrow-right")).toBeUndefined();
    expect(by("arrow")?.aliases).toEqual(["arrow-right"]);
  });
  it("keeps non-default sizes per icon only", () => {
    expect(by("wide")?.width).toBe(32);
    expect(by("star")?.width).toBeUndefined();
  });
});

describe("applyTransform", () => {
  it("leaves bodies alone without a transform and combines several in gen.mjs order", () => {
    expect(applyTransform("<p/>", { hFlip: false, vFlip: false, rotate: 0 }, 24, 24)).toBe("<p/>");
    expect(applyTransform("<p/>", { hFlip: true, vFlip: true, rotate: 2 }, 24, 16))
      .toBe('<g transform="translate(24 0) scale(-1 1) translate(0 16) scale(1 -1) rotate(180 12 8)"><p/></g>');
  });
});

describe("searchIcons", () => {
  const icons: CatalogIcon[] = ["arrow-down", "arrow-left", "chevron-left", "left", "trash", "x-circle"].map((name) => ({ name, body: "" }));
  icons[4].aliases = ["delete"];
  const names = (q: string, sem?: (i: CatalogIcon) => readonly string[] | undefined) => searchIcons(icons, q, sem).map((i) => i.name);

  it("returns everything for an empty query", () => {
    expect(searchIcons(icons, "  ")).toBe(icons);
  });
  it("ranks exact, then prefix, then substring matches", () => {
    expect(names("left")).toEqual(["left", "arrow-left", "chevron-left"]);
    expect(names("arrow")).toEqual(["arrow-down", "arrow-left"]);
  });
  it("needs every word, in any order and with any separator", () => {
    expect(names("left arrow")).toEqual(["arrow-left"]);
    expect(names("Circle X")).toEqual(["x-circle"]);
    expect(names("arrow_left")).toEqual(["arrow-left"]);
  });
  it("matches aliases and design-system names", () => {
    expect(names("delete")).toEqual(["trash"]);
    expect(names("trash-2", (i) => (i.name === "trash" ? ["trash-2"] : undefined))).toEqual(["trash"]);
    expect(names("zzz")).toEqual([]);
  });
});

describe("semantic matching", () => {
  it("normalizes stroke widths and indexes string defs only", () => {
    expect(normalizeBody('<path stroke-width="2" d="M1"/><path  stroke-width="1.5"/>')).toBe('<path d="M1"/><path/>');
    const index = semanticIndex({ x: '<path d="M1"/>', close: '<path d="M1"/>', custom: () => null });
    expect(index.get('<path d="M1"/>')).toEqual(["x", "close"]);
    expect(index.size).toBe(1);
  });
});

describe("copy output", () => {
  const icon: CatalogIcon = { name: "arrow-left", body: '<path d="M1"/><path d="M2"/>' };
  it("names components in PascalCase with an Icon suffix (prefix for leading digits)", () => {
    expect(componentName("arrow-left")).toBe("ArrowLeftIcon");
    expect(componentName("24-hours")).toBe("Icon24Hours");
    expect(componentName("a_b.c")).toBe("ABCIcon");
  });
  it("wraps the body in a standalone 24px svg using the icon's viewBox", () => {
    expect(toSvg({ width: 256, height: 256 }, icon)).toBe('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 256 256"><path d="M1"/><path d="M2"/></svg>');
    expect(toSvg({ width: 24, height: 24 }, { ...icon, width: 32 }, 16)).toContain('width="16" height="16" viewBox="0 0 32 24"');
  });
  it("emits a Solid component that inlines the svg and spreads props", () => {
    const src = toSolidComponent({ width: 24, height: 24 }, icon);
    expect(src).toContain("export function ArrowLeftIcon(props: JSX.SvgSVGAttributes<SVGSVGElement>)");
    expect(src).toContain('aria-hidden="true" {...props}>');
    expect(src).toContain('      <path d="M1"/>\n      <path d="M2"/>');
  });
});

describe("real catalogs", () => {
  it("keeps one style per filtered library", () => {
    expect(VARIANT_FILTERS.ph("acorn")).toBe(true);
    for (const w of ["bold", "fill", "thin", "light", "duotone"]) expect(VARIANT_FILTERS.ph(`acorn-${w}`)).toBe(false);
    expect(VARIANT_FILTERS.ri("home-line")).toBe(true);
    expect(VARIANT_FILTERS.ri("home-fill")).toBe(false);
    expect(VARIANT_FILTERS.tabler("home-filled")).toBe(false);
  });

  // The gallery marks a tile as "in the design-system set" by comparing bodies, and adds tiles for
  // semantic glyphs the catalog lacks: the "Design system" filter must always show every semantic name.
  for (const lib of ICON_LIBRARIES) {
    it(`covers every ${lib.name} semantic glyph`, async () => {
      const data: IconifyJSON = JSON.parse(readFileSync(`node_modules/@iconify-json/${lib.prefix}/icons.json`, "utf8"));
      const set = await lib.load();
      const r = withSemantic(buildCatalog(data, VARIANT_FILTERS[lib.prefix]), set.icons);
      const shown = new Set([...r.semantic.values()].flat());
      expect(ICON_NAMES.filter((n) => typeof set.icons[n] === "string" && !shown.has(n))).toEqual([]);
      // Most glyphs come straight from the catalog; extras are the exception (deprecated or derived icons).
      expect(r.extras.length).toBeLessThan(ICON_NAMES.length / 4);
    });
  }
});

describe("withSemantic", () => {
  const catalog = buildCatalog({ prefix: "t", width: 24, height: 24, icons: {
    close: { body: '<path stroke="currentColor" stroke-width="2" d="M1"/>' },
    plus: { body: '<path d="M2"/>' },
  } });
  const set = { x: '<path stroke="currentColor" d="M1"/>', "star-filled": '<path stroke="currentColor" d="M9"/>', custom: () => null };
  const r = withSemantic(catalog, set);

  it("marks catalog tiles drawing a semantic glyph", () => {
    expect(r.semantic.get(r.catalog.icons.find((i) => i.name === "close")!)).toEqual(["x"]);
    expect(r.semantic.has(r.catalog.icons.find((i) => i.name === "plus")!)).toBe(false);
  });
  it("adds missing semantic glyphs as tiles with the library's stroke width restored", () => {
    expect(r.extras).toEqual([{ name: "star-filled", body: '<g stroke-width="2"><path stroke="currentColor" d="M9"/></g>' }]);
    expect(r.catalog.icons.map((i) => i.name)).toEqual(["close", "plus", "star-filled"]);
    expect(catalog.icons).toHaveLength(2); // the shared catalog is not mutated
  });
  it("returns the same catalog when nothing is missing", () => {
    expect(withSemantic(catalog, { x: set.x }).catalog).toBe(catalog);
  });
});
