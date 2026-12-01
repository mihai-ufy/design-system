import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Subagent } from "../src/components/ai/Subagent";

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
  it("reports open changes", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Subagent name="r" onOpenChange={fn} />);
    await user.click(container.querySelector(".ds-subagent__trigger")!);
    expect(fn).toHaveBeenCalledWith(true);
  });
});
