import { describe, it, expect } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import { DirectionProvider } from "../packages/core/src/components/Direction";
import { createSignal } from "solid-js";
import { InlineCitation, InlineCitationText, InlineCitationCard, InlineCitationSource, type CitationSource } from "../packages/core/src/components/ai/InlineCitation";

const sources: CitationSource[] = [
  { title: "One", url: "https://www.example.com/a", description: "desc one" },
  { title: "Two", url: "https://other.org/b", meta: "Author" },
];
const third: CitationSource = { title: "Three", url: "https://third.net/c" };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const card = () => document.querySelector<HTMLElement>(".ds-icite__card");
const attrs = (el: Element) => [...el.attributes].map((a) => a.name).sort();

describe("InlineCitation", () => {
  it.each<[string, string, CitationSource[]]>([
    ["example.com", "Source: example.com", [sources[0]]],
    ["example.com +1", "Source: example.com and 1 more", sources],
    ["example.com +2", "Source: example.com and 2 more", [...sources, third]],
    ["/docs/fetch", "Source: /docs/fetch", [{ title: "Docs", url: "/docs/fetch" }]],
  ])("badge %s (%s) links to the first source in a new tab", (text, label, list) => {
    const { container } = mount(() => <InlineCitationCard sources={list} />);
    const a = container.querySelector("a")!;
    expect(a.className).toBe("ds-icite__trigger");
    expect(a.getAttribute("href")).toBe(list[0].url);
    expect(a.getAttribute("target")).toBe("_blank");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.textContent!.trim()).toBe(text);
    expect(a.getAttribute("aria-label")).toBe(label);
    // No aria-describedby or aria-expanded: the card isn't referenced from the badge.
    expect(attrs(a)).toEqual(["aria-label", "class", "data-closed", "href", "rel", "target"]);
    expect(a.querySelector(".ds-badge")!.className).toBe("ds-badge ds-badge--neutral ds-badge--sm ds-badge--mono");
    expect(card()).toBeNull();
  });

  it("parts merge class and forward attributes; focus opens the card in a DirectionProvider's rtl, and its arrows page through the sources with wraparound", async () => {
    const bare = mount(() => <InlineCitation><InlineCitationText>claim</InlineCitationText></InlineCitation>).container;
    expect(bare.querySelector(".ds-icite")!.getAttribute("class")).toBe("ds-icite");
    expect(bare.querySelector(".ds-icite__text")!.getAttribute("class")).toBe("ds-icite__text");
    const lone = mount(() => <InlineCitationSource title="T" url="https://x.y" />).container;
    expect(lone.querySelector(".ds-icite__title")!.textContent).toBe("T");
    expect(lone.querySelector("a")!.getAttribute("href")).toBe("https://x.y");
    expect(lone.querySelector(".ds-icite__desc")).toBeNull();
    expect(lone.querySelector(".ds-icite__meta")).toBeNull();

    const { container, user } = mount(() => (
      <DirectionProvider direction="rtl">
        <InlineCitation class="c" id="ic" data-x="1">
          <InlineCitationText class="t" title="claimed">claim</InlineCitationText>
          <InlineCitationCard sources={sources} openDelay={0} />
        </InlineCitation>
      </DirectionProvider>
    ));
    const wrap = container.querySelector("#ic")!;
    expect(wrap.className).toBe("ds-icite c");
    expect(wrap.getAttribute("data-x")).toBe("1");
    const text = wrap.querySelector(".ds-icite__text")!;
    expect(text.className).toBe("ds-icite__text t");
    expect(text.getAttribute("title")).toBe("claimed");
    const a = container.querySelector("a")!;
    a.focus();
    await wait(50); await settle();
    const c = card()!;
    expect(c.className).toBe("ds-icite__card");
    expect(c.getAttribute("dir")).toBe("rtl");
    expect(c.hasAttribute("role")).toBe(false);
    expect(attrs(a)).toEqual(["aria-label", "class", "data-expanded", "href", "rel", "target"]);
    const count = c.querySelector(".ds-icite__count")!;
    expect(count.getAttribute("aria-live")).toBe("polite");
    expect(count.textContent).toBe("1/2");
    const shows = (title: string, url: string, desc: string | null, meta: string | null) => {
      expect(c.querySelector(".ds-icite__title")!.textContent).toBe(title);
      const link = c.querySelector<HTMLAnchorElement>(".ds-icite__url")!;
      expect([link.textContent, link.getAttribute("href"), link.getAttribute("target"), link.getAttribute("rel")]).toEqual([url, url, "_blank", "noopener noreferrer"]);
      expect(c.querySelector(".ds-icite__desc")?.textContent ?? null).toBe(desc);
      expect(c.querySelector(".ds-icite__meta")?.textContent ?? null).toBe(meta);
    };
    shows("One", "https://www.example.com/a", "desc one", null);
    // SVG chevrons (bidi-mirrored ‹ › glyphs would double-flip under the RTL scaleX rule)
    expect(c.querySelectorAll(".ds-icite__arrow svg.ds-icon--mirror-rtl").length).toBe(2);
    expect(c.querySelector(".ds-icite__nav")!.textContent).not.toMatch(/[‹›]/);
    const next = c.querySelector<HTMLElement>("[aria-label='Next source']")!;
    await user.click(next); await settle();
    expect(count.textContent).toBe("2/2");
    shows("Two", "https://other.org/b", null, "Author");
    await user.click(next); await settle();
    expect(count.textContent).toBe("1/2");
    await user.click(c.querySelector<HTMLElement>("[aria-label='Previous source']")!); await settle();
    expect(count.textContent).toBe("2/2");
  });

  it.each([
    { how: "hover", list: [sources[0]], openDelay: undefined, closedAt: 0, openAt: 250,
      open: (a: HTMLElement, user: ReturnType<typeof mount>["user"]) => user.hover(a),
      leave: (_: HTMLElement, user: ReturnType<typeof mount>["user"]) => user.pointer({ target: document.body, coords: { clientX: 500, clientY: 500 } }) },
    { how: "focus", list: sources, openDelay: 400, closedAt: 200, openAt: 300,
      open: (a: HTMLElement) => a.focus(), leave: (a: HTMLElement) => a.blur() },
  ])("$how opens it after openDelay (default 150), and it closes 150 ms after the $how leaves", async ({ list, openDelay, closedAt, openAt, open, leave }) => {
    const { container, user } = mount(() => <InlineCitationCard sources={list} openDelay={openDelay} />);
    const a = container.querySelector("a")!;
    await open(a, user); await settle(); await wait(closedAt); await settle();
    expect(card()).toBeNull();
    await wait(openAt); await settle();
    expect(card()!.querySelector(".ds-icite__title")!.textContent).toBe("One");
    // One source: no arrows or counter.
    expect(!!card()!.querySelector(".ds-icite__nav")).toBe(list.length > 1);
    await leave(a, user); await settle();
    expect(card()).not.toBeNull();
    await wait(250); await settle();
    expect(card()).toBeNull();
  });

  it("custom children replace the carousel; Escape from inside closes it and returns focus to the trigger without reopening, and a press outside closes it", async () => {
    const { container, user } = mount(() => (
      <><InlineCitationCard sources={sources} openDelay={0}><button>Custom</button></InlineCitationCard><p>outside</p></>
    ));
    const a = container.querySelector("a")!;
    a.focus(); await settle();
    expect(card()!.innerHTML).toBe("<button>Custom</button>");
    expect(card()!.getAttribute("dir")).toBe("ltr");
    card()!.querySelector("button")!.focus();
    await user.keyboard("{Escape}"); await settle();
    expect(card()).toBeNull();
    expect(document.activeElement).toBe(a);
    await wait(20); await settle();
    expect(card()).toBeNull(); // not reopened by the returned focus
    a.blur(); a.focus(); await settle();
    expect(card()).not.toBeNull();
    await user.click(container.querySelector("p")!); await settle();
    expect(card()).toBeNull();
  });

  it("Tab before the card opens moves on as usual; Tab from the trigger walks the open card, then moves on past the trigger", async () => {
    const { container, user } = mount(() => <><InlineCitationCard sources={sources} openDelay={100} /><button>after</button></>);
    const a = container.querySelector("a")!;
    const after = container.querySelector("button")!;
    a.focus(); await settle();
    await user.tab(); await settle();
    expect(document.activeElement).toBe(after);
    await wait(150); await settle();
    expect(card()).toBeNull(); // focus left before openDelay
    await user.tab({ shift: true }); await wait(150); await settle();
    expect(document.activeElement).toBe(a);
    expect(card()).not.toBeNull();
    await user.tab(); await settle();
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Previous source");
    await user.tab(); await settle();
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Next source");
    await user.keyboard("{Enter}"); await settle();
    expect(card()!.querySelector(".ds-icite__count")!.textContent).toBe("2/2");
    await user.tab(); await settle();
    expect(document.activeElement!.className).toBe("ds-icite__url");
    await user.tab({ shift: true }); await user.tab({ shift: true }); await settle();
    expect(document.activeElement!.getAttribute("aria-label")).toBe("Previous source");
    await user.tab({ shift: true }); await settle();
    expect(document.activeElement).toBe(a);
    expect(card()).not.toBeNull();
    await user.tab(); await user.tab(); await user.tab(); await user.tab(); await settle();
    expect(document.activeElement).toBe(after);
    await wait(200); await settle();
    expect(card()).toBeNull();
  });

  it("degenerate sources sanitize: unusable entries drop, blank parts draw nothing, the card is border-box and breaks long words", () => {
    useStyles("packages/core/src/components/ai/InlineCitation.css");
    // No usable source at all: no badge, no card, nothing focusable.
    for (const list of [[], [{ title: "X", url: "javascript:alert(1)" }], [{ title: "X", url: "java\tscript:alert(1)" }], [{ title: "X", url: "   " }], null as unknown as CitationSource[]]) {
      const { container } = mount(() => <InlineCitationCard sources={list} />);
      expect(container.querySelector("a")).toBeNull();
    }
    // Mixed: only the usable entries count, in order; a blank title reads as its host.
    const { container } = mount(() => <InlineCitationCard sources={[{ title: "", url: "https://www.example.com/a" }, { title: "Bad", url: "data:text/html,x" }, sources[1]]} />);
    const a = container.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("https://www.example.com/a");
    expect(a.textContent).toContain("example.com +1");
    expect(a.getAttribute("aria-label")).toBe("Source: example.com and 1 more");
    // Standalone source block: unusable URL draws nothing; blank description/meta draw no empty lines.
    expect(mount(() => <InlineCitationSource title="T" url="vbscript:x" />).container.innerHTML).toBe("");
    const lone = mount(() => <InlineCitationSource title="  " url="https://x.y/a" description="  " meta="" />).container;
    expect(lone.querySelector(".ds-icite__title")!.textContent).toBe("x.y");
    expect(lone.querySelector(".ds-icite__desc")).toBeNull();
    expect(lone.querySelector(".ds-icite__meta")).toBeNull();
    // Blank wrappers draw nothing.
    expect(mount(() => <InlineCitation>  </InlineCitation>).container.innerHTML).toBe("");
    expect(mount(() => <InlineCitationText> </InlineCitationText>).container.innerHTML).toBe("");
    // Pixel: the 320px width includes its padding (was 352px in a 390px phone), and long words break inside.
    const probe = document.createElement("div");
    probe.className = "ds-icite__card"; probe.innerHTML = '<div class="ds-icite__title">x</div>';
    document.body.append(probe);
    expect(getComputedStyle(probe).boxSizing).toBe("border-box");
    expect(getComputedStyle(probe.querySelector(".ds-icite__title")!).overflowWrap).toBe("anywhere");
    probe.remove();
  });

  it("a degenerate openDelay reads as the default (non-finite) or at once (negative)", async () => {
    for (const d of [NaN, Infinity]) {
      const { container } = mount(() => <InlineCitationCard sources={sources} openDelay={d} />);
      const a = container.querySelector("a")!;
      a.focus(); await wait(60); await settle();
      expect(card()).toBeNull();
      await wait(150); await settle();
      expect(card()).not.toBeNull();
      a.blur(); await wait(200); await settle();
    }
    const { container } = mount(() => <InlineCitationCard sources={sources} openDelay={-5} />);
    const a = container.querySelector("a")!;
    a.focus(); await wait(20); await settle();
    expect(card()).not.toBeNull();
  });

  it("shrinking the source list under the current index stays on the last drawn source", async () => {
    let setList!: (v: CitationSource[]) => void;
    const { container } = mount(() => {
      const [list, set] = createSignal<CitationSource[]>(sources);
      setList = set;
      return <InlineCitationCard sources={list()} openDelay={0} />;
    });
    const a = container.querySelector("a")!;
    a.focus(); await wait(30); await settle();
    await document.querySelector<HTMLElement>("[aria-label='Next source']")!.click(); await settle();
    expect(card()!.querySelector(".ds-icite__count")!.textContent).toBe("2/2");
    setList([sources[0]]); await settle();
    // One source left: no counter, and the clamped index shows the remaining source, not a blank card.
    expect(card()!.querySelector(".ds-icite__count")).toBeNull();
    expect(card()!.querySelector(".ds-icite__title")!.textContent).toBe("One");
  });
});
