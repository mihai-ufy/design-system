import { describe, it, expect } from "vitest";
import { mount, useStyles } from "../helpers";
import { Code, DoDont, DocTable, Example, PropsTable, Section } from "../../src/docs/kit";
import { tokenize } from "../../src/docs/kit/highlight";
import { toMarkdown } from "../../src/docs/toMarkdown";

const long = "<A />\n<B />\n<C />\n<D />\n<E />";

describe("docs kit", () => {
  it("Section renders an h2 with a slug id and its description", () => {
    const { container } = mount(() => <Section title="Prefix and suffix" description="Icons around the label."><p>x</p></Section>);
    const h2 = container.querySelector("h2")!;
    expect(h2.id).toBe("prefix-and-suffix");
    expect(h2.textContent).toBe("Prefix and suffix");
    expect(container.querySelector("section")!.getAttribute("aria-labelledby")).toBe("prefix-and-suffix");
    expect(container.querySelector(".doc-section__desc")!.textContent).toBe("Icons around the label.");
  });

  it("Example folds long code behind View code and toggles it", async () => {
    const { container, user } = mount(() => <Example code={long}><button>demo</button></Example>);
    const panel = container.querySelector(".doc-example__code")!;
    const toggle = container.querySelector<HTMLButtonElement>(".doc-example__toggle")!;
    expect(panel.getAttribute("data-open")).toBe("false");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".doc-code__copy")).toBeNull();
    await user.click(toggle);
    expect(panel.getAttribute("data-open")).toBe("true");
    expect(toggle.textContent).toBe("Hide code");
    expect(container.querySelector(".doc-code__copy")).not.toBeNull();
  });

  it("Example shows short code whole, without a toggle", () => {
    const { container } = mount(() => <Example code={"<A />"}><span>demo</span></Example>);
    expect(container.querySelector(".doc-example__toggle")).toBeNull();
    expect(container.querySelector(".doc-example__code")!.getAttribute("data-open")).toBe("true");
    expect(container.querySelector("pre")!.textContent).toBe("<A />");
  });

  it("Example without code renders only the preview", () => {
    const { container } = mount(() => <Example><span>demo</span></Example>);
    expect(container.querySelector(".doc-example__code")).toBeNull();
    expect(container.querySelector("[role=group]")!.textContent).toBe("demo");
  });

  it("PropsTable has three columns and exports descriptions to markdown", () => {
    const { container } = mount(() => (
      <PropsTable rows={[["size", '"sm" | "md"', '"md"', "Height and padding."], ["class", "string", "-"]]} />
    ));
    expect([...container.querySelectorAll("th")].map((th) => th.textContent)).toEqual(["Prop", "Type", "Default"]);
    expect(container.querySelectorAll("tbody tr")[0].querySelectorAll("td")).toHaveLength(3);
    expect(container.querySelector(".doc-props__info")).not.toBeNull();
    const md = toMarkdown(container, "T");
    expect(md).toContain("| Prop | Type | Default | Description |");
    expect(md).toContain('| `size` | `"sm" \\| "md"` | `"md"` | Height and padding. |');
    expect(md).not.toContain("About size");
  });

  // The info buttons' hidden "About <prop>" labels are absolutely positioned. With no positioned box between them and
  // the table's sideways scroller, their containing block was the page: a label in a wide first column escaped the
  // scroller's clip and made the whole page scroll sideways on a phone (Bombadil: components/button, 28px).
  it("PropsTable keeps its hidden labels inside its scrolling box", () => {
    useStyles("src/docs/docs.css", "src/docs/kit/kit.css");
    const { container } = mount(() => <PropsTable rows={[["variant, size, shape, prefix, suffix, fullWidth", "-", "-", "As on Button."]]} />);
    const scroller = container.querySelector(".doc-props")!;
    const label = scroller.querySelector(".doc-sr")!;
    expect(getComputedStyle(label).position).toBe("absolute");
    const positioned: Element[] = [];
    for (let p = label.parentElement; p && p !== scroller.parentElement; p = p.parentElement) if (getComputedStyle(p).position !== "static") positioned.push(p);
    expect(positioned.length).toBeGreaterThan(0);
  });

  it("DocTable renders rows and DoDont renders both cards", () => {
    const { container } = mount(() => (
      <>
        <DocTable columns={["Token", "Value"]} rows={[[<code>--ds-space-1</code>, "4px"]]} />
        <DoDont do={["Keep it short."]} dont={["Shout."]} />
      </>
    ));
    expect(container.querySelector("tbody td")!.textContent).toBe("--ds-space-1");
    expect([...container.querySelectorAll(".doc-dodont__label")].map((p) => p.textContent)).toEqual(["Do", "Don't"]);
  });

  it("code reads left to right in Code and Example; the chrome follows the page", () => {
    const { container } = mount(() => <div dir="rtl"><Code title="App.tsx" code={`import { A } from "a";`} /><Example code="<A />"><span /></Example></div>);
    const pres = [...container.querySelectorAll("pre")];
    expect(pres.length).toBe(2);
    for (const pre of pres) expect(pre.getAttribute("dir")).toBe("ltr");
    expect(container.querySelector(".doc-code")!.hasAttribute("dir")).toBe(false);
    expect(container.querySelector(".doc-code__title")!.hasAttribute("dir")).toBe(false);
  });
  it("markdown export skips the fold button", () => {
    const { container } = mount(() => <Example code={long}><span>demo</span></Example>);
    const md = toMarkdown(container, "T");
    expect(md).toContain("```\n" + long + "\n```");
    expect(md).not.toContain("View code");
  });
});

describe("highlight", () => {
  it("tokenizes tsx without losing text", () => {
    const src = `import { Button } from "design-system";\n<Button size="sm" onClick={() => go(1)}>Go</Button> // hi`;
    const toks = tokenize(src, "tsx");
    expect(toks.map((t) => t[0]).join("")).toBe(src);
    expect(toks).toContainEqual(["import", "kw"]);
    expect(toks).toContainEqual(['"design-system"', "str"]);
    expect(toks).toContainEqual(["<Button", "tag"]);
    expect(toks).toContainEqual(["size", "attr"]);
    expect(toks).toContainEqual(["// hi", "com"]);
  });
  it("tokenizes css and bash without losing text", () => {
    for (const [src, lang] of [[":root { --ds-primary: #6366f1; padding: 4px; }", "css"], ["npm install --save design-system # go", "bash"]] as const) {
      expect(tokenize(src, lang).map((t) => t[0]).join("")).toBe(src);
    }
  });
});
