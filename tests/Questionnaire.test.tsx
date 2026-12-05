import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { Questionnaire, type QuestionnaireItem } from "../src/components/ai/Questionnaire";

const items: QuestionnaireItem[] = [
  { name: "dir", prompt: "Direction?", required: true, choices: [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }], input: { label: "Other", placeholder: "Type" } },
  { name: "tags", prompt: "Tags?", multiple: true, choices: [{ value: "x", label: "X" }, { value: "y", label: "Y" }] },
];
const btn = (c: HTMLElement, t: string) => [...c.querySelectorAll("button")].find((b) => b.textContent === t)!;

describe("Questionnaire", () => {
  it("renders first question as fieldset/legend with progress", () => {
    const { container } = mount(() => <Questionnaire items={items} />);
    expect(container.querySelector("legend")!.textContent).toBe("Direction?");
    const p = container.querySelector("[role=progressbar]")!;
    expect(p.getAttribute("aria-valuenow")).toBe("1");
    expect(p.getAttribute("aria-valuemax")).toBe("2");
    expect(container.querySelectorAll("input[type=radio]").length).toBe(2);
  });
  it("blocks Next on required empty and shows error", async () => {
    const { container, user, settle } = mount(() => <Questionnaire items={items} />);
    await user.click(btn(container, "Next"));
    await settle();
    expect(container.querySelector("[role=alert]")!.textContent).toMatch(/answer/i);
    expect(container.querySelector("legend")!.textContent).toBe("Direction?");
    expect(container.querySelector(".ds-questionnaire__input")!.getAttribute("aria-invalid")).toBe("true");
  });
  it("required question has no Skip; optional does", async () => {
    const { container, user, settle } = mount(() => <Questionnaire items={items} />);
    expect(btn(container, "Skip")).toBeUndefined();
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[0]);
    await user.click(btn(container, "Next"));
    await settle();
    expect(container.querySelector("legend")!.textContent).toBe("Tags?");
    expect(btn(container, "Skip")).toBeDefined();
    expect(btn(container, "Submit")).toBeDefined();
    expect(btn(container, "Previous").disabled).toBe(false);
  });
  it("submits answers: single, multiple", async () => {
    const onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <Questionnaire items={items} onSubmit={onSubmit} />);
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[1]);
    await user.click(btn(container, "Next"));
    await settle();
    const cbs = container.querySelectorAll<HTMLInputElement>("input[type=checkbox]");
    await user.click(cbs[0]); await user.click(cbs[1]);
    await user.click(btn(container, "Submit"));
    await settle();
    expect(onSubmit).toHaveBeenCalledWith({ dir: "b", tags: ["x", "y"] });
  });
  it("free text replaces radio choice; Skip on last omits answer", async () => {
    const onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <Questionnaire items={items} onSubmit={onSubmit} />);
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[0]);
    await user.type(container.querySelector<HTMLInputElement>(".ds-questionnaire__input")!, "Custom");
    await settle();
    expect(container.querySelector<HTMLInputElement>("input[type=radio]:checked")).toBeNull();
    await user.click(btn(container, "Next"));
    await settle();
    await user.click(btn(container, "Skip"));
    await settle();
    expect(onSubmit).toHaveBeenCalledWith({ dir: "Custom" });
  });
  it("Previous keeps answers; Enter in input advances", async () => {
    const { container, user, settle } = mount(() => <Questionnaire items={items} />);
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[0]);
    await user.click(btn(container, "Next"));
    await settle();
    await user.click(btn(container, "Previous"));
    await settle();
    expect(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[0].checked).toBe(true);
    await user.type(container.querySelector(".ds-questionnaire__input")!, "{Enter}");
    await settle();
    expect(container.querySelector("legend")!.textContent).toBe("Tags?");
  });
  it("calls onStepChange; merges class; labels form", async () => {
    const onStepChange = vi.fn();
    const { container, user, settle } = mount(() => <Questionnaire items={items} class="x" label="Setup" onStepChange={onStepChange} />);
    expect(container.querySelector("form")!.classList.contains("x")).toBe(true);
    expect(container.querySelector("form")!.getAttribute("aria-label")).toBe("Setup");
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[0]);
    await user.click(btn(container, "Next"));
    await settle();
    expect(onStepChange).toHaveBeenCalledWith(1);
  });
});

