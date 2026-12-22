import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, useStyles } from "./helpers";
import { Chat, ChatMessage, ChatInput } from "../packages/core/src/components/ai/Chat";

/** Captures ResizeObserver callbacks so a test can report a size change. Undo with vi.unstubAllGlobals(). */
function stubResizeObserver() {
  const observers: ResizeObserverCallback[] = [];
  vi.stubGlobal("ResizeObserver", class { constructor(cb: ResizeObserverCallback) { observers.push(cb); } observe() {} disconnect() {} });
  return () => { for (const cb of observers) cb([], {} as ResizeObserver); };
}

describe("Chat", () => {
  it("opens at the bottom and follows growing content; more than threshold px up it stops and shows Jump to latest, which scrolls back smoothly; label, height, class and footer", async () => {
    const resize = stubResizeObserver();
    const scrollTo = vi.spyOn(Element.prototype, "scrollTo");
    try {
      const { container, user, settle } = mount(() => <Chat>hello</Chat>);
      const log = container.querySelector<HTMLElement>("[role=log]")!;
      expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "auto" });
      expect(log.getAttribute("aria-label")).toBe("Conversation");
      expect(log.textContent).toBe("hello");
      const root = container.querySelector<HTMLElement>(".ds-chat")!;
      expect(root.getAttribute("class")).toBe("ds-chat");
      expect(root.style.getPropertyValue("--ds-chat-height")).toBe("28rem");
      expect(container.querySelector(".ds-chat__footer")).toBeNull();
      // A 400px viewport; scrollTo is a no-op in jsdom, so scrollTop moves only when the test says.
      let height = 1000, top = 600;
      Object.defineProperty(log, "scrollHeight", { configurable: true, get: () => height });
      Object.defineProperty(log, "clientHeight", { configurable: true, get: () => 400 });
      Object.defineProperty(log, "scrollTop", { configurable: true, get: () => top });
      const jump = () => container.querySelector<HTMLButtonElement>(".ds-chat__jump");
      const scroll = async (distance: number) => { top = height - 400 - distance; log.dispatchEvent(new Event("scroll")); await settle(); };
      const grow = async (h: number) => { height = h; resize(); await settle(); };
      expect(jump()).toBeNull();
      scrollTo.mockClear();
      await grow(1100);
      expect(scrollTo).toHaveBeenLastCalledWith({ top: 1100, behavior: "auto" });
      await scroll(32);
      expect(jump()).toBeNull();
      await scroll(33);
      expect(jump()!.getAttribute("aria-label")).toBe("Jump to latest message");
      // Away from the bottom, growing content is not followed; content that shrinks back to the reader hides the button.
      scrollTo.mockClear();
      await grow(1200);
      expect(scrollTo).not.toHaveBeenCalled();
      expect(jump()).not.toBeNull();
      await grow(1090);
      expect(scrollTo).not.toHaveBeenCalled();
      expect(jump()).toBeNull();
      await grow(1200);
      expect(jump()).not.toBeNull();
      await user.click(jump()!);
      await settle();
      expect(scrollTo).toHaveBeenLastCalledWith({ top: 1200, behavior: "smooth" });
      expect(jump()).toBeNull();
      // Jump to latest follows new content again.
      await grow(1300);
      expect(scrollTo).toHaveBeenLastCalledWith({ top: 1300, behavior: "auto" });

      const custom = mount(() => <Chat label="Thread" height="10rem" class="c" threshold={100} footer={<span id="f">foot</span>}>hi</Chat>).container;
      const customLog = custom.querySelector<HTMLElement>("[role=log]")!;
      expect(customLog.getAttribute("aria-label")).toBe("Thread");
      expect(custom.querySelector(".ds-chat__footer #f")).not.toBeNull();
      const customRoot = custom.querySelector<HTMLElement>(".ds-chat")!;
      expect(customRoot.getAttribute("class")).toBe("ds-chat c");
      expect(customRoot.style.getPropertyValue("--ds-chat-height")).toBe("10rem");
      Object.defineProperty(customLog, "scrollHeight", { configurable: true, get: () => 1000 });
      Object.defineProperty(customLog, "clientHeight", { configurable: true, get: () => 400 });
      Object.defineProperty(customLog, "scrollTop", { configurable: true, get: () => 500 });
      customLog.dispatchEvent(new Event("scroll"));
      await settle();
      expect(custom.querySelector(".ds-chat__jump")).toBeNull();
    } finally {
      vi.unstubAllGlobals();
      scrollTo.mockRestore();
    }
  });
});

