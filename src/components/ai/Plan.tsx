import { Collapsible } from "@kobalte/core/collapsible";
import { For, Show, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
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
  /** Called when a step's checkbox is toggled (done <-> pending). Omit for a read-only plan. */
  onStepToggle?: (id: string, done: boolean) => void;
  /** Actions rendered in the footer (e.g. Approve / Reject buttons). */
  actions?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Show the shimmer/spinner while the agent is still drafting the plan. */
  streaming?: boolean;
  class?: string;
}

const STATUS_LABEL: Record<PlanStepStatus, string> = {
  pending: "Pending", active: "In progress", done: "Done", error: "Failed", skipped: "Skipped",
};

function StepIcon(props: { status: PlanStepStatus }) {
  return (
    <span class={`ds-plan__icon ds-plan__icon--${props.status}`} aria-hidden="true">
      <Show when={props.status === "active"}><Spinner size="sm" color="current" label="In progress" /></Show>
      <Show when={props.status === "done"}>
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
      </Show>
      <Show when={props.status === "error"}>
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
      </Show>
      <Show when={props.status === "skipped"}>
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h8" /></svg>
      </Show>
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
    <li class={`ds-plan__step ds-plan__step--${s().status}`} aria-current={s().status === "active" ? "step" : undefined}>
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
          <Collapsible class="ds-plan__step-collapse">
            <Collapsible.Trigger class="ds-plan__step-trigger">
              {title()}
              <svg class="ds-plan__chev" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
            </Collapsible.Trigger>
            <Collapsible.Content class="ds-plan__detail"><div class="ds-plan__detail-body">{s().detail}</div></Collapsible.Content>
          </Collapsible>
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
    <Collapsible
      class={`ds-plan ${props.class ?? ""}`}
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
        <Collapsible.Trigger class="ds-plan__toggle" aria-label="Toggle plan">
          <svg class="ds-plan__chev" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
        </Collapsible.Trigger>
      </div>
      <Progress size="sm" tone={hasError() ? "danger" : done() === total() ? "success" : "primary"}
        value={done()} max={Math.max(total(), 1)} label="Plan progress" class="ds-plan__progress" />
      <Collapsible.Content class="ds-plan__content">
        <ol class="ds-plan__steps" aria-label="Plan steps">
          <For each={props.steps}>{(step, i) => <PlanStepItem step={step} index={i()} onToggle={props.onStepToggle} />}</For>
        </ol>
        <Show when={props.actions}><div class="ds-plan__footer">{props.actions}</div></Show>
      </Collapsible.Content>
    </Collapsible>
  );
}