describe("Questionnaire locking and actions", () => {
  const one: QuestionnaireItem[] = [{ name: "dir", prompt: "Direction?", choices: [{ value: "a", label: "Alpha" }], input: { label: "Other" } }];
  const controls = (c: HTMLElement) => [...c.querySelectorAll<HTMLInputElement | HTMLButtonElement>("form input, form button")];
  /** Locked: disabled, or (the loading Submit, which keeps focus) aria-disabled. */
  const locked = (el: Element) => el.matches(':disabled, [aria-disabled="true"]');

  it("disabled locks every control and ignores Enter", async () => {
    const onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <Questionnaire items={one} disabled onSubmit={onSubmit} />);
    expect(controls(container).length).toBeGreaterThan(0);
    expect(controls(container).every((el) => el.matches(":disabled"))).toBe(true);
    const enter = new Event("submit", { cancelable: true, bubbles: true });
    container.querySelector("form")!.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    await user.click(btn(container, "Submit"));
    await settle();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("busy locks the form, marks it busy and shows the Submit button loading", async () => {
    const onSubmit = vi.fn();
    const { container, settle } = mount(() => <Questionnaire items={one} busy onSubmit={onSubmit} />);
    expect(container.querySelector("form")!.getAttribute("aria-busy")).toBe("true");
    expect(controls(container).every(locked)).toBe(true);
    expect(btn(container, "Submit").getAttribute("aria-busy")).toBe("true");
    container.querySelector("form")!.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    await settle();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("stays busy while the Promise returned by onSubmit is pending, then unlocks", async () => {
    let resolve!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((r) => { resolve = r; }));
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
    resolve();
    await settle();
    expect(container.querySelector("form")!.hasAttribute("aria-busy")).toBe(false);
    expect(locked(btn(container, "Submit"))).toBe(false);
  });

  it("unlocks when the Promise returned by onSubmit rejects", async () => {
    let reject!: (e: Error) => void;
    const p = new Promise<void>((_, r) => { reject = r; });
    const { container, user, settle } = mount(() => <Questionnaire items={one} onSubmit={() => p} />);
    await user.click(btn(container, "Submit"));
    await settle();
    expect(locked(btn(container, "Submit"))).toBe(true);
    reject(new Error("offline"));
    await expect(p).rejects.toThrow("offline");
    await settle();
    expect(locked(btn(container, "Submit"))).toBe(false);
  });

  it("renders extra actions in the action row", async () => {
    const onDecline = vi.fn();
    const { container, user } = mount(() => (
      <Questionnaire items={one} actions={<button type="button" onClick={onDecline}>Decline</button>} />
    ));
    const decline = btn(container, "Decline");
    expect(decline.closest(".ds-questionnaire__actions")).not.toBeNull();
    await user.click(decline);
    expect(onDecline).toHaveBeenCalledTimes(1);
  });

  it("builds caller-computed items once, not on every read", async () => {
    let built = 0;
    const Prompt = () => { built++; return <b>Pick one</b>; };
    const { container, user, settle } = mount(() => (
      <Questionnaire items={[{ name: "a", prompt: <Prompt />, description: "Any", choices: [{ value: "x", label: "X" }, { value: "y", label: "Y" }] }]} />
    ));
    expect(container.querySelector("legend")!.textContent).toBe("Pick one");
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[1]);
    await settle();
    expect(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[1].checked).toBe(true);
    expect(built).toBe(1);
  });

  it("locking mid-flow disables Previous too; Previous is disabled on the first step", async () => {
    const [busy, setBusy] = createSignal(false);
    const { container, user, settle } = mount(() => <Questionnaire items={items} busy={busy()} />);
    expect(btn(container, "Previous").disabled).toBe(true);
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[0]);
    await user.click(btn(container, "Next"));
    await settle();
    expect(btn(container, "Previous").disabled).toBe(false);
    setBusy(true);
    await settle();
    expect(btn(container, "Previous").disabled).toBe(true);
    expect(btn(container, "Skip").disabled).toBe(true);
  });

  it("a single question has no progress or Previous", () => {
    const { container } = mount(() => <Questionnaire items={one} />);
    expect(container.querySelector("[role=progressbar]")).toBeNull();
    expect(btn(container, "Previous")).toBeUndefined();
  });

  it("submitting without onSubmit neither throws nor locks", async () => {
    const { container, user, settle } = mount(() => <Questionnaire items={one} />);
    await user.click(btn(container, "Submit"));
    await settle();
    expect(container.querySelector("form")!.hasAttribute("aria-busy")).toBe(false);
    expect(btn(container, "Submit").disabled).toBe(false);
  });
  // Found by Bombadil (tests/bombadil/ai/questionnaire.spec.ts): the control that had focus went away with the step.
  it("Previous back to the first question moves focus to the question, not <body>", async () => {
    const { container, user, settle } = mount(() => <Questionnaire items={items} />);
    await user.click(container.querySelectorAll<HTMLInputElement>("input[type=radio]")[0]);
    await user.click(btn(container, "Next"));
    await settle();
    await user.click(btn(container, "Previous"));
    await settle();
    expect(btn(container, "Previous").disabled).toBe(true);
    expect(document.activeElement).toBe(container.querySelector("fieldset"));
  });
  it("Enter in the text field moves focus to the next question when it has no text field", async () => {
    const { container, user, settle } = mount(() => <Questionnaire items={items} />);
    await user.type(container.querySelector<HTMLInputElement>(".ds-questionnaire__input")!, "Gamma{Enter}");
    await settle();
    expect(container.querySelector("legend")!.textContent).toBe("Tags?");
    expect(document.activeElement).toBe(container.querySelector("fieldset"));
  });
  it("Skip onto a required question moves focus to it; Next keeps focus on Next", async () => {
    const three: QuestionnaireItem[] = [
      { name: "a", prompt: "A?", choices: [{ value: "1", label: "One" }] },
      { name: "b", prompt: "B?", choices: [{ value: "1", label: "One" }] },
      { name: "c", prompt: "C?", required: true, choices: [{ value: "1", label: "One" }] },
    ];
    const { container, user, settle } = mount(() => <Questionnaire items={three} />);
    await user.click(btn(container, "Next"));
    await settle();
    expect(document.activeElement).toBe(btn(container, "Next"));
    await user.click(btn(container, "Skip"));
    await settle();
    expect(container.querySelector("legend")!.textContent).toBe("C?");
    expect(document.activeElement).toBe(container.querySelector("fieldset"));
  });
  it("Enter in the text field of the last question, while the send is pending, leaves focus on the loading Submit", async () => {
    const one: QuestionnaireItem[] = [{ name: "why", prompt: "Why?", input: { label: "Reason" } }];
    const { container, user, settle } = mount(() => <Questionnaire items={one} onSubmit={() => new Promise(() => {})} />);
    await user.type(container.querySelector<HTMLInputElement>(".ds-questionnaire__input")!, "Because{Enter}");
    await settle();
    expect(container.querySelector("form")!.getAttribute("aria-busy")).toBe("true");
    expect(document.activeElement).toBe(btn(container, "Submit"));
  });
});
