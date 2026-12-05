import { describe, it, expect, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { mount, settle } from "./helpers";
import { Modal } from "../src/components/Modal";
import { Drawer } from "../src/components/Drawer";
import { AlertDialog } from "../src/components/AlertDialog";
import { Button } from "../src/components/Button";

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
  it("reserves header room for the close button only when it is shown", async () => {
    const [show, setShow] = createSignal(true);
    mount(() => <Modal defaultOpen title="A title long enough to reach the corner" showClose={show()} />);
    await settle();
    const header = () => document.querySelector(".ds-modal__header")!;
    expect(header().classList.contains("ds-modal__header--closable")).toBe(true);
    setShow(false); await settle();
    expect(header().classList.contains("ds-modal__header--closable")).toBe(false);
  });
  it("Escape closes", async () => {
    const { user } = mount(() => <Modal defaultOpen title="x" />);
    await settle();
    await user.keyboard("{Escape}"); await settle();
    expect(dlg()).toBeNull();
  });
  it("moves focus into dialog on open", async () => {
    const { user } = mount(() => <Modal trigger={<button>Open</button>} title="x"><button>Inner</button></Modal>);
    await user.click(document.querySelector("button")!); await settle();
    await vi.waitFor(() => expect(dlg()!.contains(document.activeElement)).toBe(true));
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
    // AlertDialog's role="alertdialog" goes on content built from the same dialog primitive; it must not leak into other dialogs.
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
  it("a Button trigger is the only interactive element: one tab stop, no role=button wrapper", async () => {
    const { container, user } = mount(() => <><Modal trigger={<Button>Open</Button>} title="T" /><button>after</button></>);
    const open = [...container.querySelectorAll("button")].find((b) => b.textContent === "Open")!;
    expect(container.querySelectorAll('[role="button"]').length).toBe(0);
    await user.tab();
    expect(document.activeElement).toBe(open);
    await user.tab();
    expect(document.activeElement!.textContent).toBe("after");
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(document.body); // the wrapper is not a tab stop of its own
    await user.click(open); await settle();
    expect(dlg()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    await vi.waitFor(() => expect(document.activeElement).toBe(open));
  });
  it("a text trigger stays a keyboard-operable button", async () => {
    const { container, user } = mount(() => <Modal trigger="Open" title="T" />);
    const t = container.querySelector(".ds-modal__trigger")!;
    expect(t.tagName).toBe("BUTTON");
    await user.tab();
    expect(document.activeElement).toBe(t);
    await user.keyboard("{Enter}"); await settle();
    expect(dlg()).not.toBeNull();
  });
  it("onSubmit wraps body and actions in one form, so a submit button in actions submits the body's fields", async () => {
    const fn = vi.fn();
    const { user } = mount(() => (
      <Modal defaultOpen title="Rename" onSubmit={fn} actions={<Button type="submit">Save</Button>}>
        <input name="name" value="x" />
      </Modal>
    ));
    await settle();
    const save = [...dlg()!.querySelectorAll("button")].find((b) => b.textContent === "Save")!;
    const input = dlg()!.querySelector("input")!;
    expect(save.form).not.toBeNull();
    expect(save.form).toBe(input.form);
    await user.click(save); await settle();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.calls[0][0].defaultPrevented).toBe(true);
  });
  it("without onSubmit there is no form", async () => {
    mount(() => <Modal defaultOpen title="x" actions={<button>Save</button>}><p>Body</p></Modal>);
    await settle();
    expect(dlg()!.querySelector("form")).toBeNull();
  });
  it("focus returns to the Button on close even if clicking it did not focus it (Safari)", async () => {
    const { container, user } = mount(() => <Modal trigger={<Button>Open</Button>} title="T" />);
    const open = container.querySelector("button")!;
    open.click(); await settle(); // a programmatic click does not move focus
    expect(dlg()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    await vi.waitFor(() => expect(document.activeElement).toBe(open));
  });
  it("a press on the overlay gives focus back to the trigger, even after the press's mousedown blurred it", async () => {
    const { container } = mount(() => <Modal trigger={<Button>Open</Button>} title="T" />);
    const open = container.querySelector("button")!;
    open.click(); await settle();
    document.querySelector(".ds-modal__overlay")!.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    flush(); await Promise.resolve(); // within the press: closed, focus back on the trigger
    expect(document.activeElement).toBe(open);
    open.blur(); // what the press's mousedown on the (non-focusable) overlay then does in a browser
    await settle();
    expect(document.activeElement).toBe(open);
  });
  it("a control anywhere in the trigger keeps the wrapper presentational", () => {
    const { container } = mount(() => <Modal trigger={<>Rename <span><button>Open</button></span></>} title="T" />);
    expect(container.querySelectorAll('button, [role="button"]').length).toBe(1);
  });
  it("a non-interactive element trigger (e.g. an icon) is wrapped in a button", () => {
    const { container } = mount(() => <Modal trigger={<span>Open</span>} title="T" />);
    expect(container.querySelector(".ds-modal__trigger")!.tagName).toBe("BUTTON");
  });
  it("Modal takes a class for the dialog panel", async () => {
    mount(() => <Modal defaultOpen title="T" class="mine">x</Modal>);
    await settle();
    expect(document.querySelector('[role="dialog"]')!.classList.contains("mine")).toBe(true);
  });
});