describe("ChatMessage", () => {
  it("labels by role and name; streaming sets aria-busy and a caret; no content shows typing dots, streaming or not; system is a plain note; meta", () => {
    const { container } = mount(() => (<>
      <ChatMessage role="user" meta="12:00">hi</ChatMessage>
      <ChatMessage role="assistant" name="Bot" streaming>partial</ChatMessage>
      <ChatMessage role="assistant" streaming />
      <ChatMessage role="assistant" />
      <ChatMessage role="system" name="X" streaming meta="m">note</ChatMessage>
    </>));
    const [user, bot, typing, empty] = container.querySelectorAll("article");
    expect(container.querySelectorAll("article").length).toBe(4);
    expect([user, bot, typing, empty].map((a) => a.getAttribute("aria-label"))).toEqual(["You message", "Bot message", "Assistant message", "Assistant message"]);
    expect([user, bot, typing, empty].map((a) => a.getAttribute("aria-busy"))).toEqual([null, "true", "true", null]);
    expect(user.querySelector(".ds-chat-msg__meta")!.textContent).toBe("12:00");
    expect(bot.querySelector(".ds-chat-msg__meta")).toBeNull();
    expect(user.querySelector(".ds-chat-msg__caret")).toBeNull();
    expect(bot.querySelector(".ds-chat-msg__caret")).not.toBeNull();
    expect(bot.querySelector("[role=status]")).toBeNull();
    for (const a of [typing, empty]) {
      expect(a.querySelector(".ds-chat-msg__bubble [role=status]")!.getAttribute("aria-label")).toBe("Assistant is typing");
      expect(a.querySelector(".ds-chat-msg__caret")).toBeNull();
    }
    const system = container.querySelector(".ds-chat-msg--system")!;
    expect(system.outerHTML).toBe('<div class="ds-chat-msg ds-chat-msg--system">note</div>');
  });
});

