import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import {
  Trace, TraceLine, TraceIcon, TraceTitle, TraceDescription, TraceLink,
  TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent,
} from "../src/components/ai/Trace";

describe("Trace", () => {
  it("lines are non-interactive spans: running sets data-status and aria-busy, done sets neither; attributes pass through", () => {
    const { container } = mount(() => (
      <Trace class="t" id="list">
        <TraceLine status="running" class="l" data-a="1"><TraceIcon>i</TraceIcon><TraceTitle>Running</TraceTitle><TraceDescription>1s</TraceDescription></TraceLine>
        <TraceLine><TraceTitle>Done</TraceTitle></TraceLine>
      </Trace>
    ));
    const root = container.firstElementChild!;
    expect(root.className).toBe("ds-trace t");
    expect(root.id).toBe("list");
    const [running, done] = container.querySelectorAll(".ds-trace__line");
    expect(running.tagName).toBe("SPAN");
    expect(running.className).toBe("ds-trace__line l");
    expect(running.getAttribute("data-a")).toBe("1");
    expect(running.getAttribute("data-status")).toBe("running");
    expect(running.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector(".ds-trace__icon")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("button")).toBeNull();
    expect(done.hasAttribute("data-status")).toBe(false);
    expect(done.hasAttribute("aria-busy")).toBe(false);
  });
  it("collapsibles: closed by default and toggled by the trigger, defaultOpen starts expanded, keepMounted hides instead of unmounting", async () => {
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
      </Trace>
    ));
    const [t, , kt] = container.querySelectorAll<HTMLElement>(".ds-trace__trigger");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("Output");
    expect(container.textContent).toContain("Opened");
    const kept = [...container.querySelectorAll<HTMLElement>(".ds-trace__content")].find((c) => c.textContent === "Kept")!;
    expect(kept.hidden).toBe(true);
    await user.click(t); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(container.textContent).toContain("Output");
    // No onOpenChange on this one: the press must still open it.
    await user.click(kt); await settle();
    expect(kept.hidden).toBe(false);
  });
  it("links: target=_blank replaces rel with noopener noreferrer and announces the new tab; other links keep rel and add no text", () => {
    const { container } = mount(() => (
      <Trace>
        <TraceLink href="https://x.dev" target="_blank" rel="external"><TraceLine><TraceTitle>Docs</TraceTitle></TraceLine></TraceLink>
        <TraceLink href="/a" rel="help"><TraceLine><TraceTitle>Help</TraceTitle></TraceLine></TraceLink>
      </Trace>
    ));
    const [external, internal] = container.querySelectorAll("a");
    expect(external.getAttribute("rel")).toBe("noopener noreferrer");
    expect(external.textContent).toContain("(opens in a new tab)");
    expect(internal.getAttribute("rel")).toBe("help");
    expect(internal.textContent).not.toContain("new tab");
  });
});
