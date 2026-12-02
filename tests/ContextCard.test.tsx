import { describe, it, expect } from "vitest";

import { mount, settle } from "./helpers";
import { ContextCard } from "../src/components/ContextCard";

const card = () => document.querySelector(".ds-contextcard") as HTMLElement | null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("ContextCard", () => {
  it("renders trigger as anchor with class and href", () => {
    const { container } = mount(() => <ContextCard content="C" href="/u">Link</ContextCard>);
    const a = container.querySelector("a")!;
    expect(a.className).toBe("ds-contextcard__trigger");
    expect(a.getAttribute("href")).toBe("/u");
    expect(a.textContent).toBe("Link");
    expect(card()).toBeNull();
  });
  it("opens on hover after delay, with popover classes", async () => {
    const { container, user } = mount(() => <ContextCard content="Card body" openDelay={50}>Link</ContextCard>);
    await user.hover(container.querySelector("a")!);
    await wait(150); await settle();
    expect(card()!.textContent).toBe("Card body");
    expect(card()!.className).toContain("ds-popover");
  });
  it("does not open immediately with default 300ms delay", async () => {
    const { container, user } = mount(() => <ContextCard content="C">Link</ContextCard>);
    await user.hover(container.querySelector("a")!);
    await wait(50); await settle();
    expect(card()).toBeNull();
    await wait(400); await settle();
    expect(card()).not.toBeNull();
  });
  it("closes after blur with closeDelay", async () => {
    const { container, user } = mount(() => <ContextCard content="C" openDelay={0} closeDelay={50} href="/x">Link</ContextCard>);
    await user.tab();
    await wait(50); await settle();
    expect(card()).not.toBeNull();
    (container.querySelector("a") as HTMLElement).blur();
    await wait(200); await settle();
    expect(card()).toBeNull();
  });
  it("opens on keyboard focus", async () => {
    const { user } = mount(() => <ContextCard content="C" openDelay={0} href="/x">Link</ContextCard>);
    await user.tab();
    await wait(50); await settle();
    expect(card()).not.toBeNull();
  });
  it("Escape closes after focus open", async () => {
    const { user } = mount(() => <ContextCard content="C" openDelay={0} href="/x">Link</ContextCard>);
    await user.tab();
    await wait(50); await settle();
    await user.keyboard("{Escape}"); await settle(); await wait(50);
    expect(card()).toBeNull();
  });
  it("the pointer can move from the trigger onto the card", async () => {
    const { container, user } = mount(() => <ContextCard content="C" openDelay={0} closeDelay={50}>Link</ContextCard>);
    await user.hover(container.querySelector("a")!);
    await wait(20); await settle();
    await user.hover(card()!);
    await wait(150); await settle();
    expect(card()).not.toBeNull();
  });
  it("a press outside closes it", async () => {
    const { container, user } = mount(() => <><ContextCard content="C" openDelay={0} href="/x">Link</ContextCard><p>outside</p></>);
    await user.tab();
    await wait(20); await settle();
    expect(card()).not.toBeNull();
    await user.click(container.querySelector("p")!); await settle();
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
  it("the card follows the text direction", async () => {
    document.documentElement.dir = "rtl";
    try {
      mount(() => <ContextCard content="C" openDelay={0} href="/x">Link</ContextCard>);
      (document.querySelector("a") as HTMLElement).focus();
      await wait(20); await settle();
      expect(card()!.getAttribute("dir")).toBe("rtl");
    } finally { document.documentElement.dir = ""; }
  });
});
