import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { TextField } from "../src/components/TextField";
import { Field } from "../src/components/Field";

const root = (c: HTMLElement) => c.querySelector(".ds-formfield")!;
describe("Field", () => {
  it("links label to the control via generated id", () => {
    const { container } = mount(() => <Field label="Email">{(a) => <input {...a} />}</Field>);
    const input = container.querySelector("input")!;
    const label = container.querySelector("label")!;
    expect(input.id).toBeTruthy();
    expect(label.getAttribute("for")).toBe(input.id);
    expect(label.textContent).toContain("Email");
  });
  it("uses a provided id", () => {
    const { container } = mount(() => <Field label="X" id="mine">{(a) => <input {...a} />}</Field>);
    expect(container.querySelector("input")!.id).toBe("mine");
    expect(container.querySelector("label")!.getAttribute("for")).toBe("mine");
  });
  it("describes control by description", () => {
    const { container } = mount(() => <Field label="X" description="Help">{(a) => <input {...a} />}</Field>);
    const input = container.querySelector("input")!;
    const d = container.querySelector(".ds-formfield__description")!;
    expect(d.textContent).toBe("Help");
    expect(input.getAttribute("aria-describedby")).toBe(d.id);
    expect(input.hasAttribute("aria-invalid")).toBe(false);
  });
  it("error sets aria-invalid, role alert, and is described", () => {
    const { container } = mount(() => <Field label="X" description="Help" error="Bad">{(a) => <input {...a} />}</Field>);
    const input = container.querySelector("input")!;
    const e = container.querySelector(".ds-formfield__error")!;
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(e.getAttribute("role")).toBe("alert");
    expect(input.getAttribute("aria-describedby")!.split(" ")).toContain(e.id);
    expect(input.getAttribute("aria-describedby")!.split(" ")).toContain(container.querySelector(".ds-formfield__description")!.id);
    expect(root(container).classList.contains("ds-formfield--invalid")).toBe(true);
  });
  it("no description or error means no aria-describedby", () => {
    const { container } = mount(() => <Field label="X">{(a) => <input {...a} />}</Field>);
    expect(container.querySelector("input")!.hasAttribute("aria-describedby")).toBe(false);
  });
  it("required shows marker and passes required", () => {
    const { container } = mount(() => <Field label="X" required>{(a) => <input {...a} />}</Field>);
    expect(container.querySelector(".ds-formfield__label .ds-label__required")).not.toBeNull();
    expect(container.querySelector("input")!.required).toBe(true);
  });
  it("disabled is passed to the control", () => {
    const { container } = mount(() => <Field label="X" disabled>{(a) => <input {...a} />}</Field>);
    expect(container.querySelector("input")!.disabled).toBe(true);
  });
  it("orientation defaults to vertical; horizontal adds modifier", () => {
    expect(root(mount(() => <Field label="X">{(a) => <input {...a} />}</Field>).container).className).toContain("ds-formfield--vertical");
    expect(root(mount(() => <Field label="X" orientation="horizontal">{(a) => <input {...a} />}</Field>).container).className).toContain("ds-formfield--horizontal");
  });
  it("plain children render", () => {
    const { container } = mount(() => <Field label="X"><span class="kid">hi</span></Field>);
    expect(container.querySelector(".kid")).not.toBeNull();
  });
  it("merges class and attributes; omitted props not leaked", () => {
    const { container } = mount(() => <Field label="L" error="E" class="x" data-a="1">{(a) => <input {...a} />}</Field>);
    expect(root(container).classList.contains("x")).toBe(true);
    expect(root(container).getAttribute("data-a")).toBe("1");
    for (const a of ["label", "error", "description", "orientation"]) expect(root(container).hasAttribute(a)).toBe(false);
  });
  it("updates when error changes", async () => {
    const { createSignal } = await import("solid-js");
    const [err, setErr] = createSignal<string | undefined>(undefined);
    const { container, settle } = mount(() => <Field label="X" error={err()}>{(a) => <input {...a} />}</Field>);
    const input = container.querySelector("input")!;
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    setErr("Nope"); await settle();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector(".ds-formfield__error")!.textContent).toBe("Nope");
  });
  it("vertical: the label sits as close to its control as TextField's does", () => {
    useStyles("src/components/field-base.css", "src/components/input-base.css", "src/components/Field.css", "src/components/TextField.css", "src/components/Label.css");
    const { container } = mount(() => <>
      <Field label="Email">{(a) => <input {...a} class="ds-input" />}</Field>
      <TextField label="Email" />
    </>);
    const field = getComputedStyle(root(container)), textField = getComputedStyle(container.querySelector(".ds-textfield")!);
    expect(field.flexDirection).toBe("column");
    expect(field.rowGap).toBe(textField.rowGap);
    const lineHeight = (sel: string) => getComputedStyle(container.querySelector(sel)!).lineHeight;
    expect(lineHeight(".ds-formfield__label")).toBe(lineHeight(".ds-textfield .ds-field__label"));
  });
  it("horizontal: keeps a wider gap between the label column and the control", () => {
    useStyles("src/components/Field.css");
    const { container } = mount(() => <Field label="Email" orientation="horizontal">{(a) => <input {...a} />}</Field>);
    expect(getComputedStyle(root(container)).columnGap).toBe("8px");
  });
});
