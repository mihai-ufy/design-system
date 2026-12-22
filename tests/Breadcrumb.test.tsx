import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { getByRole, queryByRole } from "@testing-library/dom";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "../packages/core/src/components/Breadcrumb";

const full = () => (
  <Breadcrumb class="x" data-a="1">
    <BreadcrumbList class="y" data-a="2">
      <BreadcrumbItem class="i" data-a="3"><BreadcrumbLink class="l" href="/">Home</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator class="s" data-a="4" />
      <BreadcrumbItem><BreadcrumbEllipsis class="e" data-a="5">ignored</BreadcrumbEllipsis></BreadcrumbItem>
      <BreadcrumbSeparator>/</BreadcrumbSeparator>
      <BreadcrumbItem><BreadcrumbPage class="p" data-a="6">Current</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);

describe("Breadcrumb", () => {
  it("renders a labelled nav with an ordered list of links, separators, ellipsis and current page; parts merge class and forward attributes", () => {
    const { container } = mount(full);
    const nav = container.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Breadcrumb");
    expect(nav.className).toBe("ds-breadcrumb x");
    expect(nav.getAttribute("data-a")).toBe("1");
    const ol = nav.querySelector(":scope > ol")!;
    expect(ol.className).toBe("ds-breadcrumb__list y");
    expect(ol.getAttribute("data-a")).toBe("2");
    const items = ol.querySelectorAll(":scope > li.ds-breadcrumb__item");
    expect(items.length).toBe(3);
    expect(items[0].className).toBe("ds-breadcrumb__item i");
    expect(items[0].getAttribute("data-a")).toBe("3");

    const a = container.querySelector("a")!;
    expect(a.className).toBe("ds-breadcrumb__link l");
    expect(a.getAttribute("href")).toBe("/");
    expect(a.hasAttribute("type")).toBe(false);
    expect(a.textContent).toBe("Home");

    const p = container.querySelector<HTMLElement>(".ds-breadcrumb__page")!;
    expect(p.tagName).toBe("SPAN");
    expect(p.className).toBe("ds-breadcrumb__page p");
    expect(p.getAttribute("data-a")).toBe("6");
    expect(p.getAttribute("role")).toBe("link");
    expect(p.getAttribute("aria-current")).toBe("page");
    expect(p.getAttribute("aria-disabled")).toBe("true");
    expect(p.getAttribute("href")).toBeNull();
    expect(p.hasAttribute("tabindex")).toBe(false);

    const seps = ol.querySelectorAll(":scope > li.ds-breadcrumb__separator");
    expect(seps.length).toBe(2);
    for (const s of seps) {
      expect(s.getAttribute("role")).toBe("presentation");
      expect(s.getAttribute("aria-hidden")).toBe("true");
    }
    expect(seps[0].className).toBe("ds-breadcrumb__separator s");
    expect(seps[0].getAttribute("data-a")).toBe("4");
    expect(seps[0].querySelector("svg")).not.toBeNull();
    expect(seps[1].textContent).toBe("/");
    expect(seps[1].querySelector("svg")).toBeNull();

    // Attributes go on the hidden icon span, children nowhere; the "More" after it is what screen readers read.
    const e = container.querySelector(".ds-breadcrumb__ellipsis")!;
    expect(e.className).toBe("ds-breadcrumb__ellipsis e");
    expect(e.getAttribute("data-a")).toBe("5");
    expect(e.getAttribute("aria-hidden")).toBe("true");
    expect(e.querySelector("svg")).not.toBeNull();
    expect(e.textContent).toBe("");
    expect(e.nextElementSibling!.className).toBe("ds-breadcrumb__sr");
    expect(e.nextElementSibling!.textContent).toBe("More");

    // label names the landmark and is not forwarded; an aria-label attribute is overridden.
    const named = mount(() => <Breadcrumb label="Trail" aria-label="ignored"><BreadcrumbList /></Breadcrumb>).container.querySelector("nav")!;
    expect(named.getAttribute("aria-label")).toBe("Trail");
    expect([...named.attributes].map((x) => x.name).sort()).toEqual(["aria-label", "class"]);
    expect(mount(() => <Breadcrumb aria-label="ignored" />).container.querySelector("nav")!.getAttribute("aria-label")).toBe("Breadcrumb");
  });
  it("BreadcrumbLink: onClick without href renders a type=button button; with href it stays a link; attributes reach either", () => {
    let clicks = 0;
    const b = mount(() => <BreadcrumbLink class="x" onClick={() => clicks++}>Projects</BreadcrumbLink>).container;
    const button = getByRole(b, "button", { name: "Projects" });
    expect(button.getAttribute("type")).toBe("button");
    expect(button.className).toBe("ds-breadcrumb__link x");
    expect(queryByRole(b, "link")).toBeNull();
    button.click();
    expect(clicks).toBe(1);

    const d = mount(() => <BreadcrumbLink onClick={() => clicks++} aria-label="Back to projects" disabled>Projects</BreadcrumbLink>).container;
    const disabled = getByRole(d, "button", { name: "Back to projects" }) as HTMLButtonElement;
    expect(disabled.disabled).toBe(true);
    disabled.click();
    expect(clicks).toBe(1);

    const l = mount(() => <BreadcrumbLink href="#p" onClick={(e) => { e.preventDefault(); clicks++; }}>Projects</BreadcrumbLink>).container;
    const link = getByRole(l, "link", { name: "Projects" });
    expect(link.getAttribute("href")).toBe("#p");
    expect(queryByRole(l, "button")).toBeNull();
    link.click();
    expect(clicks).toBe(2);
  });

  it("a long crumb breaks inside a narrow container, links keep a 24px hit area, and a disabled button link is visibly disabled", () => {
    useStyles("packages/core/src/components/Breadcrumb.css");
    const { container } = mount(() => (
      <Breadcrumb><BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="/x">SupercalifragilisticexpialidociousInternationalization</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Pneumonoultramicroscopicsilicovolcanoconiosis</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList></Breadcrumb>
    ));
    const link = container.querySelector("a.ds-breadcrumb__link")!;
    const linkStyle = getComputedStyle(link);
    // Items and links give up width first, so the word breaks instead of overflowing the list.
    expect([getComputedStyle(link.closest(".ds-breadcrumb__item")!).minWidth, getComputedStyle(link.closest(".ds-breadcrumb__item")!).maxWidth, linkStyle.minWidth, linkStyle.overflowWrap]).toEqual(["0px", "100%", "0px", "anywhere"]);
    expect(getComputedStyle(container.querySelector(".ds-breadcrumb__page")!).overflowWrap).toBe("anywhere");
    // The text line alone is 19.5px: the link keeps a 24px floor, and its padding sits inside that hit area.
    expect([linkStyle.minHeight, linkStyle.paddingLeft, linkStyle.paddingRight]).toEqual(["24px", "4px", "4px"]);
    const disabled = mount(() => <BreadcrumbLink onClick={() => {}} disabled>Projects</BreadcrumbLink>).container.querySelector("button")!;
    expect(getComputedStyle(disabled).cursor).toBe("not-allowed");
  });
});
