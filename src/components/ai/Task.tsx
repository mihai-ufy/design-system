import { Collapsible } from "@kobalte/core/collapsible";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import "./Task.css";

export type TaskStatus = "pending" | "running" | "done" | "error";

export interface TaskProps {
  children?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

/** Collapsible group of steps an agent takes. Compose with TaskTrigger and TaskContent. */
export function Task(props: TaskProps) {
  return (
    <Collapsible
      class={`ds-task ${props.class ?? ""}`}
      open={props.open}
      defaultOpen={props.defaultOpen ?? true}
      onOpenChange={props.onOpenChange}
    >
      {props.children}
    </Collapsible>
  );
}

export interface TaskTriggerProps {
  title: JSX.Element;
  status?: TaskStatus;
  /** Secondary text, e.g. "3/5 steps". */
  meta?: JSX.Element;
}

function StatusIcon(props: { status: TaskStatus }) {
  return (
    <span class={`ds-task__status ds-task__status--${props.status}`} data-status={props.status}>
      <Show when={props.status === "running"}><Spinner size="sm" color="current" label="In progress" /></Show>
      <Show when={props.status === "done"}>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Completed"><path d="M3.5 8.5l3 3 6-7" /></svg>
      </Show>
      <Show when={props.status === "error"}>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" role="img" aria-label="Failed"><path d="M4 4l8 8M12 4l-8 8" /></svg>
      </Show>
      <Show when={props.status === "pending"}>
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" role="img" aria-label="Pending"><circle cx="8" cy="8" r="5" /></svg>
      </Show>
    </span>
  );
}

export function TaskTrigger(props: TaskTriggerProps) {
  return (
    <Collapsible.Trigger class="ds-task__trigger">
      <StatusIcon status={props.status ?? "pending"} />
      <span class="ds-task__title">{props.title}</span>
      <Show when={props.meta}><span class="ds-task__meta">{props.meta}</span></Show>
      <svg class="ds-task__chevron" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
    </Collapsible.Trigger>
  );
}

export function TaskContent(props: { children?: JSX.Element }) {
  return (
    <Collapsible.Content class="ds-task__content">
      <ul class="ds-task__list">{props.children}</ul>
    </Collapsible.Content>
  );
}

export interface TaskItemProps extends JSX.HTMLAttributes<HTMLLIElement> {
  status?: TaskStatus;
}

export function TaskItem(props: TaskItemProps) {
  const rest = omit(props, "status", "class", "children");
  return (
    <li {...rest} class={`ds-task__item ds-task__item--${props.status ?? "done"} ${props.class ?? ""}`}
      aria-current={props.status === "running" ? "step" : undefined}>
      {props.children}
    </li>
  );
}

/** Inline file chip used inside a TaskItem. */
export function TaskItemFile(props: { children?: JSX.Element }) {
  return (
    <Badge mono size="sm" tone="outline" class="ds-task__file">
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M4 1.75h5l3 3v9.5H4z M9 1.75v3h3" /></svg>
      {props.children}
    </Badge>
  );
}
