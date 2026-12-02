import { Collapsible } from "@kobalte/core/collapsible";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { check, chevronDown, circle, file as fileGlyph, x } from "../../icons/glyphs";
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
      class={["ds-task", props.class]}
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
    <span class={["ds-task__status", `ds-task__status--${props.status}`]} data-status={props.status}>
      <Show when={props.status === "running"}><Spinner size="sm" color="current" label="In progress" /></Show>
      <Show when={props.status === "done"}>
        <Icon name="check" fallback={check} size="sm" label="Completed" />
      </Show>
      <Show when={props.status === "error"}>
        <Icon name="x" fallback={x} size="sm" label="Failed" />
      </Show>
      <Show when={props.status === "pending"}>
        <Icon name="circle" fallback={circle} size="sm" label="Pending" class="ds-task__pending" />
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
      <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-task__chevron" />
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
    <li {...rest} class={["ds-task__item", `ds-task__item--${props.status ?? "done"}`, props.class]}
      aria-current={props.status === "running" ? "step" : undefined}>
      {props.children}
    </li>
  );
}

/** Inline file chip used inside a TaskItem. */
export function TaskItemFile(props: { children?: JSX.Element }) {
  return (
    <Badge mono size="sm" tone="outline" class="ds-task__file">
      <Icon name="file" fallback={fileGlyph} size="xs" class="ds-task__file-icon" />
      {props.children}
    </Badge>
  );
}
