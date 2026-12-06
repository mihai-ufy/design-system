import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Separator, type SeparatorProps } from "../src/components/Separator";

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
  ])("%s", (_, props, attrs) => {
    const { container } = mount(() => <Separator {...props} />);
    expect(container.children.length).toBe(1);
    const el = container.firstElementChild!;
    expect(el.tagName).toBe("DIV");
    expect(Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]))).toEqual(attrs);
    expect(el.childNodes.length).toBe(0);
    // Horizontal: a full-width 1px line; vertical: 1px wide, stretched to the height of a flex row.
    useStyles("src/components/Separator.css");
    const cs = getComputedStyle(el);
    expect([cs.width, cs.height, cs.alignSelf]).toEqual(attrs["data-orientation"] === "vertical" ? ["1px", "auto", "stretch"] : ["100%", "1px", "auto"]);
  });
});
