import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Badge } from "../packages/core/src/components/Badge";

const el = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-badge")!;
describe("Badge", () => {
  it("is a neutral md span by default; adds mono and class, forwards attributes but not its own props", () => {
    const { container } = mount(() => <Badge>New</Badge>);
    expect(el(container).tagName).toBe("SPAN");
    expect(el(container).textContent).toBe("New");
    expect(el(container).className).toBe("ds-badge ds-badge--neutral ds-badge--md");
    expect([...el(container).attributes].map((a) => a.name)).toEqual(["class"]);
    const o = mount(() => <Badge tone="info" size="sm" mono class="extra" data-id="7" title="t">x</Badge>);
    expect(el(o.container).className).toBe("ds-badge ds-badge--info ds-badge--sm ds-badge--mono extra");
    expect([...el(o.container).attributes].map((a) => a.name).sort()).toEqual(["class", "data-id", "title"]);
    expect(el(o.container).getAttribute("data-id")).toBe("7");
    expect(el(o.container).getAttribute("title")).toBe("t");
  });
  it.each([
    ["neutral", "lg"], ["info", "md"], ["success", "sm"], ["warning", "lg"], ["danger", "md"], ["solid", "sm"], ["outline", "lg"],
  ] as const)("tone %s, size %s", (t, s) => {
    const { container } = mount(() => <Badge tone={t} size={s}>x</Badge>);
    expect(el(container).className).toBe(`ds-badge ds-badge--${t} ds-badge--${s}`);
  });
});
