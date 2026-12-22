import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Plan, type PlanProps, type PlanStep } from "../packages/core/src/components/ai/Plan";

const steps: PlanStep[] = [
  { id: "a", title: "Research", status: "done" },
  { id: "b", title: "Draft", status: "active", detail: "Writing the draft" },
  { id: "c", title: "Ship", status: "pending" },
];

describe("Plan", () => {
  it("read-only plan: progress, streaming spinner, ordered steps, active step marker, no toggle buttons; step detail expands, the header toggle collapses", async () => {
    const onOpenChange = vi.fn();
    const { container, user, settle } = mount(() => (
      <Plan title="Plan" steps={steps} streaming actions={<button>Go</button>} onOpenChange={onOpenChange} />
    ));
    expect(container.querySelector(".ds-plan__title")!.textContent).toContain("1/3");
    expect(container.querySelector(".ds-plan__title [role=status]")!.getAttribute("aria-label")).toBe("Drafting plan");
    expect(container.querySelector("[role=progressbar]")!.getAttribute("aria-valuenow")).toBe("1");
    expect(container.querySelectorAll("ol.ds-plan__steps > li").length).toBe(3);
    expect(container.querySelector("li[aria-current=step]")!.textContent).toContain("Draft");
    expect(container.querySelector(".ds-plan__check")).toBeNull();
    expect(container.textContent).not.toContain("Writing the draft");
    await user.click(container.querySelector(".ds-plan__step-trigger")!);
    await settle();
    expect(container.textContent).toContain("Writing the draft");
    await user.click(container.querySelector(".ds-plan__toggle")!);
    await settle();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(container.querySelector(".ds-plan__steps")).toBeNull();
  });

  it("toggle buttons report done state, and are absent for the active step", async () => {
    const onToggle = vi.fn();
    const { container, user } = mount(() => <Plan title="Plan" steps={steps} onStepToggle={onToggle} />);
    const checks = container.querySelectorAll<HTMLButtonElement>(".ds-plan__check");
    expect(checks.length).toBe(2);
    expect(checks[0].getAttribute("aria-pressed")).toBe("true");
    await user.click(checks[0]);
    expect(onToggle).toHaveBeenCalledWith("a", false);
    await user.click(checks[1]);
    expect(onToggle).toHaveBeenCalledWith("c", true);
  });

  it.each([
    { name: "non-array steps read as none (no crash, no success progress)", props: { steps: undefined } as unknown as PlanProps, lis: 0, badge: "0/0", now: "0", checks: 0, success: false },
    { name: "a string steps is not walked by character", props: { steps: "ab" } as unknown as PlanProps, lis: 0, badge: "0/0", now: "0", checks: 0, success: false },
    { name: "null entries drop out", props: { steps: [null, steps[0], null] } as unknown as PlanProps, lis: 1, badge: "1/1", now: "1", checks: 0, success: true },
    { name: "duplicate ids keep the first", props: { steps: [{ id: "a", title: "First", status: "done" }, { id: "a", title: "Second", status: "pending" }] }, lis: 1, badge: "1/1", now: "1", checks: 0, success: true },
    { name: "blank ids and blank titles drop out, an unknown status reads as pending", props: { steps: [{ id: "  ", title: "No id", status: "done" }, { id: "b", title: "   ", status: "done" }, { id: "c", title: "Bogus", status: "bogus" as PlanStep["status"] }] }, lis: 1, badge: "0/1", now: "0", checks: 0, success: false },
    { name: "a blank detail draws no step trigger", props: { steps: [{ id: "a", title: "A", status: "pending", detail: "   " }] }, lis: 1, badge: "0/1", now: "0", checks: 0, success: false, triggers: 0 },
    { name: "a non-function onStepToggle draws no check buttons", props: { steps, onStepToggle: "yes" } as unknown as PlanProps, lis: 3, badge: "1/3", now: "1", checks: 0, success: false },
    { name: "streaming as a string draws no spinner", props: { steps, streaming: "false" } as unknown as PlanProps, lis: 3, badge: "1/3", now: "1", checks: 0, success: false, spinner: false },
    { name: "a non-string class draws no class", props: { steps, class: 123 } as unknown as PlanProps, lis: 3, badge: "1/3", now: "1", checks: 0, success: false, classOk: true },
    { name: "blank title, description and actions draw no parts", props: { steps: [], title: "   ", description: "  ", actions: "  " } as unknown as PlanProps, lis: 0, badge: "0/0", now: "0", checks: 0, success: false, desc: false, footer: false },
  ])("degenerate: $name", ({ props, lis, badge, now, checks, success, triggers, spinner, classOk, desc, footer }) => {
    const { container } = mount(() => <Plan title="Plan" {...props} />);
    const root = container.querySelector(".ds-plan")!;
    expect(root.querySelectorAll("ol.ds-plan__steps > li").length).toBe(lis);
    expect(root.querySelector(".ds-plan__title")!.textContent).toContain(badge);
    expect(root.querySelector("[role=progressbar]")!.getAttribute("aria-valuenow")).toBe(now);
    expect(root.querySelectorAll(".ds-plan__check").length).toBe(checks);
    expect(root.querySelector(".ds-progress")!.classList.contains("ds-progress--success")).toBe(success);
    if (triggers !== undefined) expect(root.querySelectorAll(".ds-plan__step-trigger").length).toBe(triggers);
    if (spinner !== undefined) expect(root.querySelector(".ds-plan__title [role=status]")).toBe(spinner ? "x" : null);
    if (classOk !== undefined) expect(root.className).not.toContain("123");
    if (desc !== undefined) expect(root.querySelector(".ds-plan__desc")).toBe(desc ? "x" : null);
    if (footer !== undefined) expect(root.querySelector(".ds-plan__footer")).toBe(footer ? "x" : null);
  });

  it("narrow-host CSS: border-box root, title and footer wrap, long words break, check buttons keep a 24px hit area", () => {
    useStyles("packages/core/src/components/ai/Plan.css");
    const { container } = mount(() => <Plan title="Plan" steps={steps} onStepToggle={() => {}} />);
    const root = container.querySelector(".ds-plan") as HTMLElement;
    const title = container.querySelector(".ds-plan__title") as HTMLElement;
    const stepTitle = container.querySelector(".ds-plan__step-title") as HTMLElement;
    const check = container.querySelector(".ds-plan__check") as HTMLElement;
    const footer = container.querySelector(".ds-plan__footer");
    expect(getComputedStyle(root).boxSizing).toBe("border-box");
    expect(getComputedStyle(title).flexWrap).toBe("wrap");
    expect(getComputedStyle(stepTitle).overflowWrap).toBe("anywhere");
    expect([getComputedStyle(check).width, getComputedStyle(check).height]).toEqual(["24px", "24px"]);
    expect(footer).toBeNull(); // no actions: no footer to wrap
    const withActions = mount(() => <Plan title="Plan" steps={steps} actions={<button>Go</button>} />);
    expect(getComputedStyle(withActions.container.querySelector(".ds-plan__footer") as HTMLElement).flexWrap).toBe("wrap");
  });
});
