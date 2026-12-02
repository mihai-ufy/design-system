import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { getByRole, queryByRole } from "@testing-library/dom";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "../src/components/Breadcrumb";

const full = () => (
  <Breadcrumb>
    <BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
      <BreadcrumbSeparator>/</BreadcrumbSeparator>
      <BreadcrumbItem><BreadcrumbPage>Current</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
);

describe("Breadcrumb", () => {
  it("renders a nav landmark with default and custom label", () => {
    const { container } = mount(full);
    const nav = container.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Breadcrumb");
    expect(nav.classList.contains("ds-breadcrumb")).toBe(true);
    const c2 = mount(() => <Breadcrumb label="Trail"><BreadcrumbList /></Breadcrumb>).container;
    expect(c2.querySelector("nav")!.getAttribute("aria-label")).toBe("Trail");
  });
  it("list is an ol with li items", () => {
    const { container } = mount(full);
    const ol = container.querySelector("ol.ds-breadcrumb__list")!;
    expect(ol).not.toBeNull();
    expect(ol.querySelectorAll("li.ds-breadcrumb__item").length).toBe(3);
  });
  it("link renders an anchor with href", () => {
    const { container } = mount(full);
    const a = container.querySelector("a.ds-breadcrumb__link")!;
    expect(a.getAttribute("href")).toBe("/");
    expect(a.textContent).toBe("Home");
  });
  it("page is the current page and not a link", () => {
    const { container } = mount(full);
    const p = container.querySelector(".ds-breadcrumb__page")!;
    expect(p.getAttribute("aria-current")).toBe("page");
    expect(p.getAttribute("aria-disabled")).toBe("true");
    expect(p.tagName).toBe("SPAN");
    expect(p.getAttribute("href")).toBeNull();
  });
  it("separators are presentational, with default chevron and custom children", () => {
    const { container } = mount(full);
    const seps = container.querySelectorAll("li.ds-breadcrumb__separator");
    expect(seps.length).toBe(2);
    for (const s of seps) {
      expect(s.getAttribute("role")).toBe("presentation");
      expect(s.getAttribute("aria-hidden")).toBe("true");
    }
    expect(seps[0].querySelector("svg")).not.toBeNull();
    expect(seps[1].textContent).toBe("/");
    expect(seps[1].querySelector("svg")).toBeNull();
  });
  it("ellipsis is hidden but has a screen-reader label", () => {
    const { container } = mount(full);
    const e = container.querySelector(".ds-breadcrumb__ellipsis")!;
    expect(e.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ds-breadcrumb__sr")!.textContent).toBe("More");
  });
  it("merges class and attributes", () => {
    const { container } = mount(() => <Breadcrumb class="x" data-a="1"><BreadcrumbList class="y" /></Breadcrumb>);
    const nav = container.querySelector("nav")!;
    expect(nav.classList.contains("x")).toBe(true);
    expect(nav.getAttribute("data-a")).toBe("1");
    expect(container.querySelector("ol")!.classList.contains("y")).toBe(true);
    expect(nav.hasAttribute("label")).toBe(false);
  });
  describe("BreadcrumbLink without href", () => {
    it("onClick without href renders a button styled as a crumb, and clicking calls it", () => {
      let clicks = 0;
      const { container } = mount(() => <BreadcrumbLink class="x" onClick={() => clicks++}>Projects</BreadcrumbLink>);
      const button = getByRole(container, "button", { name: "Projects" });
      expect(button.getAttribute("type")).toBe("button");
      expect(button.className).toBe("ds-breadcrumb__link x");
      expect(queryByRole(container, "link")).toBeNull();
      button.click();
      expect(clicks).toBe(1);
    });
    it("forwards attributes to the button", () => {
      const { container } = mount(() => <BreadcrumbLink onClick={() => {}} aria-label="Back to projects" disabled>Projects</BreadcrumbLink>);
      const button = getByRole(container, "button", { name: "Back to projects" }) as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    });
    it("with href stays a link even when it has onClick", () => {
      let clicks = 0;
      const { container } = mount(() => <BreadcrumbLink href="#p" onClick={(e) => { e.preventDefault(); clicks++; }}>Projects</BreadcrumbLink>);
      const link = getByRole(container, "link", { name: "Projects" });
      expect(link.getAttribute("href")).toBe("#p");
      expect(queryByRole(container, "button")).toBeNull();
      link.click();
      expect(clicks).toBe(1);
    });
  });
});
