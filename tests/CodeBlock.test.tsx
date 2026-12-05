import { describe, it, expect, vi, beforeEach } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { CodeBlock } from "../src/components/CodeBlock";

let write: ReturnType<typeof vi.fn>;
function stub() {
  write = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText: write }, configurable: true });
}
const lines = (c: HTMLElement) => [...c.querySelectorAll(".ds-codeblock__line")] as HTMLElement[];

describe("CodeBlock", () => {
  it("renders one span per line", () => {
    const { container } = mount(() => <CodeBlock code={"a\nb\nc"} />);
    expect(lines(container).map((l) => l.textContent!.replace("\n", ""))).toEqual(["a", "b", "c"]);
  });
  it("drops a single trailing newline only", () => {
    const a = mount(() => <CodeBlock code={"a\nb\n"} />);
    expect(lines(a.container).length).toBe(2);
    const b = mount(() => <CodeBlock code={"a\n\n"} />);
    expect(lines(b.container).length).toBe(2);
  });
  it("header prefers filename, then language, else empty", () => {
    const t = (c: HTMLElement) => c.querySelector(".ds-codeblock__title")!.textContent;
    expect(t(mount(() => <CodeBlock code="x" filename="a.ts" language="ts" />).container)).toBe("a.ts");
    expect(t(mount(() => <CodeBlock code="x" language="tsx" />).container)).toBe("tsx");
    expect(t(mount(() => <CodeBlock code="x" />).container)).toBe("");
  });
  it("line numbers via data-line only when enabled", () => {
    const a = mount(() => <CodeBlock code={"a\nb"} lineNumbers />);
    expect(lines(a.container).map((l) => l.getAttribute("data-line"))).toEqual(["1", "2"]);
    const b = mount(() => <CodeBlock code={"a\nb"} />);
    expect(lines(b.container).every((l) => !l.hasAttribute("data-line"))).toBe(true);
  });
  it("code is always left to right; the header follows the page direction", () => {
    const { container } = mount(() => <CodeBlock code="x" filename="a.ts" />);
    expect(container.querySelector("pre")!.getAttribute("dir")).toBe("ltr");
    expect(container.querySelector(".ds-codeblock__header")!.hasAttribute("dir")).toBe(false);
  });
  it("pre is focusable for keyboard scrolling", () => {
    const { container } = mount(() => <CodeBlock code="x" />);
    expect(container.querySelector("pre")!.getAttribute("tabindex")).toBe("0");
  });
  it("copy button copies full code and toggles label", async () => {
    const { container, user } = mount(() => <CodeBlock code={"a\nb"} />); stub();
    const b = container.querySelector("button")!;
    expect(b.type).toBe("button");
    expect(b.getAttribute("aria-label")).toBe("Copy code");
    expect(b.textContent).toBe("Copy");
    await user.click(b); await settle();
    expect(write).toHaveBeenCalledWith("a\nb");
    expect(b.textContent).toBe("Copied");
    expect(b.getAttribute("aria-label")).toBe("Copied");
  });
  it("says Copy failed when the clipboard refuses the write, then reverts", async () => {
    const { container } = mount(() => <CodeBlock code="x" />);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new DOMException("denied", "NotAllowedError")) }, configurable: true });
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const b = container.querySelector("button")!;
      b.click(); await settle();
      expect(b.textContent).toBe("Copy failed");
      expect(b.getAttribute("aria-label")).toBe("Copy failed");
      await vi.advanceTimersByTimeAsync(1600); await settle();
      expect(b.textContent).toBe("Copy");
      expect(b.getAttribute("aria-label")).toBe("Copy code");
    } finally { vi.useRealTimers(); }
  });
  it("merges class and forwards attributes", () => {
    const { container } = mount(() => <CodeBlock code="x" class="k" id="z" />);
    const el = container.firstElementChild!;
    expect(el.className).toContain("ds-codeblock");
    expect(el.className).toContain("k");
    expect(el.id).toBe("z");
    expect(el.hasAttribute("code")).toBe(false);
  });
  it("does not leak own props as attributes; class has no stray text", () => {
    const { container } = mount(() => <CodeBlock code="x" language="a" filename="b" lineNumbers class="k" />);
    expect([...container.firstElementChild!.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(mount(() => <CodeBlock code="x" />).container.firstElementChild!.className.trim()).toBe("ds-codeblock");
  });
  it("lines keep newline text so copy/select preserves breaks", () => {
    const { container } = mount(() => <CodeBlock code={"a\nb"} />);
    expect(container.querySelector("code")!.textContent).toBe("a\nb\n");
  });
  it("single trailing newline is stripped (no extra blank line)", () => {
    const { container } = mount(() => <CodeBlock code={"a\n"} />);
    expect(container.querySelector("code")!.textContent).toBe("a\n");
  });
  it("maxHeight caps the code area (px number or CSS length), which scrolls", () => {
    useStyles("src/components/CodeBlock.css");
    const pre = (c: HTMLElement) => c.querySelector(".ds-codeblock__pre") as HTMLElement;
    expect(pre(mount(() => <CodeBlock code="x" maxHeight={240} />).container).style.maxHeight).toBe("240px");
    expect(pre(mount(() => <CodeBlock code="x" maxHeight="50vh" />).container).style.maxHeight).toBe("50vh");
    const none = pre(mount(() => <CodeBlock code="x" />).container);
    expect(none.style.maxHeight).toBe("");
    expect(none.hasAttribute("maxheight")).toBe(false);
    expect(getComputedStyle(none).overflowY).toBe("auto");
  });
});
