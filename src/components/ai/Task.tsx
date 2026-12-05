import { Disclosure } from "../disclosure";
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
    <Disclosure
      class={["ds-task", props.class]}
      open={props.open}
      defaultOpen={props.defaultOpen ?? true}
      onOpenChange={props.onOpenChange}
    >
      {props.children}
    </Disclosure>
  );
}

export interface TaskTriggerProps {
  /** Heading of the task. */
  title: JSX.Element;
  /** Leading icon, labelled for screen readers; "running" spins. Default "pending". */
  status?: TaskStatus;
  /** Secondary text, e.g. "3/5 steps". */
  meta?: JSX.Element;
}

/** What each status is called, for the trigger's icon and each step's hidden status text. */
const STATUS_LABEL: Record<TaskStatus, string> = { pending: "Pending", running: "In progress", done: "Completed", error: "Failed" };

function StatusIcon(props: { status: TaskStatus }) {
  const label = () => STATUS_LABEL[props.status];
  return (
    <span class={["ds-task__status", `ds-task__status--${props.status}`]} data-status={props.status}>
      <Show when={props.status === "running"}><Spinner size="sm" color="current" label={label()} /></Show>
      <Show when={props.status === "done"}>
        <Icon name="check" fallback={check} size="sm" label={label()} />
      </Show>
      <Show when={props.status === "error"}>
        <Icon name="x" fallback={x} size="sm" label={label()} />
      </Show>
      <Show when={props.status === "pending"}>
        <Icon name="circle" fallback={circle} size="sm" label={label()} class="ds-task__pending" />
      </Show>
    </span>
  );
}

export function TaskTrigger(props: TaskTriggerProps) {
  return (
    <Disclosure.Trigger class="ds-task__trigger">
      <StatusIcon status={props.status ?? "pending"} />
      <span class="ds-task__title">{props.title}</span>
      <Show when={props.meta}><span class="ds-task__meta">{props.meta}</span></Show>
      <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-task__chevron" />
    </Disclosure.Trigger>
  );
}

export function TaskContent(props: { children?: JSX.Element }) {
  return (
    <Disclosure.Content class="ds-task__content">
      <ul class="ds-task__list">{props.children}</ul>
    </Disclosure.Content>
  );
}

export interface TaskItemProps extends JSX.HTMLAttributes<HTMLLIElement> {
  /** Default "done"; "running" marks the step aria-current="step". */
  status?: TaskStatus;
}

/** One step. Its status is drawn with color and the timeline, and read out as hidden text ("(Completed)"). */
export function TaskItem(props: TaskItemProps) {
  const rest = omit(props, "status", "class", "children");
  const status = () => props.status ?? "done";
  return (
    <li {...rest} class={["ds-task__item", `ds-task__item--${status()}`, props.class]}
      aria-current={status() === "running" ? "step" : undefined}>
      {props.children}<span class="ds-task__sr">{` (${STATUS_LABEL[status()]})`}</span>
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
