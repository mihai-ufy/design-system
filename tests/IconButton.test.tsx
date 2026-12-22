import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { IconButton } from "../packages/core/src/components/IconButton";

const icon = () => <span class="the-icon">★</span>;
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-icon-button");

describe("IconButton", () => {
  it("is a type=button button with the default variant, size and shape, forwarding its name", () => {
    const { container } = mount(() => <IconButton aria-label="Search" id="search-btn" data-x="1">{icon()}</IconButton>);
    const btn = root(container)!;
    expect(btn.tagName).toBe("BUTTON");
    expect(btn.getAttribute("type")).toBe("button");
    expect(btn.className).toBe("ds-icon-button ds-icon-button--default ds-icon-button--md ds-icon-button--circle");
    expect(btn.getAttribute("aria-label")).toBe("Search");
    expect(btn.getAttribute("id")).toBe("search-btn");
    expect(btn.getAttribute("data-x")).toBe("1");
    expect(btn.disabled).toBe(false);
  });

  it("applies known variant, size and shape classes", () => {
    const { container } = mount(() => <IconButton variant="primary" size="lg" shape="square" aria-label="Favourite">{icon()}</IconButton>);
    expect(root(container)!.className).toBe("ds-icon-button ds-icon-button--primary ds-icon-button--lg ds-icon-button--square");
  });

  it("unknown variant, size or shape read as the defaults, and a submitted type is forced to button", () => {
    const { container } = mount(() => (
      <IconButton variant={"neon" as never} size={"huge" as never} shape={"pill" as never} type={"submit" as never} aria-label="Search">{icon()}</IconButton>
    ));
    expect(root(container)!.className).toBe("ds-icon-button ds-icon-button--default ds-icon-button--md ds-icon-button--circle");
    expect(root(container)!.getAttribute("type")).toBe("button");
  });

  it("clicks call onClick in function and tuple form, and a non-function onClick does nothing", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => <IconButton aria-label="Search" onClick={onClick}>{icon()}</IconButton>);
    await user.click(root(container)!);
    expect(onClick).toHaveBeenCalledTimes(1);
    const tuple = mount(() => <IconButton aria-label="Search" onClick={[onClick, "extra"] as never}>{icon()}</IconButton>);
    await tuple.user.click(root(tuple.container)!);
    expect(onClick).toHaveBeenCalledTimes(2);
    const bad = mount(() => <IconButton aria-label="Search" onClick={"nope" as never}>{icon()}</IconButton>);
    await expect(bad.user.click(root(bad.container)!)).resolves.not.toThrow();
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("only boolean true disables, and a disabled button does not fire onClick", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => <IconButton disabled={"false" as never} aria-label="Search" onClick={onClick}>{icon()}</IconButton>);
    expect(root(container)!.disabled).toBe(false);
    const off = mount(() => <IconButton disabled aria-label="Search" onClick={onClick}>{icon()}</IconButton>);
    expect(root(off.container)!.disabled).toBe(true);
    await off.user.click(root(off.container)!);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("draws nothing for blank or empty children, and a custom class lands on the button", () => {
    expect(root(mount(() => <IconButton aria-label="Search">{"  "}</IconButton>).container)).toBeNull();
    expect(root(mount(() => <IconButton aria-label="Search" />).container)).toBeNull();
    const { container } = mount(() => <IconButton aria-label="Search" class="extra">{icon()}</IconButton>);
    expect(root(container)!.className).toBe("ds-icon-button ds-icon-button--default ds-icon-button--md ds-icon-button--circle extra");
    const bad = mount(() => <IconButton aria-label="Search" class={123 as never}>{icon()}</IconButton>);
    expect(root(bad.container)!.className).toBe("ds-icon-button ds-icon-button--default ds-icon-button--md ds-icon-button--circle");
  });
});
