import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { StackTrace, parseStackTrace } from "../src/components/ai/StackTrace";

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
  });
});

describe("StackTrace", () => {
  it("defaults: a group named Stack trace, open, internal frames hidden until the checkbox, frames disabled, copy, collapse", async () => {
    const { container, user, settle } = mount(() => <StackTrace trace={trace} />);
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
