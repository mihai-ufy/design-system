import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { SpeedDial } from "../packages/core/src/components/SpeedDial";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { pencil, trash2, upload, settings } from "@neaguio/design-system-icons/glyphs";

const actions = [
  { label: "Edit", icon: <Icon name="pencil" fallback={pencil} />, onClick: () => {} },
  { label: "Upload", icon: <Icon name="upload" fallback={upload} />, onClick: () => {} },
  { label: "Delete", icon: <Icon name="trash-2" fallback={trash2} />, onClick: () => {} },
];
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-speed-dial");
const fab = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-speed-dial__fab")!;
const actionButtons = (c: HTMLElement) => [...c.querySelectorAll<HTMLButtonElement>(".ds-speed-dial__action")];

describe("SpeedDial", () => {
  it("renders a closed main button and no actions", () => {
    const { container } = mount(() => <SpeedDial actions={actions} label="Actions" id="dial" data-x="1" />);
    const dial = root(container)!;
    expect(dial.tagName).toBe("DIV");
    expect(dial.className).toBe("ds-speed-dial ds-speed-dial--up");
    expect(dial.getAttribute("id")).toBe("dial");
    expect(dial.getAttribute("data-x")).toBe("1");
    expect(fab(container).type).toBe("button");
    expect(fab(container).getAttribute("aria-label")).toBe("Actions");
    expect(fab(container).getAttribute("aria-expanded")).toBe("false");
    expect(fab(container).getAttribute("aria-haspopup")).toBe("true");
    expect(fab(container).hasAttribute("aria-controls")).toBe(false);
    expect(actionButtons(container)).toEqual([]);
    expect(container.querySelector(".ds-speed-dial__actions")).toBeNull();
  });

  it("toggles open and closed, revealing named actions and reporting onOpenChange", async () => {
    const onOpenChange = vi.fn();
    const { container, user } = mount(() => <SpeedDial actions={actions} label="Actions" onOpenChange={onOpenChange} />);
    await user.click(fab(container));
    await settle();
    expect(fab(container).getAttribute("aria-expanded")).toBe("true");
    const group = container.querySelector<HTMLElement>(".ds-speed-dial__actions")!;
    expect(fab(container).getAttribute("aria-controls")).toBe(group.id);
    expect(group.getAttribute("role")).toBe("group");
    expect(group.getAttribute("aria-label")).toBe("Actions");
    expect(actionButtons(container).map((a) => a.getAttribute("aria-label"))).toEqual(["Edit", "Upload", "Delete"]);
    expect(actionButtons(container).map((a) => a.querySelector(".ds-speed-dial__action-label")?.textContent)).toEqual(["Edit", "Upload", "Delete"]);
    expect(actionButtons(container).every((a) => a.type === "button")).toBe(true);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    await user.click(fab(container));
    expect(fab(container).getAttribute("aria-expanded")).toBe("false");
    expect(actionButtons(container)).toEqual([]);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("honours defaultOpen and a controlled open, and still reports changes when controlled", async () => {
    expect(actionButtons(mount(() => <SpeedDial actions={actions} defaultOpen />).container).length).toBe(3);
    expect(fab(mount(() => <SpeedDial actions={actions} defaultOpen={1 as never} />).container).getAttribute("aria-expanded")).toBe("false");
    expect(fab(mount(() => <SpeedDial actions={actions} open={"yes" as never} />).container).getAttribute("aria-expanded")).toBe("false");
    const onOpenChange = vi.fn();
    const { container, user } = mount(() => <SpeedDial actions={actions} open onOpenChange={onOpenChange} />);
    expect(fab(container).getAttribute("aria-expanded")).toBe("true");
    await user.click(fab(container));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // Controlled: the parent did not update, so the dial stays open.
    expect(fab(container).getAttribute("aria-expanded")).toBe("true");
    expect(actionButtons(container).length).toBe(3);
  });

  it("pressing an action runs it, closes and returns focus to the main button", async () => {
    const onClick = vi.fn();
    const onOpenChange = vi.fn();
    const { container, user } = mount(() => <SpeedDial actions={[{ label: "Edit", onClick }, { label: "Delete" }]} onOpenChange={onOpenChange} />);
    await user.click(fab(container));
    await user.click(actionButtons(container)[0]);
    await settle();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(fab(container).getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(fab(container));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("Escape closes and returns focus; Escape while closed does nothing", async () => {
    const onOpenChange = vi.fn();
    const { container, user } = mount(() => <SpeedDial actions={actions} onOpenChange={onOpenChange} />);
    await user.keyboard("{Escape}"); await settle();
    expect(onOpenChange).not.toHaveBeenCalled();
    await user.click(fab(container));
    actionButtons(container)[1].focus();
    await user.keyboard("{Escape}"); await settle();
    expect(fab(container).getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(fab(container));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("cleans actions: non-arrays draw nothing, blank labels drop, non-function onClick is ignored", async () => {
    expect(root(mount(() => <SpeedDial actions={"nope" as never} />).container)).toBeNull();
    expect(root(mount(() => <SpeedDial actions={[]} />).container)).toBeNull();
    expect(root(mount(() => <SpeedDial actions={[{ label: "  " }, null as never]} />).container)).toBeNull();
    const { container, user } = mount(() => <SpeedDial actions={[{ label: "Edit", onClick: "run" as never }, { label: "Delete" }]} />);
    await user.click(fab(container));
    expect(actionButtons(container).map((a) => a.getAttribute("aria-label"))).toEqual(["Edit", "Delete"]);
    await user.click(actionButtons(container)[0]); // no handler stored; still closes
    expect(fab(container).getAttribute("aria-expanded")).toBe("false");
  });

  it("disabled actions cannot be pressed; a disabled dial cannot open", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => <SpeedDial actions={[{ label: "Edit", onClick, disabled: true }, { label: "Delete", onClick }]} defaultOpen />);
    expect(actionButtons(container)[0].disabled).toBe(true);
    await user.click(actionButtons(container)[0]);
    expect(onClick).not.toHaveBeenCalled();
    expect(fab(container).getAttribute("aria-expanded")).toBe("true");
    const off = mount(() => <SpeedDial actions={actions} disabled />);
    expect(fab(off.container).disabled).toBe(true);
    await off.user.click(fab(off.container));
    expect(fab(off.container).getAttribute("aria-expanded")).toBe("false");
    expect(actionButtons(off.container)).toEqual([]);
    // A non-boolean disabled does not disable.
    expect(fab(mount(() => <SpeedDial actions={actions} disabled={1 as never} />).container).disabled).toBe(false);
  });

  it("unknown direction reads as up; every direction lands on the root", () => {
    useStyles("packages/core/src/components/SpeedDial.css");
    expect(root(mount(() => <SpeedDial actions={actions} direction={"diagonal" as never} />).container)!.className).toBe("ds-speed-dial ds-speed-dial--up");
    for (const d of ["up", "down", "left", "right"] as const)
      expect(root(mount(() => <SpeedDial actions={actions} direction={d} />).container)!.className).toContain(`ds-speed-dial--${d}`);
    expect(getComputedStyle(root(mount(() => <SpeedDial actions={actions} direction="up" />).container)!).flexDirection).toBe("column-reverse");
    expect(getComputedStyle(root(mount(() => <SpeedDial actions={actions} direction="down" />).container)!).flexDirection).toBe("column");
    expect(getComputedStyle(root(mount(() => <SpeedDial actions={actions} direction="left" />).container)!).flexDirection).toBe("row-reverse");
    expect(getComputedStyle(root(mount(() => <SpeedDial actions={actions} direction="right" />).container)!).flexDirection).toBe("row");
    expect(getComputedStyle(fab(containerOf())).width).toBe("56px");
    function containerOf() { return mount(() => <SpeedDial actions={actions} />).container; }
  });

  it("blank label falls back to Actions; custom icon and openIcon draw instead of the defaults", async () => {
    const { container, user } = mount(() => (
      <SpeedDial actions={actions} label="  " icon={<span>Open</span>} openIcon={<span>Close</span>} />
    ));
    expect(fab(container).getAttribute("aria-label")).toBe("Actions");
    expect(fab(container).textContent).toBe("Open");
    await user.click(fab(container));
    expect(fab(container).textContent).toBe("Close");
    const plain = mount(() => <SpeedDial actions={actions} />);
    expect(fab(plain.container).querySelector('svg[data-icon="plus"]')).not.toBeNull();
    await plain.user.click(fab(plain.container));
    expect(fab(plain.container).querySelector('svg[data-icon="x"]')).not.toBeNull();
  });

  it("a custom class lands, a numeric one does not", () => {
    expect(root(mount(() => <SpeedDial actions={actions} class="extra" />).container)!.classList.contains("extra")).toBe(true);
    expect(root(mount(() => <SpeedDial actions={actions} class={42 as never} />).container)!.className).toBe("ds-speed-dial ds-speed-dial--up");
  });
});
