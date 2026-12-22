import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Item, ItemGroup, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemSeparator } from "../packages/core/src/components/Item";

const el = (c: HTMLElement) => c.querySelector(".ds-item")!;
describe("Item", () => {
  it("renders a div with default classes", () => {
    const { container } = mount(() => <Item>Hi</Item>);
    expect(el(container).tagName).toBe("DIV");
    expect(el(container).className.trim()).toBe("ds-item ds-item--default");
    expect(el(container).hasAttribute("data-interactive")).toBe(false);
  });
  it("variant and size", () => {
    const { container } = mount(() => <Item variant="outline" size="sm" />);
    expect(el(container).classList.contains("ds-item--outline")).toBe(true);
    expect(el(container).classList.contains("ds-item--sm")).toBe(true);
    expect(el(container).getAttribute("data-variant")).toBe("outline");
    const m = mount(() => <Item variant="muted" />);
    expect(el(m.container).classList.contains("ds-item--muted")).toBe(true);
    // Unknown variant/size have no stylesheet: they read as the defaults.
    const bogus = mount(() => <Item variant={"danger" as never} size={"xl" as never} />);
    expect(el(bogus.container).classList.contains("ds-item--default")).toBe(true);
    expect(el(bogus.container).getAttribute("data-variant")).toBe("default");
    expect(el(bogus.container).getAttribute("data-size")).toBe("default");
  });
  it("renders a link with href", () => {
    const { container } = mount(() => <Item href="/x" target="_blank">Go</Item>);
    const a = el(container);
    expect(a.tagName).toBe("A");
    expect(a.getAttribute("href")).toBe("/x");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.hasAttribute("data-interactive")).toBe(true);
  });
  it("disabled link falls back to non-link with aria-disabled", () => {
    const { container } = mount(() => <Item href="/x" disabled />);
    expect(el(container).tagName).toBe("DIV");
    expect(el(container).hasAttribute("href")).toBe(false);
    expect(el(container).getAttribute("aria-disabled")).toBe("true");
  });
  it("as=button is a focusable button and clickable", async () => {
    let n = 0;
    const { container, user } = mount(() => <Item as="button" onClick={() => n++}>B</Item>);
    const b = el(container) as HTMLButtonElement;
    expect(b.tagName).toBe("BUTTON");
    expect(b.type).toBe("button");
    await user.tab();
    expect(document.activeElement).toBe(b);
    await user.keyboard("{Enter}");
    expect(n).toBe(1);
  });
  it("as=button disabled", () => {
    const { container } = mount(() => <Item as="button" disabled />);
    expect((el(container) as HTMLButtonElement).disabled).toBe(true);
  });
  it("as=li renders list item", () => {
    const { container } = mount(() => <ul><Item as="li">x</Item></ul>);
    expect(el(container).tagName).toBe("LI");
  });
  it("merges class/attrs and does not leak props", () => {
    const { container } = mount(() => <Item class="x" data-a="1" variant="muted" size="sm" />);
    expect(el(container).classList.contains("x")).toBe(true);
    expect(el(container).getAttribute("data-a")).toBe("1");
    expect(el(container).hasAttribute("variant")).toBe(false);
    expect(el(container).hasAttribute("size")).toBe(false);
  });
});

describe("Item parts", () => {
  it("compose with correct classes and roles", () => {
    const { container } = mount(() => (
      <ItemGroup class="g">
        <Item>
          <ItemMedia variant="icon">i</ItemMedia>
          <ItemContent class="c"><ItemTitle>T</ItemTitle><ItemDescription>D</ItemDescription></ItemContent>
          <ItemActions>A</ItemActions>
        </Item>
        <ItemSeparator />
      </ItemGroup>
    ));
    const g = container.querySelector(".ds-item-group")!;
    expect(g.getAttribute("role")).toBe("list");
    expect(g.classList.contains("g")).toBe(true);
    expect(container.querySelector(".ds-item__media--icon")).not.toBeNull();
    expect(container.querySelector(".ds-item__content.c")).not.toBeNull();
    expect(container.querySelector(".ds-item__title")!.textContent).toBe("T");
    expect(container.querySelector(".ds-item__description")!.tagName).toBe("P");
    expect(container.querySelector(".ds-item__actions")!.textContent).toBe("A");
    expect(container.querySelector(".ds-item__separator")!.getAttribute("role")).toBe("none");
  });
  it("media defaults and image variant", () => {
    const { container } = mount(() => <><ItemMedia>i</ItemMedia><ItemMedia variant="image">x</ItemMedia></>);
    const m = container.querySelectorAll(".ds-item__media");
    expect(m[0].classList.contains("ds-item__media--default")).toBe(true);
    expect(m[1].getAttribute("data-variant")).toBe("image");
    // An unknown media variant has no stylesheet: it reads as "default".
    const bogus = mount(() => <ItemMedia variant={"hero" as never}>i</ItemMedia>);
    expect(bogus.container.querySelector(".ds-item__media")!.classList.contains("ds-item__media--default")).toBe(true);
    expect(bogus.container.querySelector(".ds-item__media")!.getAttribute("data-variant")).toBe("default");
  });
  // Blank parts draw only an empty box (a bare icon square, an empty title); they draw nothing.
  it.each([
    ["media", <ItemMedia variant="icon">{"   "}</ItemMedia>, ".ds-item__media"],
    ["content", <ItemContent>{" "}</ItemContent>, ".ds-item__content"],
    ["title", <ItemTitle>{"  "}</ItemTitle>, ".ds-item__title"],
    ["description", <ItemDescription></ItemDescription>, ".ds-item__description"],
    ["actions", <ItemActions> </ItemActions>, ".ds-item__actions"],
  ] as const)("blank %s draws nothing", (_name, part, sel) => {
    const { container } = mount(() => part);
    expect(container.querySelector(sel)).toBeNull();
  });
});

