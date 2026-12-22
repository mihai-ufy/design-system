import { Modal } from "../packages/core/src/components/Modal";
import { describe, it, expect, vi, afterEach } from "vitest";
import { mount, settle } from "./helpers";
import { Toaster, toast } from "../packages/core/src/components/Toast";

const toasts = () => Array.from(document.querySelectorAll(".ds-toast")) as HTMLElement[];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

afterEach(() => { toast.clear(); });

describe("Toast", () => {
  const list = () => document.querySelector(".ds-toast-list") as HTMLElement;
  const titles = () => toasts().map((t) => t.querySelector(".ds-toast__title")!.textContent);
  const gone = async () => { await settle(); await wait(50); await settle(); };
  const ptr = (el: Element, type: string, clientX: number, pointerType = "mouse") =>
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, clientY: 0, button: 0, pointerId: 1, pointerType }));

  it("region, list and toast semantics and content", async () => {
    mount(() => <Toaster />);
    toast.show({ title: "T", description: "D" }); toast.show({ description: "only" }); toast.show("Saved"); await settle();
    const r = document.querySelector(".ds-toast-region")!;
    expect(r.className.trim()).toBe("ds-toast-region");
    expect(r.getAttribute("role")).toBe("region");
    expect(r.getAttribute("tabindex")).toBe("-1");
    expect(r.getAttribute("aria-label")).toBe("Notifications (alt+T)");
    expect(list().tagName).toBe("OL");
    expect(list().getAttribute("tabindex")).toBe("-1");
    expect(toasts().length).toBe(3);
    const [t, u, v] = toasts();
    expect(t.tagName).toBe("LI");
    expect(t.getAttribute("role")).toBe("status");
    expect(t.className).toContain("ds-toast--default");
    expect(t.getAttribute("aria-live")).toBe("assertive");
    expect(t.getAttribute("aria-atomic")).toBe("true");
    expect(t.getAttribute("tabindex")).toBe("0");
    expect(t.hasAttribute("data-opened")).toBe(true);
    expect(t.hasAttribute("data-closed")).toBe(false);
    expect(t.querySelector(".ds-toast__body")).not.toBeNull();
    expect(t.querySelector(".ds-toast__description")!.textContent).toBe("D");
    expect(document.getElementById(t.getAttribute("aria-labelledby")!)!.textContent).toBe("T");
    expect(document.getElementById(t.getAttribute("aria-describedby")!)!.textContent).toBe("D");
    expect(u.hasAttribute("aria-labelledby")).toBe(false);
    expect(u.querySelector(".ds-toast__title")).toBeNull();
    expect(document.getElementById(u.getAttribute("aria-describedby")!)!.textContent).toBe("only");
    // A string is the title.
    expect(v.querySelector(".ds-toast__title")!.textContent).toBe("Saved");
    expect(v.querySelector(".ds-toast__description")).toBeNull();
    expect((document.querySelector(".ds-toast__close") as HTMLButtonElement).type).toBe("button");
  });
  it("region takes a custom class and lets clicks through only while empty", async () => {
    mount(() => <Toaster class="extra" />);
    await settle();
    const r = document.querySelector(".ds-toast-region") as HTMLElement;
    expect(r.className).toContain("extra");
    expect(r.style.pointerEvents).toBe("none");
    toast.show("x"); await settle();
    expect(r.style.pointerEvents).toBe("auto");
  });
  it.each(["success", "error", "info", "warning"] as const)("toast.%s sets type class (string and object)", async (type) => {
    mount(() => <Toaster />);
    toast[type]("Msg"); toast[type]({ title: "Obj" }); await settle();
    expect(toasts().length).toBe(2);
    for (const t of toasts()) expect(t.className).toContain(`ds-toast--${type}`);
    expect(titles().sort()).toEqual(["Msg", "Obj"]);
  });
  it("toasts shown before a Toaster mounts appear once it does; dismiss works before, clear after", async () => {
    const id = toast.show("a"); toast.show("b");
    toast.dismiss(id);
    mount(() => <Toaster />); await settle();
    expect(titles()).toEqual(["b"]);
    toast.clear(); toast.show("c"); await settle();
    expect(titles()).toEqual(["c"]);
  });
  it("shows five, queues the rest, and drops a dismissed queued toast without showing it", async () => {
    mount(() => <Toaster />);
    const ids = Array.from({ length: 8 }, (_, i) => toast.show(`t${i}`)); await settle();
    expect(typeof ids[0]).toBe("number");
    expect(titles()).toEqual(["t0", "t1", "t2", "t3", "t4"]);
    toast.dismiss(ids[5]); toast.dismiss(ids[0]); toast.dismiss(ids[1]); await gone();
    expect(titles()).toEqual(["t2", "t3", "t4", "t6", "t7"]);
  });
  // [duration, mounted right away, left after 300ms]: a zero or negative delay dismisses before the first settle.
  it.each([[100, 1, 0], [0, 0, 0], [-100, 0, 0], [NaN, 1, 1], [Infinity, 1, 1]])("duration %s mounts %i and leaves %i after 300ms", async (duration, mounted, left) => {
    mount(() => <Toaster />);
    toast.show({ title: "x", duration }); await settle();
    expect(toasts().length).toBe(mounted);
    await wait(300); await gone();
    expect(toasts().length).toBe(left);
  });
  it.each([
    ["the pointer is over the list", () => ptr(toasts()[0], "pointermove", 0), () => list().dispatchEvent(new PointerEvent("pointerleave"))],
    ["focus is inside", () => (document.querySelector(".ds-toast__close") as HTMLElement).focus(), () => (document.querySelector("#out") as HTMLElement).focus()],
    ["the window is in the background", () => window.dispatchEvent(new Event("blur")), () => window.dispatchEvent(new Event("focus"))],
  ])("pauses every timer while %s and resumes the remaining time", async (_, pause, resume) => {
    mount(() => <><button id="out">out</button><Toaster /></>);
    toast.show({ title: "x", duration: 300 }); toast.show({ title: "y", duration: 300 }); await settle();
    await wait(150);
    pause(); await settle();
    await wait(200); await settle();
    expect(toasts().length).toBe(2);
    resume(); await settle();
    await wait(40); await settle();
    expect(toasts().length).toBe(2);
    // ~150ms were left: gone well before the full 300ms would have run again.
    await wait(160); await gone();
    expect(toasts().length).toBe(0);
  });
  it("Alt+T moves focus to the toast list; Escape on a focused toast dismisses it", async () => {
    const { user } = mount(() => <Toaster />);
    toast.show("a"); toast.show("b"); await settle();
    await user.keyboard("{Alt>}t{/Alt}");
    expect(document.activeElement).toBe(list());
    expect(document.querySelector(".ds-toast-region")!.contains(document.activeElement)).toBe(true);
    toasts()[0].focus();
    await user.keyboard("{Escape}"); await gone();
    expect(titles()).toEqual(["b"]);
  });
  it("stays mounted, closed, until its exit animation ends", async () => {
    const style = document.createElement("style");
    style.textContent = ".ds-toast[data-closed] { animation-name: ds-toast-out; animation-duration: 100ms; }";
    document.head.append(style);
    try {
      mount(() => <Toaster />);
      const id = toast.show("x"); await settle();
      const t = toasts()[0];
      toast.dismiss(id); await gone();
      expect(t.isConnected).toBe(true);
      expect(t.hasAttribute("data-closed")).toBe(true);
      expect(t.hasAttribute("data-opened")).toBe(false);
      t.dispatchEvent(Object.assign(new Event("animationend"), { animationName: "ds-toast-out" })); await settle();
      expect(t.isConnected).toBe(false);
    } finally { style.remove(); }
  });
  it.each([["ltr", 1], ["rtl", -1]] as const)("%s: a swipe the other way does not start, a short one cancels, one past the threshold dismisses", async (dir, s) => {
    document.documentElement.dir = dir === "rtl" ? "rtl" : "";
    try {
      mount(() => <Toaster />);
      toast.show("x"); await settle();
      expect(document.querySelector(".ds-toast-region")!.getAttribute("dir")).toBe(dir);
      const t = toasts()[0];
      // Distance from 100 in the reading direction (right, left in rtl).
      const at = (d: number) => 100 + s * d;
      ptr(t, "pointerdown", at(0)); ptr(t, "pointermove", at(-80)); ptr(t, "pointermove", at(100)); ptr(t, "pointerup", at(100));
      expect(t.dataset.swipe).toBeUndefined();
      ptr(t, "pointerdown", at(0)); ptr(t, "pointermove", at(10)); ptr(t, "pointermove", at(30)); ptr(t, "pointerup", at(30));
      expect(t.dataset.swipe).toBe("cancel");
      expect(t.style.getPropertyValue("--ds-toast-swipe-move-x")).toBe("");
      await gone();
      expect(toasts().length).toBe(1);
      // A cancelled gesture (a vertical scroll taken over from the toast) drops the half-started swipe.
      ptr(t, "pointerdown", at(0)); ptr(t, "pointermove", at(10));
      expect(t.dataset.swipe).toBe("start");
      ptr(t, "pointercancel", at(10));
      expect(t.dataset.swipe).toBeUndefined();
      ptr(t, "pointermove", at(80));
      expect(t.dataset.swipe).toBeUndefined();
      ptr(t, "pointerdown", at(0));
      ptr(t, "pointermove", at(10));
      expect(t.dataset.swipe).toBe("start");
      ptr(t, "pointermove", at(80));
      expect(t.dataset.swipe).toBe("move");
      expect(t.style.getPropertyValue("--ds-toast-swipe-move-x")).toBe(`${s * 80}px`);
      ptr(t, "pointerup", at(80));
      expect(t.dataset.swipe).toBe("end");
      expect(t.style.getPropertyValue("--ds-toast-swipe-move-x")).toBe("");
      expect(t.style.getPropertyValue("--ds-toast-swipe-end-x")).toBe(`${s * 80}px`);
      await gone();
      expect(toasts().length).toBe(0);
    } finally { document.documentElement.dir = ""; }
  });
  it("the action button calls onAction and dismisses, but not at the end of a swipe that started on it", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <Toaster />);
    toast.show({ title: "x", action: "Undo", onAction: fn }); await settle();
    const b = document.querySelector(".ds-toast__action") as HTMLButtonElement;
    expect(b.textContent).toBe("Undo");
    expect(b.type).toBe("button");
    await user.pointer([
      { keys: "[MouseLeft>]", target: b, coords: { clientX: 0, clientY: 0 } },
      { target: b, coords: { clientX: 20, clientY: 0 } },
      { target: b, coords: { clientX: 30, clientY: 0 } },
      { keys: "[/MouseLeft]", target: b, coords: { clientX: 30, clientY: 0 } },
    ]);
    await gone();
    expect(fn).not.toHaveBeenCalled();
    expect(toasts().length).toBe(1);
    await user.click(b); await gone();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(toasts().length).toBe(0);
  });
  it("the close button (Dismiss) and an action without onAction dismiss; no action, no action button", async () => {
    const { user } = mount(() => <Toaster />);
    toast.show({ title: "a", action: "OK" }); toast.show("b"); await settle();
    const [a, b] = toasts();
    expect(b.querySelector(".ds-toast__action")).toBeNull();
    await user.click(a.querySelector(".ds-toast__action")!); await gone();
    expect(titles()).toEqual(["b"]);
    const close = b.querySelector(".ds-toast__close")!;
    expect(close.getAttribute("aria-label")).toBe("Dismiss");
    await user.click(close); await gone();
    expect(toasts().length).toBe(0);
  });
});

describe("Toaster next to an open Modal", () => {
  it("stays visible to screen readers, and pressing a toast leaves the dialog open", async () => {
    const { user } = mount(() => <><Toaster /><Modal defaultOpen title="Edit" /></>);
    await settle();
    toast.show("Saved"); await settle();
    const region = document.querySelector(".ds-toast-region")!;
    for (let el: Element | null = region; el; el = el.parentElement) expect(el.getAttribute("aria-hidden")).toBeNull();
    await user.click(document.querySelector(".ds-toast__close")!); await settle();
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  });
});
