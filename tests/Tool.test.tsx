import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Tool, ToolHeader, ToolContent, ToolInput, ToolOutput, ToolStatus, type ToolOutputProps, type ToolState } from "../packages/core/src/components/ai/Tool";

const trigger = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-tool__trigger")!;
const titles = (c: HTMLElement) => [...c.querySelectorAll(".ds-codeblock__title")].map((t) => t.textContent);

describe("Tool", () => {
  it.each([
    { name: "web_search", detail: undefined, duration: "1.2s", defaultOpen: undefined, callback: true, text: "web_searchCompleted1.2s" },
    { name: "bash", detail: "ls -la src", duration: undefined, defaultOpen: undefined, callback: false, text: "bashls -la srcCompleted" },
    { name: "read_file", detail: "src/a.ts", duration: "48ms", defaultOpen: true, callback: true, text: "read_filesrc/a.tsCompleted48ms" },
  ])("the header shows the name, what the call does (full text as a tooltip), status and duration; closed unless defaultOpen, a press toggles the parameters ($name)", async ({ name, detail, duration, defaultOpen, callback, text }) => {
    const onOpenChange = callback ? vi.fn() : undefined;
    const { container, user, settle } = mount(() => (
      <Tool onOpenChange={onOpenChange} defaultOpen={defaultOpen} class="x">
        <ToolHeader name={name} detail={detail} state="output-available" duration={duration} />
        <ToolContent><ToolInput input={{ q: "solid" }} /></ToolContent>
      </Tool>
    ));
    const t = trigger(container);
    expect(container.firstElementChild!.getAttribute("class")).toBe("ds-tool x");
    expect(t.textContent).toBe(text);
    // The wrench and the chevron are decorative: the button's name is the text.
    expect([...t.querySelectorAll("svg")].map((s) => s.getAttribute("aria-hidden"))).toEqual(["true", "true"]);
    const d = container.querySelector(".ds-tool__detail");
    if (detail) {
      expect([d!.textContent, d!.getAttribute("title")]).toEqual([detail, detail]);
      expect(container.querySelector(".ds-tool__name")!.nextElementSibling).toBe(d);
    } else expect(d).toBeNull();
    const expectOpen = (open: boolean) => {
      expect(t.getAttribute("aria-expanded")).toBe(String(open));
      expect(container.querySelector(".ds-tool__heading")?.textContent ?? null).toBe(open ? "Parameters" : null);
      expect(container.querySelector("pre")?.textContent ?? null).toBe(open ? '{\n  "q": "solid"\n}\n' : null);
    };
    const initial = !!defaultOpen;
    expectOpen(initial);
    await user.click(t); await settle();
    expectOpen(!initial);
    if (onOpenChange) expect(onOpenChange.mock.calls).toEqual([[!initial]]);
    await user.click(t); await settle();
    expectOpen(initial);
    if (onOpenChange) expect(onOpenChange.mock.calls).toEqual([[!initial], [initial]]);
  });

  it.each([
    ["input-streaming", "Pending", "neutral"],
    ["input-available", "Running", "info"],
    ["approval-requested", "Awaiting approval", "warning"],
    ["output-available", "Completed", "success"],
    ["output-error", "Error", "danger"],
    ["output-denied", "Denied", "danger"],
    ["interrupted", "Interrupted", "neutral"],
    ["bogus" as ToolState, "Unknown", "neutral"],
  ] as [ToolState, string, string][])("ToolStatus %s says %s in the %s tone; only a running call spins", (state, label, tone) => {
    const { container } = mount(() => <ToolStatus state={state} />);
    const badge = container.firstElementChild!;
    expect(badge.getAttribute("class")).toBe(`ds-badge ds-badge--${tone} ds-badge--sm ds-tool__status`);
    expect(badge.getAttribute("data-state")).toBe(state);
    expect(container.textContent).toBe(label);
    expect(container.querySelector("[role=status]")?.getAttribute("aria-label") ?? null).toBe(state === "input-available" ? "Running" : null);
  });

  const circular: Record<string, unknown> = {};
  circular.self = circular;
  it.each<{ what: string; props: ToolOutputProps; heading: string | null; title?: string; code?: string; alert?: string }>([
    { what: "structured output is labelled json", props: { output: { ok: true } }, heading: "Result", title: "json", code: '{\n  "ok": true\n}\n' },
    { what: "a string is shown as is, labelled text", props: { output: "total 0" }, heading: "Result", title: "text", code: "total 0\n" },
    { what: "a language prop overrides the label", props: { output: "const a = 1;", language: "ts" }, heading: "Result", title: "ts", code: "const a = 1;\n" },
    { what: "a falsy output is still a result", props: { output: 0 }, heading: "Result", title: "json", code: "0\n" },
    { what: "an error replaces the output", props: { output: "x", errorText: "Boom" }, heading: "Error", alert: "Boom" },
    { what: "an error alone", props: { errorText: "Boom" }, heading: "Error", alert: "Boom" },
    { what: "a blank errorText reads as no error", props: { output: "x", errorText: "   " }, heading: "Result", title: "text", code: "x\n" },
    { what: "a blank language reads as the default", props: { output: { a: 1 }, language: "  " }, heading: "Result", title: "json", code: '{\n  "a": 1\n}\n' },
    { what: "an unserializable output draws nothing", props: { output: () => 1 }, heading: null },
    { what: "nothing without output or error", props: {}, heading: null },
    { what: "a circular output prints [Circular] instead of throwing", props: { output: circular }, heading: "Result", title: "json", code: '{\n  "self": "[Circular]"\n}\n' },
    { what: "a BigInt output prints instead of throwing", props: { output: { n: 10n } }, heading: "Result", title: "json", code: '{\n  "n": 10\n}\n' },
  ])("ToolOutput: $what", ({ props, heading, title, code, alert }) => {
    const { container } = mount(() => <ToolOutput {...props} />);
    expect(container.querySelector(".ds-tool__heading")?.textContent ?? null).toBe(heading);
    expect(titles(container)).toEqual(title ? [title] : []);
    expect(container.querySelector("pre")?.textContent ?? null).toBe(code ?? null);
    expect(container.querySelector("[role=alert]")?.textContent ?? null).toBe(alert ?? null);
    expect(container.innerHTML === "").toBe(heading === null);
  });
});

