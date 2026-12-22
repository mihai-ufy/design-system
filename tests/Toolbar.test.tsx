import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Toolbar } from "../packages/core/src/components/Toolbar";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-toolbar");

describe("Toolbar", () => {
  it("renders a flex div with the default regular variant and forwards attributes", () => {
    const { container } = mount(() => (
      <Toolbar id="bar" data-x="1" aria-label="Main actions"><button type="button">Menu</button><span>Title</span></Toolbar>
    ));
    const el = root(container)!;
    expect(el.tagName).toBe("DIV");
    expect(el.className).toBe("ds-toolbar ds-toolbar--regular");
    expect(el.getAttribute("id")).toBe("bar");
    expect(el.getAttribute("data-x")).toBe("1");
    expect(el.getAttribute("aria-label")).toBe("Main actions");
    expect(el.textContent).toBe("MenuTitle");
  });

  it("applies the dense variant and the no-gutters class only for boolean true", () => {
    const dense = mount(() => <Toolbar variant="dense" disableGutters><span>Actions</span></Toolbar>);
    expect(root(dense.container)!.className).toBe("ds-toolbar ds-toolbar--dense ds-toolbar--no-gutters");
    const stringy = mount(() => <Toolbar variant="dense" disableGutters={"true" as never}><span>Actions</span></Toolbar>);
    expect(root(stringy.container)!.className).toBe("ds-toolbar ds-toolbar--dense");
    const numeric = mount(() => <Toolbar disableGutters={1 as never}><span>Actions</span></Toolbar>);
    expect(root(numeric.container)!.className).toBe("ds-toolbar ds-toolbar--regular");
  });

  it("unknown variants read as regular and a custom class lands on the root", () => {
    const { container } = mount(() => <Toolbar variant={"compact" as never} class="inside"><span>Actions</span></Toolbar>);
    expect(root(container)!.className).toBe("ds-toolbar ds-toolbar--regular inside");
    const badClass = mount(() => <Toolbar class={123 as never}><span>Actions</span></Toolbar>);
    expect(root(badClass.container)!.className).toBe("ds-toolbar ds-toolbar--regular");
  });

  it("draws nothing for blank or empty children", () => {
    expect(root(mount(() => <Toolbar />).container)).toBeNull();
    expect(root(mount(() => <Toolbar>{"  "}</Toolbar>).container)).toBeNull();
  });

  it("applies the heights, gutters and centring from the stylesheet", () => {
    useStyles("packages/core/src/components/Toolbar.css");
    const regular = mount(() => <Toolbar><span>Actions</span></Toolbar>).container;
    expect(getComputedStyle(root(regular)!).display).toBe("flex");
    expect(getComputedStyle(root(regular)!).alignItems).toBe("center");
    // jsdom's default viewport is >= 640px, so the breakpoint rule applies: 64px and 24px gutters.
    expect(getComputedStyle(root(regular)!).minHeight).toBe("64px");
    expect(getComputedStyle(root(regular)!).paddingLeft).toBe("24px");
    const dense = mount(() => <Toolbar variant="dense"><span>Actions</span></Toolbar>).container;
    expect(getComputedStyle(root(dense)!).minHeight).toBe("48px");
    const noGutters = mount(() => <Toolbar disableGutters><span>Actions</span></Toolbar>).container;
    expect(getComputedStyle(root(noGutters)!).paddingLeft).toBe("0px");
  });
});
