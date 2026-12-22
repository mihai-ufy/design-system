import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Switch, type SwitchProps } from "../packages/core/src/components/Switch";

const input = (c: HTMLElement) => c.querySelector("input")!;
const inputs = (c: HTMLElement) => Array.from(c.querySelectorAll("input"));
const controls = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>(".ds-switch__control"));
const labels = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>(".ds-switch__label"));
/** data-checked on the root, the track and the thumb of the i-th switch. */
const drawn = (c: HTMLElement, i = 0) =>
  [".ds-switch", ".ds-switch__control", ".ds-switch__thumb"].map((s) => c.querySelectorAll(s)[i].hasAttribute("data-checked"));

/** Every attribute of the root, the input, the track, the thumb and the label (the generated id reads "ID"), plus the input's labels. */
const look = (c: HTMLElement) => {
  const el = input(c);
  const attrs = (e: Element) => Object.fromEntries([...e.attributes].map((a) => [a.name, a.value.replaceAll(el.id, "ID")]));
  return {
    root: attrs(c.querySelector(".ds-switch")!),
    input: attrs(el),
    checked: el.checked,
    control: attrs(controls(c)[0]),
    thumb: attrs(c.querySelector(".ds-switch__thumb")!),
    label: attrs(labels(c)[0]),
    labels: [...el.labels!].map((l) => l.textContent),
  };
};
const base = {
  root: { class: "ds-switch ds-switch--md" } as Record<string, string>,
  // No aria-checked: the native checked state is what assistive tech reads.
  input: { type: "checkbox", role: "switch", class: "ds-switch__input", id: "ID", "aria-labelledby": "ID-label" } as Record<string, string>,
  checked: false,
  control: { class: "ds-switch__control", "aria-hidden": "true" } as Record<string, string>,
  thumb: { class: "ds-switch__thumb" } as Record<string, string>,
  label: { class: "ds-switch__label", id: "ID-label", for: "ID" } as Record<string, string>,
  labels: ["x"],
};
const on = (...names: string[]) => Object.fromEntries(names.map((n) => [`data-${n}`, ""]));

