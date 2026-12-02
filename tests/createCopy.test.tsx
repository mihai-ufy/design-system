import { describe, it, expect, vi, afterEach } from "vitest";
import { createRoot, flush } from "solid-js";
import { createCopy } from "../src/index";

afterEach(() => vi.useRealTimers());

describe("createCopy", () => {
  it("is exported from the package root and flags the copied key for 1.5s", async () => {
    vi.useFakeTimers();
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText: write }, configurable: true });
    await createRoot(async (dispose) => {
      const [copied, copy] = createCopy<"a" | "b">();
      expect(copied()).toBe(false);
      await copy("hello", "b");
      flush();
      expect(write).toHaveBeenCalledWith("hello");
      expect(copied()).toBe("b");
      vi.advanceTimersByTime(1500);
      flush();
      expect(copied()).toBe(false);
      dispose();
    });
  });
});
