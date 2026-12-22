import { createSignal } from "solid-js";
import { describe, it, expect, vi } from "vitest";
import type { JSX } from "@solidjs/web";
import { mount, useStyles } from "./helpers";
import { Button, ButtonLink } from "../packages/core/src/components/Button";

/** Every attribute of the rendered element (so nothing leaks unseen) and its parts in order. */
const look = (c: HTMLElement) => {
  const el = c.firstElementChild!;
  return { tag: el.tagName, attrs: Object.fromEntries([...el.attributes].map((a) => [a.name, a.value])), parts: [...el.children].map((k) => k.outerHTML) };
};
const label = (text: string) => `<span class="ds-btn__label">${text}</span>`;
const affix = (html: string) => `<span class="ds-btn__affix">${html}</span>`;
const SPINNER = '<span class="ds-btn__spinner" aria-hidden="true"></span>';

describe("Button", () => {
  it.each<[string, () => JSX.Element, Record<string, string>, string[]]>([
    ["defaults: type=button, primary, md, square, only a label", () => <Button>Save</Button>,
      { type: "button", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("Save")]],
    ["variant, size, shape, fullWidth and class", () => <Button variant="danger" size="lg" shape="pill" fullWidth class="extra">x</Button>,
      { type: "button", class: "ds-btn ds-btn--danger ds-btn--lg ds-btn--pill ds-btn--full extra" }, [label("x")]],
    ["ghost, sm, circle", () => <Button variant="ghost" size="sm" shape="circle">x</Button>,
      { type: "button", class: "ds-btn ds-btn--ghost ds-btn--sm ds-btn--circle" }, [label("x")]],
    ["component props don't leak to the DOM; loading adds the spinner, aria-busy and aria-disabled",
      () => <Button variant="danger" size="lg" shape="pill" loading fullWidth prefix="p" suffix="s">x</Button>,
      { type: "button", "aria-disabled": "true", "aria-busy": "true", class: "ds-btn ds-btn--danger ds-btn--lg ds-btn--pill ds-btn--loading ds-btn--full" },
      [SPINNER, affix("p"), label("x"), affix("s")]],
    ["prefix and suffix around the label, in order", () => <Button prefix={<i data-t="p" />} suffix={<i data-t="s" />}>Go</Button>,
      { type: "button", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [affix('<i data-t="p"></i>'), label("Go"), affix('<i data-t="s"></i>')]],
    ["icon-only: aria-label passes through, no label span", () => <Button aria-label="Add" prefix={<i />} shape="circle" />,
      { type: "button", "aria-label": "Add", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--circle" }, [affix("<i></i>")]],
    ["native attributes pass through and type can be overridden", () => <Button type="submit" data-x="1" title="t">s</Button>,
      { type: "submit", "data-x": "1", title: "t", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("s")]],
    ['aria-disabled="true" stays focusable (not disabled)', () => <Button aria-disabled="true">Next</Button>,
      { type: "button", "aria-disabled": "true", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("Next")]],
    ['aria-disabled="false" is dropped', () => <Button aria-disabled="false">Next</Button>,
      { type: "button", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("Next")]],
    ["disabled wins over loading: disabled, no aria-disabled", () => <Button disabled loading>x</Button>,
      { type: "button", disabled: "", "aria-busy": "true", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-btn--loading" }, [SPINNER, label("x")]],
    ["unknown variant, size and shape read as the defaults", () => <Button variant={"banana" as never} size={"huge" as never} shape={"hexagon" as never}>x</Button>,
      { type: "button", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("x")]],
    ["an unknown type reads as button (an invalid type would submit its form)", () => <Button type={"banana" as never}>x</Button>,
      { type: "button", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("x")]],
    ['non-boolean loading, fullWidth and disabled count as false', () => <Button loading={"yes" as never} fullWidth={"yes" as never} disabled={"false" as never}>x</Button>,
      { type: "button", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("x")]],
  ])("%s", (_, ui, attrs, parts) => {
    const { container } = mount(ui);
    expect(look(container)).toEqual({ tag: "BUTTON", attrs, parts });
  });

  it('onClick runs on click, Enter and Space; disabled, loading and aria-disabled="true" ignore presses, and only disabled leaves the tab order', async () => {
    const [fa, fb, fc, fd, parent] = [vi.fn(), vi.fn(), vi.fn(), vi.fn(), vi.fn()];
    const { container, user } = mount(() => (
      <div onClick={parent}>
        <Button onClick={fa}>a</Button><Button disabled onClick={fb}>b</Button><Button loading onClick={fc}>c</Button><Button aria-disabled="true" onClick={fd}>d</Button>
      </div>
    ));
    const [a, b, c, d] = Array.from(container.querySelectorAll("button"));
    for (const el of [a, b, c, d]) await user.click(el);
    expect([fa, fb, fc, fd].map((f) => f.mock.calls.length)).toEqual([1, 0, 0, 0]);
    // An inert press doesn't bubble either: the parent only saw a's click.
    expect(parent).toHaveBeenCalledTimes(1);
    expect(parent.mock.calls[0][0].target).toBe(a);
    expect(document.activeElement).toBe(d);
    d.blur();
    await user.tab();
    expect(document.activeElement).toBe(a);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(fa).toHaveBeenCalledTimes(3);
    await user.tab();
    expect(document.activeElement).toBe(c);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.tab();
    expect(document.activeElement).toBe(d);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect([fa, fb, fc, fd].map((f) => f.mock.calls.length)).toEqual([3, 0, 0, 0]);
    expect(parent).toHaveBeenCalledTimes(3);
  });

  // Found by Bombadil (focusNotDropped in tests/bombadil/shared.ts): `disabled` dropped focus to <body>.
  it("a button that starts loading when pressed keeps focus, and does not submit its form while loading", async () => {
    const [loading, setLoading] = createSignal(false);
    const submit = vi.fn((e: Event) => e.preventDefault());
    const { container, user, settle } = mount(() => (
      <form onSubmit={submit}><input aria-label="Name" /><Button type="submit" loading={loading()} onClick={() => setLoading(true)}>Save</Button></form>
    ));
    const b = container.querySelector("button")!;
    await user.click(b);
    await settle();
    expect(submit).toHaveBeenCalledTimes(1);
    expect(b.disabled).toBe(false);
    expect(document.activeElement).toBe(b);
    await user.click(b);
    await user.type(container.querySelector("input")!, "x{Enter}");
    expect(submit).toHaveBeenCalledTimes(1);
  });
});

describe("ButtonLink", () => {
  it.each<[string, () => JSX.Element, Record<string, string>, string[]]>([
    ["an <a href> with the Button classes and parts, no rel without target", () => <ButtonLink href="/docs" variant="ghost" size="sm" prefix={<i>p</i>}>Docs</ButtonLink>,
      { href: "/docs", class: "ds-btn ds-btn--ghost ds-btn--sm ds-btn--square" }, [affix("<i>p</i>"), label("Docs")]],
    ["defaults like Button: primary, md, square", () => <ButtonLink href="#">Go</ButtonLink>,
      { href: "#", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("Go")]],
    ["icon-only circle link with aria-label, fullWidth and class; style props don't leak",
      () => <ButtonLink href="#" shape="circle" aria-label="Settings" fullWidth class="mine" prefix={<i>i</i>} suffix="s" />,
      { href: "#", "aria-label": "Settings", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--circle ds-btn--full mine" }, [affix("<i>i</i>"), affix("s")]],
    ['target=_blank gets rel="noopener noreferrer"', () => <ButtonLink href="https://a.example" target="_blank">A</ButtonLink>,
      { href: "https://a.example", target: "_blank", rel: "noopener noreferrer", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("A")]],
    ["target=_blank keeps a given rel", () => <ButtonLink href="https://b.example" target="_blank" rel="me">B</ButtonLink>,
      { href: "https://b.example", target: "_blank", rel: "me", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("B")]],
    ["unknown variant, size and shape read as the defaults", () => <ButtonLink href="#" variant={"banana" as never} size={"huge" as never} shape={"hexagon" as never}>B</ButtonLink>,
      { href: "#", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("B")]],
    ["a blank or dangerous href draws no href; a blank rel does not defeat the _blank guard", () => <ButtonLink href="  javascript:alert(1)" target="_blank" rel=" ">B</ButtonLink>,
      { target: "_blank", rel: "noopener noreferrer", class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("B")]],
    ["a blank href draws no href", () => <ButtonLink href="  ">B</ButtonLink>,
      { class: "ds-btn ds-btn--primary ds-btn--md ds-btn--square" }, [label("B")]],
  ])("%s", (_, ui, attrs, parts) => {
    const { container } = mount(ui);
    expect(look(container)).toEqual({ tag: "A", attrs, parts });
  });
});

describe("Button styles", () => {
  it("a long label wraps inside a constrained button instead of spilling past it, and circle stays square", () => {
    useStyles("packages/core/src/components/Button.css");
    const { container } = mount(() => <>
      <Button>https://subdomain.example-domain.com/api/v1/</Button>
      <Button shape="circle" aria-label="Add">+</Button>
    </>);
    const [btn, circle] = container.querySelectorAll("button");
    expect([getComputedStyle(btn).whiteSpace, getComputedStyle(btn).minWidth, getComputedStyle(btn).maxWidth]).toEqual(["normal", "0px", "100%"]);
    expect([getComputedStyle(btn).minHeight, getComputedStyle(btn).height]).toEqual(["40px", "auto"]);
    expect([getComputedStyle(btn.querySelector(".ds-btn__label")!).minWidth, getComputedStyle(btn.querySelector(".ds-btn__label")!).overflowWrap]).toEqual(["0px", "anywhere"]);
    expect([getComputedStyle(circle).height, getComputedStyle(circle).width, getComputedStyle(circle).overflow]).toEqual(["40px", "40px", "hidden"]);
  });
});
