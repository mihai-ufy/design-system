import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { CodeBlock } from "../packages/core/src/components/CodeBlock";

const lines = (c: HTMLElement) => [...c.querySelectorAll(".ds-codeblock__line")] as HTMLElement[];

describe("CodeBlock", () => {
  it.each<[unknown, string[]]>([
    ["a\nb\nc", ["a", "b", "c"]],
    ["a\nb", ["a", "b"]],
    ["a\nb\n", ["a", "b"]],
    ["a\n", ["a"]],
    ["a\n\n", ["a", ""]],
    // CRLF and lone CR split as lines (the copy keeps the original bytes, checked below).
    ["a\r\nb\r\n", ["a", "b"]],
    ["a\rb", ["a", "b"]],
    // A non-string code reads as empty instead of crashing on .replace.
    [123, [""]],
    [null, [""]],
    [{}, [""]],
  ])("%j renders one span per line, each ending in a newline (one trailing newline dropped), numbered only with lineNumbers", (code, expected) => {
    const plain = mount(() => <CodeBlock code={code as never} />).container;
    expect(lines(plain).map((l) => l.textContent)).toEqual(expected.map((l) => `${l}\n`));
    expect(plain.querySelector("code")!.textContent).toBe(expected.map((l) => `${l}\n`).join(""));
    expect(lines(plain).every((l) => !l.hasAttribute("data-line"))).toBe(true);
    const numbered = mount(() => <CodeBlock code={code as never} lineNumbers />).container;
    expect(lines(numbered).map((l) => l.getAttribute("data-line"))).toEqual(expected.map((_, i) => String(i + 1)));
  });
  it("header label, an ltr focusable code area capped by maxHeight, class and attributes: with every prop, language only, and none", () => {
    useStyles("packages/core/src/components/CodeBlock.css", "packages/core/src/components/Snippet.css");
    const pre = (c: HTMLElement) => c.querySelector(".ds-codeblock__pre") as HTMLElement;
    const title = (c: HTMLElement) => c.querySelector(".ds-codeblock__title")!.textContent;
    const full = mount(() => <CodeBlock code="x" filename="a.ts" language="ts" lineNumbers maxHeight={240} class="k" id="z" />).container;
    const el = full.firstElementChild!;
    expect(el.className).toContain("ds-codeblock");
    expect(el.className).toContain("k");
    expect(el.id).toBe("z");
    expect([...el.attributes].map((a) => a.name).sort()).toEqual(["class", "id"]);
    expect(title(full)).toBe("a.ts");
    expect(pre(full).getAttribute("dir")).toBe("ltr");
    expect(pre(full).getAttribute("tabindex")).toBe("0");
    expect(full.querySelector(".ds-codeblock__header")!.hasAttribute("dir")).toBe(false);
    expect(pre(full).style.maxHeight).toBe("240px");
    const lang = mount(() => <CodeBlock code="x" language="tsx" maxHeight="50vh" />).container;
    expect(title(lang)).toBe("tsx");
    expect(pre(lang).style.maxHeight).toBe("50vh");
    const none = mount(() => <CodeBlock code="x" />).container;
    expect(title(none)).toBe("");
    expect(none.firstElementChild!.className.trim()).toBe("ds-codeblock");
    expect(pre(none).style.maxHeight).toBe("");
    expect(pre(none).hasAttribute("maxheight")).toBe(false);
    expect(getComputedStyle(pre(none)).overflowY).toBe("auto");
    // A long unbreakable title shrinks below its longest word (so it breaks inside the header instead of pushing
    // the copy button out), and the copy button takes the control-height token from the shared Snippet.css rule.
    const titleStyle = getComputedStyle(full.querySelector(".ds-codeblock__title")!);
    expect(titleStyle.minWidth).toBe("0px");
    expect(titleStyle.overflowWrap).toBe("anywhere");
    expect(getComputedStyle(full.querySelector("button")!).minHeight).toBe("32px"); // --ds-control-height-sm
    // Degenerate labels fall back instead of drawing nothing or a number: blank/non-string filename reads as
    // language, blank/non-string language reads as no label.
    for (const [props, expected] of [
      [{ filename: "", language: "ts" }, "ts"], [{ filename: "   ", language: "ts" }, "ts"],
      [{ filename: 123 as never, language: "ts" }, "ts"], [{ language: "  ts  " }, "ts"],
      [{ filename: "  a.ts  " }, "a.ts"], [{ language: 42 as never }, ""], [{ language: "" }, ""],
    ] as const)
      expect(title(mount(() => <CodeBlock code="x" {...props} />).container)).toBe(expected);
    // Only a positive, real height caps the pre: 0 is valid CSS and would collapse it to an empty strip.
    for (const [value, expected] of [
      [240, "240px"], ["50vh", "50vh"], ["calc(100% - 10px)", "calc(100% - 10px)"],
      [0, ""], [-1, ""], [Number.NaN, ""], [Number.POSITIVE_INFINITY, ""], ["abc", ""], ["", ""],
      ["50", ""], ["0px", ""], [true as never, ""], [null as never, ""], [{} as never, ""],
    ] as const)
      expect(pre(mount(() => <CodeBlock code="x" maxHeight={value} />).container).style.maxHeight).toBe(expected);
    // Only boolean true numbers the lines; "false" and 1 are not numbers.
    for (const value of [true as never, "false" as never, 1 as never, 0 as never, false as never]) {
      const c = mount(() => <CodeBlock code={"a\nb"} lineNumbers={value} />).container;
      expect([...c.querySelectorAll(".ds-codeblock__line")].map((l) => l.hasAttribute("data-line"))).toEqual(value === true ? [true, true] : [false, false]);
    }
    // Degenerate class entries draw no class at all; the border-box root keeps a width: 100% inside its host.
    expect(mount(() => <CodeBlock code="x" class={123 as never} />).container.firstElementChild!.className.trim()).toBe("ds-codeblock");
    expect(mount(() => <CodeBlock code="x" class={["k", 123 as never, ""]} />).container.firstElementChild!.className).toContain("k");
    expect(getComputedStyle(full.firstElementChild!).boxSizing).toBe("border-box");
    expect(getComputedStyle(full.firstElementChild!).maxWidth).toBe("100%");
    // The number gutter is as wide as the largest line number, so "100" does not spill into the code column.
    for (const [count, gutter] of [[1, "1ch"], [9, "1ch"], [10, "2ch"], [99, "2ch"], [100, "3ch"]] as const)
      expect(pre(mount(() => <CodeBlock code={Array.from({ length: count }, () => "x").join("\n")} lineNumbers />).container).style.getPropertyValue("--ds-codeblock-gutter")).toBe(gutter);
  });
  // The flags reverting after 1.5 s is createCopy's (tests/createCopy.test.tsx).
  it("the labelled non-submit button copies the full code, trailing newline included, and says Copied or Copy failed", async () => {
    const { container, user } = mount(() => <CodeBlock code={"a\nb\n"} />);
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: write }, configurable: true });
    const b = container.querySelector("button")!;
    expect(b.type).toBe("button");
    expect(b.getAttribute("aria-label")).toBe("Copy code");
    expect(b.textContent).toBe("Copy");
    await user.click(b); await settle();
    expect(write).toHaveBeenCalledWith("a\nb\n");
    expect(b.textContent).toBe("Copied");
    expect(b.getAttribute("aria-label")).toBe("Copied");
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new DOMException("denied", "NotAllowedError")) }, configurable: true });
    b.click(); await settle();
    expect(b.textContent).toBe("Copy failed");
    expect(b.getAttribute("aria-label")).toBe("Copy failed");
    // A non-string code copies the empty fallback, and a CRLF file copies byte-for-byte (only its display splits on CR).
    const numeric = mount(() => <CodeBlock code={123 as never} />);
    const empty = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: empty }, configurable: true });
    await numeric.user.click(numeric.container.querySelector("button")!); await settle();
    expect(empty).toHaveBeenCalledWith("");
    const crlfMount = mount(() => <CodeBlock code={"a\r\nb\r\n"} />);
    const crlf = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: crlf }, configurable: true });
    await crlfMount.user.click(crlfMount.container.querySelector("button")!); await settle();
    expect(crlf).toHaveBeenCalledWith("a\r\nb\r\n");
  });
});
