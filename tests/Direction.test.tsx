import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { DirectionProvider, useDirection } from "../src/components/Direction";

const el = (c: HTMLElement) => c.querySelector(".ds-direction")!;
function Show() { const d = useDirection(); return <span data-testid="d">{d()}</span>; }

describe("DirectionProvider", () => {
  it("defaults to ltr", () => {
    const { container } = mount(() => <DirectionProvider><Show /></DirectionProvider>);
    expect(el(container).getAttribute("dir")).toBe("ltr");
    expect(container.querySelector("[data-testid=d]")!.textContent).toBe("ltr");
  });
  it("sets rtl on wrapper and hook", () => {
    const { container } = mount(() => <DirectionProvider direction="rtl"><Show /></DirectionProvider>);
    expect(el(container).getAttribute("dir")).toBe("rtl");
    expect(container.querySelector("[data-testid=d]")!.textContent).toBe("rtl");
  });
  it("hook defaults to ltr without provider", () => {
    const { container } = mount(() => <Show />);
    expect(container.textContent).toBe("ltr");
  });
  it("nested provider inherits and overrides", () => {
    const { container } = mount(() => (
      <DirectionProvider direction="rtl">
        <DirectionProvider><Show /></DirectionProvider>
        <DirectionProvider direction="ltr"><Show /></DirectionProvider>
      </DirectionProvider>
    ));
    const spans = container.querySelectorAll("[data-testid=d]");
    expect(spans[0].textContent).toBe("rtl");
    expect(spans[1].textContent).toBe("ltr");
  });
  it("reacts to direction changes", async () => {
    const [d, setD] = createSignal<"ltr" | "rtl">("ltr");
    const { container } = mount(() => <DirectionProvider direction={d()}><Show /></DirectionProvider>);
    setD("rtl");
    await settle();
    expect(el(container).getAttribute("dir")).toBe("rtl");
    expect(container.querySelector("[data-testid=d]")!.textContent).toBe("rtl");
  });
  it("merges class and attributes; does not leak props", () => {
    const { container } = mount(() => <DirectionProvider class="x" data-a="1" direction="rtl" />);
    expect(el(container).className.trim()).toBe("ds-direction x");
    expect(el(container).getAttribute("data-a")).toBe("1");
    expect(el(container).hasAttribute("direction")).toBe(false);
  });
});
