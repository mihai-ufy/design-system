import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { generateLlmsTxt, parseNavSource } from "../src/docs/llms";

describe("llms.txt", () => {
  it("parses every nav section from nav.ts", () => {
    const s = parseNavSource(readFileSync("src/docs/nav.ts", "utf8"));
    expect(s[0].title).toBe("Getting started");
    expect(s[0].items.map((i) => i.path)).toContain("/getting-started/llms-txt");
    expect(s.map((x) => x.title)).toContain("Components");
  });
  it("lists the top-bar pages (Blocks, Icons, Create) under Pages", () => {
    const s = parseNavSource(readFileSync("src/docs/nav.ts", "utf8"));
    const pages = s.find((x) => x.title === "Pages");
    expect(pages?.items).toContainEqual({ title: "Icons", path: "/icons" });
    expect(pages?.items.map((i) => i.path)).toEqual(expect.arrayContaining(["/blocks", "/create"]));
    // Top-bar routes must not leak into the last sidebar section.
    expect(s.find((x) => x.title === "Resources")?.items.map((i) => i.path)).not.toContain("/icons");
  });
  it("lists pages and documents only available components", () => {
    const t = generateLlmsTxt(
      [{ title: "Components", items: [{ title: "Button", path: "/components/button" }] }],
      [
        { name: "Button", status: "available", description: "Triggers an action.", props: [{ name: "size", type: "string", default: "md" }] },
        { name: "Ghost", status: "planned", description: "Not built." },
      ],
      "https://x/",
    );
    expect(t).toContain("- [Button](https://x/#/components/button): Triggers an action.");
    expect(t).toContain("### Button");
    expect(t).toContain("`size`: `string` (default md)");
    expect(t).not.toContain("Ghost");
  });
});
