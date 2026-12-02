import { describe, it, expect } from "vitest";
import { mount, settle } from "./helpers";
import { DirectionProvider } from "../src/components/Direction";
import { InlineCitation, InlineCitationText, InlineCitationCard, InlineCitationSource } from "../src/components/ai/InlineCitation";

const sources = [
  { title: "One", url: "https://www.example.com/a", description: "desc one" },
  { title: "Two", url: "https://other.org/b", meta: "Author" },
];

describe("InlineCitation", () => {
  it("wraps text and card; classes are clean", () => {
    const { container } = mount(() => (
      <InlineCitation><InlineCitationText>claim</InlineCitationText><InlineCitationCard sources={sources} /></InlineCitation>
    ));
    expect(container.querySelector(".ds-icite")!.getAttribute("class")).toBe("ds-icite");
    expect(container.querySelector(".ds-icite__text")!.getAttribute("class")).toBe("ds-icite__text");
  });
  it("trigger links to the first source with host, +N and an accessible name", () => {
    const { container } = mount(() => <InlineCitationCard sources={sources} />);
    const a = container.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("https://www.example.com/a");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.textContent!.trim()).toBe("example.com +1");
    expect(a.getAttribute("aria-label")).toBe("Source: example.com and 1 more");
  });
  it("single source has no +N", () => {
    const { container } = mount(() => <InlineCitationCard sources={[sources[0]]} />);
    expect(container.querySelector("a")!.textContent!.trim()).toBe("example.com");
    expect(container.querySelector("a")!.getAttribute("aria-label")).toBe("Source: example.com");
  });
  it("hover/focus opens card; arrows page through sources with wraparound", async () => {
    const { container, user } = mount(() => <InlineCitationCard sources={sources} openDelay={0} />);
    container.querySelector("a")!.focus();
    await new Promise((r) => setTimeout(r, 50)); await settle();
    const card = document.querySelector(".ds-icite__card")!;
    expect(card).not.toBeNull();
    expect(card.textContent).toContain("1/2");
    expect(card.textContent).toContain("One");
    // SVG chevrons (bidi-mirrored ‹ › glyphs would double-flip under the RTL scaleX rule)
    expect(card.querySelectorAll(".ds-icite__arrow svg").length).toBe(2);
    expect(card.querySelector(".ds-icite__nav")!.textContent).not.toMatch(/[‹›]/);
    await user.click(card.querySelector<HTMLElement>("[aria-label='Next source']")!); await settle();
    expect(card.textContent).toContain("2/2");
    expect(card.textContent).toContain("Author");
    await user.click(card.querySelector<HTMLElement>("[aria-label='Next source']")!); await settle();
    expect(card.textContent).toContain("1/2");
    await user.click(card.querySelector<HTMLElement>("[aria-label='Previous source']")!); await settle();
    expect(card.textContent).toContain("2/2");
  });
  it("the portaled card follows a DirectionProvider's rtl", async () => {
    const { container } = mount(() => (
      <DirectionProvider direction="rtl"><InlineCitationCard sources={sources} openDelay={0} /></DirectionProvider>
    ));
    container.querySelector("a")!.focus();
    await new Promise((r) => setTimeout(r, 50)); await settle();
    expect(document.querySelector(".ds-icite__card")!.getAttribute("dir")).toBe("rtl");
  });
  it("source block renders optional parts only when given", () => {
    const { container } = mount(() => <InlineCitationSource title="T" url="https://x.y" />);
    expect(container.querySelector(".ds-icite__desc")).toBeNull();
    expect(container.querySelector(".ds-icite__meta")).toBeNull();
    expect(container.querySelector("a")!.getAttribute("href")).toBe("https://x.y");
  });
  it("closes after the close delay once the pointer leaves", async () => {
    const { container, user } = mount(() => <InlineCitationCard sources={sources} openDelay={0} />);
    await user.hover(container.querySelector("a")!); await settle();
    expect(document.querySelector(".ds-icite__card")).not.toBeNull();
    await user.pointer({ target: document.body, coords: { clientX: 500, clientY: 500 } }); await settle();
    expect(document.querySelector(".ds-icite__card")).not.toBeNull();
    await new Promise((r) => setTimeout(r, 200)); await settle();
    expect(document.querySelector(".ds-icite__card")).toBeNull();
  });
  it("focus waits for the open delay", async () => {
    const { container } = mount(() => <InlineCitationCard sources={sources} openDelay={100} />);
    container.querySelector("a")!.focus(); await settle();
    expect(document.querySelector(".ds-icite__card")).toBeNull();
    await new Promise((r) => setTimeout(r, 150)); await settle();
    expect(document.querySelector(".ds-icite__card")).not.toBeNull();
  });
  it("Escape from inside the card closes it and returns focus to the trigger", async () => {
    const { container, user } = mount(() => <InlineCitationCard sources={sources} openDelay={0} />);
    const a = container.querySelector("a")!;
    a.focus(); await settle();
    document.querySelector<HTMLElement>("[aria-label='Next source']")!.focus();
    await user.keyboard("{Escape}"); await settle();
    expect(document.querySelector(".ds-icite__card")).toBeNull();
    expect(document.activeElement).toBe(a);
    await new Promise((r) => setTimeout(r, 20)); await settle();
    expect(document.querySelector(".ds-icite__card")).toBeNull(); // not reopened by the returned focus
  });
  it("Tab from the trigger walks the open card, then moves on past the trigger", async () => {
    const { container, user } = mount(() => <><InlineCitationCard sources={sources} openDelay={0} /><button>after</button></>);
    const a = container.querySelector("a")!;
    a.focus(); await settle();
    expect(document.querySelector(".ds-icite__card")).not.toBeNull();
    await user.tab(); await settle();
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Previous source");
    await user.tab(); await settle();
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Next source");
    await user.keyboard("{Enter}"); await settle();
    expect(document.querySelector(".ds-icite__card")!.textContent).toContain("2/2");
    await user.tab(); await settle();
    expect(document.activeElement!.className).toBe("ds-icite__url");
    await user.tab({ shift: true }); await user.tab({ shift: true }); await settle();
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Previous source");
    await user.tab({ shift: true }); await settle();
    expect(document.activeElement).toBe(a);
    expect(document.querySelector(".ds-icite__card")).not.toBeNull();
    await user.tab(); await user.tab(); await user.tab(); await user.tab(); await settle();
    expect(document.activeElement).toBe(container.querySelector("button"));
    await new Promise((r) => setTimeout(r, 200)); await settle();
    expect(document.querySelector(".ds-icite__card")).toBeNull();
  });
  it("Tab while the card is closed moves on as usual", async () => {
    const { container, user } = mount(() => <><InlineCitationCard sources={sources} openDelay={500} /><button>after</button></>);
    container.querySelector("a")!.focus(); await settle();
    await user.tab(); await settle();
    expect(document.activeElement).toBe(container.querySelector("button"));
  });
  it("a press outside closes it", async () => {
    const { container, user } = mount(() => <><InlineCitationCard sources={sources} openDelay={0} /><p>outside</p></>);
    container.querySelector("a")!.focus(); await settle();
    expect(document.querySelector(".ds-icite__card")).not.toBeNull();
    await user.click(container.querySelector("p")!); await settle();
    expect(document.querySelector(".ds-icite__card")).toBeNull();
  });
});