describe("Item inside ItemGroup", () => {
  it("div items get role=listitem; standalone items do not", () => {
    const { container } = mount(() => (
      <>
        <ItemGroup><Item>a</Item><Item as="li">b</Item><Item href="/x">c</Item></ItemGroup>
        <Item class="solo">d</Item>
      </>
    ));
    const items = container.querySelectorAll(".ds-item-group .ds-item");
    expect(items[0].getAttribute("role")).toBe("listitem");
    expect(items[1].getAttribute("role")).toBeNull();
    expect(items[2].getAttribute("role")).toBeNull(); // links keep their native role
    expect(container.querySelector(".solo")!.getAttribute("role")).toBeNull();
  });
  it("link and button items in a group sit in a listitem wrapper, so the list has only listitems", () => {
    const { container } = mount(() => (
      <ItemGroup><Item href="/x">link</Item><Item as="button">button</Item><Item>div</Item></ItemGroup>
    ));
    const children = [...container.querySelector('[role="list"]')!.children];
    expect(children.map((c) => c.getAttribute("role") ?? c.tagName.toLowerCase())).toEqual(["listitem", "listitem", "listitem"]);
    expect(children[0].className).toBe("ds-item-group__item");
    expect(children[0].firstElementChild!.tagName).toBe("A");
    expect(children[1].firstElementChild!.tagName).toBe("BUTTON");
    expect(children[2].classList.contains("ds-item")).toBe(true);
  });
  it("a standalone link item has no wrapper", () => {
    const { container } = mount(() => <Item href="/x">link</Item>);
    expect(container.firstElementChild!.tagName).toBe("A");
    expect(container.querySelector(".ds-item-group__item")).toBeNull();
  });
  it("as=button takes a type, so it can submit its form", async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    const { container, user } = mount(() => <form onSubmit={onSubmit}><Item as="button" type="submit">Save</Item></form>);
    const b = el(container) as HTMLButtonElement;
    expect(b.type).toBe("submit");
    await user.click(b);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
  it("as=button without type does not submit its form", async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    const { container, user } = mount(() => <form onSubmit={onSubmit}><Item as="button">Open</Item></form>);
    await user.click(el(container));
    expect(onSubmit).not.toHaveBeenCalled();
  });
  // Degenerate props must not leak: unknown as/type read as the defaults, blank or dangerous
  // hrefs draw no link, and only boolean true disables.
  it.each([
    ["unknown as", <Item as={"span" as never}>x</Item>, (c: HTMLElement) => expect(el(c).tagName).toBe("DIV")],
    ["as=a without href", <Item as={"a" as never}>x</Item>, (c: HTMLElement) => expect(el(c).tagName).toBe("DIV")],
    ["unknown type", <Item as="button" type={"bogus" as never}>x</Item>, (c: HTMLElement) => expect((el(c) as HTMLButtonElement).type).toBe("button")],
    ["blank href", <Item href="">x</Item>, (c: HTMLElement) => expect(el(c).tagName).toBe("DIV")],
    ["whitespace href", <Item href={"   "}>x</Item>, (c: HTMLElement) => expect(el(c).tagName).toBe("DIV")],
    ["javascript: href", <Item href="javascript:alert(1)">x</Item>, (c: HTMLElement) => expect(el(c).tagName).toBe("DIV")],
    ["tab-embedded javascript: href", <Item href={"  java\tscript:alert(1)"}>x</Item>, (c: HTMLElement) => expect(el(c).tagName).toBe("DIV")],
    ["data: href", <Item href="data:text/html,x">x</Item>, (c: HTMLElement) => expect(el(c).tagName).toBe("DIV")],
    ["padded href", <Item href={" /x "}>x</Item>, (c: HTMLElement) => { expect(el(c).tagName).toBe("A"); expect(el(c).getAttribute("href")).toBe("/x"); }],
    ["string disabled on button", <Item as="button" disabled={"false" as never}>x</Item>, (c: HTMLElement) => expect((el(c) as HTMLButtonElement).disabled).toBe(false)],
    ["string disabled on div", <Item disabled={"false" as never}>x</Item>, (c: HTMLElement) => { expect(el(c).hasAttribute("data-disabled")).toBe(false); expect(el(c).getAttribute("aria-disabled")).toBeNull(); }],
  ] as const)("degenerate %s sanitizes", (_name, node, check) => {
    const { container } = mount(() => node);
    check(container);
  });
  it("type is ignored when not rendered as a button", () => {
    const { container } = mount(() => <Item type="submit">x</Item>);
    expect(el(container).hasAttribute("type")).toBe(false);
  });
});
