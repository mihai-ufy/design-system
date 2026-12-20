import { describe, it, expect } from "vitest";

import { mount, settle, tap, useStyles } from "./helpers";
import { ContextCard } from "../src/components/ContextCard";

type User = ReturnType<typeof mount>["user"];
const card = () => document.querySelector(".ds-contextcard") as HTMLElement | null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("ContextCard", () => {
  it("renders a link trigger (a button without href); hover opens the card after the default 300ms, and the pointer can move onto it", async () => {
    useStyles("src/components/ContextCard.css");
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
