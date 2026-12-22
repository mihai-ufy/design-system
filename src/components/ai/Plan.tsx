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
  /** Only usable steps are shown: a non-array reads as none, non-object entries and steps without a usable id or title drop out (duplicate ids keep the first), and an unknown status reads as "pending". */
  steps: PlanStep[];
  /**
   * Called when a step's check button is pressed, with `done` true unless the step was already done (done <-> pending).
   * Every step but the active one gets the button. Only a function counts; omit for a read-only plan.
   */
  onStepToggle?: (id: string, done: boolean) => void;
  /** Actions rendered in the footer (e.g. Approve / Reject buttons). Blank content draws no footer. */
  actions?: JSX.Element;
  /** Only a boolean counts; anything else reads as uncontrolled. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. Default true. Only a boolean counts. */
  defaultOpen?: boolean;
  /** Only a function counts. */
  onOpenChange?: (open: boolean) => void;
  /** Shows a spinner next to the title while the agent is still drafting the plan. Only boolean `true` counts. */
  streaming?: boolean;
  /** A non-blank string, or no extra class. */
  class?: string;
}

const STATUS_LABEL: Record<PlanStepStatus, string> = {
  pending: "Pending", active: "In progress", done: "Done", error: "Failed", skipped: "Skipped",
};

const STATUS_GLYPH: Partial<Record<PlanStepStatus, [IconName, string]>> = { done: ["check", check], error: ["x", x], skipped: ["minus", minus] };

/** Content that draws something: blank text, an empty array of blank text, or no content at all draws nothing. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A non-blank string, trimmed. Anything else (a number, a blank, `"   "`) draws nothing. */
const cleanString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

/** A non-blank string class, or undefined: a non-string class stringified into the class list (`class={123}`). */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** A known status, else "pending": an unknown one drew no icon and announced "(undefined)". */
const cleanStatus = (value: unknown): PlanStepStatus =>
  value === "pending" || value === "active" || value === "done" || value === "error" || value === "skipped" ? value : "pending";

type CleanStep = { id: string; title: JSX.Element; detail?: JSX.Element; status: PlanStepStatus };

/**
 * Only usable steps survive: a non-array reads as none (a string used to be walked by character), non-object
 * entries and steps without a usable id or title draw nothing, duplicate ids keep the first (the check button
 * reports by id, so two steps sharing one would toggle each other), an unknown status reads as "pending" and a
 * blank detail draws no expandable step.
 */
function cleanSteps(raw: unknown): CleanStep[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CleanStep[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const id = cleanString((entry as PlanStep).id);
    if (!id || seen.has(id) || !hasContent((entry as PlanStep).title)) continue;
    seen.add(id);
    out.push({
      id, title: (entry as PlanStep).title, status: cleanStatus((entry as PlanStep).status),
      ...(!hasContent((entry as PlanStep).detail) ? {} : { detail: (entry as PlanStep).detail }),
    });
  }
  return out;
}

function StepIcon(props: { status: PlanStepStatus }) {
  return (
    <span class={["ds-plan__icon", `ds-plan__icon--${props.status}`]} aria-hidden="true">
      <Show when={props.status === "active"}><Spinner size="sm" color="current" label="In progress" /></Show>
      <Show when={STATUS_GLYPH[props.status]}>{(glyph) => <Icon name={glyph()[0]} fallback={glyph()[1]} size="xs" class="ds-plan__glyph" />}</Show>
    </span>
  );
}

function PlanStepItem(props: { step: CleanStep; index: number; onToggle?: PlanProps["onStepToggle"] }) {
  const s = () => props.step;
  const toggleable = () => typeof props.onToggle === "function" && s().status !== "active";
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
            onClick={() => { if (typeof props.onToggle === "function") props.onToggle(s().id, s().status !== "done"); }}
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
  const steps = createMemo(() => cleanSteps(props.steps));
  const total = () => steps().length;
  const done = createMemo(() => steps().filter((s) => s.status === "done" || s.status === "skipped").length);
  const hasError = () => steps().some((s) => s.status === "error");
  return (
    <Disclosure
      class={["ds-plan", cleanClass(props.class)]}
      open={typeof props.open === "boolean" ? props.open : undefined}
      defaultOpen={props.defaultOpen === false ? false : true}
      onOpenChange={(open) => { if (typeof props.onOpenChange === "function") props.onOpenChange(open); }}
    >
      <div class="ds-plan__header">
        <div class="ds-plan__heading">
          <div class="ds-plan__title">
            <Show when={hasContent(props.title)}>{props.title}</Show>
            <Show when={props.streaming === true}><Spinner size="sm" label="Drafting plan" /></Show>
            <Badge size="sm" tone={hasError() ? "danger" : done() === total() && total() > 0 ? "success" : "neutral"}>
              {done()}/{total()}
            </Badge>
          </div>
          <Show when={hasContent(props.description)}><p class="ds-plan__desc">{props.description}</p></Show>
        </div>
        <Disclosure.Trigger class="ds-plan__toggle" aria-label="Toggle plan">
          <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-plan__chev" />
        </Disclosure.Trigger>
      </div>
      <Progress size="sm" tone={hasError() ? "danger" : done() === total() && total() > 0 ? "success" : "primary"}
        value={done()} max={Math.max(total(), 1)} label="Plan progress" class="ds-plan__progress" />
      <Disclosure.Content class="ds-plan__content">
        <ol class="ds-plan__steps" aria-label="Plan steps">
          <For each={steps()}>{(step, i) => <PlanStepItem step={step} index={i()} onToggle={props.onStepToggle} />}</For>
        </ol>
        <Show when={hasContent(props.actions)}><div class="ds-plan__footer">{props.actions}</div></Show>
      </Disclosure.Content>
    </Disclosure>
  );
}
