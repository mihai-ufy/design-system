import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { Modal } from "../src/components/Modal";
import { Drawer } from "../src/components/Drawer";
import { AlertDialog } from "../src/components/AlertDialog";

const dlg = () => document.querySelector('[role="dialog"]') as HTMLElement | null;

describe("Modal", () => {
  it("is closed by default and opens via trigger", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <Modal trigger={<button>Open</button>} title="T" onOpenChange={fn} />);
    expect(dlg()).toBeNull();
    await user.click(document.querySelector("button")!); await settle();
    expect(dlg()).not.toBeNull();
    expect(fn).toHaveBeenCalledWith(true);
  });
  it("renders no trigger wrapper without trigger", () => {
    const { container } = mount(() => <Modal title="T" />);
    expect(container.querySelector(".ds-modal__trigger")).toBeNull();
  });
  it("trigger wrapper has class", () => {
    const { container } = mount(() => <Modal trigger={<button>Open</button>} title="T" />);
    expect(container.querySelector(".ds-modal__trigger")).not.toBeNull();
  });
  it("labels dialog by title and description", async () => {
    mount(() => <Modal defaultOpen title="My title" description="My desc" />);
    await settle();
    const d = dlg()!;
    const t = document.querySelector(".ds-modal__title")!;
    const desc = document.querySelector(".ds-modal__description")!;
    expect(t.textContent).toBe("My title");
    expect(d.getAttribute("aria-labelledby")).toBe(t.id);
    expect(d.getAttribute("aria-describedby")).toBe(desc.id);
    expect(document.querySelector(".ds-modal__overlay")).not.toBeNull();
    expect(document.querySelector(".ds-modal__positioner")).not.toBeNull();
    expect(document.querySelector(".ds-modal__header")).not.toBeNull();
  });
  it("omits optional parts when absent", async () => {
    mount(() => <Modal defaultOpen title="x" />);
    await settle();
    expect(document.querySelector(".ds-modal__description")).toBeNull();
    expect(document.querySelector(".ds-modal__body")).toBeNull();
    expect(document.querySelector(".ds-modal__actions")).toBeNull();
  });
  it("renders body and actions", async () => {
    mount(() => <Modal defaultOpen title="x" actions={<button>Save</button>}><p>Body</p></Modal>);
    await settle();
    expect(document.querySelector(".ds-modal__body")!.textContent).toBe("Body");
    expect(document.querySelector(".ds-modal__actions")!.textContent).toBe("Save");
  });
  it("size defaults to md and applies sm/lg", async () => {
    mount(() => <Modal defaultOpen title="x" />);
    await settle();
    expect(dlg()!.className).toContain("ds-modal--md");
    expect(dlg()!.className).not.toContain("ds-modal--lg");
  });
  it("size lg applies", async () => {
    mount(() => <Modal defaultOpen title="x" size="lg" />);
    await settle();
    expect(dlg()!.className).toContain("ds-modal--lg");
    expect(dlg()!.className).not.toContain("ds-modal--md");
  });
  it("size sm applies", async () => {
    mount(() => <Modal defaultOpen title="x" size="sm" />);
    await settle();
    expect(dlg()!.className).toContain("ds-modal--sm");
  });
  it("close button closes with aria-label", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <Modal defaultOpen title="x" onOpenChange={fn} />);
    await settle();
    const c = document.querySelector(".ds-modal__close")!;
    expect(c.getAttribute("aria-label")).toBe("Close");
    await user.click(c); await settle();
    expect(fn).toHaveBeenCalledWith(false);
    expect(dlg()).toBeNull();
  });
  it("showClose=false hides the close button", async () => {
    mount(() => <Modal defaultOpen title="x" showClose={false} />);
    await settle();
    expect(document.querySelector(".ds-modal__close")).toBeNull();
  });
  it("Escape closes", async () => {
    const { user } = mount(() => <Modal defaultOpen title="x" />);
    await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(dlg()).toBeNull();
  });
  it("moves focus into dialog on open", async () => {
    const { user } = mount(() => <Modal trigger={<button>Open</button>} title="x"><button>Inner</button></Modal>);
    await user.click(document.querySelector("button")!); await settle(); await new Promise((r) => setTimeout(r, 50));
    expect(dlg()!.contains(document.activeElement)).toBe(true);
  });
  it("controlled open prop", async () => {
    const [o, setO] = createSignal(false);
    const fn = vi.fn();
    const { user } = mount(() => <Modal open={o()} onOpenChange={fn} title="x" />);
    expect(dlg()).toBeNull();
    setO(true); await settle();
    expect(dlg()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(fn).toHaveBeenCalledWith(false);
    expect(dlg()).not.toBeNull(); // parent did not update
    setO(false); await settle();
    expect(dlg()).toBeNull();
  });
  it("keeps role=dialog next to an AlertDialog (Modal and Drawer)", async () => {
    // Kobalte's AlertDialog sets role="alertdialog" on the shared Dialog content; it used to leak into other dialogs.
    const { user } = mount(() => <>
      <Modal trigger={<button>Modal</button>} title="M" />
      <Drawer trigger={<button>Drawer</button>} title="D" />
      <AlertDialog trigger={<button>Alert</button>} title="A" />
    </>);
    await user.click(document.querySelector(".ds-modal__trigger button")!); await settle();
    expect(document.querySelector(".ds-modal")!.getAttribute("role")).toBe("dialog");
    await user.keyboard("{Escape}"); await settle();
    await user.click([...document.querySelectorAll("button")].find((b) => b.textContent === "Drawer")!); await settle();
    expect(document.querySelector(".ds-drawer")!.getAttribute("role")).toBe("dialog");
  });
});
