import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { EmptyState } from "../src/components/EmptyState";

describe("EmptyState", () => {
  it("renders the title as an h3, with no optional parts or extra class by default", () => {
    const { container } = mount(() => <EmptyState title="Nothing here" />);
    const h = container.querySelector("h3")!;
    expect(h.textContent).toBe("Nothing here");
    expect(h.classList.contains("ds-empty-state__title")).toBe(true);
    expect(container.querySelector(".ds-empty-state__icon")).toBeNull();
    expect(container.querySelector(".ds-empty-state__desc")).toBeNull();
    expect(container.querySelector(".ds-empty-state__action")).toBeNull();
    expect(container.querySelector(".ds-empty-state")!.className.trim()).toBe("ds-empty-state");
  });
  it("renders description, icon (aria-hidden), children and a clickable action", async () => {
    let n = 0;
    const { container, user } = mount(() => (
      <EmptyState title="t" description="desc" icon={<i data-testid="ic" />} action={<button onClick={() => n++}>Add</button>}>
        <span class="kid">extra</span>
      </EmptyState>
    ));
    expect(container.querySelector(".ds-empty-state__desc")!.textContent).toBe("desc");
    const icon = container.querySelector(".ds-empty-state__icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("i")).not.toBeNull();
    expect(container.querySelector(".kid")!.textContent).toBe("extra");
    const action = container.querySelector<HTMLButtonElement>(".ds-empty-state__action button")!;
    expect(action.textContent).toBe("Add");
    await user.click(action);
    expect(n).toBe(1);
  });
  it("merges class and attributes onto the root, without leaking its own props", () => {
    const { container } = mount(() => <EmptyState title="t" description="d" icon="i" action="a" class="x" data-a="1" />);
    const e = container.querySelector(".ds-empty-state")!;
    expect(e.classList.contains("x")).toBe(true);
    expect(e.getAttribute("data-a")).toBe("1");
    for (const a of ["title", "description", "icon", "action"]) expect(e.hasAttribute(a)).toBe(false);
  });
});
