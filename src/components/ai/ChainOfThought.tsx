import { Collapsible } from "@kobalte/core/collapsible";
import { For, Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { brain, check, chevronDown } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import { StatusDot } from "../StatusDot";
import "./ChainOfThought.css";

export type ChainOfThoughtStatus = "complete" | "active" | "pending";

export interface ChainOfThoughtProps {
  /** Summary shown in the trigger. */
  title?: JSX.Element;
  children?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

/** Collapsible summary that expands to reveal the agent's reasoning steps. */
export function ChainOfThought(props: ChainOfThoughtProps) {
  return (
    <Collapsible
      class={["ds-cot", props.class]}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
    >
      <Collapsible.Trigger class="ds-cot__trigger">
        <Icon name="brain" fallback={brain} size="sm" class="ds-cot__brain" />
        <span class="ds-cot__title">{props.title ?? "Chain of Thought"}</span>
        <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-cot__chevron" />
      </Collapsible.Trigger>
      <Collapsible.Content class="ds-cot__content">
        <ol class="ds-cot__steps">{props.children}</ol>
      </Collapsible.Content>
    </Collapsible>
  );
}

export interface ChainOfThoughtStepProps {
  label: JSX.Element;
  description?: JSX.Element;
  status?: ChainOfThoughtStatus;
  /** Custom icon replacing the status marker. */
  icon?: JSX.Element;
  children?: JSX.Element;
}

const statusText: Record<ChainOfThoughtStatus, string> = { complete: "Completed", active: "In progress", pending: "Pending" };

export function ChainOfThoughtStep(props: ChainOfThoughtStepProps) {
  const status = () => props.status ?? "complete";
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
  results: string[];
}

/** Row of badges for sources a step searched. */
export function ChainOfThoughtSearchResults(props: ChainOfThoughtSearchResultsProps) {
  return (
    <ul class="ds-cot__results" aria-label="Search results">
      <For each={props.results}>{(r) => (
        <li><Badge tone="info" size="sm">{r}</Badge></li>
      )}</For>
    </ul>
  );
}
