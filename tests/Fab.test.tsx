import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Fab } from "../packages/core/src/components/Fab";

const icon = () => <span class="the-icon">★</span>;
const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-fab");

describe("Fab", () => {
  it("is a type=button button with the default colour, size and variant, forwarding its name", () => {
    const { container } = mount(() => <Fab aria-label="Compose" id="fab" data-x="1">{icon()}</Fab>);
    const btn = root(container)!;
    expect(btn.tagName).toBe("BUTTON");
    expect(btn.getAttribute("type")).toBe("button");
    expect(btn.className).toBe("ds-fab ds-fab--primary ds-fab--md ds-fab--circular");
    expect(btn.getAttribute("aria-label")).toBe("Compose");
    expect(btn.getAttribute("id")).toBe("fab");
    expect(btn.getAttribute("data-x")).toBe("1");
    expect(btn.disabled).toBe(false);
  });

  it("applies known variant, colour and size classes", () => {
    const { container } = mount(() => <Fab variant="extended" color="secondary" size="lg">{icon()}<span>New</span></Fab>);
    expect(root(container)!.className).toBe("ds-fab ds-fab--secondary ds-fab--lg ds-fab--extended");
    const rounded = mount(() => <Fab variant="rounded" color="default" size="sm" aria-label="Edit">{icon()}</Fab>);
    expect(root(rounded.container)!.className).toBe("ds-fab ds-fab--default ds-fab--sm ds-fab--rounded");
  });

  it("unknown variant, colour or size read as the defaults, and a submitted type is forced to button", () => {
    const { container } = mount(() => (
      <Fab variant={"oval" as never} color={"danger" as never} size={"huge" as never} type={"submit" as never} aria-label="Compose">{icon()}</Fab>
    ));
    expect(root(container)!.className).toBe("ds-fab ds-fab--primary ds-fab--md ds-fab--circular");
    expect(root(container)!.getAttribute("type")).toBe("button");
  });

  it("clicks call onClick in function and tuple form, and a non-function onClick does nothing", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => <Fab aria-label="Compose" onClick={onClick}>{icon()}</Fab>);
    await user.click(root(container)!);
    expect(onClick).toHaveBeenCalledTimes(1);
    const tuple = mount(() => <Fab aria-label="Compose" onClick={[onClick, "extra"] as never}>{icon()}</Fab>);
    await tuple.user.click(root(tuple.container)!);
    expect(onClick).toHaveBeenCalledTimes(2);
    const bad = mount(() => <Fab aria-label="Compose" onClick={"nope" as never}>{icon()}</Fab>);
    await expect(bad.user.click(root(bad.container)!)).resolves.not.toThrow();
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("only boolean true disables or flattens, and a disabled button does not fire onClick", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => <Fab disabled={"false" as never} disableElevation={1 as never} aria-label="Compose" onClick={onClick}>{icon()}</Fab>);
    expect(root(container)!.disabled).toBe(false);
    expect(root(container)!.className).not.toContain("ds-fab--flat");
    await user.click(root(container)!);
    expect(onClick).toHaveBeenCalledTimes(1);
    const off = mount(() => <Fab disabled disableElevation aria-label="Compose" onClick={onClick}>{icon()}</Fab>);
    expect(root(off.container)!.disabled).toBe(true);
    expect(root(off.container)!.className).toContain("ds-fab--flat");
    await off.user.click(root(off.container)!);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("draws nothing for blank or empty children, and a custom class lands on the button", () => {
    expect(root(mount(() => <Fab aria-label="Compose">{"  "}</Fab>).container)).toBeNull();
    expect(root(mount(() => <Fab aria-label="Compose" />).container)).toBeNull();
    const { container } = mount(() => <Fab aria-label="Compose" class="corner">{icon()}</Fab>);
    expect(root(container)!.className).toBe("ds-fab ds-fab--primary ds-fab--md ds-fab--circular corner");
    const bad = mount(() => <Fab aria-label="Compose" class={123 as never}>{icon()}</Fab>);
    expect(root(bad.container)!.className).toBe("ds-fab ds-fab--primary ds-fab--md ds-fab--circular");
  });

  it("applies the square sizes, pill width, colours and elevation from the stylesheet", () => {
    useStyles("packages/core/src/components/Fab.css");
    const sm = mount(() => <Fab size="sm" aria-label="Compose">{icon()}</Fab>).container;
    expect(getComputedStyle(root(sm)!).width).toBe("40px");
    expect(getComputedStyle(root(sm)!).height).toBe("40px");
    const md = mount(() => <Fab aria-label="Compose">{icon()}</Fab>).container;
    expect(getComputedStyle(root(md)!).width).toBe("56px");
    expect(getComputedStyle(root(md)!).boxShadow).not.toBe("none");
    const lg = mount(() => <Fab size="lg" aria-label="Compose">{icon()}</Fab>).container;
    expect(getComputedStyle(root(lg)!).height).toBe("64px");
    const ext = mount(() => <Fab variant="extended">{icon()}<span>New</span></Fab>).container;
    expect(getComputedStyle(root(ext)!).width).toBe("auto");
    expect(getComputedStyle(root(ext)!).display).toBe("inline-flex");
    const flat = mount(() => <Fab disableElevation aria-label="Compose">{icon()}</Fab>).container;
    expect(getComputedStyle(root(flat)!).boxShadow).toBe("none");
    const secondary = mount(() => <Fab color="secondary" aria-label="Edit">{icon()}</Fab>).container;
    expect(getComputedStyle(root(secondary)!).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });
});
