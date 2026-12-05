import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { Message, MessageContent, MessageActions, MessageAction, MessageBranch } from "../src/components/ai/Message";

const prev = (c: HTMLElement) => c.querySelector<HTMLButtonElement>("[aria-label='Previous version']")!;
const next = (c: HTMLElement) => c.querySelector<HTMLButtonElement>("[aria-label='Next version']")!;
const count = (c: HTMLElement) => c.querySelector(".ds-msg__branch-count")!.textContent;

describe("Message", () => {
  it("labels by author and shows avatar only when asked", () => {
    const { container } = mount(() => (<>
      <Message from="user"><MessageContent>hi</MessageContent></Message>
      <Message from="assistant" name="Bot" showAvatar>yo</Message>
    </>));
    const a = [...container.querySelectorAll("article")];
    expect(a.map((x) => x.getAttribute("aria-label"))).toEqual(["You message", "Bot message"]);
    expect(a[0].getAttribute("class")).toBe("ds-msg ds-msg--user");
    expect(a[0].querySelector(".ds-avatar")).toBeNull();
    expect(a[1].querySelector(".ds-avatar")).not.toBeNull();
  });
  it("actions toolbar with labelled buttons and pressed state", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => (
      <MessageActions><MessageAction label="Like" pressed onClick={fn}>+</MessageAction><MessageAction label="Copy">c</MessageAction></MessageActions>
    ));
    expect(container.querySelector("[role=toolbar]")!.getAttribute("aria-label")).toBe("Message actions");
    const [like, copy] = [...container.querySelectorAll("button")];
    expect(like.getAttribute("aria-label")).toBe("Like");
    expect(like.getAttribute("aria-pressed")).toBe("true");
    expect(copy.hasAttribute("aria-pressed")).toBe(false);
    await user.click(like);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("MessageBranch", () => {
  it("renders nothing for a single version", () => {
    const { container } = mount(() => <MessageBranch count={1} />);
    expect(container.querySelector(".ds-msg__branch")).toBeNull();
  });
  it("uncontrolled paging with bounds and onIndexChange", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <MessageBranch count={3} onIndexChange={fn} />);
    expect(count(container)).toBe("1 / 3");
    expect(prev(container).getAttribute("aria-disabled")).toBe("true");
    await user.click(next(container));
    expect(count(container)).toBe("2 / 3");
    expect(fn).toHaveBeenLastCalledWith(1);
    await user.click(next(container));
    expect(count(container)).toBe("3 / 3");
    expect(next(container).getAttribute("aria-disabled")).toBe("true");
    // Found by Bombadil (focusNotDropped): a disabled Next dropped focus to <body>. It stays focused and does nothing.
    expect(document.activeElement).toBe(next(container));
    await user.click(next(container));
    expect(count(container)).toBe("3 / 3");
    expect(fn).toHaveBeenCalledTimes(2);
    await user.click(prev(container));
    expect(fn).toHaveBeenLastCalledWith(1);
  });
  it("defaultIndex and arrow keys", async () => {
    const { container, user } = mount(() => <MessageBranch count={3} defaultIndex={1} />);
    expect(count(container)).toBe("2 / 3");
    prev(container).focus();
    await user.keyboard("{ArrowRight}");
    expect(count(container)).toBe("3 / 3");
    await user.keyboard("{ArrowRight}");
    expect(count(container)).toBe("3 / 3");
    await user.keyboard("{ArrowLeft}");
    expect(count(container)).toBe("2 / 3");
  });
  it("does not report a change when already at the boundary", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <MessageBranch count={2} onIndexChange={fn} />);
    prev(container).focus();
    await user.keyboard("{ArrowLeft}");
    expect(fn).not.toHaveBeenCalled();
  });
  it("controlled index follows the prop and only reports requests", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <MessageBranch count={3} index={0} onIndexChange={fn} />);
    await user.click(next(container));
    expect(fn).toHaveBeenCalledExactlyOnceWith(1);
    expect(count(container)).toBe("1 / 3");
  });
  it("controlled index updates reactively", async () => {
    const [i, setI] = createSignal(0);
    const { container } = mount(() => <MessageBranch count={3} index={i()} />);
    setI(2);
    await Promise.resolve();
    expect(count(container)).toBe("3 / 3");
  });
});
