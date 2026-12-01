import { describe, it, expect, vi } from "vitest";
import { mount, settle } from "./helpers";
import {
  Trace, TraceLine, TraceIcon, TraceTitle, TraceDescription, TraceLink,
  TraceCollapsible, TraceCollapsibleTrigger, TraceCollapsibleContent,
} from "../src/components/ai/Trace";

describe("Trace", () => {
  it("renders a line as a non-interactive span with status", () => {
    const { container } = mount(() => (
      <Trace><TraceLine status="running"><TraceIcon>i</TraceIcon><TraceTitle>Running</TraceTitle><TraceDescription>1s</TraceDescription></TraceLine></Trace>
    ));
    const line = container.querySelector(".ds-trace__line")!;
    expect(line.tagName).toBe("SPAN");
    expect(line.getAttribute("data-status")).toBe("running");
    expect(line.getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector(".ds-trace__icon")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("button")).toBeNull();
  });
  it("done line has no status or aria-busy", () => {
    const { container } = mount(() => <Trace><TraceLine><TraceTitle>Done</TraceTitle></TraceLine></Trace>);
    const line = container.querySelector(".ds-trace__line")!;
    expect(line.hasAttribute("data-status")).toBe(false);
    expect(line.hasAttribute("aria-busy")).toBe(false);
  });
  it("collapsible toggles and reports changes", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => (
      <Trace><TraceCollapsible onOpenChange={fn}>
        <TraceCollapsibleTrigger><TraceLine><TraceTitle>Ran</TraceTitle></TraceLine></TraceCollapsibleTrigger>
        <TraceCollapsibleContent>Output</TraceCollapsibleContent>
      </TraceCollapsible></Trace>
    ));
    const t = container.querySelector<HTMLElement>(".ds-trace__trigger")!;
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.textContent).not.toContain("Output");
    await user.click(t); await settle();
    expect(fn).toHaveBeenCalledWith(true);
    expect(container.textContent).toContain("Output");
  });
  it("defaultOpen starts expanded", () => {
    const { container } = mount(() => (
      <Trace><TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger><TraceLine><TraceTitle>Ran</TraceTitle></TraceLine></TraceCollapsibleTrigger>
        <TraceCollapsibleContent>Output</TraceCollapsibleContent>
      </TraceCollapsible></Trace>
    ));
    expect(container.textContent).toContain("Output");
  });
  it("keepMounted keeps content in the DOM while closed", () => {
    const { container } = mount(() => (
      <Trace><TraceCollapsible>
        <TraceCollapsibleTrigger><TraceLine><TraceTitle>Ran</TraceTitle></TraceLine></TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>Output</TraceCollapsibleContent>
      </TraceCollapsible></Trace>
    ));
    const c = container.querySelector<HTMLElement>(".ds-trace__content")!;
    expect(c.textContent).toBe("Output");
    expect(c.hidden).toBe(true);
  });
  it("external link announces new tab and is safe", () => {
    const { container } = mount(() => (
      <Trace><TraceLink href="https://x.dev" target="_blank"><TraceLine><TraceTitle>Docs</TraceTitle></TraceLine></TraceLink></Trace>
    ));
    const a = container.querySelector("a")!;
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.textContent).toContain("(opens in a new tab)");
  });
  it("internal link has no new-tab text", () => {
    const { container } = mount(() => <Trace><TraceLink href="/a"><TraceLine><TraceTitle>Docs</TraceTitle></TraceLine></TraceLink></Trace>);
    expect(container.textContent).not.toContain("new tab");
  });
});
