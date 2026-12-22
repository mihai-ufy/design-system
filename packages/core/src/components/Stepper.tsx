import "./Stepper.css";
import { For, Show, createMemo, omit, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { check } from "@neaguio/design-system-icons/glyphs";
import { useControllable } from "./useControllable";
import { cleanClass, cleanString, hasContent } from "./sanitize";

export interface StepperStep {
  /** Step name. A blank or non-string label drops the step. */
  label: string;
  /** Secondary line under the label. A blank or non-string value draws nothing. */
  description?: string;
  /** Custom marker content. Replaces the number, and the check on a completed step. */
  icon?: JSX.Element;
  /** Body shown under this step while it is the active step. */
  content?: JSX.Element;
  /** Only boolean `true` counts: the step cannot be selected. */
  disabled?: boolean;
  /** Only boolean `true` counts: the step reads as completed wherever it sits. */
  completed?: boolean;
}

export interface StepperProps extends Omit<JSX.OlHTMLAttributes<HTMLOListElement>, "onChange" | "children"> {
  /** Steps to draw. Non-arrays read as no steps; entries without a usable label drop out. */
  steps: StepperStep[];
  /** Active step index (controlled). Non-numbers read as 0; out-of-range values clamp to the first/last step. */
  activeStep?: number;
  /** Initially active step when uncontrolled. Cleaned the same way as `activeStep`. Default 0. */
  defaultActiveStep?: number;
  /** Layout. Default "horizontal"; any other value reads as "horizontal". */
  orientation?: "horizontal" | "vertical";
  /** Only boolean `true` counts, and only horizontally: the label sits under its marker. Default false. */
  alternativeLabel?: boolean;
  /** Only boolean `true` counts: every enabled step is selectable, not just completed steps and the next one. Default false. */
  nonLinear?: boolean;
  /** Called with the new active index when a step is pressed, also when controlled. Only a function counts. */
  onChange?: (activeStep: number) => void;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/**
 * A multi-step progress indicator: an ordered list of steps, the active one marked with
 * `aria-current="step"`. Completed steps show a check, the rest their number (or a custom `icon`).
 * Linear by default: pressing a step only moves to a completed step or the next one; `nonLinear`
 * makes every enabled step selectable. Content renders under the active step.
 */
export function Stepper(props: StepperProps) {
  const rest = omit(props, "steps", "activeStep", "defaultActiveStep", "orientation", "alternativeLabel", "nonLinear", "onChange", "class");
  const steps = createMemo<StepperStep[]>(() => {
    if (!Array.isArray(props.steps)) return [];
    const out: StepperStep[] = [];
    for (const raw of props.steps) {
      if (!raw || typeof raw !== "object") continue;
      const label = cleanString((raw as Partial<StepperStep>).label);
      if (!label) continue;
      const description = cleanString((raw as Partial<StepperStep>).description);
      out.push({
        label,
        ...(description ? { description } : {}),
        ...(hasContent((raw as Partial<StepperStep>).icon) ? { icon: (raw as Partial<StepperStep>).icon } : {}),
        ...(hasContent((raw as Partial<StepperStep>).content) ? { content: (raw as Partial<StepperStep>).content } : {}),
        disabled: (raw as Partial<StepperStep>).disabled === true,
        completed: (raw as Partial<StepperStep>).completed === true,
      });
    }
    return out;
  });
  const cleanIndex = (raw: unknown, count: number) => (count === 0 || typeof raw !== "number" || !Number.isFinite(raw)
    ? 0 : Math.min(count - 1, Math.max(0, Math.floor(raw))));
  const [rawActive, setActive] = useControllable(
    () => (props.activeStep === undefined ? undefined : cleanIndex(props.activeStep, steps().length)),
    untrack(() => cleanIndex(props.defaultActiveStep, steps().length)),
    (v) => { if (typeof props.onChange === "function") props.onChange(v); },
  );
  const active = () => cleanIndex(rawActive(), steps().length);
  const orientation = () => (props.orientation === "vertical" ? "vertical" : "horizontal");
  const alternative = () => props.alternativeLabel === true && orientation() === "horizontal";
  const isCompleted = (step: StepperStep, i: number) => step.completed === true || i < active();
  const isActive = (i: number) => i === active() && !isCompleted(steps()[i], i);
  // Linear steppers only reach completed steps and the one after the active step.
  const selectable = (step: StepperStep, i: number) => !step.disabled && (props.nonLinear === true || i <= active() + 1 || isCompleted(step, i));
  const select = (step: StepperStep, i: number) => { if (selectable(step, i) && i !== active()) setActive(i); };
  return (
    <ol {...rest} class={["ds-stepper", `ds-stepper--${orientation()}`, alternative() && "ds-stepper--alternative", cleanClass(props.class)]}>
      <For each={steps()}>
        {(step, i) => (
          <li class={["ds-stepper__item", isCompleted(step, i()) && "ds-stepper__item--completed", isActive(i()) && "ds-stepper__item--active"]}>
            <button
              type="button"
              class="ds-stepper__step"
              disabled={step.disabled}
              aria-current={isActive(i()) ? "step" : undefined}
              onClick={() => select(step, i())}
            >
              <span class="ds-stepper__marker" aria-hidden="true">
                {isCompleted(step, i()) && !hasContent(step.icon)
                  ? <Icon name="check" fallback={check} size="sm" />
                  : hasContent(step.icon) ? step.icon : <span>{i() + 1}</span>}
              </span>
              <span class="ds-stepper__text">
                <span class="ds-stepper__label">{step.label}</span>
                {step.description && <span class="ds-stepper__description">{step.description}</span>}
              </span>
            </button>
            <Show when={isActive(i()) && hasContent(step.content)}>
              <div class="ds-stepper__content">{step.content}</div>
            </Show>
            <Show when={orientation() === "horizontal" && i() < steps().length - 1}>
              <span class={["ds-stepper__connector", isCompleted(step, i()) && "ds-stepper__connector--done"]} aria-hidden="true" />
            </Show>
          </li>
        )}
      </For>
    </ol>
  );
}
