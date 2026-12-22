import { describe, it, expect } from "vitest";

import { mount, settle, tap, useStyles } from "./helpers";
import { ContextCard } from "../packages/core/src/components/ContextCard";
import type { JSX } from "@solidjs/web";

type User = ReturnType<typeof mount>["user"];
const card = () => document.querySelector(".ds-contextcard") as HTMLElement | null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("ContextCard", () => {
  it("renders a link trigger (a button without href); hover opens the card after the default 300ms, and the pointer can move onto it", async () => {
    useStyles("packages/core/src/components/ContextCard.css");
    const { container, user } = mount(() => <ContextCard content="Card body" href="/u">Link</ContextCard>);
    const a = container.querySelector("a")!;
    expect(a.className).toBe("ds-contextcard__trigger");
    expect(a.getAttribute("href")).toBe("/u");
    expect(a.textContent).toBe("Link");
    expect(card()).toBeNull();
    await user.hover(a);
    await wait(50); await settle();
    expect(card()).toBeNull();
    await wait(400); await settle();
    expect(card()!.textContent).toBe("Card body");
    expect(card()!.className).toContain("ds-popover");
    expect(getComputedStyle(card()!).overflowWrap).toBe("break-word"); // a long unbreakable word (a URL) breaks inside the 320px card
    // jsdom resolves vw units against a fixed 1024px window, so the cap is checked as the declaration it is: the card
    // caps at the viewport (100vw - 2 * space-2), not a fixed 320px, so a narrow window does not overflow sideways.
    expect(document.querySelector("style")!.textContent).toMatch(/\.ds-contextcard \{ max-width: min\(320px, calc\(100vw - 2 \* 8px\)\);/);
    expect(getComputedStyle(a).overflowWrap).toBe("anywhere"); // a long unbreakable trigger breaks inside its host too
    await user.hover(card()!);
    await wait(250); await settle(); // past the default 200ms close delay
    expect(card()).not.toBeNull();
    await user.keyboard("{Escape}"); await settle();
    expect(card()).toBeNull();
    // Without an href the trigger is a button, not a dead anchor: keyboard focus opens the card too.
    const { container: bare } = mount(() => <ContextCard content="Bare" openDelay={0}>Bare</ContextCard>);
    const b = bare.querySelector("button")!;
    expect(b.className).toBe("ds-contextcard__trigger");
    expect(b.getAttribute("type")).toBe("button");
    expect(bare.querySelector("a")).toBeNull();
    const cs = getComputedStyle(b); // the button look stripped, the link look kept
    expect(cs.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(cs.borderTopWidth).toBe("0px");
    expect(cs.paddingTop).toBe("0px");
    b.focus(); await wait(20); await settle();
    expect(card()!.textContent).toBe("Bare");
  });
  it.each<[string, (user: User) => unknown, number]>([
    ["Escape", (user) => user.keyboard("{Escape}"), 50],
    ["blur, after closeDelay", () => document.querySelector<HTMLElement>(".ds-contextcard__trigger")!.blur(), 200],
    ["a press outside", (user) => user.click(document.querySelector("p")!), 0],
  ])("keyboard focus opens it; %s closes it", async (_, close, ms) => {
    const { user } = mount(() => <><ContextCard content="C" openDelay={0} closeDelay={50} href="/x">Link</ContextCard><p>outside</p></>);
    await user.tab();
    await wait(50); await settle();
    expect(card()).not.toBeNull();
    await close(user); await settle(); await wait(ms); await settle();
    expect(card()).toBeNull();
  });
  it("Tab moves into the open card, then on to what follows the trigger", async () => {
    const { container, user } = mount(() => (
      <><ContextCard content={<a href="/profile">Profile</a>} openDelay={0} href="/x">Link</ContextCard><button>after</button></>
    ));
    await user.tab();
    await wait(20); await settle();
    await user.tab(); await settle();
    expect(document.activeElement!.textContent).toBe("Profile");
    expect(card()).not.toBeNull();
    await user.tab(); await settle();
    expect(document.activeElement).toBe(container.querySelector("button"));
  });
  it("a tap opens it only through the focus it gives the link (not on iOS Safari), and the card follows the text direction", async () => {
    document.documentElement.dir = "rtl";
    try {
      mount(() => <ContextCard content="C" openDelay={0} href="#x">Link</ContextCard>);
      const a = document.querySelector("a") as HTMLElement;
      await tap(a, { focus: false });
      await wait(20); await settle();
      expect(card()).toBeNull();
      await tap(a);
      await wait(20); await settle();
      expect(card()!.getAttribute("dir")).toBe("rtl");
    } finally { document.documentElement.dir = ""; }
  });
});

  it.each<[string, unknown]>([
    ["blank", ""], ["whitespace", "   "], ["javascript:", "javascript:alert(1)"], ["tab-embedded javascript:", "java\tscript:alert(1)"],
    ["data:", "data:text/html,<script>"], ["vbscript:", "vbscript:msgbox(1)"], ["number", 42], ["null", null],
  ])("href %s (%s) reads as no href: the trigger is a button that still opens the card", async (_, href) => {
    const { container } = mount(() => <ContextCard content="C" openDelay={0} href={href as never}>Link</ContextCard>);
    expect(container.querySelector("a")).toBeNull();
    const b = container.querySelector("button")!;
    expect(b.className).toBe("ds-contextcard__trigger");
    b.focus(); await wait(20); await settle();
    expect(card()!.textContent).toBe("C");
  });
  it.each<[string, (props: object) => JSX.Element]>([
    ["blank trigger", () => <ContextCard content="C" href="/x">{""}</ContextCard>],
    ["whitespace trigger", () => <ContextCard content="C" href="/x">{"   "}</ContextCard>],
    ["no trigger", () => <ContextCard content="C" href="/x">{undefined as never}</ContextCard>],
    ["blank content", () => <ContextCard content="" href="/x">Link</ContextCard>],
    ["whitespace content", () => <ContextCard content={"  "} href="/x">Link</ContextCard>],
    ["no content", () => <ContextCard content={undefined as never} href="/x">Link</ContextCard>],
  ])("%s draws nothing: no trigger and no card", async (_, make) => {
    const { container } = mount(make);
    expect(container.querySelector(".ds-contextcard__trigger, .ds-contextcard")).toBeNull();
  });
  it.each([[Infinity], [NaN], ["300" as never]])("openDelay %s reads as the 300ms default, not at once", async (openDelay) => {
    const { container } = mount(() => <ContextCard content="C" openDelay={openDelay} href="/x">Link</ContextCard>);
    container.querySelector("a")!.focus(); await wait(60); await settle();
    expect(card()).toBeNull();
    await wait(400); await settle();
    expect(card()).not.toBeNull();
  });
  it("closeDelay Infinity reads as the 200ms default, and a negative delay opens at once", async () => {
    const { container } = mount(() => <ContextCard content="C" openDelay={0} closeDelay={Infinity} href="/x">Link</ContextCard>);
    const a = container.querySelector("a")!;
    a.focus(); await wait(20); await settle();
    expect(card()).not.toBeNull();
    a.blur(); await wait(60); await settle();
    expect(card()).not.toBeNull();
    await wait(300); await settle();
    expect(card()).toBeNull();
    const { container: fast } = mount(() => <ContextCard content="C" openDelay={-5} closeDelay={-5} href="/x">Link</ContextCard>);
    fast.querySelector("a")!.focus(); await wait(20); await settle();
    expect(card()).not.toBeNull();
  });
  it("an unknown placement reads as bottom-start, like the default", async () => {
    Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 400 });
    Object.defineProperty(document.documentElement, "clientHeight", { configurable: true, value: 300 });
    try {
      const { container } = mount(() => <ContextCard content="C" openDelay={0} placement={"diagonal" as never} href="/x">Link</ContextCard>);
      const a = container.querySelector("a")!;
      a.getBoundingClientRect = () => new DOMRect(50, 50, 80, 30);
      a.focus(); await wait(20); await settle();
      const c = card()!;
      expect(c.style.getPropertyValue("--ds-floating-transform-origin")).toBe("top left");
      expect(c.style.left).toBe("50px");
    } finally {
      delete (document.documentElement as { clientWidth?: number }).clientWidth;
      delete (document.documentElement as { clientHeight?: number }).clientHeight;
    }
  });
