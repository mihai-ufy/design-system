import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Note } from "../packages/core/src/components/Note";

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
});

describe("Note CSS", () => {
  it("is border-box, capped at its host, and wraps the action below the body instead of crushing it", () => {
    const css = readFileSync("packages/core/src/components/Note.css", "utf8");
    expect(css).toMatch(/\.ds-note \{[^}]*box-sizing: border-box[^}]*max-width: 100%[^}]*flex-wrap: wrap/);
    expect(css).toMatch(/\.ds-note__body \{[^}]*flex: 1 1 auto[^}]*min-width: 0/);
    expect(css).toMatch(/\.ds-note__action \{[^}]*flex: none[^}]*max-width: 100%/);
  });
});
