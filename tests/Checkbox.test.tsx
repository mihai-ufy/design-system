import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Checkbox, type CheckboxProps } from "../packages/core/src/components/Checkbox";

const input = (c: HTMLElement) => c.querySelector("input")!;
const inputs = (c: HTMLElement) => Array.from(c.querySelectorAll("input"));
const controls = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>(".ds-checkbox__control"));
const labels = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>(".ds-checkbox__label"));

/** Every attribute of the root, the input and the drawn box (the generated id reads "ID"), plus the icon, label and description. */
const look = (c: HTMLElement) => {
  const root = c.querySelector(".ds-checkbox")!, el = input(c), control = controls(c)[0];
  const icon = control.querySelector(".ds-checkbox__icon"), desc = root.querySelector(".ds-checkbox__description");
  const attrs = (e: Element) => Object.fromEntries([...e.attributes].map((a) => [a.name, a.value.replace(el.id, "ID")]));
  return {
    root: attrs(root),
    input: attrs(el),
    checked: el.checked,
    indeterminate: el.indeterminate,
    control: attrs(control),
    icon: icon && [icon.getAttribute("data-icon"), icon.getAttribute("aria-hidden")],
    labels: [...el.labels!].map((l) => l.textContent),
    description: desc && [desc.id.replace(el.id, "ID"), desc.textContent],
  };
};
const base = {
  root: { class: "ds-checkbox ds-checkbox--md" } as Record<string, string>,
  input: { type: "checkbox", class: "ds-checkbox__input", id: "ID", value: "on" } as Record<string, string>,
  checked: false,
  indeterminate: false,
  control: { class: "ds-checkbox__control", "aria-hidden": "true" } as Record<string, string>,
  icon: null as string[] | null,
  labels: ["x"],
  description: null as string[] | null,
};
const on = (...names: string[]) => Object.fromEntries(names.map((n) => [`data-${n}`, ""]));

