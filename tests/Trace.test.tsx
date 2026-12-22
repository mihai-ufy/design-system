import { describe, it, expect, vi } from "vitest";
import { mount, settle, useStyles } from "./helpers";
import {
  Trace, TraceLine, TraceIcon, TraceTitle, TraceDescription, TraceLink,
  TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent,
} from "../packages/core/src/components/ai/Trace";

describe("Trace", () => {
  it("lines are non-interactive spans: running sets data-status and aria-busy, done sets neither; attributes pass through; degenerate status/class/id draw nothing", () => {
    const { container } = mount(() => (
      <Trace class="t" id="list">
        <TraceLine status="running" class="l" data-a="1"><TraceIcon>i</TraceIcon><TraceTitle>Running</TraceTitle><TraceDescription>1s</TraceDescription></TraceLine>
        <TraceLine><TraceTitle>Done</TraceTitle></TraceLine>
        <TraceLine status={"bogus" as never} class={"  " as never} id={123 as never}><TraceTitle>Unknown</TraceTitle></TraceLine>
        <TraceLine status={"RUNNING" as never}><TraceTitle>Shouted</TraceTitle></TraceLine>
      </Trace>
    ));
    const root = container.firstElementChild!;
    expect(root.className).toBe("ds-trace t");
    expect(root.id).toBe("list");
    const [running, done, unknown, shouted] = container.querySelectorAll(".ds-trace__line");
    expect(running.tagName).toBe("SPAN");
    expect(running.className).toBe("ds-trace__line l");
    expect(running.getAttribute("data-a")).toBe("1");
    expect(running.getAttribute("data-status")).toBe("running");
    expect(running.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector(".ds-trace__icon")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("button")).toBeNull();
    expect(done.hasAttribute("data-status")).toBe(false);
    expect(done.hasAttribute("aria-busy")).toBe(false);
    // Unknown or case-mismatched statuses have no stylesheet rule and no busy meaning: they read as done.
    expect(unknown.className).toBe("ds-trace__line");
    expect(unknown.hasAttribute("data-status")).toBe(false);
    expect(unknown.hasAttribute("aria-busy")).toBe(false);
    expect(unknown.hasAttribute("id")).toBe(false);
    expect(shouted.hasAttribute("data-status")).toBe(false);
    expect(shouted.hasAttribute("aria-busy")).toBe(false);
    // A non-string class draws no class at all.
    const { container: degenerate } = mount(() => <Trace class={123 as never}><TraceLine><TraceTitle>X</TraceTitle></TraceLine></Trace>);
    expect(degenerate.firstElementChild!.className).toBe("ds-trace");
    const { container: blank } = mount(() => <Trace id="  " title="  " aria-label="  "><TraceLine><TraceTitle>X</TraceTitle></TraceLine></Trace>);
    expect(blank.firstElementChild!.hasAttribute("id")).toBe(false);
    expect(blank.firstElementChild!.hasAttribute("title")).toBe(false);
    expect(blank.firstElementChild!.hasAttribute("aria-label")).toBe(false);
  });
  it("collapsibles: closed by default and toggled by the trigger, defaultOpen starts expanded, keepMounted hides instead of unmounting; only booleans and functions count", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => (
      <Trace>
        <TraceCollapsible onOpenChange={fn}>
          <TraceCollapsibleTrigger><TraceLine><TraceTitle>Ran</TraceTitle></TraceLine></TraceCollapsibleTrigger>
          <TraceCollapsibleContent>Output</TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger><TraceLine><TraceTitle>Ran</TraceTitle></TraceLine></TraceCollapsibleTrigger>
          <TraceCollapsibleContent>Opened</TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible>
          <TraceCollapsibleTrigger><TraceLine><TraceTitle>Ran</TraceTitle></TraceLine></TraceCollapsibleTrigger>
          <TraceCollapsibleContent keepMounted>Kept</TraceCollapsibleContent>
        </TraceCollapsible>
        <TraceCollapsible defaultOpen={"false" as never} onOpenChange={"nope" as never}>
          <TraceCollapsibleTrigger><TraceLine><TraceTitle>Degenerate</TraceTitle></TraceLine></TraceCollapsibleTrigger>
          <TraceCollapsibleContent keepMounted={"false" as never}>Degenerate content</TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    ));
    const [t, , kt, dt] = container.querySelectorAll<HTMLElement>(".ds-trace__trigger");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("Output");
    expect(container.textContent).toContain("Opened");
    const kept = [...container.querySelectorAll<HTMLElement>(".ds-trace__content")].find((c) => c.textContent === "Kept")!;
    expect(kept.hidden).toBe(true);
    // String "false" is not true: the degenerate collapsible starts closed (uncontrolled), and its string keepMounted
    // does not keep it mounted, so its content is absent like any unmounted Disclosure.Content.
    expect(dt.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("Degenerate content");
    await user.click(t); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(container.textContent).toContain("Output");
    // No onOpenChange on this one: the press must still open it.
    await user.click(kt); await settle();
    expect(kept.hidden).toBe(false);
    // A non-function onOpenChange must not throw on toggle.
    await user.click(dt); await settle();
    expect(dt.getAttribute("aria-expanded")).toBe("true");
    expect(container.textContent).toContain("Degenerate content");
  });
  it("links: target=_blank replaces rel with noopener noreferrer and announces the new tab; other links keep rel and add no text; blank/dangerous hrefs draw no href", () => {
    const { container } = mount(() => (
      <Trace>
        <TraceLink href="https://x.dev" target="_blank" rel="external"><TraceLine><TraceTitle>Docs</TraceTitle></TraceLine></TraceLink>
        <TraceLink href="/a" rel="help"><TraceLine><TraceTitle>Help</TraceTitle></TraceLine></TraceLink>
        <TraceLink href="javascript:alert(1)"><TraceLine><TraceTitle>Script</TraceTitle></TraceLine></TraceLink>
        <TraceLink href={"  java\tscript:alert(1)" as never}><TraceLine><TraceTitle>Tabbed script</TraceTitle></TraceLine></TraceLink>
        <TraceLink href="data:text/html,x"><TraceLine><TraceTitle>Data</TraceTitle></TraceLine></TraceLink>
        <TraceLink href=" "><TraceLine><TraceTitle>Blank</TraceTitle></TraceLine></TraceLink>
        <TraceLink href={123 as never} target={" _blank " as never} rel={123 as never}><TraceLine><TraceTitle>Spaced</TraceTitle></TraceLine></TraceLink>
        <TraceLink href="/b" target={123 as never} rel="  "><TraceLine><TraceTitle>Bad target</TraceTitle></TraceLine></TraceLink>
      </Trace>
    ));
    const [external, internal, script, tabbed, data, blank, spaced, badTarget] = container.querySelectorAll("a");
    expect(external.getAttribute("rel")).toBe("noopener noreferrer");
    expect(external.textContent).toContain("(opens in a new tab)");
    expect(internal.getAttribute("rel")).toBe("help");
    expect(internal.textContent).not.toContain("new tab");
    for (const a of [script, tabbed, data, blank, spaced]) expect(a.hasAttribute("href")).toBe(false);
    expect(spaced.getAttribute("target")).toBe("_blank");
    expect(spaced.getAttribute("rel")).toBe("noopener noreferrer");
    expect(spaced.textContent).toContain("(opens in a new tab)");
    expect(badTarget.hasAttribute("target")).toBe(false);
    expect(badTarget.hasAttribute("rel")).toBe(false);
  });
});

