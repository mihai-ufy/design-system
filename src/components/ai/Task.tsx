import { Disclosure } from "../disclosure";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { check, chevronDown, circle, file as fileGlyph, x } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import "./Task.css";

export type TaskStatus = "pending" | "running" | "done" | "error";

/** A usable status, else the part's default: an unknown value used to draw no icon and read "(undefined)". */
const cleanStatus = (value: unknown, fallback: TaskStatus): TaskStatus =>
  value === "pending" || value === "running" || value === "done" || value === "error" ? value : fallback;

/** A non-blank string class, or undefined: a non-string class stringified into the class list. */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

/** Content that draws something: blank text, an empty array of blank text, or no content at all draws nothing. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

export interface TaskProps {
  /** A TaskTrigger and a TaskContent. */
  children?: JSX.Element;
  /** Controlled expanded state: a press then only calls onOpenChange. Default undefined (uncontrolled). */
  open?: boolean;
  /** Initial expanded state when uncontrolled. Default true. */
  defaultOpen?: boolean;
  /** Called with the new state when the trigger is pressed, also when controlled. Only a function counts. */
  onOpenChange?: (open: boolean) => void;
  /** Extra class names on the root <div>. A non-string value draws nothing extra. */
  class?: string;
}

/** Collapsible group of steps an agent takes, open by default. Compose with TaskTrigger and TaskContent. Takes no attributes besides class. */
export function Task(props: TaskProps) {
  return (
    <Disclosure
      class={["ds-task", cleanClass(props.class)]}
      open={props.open}
      defaultOpen={props.defaultOpen ?? true}
      onOpenChange={(open) => { if (typeof props.onOpenChange === "function") props.onOpenChange(open); }}
    >
      {props.children}
    </Disclosure>
  );
}

export interface TaskTriggerProps {
  /** Task title, in the trigger button after the status icon (not a heading element). */
  title: JSX.Element;
  /** Leading icon, labelled for screen readers ("Pending", "In progress", "Completed", "Failed"); "running" spins. Default "pending". Any other value reads as "pending". */
  status?: TaskStatus;
  /** Secondary text after the title, e.g. "3/5 steps". Default none; blank content draws no meta. */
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

/** The button that toggles the task: status icon, title, meta and a decorative chevron. Takes no class or other attributes. */
export function TaskTrigger(props: TaskTriggerProps) {
  return (
    <Disclosure.Trigger class="ds-task__trigger">
      <StatusIcon status={cleanStatus(props.status, "pending")} />
      <span class="ds-task__title">{props.title}</span>
      <Show when={hasContent(props.meta)}><span class="ds-task__meta">{props.meta}</span></Show>
      <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-task__chevron" />
    </Disclosure.Trigger>
  );
}

/** The steps (TaskItems), in a <ul>; unmounted while the task is closed, once its closing animation ends. */
export function TaskContent(props: { children?: JSX.Element }) {
  return (
    <Disclosure.Content class="ds-task__content">
      <ul class="ds-task__list">{props.children}</ul>
    </Disclosure.Content>
  );
}

export interface TaskItemProps extends JSX.HTMLAttributes<HTMLLIElement> {
  /** Default "done"; any other value reads as "done". "running" marks the step aria-current="step" (an aria-current you pass is replaced). */
  status?: TaskStatus;
}

/**
 * One step, an <li> that takes class and other li attributes. Its status is drawn with color and the timeline (dashed
 * while pending), and read out as hidden text after the children ("(Completed)").
 */
export function TaskItem(props: TaskItemProps) {
  const rest = omit(props, "status", "class", "children");
  const status = () => cleanStatus(props.status, "done");
  return (
    <li {...rest} class={["ds-task__item", `ds-task__item--${status()}`, cleanClass(props.class)]}
      aria-current={status() === "running" ? "step" : undefined}>
      {props.children}<span class="ds-task__sr">{` (${STATUS_LABEL[status()]})`}</span>
    </li>
  );
}

/** Inline file chip used inside a TaskItem: an outline mono Badge with a file icon. Takes no class or other attributes. */
export function TaskItemFile(props: { children?: JSX.Element }) {
  return (
    <Show when={hasContent(props.children)}>
      <Badge mono size="sm" tone="outline" class="ds-task__file">
        <Icon name="file" fallback={fileGlyph} size="xs" class="ds-task__file-icon" />
        {props.children}
      </Badge>
    </Show>
  );
}
