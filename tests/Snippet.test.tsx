import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount, settle } from "./helpers";
import { Snippet } from "../src/components/Snippet";

let write: ReturnType<typeof vi.fn>;
function stub() {
  write = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText: write }, configurable: true });
}
afterEach(() => { vi.useRealTimers(); });

describe("Snippet", () => {
  it("shows text with default $ prompt", () => {
    const { container } = mount(() => <Snippet text="npm i foo" />);
    const code = container.querySelector(".ds-snippet__text")!;
    expect(code.textContent).toBe("npm i foo");
    expect(code.getAttribute("data-prompt")).toBe("$");
  });
  it("command text is always left to right", () => {
    const { container } = mount(() => <Snippet text="npm i foo" />);
    expect(container.querySelector(".ds-snippet__text")!.getAttribute("dir")).toBe("ltr");
  });
  it("custom and empty prompt", () => {
    const a = mount(() => <Snippet text="x" prompt=">" />);
    expect(a.container.querySelector(".ds-snippet__text")!.getAttribute("data-prompt")).toBe(">");
    const b = mount(() => <Snippet text="x" prompt="" />);
    expect(b.container.querySelector(".ds-snippet__text")!.getAttribute("data-prompt")).toBe("");
  });
  it("copy button is a labelled non-submit button", () => {
    const { container } = mount(() => <Snippet text="x" />);
    const b = container.querySelector("button")!;
    expect(b.type).toBe("button");
    expect(b.getAttribute("aria-label")).toBe("Copy to clipboard");
    expect(b.textContent).toBe("Copy");
  });
  it("click copies, calls onCopy, shows Copied then reverts", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fn = vi.fn();
    const { container, user } = mount(() => <Snippet text="hello" onCopy={fn} />); stub();
    const b = container.querySelector("button")!;
    await user.click(b); await settle();
    expect(write).toHaveBeenCalledWith("hello");
    expect(fn).toHaveBeenCalledWith("hello");
    expect(b.textContent).toBe("Copied");
    expect(b.getAttribute("aria-label")).toBe("Copied");
    await vi.advanceTimersByTimeAsync(1400); await settle();
    expect(b.textContent).toBe("Copied");
    await vi.advanceTimersByTimeAsync(200); await settle();
    expect(b.textContent).toBe("Copy");
    expect(b.getAttribute("aria-label")).toBe("Copy to clipboard");
  });
  it("second click resets the timer", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { container, user } = mount(() => <Snippet text="hello" />); stub();
    const b = container.querySelector("button")!;
    await user.click(b); await settle();
    await vi.advanceTimersByTimeAsync(1000);
    await user.click(b); await settle();
    await vi.advanceTimersByTimeAsync(1000); await settle();
    expect(b.textContent).toBe("Copied");
    await vi.advanceTimersByTimeAsync(700); await settle();
    expect(b.textContent).toBe("Copy");
  });
  it("keyboard activation works", async () => {
    const { container, user } = mount(() => <Snippet text="k" />); stub();
    await user.tab();
    expect(document.activeElement).toBe(container.querySelector("button"));
    await user.keyboard("{Enter}"); await settle();
    expect(write).toHaveBeenCalledWith("k");
  });
  it("merges class and forwards attributes", () => {
    const { container } = mount(() => <Snippet text="x" class="c" id="i" />);
    const el = container.firstElementChild!;
    expect(el.className).toContain("ds-snippet");
    expect(el.className).toContain("c");
    expect(el.id).toBe("i");
    expect(el.hasAttribute("text")).toBe(false);
  });
  it("does not leak own props as attributes; class has no stray text", () => {
    const { container } = mount(() => <Snippet text="t" prompt=">" onCopy={() => {}} class="k" />);
    expect([...container.firstElementChild!.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(mount(() => <Snippet text="t" />).container.firstElementChild!.className.trim()).toBe("ds-snippet");
  });
  it("a rejected clipboard write shows Copy failed, not Copied, and throws nothing unhandled", async () => {
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    const { container } = mount(() => <Snippet text="x" />);
    write = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", { value: { writeText: write }, configurable: true });
    const b = container.querySelector("button")!;
    b.click();
    await settle();
    await new Promise((r) => setTimeout(r, 10));
    process.off("unhandledRejection", unhandled);
    expect(b.textContent).toBe("Copy failed");
    expect(b.getAttribute("aria-label")).toBe("Copy failed");
    expect(unhandled).not.toHaveBeenCalled();
  });
});
