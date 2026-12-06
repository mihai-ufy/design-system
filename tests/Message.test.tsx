import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Message, MessageContent, MessageActions, MessageAction, MessageBranch, type MessageProps, type MessageBranchProps } from "../src/components/ai/Message";

const attrs = (e: Element) => Object.fromEntries([...e.attributes].map((a) => [a.name, a.value]));
const prev = (c: ParentNode, i = 0) => c.querySelectorAll<HTMLButtonElement>("[aria-label='Previous version']")[i];
const next = (c: ParentNode, i = 0) => c.querySelectorAll<HTMLButtonElement>("[aria-label='Next version']")[i];
/** The i-th pager's "N / M" text, then whether Previous and Next are aria-disabled. */
const pager = (c: ParentNode, i = 0) =>
  [c.querySelectorAll(".ds-msg__branch-count")[i].textContent, prev(c, i).getAttribute("aria-disabled") === "true", next(c, i).getAttribute("aria-disabled") === "true"];

const turns: [MessageProps, { label: string; cls: string; avatar: Record<string, string> | null; img?: string; initials?: string }][] = [
  [{ from: "user" }, { label: "You message", cls: "ds-msg ds-msg--user", avatar: null }],
  [{ from: "assistant" }, { label: "Assistant message", cls: "ds-msg ds-msg--assistant", avatar: null }],
  [{ from: "assistant", name: "Bot", showAvatar: true }, { label: "Bot message", cls: "ds-msg ds-msg--assistant", avatar: { role: "img", "aria-label": "Bot", class: "ds-avatar ds-avatar--sm" }, initials: "B" }],
  [{ from: "user", showAvatar: true, avatar: "http://x/me.png", class: "mine" }, { label: "You message", cls: "ds-msg ds-msg--user mine", avatar: { role: "img", "aria-label": "You", class: "ds-avatar ds-avatar--sm" }, initials: "Y", img: "http://x/me.png" }],
  [{ from: "user", name: "Mihai", avatar: "http://x/me.png" }, { label: "Mihai message", cls: "ds-msg ds-msg--user", avatar: null }],
];

