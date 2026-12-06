import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mount, settle, useStyles } from "./helpers";
import { DirectionProvider, useDirection } from "../src/components/Direction";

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

    useStyles("src/components/Direction.css");
    const o = mount(() => <DirectionProvider class="x" data-a="1" lang="ar" direction="rtl" {...({ dir: "ltr" } as object)}><b>child</b></DirectionProvider>).container;
    expect(el(o).className).toBe("ds-direction x");
    expect([...el(o).attributes].map((a) => `${a.name}=${a.value}`).sort()).toEqual(["class=ds-direction x", "data-a=1", "dir=rtl", "lang=ar"]);
    expect(el(o).innerHTML).toBe("<b>child</b>");
    expect(getComputedStyle(el(o)).display).toBe("contents");
  });
});
