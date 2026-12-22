import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { AppBar } from "../packages/core/src/components/AppBar";
import { Button } from "../packages/core/src/components/Button";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-appbar");

describe("AppBar", () => {
  it("is a header with defaults, title, start slot and actions, forwarding native attributes", () => {
    const { container } = mount(() => (
      <AppBar id="top-bar" data-x="1" title="Dashboard" actions={<Button>Save</Button>}>
        <span>logo</span>
      </AppBar>
    ));
    const bar = root(container)!;
    expect(bar.tagName).toBe("HEADER");
    expect(bar.className).toBe("ds-appbar ds-appbar--static ds-appbar--default ds-appbar--variant-elevation ds-appbar--elev-2");
    expect(bar.getAttribute("data-elevation")).toBe("4");
    expect(bar.getAttribute("id")).toBe("top-bar");
    expect(bar.getAttribute("data-x")).toBe("1");
    expect(bar.querySelector(".ds-appbar__start")?.textContent).toBe("logo");
    expect(bar.querySelector(".ds-appbar__title")?.textContent).toBe("Dashboard");
    expect(bar.querySelector(".ds-appbar__actions")?.textContent).toBe("Save");
  });

  it("applies known position, colour and variant classes; outlined draws no elevation class", () => {
    const { container } = mount(() => <AppBar position="sticky" color="primary" title="Primary" />);
    expect(root(container)!.className).toBe("ds-appbar ds-appbar--sticky ds-appbar--primary ds-appbar--variant-elevation ds-appbar--elev-2");
    const outlined = mount(() => <AppBar variant="outlined" color="inherit" elevation={24} title="Outlined" />);
    expect(root(outlined.container)!.className).toBe("ds-appbar ds-appbar--static ds-appbar--inherit ds-appbar--variant-outlined");
    const secondary = mount(() => <AppBar position="fixed" color="secondary" title="Fixed" />);
    expect(root(secondary.container)!.className).toBe("ds-appbar ds-appbar--fixed ds-appbar--secondary ds-appbar--variant-elevation ds-appbar--elev-2");
  });

  it("unknown position, colour or variant read as the defaults", () => {
    const { container } = mount(() => (
      <AppBar position={"floating" as never} color={"neon" as never} variant={"raised" as never} title="X" />
    ));
    expect(root(container)!.className).toBe("ds-appbar ds-appbar--static ds-appbar--default ds-appbar--variant-elevation ds-appbar--elev-2");
  });

  it("elevation defaults to 4, floors, clamps to 0-24 and buckets into shadow steps; non-numbers read as 4", () => {
    const cases: Array<[unknown, string, string]> = [
      [undefined, "4", "ds-appbar--elev-2"],
      [0, "0", "ds-appbar--elev-0"],
      [1, "1", "ds-appbar--elev-1"],
      [2.9, "2", "ds-appbar--elev-1"],
      [3, "3", "ds-appbar--elev-2"],
      [8, "8", "ds-appbar--elev-2"],
      [9, "9", "ds-appbar--elev-3"],
      [24, "24", "ds-appbar--elev-3"],
      [99, "24", "ds-appbar--elev-3"],
      [-5, "0", "ds-appbar--elev-0"],
      ["12", "4", "ds-appbar--elev-2"],
      [Number.NaN, "4", "ds-appbar--elev-2"],
      [Number.POSITIVE_INFINITY, "4", "ds-appbar--elev-2"],
      [true, "4", "ds-appbar--elev-2"],
    ];
    for (const [elevation, data, step] of cases) {
      const { container } = mount(() => <AppBar elevation={elevation as number} title="X" />);
      expect(root(container)!.getAttribute("data-elevation")).toBe(data);
      expect(root(container)!.classList.contains(step)).toBe(true);
    }
  });

  it("blank title, actions and children draw no slots, and a fully empty bar draws nothing", () => {
    const { container } = mount(() => <AppBar title="  " actions={"  "} children={"  "} />);
    expect(root(container)).toBeNull();
    const noTitle = mount(() => <AppBar><span>only</span></AppBar>);
    expect(root(noTitle.container)!.querySelector(".ds-appbar__title")).toBeNull();
    expect(root(noTitle.container)!.querySelector(".ds-appbar__actions")).toBeNull();
    const numeric = mount(() => <AppBar title={42 as never}><span>only</span></AppBar>);
    expect(root(numeric.container)!.querySelector(".ds-appbar__title")).toBeNull();
  });

  it("a custom class lands, a numeric one does not; forwarded handlers fire", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => (
      <AppBar title="X" class="extra" onClick={onClick}><Button>Go</Button></AppBar>
    ));
    expect(root(container)!.classList.contains("extra")).toBe(true);
    await user.click(root(container)!.querySelector(".ds-appbar__start")!);
    expect(onClick).toHaveBeenCalledTimes(1);
    const bad = mount(() => <AppBar title="X" class={123 as never} />);
    expect(root(bad.container)!.className).toBe("ds-appbar ds-appbar--static ds-appbar--default ds-appbar--variant-elevation ds-appbar--elev-2");
  });

  it("sticky pins to the top and elevation/outlined styles differ, in the stylesheet", () => {
    useStyles("packages/core/src/components/AppBar.css");
    const sticky = mount(() => <AppBar position="sticky" title="X" />);
    expect(getComputedStyle(root(sticky.container)!).position).toBe("sticky");
    expect(getComputedStyle(root(sticky.container)!).top).toBe("0px");
    const flat = mount(() => <AppBar elevation={0} title="X" />);
    expect(getComputedStyle(root(flat.container)!).boxShadow).toBe("none");
    const outlined = mount(() => <AppBar variant="outlined" title="X" />);
    expect(getComputedStyle(root(outlined.container)!).boxShadow).toBe("none");
    expect(getComputedStyle(root(outlined.container)!).borderBottomStyle).toBe("solid");
  });
});
