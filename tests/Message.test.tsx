import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { Message, MessageContent, MessageActions, MessageAction, MessageBranch } from "../packages/core/src/components/ai/Message";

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
  it("actions toolbar with labelled buttons, pressed and disabled state", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => (
      <MessageActions><MessageAction label="Like" pressed onClick={fn}>+</MessageAction><MessageAction label="Copy">c</MessageAction><MessageAction label="Mute" disabled>m</MessageAction></MessageActions>
    ));
    expect(container.querySelector("[role=toolbar]")!.getAttribute("aria-label")).toBe("Message actions");
    const [like, copy, mute] = [...container.querySelectorAll("button")];
    expect(like.getAttribute("aria-label")).toBe("Like");
    expect(like.getAttribute("aria-pressed")).toBe("true");
    expect(copy.hasAttribute("aria-pressed")).toBe(false);
    expect(mute.disabled).toBe(true);
    await user.click(like);
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("degenerate props sanitize, blank parts draw nothing, branch counts stay whole", () => {
    const { container } = mount(() => (<>
      {/* @ts-expect-error degenerate author */}
      <Message from="system" name="   " showAvatar><MessageContent>hi</MessageContent></Message>
      <Message from="user" name="">blank name</Message>
      <Message from="user"></Message>
      <Message from="assistant"><MessageContent>   </MessageContent></Message>
      <MessageActions label="  "><MessageAction label="  ">x</MessageAction><MessageAction label="Copy">c</MessageAction></MessageActions>
      <MessageBranch count={2.5} defaultIndex={99} />
      <MessageBranch count={NaN} />
      <MessageBranch count={Infinity} />
      <MessageBranch count={3} defaultIndex={NaN} />
    </>));
    const articles = [...container.querySelectorAll("article")];
    // Unknown author reads as assistant; blank names read as the author defaults, so the avatar is named too.
    expect(articles.map((x) => x.getAttribute("aria-label"))).toEqual(["Assistant message", "You message", "Assistant message"]);
    expect(articles[0].getAttribute("class")).toBe("ds-msg ds-msg--assistant");
    expect(articles[0].querySelector(".ds-avatar")!.getAttribute("aria-label")).toBe("Assistant");
    // Blank Message / MessageContent drew no article or bubble.
    expect(container.querySelectorAll(".ds-msg__content")).toHaveLength(1);
    // Blank toolbar label reads as the default; a blank action draws no unnamed button.
    expect(container.querySelector("[role=toolbar]")!.getAttribute("aria-label")).toBe("Message actions");
    expect([...container.querySelectorAll("[role=toolbar] button")].map((b) => b.getAttribute("aria-label"))).toEqual(["Copy"]);
    // Fractional counts floor and indexes clamp; non-finite counts draw no pager.
    const branches = [...container.querySelectorAll(".ds-msg__branch")];
    expect(branches).toHaveLength(2);
    expect(branches.map((b) => b.querySelector(".ds-msg__branch-count")!.textContent)).toEqual(["2 / 2", "1 / 3"]);
    expect(next(branches[0] as HTMLElement).getAttribute("aria-disabled")).toBe("true");
  });
});

describe("MessageBranch", () => {
  it("renders nothing for a single version", () => {
    const { container } = mount(() => <MessageBranch count={1} />);
    expect(container.querySelector(".ds-msg__branch")).toBeNull();
  });
  it("uncontrolled paging with bounds, arrows, Home/End and no report at a boundary", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <MessageBranch count={3} defaultIndex={1} onIndexChange={fn} />);
    expect(count(container)).toBe("2 / 3");
    prev(container).focus();
    await user.keyboard("{ArrowRight}");
    expect(count(container)).toBe("3 / 3");
    await user.keyboard("{ArrowRight}");
    expect(count(container)).toBe("3 / 3");
    expect(fn).toHaveBeenCalledTimes(1);
    await user.keyboard("{ArrowLeft}");
    expect(count(container)).toBe("2 / 3");
    await user.keyboard("{Home}");
    expect(count(container)).toBe("1 / 3");
    expect(prev(container).getAttribute("aria-disabled")).toBe("true");
    await user.keyboard("{End}");
    expect(count(container)).toBe("3 / 3");
    // Found by Bombadil (focusNotDropped): a disabled Next dropped focus to <body>. Clicking it keeps focus and does nothing.
    await user.click(next(container));
    expect(document.activeElement).toBe(next(container));
    expect(count(container)).toBe("3 / 3");
    expect(fn).toHaveBeenCalledTimes(4);
    await user.click(prev(container));
    expect(fn).toHaveBeenLastCalledWith(1);
    expect(fn).toHaveBeenCalledTimes(5);
  });
  it("controlled index follows the prop and only reports requests", async () => {
    const fn = vi.fn();
    const [i, setI] = createSignal(0);
    const { container, user } = mount(() => <MessageBranch count={3} index={i()} onIndexChange={fn} />);
    await user.click(next(container));
    expect(fn).toHaveBeenCalledExactlyOnceWith(1);
    expect(count(container)).toBe("1 / 3");
    setI(2);
    await Promise.resolve();
    expect(count(container)).toBe("3 / 3");
  });
});
