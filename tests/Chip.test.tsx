import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Chip } from "../packages/core/src/components/Chip";

const el = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-chip")!;

describe("Chip", () => {
  it("is a neutral md span by default; forwards attributes but not its own props", () => {
    const { container } = mount(() => <Chip>New</Chip>);
    expect(el(container).tagName).toBe("SPAN");
    expect(el(container).className).toBe("ds-chip ds-chip--neutral ds-chip--md");
    expect(el(container).textContent).toBe("New");
    expect(el(container).querySelector("button")).toBeNull();
    const o = mount(() => <Chip tone="info" size="sm" class="extra" data-id="7" title="t">x</Chip>);
    expect(el(o.container).className).toBe("ds-chip ds-chip--info ds-chip--sm extra");
    expect([...el(o.container).attributes].map((a) => a.name).sort()).toEqual(["class", "data-id", "title"]);
  });

  it.each([
    ["neutral", "lg"], ["info", "md"], ["success", "sm"], ["warning", "lg"], ["danger", "md"], ["solid", "sm"], ["outline", "lg"],
  ] as const)("tone %s, size %s", (t, s) => {
    const { container } = mount(() => <Chip tone={t} size={s}>x</Chip>);
    expect(el(container).className).toBe(`ds-chip ds-chip--${t} ds-chip--${s}`);
  });

  it("unknown tone/size read as the defaults; a blank label draws nothing", () => {
    const { container } = mount(() => <Chip tone={"bogus" as never} size={"huge" as never}>x</Chip>);
    expect(el(container).className).toBe("ds-chip ds-chip--neutral ds-chip--md");
    const blank = mount(() => <Chip>  </Chip>);
    expect(blank.container.querySelector(".ds-chip")).toBeNull();
  });

  it("renders an icon, and an avatar wins over an icon", () => {
    const { container } = mount(() => <Chip icon={<span data-slot="icon">i</span>}>x</Chip>);
    expect(el(container).querySelector("[data-slot='icon']")).not.toBeNull();
    const o = mount(() => <Chip icon={<span data-slot="icon">i</span>} avatar={<span data-slot="avatar">a</span>}>x</Chip>);
    expect(el(o.container).querySelector("[data-slot='avatar']")).not.toBeNull();
    expect(el(o.container).querySelector("[data-slot='icon']")).toBeNull();
  });

  it("onClick makes the label a button that calls the handler", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => <Chip onClick={onClick}>Pick</Chip>);
    const button = el(container).querySelector<HTMLButtonElement>(".ds-chip__button")!;
    expect(button.type).toBe("button");
    expect(button.getAttribute("aria-pressed")).toBeNull();
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("selectable toggles aria-pressed and reports the new state", async () => {
    const onSelectedChange = vi.fn();
    const { container, user } = mount(() => <Chip selectable onSelectedChange={onSelectedChange}>Filter</Chip>);
    const button = el(container).querySelector<HTMLButtonElement>(".ds-chip__button")!;
    expect(button.getAttribute("aria-pressed")).toBe("false");
    await user.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(el(container).classList.contains("ds-chip--selected")).toBe(true);
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    await user.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(onSelectedChange).toHaveBeenCalledWith(false);
  });

  it("controlled selected wins over the internal toggle", async () => {
    const { container, user } = mount(() => <Chip selectable selected={true}>Filter</Chip>);
    const button = el(container).querySelector<HTMLButtonElement>(".ds-chip__button")!;
    await user.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
  });

  it("onDelete renders a named delete button that calls the handler", async () => {
    const onDelete = vi.fn();
    const { container, user } = mount(() => <Chip onDelete={onDelete}>React</Chip>);
    const del = el(container).querySelector<HTMLButtonElement>(".ds-chip__delete")!;
    expect(del.getAttribute("aria-label")).toBe("Remove React");
    expect(del.querySelector("svg[data-icon='x']")).not.toBeNull();
    await user.click(del);
    expect(onDelete).toHaveBeenCalledTimes(1);
    const plain = mount(() => <Chip onDelete={"no" as never}>x</Chip>);
    expect(plain.container.querySelector(".ds-chip__delete")).toBeNull();
  });

  it("only boolean true disables, and it disables both buttons", async () => {
    const { container } = mount(() => <Chip selectable onDelete={() => {}}>x</Chip>);
    expect(el(container).querySelectorAll("button")[0].disabled).toBe(false);
    const str = mount(() => <Chip selectable disabled={"false" as never}>x</Chip>);
    expect(str.container.querySelector<HTMLButtonElement>(".ds-chip__button")!.disabled).toBe(false);
    const d = mount(() => <Chip selectable onDelete={() => {}} disabled>x</Chip>);
    expect(d.container.querySelector<HTMLButtonElement>(".ds-chip__button")!.disabled).toBe(true);
    expect(d.container.querySelector<HTMLButtonElement>(".ds-chip__delete")!.disabled).toBe(true);
    expect(el(d.container).classList.contains("ds-chip--disabled")).toBe(true);
  });
});
