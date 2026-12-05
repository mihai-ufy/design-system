import { Modal } from "../src/components/Modal";
import { describe, it, expect, vi, afterEach } from "vitest";
import { mount, settle } from "./helpers";
import { Toaster, toast } from "../src/components/Toast";

const toasts = () => Array.from(document.querySelectorAll(".ds-toast")) as HTMLElement[];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

afterEach(() => { toast.clear(); });

describe("Toast", () => {
  it("renders region with class and custom class", async () => {
    mount(() => <Toaster class="extra" />);
    await settle();
    const r = document.querySelector(".ds-toast-region")!;
    expect(r.className).toContain("extra");
    expect(r.getAttribute("aria-label")).toMatch(/notifications/i);
    expect(r.querySelector(".ds-toast-list")).not.toBeNull();
  });
  it("string shorthand shows a title", async () => {
    mount(() => <Toaster />);
    toast.show("Saved"); await settle();
    expect(toasts().length).toBe(1);
    expect(toasts()[0].querySelector(".ds-toast__title")!.textContent).toBe("Saved");
    expect(toasts()[0].querySelector(".ds-toast__description")).toBeNull();
  });
  it("default type class, role and body", async () => {
    mount(() => <Toaster />);
    toast.show({ title: "T", description: "D" }); await settle();
    const t = toasts()[0];
    expect(t.className).toContain("ds-toast--default");
    expect(t.getAttribute("role")).toBe("status");
    expect(t.querySelector(".ds-toast__description")!.textContent).toBe("D");
    expect(t.querySelector(".ds-toast__body")).not.toBeNull();
  });
  it("title omitted when not given", async () => {
    mount(() => <Toaster />);
    toast.show({ description: "only" }); await settle();
    expect(toasts()[0].querySelector(".ds-toast__title")).toBeNull();
  });
  it.each(["success", "error", "info"] as const)("toast.%s sets type class (string and object)", async (type) => {
    mount(() => <Toaster />);
    toast[type]("Msg"); toast[type]({ title: "Obj" }); await settle();
    expect(toasts().length).toBe(2);
    for (const t of toasts()) expect(t.className).toContain(`ds-toast--${type}`);
    expect(toasts().map((t) => t.querySelector(".ds-toast__title")!.textContent).sort()).toEqual(["Msg", "Obj"]);
  });
  it("show returns a numeric id and dismiss removes it", async () => {
    mount(() => <Toaster />);
    const id = toast.show("x"); await settle();
    expect(typeof id).toBe("number");
    toast.dismiss(id); await settle(); await wait(50); await settle();
    expect(toasts().length).toBe(0);
  });
  it("clear removes all", async () => {
    mount(() => <Toaster />);
    toast.show("a"); toast.show("b"); await settle();
    expect(toasts().length).toBe(2);
    toast.clear(); await settle(); await wait(50); await settle();
    expect(toasts().length).toBe(0);
  });
  it("close button dismisses and has aria-label", async () => {
    const { user } = mount(() => <Toaster />);
    toast.show("x"); await settle();
    const c = document.querySelector(".ds-toast__close")!;
    expect(c.getAttribute("aria-label")).toBe("Dismiss");
    await user.click(c); await settle(); await wait(50); await settle();
    expect(toasts().length).toBe(0);
  });
  it("action button calls onAction and dismisses", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <Toaster />);
    toast.show({ title: "x", action: "Undo", onAction: fn }); await settle();
    const b = document.querySelector(".ds-toast__action") as HTMLButtonElement;
    expect(b.textContent).toBe("Undo");
    expect(b.type).toBe("button");
    await user.click(b); await settle(); await wait(50); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(toasts().length).toBe(0);
  });
  it("action without onAction still dismisses; no action -> no button", async () => {
    const { user } = mount(() => <Toaster />);
    toast.show({ title: "x", action: "OK" }); await settle();
    await user.click(document.querySelector(".ds-toast__action")!); await settle(); await wait(50); await settle();
    expect(toasts().length).toBe(0);
    toast.show("y"); await settle();
    expect(document.querySelector(".ds-toast__action")).toBeNull();
  });
  it("auto-dismisses after duration", async () => {
    mount(() => <Toaster />);
    toast.show({ title: "x", duration: 100 }); await settle();
    expect(toasts().length).toBe(1);
    await wait(300); await settle(); await wait(50); await settle();
    expect(toasts().length).toBe(0);
  });
  it("limits visible toasts to 5", async () => {
    mount(() => <Toaster />);
    for (let i = 0; i < 7; i++) toast.show(`t${i}`);
    await settle();
    expect(toasts().length).toBe(5);
  });
  it("region class is exactly base when no custom class", async () => {
    mount(() => <Toaster />);
    await settle();
    expect(document.querySelector(".ds-toast-region")!.className.trim()).toBe("ds-toast-region");
  });
});

