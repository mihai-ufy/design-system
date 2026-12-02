import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { getByRole } from "@testing-library/dom";
import { Textarea } from "../src/components/Textarea";

const ta = (c: HTMLElement) => c.querySelector("textarea")!;

describe("Textarea", () => {
  it("label associated; defaults", () => {
    const { container } = mount(() => <Textarea label="Bio" />);
    const t = ta(container);
    expect(container.querySelector("label")!.htmlFor).toBe(t.id);
    expect(t.rows).toBe(3);
    expect(t.className).toContain("ds-textarea__input--vertical");
    expect(t.hasAttribute("aria-invalid")).toBe(false);
    expect(t.hasAttribute("aria-describedby")).toBe(false);
    expect(container.querySelector(".ds-textarea__footer")).toBeNull();
    expect(t.value).toBe("");
  });
  it("its own props don't become textarea attributes", () => {
    const { container } = mount(() => <Textarea label="Bio" hint="h" error="e" resize="both" autoResize defaultValue="d" />);
    for (const a of ["label", "hint", "error", "resize", "autoresize", "defaultvalue"]) expect(ta(container).hasAttribute(a)).toBe(false);
  });
  it("can be named with aria-label instead of a visible label", () => {
    const { container } = mount(() => <Textarea aria-label="Notes" />);
    expect(getByRole(container, "textbox", { name: "Notes" })).toBe(ta(container));
    expect(container.querySelector("label")).toBeNull();
  });
  it("can be named with aria-labelledby instead of a visible label", () => {
    const { container } = mount(() => <><h2 id="t">Release notes</h2><Textarea aria-labelledby="t" /></>);
    expect(getByRole(container, "textbox", { name: "Release notes" })).toBe(ta(container));
    expect(container.querySelector("label")).toBeNull();
  });
  it("custom id/class/rows/placeholder", () => {
    const { container } = mount(() => <Textarea label="x" id="my" class="zz" rows={6} placeholder="p" />);
    expect(ta(container).id).toBe("my");
    expect(container.querySelector(".ds-textarea")!.className).toContain("zz");
    expect(ta(container).rows).toBe(6);
    expect(ta(container).placeholder).toBe("p");
  });
  it("resize variants", () => {
    for (const r of ["none", "both", "vertical"] as const) {
      const { container } = mount(() => <Textarea label="x" resize={r} />);
      expect(ta(container).className).toContain(`ds-textarea__input--${r}`);
    }
  });
  it("uncontrolled typing fires onChange with string", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Textarea label="x" onChange={fn} />);
    await user.type(ta(container), "hey");
    await settle();
    expect(ta(container).value).toBe("hey");
    expect(fn).toHaveBeenLastCalledWith("hey");
    expect(fn).toHaveBeenCalledTimes(3);
    await user.tab(); // the native change event on blur must not reach onChange
    expect(fn).toHaveBeenCalledTimes(3);
  });
  it("calls through multi-line input", async () => {
    const { container, user } = mount(() => <Textarea label="x" />);
    await user.type(ta(container), "a{Enter}b");
    expect(ta(container).value).toBe("a\nb");
  });
  it("defaultValue", () => {
    const { container } = mount(() => <Textarea label="x" defaultValue="hello" />);
    expect(ta(container).value).toBe("hello");
  });
  it("controlled value follows prop", async () => {
    const [v, setV] = createSignal("one");
    const { container } = mount(() => <Textarea label="x" value={v()} />);
    expect(ta(container).value).toBe("one");
    setV("two"); await settle();
    expect(ta(container).value).toBe("two");
  });
  it("hint and error linkage", () => {
    const { container } = mount(() => <Textarea label="x" hint="Hint" id="t" />);
    const h = container.querySelector(".ds-field__hint")!;
    expect(h.textContent).toBe("Hint");
    expect(h.id).toBe("t-desc");
    expect(ta(container).getAttribute("aria-describedby")).toBe("t-desc");
    const m = mount(() => <Textarea label="x" hint="Hint" error="Bad" id="u" />);
    const e = m.container.querySelector(".ds-field__error")!;
    expect(e.textContent).toBe("Bad");
    expect(m.container.querySelector(".ds-field__hint")).toBeNull();
    const t2 = m.container.querySelector("textarea")!;
    expect(t2.getAttribute("aria-invalid")).toBe("true");
    expect(t2.getAttribute("aria-describedby")).toBe("u-desc");
  });
  it("maxLength shows live counter and limits input", async () => {
    const { container, user } = mount(() => <Textarea label="x" maxLength={5} />);
    const counter = container.querySelector("[aria-live=polite]")!;
    expect(counter.textContent).toBe("0/5");
    expect(ta(container).maxLength).toBe(5);
    await user.type(ta(container), "abcdefgh");
    await settle();
    expect(ta(container).value).toBe("abcde");
    expect(counter.textContent).toBe("5/5");
  });
  it("counter reflects defaultValue length", () => {
    const { container } = mount(() => <Textarea label="x" maxLength={10} defaultValue="abc" />);
    expect(container.querySelector("[aria-live=polite]")!.textContent).toBe("3/10");
  });
  it("disabled and required passthrough", async () => {
    const { container, user } = mount(() => <Textarea label="x" disabled required />);
    expect(ta(container).disabled).toBe(true);
    expect(ta(container).required).toBe(true);
    await user.type(ta(container), "a");
    expect(ta(container).value).toBe("");
  });
  it("autoResize forces none resize and sets height from scrollHeight", async () => {
    const sh = vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockReturnValue(120);
    const { container, user } = mount(() => <Textarea label="x" autoResize resize="both" />);
    const t = ta(container);
    expect(t.className).toContain("ds-textarea__input--none");
    expect(t.style.height).toBe("120px");
    sh.mockReturnValue(200);
    await user.type(t, "a");
    expect(t.style.height).toBe("200px");
    sh.mockRestore();
  });
  it("without autoResize does not set height", async () => {
    const { container, user } = mount(() => <Textarea label="x" />);
    await user.type(ta(container), "a");
    expect(ta(container).style.height).toBe("");
  });
});

describe("Textarea onInput passthrough", () => {
  it("calls a user-supplied onInput", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <Textarea label="x" onInput={fn} />);
    await user.type(ta(container), "ab");
    await settle();
    expect(fn).toHaveBeenCalledTimes(2);
    expect(ta(container).value).toBe("ab");
  });
});
