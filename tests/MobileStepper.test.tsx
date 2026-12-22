import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, useStyles } from "./helpers";
import { MobileStepper } from "../packages/core/src/components/MobileStepper";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-mobile-stepper");
const back = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-mobile-stepper__button--back")!;
const next = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".ds-mobile-stepper__button--next")!;
const dots = (c: HTMLElement) => [...c.querySelectorAll(".ds-mobile-stepper__dot")];

describe("MobileStepper", () => {
  it("renders dots with Back disabled at the first step and Next enabled, forwarding native attributes", async () => {
    const { container, user } = mount(() => <MobileStepper steps={3} id="steps" data-x="1" />);
    const el = root(container)!;
    expect(el.className).toBe("ds-mobile-stepper ds-mobile-stepper--dots");
    expect(el.getAttribute("id")).toBe("steps");
    expect(el.getAttribute("data-x")).toBe("1");
    expect(dots(container)).toHaveLength(3);
    expect(dots(container)[0].classList.contains("ds-mobile-stepper__dot--active")).toBe(true);
    expect(back(container).disabled).toBe(true);
    expect(next(container).disabled).toBe(false);
    expect(back(container).textContent).toContain("Back");
    expect(next(container).textContent).toContain("Next");
    await user.click(next(container));
    expect(dots(container)[1].classList.contains("ds-mobile-stepper__dot--active")).toBe(true);
    expect(back(container).disabled).toBe(false);
  });

  it("moves one step at a time, disables Next at the last step, and reports onChange/onNext in order", async () => {
    const onChange = vi.fn(); const onNext = vi.fn(); const onBack = vi.fn();
    const { container, user } = mount(() => (
      <MobileStepper steps={2} onChange={onChange} onNext={onNext} onBack={onBack} />
    ));
    await user.click(next(container));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(1);
    expect(next(container).disabled).toBe(true);
    await user.click(back(container));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(back(container).disabled).toBe(true);
  });

  it("stays controlled: pressing Next reports but does not move until activeStep changes", async () => {
    const onChange = vi.fn();
    const { container, user } = mount(() => <MobileStepper steps={3} activeStep={0} onChange={onChange} />);
    await user.click(next(container));
    expect(onChange).toHaveBeenCalledWith(1);
    expect(dots(container)[0].classList.contains("ds-mobile-stepper__dot--active")).toBe(true);
    expect(container.querySelector(".ds-mobile-stepper__sr")!.textContent).toBe("Step 1 of 3");
  });

  it("clamps and cleans steps and activeStep, and draws nothing for 0 steps", () => {
    const clamped = mount(() => <MobileStepper steps={2.9} defaultActiveStep={99} />).container;
    expect(dots(clamped)).toHaveLength(2);
    expect(dots(clamped)[1].classList.contains("ds-mobile-stepper__dot--active")).toBe(true);
    expect(container0(mount(() => <MobileStepper steps={0} />).container)).toBeNull();
    expect(container0(mount(() => <MobileStepper steps={"3" as never} />).container)).toBeNull();
    expect(container0(mount(() => <MobileStepper steps={-4} />).container)).toBeNull();
    const bad = mount(() => <MobileStepper steps={3} defaultActiveStep={"x" as never} />).container;
    expect(dots(bad)[0].classList.contains("ds-mobile-stepper__dot--active")).toBe(true);
    function container0(c: HTMLElement) { return root(c); }
  });

  it("renders text and progress variants; unknown variants read as dots", () => {
    const text = mount(() => <MobileStepper steps={4} variant="text" defaultActiveStep={1} />).container;
    expect(root(text)!.className).toContain("ds-mobile-stepper--text");
    expect(text.querySelector(".ds-mobile-stepper__text")!.textContent).toBe("2 of 4");
    expect(text.querySelector(".ds-mobile-stepper__dots")).toBeNull();
    const prog = mount(() => <MobileStepper steps={4} variant="progress" defaultActiveStep={1} />).container;
    const bar = prog.querySelector<HTMLElement>(".ds-mobile-stepper__track")!;
    expect(bar.getAttribute("role")).toBe("progressbar");
    expect([bar.getAttribute("aria-valuemin"), bar.getAttribute("aria-valuemax"), bar.getAttribute("aria-valuenow")]).toEqual(["0", "100", "50"]);
    expect(bar.querySelector(".ds-mobile-stepper__bar")!.getAttribute("style")).toContain("width: 50%");
    expect(prog.querySelector(".ds-mobile-stepper__text")!.textContent).toBe("2 of 4");
    const bad = mount(() => <MobileStepper steps={2} variant={"circles" as never} />).container;
    expect(root(bad)!.className).toContain("ds-mobile-stepper--dots");
    expect(dots(bad)).toHaveLength(2);
  });

  it("only boolean true disables, and non-function callbacks do not run", async () => {
    const { container, user } = mount(() => (
      <MobileStepper steps={3} disabled={1 as never} onChange={"nope" as never} onNext={42 as never} />
    ));
    expect(next(container).disabled).toBe(false);
    await user.click(next(container));
    expect(dots(container)[1].classList.contains("ds-mobile-stepper__dot--active")).toBe(true);
    const dis = mount(() => <MobileStepper steps={3} disabled defaultActiveStep={1} />).container;
    expect(back(dis).disabled).toBe(true);
    expect(next(dis).disabled).toBe(true);
  });

  it("custom backButton/nextButton replace the defaults as-is, blank ones draw the defaults", () => {
    const { container } = mount(() => (
      <MobileStepper steps={2} backButton={<button type="button" class="custom-back">Prev</button>} nextButton={<span>Go on</span>} />
    ));
    expect(container.querySelector(".ds-mobile-stepper__button")).toBeNull();
    expect(container.querySelector(".custom-back")!.textContent).toBe("Prev");
    expect(container.querySelector(".ds-mobile-stepper__sr")!.textContent).toBe("Step 1 of 2");
    const blank = mount(() => <MobileStepper steps={2} backButton={"  "} nextButton={undefined} />).container;
    expect(back(blank).textContent).toContain("Back");
    expect(next(blank).textContent).toContain("Next");
  });

  it("applies the row, dots, button and progress styles from the stylesheet", () => {
    useStyles("packages/core/src/components/MobileStepper.css");
    const { container } = mount(() => <MobileStepper steps={3} variant="progress" defaultActiveStep={1} />);
    const el = root(container)!;
    expect(getComputedStyle(el).display).toBe("flex");
    expect(getComputedStyle(next(container)).height).toBe("40px");
    expect(getComputedStyle(container.querySelector(".ds-mobile-stepper__bar")!).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    const dotHost = mount(() => <MobileStepper steps={2} />).container;
    expect(getComputedStyle(dots(dotHost)[0]).width).toBe("8px");
    expect(getComputedStyle(dots(dotHost)[0]).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  it("follows a controlled activeStep driven by a signal", async () => {
    const { container, user } = mount(() => {
      const [step, setStep] = createSignal(0);
      return <><MobileStepper steps={3} activeStep={step()} onChange={setStep} /><button type="button" onClick={() => setStep(2)}>jump</button></>;
    });
    expect(dots(container)[0].classList.contains("ds-mobile-stepper__dot--active")).toBe(true);
    await user.click(container.querySelector<HTMLButtonElement>("button:not(.ds-mobile-stepper__button)")!);
    expect(dots(container)[2].classList.contains("ds-mobile-stepper__dot--active")).toBe(true);
    expect(next(container).disabled).toBe(true);
  });
});
