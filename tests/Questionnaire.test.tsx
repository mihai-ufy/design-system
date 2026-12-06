import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { Questionnaire, type QuestionnaireItem } from "../src/components/ai/Questionnaire";

const items: QuestionnaireItem[] = [
  { name: "dir", prompt: "Direction?", required: true, choices: [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }], input: { label: "Other", placeholder: "Type" } },
  { name: "tags", prompt: "Tags?", multiple: true, choices: [{ value: "x", label: "X" }, { value: "y", label: "Y" }] },
];
const one: QuestionnaireItem[] = [{ name: "dir", prompt: "Direction?", choices: [{ value: "a", label: "Alpha" }], input: { label: "Other" } }];
const btn = (c: HTMLElement, t: string) => [...c.querySelectorAll("button")].find((b) => b.textContent === t)!;
const radios = (c: HTMLElement) => c.querySelectorAll<HTMLInputElement>("input[type=radio]");
const textField = (c: HTMLElement) => c.querySelector<HTMLInputElement>(".ds-questionnaire__input")!;
const legend = (c: HTMLElement) => c.querySelector("legend")!.textContent;

describe("Questionnaire", () => {
  it("walks the questions: progress, required validation, Skip, Previous (focus and answers kept), locking and Submit", async () => {
    const onSubmit = vi.fn();
    const onStepChange = vi.fn();
    const [busy, setBusy] = createSignal(false);
    const { container, user, settle } = mount(() => (
      <Questionnaire items={items} class="x" label="Setup" busy={busy()} onSubmit={onSubmit} onStepChange={onStepChange} />
    ));
    const form = container.querySelector("form")!;
    expect(form.classList.contains("x")).toBe(true);
    expect(form.getAttribute("aria-label")).toBe("Setup");
    expect(legend(container)).toBe("Direction?");
    const p = container.querySelector("[role=progressbar]")!;
    expect(p.getAttribute("aria-valuenow")).toBe("1");
    expect(p.getAttribute("aria-valuemax")).toBe("2");
    expect(p.getAttribute("aria-valuetext")).toBe("Question 1 of 2");
    expect(p.querySelector(".ds-questionnaire__progress-text")!.textContent).toBe("1 of 2");
    expect(p.querySelector<HTMLElement>(".ds-questionnaire__bar")!.style.width).toBe("50%");
    expect(radios(container).length).toBe(2);
    expect(btn(container, "Skip")).toBeUndefined();
    expect(btn(container, "Previous").disabled).toBe(true);

    // Required and empty: Next stays put and shows the error, also when the text is only spaces.
    await user.click(btn(container, "Next"));
    await settle();
    expect(container.querySelector("[role=alert]")!.textContent).toMatch(/answer/i);
    expect(legend(container)).toBe("Direction?");
    expect(textField(container).getAttribute("aria-invalid")).toBe("true");
    await user.type(textField(container), "   ");
    await user.click(btn(container, "Next"));
    await settle();
    expect(container.querySelector("[role=alert]")!.textContent).toMatch(/answer/i);
    expect(legend(container)).toBe("Direction?");
    expect(onStepChange).not.toHaveBeenCalled();

    await user.click(radios(container)[0]);
    await user.click(btn(container, "Next"));
    await settle();
    expect(legend(container)).toBe("Tags?");
    expect(p.getAttribute("aria-valuetext")).toBe("Question 2 of 2");
    expect(btn(container, "Skip")).toBeDefined();
    expect(btn(container, "Submit")).toBeDefined();
    expect(btn(container, "Previous").disabled).toBe(false);
    expect(onStepChange).toHaveBeenCalledWith(1);

    // Found by Bombadil (tests/bombadil/ai/questionnaire.spec.ts): Previous disables itself on the first question, so
    // focus moves to the question, not <body>.
    await user.click(btn(container, "Previous"));
    await settle();
    expect(btn(container, "Previous").disabled).toBe(true);
    expect(document.activeElement).toBe(container.querySelector("fieldset"));
    expect(radios(container)[0].checked).toBe(true);
    await user.click(radios(container)[1]);
    await user.type(textField(container), "{Enter}");
    await settle();
    expect(legend(container)).toBe("Tags?");
    expect(onStepChange.mock.calls).toEqual([[1], [0], [1]]);

    const cbs = container.querySelectorAll<HTMLInputElement>("input[type=checkbox]");
    await user.click(cbs[0]); await user.click(cbs[1]);
    await user.click(btn(container, "Submit"));
    await settle();
    expect(onSubmit).toHaveBeenCalledWith({ dir: "b", tags: ["x", "y"] });

    setBusy(true);
    await settle();
    expect(btn(container, "Previous").disabled).toBe(true);
    expect(btn(container, "Skip").disabled).toBe(true);
  });

  it("free text and a radio choice replace each other; Enter in the text field moves focus on; Skip on the last omits it", async () => {
    const onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <Questionnaire items={items} onSubmit={onSubmit} />);
    await user.type(textField(container), "Gamma");
    await user.click(radios(container)[0]);
    await settle();
    expect(textField(container).value).toBe("");
    await user.type(textField(container), "  Custom ");
    await settle();
    expect(container.querySelector<HTMLInputElement>("input[type=radio]:checked")).toBeNull();
    // The next question has no text field: focus moves to it, not <body>.
    await user.type(textField(container), "{Enter}");
    await settle();
    expect(legend(container)).toBe("Tags?");
    expect(document.activeElement).toBe(container.querySelector("fieldset"));
    await user.click(btn(container, "Previous"));
    await user.click(btn(container, "Next"));
    await settle();
    await user.click(btn(container, "Skip"));
    await settle();
    expect(onSubmit).toHaveBeenCalledWith({ dir: "Custom" });
  });

  it("Skip onto a required question moves focus to it and keeps the skipped answer; Next keeps focus on Next", async () => {
    const three: QuestionnaireItem[] = [
      { name: "a", prompt: "A?", choices: [{ value: "1", label: "One" }] },
      { name: "b", prompt: "B?", multiple: true, choices: [{ value: "1", label: "One" }, { value: "2", label: "Two" }], input: { label: "Other" } },
      { name: "c", prompt: "C?", required: true, choices: [{ value: "1", label: "One" }] },
    ];
    const onSubmit = vi.fn();
    const onStepChange = vi.fn();
    const { container, user, settle } = mount(() => <Questionnaire items={three} onSubmit={onSubmit} onStepChange={onStepChange} />);
    await user.click(btn(container, "Next"));
    await settle();
    expect(document.activeElement).toBe(btn(container, "Next"));
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=checkbox]")[1]);
    await user.type(textField(container), " more ");
    await user.click(btn(container, "Skip"));
    await settle();
    expect(legend(container)).toBe("C?");
    expect(document.activeElement).toBe(container.querySelector("fieldset"));
    expect(onStepChange.mock.calls).toEqual([[1], [2]]);
    await user.click(radios(container)[0]);
    await user.click(btn(container, "Submit"));
    expect(onSubmit).toHaveBeenCalledWith({ b: ["2", "more"], c: "1" });
  });

  it("a single question (items built once) has no progress or Previous, links its description and error, and submits without onSubmit", async () => {
    let built = 0;
    const Prompt = () => { built++; return <b>Pick one</b>; };
    const { container, user, settle } = mount(() => (
      <Questionnaire items={[{ name: "a", prompt: <Prompt />, description: "Any", choices: [{ value: "x", label: "X" }, { value: "y", label: "Y" }] }]} />
    ));
    expect(legend(container)).toBe("Pick one");
    expect(container.querySelector("[role=progressbar]")).toBeNull();
    expect(btn(container, "Previous")).toBeUndefined();
    const ids = container.querySelector("fieldset")!.getAttribute("aria-describedby")!.split(" ");
    expect(ids.map((id) => document.getElementById(id)!.className)).toEqual(["ds-questionnaire__description", "ds-questionnaire__error"]);
    expect(document.getElementById(ids[0])!.textContent).toBe("Any");
    await user.click(radios(container)[1]);
    await settle();
    expect(radios(container)[1].checked).toBe(true);
    await user.click(btn(container, "Submit"));
    await settle();
    expect(container.querySelector("form")!.hasAttribute("aria-busy")).toBe(false);
    expect(btn(container, "Submit").disabled).toBe(false);
    expect(built).toBe(1);
  });
});

