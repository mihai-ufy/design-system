import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Tooltip } from "../src/components/Tooltip";

const tip = () => document.querySelector('[role="tooltip"]') as HTMLElement | null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("Tooltip", () => {
  it("renders trigger wrapper with class and inline-flex", () => {
    const { container } = mount(() => <Tooltip content="Tip"><button>B</button></Tooltip>);
    const t = container.querySelector(".ds-tooltip-trigger") as HTMLElement;
    expect(t.style.display).toBe("inline-flex");
    expect(t.tagName).toBe("SPAN");
    expect(tip()).toBeNull();
  });
  it("shows on keyboard focus and hides on blur / Escape", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <Tooltip content="Tip" onOpenChange={fn}><button>B</button></Tooltip>);
    await user.tab(); await settle(); await wait(20);
    expect(tip()!.textContent).toBe("Tip");
    expect(fn).toHaveBeenCalledWith(true);
    await user.keyboard("{Escape}"); await settle();
    expect(tip()).toBeNull();
    expect(fn).toHaveBeenLastCalledWith(false);
  });
  it("hover opens after default 300ms delay, not immediately", async () => {
    await wait(450); // let Kobalte's global skip-delay window from earlier tests expire
    const { container, user } = mount(() => <Tooltip content="Tip"><button>B</button></Tooltip>);
    await user.hover(container.querySelector("button")!);
    await settle();
    expect(tip()).toBeNull();
    await wait(400); await settle();
    expect(tip()).not.toBeNull();
  });
  it("openDelay=0 opens quickly on hover", async () => {
    const { container, user } = mount(() => <Tooltip content="Tip" openDelay={0}><button>B</button></Tooltip>);
    await user.hover(container.querySelector("button")!);
    await wait(30); await settle();
    expect(tip()).not.toBeNull();
  });
  it("trigger references tooltip via aria-describedby when open", async () => {
    mount(() => <Tooltip content="Tip" defaultOpen><button>B</button></Tooltip>);
    await settle();
    const trig = document.querySelector(".ds-tooltip-trigger")!;
    expect(trig.getAttribute("aria-describedby")).toBe(tip()!.id);
  });
  it("inverted class toggles", async () => {
    mount(() => <Tooltip content="Tip" defaultOpen inverted><button>B</button></Tooltip>);
    await settle();
    expect(tip()!.className).toContain("ds-tooltip--inverted");
  });
  it("non-inverted by default", async () => {
    mount(() => <Tooltip content="Tip" defaultOpen><button>B</button></Tooltip>);
    await settle();
    expect(tip()!.className).toContain("ds-tooltip");
    expect(tip()!.className).not.toContain("inverted");
  });
  it("disabled never shows", async () => {
    const { container, user } = mount(() => <Tooltip content="Tip" disabled openDelay={0}><button>B</button></Tooltip>);
    await user.hover(container.querySelector("button")!);
    await user.tab();
    await wait(30); await settle();
    expect(tip()).toBeNull();
  });
  it("controlled open", async () => {
    const [o, setO] = createSignal(false);
    mount(() => <Tooltip content="Tip" open={o()}><button>B</button></Tooltip>);
    expect(tip()).toBeNull();
    setO(true); await settle();
    expect(tip()).not.toBeNull();
    setO(false); await settle();
    expect(tip()).toBeNull();
  });
  it("blur hides the tooltip", async () => {
    const { user } = mount(() => <Tooltip content="Tip" openDelay={0}><button>B</button></Tooltip>);
    await user.tab(); await wait(20); await settle();
    expect(tip()).not.toBeNull();
    await user.tab(); await settle(); await wait(20);
    expect(tip()).toBeNull();
  });
  it("non-inverted class is exactly ds-tooltip", async () => {
    mount(() => <Tooltip content="Tip" defaultOpen><button>B</button></Tooltip>);
    await settle();
    expect(tip()!.className.trim()).toBe("ds-tooltip");
  });
});
