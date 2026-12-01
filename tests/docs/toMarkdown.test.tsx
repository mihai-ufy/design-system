import { describe, expect, it } from "vitest";
import { toMarkdown } from "../../src/docs/toMarkdown";

describe("toMarkdown", () => {
  it("serializes headings, text, tables and lists", () => {
    const root = document.createElement("div");
    root.innerHTML = `<p class="docs-page__crumb">Components</p><h1 class="docs-page__title">Badge</h1>
      <p>Hello <code>x</code> and <strong>bold</strong></p><h2>Props</h2>
      <table><thead><tr><th>Prop</th><th>Type</th></tr></thead><tbody><tr><td><code>tone</code></td><td>string</td></tr></tbody></table>
      <ul><li>One</li><li>Two</li></ul>`;
    expect(toMarkdown(root, "Badge")).toBe(
      "# Badge\n\nHello `x` and **bold**\n\n## Props\n\n| Prop | Type |\n| --- | --- |\n| `tone` | string |\n\n- One\n- Two\n");
  });
});
