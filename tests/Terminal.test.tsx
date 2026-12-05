import { createSignal } from "solid-js";
import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Terminal, parseAnsi } from "../src/components/ai/Terminal";

describe("parseAnsi", () => {
  it("maps colours, bold and reset to classes", () => {
    const spans = parseAnsi("a\u001b[31mred\u001b[1mbold\u001b[0mplain");
    expect(spans.map((s) => s.text)).toEqual(["a", "red", "bold", "plain"]);
    expect(spans[1].cls).toBe("ds-terminal__fg-red");
    expect(spans[2].cls).toBe("ds-terminal__fg-red ds-terminal__bold");
    expect(spans[3].cls).toBe("");
  });
  it("handles bright colours and fg reset", () => {
    const spans = parseAnsi("\u001b[92mg\u001b[39mn");
    expect(spans[0].cls).toBe("ds-terminal__fg-green");
    expect(spans[1].cls).toBe("");
  });
});

describe("Terminal", () => {
  it("renders output without escape codes, in a labelled log", () => {
    const { container } = mount(() => <Terminal output={"ok \u001b[32mdone\u001b[0m"} command="npm test" />);
    const log = container.querySelector("[role=log]")!;
    expect(log.getAttribute("aria-label")).toBe("Terminal output");
    expect(log.textContent).toBe("ok done");
    expect(container.querySelector(".ds-terminal__fg-green")!.textContent).toBe("done");
    expect(container.querySelector(".ds-terminal__cmd")!.textContent).toBe("npm test");
  });
  it("empty output shows placeholder and disables copy/clear", () => {
    const { container } = mount(() => <Terminal output="" onClear={() => {}} />);
    expect(container.textContent).toContain("No output yet.");
    expect(container.querySelector<HTMLButtonElement>("[aria-label='Copy output']")!.disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>("[aria-label='Clear output']")!.getAttribute("aria-disabled")).toBe("true");
  });
  it("Clear only when onClear given and calls it", async () => {
    const onClear = vi.fn();
    const a = mount(() => <Terminal output="x" />);
    expect(a.container.querySelector("[aria-label='Clear output']")).toBeNull();
    const b = mount(() => <Terminal output="x" onClear={onClear} />);
    await b.user.click(b.container.querySelector("[aria-label='Clear output']")!);
    expect(onClear).toHaveBeenCalled();
    // Found by Bombadil (focusNotDropped): Clear disabled itself once the output was empty, dropping focus to <body>.
    const [out, setOut] = createSignal("x");
    const c = mount(() => <Terminal output={out()} onClear={() => setOut("")} />);
    const clear = c.container.querySelector<HTMLButtonElement>("[aria-label='Clear output']")!;
    await c.user.click(clear);
    await c.settle();
    expect(document.activeElement).toBe(clear);
    expect(clear.getAttribute("aria-disabled")).toBe("true");
  });
  it("copy writes output stripped of ANSI", async () => {
    const { container, user, settle } = mount(() => <Terminal output={"\u001b[31mhi\u001b[0m"} />);
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    await user.click(container.querySelector("[aria-label='Copy output']")!);
    await settle();
    expect(writeText).toHaveBeenCalledWith("hi");
  });
  it("streaming shows running badge and cursor", () => {
    const { container } = mount(() => <Terminal output="x" streaming />);
    expect(container.textContent).toContain("Running");
    expect(container.querySelector(".ds-terminal__cursor")).not.toBeNull();
  });
  it("maxHeight takes pixels (default 320) or any CSS length", () => {
    const body = (c: HTMLElement) => c.querySelector<HTMLElement>("[role=log]")!.style.maxHeight;
    expect(body(mount(() => <Terminal output="" />).container)).toBe("320px");
    expect(body(mount(() => <Terminal output="" maxHeight={240} />).container)).toBe("240px");
    expect(body(mount(() => <Terminal output="" maxHeight="50vh" />).container)).toBe("50vh");
    expect(body(mount(() => <Terminal output="" maxHeight="none" />).container)).toBe("none");
  });
});
