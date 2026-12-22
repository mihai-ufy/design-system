import { describe, it, expect, vi } from "vitest";
import { createRoot, createSignal, flush } from "solid-js";
import { useControllable } from "../packages/core/src/components/useControllable";

describe("useControllable", () => {
  it("is uncontrolled while get() is undefined: set() updates the value and reports it", () => {
    const onChange = vi.fn();
    const [value, set] = createRoot(() => useControllable<string>(() => undefined, "a", onChange));
    expect(value()).toBe("a");
    set("b");
    flush();
    expect(value()).toBe("b");
    expect(onChange).toHaveBeenCalledWith("b");
  });
  it("treats a controlled null as a value, not as uncontrolled", () => {
    const [ctl, setCtl] = createSignal<string | null>("x");
    const [value, set] = createRoot(() => useControllable<string | null>(ctl, null));
    set("y");
    setCtl(null);
    flush();
    expect(value()).toBe(null);
  });
});
