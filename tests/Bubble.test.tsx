import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Bubble, BubbleContent, BubbleReactions, BubbleGroup } from "../src/components/ai/Bubble";

describe("Bubble", () => {
  it("defaults to default/start", () => {
    const { container } = mount(() => <Bubble><BubbleContent>Hi</BubbleContent></Bubble>);
    const b = container.querySelector(".ds-bubble")!;
    expect(b.className).toBe("ds-bubble ds-bubble--default ds-bubble--start");
    expect(b.getAttribute("data-variant")).toBe("default");
    expect(b.textContent).toBe("Hi");
  });
  it.each(["secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const)("variant %s", (v) => {
    const { container } = mount(() => <Bubble variant={v}>x</Bubble>);
    expect(container.querySelector(`.ds-bubble--${v}`)).toBeTruthy();
  });
  it("align end", () => {
    const { container } = mount(() => <Bubble align="end">x</Bubble>);
    expect(container.querySelector(".ds-bubble--end")!.getAttribute("data-align")).toBe("end");
  });
  it("merges class/attrs without leaking props", () => {
    const { container } = mount(() => <Bubble class="x" data-a="1" variant="muted" align="end">y</Bubble>);
    const b = container.querySelector(".ds-bubble")!;
    expect(b.classList.contains("x")).toBe(true);
    expect(b.getAttribute("data-a")).toBe("1");
    expect(b.hasAttribute("variant")).toBe(false);
    expect(b.hasAttribute("align")).toBe(false);
  });
  it("BubbleContent renders div, or anchor with href", () => {
    const { container } = mount(() => <><BubbleContent class="c">a</BubbleContent><BubbleContent href="/x">b</BubbleContent></>);
    const [d, a] = Array.from(container.querySelectorAll(".ds-bubble__content"));
    expect(d.tagName).toBe("DIV");
    expect(d.classList.contains("c")).toBe(true);
    expect(a.tagName).toBe("A");
    expect(a.getAttribute("href")).toBe("/x");
    expect(a.classList.contains("ds-bubble__content--interactive")).toBe(true);
  });
  it("BubbleReactions side/align and group role", () => {
    const { container } = mount(() => <BubbleReactions aria-label="Reactions">👍</BubbleReactions>);
    const r = container.querySelector(".ds-bubble__reactions")!;
    expect(r.getAttribute("role")).toBe("group");
    expect(r.getAttribute("aria-label")).toBe("Reactions");
    expect(r.classList.contains("ds-bubble__reactions--bottom")).toBe(true);
    expect(r.classList.contains("ds-bubble__reactions--end")).toBe(true);
    const t = mount(() => <BubbleReactions side="top" align="start">x</BubbleReactions>).container.querySelector(".ds-bubble__reactions")!;
    expect(t.classList.contains("ds-bubble__reactions--top")).toBe(true);
    expect(t.classList.contains("ds-bubble__reactions--start")).toBe(true);
  });
  it("BubbleGroup groups bubbles", () => {
    const { container } = mount(() => <BubbleGroup class="g" aria-label="From Ann"><Bubble>1</Bubble><Bubble>2</Bubble></BubbleGroup>);
    const g = container.querySelector(".ds-bubble-group")!;
    expect(g.getAttribute("role")).toBe("group");
    expect(g.classList.contains("g")).toBe(true);
    expect(g.querySelectorAll(".ds-bubble").length).toBe(2);
  });
});
