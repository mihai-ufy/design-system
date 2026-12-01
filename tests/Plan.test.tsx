import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Plan, type PlanStep } from "../src/components/ai/Plan";

const steps: PlanStep[] = [
  { id: "a", title: "Research", status: "done" },
  { id: "b", title: "Draft", status: "active", detail: "Writing the draft" },
  { id: "c", title: "Ship", status: "pending" },
];

describe("Plan", () => {
  it("shows progress, ordered steps and active step marker", () => {
    const { container } = mount(() => <Plan title="Plan" steps={steps} />);
    expect(container.querySelector(".ds-plan__title")!.textContent).toContain("1/3");
    expect(container.querySelector("[role=progressbar]")!.getAttribute("aria-valuenow")).toBe("1");
    expect(container.querySelectorAll("ol li").length).toBe(3);
    expect(container.querySelector("li[aria-current=step]")!.textContent).toContain("Draft");
  });
  it("toggle buttons report done state, and are absent for active steps or read-only plans", async () => {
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
  it("read-only plan has no toggle buttons", () => {
    const { container } = mount(() => <Plan title="Plan" steps={steps} />);
    expect(container.querySelector(".ds-plan__check")).toBeNull();
  });
  it("collapses via the header toggle and reports open changes", async () => {
    const onOpenChange = vi.fn();
    const { container, user, settle } = mount(() => <Plan title="Plan" steps={steps} actions={<button>Go</button>} onOpenChange={onOpenChange} />);
    expect(container.querySelector(".ds-plan__steps")).not.toBeNull();
    await user.click(container.querySelector(".ds-plan__toggle")!);
    await settle();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(container.querySelector(".ds-plan__steps")).toBeNull();
  });
  it("step detail expands from its trigger", async () => {
    const { container, user, settle } = mount(() => <Plan title="Plan" steps={steps} />);
    expect(container.textContent).not.toContain("Writing the draft");
    await user.click(container.querySelector(".ds-plan__step-trigger")!);
    await settle();
    expect(container.textContent).toContain("Writing the draft");
  });
});