describe("Message", () => {
  it.each(turns)("%j: an <article> named \"<name> message\" with exact classes, the avatar (sm, named by the label) only with showAvatar, then the children; a user turn is reversed with its MessageContent in a bubble", (props, e) => {
    useStyles("src/components/ai/Message.css");
    const { container } = mount(() => <Message {...props}><MessageContent class="text">hi</MessageContent>yo</Message>);
    const article = container.firstElementChild!;
    expect([article.tagName, attrs(article)]).toEqual(["ARTICLE", { class: e.cls, "aria-label": e.label }]);
    expect([...article.children].map((c) => c.className)).toEqual([...(e.avatar ? [e.avatar.class] : []), "ds-msg__main"]);
    const avatar = article.querySelector(".ds-avatar");
    expect(avatar && [attrs(avatar), avatar.querySelector(".ds-avatar__fallback")!.textContent, avatar.querySelector("img")?.getAttribute("src") ?? null]).toEqual(e.avatar && [e.avatar, e.initials, e.img ?? null]);
    const content = article.querySelector(".ds-msg__main > .ds-msg__content.text")!;
    expect([content.textContent, article.querySelector(".ds-msg__main")!.textContent]).toEqual(["hi", "hiyo"]);
    const user = props.from === "user";
    expect([getComputedStyle(article).flexDirection, getComputedStyle(content).borderRadius, getComputedStyle(content.parentElement!).maxWidth]).toEqual([user ? "row-reverse" : "row", user ? "12px" : "0px", "85%"]);
  });

  it("MessageActions is a toolbar (\"Message actions\" unless label) shown while the turn holds focus; MessageAction is a ghost circle button named by label, also its tooltip, each a Tab stop; pressed sets aria-pressed; a press calls onClick with no arguments, disabled is native", async () => {
    useStyles("src/components/ai/Message.css");
    const [like, del] = [vi.fn(), vi.fn()];
    const [pressed, setPressed] = createSignal(true);
    const { container, user } = mount(() => <>
      <Message from="assistant">
        <MessageContent>hi</MessageContent>
        <MessageActions>
          <MessageAction label="Like" pressed={pressed()} onClick={like}>+</MessageAction>
          <MessageAction label="Copy">c</MessageAction>
          <MessageAction label="Delete" disabled onClick={del}>d</MessageAction>
        </MessageActions>
      </Message>
      <MessageActions label="Reply tools"><MessageAction label="Retry" pressed={false}>r</MessageAction></MessageActions>
    </>);
    const toolbars = [...container.querySelectorAll(".ds-msg__actions")];
    expect(toolbars.map(attrs)).toEqual([{ class: "ds-msg__actions", role: "toolbar", "aria-label": "Message actions" }, { class: "ds-msg__actions", role: "toolbar", "aria-label": "Reply tools" }]);
    const buttons = [...container.querySelectorAll("button")];
    const [likeBtn, copyBtn, delBtn, retryBtn] = buttons;
    expect(buttons.map((b) => [b.getAttribute("aria-label"), b.getAttribute("aria-pressed"), b.disabled, b.className, b.textContent])).toEqual([
      ["Like", "true", false, "ds-btn ds-btn--ghost ds-btn--sm ds-btn--circle", "+"],
      ["Copy", null, false, "ds-btn ds-btn--ghost ds-btn--sm ds-btn--circle", "c"],
      ["Delete", null, true, "ds-btn ds-btn--ghost ds-btn--sm ds-btn--circle", "d"],
      ["Retry", "false", false, "ds-btn ds-btn--ghost ds-btn--sm ds-btn--circle", "r"],
    ]);
    expect(getComputedStyle(toolbars[0]).opacity).toBe("0");
    // jsdom ignores media queries: on touch screens (no hover) the actions are always shown.
    const flat = (rules: CSSRuleList): CSSRule[] => [...rules].flatMap((r) => [r, ...("cssRules" in r ? flat((r as CSSGroupingRule).cssRules) : [])]);
    expect(flat([...document.styleSheets].at(-1)!.cssRules).filter((r) => r instanceof CSSMediaRule).map((r) => r.cssText.replace(/\s+/g, " "))).toEqual(["@media (hover: none) { .ds-msg__actions { opacity: 1; } }"]);
    await user.tab(); await settle();
    const tooltip = () => document.querySelector<HTMLElement>('[role="tooltip"]:not([data-closed])');
    expect([document.activeElement, getComputedStyle(toolbars[0]).opacity, tooltip()?.textContent, likeBtn.getAttribute("aria-describedby")]).toEqual([likeBtn, "1", "Like", tooltip()?.id]);
    // No arrow-key focus moving in the toolbar: the key leaves focus where it is.
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(likeBtn);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    await user.click(likeBtn);
    expect(like.mock.calls).toEqual([[], [], []]);
    await user.tab();
    expect(document.activeElement).toBe(copyBtn);
    // Without onClick
    await user.keyboard("{Enter}");
    await user.click(copyBtn);
    // Disabled: out of the Tab order, a click does nothing.
    await user.tab();
    expect(document.activeElement).toBe(retryBtn);
    await user.click(delBtn);
    expect(del).not.toHaveBeenCalled();
    setPressed(false); await settle();
    expect(likeBtn.getAttribute("aria-pressed")).toBe("false");
  });
});

const pagers: [MessageBranchProps, (string | boolean)[] | null][] = [
  [{ count: 1 }, null],
  [{ count: 0 }, null],
  [{ count: 3 }, ["1 / 3", true, false]],
  [{ count: 3, defaultIndex: 1 }, ["2 / 3", false, false]],
  [{ count: 3, defaultIndex: 5 }, ["3 / 3", false, true]],
  [{ count: 3, index: -1 }, ["1 / 3", true, false]],
  [{ count: 2, index: 1 }, ["2 / 2", false, true]],
];

