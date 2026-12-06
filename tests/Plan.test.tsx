import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Plan, type PlanStep } from "../src/components/ai/Plan";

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
});
