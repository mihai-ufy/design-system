import { it, expect } from "vitest";
import { mount } from "./helpers";
import { StatusDot, type StatusDotProps } from "../packages/core/src/components/StatusDot";

const decorative = { "aria-hidden": "true", class: "ds-status-dot ds-status-dot--neutral" };

it.each<[StatusDotProps, Record<string, string>]>([
  [{}, decorative],
  [{ label: "Online" }, { role: "img", "aria-label": "Online", class: "ds-status-dot ds-status-dot--neutral" }],
  ...(["info", "success", "warning", "danger"] as const).map((tone): [StatusDotProps, Record<string, string>] => [{ tone }, { ...decorative, class: `ds-status-dot ds-status-dot--${tone}` }]),
  [{ pulse: true }, { ...decorative, class: "ds-status-dot ds-status-dot--neutral ds-status-dot--pulse" }],
  [{ tone: "success", pulse: true, label: "ok" }, { role: "img", "aria-label": "ok", class: "ds-status-dot ds-status-dot--success ds-status-dot--pulse" }],
  // class is merged, other span attributes are passed on, children are not rendered.
  [{ class: "q", "data-k": "1", id: "d", title: "Healthy", style: { margin: "2px" }, children: "kid" }, {
    ...decorative, class: "ds-status-dot ds-status-dot--neutral q", "data-k": "1", id: "d", title: "Healthy", style: "margin: 2px;",
  }],
  // label is the only way to name it: an own aria-label, role or aria-hidden is replaced.
  [{ "aria-label": "own", role: "status", "aria-hidden": "false" }, decorative],
  // Degenerate inputs never hide the dot or give it a blank name: an unknown tone reads as neutral
  // (no --ds-dot-color rule would leave it transparent) and a blank label reads as decorative.
  [{ tone: "bogus" as StatusDotProps["tone"] }, decorative],
  [{ tone: "SUCCESS" as StatusDotProps["tone"] }, decorative],
  [{ tone: "" as StatusDotProps["tone"] }, decorative],
  [{ label: "   " }, decorative],
  [{ label: "   ", tone: "warning" }, { ...decorative, class: "ds-status-dot ds-status-dot--warning" }],
  [{ label: "Up", "aria-hidden": "true" }, { role: "img", "aria-label": "Up", class: "ds-status-dot ds-status-dot--neutral" }],
])("renders %j as one empty span with exactly these attributes", (props, expected) => {
  const { container } = mount(() => <StatusDot {...props} />);
  const dot = container.firstElementChild!;
  expect([container.children.length, dot.tagName, dot.innerHTML]).toEqual([1, "SPAN", ""]);
  expect(Object.fromEntries([...dot.attributes].map((a) => [a.name, a.value]))).toEqual(expected);
});
