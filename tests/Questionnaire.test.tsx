import { describe, it, expect, vi } from "vitest";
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
