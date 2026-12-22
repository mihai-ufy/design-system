import { Disclosure } from "../disclosure";
import { For, Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { brain, check, chevronDown } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import { StatusDot } from "../StatusDot";
import "./ChainOfThought.css";

export type ChainOfThoughtStatus = "complete" | "active" | "pending";

/** A usable status, else the part's default: an unknown value used to draw an unstyled marker and read "(undefined)". */
const cleanStatus = (value: unknown, fallback: ChainOfThoughtStatus): ChainOfThoughtStatus =>
  value === "complete" || value === "active" || value === "pending" ? value : fallback;

/** A non-blank string class, or undefined: a non-string class stringified into the class list. */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** The summary: a blank string title reads as the default, any other title (element or text) is kept. */
const cleanTitle = (value: unknown): JSX.Element =>
  typeof value === "string" && !value.trim() ? "Chain of Thought" : (value ?? "Chain of Thought");

/** Only non-blank strings, trimmed, first occurrence kept: a non-array used to draw one badge per character, and duplicates/blank entries drew empty or repeated badges. */
const cleanResults = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>(), out: string[] = [];
  for (const v of value) if (typeof v === "string" && v.trim() && !seen.has(v.trim())) { seen.add(v.trim()); out.push(v.trim()); }
  return out;
};

export interface ChainOfThoughtProps {
  /** Summary shown in the trigger. A blank string reads as "Chain of Thought". */
  title?: JSX.Element;
  children?: JSX.Element;
  /** Controlled expanded state. Only a boolean counts; anything else reads as uncontrolled. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. Only boolean `true` counts. */
  defaultOpen?: boolean;
  /** Called when the user toggles the panel. Only a function counts. */
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

/** Collapsible summary that expands to reveal the agent's reasoning steps. */
export function ChainOfThought(props: ChainOfThoughtProps) {
  return (
    <Disclosure
      class={["ds-cot", cleanClass(props.class)]}
      open={typeof props.open === "boolean" ? props.open : undefined}
      defaultOpen={props.defaultOpen === true}
      onOpenChange={(open) => { if (typeof props.onOpenChange === "function") props.onOpenChange(open); }}
    >
      <Disclosure.Trigger class="ds-cot__trigger">
        <Icon name="brain" fallback={brain} size="sm" class="ds-cot__brain" />
        <span class="ds-cot__title">{cleanTitle(props.title)}</span>
        <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-cot__chevron" />
      </Disclosure.Trigger>
      <Disclosure.Content class="ds-cot__content">
        <ol class="ds-cot__steps">{props.children}</ol>
      </Disclosure.Content>
    </Disclosure>
  );
}

export interface ChainOfThoughtStepProps {
  label: JSX.Element;
  description?: JSX.Element;
  /** Any other value reads as "complete". */
  status?: ChainOfThoughtStatus;
  /** Custom icon replacing the status marker. */
  icon?: JSX.Element;
  children?: JSX.Element;
}

const statusText: Record<ChainOfThoughtStatus, string> = { complete: "Completed", active: "In progress", pending: "Pending" };

export function ChainOfThoughtStep(props: ChainOfThoughtStepProps) {
  const status = () => cleanStatus(props.status, "complete");
  return (
    <li class={["ds-cot__step", `ds-cot__step--${status()}`]} aria-current={status() === "active" ? "step" : undefined}>
      <span class="ds-cot__marker" aria-hidden="true">
        <Switch fallback={<StatusDot tone="neutral" />}>
          <Match when={props.icon}>{props.icon}</Match>
          <Match when={status() === "active"}><Spinner size="sm" color="current" /></Match>
          <Match when={status() === "complete"}><Icon name="check" fallback={check} size="xs" class="ds-cot__check" /></Match>
        </Switch>
      </span>
      <div class="ds-cot__body">
        <div class="ds-cot__label">
          {props.label}<span class="ds-cot__sr">{` (${statusText[status()]})`}</span>
        </div>
        <Show when={props.description}><div class="ds-cot__desc">{props.description}</div></Show>
        <Show when={props.children}><div class="ds-cot__extra">{props.children}</div></Show>
      </div>
    </li>
  );
}

export interface ChainOfThoughtSearchResultsProps {
  /** Source names rendered as badges. Non-arrays read as none; only non-blank strings count, trimmed and deduplicated. */
  results: string[];
}

/** Row of badges for sources a step searched; draws nothing when there is no usable result. */
export function ChainOfThoughtSearchResults(props: ChainOfThoughtSearchResultsProps) {
  const results = () => cleanResults(props.results);
  return (
    <Show when={results().length > 0}>
      <ul class="ds-cot__results" aria-label="Search results">
        <For each={results()}>{(r) => (
          <li><Badge tone="info" size="sm">{r}</Badge></li>
        )}</For>
      </ul>
    </Show>
  );
}
