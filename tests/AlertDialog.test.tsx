import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import { AlertDialog } from "../src/components/AlertDialog";

const dlg = () => document.querySelector('[role="alertdialog"]') as HTMLElement | null;
const btn = (cls: string) => document.querySelector(cls) as HTMLElement;

describe("AlertDialog", () => {
  it("is closed by default; the trigger opens it and focuses Cancel (the safe choice)", async () => {
    const { user } = mount(() => <AlertDialog trigger={<button>Delete</button>} title="Sure?" />);
    expect(dlg()).toBeNull();
    await user.click(document.querySelector("button")!); await settle();
    expect(dlg()).not.toBeNull();
    await vi.waitFor(() => expect(document.activeElement).toBe(btn(".ds-alert-dialog__cancel")));
  });
  it("labels the dialog by title and description", async () => {
    mount(() => <AlertDialog defaultOpen title="Sure?" description="Cannot undo" />);
    await settle();
    const t = btn(".ds-alert-dialog__title"), d = btn(".ds-alert-dialog__description");
    expect(dlg()!.getAttribute("aria-labelledby")).toBe(t.id);
    expect(dlg()!.getAttribute("aria-describedby")).toBe(d.id);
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
  it("renders children as body", async () => {
    mount(() => <AlertDialog defaultOpen title="x"><p>Extra</p></AlertDialog>);
    await settle();
    expect(btn(".ds-alert-dialog__body").textContent).toBe("Extra");
  });
});
