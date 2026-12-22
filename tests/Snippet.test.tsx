import { describe, it, expect, vi, afterEach } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { Snippet } from "../packages/core/src/components/Snippet";

let write: ReturnType<typeof vi.fn>;
function stub() {
  write = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText: write }, configurable: true });
}
afterEach(() => { vi.useRealTimers(); });

describe("Snippet", () => {
  it.each([
    [undefined, "$"],
    [">", ">"],
    ["", ""],
  ])("prompt %j shows as data-prompt %j before the text, which is always left to right", (prompt, expected) => {
    const { container } = mount(() => <Snippet text="npm i foo" prompt={prompt} />);
    const code = container.querySelector(".ds-snippet__text")!;
    expect(code.textContent).toBe("npm i foo");
    expect(code.getAttribute("data-prompt")).toBe(expected);
    expect(code.getAttribute("dir")).toBe("ltr");
  });
  it("merges class, forwards attributes and does not leak its own props; class has no stray text; copies without onCopy", async () => {
    useStyles("packages/core/src/components/Snippet.css");
    const { container } = mount(() => <Snippet text="t" prompt=">" onCopy={() => {}} class="c" id="i" />);
    // Pixel geometry: width/max-width are the whole strip (border-box), the strip gives up width first, the text
    // stays on one scrollable line, and the copy button is a control-height strip reserved for "Copy failed".
    const rootStyle = getComputedStyle(container.firstElementChild!);
    expect(rootStyle.boxSizing).toBe("border-box");
    expect(rootStyle.minWidth).toBe("0px");
    expect(rootStyle.maxWidth).toBe("100%");
    const textStyle = getComputedStyle(container.querySelector(".ds-snippet__text")!);
    expect(textStyle.whiteSpace).toBe("nowrap");
    expect(textStyle.overflowX).toBe("auto");
    expect(textStyle.scrollbarWidth).toBe("none");
    const btnStyle = getComputedStyle(container.querySelector("button")!);
    expect(btnStyle.minHeight).toBe("32px"); // --ds-control-height-sm, shared with CodeBlock
    expect(btnStyle.minWidth).toBe("81px"); // calc(5.25em + 16px + 2px): the widest label, "Copy failed"
    const el = container.firstElementChild!;
    expect(el.className).toContain("ds-snippet");
    expect(el.className).toContain("c");
    expect(el.id).toBe("i");
    expect([...el.attributes].map((a) => a.name).sort()).toEqual(["class", "id"]);
    const bare = mount(() => <Snippet text="t" />).container; stub();
    expect(bare.firstElementChild!.className.trim()).toBe("ds-snippet");
    bare.querySelector("button")!.click(); await settle();
    expect(write).toHaveBeenCalledWith("t");
  });
  // The timer restarting on a second copy is createCopy's ("each copy replaces the last outcome" in createCopy.test.tsx).
  it("the labelled non-submit button copies on Enter or a click, calls onCopy, shows Copied then reverts", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fn = vi.fn();
    const { container, user } = mount(() => <Snippet text="hello" onCopy={fn} />); stub();
    const b = container.querySelector("button")!;
    expect(b.type).toBe("button");
    expect(b.getAttribute("aria-label")).toBe("Copy to clipboard");
    expect(b.textContent).toBe("Copy");
    await user.tab();
    expect(document.activeElement).toBe(b);
    await user.keyboard("{Enter}"); await settle();
    expect(write).toHaveBeenCalledWith("hello");
    expect(fn).toHaveBeenCalledWith("hello");
    expect(b.textContent).toBe("Copied");
    expect(b.getAttribute("aria-label")).toBe("Copied");
    await vi.advanceTimersByTimeAsync(1400); await settle();
    expect(b.textContent).toBe("Copied");
    await vi.advanceTimersByTimeAsync(200); await settle();
    expect(b.textContent).toBe("Copy");
    expect(b.getAttribute("aria-label")).toBe("Copy to clipboard");
    await user.click(b); await settle();
    expect(write.mock.calls).toEqual([["hello"], ["hello"]]);
    expect(fn.mock.calls).toEqual([["hello"], ["hello"]]);
    expect(b.textContent).toBe("Copied");
    expect(b.getAttribute("aria-label")).toBe("Copied");
  });
  it("a rejected clipboard write shows Copy failed, not Copied, still calls onCopy, and throws nothing unhandled", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    const fn = vi.fn();
    const { container } = mount(() => <Snippet text="x" onCopy={fn} />);
    write = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", { value: { writeText: write }, configurable: true });
    const b = container.querySelector("button")!;
    b.click();
    await settle();
    await new Promise((r) => setTimeout(r, 10));
    process.off("unhandledRejection", unhandled);
    expect(fn).toHaveBeenCalledWith("x");
    expect(b.textContent).toBe("Copy failed");
    expect(b.getAttribute("aria-label")).toBe("Copy failed");
    expect(unhandled).not.toHaveBeenCalled();
  });
});
