import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Radio, type RadioProps } from "../packages/core/src/components/Radio";

const opts = [
  { value: "a", label: "Alpha", description: "first" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
];
const inputs = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLInputElement>("input"));
const items = (c: HTMLElement) => c.querySelectorAll<HTMLElement>(".ds-radio__item");
const checked = (c: HTMLElement) => inputs(c).map((i) => i.checked);
const [GRAY, INDIGO, RED] = ["rgb(232, 232, 236)", "rgb(99, 102, 241)", "rgb(239, 68, 68)"]; // --ds-border, --ds-primary, --ds-danger

/** What a group shows; an aria-labelledby or aria-describedby resolves to [id, class, text] of the element it names. */
const look = (c: HTMLElement) => {
  const g = c.querySelector<HTMLElement>("[role=radiogroup]")!;
  const ref = (attr: string) => {
    const id = g.getAttribute(attr), el = id ? document.getElementById(id) : null;
    return id && [id, el?.className, el?.textContent];
  };
  return {
    attrs: [...g.attributes].map((a) => a.name).sort(),
    class: g.className,
    labelledby: ref("aria-labelledby"),
    describedby: ref("aria-describedby"),
    texts: c.querySelectorAll(".ds-field__label, .ds-field__hint, .ds-field__error").length,
    invalid: g.getAttribute("aria-invalid"),
    required: g.getAttribute("aria-required"),
    names: [...new Set(inputs(c).map((i) => i.name))],
    checked: checked(c),
    disabled: inputs(c).map((i) => i.disabled),
    inputRequired: inputs(c).map((i) => i.required),
    invalidItems: c.querySelectorAll(".ds-radio__item--invalid").length,
    labels: [...c.querySelectorAll(".ds-radio__label")].map((l) => l.textContent),
    descriptions: [...c.querySelectorAll(".ds-radio__description")].map((d) => d.textContent),
    circles: [...c.querySelectorAll(".ds-radio__control")].map((s) => s.getAttribute("aria-hidden")),
    borders: [...c.querySelectorAll(".ds-radio__control")].map((s) => getComputedStyle(s).borderTopColor),
  };
};
const base = {
  attrs: ["class", "role"],
  class: "ds-radio ds-radio--md ds-radio--vertical",
  labelledby: null,
  describedby: null,
  texts: 0,
  invalid: null,
  required: null,
  names: [expect.stringMatching(/^ds-radio-/)],
  checked: [false, false, false],
  disabled: [false, false, true],
  inputRequired: [false, false, false],
  invalidItems: 0,
  labels: ["Alpha", "Beta", "Gamma"],
  descriptions: ["first"],
  circles: ["true", "true", "true"],
  borders: [GRAY, GRAY, GRAY],
};

