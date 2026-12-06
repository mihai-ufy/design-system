import { describe, it, expect, vi } from "vitest";
import type { JSX } from "@solidjs/web";
import { mount, settle } from "./helpers";
import { Checkpoint, CheckpointIcon, CheckpointLabel, CheckpointTrigger, type CheckpointProps } from "../src/components/ai/Checkpoint";

const attrs = (e: Element) => Object.fromEntries([...e.attributes].map((a) => [a.name, a.value]));
const tooltip = () => document.querySelector("[role=tooltip]");
/** The icon slot's only child: tag, data-icon, aria-hidden and id. */
const iconOf = (slot: Element) => [slot.children.length, ...[slot.firstElementChild!].flatMap((i) => [i.tagName.toLowerCase(), i.getAttribute("data-icon"), i.getAttribute("aria-hidden"), i.id])];

describe("Checkpoint", () => {
  it.each([
    ["defaults: a bookmark icon hidden from screen readers", {}, undefined, { class: "ds-checkpoint" }, [1, "svg", "bookmark", "true", ""]],
    [
      "active, class, forwarded attributes and a custom icon",
      { active: true, class: "x", id: "cp", "aria-label": "Checkpoint 10:02", "data-x": "1" },
      () => <b id="c">!</b>,
      { class: "ds-checkpoint ds-checkpoint--active x", id: "cp", "aria-label": "Checkpoint 10:02", "data-x": "1" },
      [1, "b", null, null, "c"],
    ],
  ] as [string, CheckpointProps, (() => JSX.Element) | undefined, Record<string, string>, unknown[]][])(
    "%s: a div with no role (a separator would hide the trigger) and only the expected attributes; the parts in order, then a decorative rule",
    (_, props, icon, rootAttrs, iconLook) => {
      const { container } = mount(() => (
        <Checkpoint {...props}>
          <CheckpointIcon>{icon?.()}</CheckpointIcon>
          <CheckpointLabel>Saved</CheckpointLabel>
          <CheckpointTrigger>Restore</CheckpointTrigger>
        </Checkpoint>
      ));
      const root = container.firstElementChild!;
      expect(attrs(root)).toEqual(rootAttrs);
      expect([...root.children].map((e) => e.getAttribute("class"))).toEqual([
        "ds-checkpoint__icon", "ds-checkpoint__label", "ds-btn ds-btn--ghost ds-btn--sm ds-btn--square", "ds-checkpoint__rule",
      ]);
      const [iconEl, label, , rule] = root.children;
      expect(iconOf(iconEl)).toEqual(iconLook);
      expect([label.textContent, attrs(rule)]).toEqual(["Saved", { class: "ds-checkpoint__rule", "aria-hidden": "true" }]);
    },
  );

  it("CheckpointTrigger: a small ghost Button (Button props and attributes reach the <button>) that calls onClick on a press, not while aria-disabled; a tooltip opens at once on keyboard focus and after 300 ms on hover, and describes the button", async () => {
    const [fn, fnInert] = [vi.fn(), vi.fn()];
    const { container, user } = mount(() => (
      <Checkpoint>
        <CheckpointTrigger tooltip="Restore checkpoint" aria-label="Restore checkpoint from 10:02" onClick={fn}>Restore</CheckpointTrigger>
        <CheckpointTrigger variant="secondary" size="md" class="mine">Restore</CheckpointTrigger>
        <CheckpointTrigger aria-disabled="true" onClick={fnInert}>Restored</CheckpointTrigger>
      </Checkpoint>
    ));
    const [a, b, c] = Array.from(container.querySelectorAll("button"));
    expect([a, b, c].map(attrs)).toEqual([
      { type: "button", "aria-label": "Restore checkpoint from 10:02", class: "ds-btn ds-btn--ghost ds-btn--sm ds-btn--square" },
      { type: "button", class: "ds-btn ds-btn--secondary ds-btn--md ds-btn--square mine" },
      { type: "button", "aria-disabled": "true", class: "ds-btn ds-btn--ghost ds-btn--sm ds-btn--square" },
    ]);
    // Only the trigger with a tooltip is wrapped (in the Tooltip's trigger span).
    expect([a, b, c].map((x) => x.parentElement!.getAttribute("class"))).toEqual(["ds-tooltip-trigger", "ds-checkpoint", "ds-checkpoint"]);

    await user.hover(a); await settle();
    expect(tooltip()).toBeNull();
    await new Promise((r) => setTimeout(r, 350)); await settle();
    expect(tooltip()!.textContent).toBe("Restore checkpoint");
    await user.unhover(a); await settle();
    await new Promise((r) => setTimeout(r, 350)); await settle();
    expect(tooltip()).toBeNull();

    await user.tab(); await settle();
    expect(document.activeElement).toBe(a);
    expect([tooltip()!.textContent, a.getAttribute("aria-describedby")]).toEqual(["Restore checkpoint", tooltip()!.id]);

    await user.click(a); await user.click(b); await user.click(c); await settle();
    expect([fn.mock.calls.length, fnInert.mock.calls.length]).toEqual([1, 0]);
  });
});