describe("ChatInput", () => {
  it("Send is disabled until there is text; Enter and Send send the trimmed text and clear; blank text and Shift+Enter don't send; busy swaps Send for Stop and blocks Enter", async () => {
    const fn = vi.fn(); const stop = vi.fn();
    const [busy, setBusy] = createSignal(false);
    const { container, user, settle } = mount(() => <ChatInput busy={busy()} onSend={fn} onStop={stop} />);
    const ta = container.querySelector("textarea")!;
    expect(ta.getAttribute("aria-label")).toBe("Message");
    expect(ta.placeholder).toBe("Send a message...");
    const send = container.querySelector("button")!;
    expect(send.disabled).toBe(true);
    await user.type(ta, "   {Enter}");
    expect(fn).not.toHaveBeenCalled();
    expect(send.disabled).toBe(true);
    await user.clear(ta);
    await user.type(ta, "  hello  ");
    expect(send.disabled).toBe(false);
    await user.keyboard("{Enter}");
    expect(fn).toHaveBeenCalledExactlyOnceWith("hello");
    expect(ta.value).toBe("");
    expect(send.disabled).toBe(true);
    await user.type(ta, "a{Shift>}{Enter}{/Shift}b");
    expect(fn).toHaveBeenCalledTimes(1);
    expect(ta.value).toBe("a\nb");
    await user.click(send);
    expect(fn).toHaveBeenLastCalledWith("a\nb");
    expect(fn).toHaveBeenCalledTimes(2);
    expect(ta.value).toBe("");
    await user.type(ta, "x");
    setBusy(true);
    await settle();
    const b = container.querySelector("button")!;
    expect(b.textContent).toBe("Stop");
    await user.click(b);
    expect(stop).toHaveBeenCalledTimes(1);
    await user.type(ta, "{Enter}");
    expect(fn).toHaveBeenCalledTimes(2);
    expect(ta.value).toBe("x");
    setBusy(false);
    await settle();
    await user.click(container.querySelector("button")!);
    expect(fn).toHaveBeenLastCalledWith("x");

    const custom = mount(() => <ChatInput onSend={fn} label="Reply" placeholder="Ask" />).container.querySelector("textarea")!;
    expect(custom.getAttribute("aria-label")).toBe("Reply");
    expect(custom.placeholder).toBe("Ask");
  });
  // Found with Bombadil (tests/bombadil/ai/chat.spec.ts): narrowing the window rewrapped the draft but the field kept its
  // height, hiding the last lines.
  it("ChatInput fits its text (borders included, up to 160px) again when its width changes", async () => {
    const resize = stubResizeObserver();
    try {
      const { container, user, settle } = mount(() => <ChatInput onSend={() => {}} />);
      const t = container.querySelector("textarea")!;
      let width = 600;
      Object.defineProperty(t, "clientWidth", { configurable: true, get: () => width });
      Object.defineProperty(t, "scrollHeight", { configurable: true, get: () => (width < 300 ? 200 : width < 400 ? 120 : 60) });
      Object.defineProperty(t, "offsetHeight", { configurable: true, get: () => 38 });
      Object.defineProperty(t, "clientHeight", { configurable: true, get: () => 36 });
      await user.type(t, "a long message");
      await settle();
      expect(t.style.height).toBe("62px");
      width = 390;
      resize();
      await new Promise((r) => requestAnimationFrame(r));
      expect(t.style.height).toBe("122px");
      width = 200;
      resize();
      await new Promise((r) => requestAnimationFrame(r));
      expect(t.style.height).toBe("160px");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("Chat degenerate props", () => {
  it("blank, unusable or non-boolean props read as their defaults in Chat, ChatMessage and ChatInput", async () => {
    stubResizeObserver();
    const scrollTo = vi.spyOn(Element.prototype, "scrollTo");
    try {
      // NaN threshold would never count as "at bottom" (distance <= NaN is false), so Jump would stick;
      // an unusable height would collapse the viewport to auto. Both read as defaults, and a number height is px.
      const badMount = mount(() => <Chat label="  " height="abc" threshold={NaN} class={42 as never}>hi</Chat>);
      const bad = badMount.container;
      const badLog = bad.querySelector<HTMLElement>("[role=log]")!;
      const badRoot = bad.querySelector<HTMLElement>(".ds-chat")!;
      expect(badLog.getAttribute("aria-label")).toBe("Conversation");
      expect(badRoot.getAttribute("class")).toBe("ds-chat");
      expect(badRoot.style.getPropertyValue("--ds-chat-height")).toBe("28rem");
      expect(mount(() => <Chat height="0">hi</Chat>).container.querySelector<HTMLElement>(".ds-chat")!.style.getPropertyValue("--ds-chat-height")).toBe("28rem");
      expect(mount(() => <Chat height={200 as never}>hi</Chat>).container.querySelector<HTMLElement>(".ds-chat")!.style.getPropertyValue("--ds-chat-height")).toBe("200px");
      expect(mount(() => <Chat height="calc(100% - 2rem)">hi</Chat>).container.querySelector<HTMLElement>(".ds-chat")!.style.getPropertyValue("--ds-chat-height")).toBe("calc(100% - 2rem)");
      Object.defineProperty(badLog, "scrollHeight", { configurable: true, get: () => 1000 });
      Object.defineProperty(badLog, "clientHeight", { configurable: true, get: () => 400 });
      Object.defineProperty(badLog, "scrollTop", { configurable: true, get: () => 600 });
      badLog.dispatchEvent(new Event("scroll"));
      await badMount.settle();
      expect(bad.querySelector(".ds-chat__jump")).toBeNull();

      const msgs = mount(() => (<>
        <ChatMessage role={"bot" as never}>hello</ChatMessage>
        <ChatMessage role="user" name="  ">hello</ChatMessage>
        <ChatMessage role="assistant" streaming={"yes" as never}>hello</ChatMessage>
      </>)).container;
      const arts = [...msgs.querySelectorAll("article")];
      expect(arts[0].getAttribute("class")).toContain("ds-chat-msg--assistant");
      expect(arts[0].getAttribute("aria-label")).toBe("Assistant message");
      expect(arts[1].getAttribute("aria-label")).toBe("You message");
      expect(arts[2].getAttribute("aria-busy")).toBeNull();
      expect(arts[2].querySelector(".ds-chat-msg__caret")).toBeNull();

      const { container, user } = mount(() => <ChatInput label=" " placeholder=" " busy={"yes" as never} onSend={"nope" as never} />);
      const ta = container.querySelector("textarea")!;
      expect(ta.getAttribute("aria-label")).toBe("Message");
      expect(ta.placeholder).toBe("Send a message...");
      expect(container.querySelector("button")!.textContent).toBe("Send");
      await user.type(ta, "hi{Enter}");
      expect(ta.value).toBe("hi");
      const stopOnly = mount(() => <ChatInput busy onSend={() => {}} />).container;
      await user.click(stopOnly.querySelector("button")!); // no onStop: must not throw
    } finally {
      vi.unstubAllGlobals();
      scrollTo.mockRestore();
    }
  });

  it("caps the root at its host and breaks long meta, system notes and the composer instead of spilling", () => {
    useStyles("packages/core/src/components/ai/Chat.css");
    const { container } = mount(() => (
      <Chat footer={<ChatInput onSend={() => {}} />}>
        <ChatMessage role="assistant" meta="2026-12-22T06:00:00Z">hi</ChatMessage>
        <ChatMessage role="system">SystemNotice</ChatMessage>
      </Chat>
    ));
    const root = getComputedStyle(container.querySelector(".ds-chat")!);
    expect([root.minWidth, root.maxWidth, root.boxSizing]).toEqual(["0px", "100%", "border-box"]);
    expect(getComputedStyle(container.querySelector(".ds-chat-msg__meta")!).overflowWrap).toBe("anywhere");
    const system = getComputedStyle(container.querySelector(".ds-chat-msg--system")!);
    expect([system.overflowWrap, system.maxWidth]).toEqual(["anywhere", "100%"]);
    expect(getComputedStyle(container.querySelector(".ds-chat-input__field")!).minWidth).toBe("0px");
  });
});
