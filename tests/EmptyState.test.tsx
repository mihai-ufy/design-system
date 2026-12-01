import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { EmptyState } from "../src/components/EmptyState";

describe("EmptyState", () => {
  it("renders title as heading", () => {
    const { container } = mount(() => <EmptyState title="Nothing here" />);
    const h = container.querySelector("h3")!;
    expect(h.textContent).toBe("Nothing here");
    expect(h.classList.contains("ds-empty-state__title")).toBe(true);
  });
  it("optional parts absent by default", () => {
    const { container } = mount(() => <EmptyState title="t" />);
    expect(container.querySelector(".ds-empty-state__icon")).toBeNull();
    expect(container.querySelector(".ds-empty-state__desc")).toBeNull();
    expect(container.querySelector(".ds-empty-state__action")).toBeNull();
  });
  it("renders description, icon (aria-hidden), children and action", () => {
    const { container } = mount(() => (
      <EmptyState title="t" description="desc" icon={<i data-testid="ic" />} action={<button>Add</button>}>
        <span class="kid">extra</span>
      </EmptyState>
    ));
    expect(container.querySelector(".ds-empty-state__desc")!.textContent).toBe("desc");
    const icon = container.querySelector(".ds-empty-state__icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("i")).not.toBeNull();
    expect(container.querySelector(".kid")!.textContent).toBe("extra");
    expect(container.querySelector(".ds-empty-state__action button")!.textContent).toBe("Add");
  });
  it("action is clickable", async () => {
    let n = 0;
    const { container, user } = mount(() => <EmptyState title="t" action={<button onClick={() => n++}>Go</button>} />);
    await user.click(container.querySelector("button")!);
    expect(n).toBe(1);
  });
  it("merges class and attributes", () => {
    const { container } = mount(() => <EmptyState title="t" class="x" data-a="1" />);
    const e = container.querySelector(".ds-empty-state")!;
    expect(e.classList.contains("x")).toBe(true);
    expect(e.getAttribute("data-a")).toBe("1");
  });
  it("exact class, omitted props not leaked", () => {
    const { container } = mount(() => <EmptyState title="t" description="d" icon="i" action="a" />);
    const e = container.querySelector(".ds-empty-state")!;
    expect(e.className.trim()).toBe("ds-empty-state");
    for (const a of ["title", "description", "icon", "action"]) expect(e.hasAttribute(a)).toBe(false);
  });
});
