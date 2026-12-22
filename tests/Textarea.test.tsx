import { describe, it, expect, vi, onTestFinished } from "vitest";
import { createSignal } from "solid-js";
import { getByRole } from "@testing-library/dom";
import { mount, settle, useStyles } from "./helpers";
import { Textarea, type TextareaProps } from "../packages/core/src/components/Textarea";

const ta = (c: HTMLElement) => c.querySelector("textarea")!;

/** What a field shows; aria-describedby resolves to [id, class, text] of the element it names. */
const look = (c: HTMLElement) => {
  const t = ta(c), s = getComputedStyle(t), label = c.querySelector("label"), d = t.getAttribute("aria-describedby");
  const desc = d ? document.getElementById(d) : null;
  return {
    wrapper: c.querySelector(".ds-textarea")!.className,
    attrs: [...t.attributes].map((a) => a.name).sort(),
    class: t.className,
    resize: s.resize,
    minLines: parseFloat(s.minHeight) / parseFloat(s.lineHeight),
    id: t.id,
    rows: t.rows,
    placeholder: t.placeholder,
    label: label && [label.htmlFor === t.id, label.textContent],
    describedby: d && [d, desc?.className, desc?.textContent],
    invalid: t.getAttribute("aria-invalid"),
    footer: !!c.querySelector(".ds-textarea__footer"),
    counter: c.querySelector("[aria-live=polite]")?.textContent ?? null,
    value: t.value,
    height: t.style.height,
  };
};
const base = {
  wrapper: "ds-field ds-textarea",
  attrs: ["class", "id", "rows"],
  class: "ds-input ds-textarea__input ds-textarea__input--vertical",
  resize: "vertical",
  minLines: 3,
  id: expect.stringMatching(/./),
  rows: 3,
  placeholder: "",
  label: [true, "Bio"],
  describedby: null,
  invalid: null,
  footer: false,
  counter: null,
  value: "",
  height: "",
};
type Look = Partial<typeof base>;

