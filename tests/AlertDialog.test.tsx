import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { AlertDialog } from "../packages/core/src/components/AlertDialog";

const dlg = () => document.querySelector('[role="alertdialog"]') as HTMLElement | null;
const btn = (cls: string) => document.querySelector(cls) as HTMLElement;

describe("AlertDialog", () => {
  it("is closed by default; the trigger opens it and focuses Cancel (the safe choice)", async () => {
    useStyles("packages/core/src/components/Modal.css");
    const { container, user } = mount(() => <AlertDialog trigger="Delete" title="Sure?" />);
    // Plain text is wrapped in the same bare button Modal uses, not a native-looking one.
    const t = container.querySelector(".ds-modal__trigger")!;
    expect(t.tagName).toBe("BUTTON");
    expect(getComputedStyle(t).backgroundColor).toBe("rgba(0, 0, 0, 0)"); // jsdom spells "transparent" this way
    expect(getComputedStyle(t).borderTopWidth).toBe("0px");
    expect(getComputedStyle(t).padding).toBe("0px");
    expect(dlg()).toBeNull();
    await user.click(document.querySelector("button")!); await settle();
    expect(dlg()).not.toBeNull();
    await vi.waitFor(() => expect(document.activeElement).toBe(btn(".ds-alert-dialog__cancel")));
  });
  it("labels the dialog by title and description", async () => {
    useStyles("packages/core/src/components/Modal.css", "packages/core/src/components/AlertDialog.css");
    mount(() => <AlertDialog defaultOpen title="Sure?" description="Cannot undo"><p>Body</p></AlertDialog>);
    await settle();
    const t = btn(".ds-alert-dialog__title"), d = btn(".ds-alert-dialog__description");
    expect(dlg()!.getAttribute("aria-labelledby")).toBe(t.id);
    expect(dlg()!.getAttribute("aria-describedby")).toBe(d.id);
    // Long unbreakable words break inside the panel instead of spilling past it, and long labels wrap instead of pushing it off-screen.
    for (const el of [dlg()!, t, d, btn(".ds-alert-dialog__body")]) expect(getComputedStyle(el).overflowWrap).toBe("break-word");
    expect(getComputedStyle(dlg()!).minWidth).toBe("0px"); // the panel shrinks below its longest word instead of sticking past the viewport
    expect(getComputedStyle(btn(".ds-alert-dialog__footer")).flexWrap).toBe("wrap");
    for (const el of [btn(".ds-alert-dialog__cancel"), btn(".ds-alert-dialog__action")]) {
      expect(getComputedStyle(el).whiteSpace).toBe("normal");
      expect(getComputedStyle(el).minWidth).toBe("0px");
    }
  });
  it("has default labels and no close button", async () => {
    mount(() => <AlertDialog defaultOpen title="x" />);
    await settle();
    expect(btn(".ds-alert-dialog__cancel").textContent).toContain("Cancel");
    expect(btn(".ds-alert-dialog__action").textContent).toContain("Continue");
    expect(document.querySelector(".ds-alert-dialog__close")).toBeNull();
  });
  it("controlled: the buttons report onOpenChange(false) and the dialog follows the prop", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <AlertDialog open title="x" onOpenChange={fn} />);
    await settle();
    await user.click(btn(".ds-alert-dialog__action")); await settle();
    expect(fn).toHaveBeenCalledWith(false);
    expect(dlg()).not.toBeNull();
  });
  it("uncontrolled: a button reports onOpenChange(false) once and closes", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <AlertDialog defaultOpen title="x" onOpenChange={fn} />);
    await settle();
    await user.click(btn(".ds-alert-dialog__cancel")); await settle();
    expect(fn.mock.calls).toEqual([[false]]);
    expect(dlg()).toBeNull();
  });
  it("class goes on the dialog panel", async () => {
    mount(() => <AlertDialog defaultOpen title="x" class="mine" />);
    await settle();
    expect(dlg()!.classList.contains("mine")).toBe(true);
  });
  it("custom labels name the buttons (no aria-label overriding them); danger variant", async () => {
    mount(() => <AlertDialog defaultOpen title="x" cancelLabel="Keep" actionLabel="Delete" variant="danger" />);
    await settle();
    expect(btn(".ds-alert-dialog__cancel").textContent).toContain("Keep");
    expect(btn(".ds-alert-dialog__action").textContent).toBe("Delete");
    for (const b of [btn(".ds-alert-dialog__cancel"), btn(".ds-alert-dialog__action")]) expect(b.hasAttribute("aria-label")).toBe(false);
    expect(btn(".ds-alert-dialog__action").className).toContain("ds-btn--danger");
  });
  it.each([
    { button: "action", called: "onAction", notCalled: "onCancel" },
    { button: "cancel", called: "onCancel", notCalled: "onAction" },
  ] as const)("$button calls $called and closes", async ({ button, called, notCalled }) => {
    const fns = { onAction: vi.fn(), onCancel: vi.fn() };
    const { user } = mount(() => <AlertDialog defaultOpen title="x" onAction={fns.onAction} onCancel={fns.onCancel} />);
    await settle();
    await user.click(btn(`.ds-alert-dialog__${button}`)); await settle();
    expect(fns[called]).toHaveBeenCalledTimes(1);
    expect(fns[notCalled]).not.toHaveBeenCalled();
    expect(dlg()).toBeNull();
  });
  it("does not dismiss on outside click; Escape closes and reports onOpenChange(false)", async () => {
    const fn = vi.fn();
    const { user } = mount(() => <AlertDialog defaultOpen title="x" onOpenChange={fn} />);
    await settle();
    await user.click(btn(".ds-alert-dialog__overlay")); await settle();
    expect(dlg()).not.toBeNull();
    expect(fn).not.toHaveBeenCalled();
    await user.keyboard("{Escape}"); await settle();
    expect(fn).toHaveBeenCalledWith(false);
    expect(dlg()).toBeNull();
  });
  // Degenerate props read as their documented defaults / draw nothing, as in Modal: a blank description
  // left an empty <p> that aria-describedby named, blank labels left invisible empty buttons, and
  // `open="yes"` opened the dialog.
  it.each([
    { name: "blank description", ui: () => <AlertDialog defaultOpen title="x" description="   " />, check: () => {
      expect(dlg()!.hasAttribute("aria-describedby")).toBe(false);
      expect(btn(".ds-alert-dialog__description")).toBeNull();
    } },
    { name: "boolean description", ui: () => <AlertDialog defaultOpen title="x" description={true} />, check: () => {
      expect(dlg()!.hasAttribute("aria-describedby")).toBe(false);
      expect(btn(".ds-alert-dialog__description")).toBeNull();
    } },
    { name: "blank title", ui: () => <AlertDialog defaultOpen title="   " />, check: () => {
      expect(dlg()!.hasAttribute("aria-labelledby")).toBe(false);
      expect(btn(".ds-alert-dialog__title")).toBeNull();
    } },
    { name: "blank labels fall back", ui: () => <AlertDialog defaultOpen title="x" cancelLabel="" actionLabel="  " />, check: () => {
      expect(btn(".ds-alert-dialog__cancel").textContent).toBe("Cancel");
      expect(btn(".ds-alert-dialog__action").textContent).toBe("Continue");
    } },
    { name: "numeric class draws no class", ui: () => <AlertDialog defaultOpen title="x" class={123 as never} />, check: () => {
      expect(dlg()!.classList.contains("123")).toBe(false);
    } },
    { name: 'open="yes" stays closed', ui: () => <AlertDialog open={"yes" as never} title="x" />, check: () => {
      expect(dlg()).toBeNull();
    } },
  ])("degenerate: $name", async ({ ui, check }) => {
    mount(ui); await settle(); check();
  });

  it("non-function callbacks do not trap the dialog open", async () => {
    // A non-function onAction threw before the close ran, so the dialog stayed open.
    const { user } = mount(() => <AlertDialog defaultOpen title="x" onAction={"yes" as never} onOpenChange={1 as never} />);
    await settle();
    await user.click(btn(".ds-alert-dialog__action")); await settle();
    expect(dlg()).toBeNull();
    const again = mount(() => <AlertDialog defaultOpen title="x" onCancel={null as never} />);
    await settle();
    await again.user.click(btn(".ds-alert-dialog__cancel")); await settle();
    expect(dlg()).toBeNull();
  });
  it("renders children as body", async () => {
    mount(() => <AlertDialog defaultOpen title="x"><p>Extra</p></AlertDialog>);
    await settle();
    expect(btn(".ds-alert-dialog__body").textContent).toBe("Extra");
  });
});
