import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, painted, settle } from "./helpers";
import { Popover } from "../packages/core/src/components/Popover";
import { Modal } from "../packages/core/src/components/Modal";
import { DirectionProvider } from "../packages/core/src/components/Direction";

const pop = () => document.querySelector<HTMLElement>(".ds-popover");
const attrs = (el: Element) => Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]));
const closedTrigger = (cls: string) => ({ type: "button", class: cls, "aria-haspopup": "dialog", "aria-expanded": "false", "data-closed": "" });

// jsdom has no layout: a 400 × 300 viewport, and each test stubs the trigger's box (as in tests/floating.test.ts).
beforeEach(() => {
  Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 400 });
  Object.defineProperty(document.documentElement, "clientHeight", { configurable: true, value: 300 });
});
afterEach(() => {
  delete (document.documentElement as { clientWidth?: number }).clientWidth;
  delete (document.documentElement as { clientHeight?: number }).clientHeight;
});

describe("Popover", () => {
  it.each([
    ["no options", {}, "ltr", { trigger: "ds-popover__trigger", panel: "ds-popover", at: ["50px", "86px"], origin: "top left", side: null }],
    // "start" is the right side in rtl, the left side in ltr; the panel is 6px from the trigger.
    ["title, arrow, classes and start in rtl", { title: "Share link", arrow: true, class: "mine", triggerClass: "t", placement: "start" }, "rtl", { trigger: "t", panel: "ds-popover mine", at: ["136px", "65px"], origin: "left center", side: "right" }],
    ["arrow and start in ltr", { arrow: true, placement: "start" }, "ltr", { trigger: "ds-popover__trigger", panel: "ds-popover", at: ["44px", "65px"], origin: "right center", side: "left" }],
    // Degenerate values read as the defaults: an unknown placement is bottom-start, a blank triggerClass is the
    // default, a blank title draws no heading, and a non-boolean defaultOpen is closed.
    ["unknown placement", { placement: "diagonal" as never }, "ltr", { trigger: "ds-popover__trigger", panel: "ds-popover", at: ["50px", "86px"], origin: "top left", side: null }],
    ["blank triggerClass", { triggerClass: "  " }, "ltr", { trigger: "ds-popover__trigger", panel: "ds-popover", at: ["50px", "86px"], origin: "top left", side: null }],
    ["blank title", { title: "   " }, "ltr", { trigger: "ds-popover__trigger", panel: "ds-popover", at: ["50px", "86px"], origin: "top left", side: null }],
    ["non-boolean defaultOpen", { defaultOpen: "yes" as never }, "ltr", { trigger: "ds-popover__trigger", panel: "ds-popover", at: ["50px", "86px"], origin: "top left", side: null }],
  ] as const)("%s: a click opens a non-modal dialog by the trigger, focus on its first control", async (_, options, direction, want) => {
    const { container, user } = mount(() => <DirectionProvider direction={direction}><Popover trigger="Open" {...options}>Body</Popover></DirectionProvider>);
    const t = container.querySelector("button")!;
    t.getBoundingClientRect = () => new DOMRect(50, 50, 80, 30);
    expect(t.textContent).toBe("Open");
    expect(attrs(t)).toEqual(closedTrigger(want.trigger));
    expect(pop()).toBeNull();
    await user.click(t); await settle(); await painted();
    const p = pop()!, close = p.querySelector(".ds-popover__close")!, title = p.querySelector(".ds-popover__title");
    expect(attrs(t)).toEqual({ type: "button", class: want.trigger, "aria-haspopup": "dialog", "aria-expanded": "true", "aria-controls": p.id, "data-expanded": "" });
    expect([p.className, p.getAttribute("role"), p.getAttribute("tabindex"), p.getAttribute("dir"), p.hasAttribute("data-expanded")]).toEqual([want.panel, "dialog", "-1", direction, true]);
    expect(p.parentElement).toBe(document.body);
    expect([p.style.position, p.style.left, p.style.top, p.style.getPropertyValue("--ds-floating-transform-origin")]).toEqual(["fixed", ...want.at, want.origin]);
    expect(p.querySelector(".ds-popover__body")!.textContent).toBe("Body");
    if (typeof (options as { title?: unknown }).title === "string" && (options as { title: string }).title.trim()) {
      expect([title!.tagName, title!.textContent, p.getAttribute("aria-labelledby")]).toEqual(["H2", (options as { title: string }).title, title!.id]);
    } else {
      expect([title, p.getAttribute("aria-labelledby"), p.getAttribute("aria-label")]).toEqual([null, null, null]);
    }
    const arrow = p.querySelector(".ds-popover__arrow");
    expect(arrow && [arrow.getAttribute("aria-hidden"), arrow.getAttribute("data-side")]).toEqual(want.side && ["true", want.side]);
    // The close button comes last and is the first control here, so it takes focus.
    expect([close.tagName, close.getAttribute("type"), close.getAttribute("aria-label"), p.lastElementChild]).toEqual(["BUTTON", "button", "Close", close]);
    expect(document.activeElement).toBe(close);
    // Not modal: the page stays readable and scrollable.
    expect([container.closest("[aria-hidden]"), document.documentElement.style.overflow]).toEqual([null, ""]);
  });

  it.each([
    ["a second click on the trigger", "click", true, false, "trigger"],
    ["the close button", "Enter", false, false, "trigger"],
    ["Escape", "defaultOpen", false, false, "trigger"],
    ["a press outside", "Space", true, false, "trigger"],
    ["focus moving out (Shift+Tab)", "click", true, false, "After"],
    ["Escape inside a Modal, which stays open", "click", true, true, "trigger"],
  ] as const)("closes on %s; focus goes back to the trigger unless it moved on", async (how, open, handler, inModal, focus) => {
    const fn = vi.fn();
    const popover = () => <Popover trigger="Open" defaultOpen={open === "defaultOpen"} onOpenChange={handler ? fn : undefined}><input aria-label="Name" /></Popover>;
    const { user } = mount(() => <>{inModal ? <Modal defaultOpen title="Settings">{popover()}</Modal> : popover()}<button>After</button></>);
    const t = document.querySelector<HTMLElement>(".ds-popover__trigger")!;
    if (open === "click") await user.click(t);
    if (open === "Enter" || open === "Space") { await user.tab(); expect(document.activeElement).toBe(t); await user.keyboard(open === "Enter" ? "{Enter}" : " "); }
    await settle(); await painted();
    const p = pop()!;
    expect(t.getAttribute("aria-expanded")).toBe("true");
    // Portaled into the dialog that holds the trigger, else <body>.
    expect(p.parentElement).toBe(inModal ? document.querySelector('.ds-modal[role="dialog"]') : document.body);
    expect(document.activeElement).toBe(p.querySelector("input"));
    if (how === "a second click on the trigger") await user.click(t);
    if (how === "the close button") await user.click(p.querySelector(".ds-popover__close")!);
    if (how.startsWith("Escape")) await user.keyboard("{Escape}");
    if (how === "a press outside") await user.click(document.body);
    if (how.startsWith("focus")) await user.tab({ shift: true });
    await settle(); await settle();
    expect(pop()).toBeNull();
    expect(attrs(t)).toEqual(closedTrigger("ds-popover__trigger"));
    expect(fn.mock.calls).toEqual(!handler ? [] : open === "defaultOpen" ? [[false]] : [[true], [false]]);
    expect(document.activeElement).toBe(focus === "trigger" ? t : [...document.querySelectorAll("button")].find((b) => b.textContent === focus));
    expect(document.querySelector('[role="dialog"]')).toBe(inModal ? document.querySelector(".ds-modal") : null);
  });

  it("controlled: open follows the prop; the trigger and the close button only report the change", async () => {
    const [o, setO] = createSignal(false);
    const fn = vi.fn();
    const { container, user } = mount(() => <Popover open={o()} onOpenChange={fn} trigger="Open">B</Popover>);
    const t = container.querySelector("button")!;
    expect(pop()).toBeNull();
    await user.click(t); await settle();
    expect([fn.mock.calls, pop(), t.getAttribute("aria-expanded")]).toEqual([[[true]], null, "false"]);
    setO(true); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    await user.click(pop()!.querySelector(".ds-popover__close")!); await settle();
    expect(fn.mock.calls).toEqual([[true], [false]]);
    expect(pop()).not.toBeNull();
    setO(false); await settle();
    expect(pop()).toBeNull();
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