describe("Textarea", () => {
  // Each field is mounted after a heading with id "t", which names it in the aria-labelledby case.
  it.each<[TextareaProps, string, Look, Look]>([
    [{ label: "Bio" }, "Bio", {}, { value: "z" }],
    [{ "aria-label": "Notes" }, "Notes", { attrs: ["aria-label", "class", "id", "rows"], label: null }, { value: "z" }],
    [{ "aria-labelledby": "t" }, "Release notes", { attrs: ["aria-labelledby", "class", "id", "rows"], label: null }, { value: "z" }],
    [
      { label: "Bio", id: "my", class: "zz", rows: 6, placeholder: "p", resize: "none" }, "Bio",
      { wrapper: "ds-field ds-textarea zz", attrs: ["class", "id", "placeholder", "rows"], class: "ds-input ds-textarea__input ds-textarea__input--none", resize: "none", id: "my", rows: 6, placeholder: "p" },
      { value: "z" },
    ],
    [
      { label: "Bio", hint: "Hint", id: "h", resize: "both" }, "Bio",
      { attrs: ["aria-describedby", "class", "id", "rows"], class: "ds-input ds-textarea__input ds-textarea__input--both", resize: "both", id: "h", describedby: ["h-desc", "ds-field__hint", "Hint"], footer: true },
      { value: "z" },
    ],
    // autoResize wins over resize; own props (and your aria-describedby/aria-invalid) don't reach the textarea.
    [
      { label: "Bio", hint: "h", error: "Bad", id: "u", resize: "both", autoResize: true, defaultValue: "d", "aria-describedby": "t", "aria-invalid": "false" }, "Bio",
      {
        attrs: ["aria-describedby", "aria-invalid", "class", "id", "rows", "style"], class: "ds-input ds-textarea__input ds-textarea__input--none", resize: "none",
        id: "u", describedby: ["u-desc", "ds-field__error", "Bad"], invalid: "true", footer: true, value: "d", height: "100px",
      },
      { value: "dz", height: "180px" },
    ],
    [
      { label: "Bio", maxLength: 10, defaultValue: "abc", resize: "vertical" }, "Bio",
      { attrs: ["class", "id", "maxlength", "rows"], footer: true, counter: "3/10", value: "abc" },
      { value: "abcz", counter: "4/10" },
    ],
    [{ label: "Bio", rows: 2.7 }, "Bio", { rows: 2 }, { value: "z" }],
    [{ label: "Bio", rows: Infinity }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", rows: -3 }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", maxLength: -1 }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", maxLength: NaN }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", maxLength: Infinity }, "Bio", {}, { value: "z" }],
    [
      { label: "Bio", maxLength: 10.5, defaultValue: "abc" }, "Bio",
      { attrs: ["class", "id", "maxlength", "rows"], footer: true, counter: "3/10", value: "abc" },
      { value: "abcz", counter: "4/10" },
    ],
    [
      { label: "Bio", maxLength: 0 }, "Bio",
      { attrs: ["class", "id", "maxlength", "rows"], footer: true, counter: "0/0" },
      { value: "", counter: "0/0" },
    ],
    [{ label: "Bio", resize: "horizontal" as never }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", resize: "" as never }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", id: "" }, "Bio", {}, { value: "z" }],
    [
      { label: "Bio", id: "  ", hint: "h" }, "Bio",
      { attrs: ["aria-describedby", "class", "id", "rows"], describedby: [expect.any(String), "ds-field__hint", "h"], footer: true },
      { value: "z" },
    ],
    [
      { label: "Bio", id: "a b", hint: "h" }, "Bio",
      { attrs: ["aria-describedby", "class", "id", "rows"], describedby: [expect.any(String), "ds-field__hint", "h"], footer: true },
      { value: "z" },
    ],
    [{ label: "", "aria-label": "Notes" }, "Notes", { attrs: ["aria-label", "class", "id", "rows"], label: null }, { value: "z" }],
    [{ label: 42 as never, "aria-label": "Notes" }, "Notes", { attrs: ["aria-label", "class", "id", "rows"], label: null }, { value: "z" }],
    [{ label: "  ", "aria-label": "Notes" }, "Notes", { attrs: ["aria-label", "class", "id", "rows"], label: null }, { value: "z" }],
    [{ label: "Bio", hint: "  " }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", hint: 42 as never }, "Bio", {}, { value: "z" }],
    [
      { label: "Bio", error: "", hint: "Real" }, "Bio",
      { attrs: ["aria-describedby", "class", "id", "rows"], describedby: [expect.any(String), "ds-field__hint", "Real"], footer: true },
      { value: "z" },
    ],
    [
      { label: "Bio", error: "  ", hint: "Real" }, "Bio",
      { attrs: ["aria-describedby", "class", "id", "rows"], describedby: [expect.any(String), "ds-field__hint", "Real"], footer: true },
      { value: "z" },
    ],
    [{ label: "Bio", error: 42 as never }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", class: 42 as never }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", autoResize: "yes" as never }, "Bio", {}, { value: "z" }],
    [{ label: "Bio", disabled: "false" as never, required: "false" as never }, "Bio", {}, { value: "z" }],
    [
      { label: "Bio", value: 42 as never, maxLength: 10 }, "Bio",
      { attrs: ["class", "id", "maxlength", "rows"], footer: true, counter: "0/10", value: "" },
      { value: "z", counter: "1/10" },
    ],
    [
      { label: "Bio", defaultValue: 42 as never, maxLength: 10 }, "Bio",
      { attrs: ["class", "id", "maxlength", "rows"], footer: true, counter: "0/10", value: "" },
      { value: "z", counter: "1/10" },
    ],
    [{ label: "Bio", onChange: "nope" as never }, "Bio", {}, { value: "z" }],
    [
      { label: "Bio", disabled: true, required: true, "aria-describedby": "t" }, "Bio",
      { attrs: ["class", "disabled", "id", "required", "rows"] },
      { value: "" },
    ],
  ])("%o is named %s; typing z", async (props, name, expected, typed) => {
    useStyles("packages/core/src/components/input-base.css", "packages/core/src/components/Textarea.css");
    const sh = vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockReturnValue(120);
    onTestFinished(() => sh.mockRestore());
    const { container, user } = mount(() => <><h2 id="t">Release notes</h2><Textarea {...props} /></>);
    await settle();
    expect(getByRole(container, "textbox", { name })).toBe(ta(container));
    expect(look(container)).toEqual({ ...base, ...expected });
    sh.mockReturnValue(200);
    await user.type(ta(container), "z"); await settle();
    expect(look(container)).toEqual({ ...base, ...expected, ...typed });
  });

  it("typing calls onChange with the text, then onInput, on every input event but not on blur; maxLength stops it and the counter follows", async () => {
    const log: string[][] = [];
    const { container, user } = mount(() => (
      <Textarea label="x" maxLength={5} onChange={(v) => log.push(["change", v])} onInput={(e) => log.push(["input", e.currentTarget.value])} />
    ));
    const t = ta(container), counter = container.querySelector("[aria-live=polite]")!;
    expect(counter.textContent).toBe("0/5");
    expect(t.maxLength).toBe(5);
    await user.type(t, "a{Enter}bcdefgh"); await settle();
    expect(t.value).toBe("a\nbcd");
    expect(counter.textContent).toBe("5/5");
    expect(log).toEqual(["a", "a\n", "a\nb", "a\nbc", "a\nbcd"].flatMap((v) => [["change", v], ["input", v]]));
    await user.tab(); // the native change event on blur must not reach onChange
    expect(log.length).toBe(10);
  });

  it("controlled: shows value and follows it without calling onChange; typing goes to onChange and the counter follows value", async () => {
    const [v, setV] = createSignal("one");
    const fn = vi.fn((x: string) => setV(x));
    const { container, user } = mount(() => <Textarea label="x" value={v()} onChange={fn} maxLength={10} />);
    const counter = container.querySelector("[aria-live=polite]")!;
    expect([ta(container).value, counter.textContent]).toEqual(["one", "3/10"]);
    setV("three"); await settle();
    expect([ta(container).value, counter.textContent]).toEqual(["three", "5/10"]);
    expect(fn).not.toHaveBeenCalled();
    await user.type(ta(container), "!"); await settle();
    expect(fn.mock.calls).toEqual([["three!"]]);
    expect([ta(container).value, counter.textContent]).toEqual(["three!", "6/10"]);
  });

  it("autoResize fits initial text and refits when a controlled value changes from outside", async () => {
    useStyles("packages/core/src/components/input-base.css", "packages/core/src/components/Textarea.css");
    const sh = vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockReturnValue(139);
    onTestFinished(() => sh.mockRestore());
    const [v, setV] = createSignal("line one\nline two\nline three\nline four\nline five");
    const { container } = mount(() => <Textarea label="x" autoResize value={v()} onChange={setV} />);
    await settle();
    expect(ta(container).style.height).toBe("119px"); // 139 less the 20px of vertical padding
    sh.mockReturnValue(200);
    setV("a longer value set from outside"); await settle();
    expect(ta(container).style.height).toBe("180px");
  });

  it("a blank aria name draws no aria name and no label", async () => {
    for (const props of [
      { "aria-label": "" }, { "aria-label": "  " }, { "aria-labelledby": "" },
      { label: "", "aria-label": "  " },
    ] as TextareaProps[]) {
      const { container } = mount(() => <Textarea {...props} />);
      await settle();
      const t = ta(container);
      expect(t.hasAttribute("aria-label")).toBe(false);
      expect(t.hasAttribute("aria-labelledby")).toBe(false);
      expect(container.querySelector("label")).toBeNull();
    }
  });

  it("caps at its host, so a flex row gives it up instead of pushing sideways", () => {
    useStyles("packages/core/src/components/Textarea.css");
    const { container } = mount(() => <Textarea label="Bio" />);
    const w = container.querySelector(".ds-textarea")!, t = ta(container);
    expect([
      getComputedStyle(w).minWidth, getComputedStyle(w).maxWidth,
      getComputedStyle(t).minWidth, getComputedStyle(t).maxWidth,
    ]).toEqual(["0px", "100%", "0px", "100%"]);
  });
});
