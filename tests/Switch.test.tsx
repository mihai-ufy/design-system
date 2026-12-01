import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import { Switch } from "../src/components/Switch";

describe("Switch", () => {
  it("toggles and fires onChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Switch label="Dark" onChange={fn} />);
    const input = container.querySelector("input")!;
    await user.click(container.querySelector(".ds-switch__control")!);
    await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(input.checked).toBe(true);
  });
});