describe("Toast behaviour", () => {
  const list = () => document.querySelector(".ds-toast-list") as HTMLElement;
  const titles = () => toasts().map((t) => t.querySelector(".ds-toast__title")!.textContent);
  const gone = async () => { await settle(); await wait(50); await settle(); };
  const ptr = (el: Element, type: string, clientX: number, pointerType = "mouse") =>
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, clientY: 0, button: 0, pointerId: 1, pointerType }));

  it("region, list and toast semantics", async () => {
    mount(() => <Toaster />);
    toast.show({ title: "T", description: "D" }); toast.show({ description: "only" }); await settle();
    const r = document.querySelector(".ds-toast-region")!;
    expect(r.getAttribute("role")).toBe("region");
    expect(r.getAttribute("tabindex")).toBe("-1");
    expect(r.getAttribute("aria-label")).toBe("Notifications (alt+T)");
    expect(list().tagName).toBe("OL");
    expect(list().getAttribute("tabindex")).toBe("-1");
    const [t, u] = toasts();
    expect(t.tagName).toBe("LI");
    expect(t.getAttribute("aria-live")).toBe("assertive");
    expect(t.getAttribute("aria-atomic")).toBe("true");
    expect(t.getAttribute("tabindex")).toBe("0");
    expect(t.hasAttribute("data-opened")).toBe(true);
    expect(t.hasAttribute("data-closed")).toBe(false);
    expect(document.getElementById(t.getAttribute("aria-labelledby")!)!.textContent).toBe("T");
    expect(document.getElementById(t.getAttribute("aria-describedby")!)!.textContent).toBe("D");
    expect(u.hasAttribute("aria-labelledby")).toBe(false);
    expect(document.getElementById(u.getAttribute("aria-describedby")!)!.textContent).toBe("only");
    expect((document.querySelector(".ds-toast__close") as HTMLButtonElement).type).toBe("button");
  });
  it("region lets clicks through only while empty", async () => {
    mount(() => <Toaster />);
    await settle();
    const r = document.querySelector(".ds-toast-region") as HTMLElement;
    expect(r.style.pointerEvents).toBe("none");
    toast.show("x"); await settle();
    expect(r.style.pointerEvents).toBe("auto");
  });
  it("toasts shown before the Toaster mounts appear once it does", async () => {
    toast.show("early");
    mount(() => <Toaster />); await settle();
    expect(titles()).toEqual(["early"]);
  });
  it("queues past the limit and shows the next as visible ones go", async () => {
    mount(() => <Toaster />);
    const ids = Array.from({ length: 7 }, (_, i) => toast.show(`t${i}`)); await settle();
    expect(titles()).toEqual(["t0", "t1", "t2", "t3", "t4"]);
    toast.dismiss(ids[0]); toast.dismiss(ids[1]); await gone();
    expect(titles()).toEqual(["t2", "t3", "t4", "t5", "t6"]);
  });
  it("dismissing a queued toast drops it without showing it", async () => {
    mount(() => <Toaster />);
    const ids = Array.from({ length: 6 }, (_, i) => toast.show(`t${i}`)); await settle();
    toast.dismiss(ids[5]); toast.dismiss(ids[0]); await gone();
    expect(titles()).toEqual(["t1", "t2", "t3", "t4"]);
  });
  it("dismiss and clear work without a Toaster", async () => {
    const id = toast.show("a"); toast.show("b");
    toast.dismiss(id);
    mount(() => <Toaster />); await settle();
    expect(titles()).toEqual(["b"]);
    toast.clear(); toast.show("c"); await settle();
    expect(titles()).toEqual(["c"]);
  });
  it("pauses the timer while the pointer is over the list", async () => {
    mount(() => <Toaster />);
    toast.show({ title: "x", duration: 100 }); await settle();
    ptr(toasts()[0], "pointermove", 0); await settle();
    await wait(200); await settle();
    expect(toasts().length).toBe(1);
    list().dispatchEvent(new PointerEvent("pointerleave")); await settle();
    await wait(200); await gone();
    expect(toasts().length).toBe(0);
  });
  it("pauses while focus is inside and resumes the remaining time when it leaves", async () => {
    const { container } = mount(() => <><button id="out">out</button><Toaster /></>);
    toast.show({ title: "x", duration: 300 }); await settle();
    await wait(200);
    (document.querySelector(".ds-toast__close") as HTMLElement).focus(); await settle();
    await wait(200); await settle();
    expect(toasts().length).toBe(1);
    (container.querySelector("#out") as HTMLElement).focus(); await settle();
    await wait(40); await settle();
    expect(toasts().length).toBe(1); // ~100ms were left, not the full 300ms
    await wait(60); await gone();
    expect(toasts().length).toBe(0);
  });
  it("pauses while the window is in the background", async () => {
    mount(() => <Toaster />);
    toast.show({ title: "x", duration: 100 }); await settle();
    window.dispatchEvent(new Event("blur")); await settle();
    await wait(200); await settle();
    expect(toasts().length).toBe(1);
    window.dispatchEvent(new Event("focus")); await settle();
    await wait(200); await gone();
    expect(toasts().length).toBe(0);
  });
  it("a non-finite duration never auto-dismisses", async () => {
    mount(() => <Toaster />);
    toast.show({ title: "x", duration: Infinity }); await settle();
    await wait(50); await settle();
    expect(toasts().length).toBe(1);
  });
  it("Alt+T moves focus to the toast list", async () => {
    const { user } = mount(() => <Toaster />);
    toast.show("x"); await settle();
    await user.keyboard("{Alt>}t{/Alt}");
    expect(document.activeElement).toBe(list());
    expect(document.querySelector(".ds-toast-region")!.contains(document.activeElement)).toBe(true);
  });
  it("Escape on a focused toast dismisses it", async () => {
    const { user } = mount(() => <Toaster />);
    toast.show("a"); toast.show("b"); await settle();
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
  it("swipe past the threshold dismisses, with swipe state and offsets", async () => {
    mount(() => <Toaster />);
    toast.show("x"); await settle();
    const t = toasts()[0];
    ptr(t, "pointerdown", 0);
    ptr(t, "pointermove", 10);
    expect(t.dataset.swipe).toBe("start");
    ptr(t, "pointermove", 80);
    expect(t.dataset.swipe).toBe("move");
    expect(t.style.getPropertyValue("--ds-toast-swipe-move-x")).toBe("80px");
    ptr(t, "pointerup", 80);
    expect(t.dataset.swipe).toBe("end");
    expect(t.style.getPropertyValue("--ds-toast-swipe-move-x")).toBe("");
    expect(t.style.getPropertyValue("--ds-toast-swipe-end-x")).toBe("80px");
    await gone();
    expect(toasts().length).toBe(0);
  });
  it("a short swipe cancels; a swipe the other way does not start", async () => {
    mount(() => <Toaster />);
    toast.show("x"); await settle();
    const t = toasts()[0];
    ptr(t, "pointerdown", 100); ptr(t, "pointermove", 110); ptr(t, "pointermove", 130); ptr(t, "pointerup", 130);
    expect(t.dataset.swipe).toBe("cancel");
    expect(t.style.getPropertyValue("--ds-toast-swipe-move-x")).toBe("");
    ptr(t, "pointerdown", 100); ptr(t, "pointermove", 20); ptr(t, "pointermove", 200); ptr(t, "pointerup", 200);
    expect(t.dataset.swipe).toBe("cancel");
    await gone();
    expect(toasts().length).toBe(1);
  });
  it("swipes left in rtl", async () => {
    document.documentElement.dir = "rtl";
    try {
      mount(() => <Toaster />);
      toast.show("x"); await settle();
      expect(document.querySelector(".ds-toast-region")!.getAttribute("dir")).toBe("rtl");
      const t = toasts()[0];
      ptr(t, "pointerdown", 100); ptr(t, "pointermove", 160); ptr(t, "pointerup", 160);
      expect(t.dataset.swipe).toBeUndefined();
      ptr(t, "pointerdown", 100); ptr(t, "pointermove", 90); ptr(t, "pointermove", 20); ptr(t, "pointerup", 20);
      expect(t.dataset.swipe).toBe("end");
      expect(t.style.getPropertyValue("--ds-toast-swipe-end-x")).toBe("-80px");
      await gone();
      expect(toasts().length).toBe(0);
    } finally { document.documentElement.dir = ""; }
  });
  it("a swipe that starts on the action button does not press it", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <Toaster />);
    toast.show({ title: "x", action: "Undo", onAction: fn }); await settle();
    const b = document.querySelector(".ds-toast__action")!;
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
