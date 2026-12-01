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
