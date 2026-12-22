import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { StackTrace, parseStackTrace } from "../packages/core/src/components/ai/StackTrace";

const trace = `TypeError: x is not a function
    at run (/app/src/a.ts:10:5)
    at /app/src/b.ts:3:1
    at Object.<anonymous> (/app/node_modules/lib/i.js:1:1)
    at node:internal/main:5:5`;

describe("parseStackTrace", () => {
  it("parses type, message and frames; without a type prefix the type is Error, and frames without a location are internal", () => {
    const p = parseStackTrace(trace);
    expect(p.type).toBe("TypeError");
    expect(p.message).toBe("x is not a function");
    expect(p.frames.map((f) => f.internal)).toEqual([false, false, true, true]);
    expect(p.frames[0]).toMatchObject({ fn: "run", file: "/app/src/a.ts", line: 10, col: 5 });
    expect(p.frames[1].fn).toBeUndefined();
    expect(parseStackTrace("something broke\n    at new Promise (<anonymous>)")).toEqual({
      type: "Error", message: "something broke", frames: [{ raw: "new Promise (<anonymous>)", internal: true }],
    });
    // Degenerate input reads as no trace instead of throwing on .split.
    expect(parseStackTrace(undefined as never)).toEqual({ type: "Error", message: "", frames: [] });
    expect(parseStackTrace("")).toEqual({ type: "Error", message: "", frames: [] });
    // Leading blank lines do not hide the "Type: message" prefix.
    expect(parseStackTrace("\n\nTypeError: boom\n    at run (/app/src/a.ts:10:5)")).toMatchObject({ type: "TypeError", message: "boom" });
    // A frame without a column is still a located (non-internal) frame.
    expect(parseStackTrace("x\n    at run (/app/src/a.ts:10)").frames[0]).toMatchObject({ fn: "run", file: "/app/src/a.ts", line: 10, col: undefined, internal: false });
    // A line number past the safe-integer range clamps instead of becoming Infinity.
    expect(parseStackTrace("x\n    at run (/app/src/a.ts:" + "9".repeat(400) + ":1)").frames[0]).toMatchObject({ line: Number.MAX_SAFE_INTEGER, internal: false });
  });
});

describe("StackTrace", () => {
  it("defaults: a group named Stack trace, open, internal frames hidden until the checkbox, frames disabled, copy, collapse", async () => {
    useStyles("packages/core/src/components/ai/StackTrace.css");
    const { container, user, settle } = mount(() => <StackTrace trace={trace} />);
    // Narrow-host fit: border-box root, header wraps, badge yields to the message, frame names break instead of overflowing.
    expect([getComputedStyle(container.firstElementChild!).boxSizing, getComputedStyle(container.querySelector(".ds-stacktrace__header")!).flexWrap,
      getComputedStyle(container.querySelector(".ds-stacktrace__message")!).flexGrow,
      getComputedStyle(container.querySelector(".ds-stacktrace__toggle .ds-badge")!).flexShrink,
      getComputedStyle(container.querySelector(".ds-stacktrace__fn")!).overflowWrap]).toEqual(["border-box", "wrap", "1", "1", "anywhere"]);
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const root = container.firstElementChild!;
    expect(root.getAttribute("role")).toBe("group");
    expect(root.getAttribute("aria-label")).toBe("Stack trace");
    expect([...container.querySelectorAll(".ds-stacktrace__loc")].map((l) => l.textContent)).toEqual(["/app/src/a.ts:10:5", "/app/src/b.ts:3:1"]);
    expect(container.querySelector<HTMLButtonElement>(".ds-stacktrace__frame-btn")!.disabled).toBe(true);
    await user.click(container.querySelector("[aria-label='Copy stack trace']")!);
    await settle();
    expect(writeText).toHaveBeenCalledWith(trace);
    expect(container.querySelector("[aria-label='Copy stack trace']")!.textContent).toBe("Copied");
    await user.click(container.querySelector("input[type=checkbox]")!);
    await settle();
    expect(container.querySelectorAll("li").length).toBe(4);
    const t = container.querySelector<HTMLButtonElement>(".ds-stacktrace__toggle")!;
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector("#" + CSS.escape(t.getAttribute("aria-controls")!))).not.toBeNull();
    await user.click(t);
    await settle();
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector("ol")).toBeNull();
    // Degenerate props in the same block: a blank aria-label keeps the default name, non-boolean defaults read as
    // `false` (only `true` opens / shows), an empty trace draws no body, and a line-only frame renders file:line.
    const d = mount(() => <StackTrace trace="" aria-label="   " defaultOpen={"false" as never} defaultShowInternal={1 as never} />);
    expect(d.container.firstElementChild!.getAttribute("aria-label")).toBe("Stack trace");
    expect(d.container.querySelector(".ds-stacktrace__toggle")!.getAttribute("aria-expanded")).toBe("false");
    expect(d.container.querySelector(".ds-stacktrace__body")).toBeNull();
    const l = mount(() => <StackTrace trace={"x\n    at run (/app/src/a.ts:10)"} />);
    expect(l.container.querySelector(".ds-stacktrace__loc")!.textContent).toBe("/app/src/a.ts:10");
  });
  it("forwards HTML attributes and an aria-label override; defaultOpen={false} and defaultShowInternal; onFrameClick reports the frame", async () => {
    const onFrameClick = vi.fn();
    const { container, user, settle } = mount(() => (
      <StackTrace trace={trace} id="st" data-a="1" aria-label="Crash" class="x" defaultOpen={false} defaultShowInternal onFrameClick={onFrameClick} />
    ));
    const root = container.firstElementChild!;
    expect(root.id).toBe("st");
    expect(root.getAttribute("data-a")).toBe("1");
    expect(root.getAttribute("aria-label")).toBe("Crash");
    expect(root.getAttribute("role")).toBe("group");
    expect(root.classList.contains("ds-stacktrace")).toBe(true);
    expect(root.classList.contains("x")).toBe(true);
    expect(root.hasAttribute("trace")).toBe(false);
    const t = container.querySelector<HTMLButtonElement>(".ds-stacktrace__toggle")!;
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector("ol")).toBeNull();
    await user.click(t);
    await settle();
    expect(container.querySelectorAll("li").length).toBe(4);
    expect(container.querySelector<HTMLInputElement>("input[type=checkbox]")!.checked).toBe(true);
    await user.click(container.querySelector(".ds-stacktrace__frame-btn")!);
    expect(onFrameClick.mock.calls[0][0]).toMatchObject({ fn: "run", line: 10 });
  });
});
