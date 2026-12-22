import { describe, it, expect, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Modal } from "../packages/core/src/components/Modal";
import { Drawer } from "../packages/core/src/components/Drawer";
import { AlertDialog } from "../packages/core/src/components/AlertDialog";
import { Button } from "../packages/core/src/components/Button";

const dlg = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
type User = ReturnType<typeof mount>["user"];

describe("Modal", () => {
  it("is closed by default; the trigger opens it and focus moves into it", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <Modal trigger={<button>Open</button>} title="T" onOpenChange={fn}><button>Inner</button></Modal>);
    expect(dlg()).toBeNull();
    await user.click(document.querySelector("button")!); await settle();
    expect(dlg()).not.toBeNull();
    expect(fn).toHaveBeenCalledWith(true);
    await vi.waitFor(() => expect(dlg()!.contains(document.activeElement)).toBe(true));
  });
  it("trigger wrapper has class; without a trigger there is no wrapper", () => {
    const { container } = mount(() => <><Modal title="A" /><Modal trigger={<button>Open</button>} title="B" /></>);
    expect([...container.querySelectorAll(".ds-modal__trigger")].map((t) => t.textContent)).toEqual(["Open"]);
  });
  it("labels dialog by title and description", async () => {
    useStyles("packages/core/src/components/Modal.css");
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
    expect(getComputedStyle(d).overflowWrap).toBe("break-word"); // a long unbreakable word breaks inside the panel instead of spilling past it
    expect(getComputedStyle(t).overflowWrap).toBe("break-word");
    expect(getComputedStyle(desc).overflowWrap).toBe("break-word");
  });
  it("omits optional parts when absent", async () => {
    mount(() => <Modal defaultOpen title="x" />);
    await settle();
    expect(document.querySelector(".ds-modal__description")).toBeNull();
    expect(document.querySelector(".ds-modal__body")).toBeNull();
    expect(document.querySelector(".ds-modal__actions")).toBeNull();
  });
  it("renders body and actions, and no form without onSubmit", async () => {
    mount(() => <Modal defaultOpen title="x" actions={<button>Save</button>}><p>Body</p></Modal>);
    await settle();
    expect(document.querySelector(".ds-modal__body")!.textContent).toBe("Body");
    expect(document.querySelector(".ds-modal__actions")!.textContent).toBe("Save");
    expect(dlg()!.querySelector("form")).toBeNull();
  });
  it.each([
    { size: undefined, is: "ds-modal--md", isNot: "ds-modal--lg" },
    { size: "lg", is: "ds-modal--lg", isNot: "ds-modal--md" },
    { size: "sm", is: "ds-modal--sm", isNot: "ds-modal--md" },
    { size: "xl", is: "ds-modal--md", isNot: "ds-modal--xl" },
    { size: "", is: "ds-modal--md", isNot: "ds-modal--lg" },
  ] as const)("size defaults to md and applies sm/lg: $is", async ({ size, is, isNot }) => {
    mount(() => <Modal defaultOpen title="x" size={size} />);
    await settle();
    expect(dlg()!.classList.contains(is)).toBe(true);
    expect(dlg()!.classList.contains(isNot)).toBe(false);
  });
  it.each([
    ["the close button (labelled Close)", (user: User) => {
      const c = document.querySelector(".ds-modal__close")!;
      expect(c.getAttribute("aria-label")).toBe("Close");
      return user.click(c);
    }],
    ["Escape", (user: User) => user.keyboard("{Escape}")],
  ])("%s closes it and reports onOpenChange(false)", async (_, close) => {
    const fn = vi.fn();
    const { user } = mount(() => <Modal defaultOpen title="x" onOpenChange={fn} />);
    await settle();
    await close(user); await settle();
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
  it.each([
    ["text", () => "Open"],
    ["a non-interactive element (e.g. an icon)", () => <span>Open</span>],
  ])("a trigger of %s is wrapped in a keyboard-operable button", async (_, trigger) => {
    const { container, user } = mount(() => <Modal trigger={trigger()} title="T" />);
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
  it("Modal takes a class for the dialog panel", async () => {
    mount(() => <Modal defaultOpen title="T" class="mine">x</Modal>);
    await settle();
    expect(document.querySelector('[role="dialog"]')!.classList.contains("mine")).toBe(true);
  });

  it.each([
    ["open as a string", () => <Modal open={"yes" as never} title="x" />, () => expect(dlg()).toBeNull()],
    ["defaultOpen as a string", () => <Modal defaultOpen={"true" as never} title="x" />, () => expect(dlg()).toBeNull()],
    ["a numeric class", () => <Modal defaultOpen title="x" class={123 as never} />, () => expect(dlg()!.className).toBe("ds-modal ds-modal--md")],
    ["a blank class", () => <Modal defaultOpen title="x" class="   " />, () => expect(dlg()!.className).toBe("ds-modal ds-modal--md")],
  ])("degenerate props sanitize: %s", async (_, render, check) => {
    mount(render); await settle(); check();
  });
  it("blank title, description, children and actions draw nothing", async () => {
    mount(() => <Modal defaultOpen title={"   "} description={"  "} actions={"  "}>{"  "}</Modal>);
    await settle();
    expect(document.querySelector(".ds-modal__header")).toBeNull();
    expect(document.querySelector(".ds-modal__title")).toBeNull();
    expect(document.querySelector(".ds-modal__description")).toBeNull();
    expect(document.querySelector(".ds-modal__body")).toBeNull();
    expect(document.querySelector(".ds-modal__actions")).toBeNull();
    expect(dlg()!.getAttribute("aria-labelledby")).toBeNull();
    expect(dlg()!.getAttribute("aria-describedby")).toBeNull();
  });
  it("blank description only: title still labels, no describedby", async () => {
    mount(() => <Modal defaultOpen title="T" description={"  "} />);
    await settle();
    expect(dlg()!.getAttribute("aria-labelledby")).toBe(document.querySelector(".ds-modal__title")!.id);
    expect(dlg()!.getAttribute("aria-describedby")).toBeNull();
    expect(document.querySelector(".ds-modal__description")).toBeNull();
  });
  it("non-function callbacks do not throw", async () => {
    const { user } = mount(() => (
      <Modal defaultOpen title="x" onOpenChange={"x" as never} onSubmit={"x" as never}
        actions={<button type="submit">Save</button>}><input /></Modal>
    ));
    await settle();
    expect(dlg()!.querySelector("form")).toBeNull(); // a non-function onSubmit draws no form
    await user.keyboard("{Escape}"); await settle();
    expect(dlg()).toBeNull();
  });
  it("actions wrap instead of crushing, and the panel uses border-box", async () => {
    useStyles("packages/core/src/components/Modal.css");
    mount(() => <Modal defaultOpen title="x" actions={<button>Save</button>} />);
    await settle();
    expect(getComputedStyle(document.querySelector(".ds-modal__actions")!).flexWrap).toBe("wrap");
    expect(getComputedStyle(dlg()!).boxSizing).toBe("border-box");
  });
});
