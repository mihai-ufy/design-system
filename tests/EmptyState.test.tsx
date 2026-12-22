import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { EmptyState } from "../packages/core/src/components/EmptyState";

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
    // A numeric title is content ("0"), unlike a blank string or a boolean (checked in the table below).
    expect(mount(() => <EmptyState title={0 as never} />).container.querySelector("h3")!.textContent).toBe("0");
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
    // Degenerate forwarded values draw nothing: a numeric class is not a class, array entries keep only
    // non-blank strings, and blank or non-string id/aria-*/role attributes are dropped (a valid one passes).
    expect(mount(() => <EmptyState title="t" class={123 as never} />).container.querySelector(".ds-empty-state")!.className.trim()).toBe("ds-empty-state");
    const cleaned = mount(() => <EmptyState title="t" class={["x", 123 as never, " ", ["y"]] as never} />).container.querySelector(".ds-empty-state")!;
    expect(cleaned.classList.contains("x")).toBe(true);
    expect(cleaned.classList.contains("y")).toBe(true);
    expect(cleaned.classList.contains("123")).toBe(false);
    for (const [props, attr, expected] of [
      [{ id: "  " }, "id", null], [{ id: 123 as never }, "id", null], [{ id: "keep" }, "id", "keep"],
      [{ "aria-label": "  " }, "aria-label", null], [{ "aria-label": 42 as never }, "aria-label", null], [{ "aria-label": "Name" }, "aria-label", "Name"],
      [{ "aria-labelledby": "" }, "aria-labelledby", null], [{ "aria-labelledby": "lbl" }, "aria-labelledby", "lbl"],
      [{ role: " " }, "role", null], [{ role: "status" }, "role", "status"],
    ] as const) {
      const el = mount(() => <EmptyState title="t" {...props} />).container.querySelector(".ds-empty-state")!;
      expect(el.getAttribute(attr), `${attr} for ${JSON.stringify(props)}`).toBe(expected);
    }
    // Long words break inside the state instead of spilling past a narrow host: the root and every item
    // give up width first (min-width: 0, max-width: 100%) and break unbreakable words. The description caps
    // at min(40ch, 100%) (its bare 40ch cap out-ranked the `> *` 100% cap and spilled at 128px) and the icon
    // box stays square by shrinking with the host.
    useStyles("packages/core/src/components/EmptyState.css");
    expect(getComputedStyle(e).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(e).minWidth).toBe("0px");
    expect(getComputedStyle(e).maxWidth).toBe("100%");
    expect(getComputedStyle(container.querySelector(".ds-empty-state__title")!).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(container.querySelector(".ds-empty-state__desc")!).overflowWrap).toBe("anywhere");
    // jsdom resolves ch against the initial font size, so pin the shape: a capped min(), not a bare 40ch.
    expect(getComputedStyle(container.querySelector(".ds-empty-state__desc")!).maxWidth).toMatch(/^min\(.+, 100%\)$/);
    const icon = container.querySelector(".ds-empty-state__icon")!;
    expect(getComputedStyle(icon).width).toBe("min(48px, 100%)");
    expect(getComputedStyle(icon).aspectRatio).toBe("1 / 1");
  });

  // Blank, boolean and null content draws nothing: no empty heading, icon box, description or action row.
  it.each([
    ["blank title", { title: "   " }, "h3"],
    ["blank description", { title: "t", description: "  " }, ".ds-empty-state__desc"],
    ["blank icon", { title: "t", icon: " " }, ".ds-empty-state__icon"],
    ["blank action", { title: "t", action: "" }, ".ds-empty-state__action"],
    ["false title", { title: false as never }, "h3"],
    ["null description", { title: "t", description: null as never }, ".ds-empty-state__desc"],
    ["false icon", { title: "t", icon: false as never }, ".ds-empty-state__icon"],
    ["false action", { title: "t", action: false as never }, ".ds-empty-state__action"],
    ["blank array description", { title: "t", description: [" "] as never }, ".ds-empty-state__desc"],
  ] as const)("%s draws nothing", (_name, props, selector) => {
    const { container } = mount(() => <EmptyState {...props} />);
    expect(container.querySelector(selector)).toBeNull();
  });
});
