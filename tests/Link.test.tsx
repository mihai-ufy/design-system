import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Link } from "../packages/core/src/components/Link";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-link");

describe("Link", () => {
  it("is an anchor with the default colour, underline and size, forwarding native attributes", () => {
    const { container } = mount(() => <Link href="/docs" id="docs-link" data-x="1">Docs</Link>);
    const a = root(container)!;
    expect(a.tagName).toBe("A");
    expect(a.className).toBe("ds-link ds-link--primary ds-link--underline-hover ds-link--inherit-size");
    expect(a.getAttribute("href")).toBe("/docs");
    expect(a.getAttribute("id")).toBe("docs-link");
    expect(a.getAttribute("data-x")).toBe("1");
    expect(a.textContent).toBe("Docs");
  });

  it("applies known colour, underline and size classes", () => {
    const { container } = mount(() => <Link href="/x" color="danger" underline="always" size="lg">Danger</Link>);
    expect(root(container)!.className).toBe("ds-link ds-link--danger ds-link--underline-always ds-link--lg");
    const inherit = mount(() => <Link href="/x" color="inherit" underline="none" size="sm">Plain</Link>);
    expect(root(inherit.container)!.className).toBe("ds-link ds-link--inherit ds-link--underline-none ds-link--sm");
  });

  it("unknown colour, underline or size read as the defaults", () => {
    const { container } = mount(() => (
      <Link href="/x" color={"neon" as never} underline={"wavy" as never} size={"huge" as never}>X</Link>
    ));
    expect(root(container)!.className).toBe("ds-link ds-link--primary ds-link--underline-hover ds-link--inherit-size");
  });

  it("blank, non-string and dangerous hrefs draw no href, including tab-obfuscated schemes", () => {
    for (const href of ["", "   ", "javascript:alert(1)", "JaVaScRiPt:alert(1)", "java\tscript:alert(1)", "\n  data:text/html,x", "vbscript:x"] as const) {
      expect(root(mount(() => <Link href={href}>X</Link>).container)!.hasAttribute("href")).toBe(false);
    }
    expect(root(mount(() => <Link href={42 as never}>X</Link>).container)!.hasAttribute("href")).toBe(false);
    expect(root(mount(() => <Link href="/ok">X</Link>).container)!.getAttribute("href")).toBe("/ok");
  });

  it("target=\"_blank\" gets the noopener guard unless a non-blank rel is given; a blank target draws nothing", () => {
    const blank = root(mount(() => <Link href="/x" target="_blank">X</Link>).container)!;
    expect(blank.getAttribute("target")).toBe("_blank");
    expect(blank.getAttribute("rel")).toBe("noopener noreferrer");
    const padded = root(mount(() => <Link href="/x" target=" _blank ">X</Link>).container)!;
    expect(padded.getAttribute("target")).toBe("_blank");
    expect(padded.getAttribute("rel")).toBe("noopener noreferrer");
    const custom = root(mount(() => <Link href="/x" target="_blank" rel="author">X</Link>).container)!;
    expect(custom.getAttribute("rel")).toBe("author");
    const blankRel = root(mount(() => <Link href="/x" target="_blank" rel="  ">X</Link>).container)!;
    expect(blankRel.getAttribute("rel")).toBe("noopener noreferrer");
    const noTarget = root(mount(() => <Link href="/x" target="  ">X</Link>).container)!;
    expect(noTarget.hasAttribute("target")).toBe(false);
    expect(noTarget.hasAttribute("rel")).toBe(false);
  });

  it("forwards onClick and draws nothing for blank children; a custom class lands, a numeric one does not", async () => {
    const onClick = vi.fn();
    const { container, user } = mount(() => <Link href="/x" onClick={onClick} class="extra">Go</Link>);
    expect(root(container)!.className).toBe("ds-link ds-link--primary ds-link--underline-hover ds-link--inherit-size extra");
    await user.click(root(container)!);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(root(mount(() => <Link href="/x">{"  "}</Link>).container)).toBeNull();
    expect(root(mount(() => <Link href="/x" />).container)).toBeNull();
    const bad = mount(() => <Link href="/x" class={123 as never}>X</Link>);
    expect(root(bad.container)!.className).toBe("ds-link ds-link--primary ds-link--underline-hover ds-link--inherit-size");
  });

  it("underline-always is underlined and underline-none is not, in the stylesheet", () => {
    useStyles("packages/core/src/components/Link.css");
    const always = mount(() => <Link href="/x" underline="always">X</Link>);
    expect(getComputedStyle(root(always.container)!).textDecorationLine).toBe("underline");
    const none = mount(() => <Link href="/x" underline="none">X</Link>);
    expect(getComputedStyle(root(none.container)!).textDecorationLine).toBe("none");
  });
});
