import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Subagent } from "../packages/core/src/components/ai/Subagent";

const tools = [
  { id: "1", name: "search", status: "completed" as const, input: { q: "x" }, output: "found" },
  { id: "2", name: "fetch", status: "error" as const, error: "timeout" },
  { id: "3", name: "noop", status: "running" as const },
];

describe("Subagent", () => {
  it("summarises status, tool-call count and duration in a closed trigger", () => {
    const { container } = mount(() => <Subagent name="researcher" status="running" tools={tools} duration={4} />);
    const t = container.querySelector(".ds-subagent__trigger")!;
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(t.textContent).toContain("researcher");
    expect(t.textContent).toContain("Running");
    expect(t.textContent).toContain("3 tool calls · 4s");
  });
  it("opens to show task, tools and result; tool detail expands separately", async () => {
    const { container, user, settle } = mount(() => <Subagent name="r" task="Find it" tools={tools} result="All good" defaultOpen />);
    expect(container.textContent).toContain("Find it");
    expect(container.textContent).toContain("All good");
    expect(container.querySelectorAll(".ds-subagent__tool").length).toBe(3);
    expect(container.textContent).not.toContain("found");
    await user.click(container.querySelector(".ds-subagent__tool-trigger")!);
    await settle();
    expect(container.textContent).toContain("found");
  });
  it("tool input/output read left to right; errors follow their own text", async () => {
    const { container, user, settle } = mount(() => <Subagent name="r" tools={tools} defaultOpen />);
    const triggers = container.querySelectorAll<HTMLButtonElement>(".ds-subagent__tool-trigger");
    await user.click(triggers[0]); await user.click(triggers[1]);
    await settle();
    const pres = [...container.querySelectorAll("pre")];
    expect(pres.filter((p) => !p.classList.contains("ds-subagent__pre--error")).map((p) => p.getAttribute("dir"))).toEqual(["ltr", "ltr"]);
    expect(container.querySelector(".ds-subagent__pre--error")!.getAttribute("dir")).toBe("auto");
  });
  it("tools without detail are not expandable", () => {
    const { container } = mount(() => <Subagent name="r" tools={tools} defaultOpen />);
    const triggers = container.querySelectorAll<HTMLButtonElement>(".ds-subagent__tool-trigger");
    expect(triggers[2].disabled).toBe(true);
    expect(triggers[0].disabled).toBe(false);
  });
  it("shows error alert only when status is error", () => {
    const a = mount(() => <Subagent name="r" status="error" error="bad" defaultOpen />);
    expect(a.container.querySelector("[role=alert]")!.textContent).toBe("bad");
    const b = mount(() => <Subagent name="r" status="completed" error="bad" defaultOpen />);
    expect(b.container.querySelector("[role=alert]")).toBeNull();
  });
  it("sanitises degenerate props in one pass: unknown statuses, bad durations, blank names, tools and errors, circular values", async () => {
    // Unknown run/tool statuses read as completed instead of crashing the badge or claiming a failed tool.
    const a = mount(() => <Subagent name="  " status={"bogus" as never} duration={-3} defaultOpen task="   " result=" " error="  " />);
    expect(a.container.querySelector(".ds-subagent__name")!.textContent).toBe("Subagent");
    expect(a.container.textContent).toContain("Completed");
    expect(a.container.textContent).not.toContain("Task");
    expect(a.container.querySelector("[role=alert]")).toBeNull();
    // A non-array, null, nameless or blank-named tool draws nothing and is not counted; an unknown tool status reads as Done.
    const b = mount(() => <Subagent name="r" defaultOpen tools={[{ id: "1", name: "search", status: "weird" as never, output: "ok" }, null, { id: "2", name: " ", status: "completed" }, { id: "3", name: 42 as never, status: "completed" }] as never} />);
    expect(b.container.querySelectorAll(".ds-subagent__tool").length).toBe(1);
    expect(b.container.textContent).toContain("1 tool call");
    expect(b.container.textContent).not.toContain(" · ");
    // NaN / Infinity / string durations draw no meta; a circular input and a BigInt output do not crash the render.
    const circular: Record<string, unknown> = { q: "x" }; circular.self = circular;
    const c = mount(() => <Subagent name="r" defaultOpen duration={Number.NaN} tools={[{ id: "1", name: "fetch", status: "completed", input: circular, output: 10n as never }]} />);
    expect(c.container.querySelector(".ds-subagent__meta")!.textContent).toBe("1 tool call");
    await c.user.click(c.container.querySelector(".ds-subagent__tool-trigger")!);
    await c.settle();
    expect(c.container.textContent).toContain("[Circular]");
    expect(c.container.textContent).toContain("10");
    const d = mount(() => <Subagent name="r" duration={Infinity as never} />);
    expect(d.container.querySelector(".ds-subagent__meta")!.textContent).toBe("");
    const e = mount(() => <Subagent name="r" duration={"4" as never} />);
    expect(e.container.querySelector(".ds-subagent__meta")!.textContent).toBe("");
    // A non-function onOpenChange is ignored, not called.
    const f = mount(() => <Subagent name="r" onOpenChange={"yes" as never} />);
    await f.user.click(f.container.querySelector(".ds-subagent__trigger")!);
    expect(f.container.querySelector(".ds-subagent__trigger")!.getAttribute("aria-expanded")).toBe("true");
  });
  it("fits a narrow host: root is capped, long names and tool names break inside", () => {
    useStyles("packages/core/src/components/ai/Subagent.css");
    const { container } = mount(() => <Subagent name="researcher" defaultOpen tools={[{ id: "1", name: "web_search", status: "completed", output: "ok" }]} />);
    const root = getComputedStyle(container.querySelector(".ds-subagent")!);
    expect([root.boxSizing, root.minWidth, root.maxWidth]).toEqual(["border-box", "0px", "100%"]);
    expect(getComputedStyle(container.querySelector(".ds-subagent__name")!).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(container.querySelector(".ds-subagent__tool-name")!).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(container.querySelector(".ds-subagent__meta")!).flexShrink).toBe("0");
  });
  it("reports open changes", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Subagent name="r" onOpenChange={fn} />);
    await user.click(container.querySelector(".ds-subagent__trigger")!);
    expect(fn).toHaveBeenCalledWith(true);
  });
});