describe("ToolInput", () => {
  const circular: Record<string, unknown> = {};
  circular.self = circular;
  it.each<{ what: string; input: unknown; code?: string }>([
    { what: "a circular input prints [Circular] instead of throwing", input: circular, code: '{\n  "self": "[Circular]"\n}\n' },
    { what: "a BigInt input prints instead of throwing", input: { n: 10n }, code: '{\n  "n": 10\n}\n' },
    { what: "an undefined input draws nothing", input: undefined },
    { what: "an unserializable input draws nothing", input: () => 1 },
  ])("ToolInput: $what", ({ input, code }) => {
    const { container } = mount(() => <ToolInput input={input} />);
    expect(container.querySelector(".ds-tool__heading")?.textContent ?? null).toBe(code ? "Parameters" : null);
    expect(container.querySelector("pre")?.textContent ?? null).toBe(code ?? null);
    expect(container.innerHTML === "").toBe(!code);
  });

  // One table for degenerate header/root props: blank or non-string text draws nothing, finite numbers coerce,
  // and only boolean open/defaultOpen and a function onOpenChange count.
  it.each<{ what: string; header: Partial<{ name: unknown; detail: unknown; duration: unknown }>; name: string | null; detail: string | null; duration: string | null }>([
    { what: "a blank name draws no name span", header: { name: "  ", detail: "ls", duration: "1s" }, name: null, detail: "ls", duration: "1s" },
    { what: "a finite numeric name coerces", header: { name: 42, detail: undefined, duration: undefined }, name: "42", detail: null, duration: null },
    { what: "non-string detail and duration draw nothing", header: { name: "bash", detail: {}, duration: null }, name: "bash", detail: null, duration: null },
    { what: "blank detail and duration draw nothing", header: { name: "bash", detail: " ", duration: " " }, name: "bash", detail: null, duration: null },
  ])("degenerate header: $what", async ({ header, name, detail, duration }) => {
    const { container } = mount(() => (
      <Tool><ToolHeader name={header.name as string} detail={header.detail as string} state="output-available" duration={header.duration as string} /><ToolContent /></Tool>
    ));
    expect(container.querySelector(".ds-tool__name")?.textContent ?? null).toBe(name);
    expect(container.querySelector(".ds-tool__detail")?.textContent ?? null).toBe(detail);
    expect(container.querySelector(".ds-tool__duration")?.textContent ?? null).toBe(duration);
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
  });

  it("string open/defaultOpen, a non-function onOpenChange and a non-string class sanitize", async () => {
    const { container, user, settle } = mount(() => (
      <Tool open={"false" as any} defaultOpen={"true" as any} onOpenChange={"nope" as any} class={123 as any}>
        <ToolHeader name="bash" state="output-available" /><ToolContent />
      </Tool>
    ));
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    expect(container.firstElementChild!.getAttribute("class")).toBe("ds-tool");
    await user.click(trigger(container)); await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
  });

  it("the header wraps with a usable basis instead of crushing name/detail or overflowing", () => {
    useStyles("packages/core/src/components/ai/Tool.css");
    const { container } = mount(() => (
      <Tool><ToolHeader name="read_file" detail="src/index.ts" state="approval-requested" duration="1.2s" /><ToolContent /></Tool>
    ));
    expect(getComputedStyle(container.querySelector(".ds-tool")!).boxSizing).toBe("border-box");
    expect(getComputedStyle(container.querySelector(".ds-tool")!).maxWidth).toBe("100%");
    const t = getComputedStyle(trigger(container));
    expect(t.flexWrap).toBe("wrap");
    expect(t.boxSizing).toBe("border-box");
    // jsdom resolves ch against the font size; both keep a usable (non-auto) basis, detail wider than name.
    const basis = (sel: string) => parseFloat(getComputedStyle(container.querySelector(sel)!).flexBasis);
    expect(basis(".ds-tool__name")).toBeGreaterThan(0);
    expect(basis(".ds-tool__detail")).toBeGreaterThan(basis(".ds-tool__name"));
    expect(getComputedStyle(container.querySelector(".ds-tool__status")!).flexShrink).toBe("1");
  });
});
