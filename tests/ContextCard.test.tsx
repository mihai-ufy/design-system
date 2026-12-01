import { describe, it, expect, vi } from "vitest";

// Kobalte's HoverCard calls createEventListener inside an effect callback, which Solid 2's dev-mode
// diagnostics reject (PRIMITIVE_IN_EFFECT_CALLBACK) and halt the reactive system. Neutralise it here
// (only the document-level "pointermove outside" listener is lost).
vi.mock("@solid-primitives/event-listener", async (orig) => ({
  ...(await orig<any>()),
  createEventListener: () => {},
}));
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
});
