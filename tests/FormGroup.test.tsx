import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { FormGroup } from "../packages/core/src/components/FormGroup";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>("fieldset.ds-form-group");

describe("FormGroup", () => {
  it("renders a fieldset with a legend, items and a hint linked by aria-describedby", () => {
    const { container } = mount(() => (
      <FormGroup id="prefs" label="Notifications" hint="We only send what you pick.">
        <span>Daily digest</span>
        <span>Release notes</span>
      </FormGroup>
    ));
    const el = root(container)!;
    expect(el.tagName).toBe("FIELDSET");
    expect(el.className).toBe("ds-form-group");
    expect(el.getAttribute("aria-describedby")).toBe("prefs-hint");
    expect(el.querySelector("legend")!.textContent).toBe("Notifications");
    expect(el.querySelector<HTMLElement>(".ds-form-group__hint")!.id).toBe("prefs-hint");
    expect(el.textContent).toContain("Daily digest");
  });

  it("error replaces the hint, marks the group invalid and is announced", () => {
    const { container } = mount(() => (
      <FormGroup label="Pick one" hint="Any combination." error="Choose at least one option.">
        <span>Option</span>
      </FormGroup>
    ));
    const el = root(container)!;
    expect(el.className).toContain("ds-form-group--invalid");
    expect(el.querySelector(".ds-form-group__hint")).toBeNull();
    const err = el.querySelector<HTMLElement>(".ds-form-group__error")!;
    expect(err.getAttribute("role")).toBe("alert");
    expect(el.getAttribute("aria-describedby")).toBe(err.id);
    expect(err.id.endsWith("-error")).toBe(true);
  });

  it("row and disabled only count as boolean true", () => {
    const row = mount(() => <FormGroup row disabled><span>Option</span></FormGroup>);
    expect(root(row.container)!.className).toBe("ds-form-group ds-form-group--row ds-form-group--disabled");
    expect(root(row.container)!.disabled).toBe(true);
    const stringy = mount(() => <FormGroup row={"true" as never} disabled={1 as never}><span>Option</span></FormGroup>);
    expect(root(stringy.container)!.className).toBe("ds-form-group");
    expect(root(stringy.container)!.disabled).toBe(false);
  });

  it("blank label, hint and error draw nothing, and blank children draw nothing", () => {
    const bare = mount(() => <FormGroup label={"  "} hint={""} error={" "}><span>Option</span></FormGroup>);
    expect(root(bare.container)!.querySelector("legend")).toBeNull();
    expect(root(bare.container)!.querySelector(".ds-form-group__hint, .ds-form-group__error")).toBeNull();
    expect(root(bare.container)!.hasAttribute("aria-describedby")).toBe(false);
    expect(root(mount(() => <FormGroup label="Empty" />).container)).toBeNull();
    expect(root(mount(() => <FormGroup>{"  "}</FormGroup>).container)).toBeNull();
  });

  it("forwards attributes and a custom class, and generates a usable id when the id is degenerate", () => {
    const { container } = mount(() => <FormGroup id="my group" data-x="1" class="wide" hint="Hint"><span>Option</span></FormGroup>);
    const el = root(container)!;
    expect(el.className).toBe("ds-form-group wide");
    expect(el.getAttribute("data-x")).toBe("1");
    const hint = el.querySelector<HTMLElement>(".ds-form-group__hint")!;
    expect(hint.id).not.toContain(" ");
    expect(el.getAttribute("aria-describedby")).toBe(hint.id);
  });

  it("lays the items out as a column, or a wrapping row, from the stylesheet", () => {
    useStyles("packages/core/src/components/FormGroup.css");
    const column = mount(() => <FormGroup><span>Option</span></FormGroup>).container;
    const items = root(column)!.querySelector<HTMLElement>(".ds-form-group__items")!;
    expect(getComputedStyle(items).flexDirection).toBe("column");
    const row = mount(() => <FormGroup row><span>Option</span></FormGroup>).container;
    const rowItems = root(row)!.querySelector<HTMLElement>(".ds-form-group__items")!;
    expect(getComputedStyle(rowItems).flexDirection).toBe("row");
    expect(getComputedStyle(rowItems).flexWrap).toBe("wrap");
  });
});