describe("Checkbox", () => {
  it.each<[Partial<CheckboxProps>, Partial<typeof base>]>([
    [{}, {}],
    [{ size: "sm" }, { root: { class: "ds-checkbox ds-checkbox--sm" } }],
    [{ defaultChecked: true }, { checked: true, root: { ...base.root, ...on("checked") }, control: { ...base.control, ...on("checked") }, icon: ["check", "true"] }],
    [{ indeterminate: true }, { indeterminate: true, root: { ...base.root, ...on("indeterminate") }, control: { ...base.control, ...on("indeterminate") }, icon: ["minus", "true"] }],
    // The dash takes visual precedence over the check.
    [{ defaultChecked: true, indeterminate: true }, {
      checked: true, indeterminate: true, root: { ...base.root, ...on("checked", "indeterminate") }, control: { ...base.control, ...on("checked", "indeterminate") }, icon: ["minus", "true"],
    }],
    [{ description: "More info" }, { input: { ...base.input, "aria-describedby": "ID-description" }, description: ["ID-description", "More info"] }],
    [{ required: true, invalid: true }, { input: { ...base.input, required: "", "aria-invalid": "true" }, root: { ...base.root, ...on("invalid") }, control: { ...base.control, ...on("invalid") } }],
    [{ disabled: true }, { input: { ...base.input, disabled: "" }, root: { ...base.root, ...on("disabled") }, control: { ...base.control, ...on("disabled") } }],
    [{ name: "n", value: "v" }, { input: { ...base.input, name: "n", value: "v" } }],
    [{ label: "Accept terms", class: "mine", title: "Required" }, { root: { class: "ds-checkbox ds-checkbox--md mine", title: "Required" }, labels: ["Accept terms"] }],
    // Degenerate props read as the default they draw as: unknown size is md, a truthy string is not boolean true,
    // and blank name/value/title and a whitespace-only description draw nothing extra.
    [{ size: "xl" as never }, {}],
    [{ checked: "false" as never, defaultChecked: "false" as never, indeterminate: "false" as never, disabled: "false" as never, invalid: "false" as never, required: "false" as never }, {}],
    [{ name: "", value: "", title: "" }, {}],
    [{ description: "   " }, {}],
  ])("renders %j", async (props, expected) => {
    const { container } = mount(() => <Checkbox label="x" {...props} />);
    await settle();
    expect(look(container)).toEqual({ ...base, ...expected });
  });

  it("the drawn box is border-box at its declared size, so the border stays inside the 20px (16px at sm) outer size", () => {
    useStyles("packages/core/src/components/Checkbox.css");
    const md = getComputedStyle(controls(mount(() => <Checkbox label="x" />).container)[0]);
    expect([md.boxSizing, md.width, md.height]).toEqual(["border-box", "20px", "20px"]);
    const sm = getComputedStyle(controls(mount(() => <Checkbox label="x" size="sm" />).container)[0]);
    expect([sm.boxSizing, sm.width, sm.height]).toEqual(["border-box", "16px", "16px"]);
  });

  it("uncontrolled: a click on the box, the label or the input, or Space, toggles it and reports onChange; disabled ignores clicks, indeterminate stays set", async () => {
    const [fn, fnMixed, fnDisabled] = [vi.fn(), vi.fn(), vi.fn()];
    const { container, user } = mount(() => <>
      <Checkbox label="A" onChange={fn} /><Checkbox label="B" /><Checkbox label="C" indeterminate onChange={fnMixed} /><Checkbox label="D" disabled onChange={fnDisabled} />
    </>);
    const [a, b, c, d] = inputs(container);
    const roots = container.querySelectorAll(".ds-checkbox");
    await user.click(controls(container)[0]); await settle();
    expect([fn.mock.calls, a.checked]).toEqual([[[true]], true]);
    expect(document.activeElement).toBe(a);
    await user.click(controls(container)[0]); await settle();
    expect([fn.mock.calls, a.checked]).toEqual([[[true], [false]], false]);
    a.blur();
    await user.tab();
    expect(document.activeElement).toBe(a);
    await user.keyboard(" "); await settle();
    expect([fn.mock.calls.at(-1), a.checked]).toEqual([[true], true]);
    await user.click(labels(container)[0]); await settle();
    expect([fn.mock.calls.at(-1), a.checked]).toEqual([[false], false]);
    // Without onChange
    await user.click(labels(container)[1]); await settle();
    expect([b.checked, roots[1].hasAttribute("data-checked")]).toEqual([true, true]);
    await user.click(c); await settle();
    expect([fnMixed.mock.calls, c.checked, c.indeterminate]).toEqual([[[true]], true, true]);
    await user.click(controls(container)[3]); await settle();
    expect([fnDisabled.mock.calls, d.checked]).toEqual([[], false]);
  });

  it("controlled: a press only reports onChange, and the input follows the prop", async () => {
    const [checked, setChecked] = createSignal(false);
    const fn = vi.fn();
    const { container, user } = mount(() => <Checkbox label="x" checked={checked()} onChange={fn} />);
    const control = controls(container)[0];
    await user.click(labels(container)[0]); await settle();
    expect([fn.mock.calls, input(container).checked, control.hasAttribute("data-checked"), container.querySelector(".ds-checkbox__icon")]).toEqual([[[true]], false, false, null]);
    setChecked(true); await settle();
    expect([input(container).checked, control.hasAttribute("data-checked"), container.querySelector(".ds-checkbox__icon")?.getAttribute("data-icon")]).toEqual([true, true, "check"]);
    await user.click(control); await settle();
    expect([fn.mock.calls.at(-1), input(container).checked]).toEqual([[false], true]);
  });

  it("posts with its form; a reset returns an uncontrolled one to defaultChecked (reported through onChange) and a controlled one keeps its prop", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <form><Checkbox label="x" name="terms" defaultChecked onChange={fn} /><Checkbox label="y" name="ctl" checked /></form>);
    const form = container.querySelector("form")!;
    const [a, b] = inputs(container);
    expect([...new FormData(form)]).toEqual([["terms", "on"], ["ctl", "on"]]);
    await user.click(a); await settle();
    expect(a.checked).toBe(false);
    form.reset();
    await new Promise((r) => setTimeout(r, 0)); await settle();
    expect([a.checked, fn.mock.calls, controls(container)[0].hasAttribute("data-checked"), b.checked]).toEqual([true, [[false], [true]], true, true]);
  });
});
