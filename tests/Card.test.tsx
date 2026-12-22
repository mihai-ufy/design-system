import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { getByRole } from "@testing-library/dom";
import { Card } from "../packages/core/src/components/Card";

const root = (c: HTMLElement) => c.querySelector("section")!;

describe("Card", () => {
  it.each([
    [{}, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
    [{ variant: "muted", padding: "lg", interactive: true, class: "k" }, "ds-card ds-card--muted ds-card--pad-lg ds-card--interactive k", "rgb(243, 243, 245)", "24px", "pointer"],
    [{ variant: "flat", padding: "none" }, "ds-card ds-card--flat ds-card--pad-none", "rgba(0, 0, 0, 0)", "0px", "auto"],
    [{ variant: "default", padding: "sm", interactive: false }, "ds-card ds-card--default ds-card--pad-sm", "rgb(255, 255, 255)", "12px", "auto"],
    [{ href: "", target: "_blank", rel: "noopener" }, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
    // Degenerate inputs read as the defaults: unknown variant/padding have no stylesheet rule, a
    // truthy-string interactive is not boolean true, blank title/footer draw nothing, and a blank or
    // dangerous href is a section (the table body asserts no h3, footer, link, href/target/rel).
    [{ variant: "xl" as never, padding: "xl" as never }, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
    [{ variant: "DEFAULT" as never, padding: "SM" as never }, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
    [{ interactive: "yes" as never }, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
    [{ title: "   ", footer: "   " }, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
    [{ href: "   " }, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
    [{ href: "javascript:alert(1)" }, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
    [{ href: "java\tscript:alert(1)" }, "ds-card ds-card--default ds-card--pad-md", "rgb(255, 255, 255)", "16px", "auto"],
  ] as const)("%o renders a section of class %s: background %s, padding %s, cursor %s, a border and no shadow", (props, className, background, padding, cursor) => {
    useStyles("packages/core/src/components/Card.css");
    const { container } = mount(() => <Card {...props}>body</Card>);
    const r = root(container), s = getComputedStyle(r);
    expect(r.className).toBe(className);
    expect([s.backgroundColor, s.paddingTop, s.cursor, s.borderTopWidth, s.borderTopStyle]).toEqual([background, padding, cursor, "1px", "solid"]);
    expect(s.boxShadow).toBe(getComputedStyle(container).boxShadow);
    expect(r.textContent).toBe("body");
    expect(getComputedStyle(r).overflowWrap).toBe("break-word");
    for (const a of ["href", "target", "rel"]) expect(r.hasAttribute(a)).toBe(false);
    expect(container.querySelector("h3")).toBeNull();
    expect(container.querySelector("footer")).toBeNull();
    expect(container.querySelector("a")).toBeNull();
  });
  it("title, children, footer in that order; own props stay off the section, other attributes and handlers are forwarded", async () => {
    useStyles("packages/core/src/components/Card.css");
    const { container } = mount(() => <Card title="Hello" variant="muted" padding="sm" interactive footer={<button>Go</button>} class="k">x</Card>);
    const r = root(container);
    const h = container.querySelector("h3")!;
    expect(h.textContent).toBe("Hello");
    expect(h.className).toBe("ds-card__title");
    const f = container.querySelector("footer")!;
    expect(f.className).toBe("ds-card__footer");
    expect(f.querySelector("button")!.textContent).toBe("Go");
    const fs = getComputedStyle(f);
    expect([fs.borderTopStyle, fs.display, fs.justifyContent, fs.flexWrap]).toEqual(["solid", "flex", "space-between", "wrap"]);
    // border-box keeps a width:100% card inside its host; the footer wraps instead of spilling.
    expect([getComputedStyle(r).boxSizing, getComputedStyle(r).maxWidth]).toEqual(["border-box", "100%"]);
    expect(r.textContent).toBe("HelloxGo");
    expect(r.hasAttribute("title")).toBe(false);
    expect([...r.attributes].map((a) => a.name)).toEqual(["class"]);
    expect(r.className).toBe("ds-card ds-card--muted ds-card--pad-sm ds-card--interactive k");
    expect(container.querySelector("a")).toBeNull();
    const click = vi.fn();
    const fw = mount(() => <Card data-x="1" tabindex="0" aria-label="c" id="i" onClick={click} />);
    const fr = root(fw.container);
    expect(fr.getAttribute("data-x")).toBe("1");
    expect(fr.getAttribute("tabindex")).toBe("0");
    expect(fr.getAttribute("aria-label")).toBe("c");
    expect(fr.id).toBe("i");
    await fw.user.click(fr);
    expect(click).toHaveBeenCalledTimes(1);
  });
  it("href renders the whole card as one link, with the interactive class, link attributes and the other props", () => {
    const { container } = mount(() => <Card href="/projects/1" title="Project" footer="Updated today">Details</Card>);
    const link = getByRole(container, "link", { name: /Project/ });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/projects/1");
    expect(link.className).toBe("ds-card ds-card--default ds-card--pad-md ds-card--interactive");
    expect(link.querySelector("h3")!.textContent).toBe("Project");
    expect(link.querySelector("footer")!.textContent).toBe("Updated today");
    expect(link.textContent).toContain("Details");
    expect(container.querySelector("section")).toBeNull();
    const b = mount(() => <Card href="https://example.com" target="_blank" rel="noopener" variant="muted" padding="sm" class="k">x</Card>);
    const l = getByRole(b.container, "link");
    expect(l.getAttribute("target")).toBe("_blank");
    expect(l.getAttribute("rel")).toBe("noopener");
    expect(l.className).toBe("ds-card ds-card--muted ds-card--pad-sm ds-card--interactive k");
    const blank = mount(() => <Card href="/x" target="_blank">y</Card>);
    expect(getByRole(blank.container, "link").getAttribute("rel")).toBe("noopener noreferrer");
    // Padded hrefs trim; a padded _blank still gets the guard; a blank rel never defeats it.
    expect(getByRole(mount(() => <Card href="  /x  ">y</Card>).container, "link").getAttribute("href")).toBe("/x");
    const padded = getByRole(mount(() => <Card href="/x" target=" _blank ">y</Card>).container, "link");
    expect([padded.getAttribute("target"), padded.getAttribute("rel")]).toEqual(["_blank", "noopener noreferrer"]);
    for (const rel of ["", "   "])
      expect(getByRole(mount(() => <Card href="/x" target="_blank" rel={rel}>y</Card>).container, "link").getAttribute("rel")).toBe("noopener noreferrer");
    const noTarget = mount(() => <Card href="/x" target="  ">y</Card>);
    expect(getByRole(noTarget.container, "link").hasAttribute("target")).toBe(false);
    expect(getByRole(noTarget.container, "link").hasAttribute("rel")).toBe(false);
  });
});
