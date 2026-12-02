import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { StackTrace, parseStackTrace } from "../src/components/ai/StackTrace";

const trace = `TypeError: x is not a function
    at run (/app/src/a.ts:10:5)
    at /app/src/b.ts:3:1
    at Object.<anonymous> (/app/node_modules/lib/i.js:1:1)
    at node:internal/main:5:5`;

describe("parseStackTrace", () => {
  it("parses type, message and frames", () => {
    const p = parseStackTrace(trace);
    expect(p.type).toBe("TypeError");
    expect(p.message).toBe("x is not a function");
    expect(p.frames.map((f) => f.internal)).toEqual([false, false, true, true]);
    expect(p.frames[0]).toMatchObject({ fn: "run", file: "/app/src/a.ts", line: 10, col: 5 });
    expect(p.frames[1].fn).toBeUndefined();
  });
  it("defaults the type to Error", () => {
    expect(parseStackTrace("something broke").type).toBe("Error");
  });
});

describe("StackTrace", () => {
  it("forwards HTML attributes and an aria-label override to the root", () => {
    const { container } = mount(() => <StackTrace trace={trace} id="st" data-a="1" aria-label="Crash" class="x" />);
    const root = container.firstElementChild!;
    expect(root.id).toBe("st");
    expect(root.getAttribute("data-a")).toBe("1");
    expect(root.getAttribute("aria-label")).toBe("Crash");
    expect(root.getAttribute("role")).toBe("group");
    expect(root.classList.contains("ds-stacktrace")).toBe(true);
    expect(root.hasAttribute("trace")).toBe(false);
  });
  it("hides internal frames until toggled", async () => {
    const { container, user, settle } = mount(() => <StackTrace trace={trace} />);
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    expect(container.querySelectorAll("li").length).toBe(2);
    await user.click(container.querySelector("input[type=checkbox]")!);
    await settle();
    expect(container.querySelectorAll("li").length).toBe(4);
  });
  it("collapses and wires aria-expanded", async () => {
    const { container, user, settle } = mount(() => <StackTrace trace={trace} />);
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const t = container.querySelector<HTMLButtonElement>(".ds-stacktrace__toggle")!;
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector("#" + CSS.escape(t.getAttribute("aria-controls")!))).not.toBeNull();
    await user.click(t);
    await settle();
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector("ol")).toBeNull();
  });
  it("frame buttons are enabled only with onFrameClick and report the frame", async () => {
    const onFrameClick = vi.fn();
    const a = mount(() => <StackTrace trace={trace} />);
    expect(a.container.querySelector<HTMLButtonElement>(".ds-stacktrace__frame-btn")!.disabled).toBe(true);
    const b = mount(() => <StackTrace trace={trace} onFrameClick={onFrameClick} />);
    await b.user.click(b.container.querySelector(".ds-stacktrace__frame-btn")!);
    expect(onFrameClick.mock.calls[0][0]).toMatchObject({ fn: "run", line: 10 });
  });
  it("copy writes the raw trace and shows feedback", async () => {
    const { container, user, settle } = mount(() => <StackTrace trace={trace} />);
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    await user.click(container.querySelector("[aria-label='Copy stack trace']")!);
    await settle();
    expect(writeText).toHaveBeenCalledWith(trace);
    expect(container.querySelector("[aria-label='Copy stack trace']")!.textContent).toBe("Copied");
  });
});
