import { describe, it, expect } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { TextField } from "../packages/core/src/components/TextField";
import { Field, type FieldProps } from "../packages/core/src/components/Field";

const attrs = (e: Element | null, id?: string) => e && Object.fromEntries([...e.attributes].map((a) => [a.name, id ? a.value.replaceAll(id, "ID") : a.value]));
/** Every attribute of the root, the label, its required marker, the control, the description and the error, plus the texts (a generated id reads "ID"). */
const look = (c: HTMLElement, generatedId = true) => {
  const input = c.querySelector("input")!, id = generatedId ? input.id : undefined;
  const at = (sel: string) => attrs(c.querySelector(sel), id);
  return {
    root: at(".ds-formfield"),
    label: at("label"),
    labelText: c.querySelector("label")!.textContent,
    marker: at(".ds-label__required"),
    input: attrs(input, id),
    description: at(".ds-formfield__description"),
    error: at(".ds-formfield__error"),
    texts: [...c.querySelectorAll(".ds-formfield__body p")].map((p) => p.textContent),
  };
};
const base = {
  root: { role: "group", class: "ds-formfield ds-formfield--vertical" } as Record<string, string>,
  label: { for: "ID", class: "ds-label ds-formfield__label" } as Record<string, string>,
  labelText: "X",
  marker: null as Record<string, string> | null,
  input: { id: "ID" } as Record<string, string>,
  description: null as Record<string, string> | null,
  error: null as Record<string, string> | null,
  texts: [] as string[],
};
const marker = { class: "ds-label__required", "aria-hidden": "true" };
const description = (id: string) => ({ id: `${id}-description`, class: "ds-formfield__description" });
const error = (id: string) => ({ id: `${id}-error`, class: "ds-formfield__error", role: "alert" });

