import { describe, it, expect, vi, afterEach } from "vitest";
import { createRoot, flush } from "solid-js";
import { createCopy } from "../packages/core/src/index";

afterEach(() => vi.useRealTimers());

const clipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

describe("createCopy", () => {
  it("is exported from the package root and flags the copied key for 1.5s", async () => {
    vi.useFakeTimers();
    const write = vi.fn().mockResolvedValue(undefined);
    clipboard(write);
    await createRoot(async (dispose) => {
      const [copied, copy, failed] = createCopy<"a" | "b">();
      expect(copied()).toBe(false);
      expect(await copy("hello", "b")).toBe(true);
      flush();
      expect(write).toHaveBeenCalledWith("hello");
      expect(copied()).toBe("b");
      expect(failed()).toBe(false);
      vi.advanceTimersByTime(1500);
      flush();
      expect(copied()).toBe(false);
      dispose();
    });
  });
  it("flags a failed write in failed() for 1.5s, and copy resolves to false", async () => {
    vi.useFakeTimers();
    clipboard(() => Promise.reject(new DOMException("Write permission denied.", "NotAllowedError")));
    await createRoot(async (dispose) => {
      const [copied, copy, failed] = createCopy();
      expect(failed()).toBe(false);
      expect(await copy("/src/app.ts")).toBe(false);
      flush();
      expect(failed()).toBe(true);
      expect(copied()).toBe(false);
      vi.advanceTimersByTime(1500);
      flush();
      expect(failed()).toBe(false);
      dispose();
    });
  });
  it("calls the clipboard right away, within the click that allows it", async () => {
    vi.useFakeTimers();
    const write = vi.fn().mockResolvedValue(undefined);
    clipboard(write);
    await createRoot(async (dispose) => {
      const [, copy] = createCopy();
      const done = copy("now");
      expect(write).toHaveBeenCalledWith("now");
      await done;
      dispose();
    });
  });
  it("fails without a clipboard (a page that is not https), and each copy replaces the last outcome", async () => {
    vi.useFakeTimers();
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    await createRoot(async (dispose) => {
      const [copied, copy, failed] = createCopy<"a" | "b">();
      expect(await copy("x", "a")).toBe(false);
      flush();
      expect(failed()).toBe("a");
      clipboard(() => Promise.resolve());
      vi.advanceTimersByTime(1000);
      expect(await copy("y", "b")).toBe(true);
      flush();
      expect([copied(), failed()]).toEqual(["b", false]);
      // The timer restarts on each copy: 1.5s after the second one, not the first.
      vi.advanceTimersByTime(1000);
      flush();
      expect(copied()).toBe("b");
      vi.advanceTimersByTime(500);
      flush();
      expect(copied()).toBe(false);
      dispose();
    });
  });
});
