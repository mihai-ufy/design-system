import { Disclosure } from "../disclosure";
import { For, Show, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import type { IconName } from "../../icons/types";
import { check, chevronDown, minus, x } from "../../icons/glyphs";
import { Progress } from "../Progress";
import { Spinner } from "../Spinner";
import { Badge } from "../Badge";
import "./Plan.css";

export type PlanStepStatus = "pending" | "active" | "done" | "error" | "skipped";

export interface PlanStep {
  id: string;
  title: JSX.Element;
  /** Extra detail shown when the step is expanded. */
  detail?: JSX.Element;
  status: PlanStepStatus;
}

export interface PlanProps {
  title: JSX.Element;
  description?: JSX.Element;
  steps: PlanStep[];
  /**
   * Called when a step's check button is pressed, with `done` true unless the step was already done (done <-> pending).
   * Every step but the active one gets the button. Omit for a read-only plan.
   */
  onStepToggle?: (id: string, done: boolean) => void;
  /** Actions rendered in the footer (e.g. Approve / Reject buttons). */
  actions?: JSX.Element;
  open?: boolean;
  /** Initial expanded state when uncontrolled. Default true. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Shows a spinner next to the title while the agent is still drafting the plan. */
  streaming?: boolean;
  class?: string;
}

const STATUS_LABEL: Record<PlanStepStatus, string> = {
  pending: "Pending", active: "In progress", done: "Done", error: "Failed", skipped: "Skipped",
};

const STATUS_GLYPH: Partial<Record<PlanStepStatus, [IconName, string]>> = { done: ["check", check], error: ["x", x], skipped: ["minus", minus] };

function StepIcon(props: { status: PlanStepStatus }) {
  return (
    <span class={["ds-plan__icon", `ds-plan__icon--${props.status}`]} aria-hidden="true">
      <Show when={props.status === "active"}><Spinner size="sm" color="current" label="In progress" /></Show>
      <Show when={STATUS_GLYPH[props.status]}>{(glyph) => <Icon name={glyph()[0]} fallback={glyph()[1]} size="xs" class="ds-plan__glyph" />}</Show>
    </span>
  );
}

function PlanStepItem(props: { step: PlanStep; index: number; onToggle?: PlanProps["onStepToggle"] }) {
  const s = () => props.step;
  const toggleable = () => !!props.onToggle && s().status !== "active";
  const title = () => (
    <span class="ds-plan__step-title">
      <span class="ds-plan__num">{props.index + 1}.</span> {s().title}
    </span>
  );
  return (
    <li class={["ds-plan__step", `ds-plan__step--${s().status}`]} aria-current={s().status === "active" ? "step" : undefined}>
      <div class="ds-plan__row">
        <Show when={toggleable()} fallback={<StepIcon status={s().status} />}>
          <button
            type="button" class="ds-plan__check"
            aria-pressed={s().status === "done" ? "true" : "false"}
            aria-label={`Mark step ${props.index + 1} ${s().status === "done" ? "not done" : "done"}`}
            onClick={() => props.onToggle!(s().id, s().status !== "done")}
          >
            <StepIcon status={s().status} />
          </button>
        </Show>
        <Show when={s().detail} fallback={<div class="ds-plan__label">{title()}</div>}>
          <Disclosure class="ds-plan__step-collapse">
            <Disclosure.Trigger class="ds-plan__step-trigger">
              {title()}
              <Icon name="chevron-down" fallback={chevronDown} size="xs" class="ds-plan__chev" />
            </Disclosure.Trigger>
            <Disclosure.Content class="ds-plan__detail"><div class="ds-plan__detail-body">{s().detail}</div></Disclosure.Content>
          </Disclosure>
        </Show>
        <span class="ds-plan__sr">{STATUS_LABEL[s().status]}</span>
      </div>
    </li>
  );
}

/** Agent plan: collapsible card with a title, progress and an ordered list of steps. */
export function Plan(props: PlanProps) {
  const total = () => props.steps.length;
  const done = createMemo(() => props.steps.filter((s) => s.status === "done" || s.status === "skipped").length);
  const hasError = () => props.steps.some((s) => s.status === "error");
  return (
    <Disclosure
      class={["ds-plan", props.class]}
      open={props.open} defaultOpen={props.defaultOpen ?? true} onOpenChange={props.onOpenChange}
    >
      <div class="ds-plan__header">
        <div class="ds-plan__heading">
          <div class="ds-plan__title">
            {props.title}
            <Show when={props.streaming}><Spinner size="sm" label="Drafting plan" /></Show>
            <Badge size="sm" tone={hasError() ? "danger" : done() === total() && total() > 0 ? "success" : "neutral"}>
              {done()}/{total()}
            </Badge>
          </div>
          <Show when={props.description}><p class="ds-plan__desc">{props.description}</p></Show>
        </div>
        <Disclosure.Trigger class="ds-plan__toggle" aria-label="Toggle plan">
          <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-plan__chev" />
        </Disclosure.Trigger>
      </div>
      <Progress size="sm" tone={hasError() ? "danger" : done() === total() ? "success" : "primary"}
        value={done()} max={Math.max(total(), 1)} label="Plan progress" class="ds-plan__progress" />
      <Disclosure.Content class="ds-plan__content">
        <ol class="ds-plan__steps" aria-label="Plan steps">
          <For each={props.steps}>{(step, i) => <PlanStepItem step={step} index={i()} onToggle={props.onStepToggle} />}</For>
        </ol>
        <Show when={props.actions}><div class="ds-plan__footer">{props.actions}</div></Show>
      </Disclosure.Content>
    </Disclosure>
  );
}