describe("MessageBranch", () => {
  it.each(pagers)("%j: nothing for one version or none; else a group \"Response versions\" with Previous/Next and a polite \"N / M\", the index clamped and the end buttons aria-disabled", (props, expected) => {
    const { container } = mount(() => <MessageBranch {...props} />);
    const group = container.querySelector(".ds-msg__branch");
    if (!expected) return expect([group, container.textContent]).toEqual([null, ""]);
    expect(attrs(group!)).toEqual({ class: "ds-msg__branch", role: "group", "aria-label": "Response versions" });
    expect([...group!.children].map((c) => [c.tagName, c.getAttribute("aria-label") ?? c.getAttribute("aria-live")])).toEqual([["BUTTON", "Previous version"], ["SPAN", "polite"], ["BUTTON", "Next version"]]);
    expect(pager(container)).toEqual(expected);
  });

  it("uncontrolled: Previous/Next and ArrowLeft/ArrowRight page and report onIndexChange; at the ends the button stays focused, aria-disabled, and a press or key does nothing; RTL mirrors the arrows", async () => {
    const [fn, fnRtl] = [vi.fn(), vi.fn()];
    const { container, user } = mount(() => <>
      <MessageBranch count={3} onIndexChange={fn} />
      <MessageBranch count={3} defaultIndex={1} />
      <div style={{ direction: "rtl" }}><MessageBranch count={2} onIndexChange={fnRtl} /></div>
    </>);
    await user.click(prev(container));
    await user.keyboard("{ArrowLeft}");
    expect([pager(container), fn.mock.calls, document.activeElement]).toEqual([["1 / 3", true, false], [], prev(container)]);
    await user.click(next(container));
    expect([pager(container), fn.mock.calls]).toEqual([["2 / 3", false, false], [[1]]]);
    await user.click(next(container));
    expect([pager(container), fn.mock.calls]).toEqual([["3 / 3", false, true], [[1], [2]]]);
    // Found by Bombadil (focusNotDropped): a disabled Next dropped focus to <body>. It stays focused and does nothing.
    expect(document.activeElement).toBe(next(container));
    await user.click(next(container));
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowRight}");
    expect([pager(container), fn.mock.calls]).toEqual([["3 / 3", false, true], [[1], [2]]]);
    await user.click(prev(container));
    await user.keyboard("{ArrowLeft}");
    expect([pager(container), fn.mock.calls]).toEqual([["1 / 3", true, false], [[1], [2], [1], [0]]]);
    // Without onIndexChange
    prev(container, 1).focus();
    await user.keyboard("{ArrowRight}");
    expect(pager(container, 1)).toEqual(["3 / 3", false, true]);
    await user.keyboard("{ArrowRight}");
    expect(pager(container, 1)).toEqual(["3 / 3", false, true]);
    await user.keyboard("{ArrowLeft}");
    expect(pager(container, 1)).toEqual(["2 / 3", false, false]);
    await user.click(prev(container, 1));
    expect(pager(container, 1)).toEqual(["1 / 3", true, false]);
    await user.click(next(container, 1));
    expect(pager(container, 1)).toEqual(["2 / 3", false, false]);
    // Right to left: ArrowLeft goes to the next version.
    next(container, 2).focus();
    await user.keyboard("{ArrowLeft}");
    await user.keyboard("{ArrowLeft}");
    expect([pager(container, 2), fnRtl.mock.calls]).toEqual([["2 / 2", false, true], [[1]]]);
    await user.keyboard("{ArrowRight}");
    expect([pager(container, 2), fnRtl.mock.calls]).toEqual([["1 / 2", true, false], [[1], [0]]]);
  });

  it("controlled: a press or arrow key only reports onIndexChange; the pager follows index", async () => {
    const [index, setIndex] = createSignal(0);
    const fn = vi.fn();
    const { container, user } = mount(() => <MessageBranch count={3} index={index()} onIndexChange={fn} />);
    await user.click(next(container));
    expect([pager(container), fn.mock.calls]).toEqual([["1 / 3", true, false], [[1]]]);
    setIndex(2); await settle();
    expect([pager(container), fn.mock.calls]).toEqual([["3 / 3", false, true], [[1]]]);
    await user.keyboard("{ArrowLeft}");
    expect([pager(container), fn.mock.calls]).toEqual([["3 / 3", false, true], [[1], [1]]]);
  });
});
