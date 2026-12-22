import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mount, settle, useStyles } from "./helpers";
import { DirectionProvider, useDirection } from "../packages/core/src/components/Direction";

const el = (c: HTMLElement) => c.querySelector(".ds-direction")!;
function Show() { const d = useDirection(); return <span data-testid="d">{d()}</span>; }
const dirs = (c: HTMLElement) => [...c.querySelectorAll(".ds-direction")].map((d) => d.getAttribute("dir"));
const shown = (c: HTMLElement) => [...c.querySelectorAll("[data-testid=d]")].map((s) => s.textContent);

describe("DirectionProvider", () => {
  it.each<[string, () => JSX.Element, string[], string[]]>([
    ["defaults to ltr", () => <DirectionProvider><Show /></DirectionProvider>, ["ltr"], ["ltr"]],
    ["sets rtl on wrapper and hook", () => <DirectionProvider direction="rtl"><Show /></DirectionProvider>, ["rtl"], ["rtl"]],
    ["hook defaults to ltr without provider", () => <Show />, [], ["ltr"]],
    ["nested provider inherits and overrides", () => (
      <DirectionProvider direction="rtl">
        <DirectionProvider><Show /></DirectionProvider>
        <DirectionProvider direction="ltr"><Show /></DirectionProvider>
      </DirectionProvider>
    ), ["rtl", "rtl", "ltr"], ["rtl", "ltr"]],
    ["ignores a dir attribute outside any provider", () => <div dir="rtl"><Show /><DirectionProvider><Show /></DirectionProvider></div>, ["ltr"], ["ltr", "ltr"]],
    // Degenerate directions read as unset (inherit / "ltr"), never verbatim on dir or in the hook.
    ["unknown direction reads as ltr", () => <DirectionProvider direction={"auto" as never}><Show /></DirectionProvider>, ["ltr"], ["ltr"]],
    ["case and whitespace directions read as ltr", () => <DirectionProvider direction={"RTL" as never}><Show /></DirectionProvider>, ["ltr"], ["ltr"]],
    ["blank and numeric directions read as ltr", () => <DirectionProvider direction={123 as never}><Show /></DirectionProvider>, ["ltr"], ["ltr"]],
    ["degenerate nested direction inherits rtl instead of poisoning", () => (
      <DirectionProvider direction="rtl">
        <DirectionProvider direction={"bogus" as never}><Show /></DirectionProvider>
      </DirectionProvider>
    ), ["rtl", "rtl"], ["rtl"]],
  ])("%s", (_, ui, wrappers, hooks) => {
    const { container } = mount(ui);
    expect(dirs(container)).toEqual(wrappers);
    expect(shown(container)).toEqual(hooks);
  });

  it("reacts to direction changes; merges class, forwards attributes onto a display: contents wrapper, dir always from direction", async () => {
    const [d, setD] = createSignal<"ltr" | "rtl">("ltr");
    const { container } = mount(() => <DirectionProvider direction={d()}><Show /></DirectionProvider>);
    expect(el(container).getAttribute("dir")).toBe("ltr");
    setD("rtl");
    await settle();
    expect(el(container).getAttribute("dir")).toBe("rtl");
    expect(container.querySelector("[data-testid=d]")!.textContent).toBe("rtl");

    useStyles("packages/core/src/components/Direction.css");
    const o = mount(() => <DirectionProvider class="x" data-a="1" lang="ar" direction="rtl" {...({ dir: "ltr" } as object)}><b>child</b></DirectionProvider>).container;
    expect(el(o).className).toBe("ds-direction x");
    expect([...el(o).attributes].map((a) => `${a.name}=${a.value}`).sort()).toEqual(["class=ds-direction x", "data-a=1", "dir=rtl", "lang=ar"]);
    expect(el(o).innerHTML).toBe("<b>child</b>");
    expect(getComputedStyle(el(o)).display).toBe("contents");

    // Degenerate class/attrs draw the clean wrapper, not "123" classes or empty attributes:
    // only non-blank string class entries count, blank/non-string id/title/aria-label draw
    // nothing, and a forwarded role never lands on the display: contents wrapper.
    const bad = mount(() => <DirectionProvider class={["x", 42, ""] as never} id="  " title={42 as never} aria-label=" " role="main" data-a="1" direction={"auto" as never}><b>child</b></DirectionProvider>).container;
    const bel = el(bad);
    expect(bel.className).toBe("ds-direction x");
    expect(bel.getAttribute("dir")).toBe("ltr");
    expect(bel.hasAttribute("role")).toBe(false);
    expect([...bel.attributes].map((a) => `${a.name}=${a.value}`).sort()).toEqual(["class=ds-direction x", "data-a=1", "dir=ltr"]);
    const num = mount(() => <DirectionProvider class={123 as never}><b>child</b></DirectionProvider>).container;
    expect(el(num).className).toBe("ds-direction");
  });
});
