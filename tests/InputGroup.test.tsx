import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupTextarea, InputGroupText, InputGroupButton } from "../packages/core/src/components/InputGroup";

describe("InputGroup", () => {
  it("renders a role=group div (or the role passed) and its parts with merged classes and forwarded attributes; addons default to start, InputGroupButton to ghost/sm; the input is typeable", async () => {
    const { container, user } = mount(() => (
      <>
        <InputGroup class="x" aria-label="Search" data-a="1">
          <InputGroupAddon class="a" id="s"><InputGroupText class="t" id="tx">kg</InputGroupText></InputGroupAddon>
          <InputGroupInput class="y" placeholder="Search" type="email" />
          <InputGroupAddon align="end">
            <InputGroupButton>Go</InputGroupButton>
            <InputGroupButton variant="primary" size="md" class="z">Copy</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup role="search"><InputGroupTextarea class="w" rows={3} /></InputGroup>
      </>
    ));
    const [g, search] = container.querySelectorAll(".ds-input-group");
    expect(g.getAttribute("role")).toBe("group");
    expect(g.getAttribute("aria-label")).toBe("Search");
    expect(g.className).toBe("ds-input-group x");
    expect(g.getAttribute("data-a")).toBe("1");
    expect(g.hasAttribute("data-disabled")).toBe(false);
    expect(g.hasAttribute("data-invalid")).toBe(false);
    expect(search.getAttribute("role")).toBe("search");
    const [s, e] = container.querySelectorAll(".ds-input-group__addon");
    expect(s.className).toBe("ds-input-group__addon ds-input-group__addon--start a");
    expect(s.getAttribute("data-align")).toBe("start");
    expect(s.id).toBe("s");
    expect(e.className).toBe("ds-input-group__addon ds-input-group__addon--end");
    expect(e.getAttribute("data-align")).toBe("end");
    expect(e.hasAttribute("align")).toBe(false);
    const text = container.querySelector(".ds-input-group__text")!;
    expect(text.className).toBe("ds-input-group__text t");
    expect(text.id).toBe("tx");
    expect(text.textContent).toBe("kg");
    const i = container.querySelector("input")!;
    expect(i.className).toBe("ds-input-group__control y");
    expect(i.placeholder).toBe("Search");
    expect(i.type).toBe("email");
    expect(i.disabled).toBe(false);
    expect(i.hasAttribute("aria-invalid")).toBe(false);
    const t = container.querySelector("textarea")!;
    expect(t.className).toBe("ds-input-group__control ds-input-group__textarea w");
    expect(t.rows).toBe(3);
    expect(t.hasAttribute("aria-invalid")).toBe(false);
    const [go, copy] = container.querySelectorAll("button");
    expect(go.className).toBe("ds-btn ds-btn--ghost ds-btn--sm ds-btn--square ds-input-group__button");
    expect(go.type).toBe("button");
    expect(go.disabled).toBe(false);
    expect(copy.className).toBe("ds-btn ds-btn--primary ds-btn--md ds-btn--square ds-input-group__button z");
    await user.type(i, "hi");
    expect(i.value).toBe("hi");
  });

  it("disabled and invalid reach the group's InputGroupInput, InputGroupTextarea and InputGroupButton (not other controls) and don't leak onto the div; a control's own disabled and aria-invalid still apply", () => {
    const { container } = mount(() => (
      <>
        <InputGroup disabled>
          <InputGroupInput /><InputGroupTextarea /><InputGroupButton>Go</InputGroupButton><button type="button">Plain</button>
        </InputGroup>
        <InputGroup invalid>
          <InputGroupInput aria-invalid="false" /><InputGroupTextarea /><InputGroupButton>Go</InputGroupButton>
        </InputGroup>
        <InputGroup>
          <InputGroupInput disabled aria-invalid="true" /><InputGroupTextarea aria-invalid="grammar" /><InputGroupButton disabled>Go</InputGroupButton>
        </InputGroup>
      </>
    ));
    const [dis, inv, own] = container.querySelectorAll(".ds-input-group");
    const parts = (g: Element) => ({
      input: g.querySelector("input")!, textarea: g.querySelector("textarea")!, buttons: [...g.querySelectorAll("button")],
    });
    expect(dis.getAttribute("data-disabled")).toBe("");
    expect(dis.hasAttribute("disabled")).toBe(false);
    expect(dis.hasAttribute("data-invalid")).toBe(false);
    const d = parts(dis);
    expect([d.input.disabled, d.textarea.disabled, ...d.buttons.map((b) => b.disabled)]).toEqual([true, true, true, false]);
    expect(d.input.hasAttribute("aria-invalid")).toBe(false);

    expect(inv.getAttribute("data-invalid")).toBe("");
    expect(inv.hasAttribute("invalid")).toBe(false);
    expect(inv.hasAttribute("data-disabled")).toBe(false);
    const v = parts(inv);
    expect([v.input.getAttribute("aria-invalid"), v.textarea.getAttribute("aria-invalid")]).toEqual(["true", "true"]);
    expect([v.input.disabled, v.textarea.disabled, v.buttons[0].disabled]).toEqual([false, false, false]);

    const o = parts(own);
    expect([o.input.disabled, o.textarea.disabled, o.buttons[0].disabled]).toEqual([true, false, true]);
    expect([o.input.getAttribute("aria-invalid"), o.textarea.getAttribute("aria-invalid")]).toEqual(["true", "grammar"]);
  });

  it("a click on an addon focuses its group's input or textarea unless it lands on a button inside; onClick of the addon runs after the button's", async () => {
    const clicks: string[] = [];
    const { container, user } = mount(() => (
      <>
        <InputGroup>
          <InputGroupAddon onClick={() => clicks.push("start")}><InputGroupText>https://</InputGroupText></InputGroupAddon>
          <InputGroupInput />
          <InputGroupAddon align="end" onClick={() => clicks.push("end")}>
            <InputGroupButton onClick={() => clicks.push("button")}>Copy</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupTextarea />
          <InputGroupAddon align="end" onClick={() => clicks.push("textarea addon")}>x</InputGroupAddon>
        </InputGroup>
      </>
    ));
    const input = container.querySelector("input")!;
    const button = container.querySelector("button")!;
    await user.click(container.querySelector(".ds-input-group__text")!);
    expect(document.activeElement).toBe(input);
    expect(clicks).toEqual(["start"]);
    await user.click(button);
    expect(clicks).toEqual(["start", "button", "end"]);
    expect(document.activeElement).toBe(button);
    await user.click(container.querySelectorAll(".ds-input-group__addon")[2]);
    expect(document.activeElement).toBe(container.querySelector("textarea"));
    expect(clicks).toEqual(["start", "button", "end", "textarea addon"]);
  });
  it("long addons shrink and break inside the group instead of pushing the control out", () => {
    useStyles("packages/core/src/components/Button.css", "packages/core/src/components/InputGroup.css"); // Button.css first, as Button is imported before InputGroup.css
    const { container } = mount(() => (
      <InputGroup aria-label="Endpoint">
        <InputGroupAddon><InputGroupText>https://subdomain.example-domain.com/api/v1/</InputGroupText></InputGroupAddon>
        <InputGroupInput placeholder="key" aria-label="Key" />
        <InputGroupAddon align="end"><InputGroupButton>Search</InputGroupButton></InputGroupAddon>
      </InputGroup>
    ));
    const addon = container.querySelector(".ds-input-group__addon")!;
    // The addon gives up width first, and its text breaks a long word instead of stretching the group.
    expect([getComputedStyle(addon).flexShrink, getComputedStyle(addon).minWidth]).toEqual(["1", "0px"]);
    expect([getComputedStyle(container.querySelector(".ds-input-group__text")!).whiteSpace, getComputedStyle(container.querySelector(".ds-input-group__text")!).overflowWrap]).toEqual(["normal", "anywhere"]);
    // The control keeps a floor, so the addon shrinks rather than crushing it to nothing.
    expect(getComputedStyle(container.querySelector("input")!).minWidth).toContain("64px");
    // A long button label wraps inside the button instead of pushing the control out.
    const button = container.querySelector(".ds-input-group__button")!;
    expect([getComputedStyle(button).whiteSpace, getComputedStyle(button.querySelector(".ds-btn__label")!).overflowWrap]).toEqual(["normal", "anywhere"]);
    // The 64px floor is the outer box: content-box padding used to make it 88px and scroll a 96px host.
    expect(getComputedStyle(container.querySelector("input")!).boxSizing).toBe("border-box");
    expect([getComputedStyle(container.querySelector(".ds-input-group")!).minWidth, getComputedStyle(container.querySelector(".ds-input-group")!).maxWidth]).toEqual(["0px", "100%"]);
  });

  it("disablePointerEvents makes an addon receive no pointer events: no focus, no onClick, pointer-events none; only boolean true counts", async () => {
    useStyles("packages/core/src/components/InputGroup.css");
    const clicks: string[] = [];
    const { container, user } = mount(() => (
      <>
        <InputGroup>
          <InputGroupAddon disablePointerEvents onClick={() => clicks.push("inert")}><InputGroupText>$</InputGroupText></InputGroupAddon>
          <InputGroupInput aria-label="Amount" />
        </InputGroup>
        <InputGroup>
          <InputGroupAddon disablePointerEvents={"true" as never} onClick={() => clicks.push("string")}><InputGroupText>@</InputGroupText></InputGroupAddon>
          <InputGroupInput aria-label="Username" />
        </InputGroup>
      </>
    ));
    const [inert, stringy] = container.querySelectorAll(".ds-input-group__addon");
    expect([inert.getAttribute("data-disable-pointer-events"), stringy.hasAttribute("data-disable-pointer-events")]).toEqual(["", false]);
    expect(getComputedStyle(inert).pointerEvents).toBe("none");
    expect(getComputedStyle(stringy).pointerEvents).toBe("auto");
    // user-event refuses to click a pointer-events:none element at all (a browser would pass the click through),
    // so dispatch the click directly to prove the handler guard itself also withholds focus and onClick.
    inert.querySelector(".ds-input-group__text")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(document.activeElement).not.toBe(container.querySelector("input"));
    expect(clicks).toEqual([]);
    await user.click(stringy.querySelector(".ds-input-group__text")!);
    expect(document.activeElement).toBe(container.querySelectorAll("input")[1]);
    expect(clicks).toEqual(["string"]);
  });

  it("degenerate props read as their defaults: only boolean true disables/invalidates, unknown align/variant/size and non-string classes draw nothing extra", () => {
    const { container } = mount(() => (
      <>
        <InputGroup disabled={"false" as never} invalid={1 as never} class={123 as never}>
          <InputGroupAddon align={"middle" as never} class={"  " as never}><InputGroupText class={42 as never}>@</InputGroupText></InputGroupAddon>
          <InputGroupInput disabled={"false" as never} />
          <InputGroupTextarea disabled={1 as never} />
          <InputGroupAddon align="end"><InputGroupButton variant={"bogus" as never} size={"huge" as never} disabled={"false" as never}>Go</InputGroupButton></InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupAddon align="end"><InputGroupButton variant="primary" size="lg">Keep</InputGroupButton></InputGroupAddon>
        </InputGroup>
      </>
    ));
    const g = container.querySelector(".ds-input-group")!;
    expect(g.className).toBe("ds-input-group");
    expect(g.hasAttribute("data-disabled")).toBe(false);
    expect(g.hasAttribute("data-invalid")).toBe(false);
    const [start, end] = container.querySelectorAll(".ds-input-group__addon");
    expect([start.className, start.getAttribute("data-align")]).toEqual(["ds-input-group__addon ds-input-group__addon--start", "start"]);
    expect(container.querySelector(".ds-input-group__text")!.className).toBe("ds-input-group__text");
    expect([container.querySelector("input")!.disabled, container.querySelector("textarea")!.disabled]).toEqual([false, false]);
    const [go, keep] = container.querySelectorAll("button");
    expect(go.className).toBe("ds-btn ds-btn--ghost ds-btn--sm ds-btn--square ds-input-group__button");
    expect(go.disabled).toBe(false);
    expect(keep.className).toBe("ds-btn ds-btn--primary ds-btn--lg ds-btn--square ds-input-group__button");
    expect(end.className).toContain("ds-input-group__addon--end");
  });
});