describe("Switch", () => {
  it.each<[Partial<SwitchProps>, Partial<typeof base>]>([
    [{}, {}],
    [{ size: "sm" }, { root: { class: "ds-switch ds-switch--sm" } }],
    [{ size: "lg" }, { root: { class: "ds-switch ds-switch--lg" } }],
    [{ defaultChecked: true }, { checked: true, root: { ...base.root, ...on("checked") }, control: { ...base.control, ...on("checked") }, thumb: { ...base.thumb, ...on("checked") } }],
    [{ disabled: true }, { input: { ...base.input, disabled: "" }, root: { ...base.root, ...on("disabled") }, control: { ...base.control, ...on("disabled") }, thumb: { ...base.thumb, ...on("disabled") } }],
    [{ name: "dark" }, { input: { ...base.input, name: "dark" } }],
    [{ label: "Wi-Fi", class: "mine", title: "Turns Wi-Fi on" }, { root: { class: "ds-switch ds-switch--md mine", title: "Turns Wi-Fi on" }, labels: ["Wi-Fi"] }],
    // Degenerate props read as the defaults: no unstyled size class, no truthy-string state, no blank attrs.
    [{ size: "xl" as any }, {}],
    [{ checked: "false" as any }, {}],
    [{ checked: "true" as any }, {}],
    [{ defaultChecked: "true" as any }, {}],
    [{ disabled: "false" as any }, {}],
    [{ name: "   " }, {}],
    [{ name: 123 as any }, {}],
    [{ title: "   " }, {}],
    [{ class: 123 as any }, {}],
    [{ label: "   " }, { input: { type: "checkbox", role: "switch", class: "ds-switch__input", id: "ID" }, labels: ["   "] }],
  ])("renders %j", (props, expected) => {
    const { container } = mount(() => <Switch label="x" {...props} />);
    expect(look(container)).toEqual({ ...base, ...expected });
  });

  it("uncontrolled: a click on the track (which focuses the input) or the label, or Space, toggles it and reports onChange; root, track and thumb follow; disabled ignores clicks", async () => {
    const [fn, fnDisabled] = [vi.fn(), vi.fn()];
    const { container, user } = mount(() => <>
      <Switch label="A" onChange={fn} /><Switch label="B" /><Switch label="C" disabled onChange={fnDisabled} />
    </>);
    const [a, b, c] = inputs(container);
    await user.click(controls(container)[0]); await settle();
    expect([fn.mock.calls, a.checked, drawn(container)]).toEqual([[[true]], true, [true, true, true]]);
    expect(document.activeElement).toBe(a);
    await user.click(controls(container)[0]); await settle();
    expect([fn.mock.calls, a.checked, drawn(container)]).toEqual([[[true], [false]], false, [false, false, false]]);
    a.blur();
    await user.tab();
    expect(document.activeElement).toBe(a);
    await user.keyboard(" "); await settle();
    expect([fn.mock.calls.at(-1), a.checked]).toEqual([[true], true]);
    await user.click(labels(container)[0]); await settle();
    expect([fn.mock.calls.at(-1), a.checked, drawn(container)]).toEqual([[false], false, [false, false, false]]);
    // Without onChange
    await user.click(labels(container)[1]); await settle();
    expect([b.checked, drawn(container, 1)]).toEqual([true, [true, true, true]]);
    await user.click(controls(container)[1]); await settle();
    expect([b.checked, drawn(container, 1)]).toEqual([false, [false, false, false]]);
    await user.click(controls(container)[2]); await settle();
    await user.click(labels(container)[2]); await settle();
    expect([fnDisabled.mock.calls, c.checked, drawn(container, 2)]).toEqual([[], false, [false, false, false]]);
  });

  it("a non-function onChange does not throw on a press, and the switch still toggles", async () => {
    const { container, user } = mount(() => <Switch label="x" onChange={"nope" as any} />);
    await user.click(controls(container)[0]); await settle();
    expect([input(container).checked, drawn(container)]).toEqual([true, [true, true, true]]);
  });

  it("controlled: a press only reports onChange, and the input follows the prop", async () => {
    const [checked, setChecked] = createSignal(false);
    const fn = vi.fn();
    const { container, user } = mount(() => <Switch label="x" checked={checked()} onChange={fn} />);
    await user.click(controls(container)[0]); await settle();
    expect([fn.mock.calls, input(container).checked, drawn(container)]).toEqual([[[true]], false, [false, false, false]]);
    setChecked(true); await settle();
    expect([input(container).checked, drawn(container)]).toEqual([true, [true, true, true]]);
    await user.click(labels(container)[0]); await settle();
    expect([fn.mock.calls.at(-1), input(container).checked, drawn(container)]).toEqual([[false], true, [true, true, true]]);
  });

  it("a long label breaks inside a narrow container, and the track's hit area reaches 24px at sm", () => {
    useStyles("packages/core/src/components/Switch.css");
    const { container } = mount(() => <Switch size="sm" label="x" />);
    // The label gives up width first, and breaks a long word instead of pushing the track out.
    expect(getComputedStyle(container.querySelector(".ds-switch")!).minWidth).toBe("0px");
    const label = container.querySelector(".ds-switch__label")!;
    expect([getComputedStyle(label).minWidth, getComputedStyle(label).overflowWrap]).toEqual(["0px", "anywhere"]);
    // The track is border-box, so its declared 32x18 is the rendered box (padding stays inside);
    // the sm hit strip grows 3px past it on every side, reaching 24px tall.
    const control = container.querySelector(".ds-switch__control")!;
    expect([getComputedStyle(control).boxSizing, getComputedStyle(control).width, getComputedStyle(control).height]).toEqual(["border-box", "32px", "18px"]);
    expect(getComputedStyle(control, "::before").inset).toBe("-3px");
  });

  it("posts name=on while on; a reset returns an uncontrolled one to defaultChecked (reported through onChange) and a controlled one keeps its prop", async () => {
    const [fn, fnControlled] = [vi.fn(), vi.fn()];
    const { container, user } = mount(() => <form>
      <Switch label="A" name="dark" defaultChecked onChange={fn} /><Switch label="B" name="wifi" /><Switch label="C" name="ctl" checked onChange={fnControlled} />
    </form>);
    const form = container.querySelector("form")!;
    const [a, b, c] = inputs(container);
    expect([...new FormData(form)]).toEqual([["dark", "on"], ["ctl", "on"]]);
    await user.click(a); await user.click(b); await user.click(c); await settle();
    expect([[...new FormData(form)], drawn(container, 1)]).toEqual([[["wifi", "on"], ["ctl", "on"]], [true, true, true]]);
    form.reset();
    await new Promise((r) => setTimeout(r, 0)); await settle();
    expect([a.checked, b.checked, c.checked]).toEqual([true, false, true]);
    expect([fn.mock.calls, fnControlled.mock.calls]).toEqual([[[false], [true]], [[false]]]);
    expect([0, 1, 2].map((i) => drawn(container, i))).toEqual([[true, true, true], [false, false, false], [true, true, true]]);
  });
});
