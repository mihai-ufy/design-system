import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Note } from "../packages/core/src/components/Note";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { info } from "@neaguio/design-system-icons/glyphs";

const n = (c: HTMLElement) => c.querySelector(".ds-note")!;
describe("Note", () => {
  it("default role, neutral tone, exact class, and renders children", () => {
    const { container } = mount(() => <Note>Body text</Note>);
    expect(n(container).textContent).toBe("Body text");
    expect(n(container).getAttribute("role")).toBe("note");
    expect(n(container).className.trim()).toBe("ds-note ds-note--neutral");
  });
  it("danger uses alert role", () => {
    const { container } = mount(() => <Note tone="danger">x</Note>);
    expect(n(container).getAttribute("role")).toBe("alert");
    expect(n(container).classList.contains("ds-note--danger")).toBe(true);
  });
  it.each(["info", "success", "warning"] as const)("tone %s keeps note role", (t) => {
    const { container } = mount(() => <Note tone={t}>x</Note>);
    expect(n(container).getAttribute("role")).toBe("note");
    expect(n(container).classList.contains(`ds-note--${t}`)).toBe(true);
  });
  it.each(["purple", "Danger", "", " danger", 42, null] as const)("unknown tone %s reads as neutral with note role", (t) => {
    const { container } = mount(() => <Note tone={t as never}>x</Note>);
    expect(n(container).className.trim()).toBe("ds-note ds-note--neutral");
    expect(n(container).getAttribute("role")).toBe("note");
  });
  it.each([[ "", "info", "note"], ["   ", "info", "note"], [42, "info", "note"], ["", "danger", "alert"]] as const)("blank role %j on %s tone reads as %s", (role, tone, expected) => {
    const { container } = mount(() => <Note tone={tone} role={role as never}>x</Note>);
    expect(n(container).getAttribute("role")).toBe(expected);
  });
  it("explicit role overrides", () => {
    const { container } = mount(() => <Note tone="danger" role="status">x</Note>);
    expect(n(container).getAttribute("role")).toBe("status");
  });
  it("title and action render only when provided", () => {
    const a = mount(() => <Note>x</Note>).container;
    expect(a.querySelector(".ds-note__title")).toBeNull();
    expect(a.querySelector(".ds-note__action")).toBeNull();
    const b = mount(() => <Note title="Heads up" action={<button>Undo</button>}>x</Note>).container;
    expect(b.querySelector(".ds-note__title")!.textContent).toBe("Heads up");
    expect(b.querySelector(".ds-note__action button")!.textContent).toBe("Undo");
    // Blank title/action draw nothing, and a note with no usable title, action or children draws nothing at all.
    const blank = mount(() => <Note title="   " action="   ">x</Note>).container;
    expect(blank.querySelector(".ds-note__title")).toBeNull();
    expect(blank.querySelector(".ds-note__action")).toBeNull();
    expect(mount(() => <Note>   </Note>).container.querySelector(".ds-note")).toBeNull();
    expect(mount(() => <Note tone="danger" />).container.querySelector(".ds-note")).toBeNull();
  });
  it("action is interactive", async () => {
    let clicked = 0;
    const { container, user } = mount(() => <Note action={<button onClick={() => clicked++}>Go</button>}>x</Note>);
    await user.click(container.querySelector("button")!);
    expect(clicked).toBe(1);
  });
  it("merges class and attrs", () => {
    const { container } = mount(() => <Note class="m" id="nn">x</Note>);
    expect(n(container).classList.contains("m")).toBe(true);
    expect(n(container).id).toBe("nn");
  });
  it("exact class and omitted props are not leaked", () => {
    const { container } = mount(() => <Note tone="info" title="T" action={<b />}>x</Note>);
    expect(n(container).className.trim()).toBe("ds-note ds-note--info");
    expect(n(container).hasAttribute("tone")).toBe(false);
    expect(n(container).hasAttribute("title")).toBe(false);
    expect(n(container).hasAttribute("action")).toBe(false);
  });
  it("icon renders as a leading slot, blank or alone draws nothing, and the prop does not leak", () => {
    const { container } = mount(() => <Note tone="info" icon={<Icon name="info" fallback={info} size="sm" />}>Heads up</Note>);
    const icon = container.querySelector(".ds-note__icon")!;
    expect(icon).not.toBeNull();
    expect(icon.querySelector("svg")!.getAttribute("data-icon")).toBe("info");
    expect(container.querySelector(".ds-note")!.hasAttribute("icon")).toBe(false);
    expect(mount(() => <Note icon="   ">x</Note>).container.querySelector(".ds-note__icon")).toBeNull();
    // An icon with no title, action or body is not content on its own.
    expect(mount(() => <Note icon={<span>!</span>} />).container.querySelector(".ds-note")).toBeNull();
  });
  it("onClose renders a Dismiss button that calls it, alongside an action", async () => {
    let closed = 0;
    const { container, user } = mount(() => (
      <Note tone="warning" title="Check" action={<button>Undo</button>} onClose={() => closed++}>Close to the limit.</Note>
    ));
    const close = container.querySelector<HTMLButtonElement>(".ds-note__close")!;
    expect(close.type).toBe("button");
    expect(close.getAttribute("aria-label")).toBe("Dismiss");
    expect(container.querySelector(".ds-note")!.hasAttribute("onClose")).toBe(false);
    // The action stays before the dismiss button.
    expect(close.compareDocumentPosition(container.querySelector(".ds-note__action")!)).toBe(Node.DOCUMENT_POSITION_PRECEDING);
    await user.click(close);
    expect(closed).toBe(1);
  });
  it("non-function onClose draws no button, and a dismiss button alone draws no note", () => {
    for (const bad of ["yes", 1, true, null] as const) {
      expect(mount(() => <Note onClose={bad as never}>x</Note>).container.querySelector(".ds-note__close")).toBeNull();
    }
    expect(mount(() => <Note onClose={() => {}} />).container.querySelector(".ds-note")).toBeNull();
    expect(mount(() => <Note>x</Note>).container.querySelector(".ds-note__close")).toBeNull();
  });
});

describe("Note CSS", () => {
  it("is border-box, capped at its host, and wraps the action below the body instead of crushing it", () => {
    const css = readFileSync("packages/core/src/components/Note.css", "utf8");
    expect(css).toMatch(/\.ds-note \{[^}]*box-sizing: border-box[^}]*max-width: 100%[^}]*flex-wrap: wrap/);
    expect(css).toMatch(/\.ds-note__body \{[^}]*flex: 1 1 auto[^}]*min-width: 0/);
    expect(css).toMatch(/\.ds-note__action \{[^}]*flex: none[^}]*max-width: 100%/);
  });
  it("icon and dismiss button keep a shrinkable slot and a control-height hit area", () => {
    const css = readFileSync("packages/core/src/components/Note.css", "utf8");
    expect(css).toMatch(/\.ds-note__icon \{[^}]*flex: none[^}]*min-width: 0[^}]*color: var\(--ds-note-color\)/);
    expect(css).toMatch(/\.ds-note__close \{[^}]*flex: none[^}]*width: var\(--ds-control-height-sm\)[^}]*height: var\(--ds-control-height-sm\)/);
  });
});
