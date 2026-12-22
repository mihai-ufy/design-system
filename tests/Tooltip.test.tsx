import { readFileSync } from "node:fs";
import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, painted, settle, tap, useStyles } from "./helpers";
import { Tooltip } from "../packages/core/src/components/Tooltip";
import { Modal } from "../packages/core/src/components/Modal";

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
    await wait(450); // let the skip-delay window left by earlier tests (300ms after a tooltip closes) expire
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
  it.each([
    ["default", undefined, "ds-tooltip"],
    ["inverted", true, "ds-tooltip ds-tooltip--inverted"],
    ["inverted as a truthy string", "yes" as unknown as boolean, "ds-tooltip"],
  ])("inverted=%s draws exactly %s", async (_name, inverted, expected) => {
    mount(() => <Tooltip content="Tip" defaultOpen inverted={inverted}><button>B</button></Tooltip>);
    await settle();
    expect(tip()!.className.trim()).toBe(expected);
  });
  it("inverted looks different from the default", async () => {
    useStyles("packages/core/src/components/Tooltip.css");
    mount(() => <><Tooltip content="A" defaultOpen><button>A</button></Tooltip><Tooltip content="B" defaultOpen inverted><button>B</button></Tooltip></>);
    await settle();
    const [plain, inverted] = [...document.querySelectorAll<HTMLElement>('[role="tooltip"]')].map((el) => getComputedStyle(el));
    expect(inverted.backgroundColor).not.toBe("");
    expect(inverted.backgroundColor).not.toBe(plain.backgroundColor);
    expect(inverted.color).not.toBe(plain.color);
    expect(plain.overflowWrap).toBe("break-word"); // a long unbreakable word breaks inside the 260px bubble
  });
  it("disabled never shows, and disabling an open one closes it", async () => {
    const [disabled, setDisabled] = createSignal(true);
    const { container, user } = mount(() => <Tooltip content="Tip" disabled={disabled()} defaultOpen openDelay={0}><button>B</button></Tooltip>);
    await settle();
    expect(tip()).toBeNull(); // born disabled: defaultOpen does not show it
    await user.hover(container.querySelector("button")!);
    await user.tab();
    await wait(30); await settle();
    expect(tip()).toBeNull(); // hover and focus do not open a disabled one
    setDisabled(false);
    await user.unhover(container.querySelector("button")!); await user.hover(container.querySelector("button")!); await settle();
    expect(tip()).not.toBeNull();
    setDisabled(true); await settle();
    expect(tip()).toBeNull(); // disabling while open closes it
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
});

