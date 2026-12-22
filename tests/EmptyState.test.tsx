import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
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
    // Long words break inside the state instead of spilling past a narrow host: the root and every item
    // give up width first (min-width: 0, max-width: 100%) and break unbreakable words.
    useStyles("src/components/EmptyState.css");
    expect(getComputedStyle(e).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(e).minWidth).toBe("0px");
    expect(getComputedStyle(e).maxWidth).toBe("100%");
    expect(getComputedStyle(container.querySelector(".ds-empty-state__title")!).overflowWrap).toBe("anywhere");
  });

  // A blank string is not content: it draws no empty heading, icon box, description or action row.
  it.each([
    ["blank title", { title: "   " }, "h3"],
    ["blank description", { title: "t", description: "  " }, ".ds-empty-state__desc"],
    ["blank icon", { title: "t", icon: " " }, ".ds-empty-state__icon"],
    ["blank action", { title: "t", action: "" }, ".ds-empty-state__action"],
  ] as const)("%s draws nothing", (_name, props, selector) => {
    const { container } = mount(() => <EmptyState {...props} />);
    expect(container.querySelector(selector)).toBeNull();
  });
});
