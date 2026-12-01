import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Button } from "../src/components/Button";

describe("Button", () => {
  it("renders label and defaults", () => {
    const { container } = mount(() => <Button>Save</Button>);
    const b = container.querySelector("button")!;
    expect(b.textContent).toBe("Save");
    expect(b.type).toBe("button");
    expect(b.className).toContain("ds-btn--primary");
  });
  it("clicks and respects disabled/loading", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <><Button onClick={fn}>a</Button><Button disabled onClick={fn}>b</Button><Button loading onClick={fn}>c</Button></>);
    const [a, b, c] = Array.from(container.querySelectorAll("button"));
    await user.click(a); await user.click(b); await user.click(c);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(c.getAttribute("aria-busy")).toBe("true");
  });
});