describe("Tooltip (in-house hover overlay)", () => {
  const rect = (x: number, y: number, w: number, h: number) => () => new DOMRect(x, y, w, h);
  it("describes the focusable child too, keeping its own aria-describedby ids", async () => {
    const [o, setO] = createSignal(true);
    mount(() => <Tooltip content="Tip" open={o()}><button aria-describedby="own">B</button></Tooltip>);
    await settle();
    const button = document.querySelector("button")!;
    expect(button.getAttribute("aria-describedby")).toBe(`own ${tip()!.id}`);
    setO(false); await settle();
    expect(button.getAttribute("aria-describedby")).toBe("own");
  });
  it("is positioned fixed and exposes the side it grows from", async () => {
    mount(() => <Tooltip content="Tip" defaultOpen placement="bottom"><button>B</button></Tooltip>);
    await settle(); await wait(0);
    expect(tip()!.style.position).toBe("fixed");
    expect(tip()!.style.getPropertyValue("--ds-floating-transform-origin")).toBe("top center");
    expect(tip()!.hasAttribute("data-expanded")).toBe(true);
    expect(document.querySelector(".ds-tooltip-trigger")!.hasAttribute("data-expanded")).toBe(true);
  });
  it("a click on the trigger closes it", async () => {
    const { container, user } = mount(() => <Tooltip content="Tip" openDelay={0}><button>B</button></Tooltip>);
    await user.hover(container.querySelector("button")!); await settle();
    expect(tip()).not.toBeNull();
    await user.click(container.querySelector("button")!); await settle();
    expect(tip()).toBeNull();
  });
  describe("toggle (a toggletip)", () => {
    it("a click opens it, the pointer leaving keeps it open, a second click closes it", async () => {
      await wait(450); // no skip-delay window from earlier tests: the click, not a warm hover, must open it
      const fn = vi.fn();
      const { container, user } = mount(() => <Tooltip content="Tip" toggle onOpenChange={fn}><button>B</button></Tooltip>);
      const b = container.querySelector("button")!;
      await user.click(b); await settle();
      expect(tip()!.textContent).toBe("Tip");
      expect(fn).toHaveBeenLastCalledWith(true);
      await user.unhover(b); await wait(20); await settle();
      expect(tip()).not.toBeNull();
      await user.click(b); await settle();
      expect(tip()).toBeNull();
      expect(fn).toHaveBeenLastCalledWith(false);
      await user.click(b); await settle(); // and opens again
      expect(tip()).not.toBeNull();
    });
    it("a click while hovering has it open keeps it open", async () => {
      const { container, user } = mount(() => <Tooltip content="Tip" toggle openDelay={0}><button>B</button></Tooltip>);
      const b = container.querySelector("button")!;
      await user.hover(b); await settle();
      expect(tip()).not.toBeNull();
      await user.click(b); await settle();
      expect(tip()).not.toBeNull();
      await user.unhover(b); await settle();
      expect(tip()).not.toBeNull();
    });
    it("a tap opens it (touch has no hover) and a tap outside closes it", async () => {
      const { container } = mount(() => <><Tooltip content="Tip" toggle><button>B</button></Tooltip><p>outside</p></>);
      await tap(container.querySelector("button")!);
      expect(tip()!.textContent).toBe("Tip");
      // Focus stays on the trigger (iOS): only the press outside can close it.
      await tap(container.querySelector("p")!, { focus: false });
      expect(tip()).toBeNull();
    });
    it("iOS Safari, where a tap focuses nothing: a tap opens it and a second one closes it", async () => {
      const { container } = mount(() => <Tooltip content="Tip" toggle><button>B</button></Tooltip>);
      const b = container.querySelector("button")!;
      await tap(b, { focus: false });
      expect(tip()).not.toBeNull();
      await tap(b, { focus: false });
      expect(tip()).toBeNull();
    });
    it("a tap on the bubble itself (to select its text) keeps it open, though focus leaves the trigger", async () => {
      const { container } = mount(() => <Tooltip content="Tip" toggle><button>B</button></Tooltip>);
      await tap(container.querySelector("button")!);
      await tap(tip()!);
      expect(document.activeElement).toBe(document.body);
      expect(tip()).not.toBeNull();
    });
    it("scrolling closes it, and so does another tooltip opening", async () => {
      const { container, user } = mount(() => <>
        <Tooltip content="One" toggle><button>1</button></Tooltip>
        <Tooltip content="Two" openDelay={0}><button>2</button></Tooltip>
      </>);
      const [a, b] = container.querySelectorAll("button");
      await tap(a);
      document.dispatchEvent(new Event("scroll")); await settle();
      expect(tip()).toBeNull();
      await tap(a);
      expect(tip()!.textContent).toBe("One");
      await user.hover(b); await settle();
      expect(tip()!.textContent).toBe("Two");
      await user.unhover(b); await settle();
      expect(tip()).toBeNull(); // One was unpinned, not just hidden
      // A scroll that only reveals a just-focused trigger (Tabbing to a below-fold one scrolls it into view) is not
      // a user scroll: the tooltip the focus opened stays; the next scroll closes it.
      const c2 = mount(() => <Tooltip content="Reveal"><button>3</button></Tooltip>);
      c2.container.querySelector("button")!.focus(); await settle();
      expect(tip()!.textContent).toBe("Reveal");
      document.dispatchEvent(new Event("scroll")); await settle();
      expect(tip()!.textContent).toBe("Reveal");
      document.dispatchEvent(new Event("scroll")); await settle();
      expect(tip()).toBeNull();
    });
    it("controlled: closed by its parent, it is no longer pinned", async () => {
      const [o, setO] = createSignal(false);
      const { container, user } = mount(() => <Tooltip content="Tip" toggle openDelay={0} open={o()} onOpenChange={setO}><button>B</button></Tooltip>);
      const b = container.querySelector("button")!;
      await user.click(b); await settle();
      expect(tip()).not.toBeNull();
      setO(false); await settle();
      expect(tip()).toBeNull();
      await user.click(b); await settle(); // one click opens it again
      expect(tip()).not.toBeNull();
      setO(false); await settle();
      await user.unhover(b); await user.hover(b); await settle(); // a hover opens it...
      expect(tip()).not.toBeNull();
      await user.unhover(b); await settle(); // ...and the pointer leaving closes it
      expect(tip()).toBeNull();
    });
    it("without toggle, a tap shows nothing: the click closes what the tap's focus opened", async () => {
      const { container } = mount(() => <Tooltip content="Tip"><button>B</button></Tooltip>);
      await tap(container.querySelector("button")!);
      expect(tip()).toBeNull();
    });
    it("a truthy non-boolean toggle does not pin: a click closes what the hover opened", async () => {
      const { container, user } = mount(() => <Tooltip content="Tip" toggle={"yes" as unknown as boolean} openDelay={0}><button>B</button></Tooltip>);
      const b = container.querySelector("button")!;
      await user.hover(b); await settle();
      expect(tip()).not.toBeNull();
      await user.click(b); await settle();
      expect(tip()).toBeNull();
    });
    it("Enter on the focused trigger toggles it; Escape and Tab away close it", async () => {
      const { user } = mount(() => <><Tooltip content="Tip" toggle><button>B</button></Tooltip><button>Next</button></>);
      await user.tab(); await settle();
      expect(tip()).not.toBeNull(); // focus shows it, like any tooltip
      await user.keyboard("{Enter}"); await settle();
      expect(tip()).not.toBeNull(); // pinned
      await user.keyboard("{Enter}"); await settle();
      expect(tip()).toBeNull();
      await user.keyboard("{Enter}"); await settle();
      expect(tip()).not.toBeNull();
      await user.keyboard("{Escape}"); await settle();
      expect(tip()).toBeNull();
      await user.keyboard("{Enter}"); await settle();
      expect(tip()).not.toBeNull();
      await user.tab(); await settle();
      expect(tip()).toBeNull();
    });
    it("disabled: a click does not open it, and a later hover still closes on leave", async () => {
      const [disabled, setDisabled] = createSignal(true);
      const { container, user } = mount(() => <Tooltip content="Tip" toggle disabled={disabled()} openDelay={0}><button>B</button></Tooltip>);
      const b = container.querySelector("button")!;
      await user.click(b); await settle();
      expect(tip()).toBeNull();
      await user.unhover(b); setDisabled(false); await settle();
      await user.hover(b); await settle();
      expect(tip()).not.toBeNull();
      await user.unhover(b); await settle();
      expect(tip()).toBeNull(); // the refused click did not pin it
    });
  });
  it("only one tooltip is open at a time", async () => {
    const { container, user } = mount(() => <>
      <Tooltip content="One" openDelay={0}><button>1</button></Tooltip>
      <Tooltip content="Two" openDelay={0}><button>2</button></Tooltip>
    </>);
    const [a, b] = container.querySelectorAll("button");
    await user.hover(a); await settle();
    expect(tip()!.textContent).toBe("One");
    await user.hover(b); await settle();
    expect(document.querySelectorAll('[role="tooltip"]').length).toBe(1);
    expect(tip()!.textContent).toBe("Two");
  });
  it("the pointer can cross from the trigger onto the tooltip; leaving both closes it", async () => {
    const { container, user } = mount(() => <Tooltip content="Tip" openDelay={0}><button>B</button></Tooltip>);
    await user.hover(container.querySelector("button")!); await settle();
    const t = tip()!;
    container.querySelector<HTMLElement>(".ds-tooltip-trigger")!.getBoundingClientRect = rect(100, 100, 40, 20);
    t.getBoundingClientRect = rect(80, 60, 80, 30); // above the trigger, 10px gap
    await user.pointer({ target: document.body, coords: { clientX: 120, clientY: 95 } }); await settle(); // in the gap
    expect(tip()).not.toBeNull();
    await user.pointer({ target: t, coords: { clientX: 120, clientY: 70 } }); await settle();
    expect(tip()).not.toBeNull();
    await user.pointer({ target: document.body, coords: { clientX: 400, clientY: 400 } }); await settle();
    expect(tip()).toBeNull();
  });
  it("Escape is marked handled, so an enclosing dialog stays open", async () => {
    let prevented: boolean | undefined;
    const onKey = (e: KeyboardEvent) => { prevented = e.defaultPrevented; };
    window.addEventListener("keydown", onKey);
    try {
      const { user } = mount(() => <Tooltip content="Tip" defaultOpen><button>B</button></Tooltip>);
      await settle();
      await user.keyboard("{Escape}"); await settle();
      expect(tip()).toBeNull();
      expect(prevented).toBe(true);
      await user.keyboard("{Escape}");
      expect(prevented).toBe(false); // only while open
    } finally { window.removeEventListener("keydown", onKey); }
  });
  it("dismissed with Escape, it stays closed until the pointer leaves the trigger or focus moves on", async () => {
    const { container, user } = mount(() => <><Tooltip content="Tip" openDelay={0}><button>B</button></Tooltip><button>Next</button></>);
    const trigger = container.querySelector(".ds-tooltip-trigger")!;
    const pointer = (type: string) => trigger.dispatchEvent(new PointerEvent(type, { pointerType: "mouse" }));
    await user.tab(); await settle();
    expect(tip()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(tip()).toBeNull();
    // A dialog over the trigger closed under a resting mouse: the browser sends pointerenter without a move.
    pointer("pointerenter"); await wait(20); await settle();
    expect(tip()).toBeNull();
    pointer("pointerleave"); pointer("pointerenter"); await wait(20); await settle();
    expect(tip()).not.toBeNull();
    pointer("pointerleave"); await settle();
    await user.keyboard("{Escape}"); await settle();
    await user.tab(); await user.tab({ shift: true }); await settle(); // focus moves on and back
    expect(tip()).not.toBeNull();
  });
  it("a press outside closes it", async () => {
    const { user } = mount(() => <><Tooltip content="Tip" defaultOpen><button>B</button></Tooltip><p>outside</p></>);
    await settle();
    await user.click(document.querySelector("p")!); await settle();
    expect(tip()).toBeNull();
  });
  it("inside a dialog, renders into the dialog instead of <body>", async () => {
    mount(() => <div role="dialog"><Tooltip content="Tip" defaultOpen><button>B</button></Tooltip></div>);
    await settle();
    expect(tip()!.parentElement).toBe(document.querySelector('[role="dialog"]'));
  });
  it("inside a Modal (a detached subtree on first render), renders into the dialog and is positioned", async () => {
    mount(() => <Modal title="M" open><Tooltip content="Tip" open><button>B</button></Tooltip></Modal>);
    await settle(); await painted(); await settle();
    expect(document.querySelectorAll('[role="tooltip"]').length).toBe(1); // no stale copy left in <body>
    expect(tip()!.parentElement!.getAttribute("role")).toBe("dialog");
    expect(tip()!.style.getPropertyValue("--ds-floating-transform-origin")).toBe("bottom center");
  });
  it("stays mounted while its closing animation runs", async () => {
    const style = document.createElement("style");
    style.textContent = ".ds-tooltip[data-closed] { animation-name: ds-tooltip-out; animation-duration: 100ms; }";
    document.head.append(style);
    try {
      const [o, setO] = createSignal(true);
      mount(() => <Tooltip content="Tip" open={o()}><button>B</button></Tooltip>);
      await settle();
      const t = tip()!;
      setO(false); await settle();
      expect(t.isConnected).toBe(true);
      expect(t.hasAttribute("data-closed")).toBe(true);
      t.dispatchEvent(Object.assign(new Event("animationend"), { animationName: "ds-tooltip-out" })); await settle();
      expect(t.isConnected).toBe(false);
    } finally { style.remove(); }
  });
  it("right after one closes, another opens without its delay", async () => {
    const { container, user } = mount(() => <>
      <Tooltip content="One" openDelay={0}><button>1</button></Tooltip>
      <Tooltip content="Two" openDelay={5000}><button>2</button></Tooltip>
    </>);
    const [a, b] = container.querySelectorAll("button");
    await user.hover(a); await settle();
    await user.unhover(a); await settle();
    expect(tip()).toBeNull();
    await user.hover(b); await settle();
    expect(tip()!.textContent).toBe("Two");
  });

  it.each([
    ["top", "bottom center"], ["bottom", "top center"], ["left", "right center"], ["right", "left center"],
    ["start", "right center"], ["end", "left center"],
    // Unknown placements have no side in floating (they drew "undefined center"); read as "top".
    ["diagonal", "bottom center"], ["top-middle", "bottom center"], ["TOP", "bottom center"], ["", "bottom center"], [42, "bottom center"],
  ])("placement %s grows from %s", async (placement, origin) => {
    mount(() => <Tooltip content="Tip" defaultOpen placement={placement as never}><button>B</button></Tooltip>);
    await settle(); await wait(0);
    expect(tip()!.style.getPropertyValue("--ds-floating-transform-origin")).toBe(origin);
  });
  it.each([[NaN], [Infinity], ["100" as never]])("openDelay %s reads as the 300ms default", async (openDelay) => {
    await wait(450); // let any skip-delay window left by an earlier test expire
    const { container, user } = mount(() => <Tooltip content="Tip" openDelay={openDelay}><button>B</button></Tooltip>);
    await user.hover(container.querySelector("button")!); await settle();
    expect(tip()).toBeNull();
    await wait(400); await settle();
    expect(tip()).not.toBeNull();
  });
  it("a negative openDelay opens at once", async () => {
    const { container, user } = mount(() => <Tooltip content="Tip" openDelay={-5}><button>B</button></Tooltip>);
    await user.hover(container.querySelector("button")!); await settle();
    expect(tip()).not.toBeNull();
  });
  it.each([
    ["open", { open: "yes" }, false],
    ["defaultOpen", { defaultOpen: "yes" }, false],
    ["disabled", { defaultOpen: true, disabled: "false" }, true],
  ])("only a boolean %s counts", async (_name, props, drawn) => {
    mount(() => <Tooltip content="Tip" {...(props as never)}><button>B</button></Tooltip>);
    await settle();
    expect(tip() === null).toBe(!drawn);
  });
  it("a non-function onOpenChange does not throw", async () => {
    const { user } = mount(() => <Tooltip content="Tip" onOpenChange={"x" as never}><button>B</button></Tooltip>);
    await user.tab(); await settle();
    expect(tip()).not.toBeNull();
  });
  it.each([
    ["blank content draws nothing", "content", "", false],
    ["whitespace content draws nothing", "content", "   ", false],
    ["null content draws nothing", "content", null, false],
    ["blank children draw nothing", "children", "", false],
    ["null children draw nothing", "children", null, false],
    ["number content draws", "content", 0, true],
  ])("%s", async (_name, which, value, drawn) => {
    const { container } = mount(() =>
      which === "content"
        ? <Tooltip content={value as never} defaultOpen><button>B</button></Tooltip>
        : <Tooltip content="Tip" defaultOpen>{value as never}</Tooltip>);
    await settle();
    expect(tip() === null).toBe(!drawn);
    if (!drawn) expect(container.querySelector(".ds-tooltip-trigger")).toBeNull();
    else expect(tip()!.textContent).toBe("0");
  });
  it("the bubble is border-box at its declared 260px, capped at the viewport", () => {
    const css = readFileSync("packages/core/src/components/Tooltip.css", "utf8");
    expect(css).toMatch(/\.ds-tooltip \{[^}]*box-sizing: border-box[^}]*max-width: min\(260px, calc\(100vw - 2 \* var\(--ds-space-2\)\)\)/);
    expect(css).toMatch(/\.ds-tooltip-trigger \{ min-width: 0; max-width: 100%; \}/);
  });
});
