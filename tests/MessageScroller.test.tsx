import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { MessageScroller } from "../src/components/ai/MessageScroller";

const vp = (c: HTMLElement) => c.querySelector(".ds-message-scroller__viewport") as HTMLElement;
const btn = (c: HTMLElement) => c.querySelector(".ds-message-scroller__button") as HTMLButtonElement;
function metrics(el: HTMLElement, m: { scrollHeight: number; clientHeight: number }) {
  Object.defineProperty(el, "scrollHeight", { configurable: true, get: () => m.scrollHeight });
  Object.defineProperty(el, "clientHeight", { configurable: true, get: () => m.clientHeight });
}
const scrollTo = (el: HTMLElement, top: number) => { el.scrollTop = top; el.dispatchEvent(new Event("scroll")); };

describe("MessageScroller", () => {
  it("is a labelled live log and focusable", () => {
    const { container } = mount(() => <MessageScroller><p>hi</p></MessageScroller>);
    const v = vp(container);
    expect(v.getAttribute("role")).toBe("log");
    expect(v.getAttribute("aria-label")).toBe("Messages");
    expect(v.getAttribute("aria-live")).toBe("polite");
    expect(v.getAttribute("aria-relevant")).toBe("additions");
    expect(v.getAttribute("tabindex")).toBe("0");
    expect(container.textContent).toContain("hi");
  });
  it("custom label, busy, class and attrs; no prop leakage", () => {
    const { container } = mount(() => <MessageScroller label="Chat" busy class="x" data-a="1" threshold={5} autoScroll={false} />);
    expect(vp(container).getAttribute("aria-label")).toBe("Chat");
    expect(vp(container).getAttribute("aria-busy")).toBe("true");
    expect(vp(container).getAttribute("data-a")).toBe("1");
    expect(vp(container).hasAttribute("threshold")).toBe(false);
    expect(container.firstElementChild!.classList.contains("x")).toBe(true);
  });
  it("calls a bound [handler, data] onScroll", () => {
    const onScroll = vi.fn();
    const { container } = mount(() => <MessageScroller onScroll={[onScroll, "x"]} />);
    vp(container).dispatchEvent(new Event("scroll"));
    expect(onScroll).toHaveBeenCalledWith("x", expect.any(Event));
  });
  it("button is inactive and inert at the end", () => {
    const { container } = mount(() => <MessageScroller />);
    expect(btn(container).getAttribute("data-active")).toBe("false");
    expect(btn(container).hasAttribute("inert")).toBe(true);
    expect(btn(container).getAttribute("tabindex")).toBe("-1");
  });
  it("shows the button when scrolled away and hides it on return", async () => {
    const onAtEndChange = vi.fn();
    const { container, settle } = mount(() => <MessageScroller onAtEndChange={onAtEndChange} />);
    const v = vp(container);
    metrics(v, { scrollHeight: 1000, clientHeight: 200 });
    scrollTo(v, 100); await settle();
    expect(btn(container).getAttribute("data-active")).toBe("true");
    expect(btn(container).hasAttribute("inert")).toBe(false);
    expect(onAtEndChange).toHaveBeenLastCalledWith(false);
    scrollTo(v, 790); await settle();
    expect(btn(container).getAttribute("data-active")).toBe("false");
    expect(onAtEndChange).toHaveBeenLastCalledWith(true);
  });
  it("clicking the button scrolls to the end", async () => {
    const { container, user, settle } = mount(() => <MessageScroller />);
    const v = vp(container);
    metrics(v, { scrollHeight: 1000, clientHeight: 200 });
    scrollTo(v, 0); await settle();
    await user.click(btn(container)); await settle();
    expect(v.scrollTop).toBe(1000);
    expect(btn(container).getAttribute("data-active")).toBe("false");
  });
  it("sticks to the bottom when content is added while following", async () => {
    const { container, settle } = mount(() => <MessageScroller />);
    const v = vp(container);
    const m = { scrollHeight: 500, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 300); await settle();
    m.scrollHeight = 700;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(700);
  });
  it("does not move when the reader scrolled away", async () => {
    const { container, settle } = mount(() => <MessageScroller />);
    const v = vp(container);
    const m = { scrollHeight: 1000, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 100); await settle();
    m.scrollHeight = 1200;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(100);
    expect(btn(container).getAttribute("data-active")).toBe("true");
  });
  it("autoScroll=false never follows", async () => {
    const { container, settle } = mount(() => <MessageScroller autoScroll={false} defaultScrollPosition="start" />);
    const v = vp(container);
    const m = { scrollHeight: 200, clientHeight: 200 };
    metrics(v, m); scrollTo(v, 0); await settle();
    m.scrollHeight = 600;
    v.appendChild(document.createElement("p")); await settle();
    expect(v.scrollTop).toBe(0);
  });
  it("button has a default and custom accessible name", () => {
    expect(btn(mount(() => <MessageScroller />).container).getAttribute("aria-label")).toBe("Scroll to latest message");
    expect(btn(mount(() => <MessageScroller buttonLabel="Latest" />).container).getAttribute("aria-label")).toBe("Latest");
  });
});
