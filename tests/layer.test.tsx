import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, painted, settle, useStyles } from "./helpers";
import { AlertDialog } from "../packages/core/src/components/AlertDialog";
import { Button } from "../packages/core/src/components/Button";
import { DatePicker } from "../packages/core/src/components/DatePicker";
import { Modal } from "../packages/core/src/components/Modal";
import { Select } from "../packages/core/src/components/Select";
import { Tooltip } from "../packages/core/src/components/Tooltip";

// Layers opened inside other layers (the #/foundations/layering page; tests/bombadil/foundations/layering.spec.ts).

const tip = () => document.querySelector('[role="tooltip"]:not([data-closed])');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const hover = (el: Element) => el.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));

describe("layers", () => {
  it("every layer sits at the same z-index, so the one opened last (portaled last) is on top", () => {
    useStyles(...["Modal", "Drawer", "Select", "Menu", "Popover", "Tooltip"].map((c) => `packages/core/src/components/${c}.css`));
    // A Select's list or a Menu in a Modal, or a Drawer opened from one, used to sit under the Modal's panel (51).
    const roots = ["ds-modal__overlay", "ds-modal__positioner", "ds-drawer", "ds-select__content", "ds-menu", "ds-popover", "ds-tooltip"];
    const z = roots.map((c) => {
      const el = document.body.appendChild(document.createElement("div"));
      el.className = c;
      return `${c}: ${getComputedStyle(el).zIndex}`;
    });
    expect(z).toEqual(roots.map((c) => `${c}: 50`));
  });

  it("a dialog animating out takes no presses; around an open panel, presses reach the overlay", () => {
    useStyles(...["Modal", "Drawer", "AlertDialog", "Popover", "Tooltip"].map((c) => `packages/core/src/components/${c}.css`));
    const el = (cls: string, closed: boolean, parent: Element = document.body) => {
      const e = parent.appendChild(document.createElement("div"));
      e.className = cls;
      if (closed) e.setAttribute("data-closed", "");
      return getComputedStyle(e).pointerEvents;
    };
    const positioner = document.body.appendChild(document.createElement("div"));
    positioner.className = "ds-modal__positioner";
    expect({
      positioner: getComputedStyle(positioner).pointerEvents,
      open: [el("ds-modal", false, positioner), el("ds-modal__overlay", false), el("ds-drawer", false), el("ds-popover", false)],
      closing: [el("ds-modal", true, positioner), el("ds-alert-dialog", true, positioner), el("ds-modal__overlay", true), el("ds-drawer", true), el("ds-popover", true), el("ds-tooltip", true)],
    }).toEqual({ positioner: "none", open: ["auto", "auto", "auto", "auto"], closing: ["none", "none", "none", "none", "none", "none"] });
  });

  it("a press on the overlay beside an AlertDialog (which stays open) leaves focus in it", async () => {
    mount(() => <AlertDialog defaultOpen title="Delete?" />);
    await settle(); await painted();
    const press = (el: Element) => { const e = new MouseEvent("mousedown", { bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; };
    // With the positioner letting presses through, they land on the overlay, a separate child of <body>.
    expect(press(document.querySelector(".ds-alert-dialog__overlay")!)).toBe(true);
    expect(press(document.querySelector(".ds-alert-dialog__positioner")!)).toBe(true);
    expect(press(document.querySelector('[role="alertdialog"] button')!)).toBe(false);
  });

  it("with a DatePicker's calendar open (a modal layer without an overlay), a click on another field focuses it", async () => {
    const { user } = mount(() => <><input aria-label="Name" /><DatePicker /></>);
    await user.click(document.querySelector(".ds-datepicker__trigger")!); await settle(); await painted();
    expect(document.querySelector(".ds-calendar")).not.toBeNull();
    const input = document.querySelector("input")!;
    await user.click(input); await settle(); await painted();
    expect(document.querySelector(".ds-calendar")).toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it("a click on the bubble of a Tooltip around a dialog's trigger does not open (or close) the dialog", async () => {
    // Solid bubbles the click through the tooltip's portal to the trigger wrapper the Tooltip is rendered in.
    const { user } = mount(() => <Modal trigger={<Tooltip content="Name and members" defaultOpen><Button>Edit</Button></Tooltip>} title="Settings" />);
    await settle(); await painted();
    await user.click(tip()!); await settle();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    await user.click(document.querySelector("button")!); await settle();
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it("a tooltip closes when a modal dialog opens over its trigger", async () => {
    const [open, setOpen] = createSignal(false);
    mount(() => <>
      <Tooltip content="Help" openDelay={0}><button>?</button></Tooltip>
      <Modal open={open()} onOpenChange={setOpen} title="Settings"><button>Inside</button></Modal>
    </>);
    hover(document.querySelector(".ds-tooltip-trigger")!); await settle();
    expect(tip()).not.toBeNull();
    // Opened from the keyboard while the pointer rests on the tooltip's trigger: the tooltip would stay open under the
    // overlay and take the next Escape, so the Modal would not close.
    setOpen(true); await settle(); await settle();
    expect(tip()).toBeNull();
  });

  it("a tooltip whose open delay runs out under a modal dialog stays closed", async () => {
    const [open, setOpen] = createSignal(false);
    mount(() => <>
      <Tooltip content="Help" openDelay={30}><button>?</button></Tooltip>
      <Modal open={open()} onOpenChange={setOpen} title="Settings"><button>Inside</button></Modal>
    </>);
    hover(document.querySelector(".ds-tooltip-trigger")!);
    setOpen(true); await settle();
    await wait(60); await settle();
    expect(tip()).toBeNull();
  });

  it("a tooltip leaves Escape to a list opened after it, then takes the next one", async () => {
    const { user } = mount(() => <>
      <Tooltip content="Help" defaultOpen><button>?</button></Tooltip>
      <Select label="Size" options={[{ value: "s", label: "Small" }, { value: "l", label: "Large" }]} />
    </>);
    await settle();
    document.querySelector<HTMLElement>(".ds-select__trigger")!.focus();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.querySelector('[role="listbox"]')).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    expect(tip()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(tip()).toBeNull();
  });

  it("an AlertDialog action that also closes the Modal it was opened from gives focus back to the Modal's trigger", async () => {
    // Both dialogs animate out, so their content (and the AlertDialog's trigger) stays mounted for a moment.
    const style = document.createElement("style");
    style.textContent = "[role=dialog][data-closed], [role=alertdialog][data-closed] { animation-name: out; animation-duration: 100ms; }";
    document.head.append(style);
    try {
      const [open, setOpen] = createSignal(false);
      const { user } = mount(() => (
        <Modal open={open()} onOpenChange={setOpen} trigger={<Button>Edit project</Button>} title="Project settings"
          actions={<AlertDialog trigger={<Button>Delete</Button>} title="Delete project?" actionLabel="Delete it" onAction={() => setOpen(false)} />} />
      ));
      const edit = document.querySelector("button")!;
      await user.click(edit); await settle(); await painted();
      await user.click([...document.querySelectorAll(".ds-modal button")].find((b) => b.textContent === "Delete")!); await settle(); await painted();
      await user.click([...document.querySelectorAll('[role="alertdialog"] button')].find((b) => b.textContent === "Delete it")!); await settle();
      for (const el of document.querySelectorAll("[data-closed]")) el.dispatchEvent(Object.assign(new Event("animationend"), { animationName: "out" }));
      await settle(); await painted();
      expect(document.querySelector('[role="dialog"], [role="alertdialog"]')).toBeNull();
      expect(document.activeElement).toBe(edit);
    } finally { style.remove(); }
  });
});