describe("Radio", () => {
  it.each<[Omit<RadioProps, "options">, Partial<typeof base>]>([
    [{}, {}],
    [
      { label: "Pick", name: "grp", orientation: "horizontal", size: "sm", class: "zz", required: true, defaultValue: "b" },
      {
        attrs: ["aria-labelledby", "aria-required", "class", "role"], class: "ds-radio ds-radio--sm ds-radio--horizontal zz",
        labelledby: ["grp-label", "ds-field__label", "Pick"], texts: 1, required: "true", names: ["grp"],
        checked: [false, true, false], inputRequired: [true, true, true], borders: [GRAY, INDIGO, GRAY],
      },
    ],
    [{ hint: "Hint" }, { attrs: ["aria-describedby", "class", "role"], describedby: [expect.stringMatching(/^ds-radio-.+-desc$/), "ds-field__hint", "Hint"], texts: 1 }],
    [
      { hint: "Hint", error: "Bad", name: "e", defaultValue: "b" },
      {
        attrs: ["aria-describedby", "aria-invalid", "class", "role"], describedby: ["e-desc", "ds-field__error", "Bad"], texts: 1,
        invalid: "true", invalidItems: 3, names: ["e"], checked: [false, true, false], borders: [RED, INDIGO, RED],
      },
    ],
    [{ disabled: true, defaultValue: "a" }, { disabled: [true, true, true], checked: [true, false, false], borders: [INDIGO, GRAY, GRAY] }],
  ])("renders %o", (props, expected) => {
    useStyles("packages/core/src/components/Radio.css");
    const { container } = mount(() => <Radio options={opts} {...props} />);
    expect(look(container)).toEqual({ ...base, ...expected });
  });

  it("clicks and arrow keys pick an option, calling onChange once per change; disabled options are skipped", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Radio options={opts} onChange={fn} />);
    await user.click(items(container)[1]); await settle();
    expect(fn.mock.calls).toEqual([["b"]]);
    expect(checked(container)).toEqual([false, true, false]);
    await user.click(items(container)[0]); await settle();
    await user.click(items(container)[0]); await settle(); // already selected: no change event
    await user.click(items(container)[2]); await settle(); // disabled
    expect(fn.mock.calls).toEqual([["b"], ["a"]]);
    expect(checked(container)).toEqual([true, false, false]);
    inputs(container)[0].focus();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(fn).toHaveBeenLastCalledWith("b");
    await user.keyboard("{ArrowDown}"); await settle(); // skips disabled Gamma and wraps
    expect(fn.mock.calls).toEqual([["b"], ["a"], ["b"], ["a"]]);
    expect(checked(container)).toEqual([true, false, false]);
    // Without onChange the selection still moves.
    const m = mount(() => <Radio options={opts} />);
    await m.user.click(items(m.container)[1]); await settle();
    expect(checked(m.container)).toEqual([false, true, false]);
  });

  it("a long label or description breaks inside a narrow container, and the circle's hit area reaches 24px at both sizes", () => {
    useStyles("packages/core/src/components/Radio.css");
    const { container } = mount(() => <>
      <Radio options={[{ value: "a", label: "A", description: "d" }]} />
      <Radio size="sm" options={[{ value: "a", label: "A", description: "d" }]} />
      <Radio defaultValue="a" options={[{ value: "a", label: "A" }]} />
      <Radio size="sm" defaultValue="a" options={[{ value: "a", label: "A" }]} />
    </>);
    const [md, sm, mdChecked, smChecked] = [...container.querySelectorAll(".ds-radio")];
    // The text column gives up width first and breaks a long word instead of pushing the circle out.
    expect(getComputedStyle(md.querySelector(".ds-radio__text")!).minWidth).toBe("0px");
    expect([md, sm].map((g) => [
      getComputedStyle(g.querySelector(".ds-radio__label")!).overflowWrap,
      getComputedStyle(g.querySelector(".ds-radio__description")!).overflowWrap,
    ])).toEqual([["anywhere", "anywhere"], ["anywhere", "anywhere"]]);
    // The md circle renders 16px and the sm one 14px: the hit strip reaches 24px at both sizes, checked or not.
    // ::before is placed against the padding box, so a checked circle's thicker border (5px, 4px at sm) needs a deeper inset.
    const inset = (g: Element) => getComputedStyle(g.querySelector(".ds-radio__control")!, "::before").inset;
    expect([inset(md), inset(sm), inset(mdChecked), inset(smChecked)]).toEqual(["-5px", "-5px", "-9px", "-8px"]);
  });

  it("controlled: checks the option matching value and follows it; clicks go to onChange, value changes don't", async () => {
    const [v, setV] = createSignal("a");
    const fn = vi.fn((x: string) => setV(x));
    const { container, user } = mount(() => <Radio options={opts} value={v()} onChange={fn} />);
    expect(checked(container)).toEqual([true, false, false]);
    setV("b"); await settle();
    expect(checked(container)).toEqual([false, true, false]);
    expect(fn).not.toHaveBeenCalled();
    await user.click(items(container)[0]); await settle();
    expect(fn.mock.calls).toEqual([["a"]]);
    expect(checked(container)).toEqual([true, false, false]);
  });
});
