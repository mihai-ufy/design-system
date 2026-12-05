import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { Chat, ChatMessage, ChatInput } from "../src/components/ai/Chat";

describe("Chat", () => {
  it("renders a labelled log with footer", () => {
    const { container } = mount(() => <Chat label="Thread" footer={<span id="f">foot</span>}>hello</Chat>);
    const log = container.querySelector("[role=log]")!;
    expect(log.getAttribute("aria-label")).toBe("Thread");
    expect(log.textContent).toBe("hello");
    expect(container.querySelector(".ds-chat__footer #f")).not.toBeNull();
    expect(container.querySelector(".ds-chat")!.getAttribute("class")).toBe("ds-chat");
  });
  it("shows no jump button while at bottom", () => {
    const { container } = mount(() => <Chat>x</Chat>);
    expect(container.querySelector(".ds-chat__jump")).toBeNull();
  });
});

describe("ChatMessage", () => {
  it("labels by role and name; system has no article", () => {
    const { container } = mount(() => (<>
      <ChatMessage role="user">hi</ChatMessage>
      <ChatMessage role="assistant" name="Bot">yo</ChatMessage>
      <ChatMessage role="system">note</ChatMessage>
    </>));
    const arts = [...container.querySelectorAll("article")];
    expect(arts.map((a) => a.getAttribute("aria-label"))).toEqual(["You message", "Bot message"]);
    expect(container.querySelector(".ds-chat-msg--system")!.textContent).toBe("note");
  });
  it("streaming without content shows typing dots; with content shows caret and aria-busy", () => {
    const a = mount(() => <ChatMessage role="assistant" streaming />).container;
    expect(a.querySelector(".ds-chat-msg__bubble [role=status]")!.getAttribute("aria-label")).toBe("Assistant is typing");
    const b = mount(() => <ChatMessage role="assistant" streaming>partial</ChatMessage>).container;
    expect(b.querySelector(".ds-chat-msg__caret")).not.toBeNull();
    expect(b.querySelector("article")!.getAttribute("aria-busy")).toBe("true");
  });
  it("renders meta", () => {
    const { container } = mount(() => <ChatMessage role="user" meta="12:00">x</ChatMessage>);
    expect(container.querySelector(".ds-chat-msg__meta")!.textContent).toBe("12:00");
  });
});

describe("ChatInput", () => {
  it("Send is disabled until there is text; Enter sends and clears", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ChatInput onSend={fn} />);
    const ta = container.querySelector("textarea")!;
    const send = container.querySelector("button")!;
    expect(send.disabled).toBe(true);
    await user.type(ta, "  hello  ");
    expect(send.disabled).toBe(false);
    await user.keyboard("{Enter}");
    expect(fn).toHaveBeenCalledExactlyOnceWith("hello");
    expect(ta.value).toBe("");
    expect(send.disabled).toBe(true);
  });
  it("Shift+Enter inserts a newline instead of sending", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ChatInput onSend={fn} />);
    const ta = container.querySelector("textarea")!;
    await user.type(ta, "a{Shift>}{Enter}{/Shift}b");
    expect(fn).not.toHaveBeenCalled();
    expect(ta.value).toBe("a\nb");
  });
  it("clicking Send sends once", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <ChatInput onSend={fn} />);
    await user.type(container.querySelector("textarea")!, "x");
    await user.click(container.querySelector("button")!);
    expect(fn).toHaveBeenCalledExactlyOnceWith("x");
  });
  it("busy swaps Send for Stop and blocks sending", async () => {
    const send = vi.fn(); const stop = vi.fn();
    const [busy, setBusy] = createSignal(false);
    const { container, user } = mount(() => <ChatInput busy={busy()} onSend={send} onStop={stop} />);
    const ta = container.querySelector("textarea")!;
    await user.type(ta, "x");
    setBusy(true);
    await Promise.resolve();
    const b = container.querySelector("button")!;
    expect(b.textContent).toBe("Stop");
    await user.click(b);
    expect(stop).toHaveBeenCalledTimes(1);
    await user.type(ta, "{Enter}");
    expect(send).not.toHaveBeenCalled();
  });
  // Found with Bombadil (tests/bombadil/ai/chat.spec.ts): narrowing the window rewrapped the draft but the field kept its
  // height, hiding the last lines.
  it("ChatInput fits its text again when its width changes", async () => {
    const observers: ResizeObserverCallback[] = [];
    vi.stubGlobal("ResizeObserver", class { constructor(cb: ResizeObserverCallback) { observers.push(cb); } observe() {} disconnect() {} });
    try {
      const { container, user, settle } = mount(() => <ChatInput onSend={() => {}} />);
      const t = container.querySelector("textarea")!;
      let width = 600;
      Object.defineProperty(t, "clientWidth", { configurable: true, get: () => width });
      Object.defineProperty(t, "scrollHeight", { configurable: true, get: () => (width < 400 ? 120 : 60) });
      await user.type(t, "a long message");
      await settle();
      expect(t.style.height).toBe("60px");
      width = 390;
      for (const cb of observers) cb([], {} as ResizeObserver);
      await new Promise((r) => requestAnimationFrame(r));
      expect(t.style.height).toBe("120px");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