describe("Questionnaire locking and actions", () => {
  const controls = (c: HTMLElement) => [...c.querySelectorAll<HTMLInputElement | HTMLButtonElement>("form input, form button")].filter((el) => el.textContent !== "Decline");
  /** Locked: disabled, or (the loading Submit, which keeps focus) aria-disabled. */
  const locked = (el: Element) => el.matches(':disabled, [aria-disabled="true"]');

  it.each([
    { lock: "disabled", submitDisabled: true, busy: null },
    { lock: "busy", submitDisabled: false, busy: "true" },
  ] as const)("$lock locks the questions and buttons but not actions; neither Enter nor Submit sends", async ({ lock, submitDisabled, busy }) => {
    const onSubmit = vi.fn();
    const onDecline = vi.fn();
    const { container, user, settle } = mount(() => (
      <Questionnaire items={one} disabled={lock === "disabled"} busy={lock === "busy"} onSubmit={onSubmit} actions={<button type="button" onClick={onDecline}>Decline</button>} />
    ));
    expect(container.querySelector("form")!.getAttribute("aria-busy")).toBe(busy);
    expect(controls(container).length).toBeGreaterThan(0);
    expect(controls(container).every((el) => (lock === "disabled" ? el.matches(":disabled") : locked(el)))).toBe(true);
    expect(btn(container, "Submit").disabled).toBe(submitDisabled);
    expect(btn(container, "Submit").getAttribute("aria-busy")).toBe(busy);
    const enter = new Event("submit", { cancelable: true, bubbles: true });
    container.querySelector("form")!.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    await user.click(btn(container, "Submit"));
    await settle();
    expect(onSubmit).not.toHaveBeenCalled();

    const decline = btn(container, "Decline");
    expect([...decline.closest(".ds-questionnaire__actions")!.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["Decline", "Skip", "Submit"]);
    expect(decline.disabled).toBe(false);
    await user.click(decline);
    expect(onDecline).toHaveBeenCalledTimes(1);
  });

  it.each([
    { outcome: "resolves", ok: true },
    { outcome: "rejects", ok: false },
  ])("stays busy while the Promise returned by onSubmit is pending, then unlocks when it $outcome", async ({ ok }) => {
    let finish!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((resolve, reject) => { finish = () => (ok ? resolve() : reject(new Error("offline"))); }));
    const { container, user, settle } = mount(() => <Questionnaire items={one} onSubmit={onSubmit} />);
    await user.click(btn(container, "Submit"));
    await settle();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(container.querySelector("form")!.getAttribute("aria-busy")).toBe("true");
    expect(controls(container).every(locked)).toBe(true);
    expect(document.activeElement).toBe(btn(container, "Submit"));
    container.querySelector("form")!.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    await settle();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    finish();
    const pending = onSubmit.mock.results[0].value;
    await (ok ? expect(pending).resolves.toBeUndefined() : expect(pending).rejects.toThrow("offline"));
    await settle();
    expect(container.querySelector("form")!.hasAttribute("aria-busy")).toBe(false);
    expect(locked(btn(container, "Submit"))).toBe(false);

    // Enter in the text field sends again; the lock takes focus from the field, so it moves to the loading Submit.
    await user.type(textField(container), "Because{Enter}");
    await settle();
    expect(onSubmit).toHaveBeenLastCalledWith({ dir: "Because" });
    expect(container.querySelector("form")!.getAttribute("aria-busy")).toBe("true");
    expect(document.activeElement).toBe(btn(container, "Submit"));
  });
});