describe("Field", () => {
  it.each<[Partial<FieldProps> & { "data-a"?: string }, Partial<typeof base>]>([
    [{}, {}],
    [{ orientation: "horizontal" }, { root: { ...base.root, class: "ds-formfield ds-formfield--horizontal" } }],
    [{ description: "Help" }, { input: { id: "ID", "aria-describedby": "ID-description" }, description: description("ID"), texts: ["Help"] }],
    [{ error: "Bad" }, {
      root: { ...base.root, class: "ds-formfield ds-formfield--vertical ds-formfield--invalid" },
      input: { id: "ID", "aria-describedby": "ID-error", "aria-invalid": "true" }, error: error("ID"), texts: ["Bad"],
    }],
    [{ required: true }, { labelText: "X*", marker, input: { id: "ID", required: "" } }],
    [{ disabled: true }, {
      root: { ...base.root, class: "ds-formfield ds-formfield--vertical ds-formfield--disabled" },
      label: { ...base.label, "data-disabled": "" }, input: { id: "ID", disabled: "" },
    }],
    // Every prop at once: none of Field's own props leaks onto the root; class and other attributes go there.
    [{ id: "mine", description: "Help", error: "Bad", orientation: "horizontal", required: true, disabled: true, class: "x", title: "t", "aria-label": "Contact", "data-a": "1" }, {
      root: { role: "group", class: "ds-formfield ds-formfield--horizontal ds-formfield--invalid ds-formfield--disabled x", title: "t", "aria-label": "Contact", "data-a": "1" },
      label: { for: "mine", class: "ds-label ds-formfield__label", "data-disabled": "" }, labelText: "X*", marker,
      input: { id: "mine", "aria-describedby": "mine-description mine-error", "aria-invalid": "true", required: "", disabled: "" },
      description: description("mine"), error: error("mine"), texts: ["Help", "Bad"],
    }],
  ])("renders %j", (props, expected) => {
    const { container } = mount(() => <Field label="X" {...props}>{(a) => <input {...a} />}</Field>);
    expect(look(container, !props.id)).toEqual({ ...base, ...expected });
  });

  it("the wiring follows description and error as they change; plain children are rendered as given and never wired", async () => {
    const [desc, setDesc] = createSignal<string>();
    const [err, setErr] = createSignal<string>();
    const wired = mount(() => <Field label="X" description={desc()} error={err()}>{(a) => <input {...a} />}</Field>).container;
    const plain = mount(() => <Field label="Y" id="mine" description={desc()} error={err()} required disabled><input id="mine" class="kid" /></Field>).container;
    const invalid = { ...base.root, class: "ds-formfield ds-formfield--vertical ds-formfield--invalid" };
    expect(look(wired)).toEqual(base);
    setErr("Nope"); await settle();
    expect(look(wired)).toEqual({ ...base, root: invalid, input: { id: "ID", "aria-describedby": "ID-error", "aria-invalid": "true" }, error: error("ID"), texts: ["Nope"] });
    setDesc("Help"); await settle();
    expect(look(wired)).toEqual({
      ...base, root: invalid, input: { id: "ID", "aria-describedby": "ID-description ID-error", "aria-invalid": "true" }, description: description("ID"), error: error("ID"), texts: ["Help", "Nope"],
    });
    const kid = plain.querySelector("input")!;
    expect([attrs(kid), plain.querySelector("label")!.control === kid, look(plain, false).texts]).toEqual([{ id: "mine", class: "kid" }, true, ["Help", "Nope"]]);
    setErr(undefined); await settle();
    expect(look(wired)).toEqual({ ...base, input: { id: "ID", "aria-describedby": "ID-description" }, description: description("ID"), texts: ["Help"] });
  });

  it("layout: vertical puts the label as close above the control as TextField's; horizontal puts it beside the control with a wider gap; long words break inside instead of pushing past the field", () => {
    useStyles("packages/core/src/components/field-base.css", "packages/core/src/components/input-base.css", "packages/core/src/components/Field.css", "packages/core/src/components/TextField.css", "packages/core/src/components/Label.css");
    const { container } = mount(() => <>
      <Field label="Email" description="Help" error="Bad">{(a) => <input {...a} class="ds-input" />}</Field>
      <TextField label="Email" />
      <Field label="Email" orientation="horizontal" description="Help" error="Bad">{(a) => <input {...a} />}</Field>
    </>);
    const [vertical, horizontal] = [...container.querySelectorAll(".ds-formfield")].map((f) => getComputedStyle(f));
    const textField = getComputedStyle(container.querySelector(".ds-textfield")!);
    expect([vertical.flexDirection, vertical.rowGap, textField.rowGap]).toEqual(["column", "4px", "4px"]);
    const lineHeight = (sel: string) => getComputedStyle(container.querySelector(sel)!).lineHeight;
    expect(lineHeight(".ds-formfield__label")).toBe(lineHeight(".ds-textfield .ds-field__label"));
    expect([horizontal.flexDirection, horizontal.columnGap]).toEqual(["row", "8px"]);
    // Every text slot gives up width first, so a long unbreakable word breaks inside the field.
    const cs = (sel: string, scope: Element = container) => getComputedStyle(scope.querySelector(sel)!);
    expect([vertical.minWidth, vertical.maxWidth]).toEqual(["0px", "100%"]);
    for (const sel of [".ds-formfield__label", ".ds-formfield__control", ".ds-formfield__description", ".ds-formfield__error"])
      expect(cs(sel).overflowWrap).toBe("anywhere");
    expect([cs(".ds-formfield__label").minWidth, cs(".ds-formfield__body").minWidth, cs(".ds-formfield__control").minWidth]).toEqual(["0px", "0px", "0px"]);
    // Horizontal: the label shrinks below its 10rem column while the body keeps a 64px floor for the control.
    const h = container.querySelector(".ds-formfield--horizontal")!;
    expect([cs(".ds-formfield__label", h).flexShrink, cs(".ds-formfield__label", h).minWidth, cs(".ds-formfield__body", h).minWidth.includes("64px")]).toEqual(["1", "0px", true]);
  });
});
