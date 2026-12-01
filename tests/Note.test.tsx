import { describe, it, expect } from "vitest";
import { mount } from "./helpers";
import { Note } from "../src/components/Note";

const n = (c: HTMLElement) => c.querySelector(".ds-note")!;
describe("Note", () => {
  it("renders children", () => {
    const { container } = mount(() => <Note>Body text</Note>);
    expect(n(container).textContent).toBe("Body text");
  });
  it("default role note and neutral tone", () => {
    const { container } = mount(() => <Note>x</Note>);
    expect(n(container).getAttribute("role")).toBe("note");
    expect(n(container).className).toContain("ds-note--neutral");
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
    expect(mount(() => <Note>x</Note>).container.querySelector(".ds-note")!.className.trim()).toBe("ds-note ds-note--neutral");
  });
});