describe("Trace layout", () => {
  it("descriptions shrink and break instead of holding their longest word, and triggers and links keep a 24px hit area", () => {
    useStyles("packages/core/src/components/ai/Trace.css");
    const { container } = mount(() => (
      <Trace>
        <TraceLine><TraceIcon>i</TraceIcon><TraceTitle>Searched</TraceTitle><TraceDescription>Supercalifragilisticexpialidocious</TraceDescription></TraceLine>
        <TraceCollapsible><TraceCollapsibleTrigger><TraceLine><TraceTitle>Ran</TraceTitle></TraceLine></TraceCollapsibleTrigger><TraceCollapsibleContent>Out</TraceCollapsibleContent></TraceCollapsible>
        <TraceLink href="/a"><TraceLine><TraceTitle>Help</TraceTitle></TraceLine></TraceLink>
      </Trace>
    ));
    const desc = getComputedStyle(container.querySelector(".ds-trace__description")!);
    expect(desc.flexShrink).toBe("1"); // not flex: none, so a long description gives up width
    expect(desc.minWidth).toBe("0px");
    expect(desc.overflowWrap).toBe("anywhere");
    for (const el of [container.querySelector(".ds-trace__trigger")!, container.querySelector(".ds-trace__link")!]) {
      expect(getComputedStyle(el).minHeight).toBe("24px");
      expect(getComputedStyle(el).minWidth).toBe("0px");
    }
    expect(getComputedStyle(container.querySelector(".ds-trace__line")!).flexWrap).toBe("wrap"); // the description drops to its own line instead of pushing the row past the host
    expect(getComputedStyle(container.querySelector(".ds-trace__title")!).flexGrow).toBe("1");
    expect(getComputedStyle(container.firstElementChild!).minWidth).toBe("0px");
    expect(getComputedStyle(container.firstElementChild!).maxWidth).toBe("100%");
  });
});
