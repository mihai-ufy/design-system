import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Separator, type SeparatorProps } from "../packages/core/src/components/Separator";

const H = { role: "none", "data-orientation": "horizontal", class: "ds-separator ds-separator--horizontal" };
const V = { role: "none", "data-orientation": "vertical", class: "ds-separator ds-separator--vertical" };

describe("Separator", () => {
  it.each<[string, SeparatorProps, Record<string, string>]>([
    ["decorative horizontal by default: role=none, no aria-orientation", {}, H],
    ["decorative vertical: still no aria-orientation", { orientation: "vertical" }, V],
    ["decorative={true} renders no children", { decorative: true, children: "text" }, H],
    ["semantic horizontal: role=separator without aria-orientation (implicit)", { decorative: false }, { ...H, role: "separator" }],
    ["semantic vertical sets aria-orientation", { decorative: false, orientation: "vertical" }, { ...V, role: "separator", "aria-orientation": "vertical" }],
    [
      "merges class, forwards attributes, leaks no component props",
      { class: "x", "data-a": "1", decorative: false, orientation: "vertical" },
      { ...V, class: "ds-separator ds-separator--vertical x", "data-a": "1", role: "separator", "aria-orientation": "vertical" },
    ],
    // Degenerate props read as the defaults: unknown orientations have no stylesheet rule (an
    // invisible auto x auto div), so they draw the horizontal line, like ButtonGroupSeparator.
    ["unknown orientation reads as horizontal", { orientation: "diagonal" as never }, H],
    ["empty orientation reads as horizontal", { orientation: "" as never }, H],
    ["case-mismatched orientation reads as horizontal", { orientation: "Vertical" as never }, H],
    ["unknown orientation with decorative={false} is a semantic horizontal separator", { orientation: "diagonal" as never, decorative: false }, { ...H, role: "separator" }],
    ["a forwarded aria-orientation never overrides the computed one", { decorative: false, orientation: "vertical", "aria-orientation": "horizontal" as never }, { ...V, role: "separator", "aria-orientation": "vertical" }],
    ["non-string class draws no class", { class: 123 as never }, H],
    ["blank class draws no class", { class: "   " }, H],
    ["array class (ItemSeparator/SidebarSeparator) keeps its string entries", { class: ["ds-item__separator", "mine", 123 as never, "   "] as never }, { ...H, class: "ds-separator ds-separator--horizontal ds-item__separator mine" }],
    ['decorative="false" (a string) stays decorative', { decorative: "false" as never }, H],
    ["decorative={0} stays decorative", { decorative: 0 as never, orientation: "vertical" }, V],
    ["blank id/title and a decorative aria-label draw nothing", { id: "", title: "  ", "aria-label": "x" }, H],
    ["blank id/title/aria-label on a semantic separator draw nothing", { decorative: false, id: "", title: "  ", "aria-label": "  " }, { ...H, role: "separator" }],
    ["a semantic separator keeps a non-blank aria-label", { decorative: false, "aria-label": "End of section one" }, { ...H, role: "separator", "aria-label": "End of section one" }],
  ])("%s", (_, props, attrs) => {
    const { container } = mount(() => <Separator {...props} />);
    expect(container.children.length).toBe(1);
    const el = container.firstElementChild!;
    expect(el.tagName).toBe("DIV");
    expect(Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]))).toEqual(attrs);
    expect(el.childNodes.length).toBe(0);
    // Horizontal: a full-width 1px line; vertical: 1px wide, stretched to the height of a flex row.
    useStyles("packages/core/src/components/Separator.css");
    const cs = getComputedStyle(el);
    expect([cs.width, cs.height, cs.alignSelf]).toEqual(attrs["data-orientation"] === "vertical" ? ["1px", "auto", "stretch"] : ["100%", "1px", "auto"]);
  });
});

describe("Separator CSS fallback", () => {
  it("a bare ds-separator with no orientation class still draws a horizontal line", () => {
    useStyles("packages/core/src/components/Separator.css");
    const el = document.createElement("div");
    el.className = "ds-separator";
    document.body.append(el);
    const cs = getComputedStyle(el);
    expect([cs.width, cs.height]).toEqual(["100%", "1px"]);
    el.remove();
  });
});
