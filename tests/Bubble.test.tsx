import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Bubble, BubbleContent, BubbleReactions, BubbleGroup } from "../packages/core/src/components/ai/Bubble";

describe("Bubble", () => {
  it("defaults to default/start; each variant and align sets its class and data attribute; class and attributes pass through without leaking props; BubbleGroup is a named group", () => {
    const variants = ["secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const;
    const { container } = mount(() => (
      <BubbleGroup class="g" aria-label="From Ann">
        <Bubble><BubbleContent>Hi</BubbleContent></Bubble>
        {variants.map((v) => <Bubble variant={v}>x</Bubble>)}
        <Bubble class="x" data-a="1" variant="muted" align="end">y</Bubble>
      </BubbleGroup>
    ));
    const g = container.querySelector(".ds-bubble-group")!;
    expect(g.getAttribute("role")).toBe("group");
    expect(g.getAttribute("aria-label")).toBe("From Ann");
    expect(g.className).toBe("ds-bubble-group g");
    const [first, ...rest] = g.querySelectorAll(".ds-bubble");
    expect(first.className).toBe("ds-bubble ds-bubble--default ds-bubble--start");
    expect(first.getAttribute("data-variant")).toBe("default");
    expect(first.getAttribute("data-align")).toBe("start");
    expect(first.textContent).toBe("Hi");
    expect(rest.map((b) => b.getAttribute("data-variant"))).toEqual([...variants, "muted"]);
    variants.forEach((v, i) => expect(rest[i].className).toBe(`ds-bubble ds-bubble--${v} ds-bubble--start`));
    const last = rest[variants.length];
    expect(last.className).toBe("ds-bubble ds-bubble--muted ds-bubble--end x");
    expect(last.getAttribute("data-align")).toBe("end");
    expect(last.getAttribute("data-a")).toBe("1");
    expect(last.hasAttribute("variant")).toBe(false);
    expect(last.hasAttribute("align")).toBe(false);
  });
  it("BubbleContent is a div, or an anchor with a non-empty href; BubbleReactions defaults to a bottom/end group; both groups take another role", () => {
    const { container } = mount(() => (
      <>
        <BubbleContent class="c" id="d">a</BubbleContent>
        <BubbleContent href="/x" id="l">b</BubbleContent>
        <BubbleContent href="">c</BubbleContent>
        <BubbleReactions aria-label="Reactions">👍</BubbleReactions>
        <BubbleReactions side="top" align="start" class="r" role="toolbar">x</BubbleReactions>
        <BubbleGroup role="list" />
      </>
    ));
    const [d, a, empty] = container.querySelectorAll<HTMLElement>(".ds-bubble__content");
    expect(d.tagName).toBe("DIV");
    expect(d.className).toBe("ds-bubble__content c");
    expect(d.id).toBe("d");
    expect(a.tagName).toBe("A");
    expect(a.getAttribute("href")).toBe("/x");
    expect(a.id).toBe("l");
    expect(a.classList.contains("ds-bubble__content--interactive")).toBe(true);
    expect(empty.tagName).toBe("DIV");
    expect(empty.hasAttribute("href")).toBe(false);
    const [r, t] = container.querySelectorAll(".ds-bubble__reactions");
    expect(r.getAttribute("role")).toBe("group");
    expect(r.getAttribute("aria-label")).toBe("Reactions");
    expect(r.className).toBe("ds-bubble__reactions ds-bubble__reactions--bottom ds-bubble__reactions--end");
    expect([r.getAttribute("data-side"), r.getAttribute("data-align")]).toEqual(["bottom", "end"]);
    expect(t.getAttribute("role")).toBe("toolbar");
    expect(t.className).toBe("ds-bubble__reactions ds-bubble__reactions--top ds-bubble__reactions--start r");
    expect([t.getAttribute("data-side"), t.getAttribute("data-align")]).toEqual(["top", "start"]);
    expect(t.hasAttribute("side")).toBe(false);
    expect(container.querySelector(".ds-bubble-group")!.getAttribute("role")).toBe("list");
  });
});
