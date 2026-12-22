import "./MobileStepper.css";
import { For, Show, createMemo, omit, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { arrowLeft, arrowRight } from "@neaguio/design-system-icons/glyphs";
import { useControllable } from "./useControllable";
import { cleanClass, hasContent } from "./sanitize";

export type MobileStepperVariant = "dots" | "text" | "progress";

export interface MobileStepperProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Number of steps. Non-numbers and non-finite values read as 0, non-integers floor, negatives clamp to 0; 0 steps draw nothing. */
  steps: number;
  /** Active step index (controlled). Non-numbers read as 0; out-of-range values clamp to the first/last step. */
  activeStep?: number;
  /** Initially active step when uncontrolled. Cleaned the same way as `activeStep`. Default 0. */
  defaultActiveStep?: number;
  /** Indicator: one dot per step, a visible "n of steps" text, or a progress bar with that text. Default "dots"; any other value reads as "dots". */
  variant?: MobileStepperVariant;
  /** Replacement for the default Back button, rendered as-is. Only content draws it; boundary disabling is the caller's. */
  backButton?: JSX.Element;
  /** Replacement for the default Next button, rendered as-is. Only content draws it; boundary disabling is the caller's. */
  nextButton?: JSX.Element;
  /** Only a function counts: called when Back is pressed, also when controlled, after `onChange`. */
  onBack?: () => void;
  /** Only a function counts: called when Next is pressed, also when controlled, after `onChange`. */
  onNext?: () => void;
  /** Called with the new active index when Back or Next is pressed, also when controlled. Only a function counts. */
  onChange?: (activeStep: number) => void;
  /** Only boolean `true` counts: the default Back/Next buttons are disabled. Custom buttons are rendered as-is. */
  disabled?: boolean;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const variants = ["dots", "text", "progress"] as const;

/**
 * A compact stepper for narrow hosts: a Back/Next pair around an indicator —
 * dots, a "n of steps" text or a progress bar — where `Stepper`'s labelled
 * markers would not fit. The default buttons are disabled at the first/last
 * step, so the active index only ever moves one step at a time; a custom
 * `backButton`/`nextButton` replaces a default wholesale and is the caller's
 * to disable. Controlled-or-uncontrolled via `activeStep`/`defaultActiveStep`,
 * like `Stepper`. Degenerate props read as defaults: an unknown `variant` is
 * "dots", non-numbers are 0, out-of-range indexes clamp, and only functions
 * and boolean `true` count for callbacks and `disabled`.
 */
export function MobileStepper(props: MobileStepperProps) {
  const rest = omit(props, "steps", "activeStep", "defaultActiveStep", "variant", "backButton", "nextButton", "onBack", "onNext", "onChange", "disabled", "class");
  const count = createMemo(() => (typeof props.steps === "number" && Number.isFinite(props.steps) ? Math.max(0, Math.floor(props.steps)) : 0));
  const cleanIndex = (raw: unknown) => (count() === 0 || typeof raw !== "number" || !Number.isFinite(raw)
    ? 0 : Math.min(count() - 1, Math.max(0, Math.floor(raw))));
  const [rawActive, setActive] = useControllable(
    () => (props.activeStep === undefined ? undefined : cleanIndex(props.activeStep)),
    untrack(() => cleanIndex(props.defaultActiveStep)),
    (v) => { if (typeof props.onChange === "function") props.onChange(v); },
  );
  const active = () => cleanIndex(rawActive());
  const variant = () => ((variants as readonly string[]).includes(props.variant ?? "") ? props.variant! : "dots");
  const disabled = () => props.disabled === true;
  const canBack = () => !disabled() && active() > 0;
  const canNext = () => !disabled() && active() < count() - 1;
  const go = (next: number, handler: unknown) => {
    setActive(cleanIndex(next));
    if (typeof handler === "function") handler();
  };
  return (
    <Show when={count() > 0}>
      <div {...rest} class={["ds-mobile-stepper", `ds-mobile-stepper--${variant()}`, cleanClass(props.class)]}>
        <Show when={hasContent(props.backButton)} fallback={(
          <button type="button" class="ds-mobile-stepper__button ds-mobile-stepper__button--back" disabled={!canBack()} onClick={() => go(active() - 1, props.onBack)}>
            <Icon name="arrow-left" fallback={arrowLeft} size="sm" class="ds-icon--mirror-rtl" aria-hidden="true" />
            <span>Back</span>
          </button>
        )}>
          {props.backButton}
        </Show>
        <Show when={variant() === "dots"}>
          <span class="ds-mobile-stepper__dots" aria-hidden="true">
            <For each={Array.from({ length: count() }, (_, i) => i)}>
              {(i) => <span class={["ds-mobile-stepper__dot", i === active() && "ds-mobile-stepper__dot--active"]} />}
            </For>
          </span>
          <span class="ds-mobile-stepper__sr">Step {active() + 1} of {count()}</span>
        </Show>
        <Show when={variant() === "text"}>
          <span class="ds-mobile-stepper__text">{active() + 1} of {count()}</span>
        </Show>
        <Show when={variant() === "progress"}>
          <span class="ds-mobile-stepper__progress">
            <span
              class="ds-mobile-stepper__track"
              role="progressbar"
              aria-label="Step progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(((active() + 1) / count()) * 100)}
            >
              <span class="ds-mobile-stepper__bar" style={{ width: `${Math.round(((active() + 1) / count()) * 100)}%` }} />
            </span>
            <span class="ds-mobile-stepper__text">{active() + 1} of {count()}</span>
          </span>
        </Show>
        <Show when={hasContent(props.nextButton)} fallback={(
          <button type="button" class="ds-mobile-stepper__button ds-mobile-stepper__button--next" disabled={!canNext()} onClick={() => go(active() + 1, props.onNext)}>
            <span>Next</span>
            <Icon name="arrow-right" fallback={arrowRight} size="sm" class="ds-icon--mirror-rtl" aria-hidden="true" />
          </button>
        )}>
          {props.nextButton}
        </Show>
      </div>
    </Show>
  );
}
