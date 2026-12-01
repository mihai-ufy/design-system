import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button, type ButtonProps } from "../Button";
import { Tooltip } from "../Tooltip";
import "./Checkpoint.css";

export interface CheckpointProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Marks this checkpoint as the one currently restored/active. */
  active?: boolean;
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 2.5h8v11l-4-3-4 3z" />
    </svg>
  );
}

/** A marked point in a conversation: icon, label/actions and a rule. Compose with CheckpointIcon, CheckpointLabel and CheckpointTrigger. */
export function Checkpoint(props: CheckpointProps) {
  const rest = omit(props, "active", "class", "children");
  return (
    <div {...rest} class={["ds-checkpoint", props.active && "ds-checkpoint--active", props.class]}>
      {props.children}
      <span class="ds-checkpoint__rule" aria-hidden="true" />
    </div>
  );
}

export function CheckpointIcon(props: { children?: JSX.Element }) {
  return <span class="ds-checkpoint__icon"><Show when={props.children} fallback={<BookmarkIcon />}>{props.children}</Show></span>;
}

export function CheckpointLabel(props: { children?: JSX.Element }) {
  return <span class="ds-checkpoint__label">{props.children}</span>;
}

export interface CheckpointTriggerProps extends ButtonProps {
  /** Tooltip text shown on hover/focus. */
  tooltip?: JSX.Element;
}

/** Ghost button (with optional tooltip) that restores the conversation to this checkpoint. */
export function CheckpointTrigger(props: CheckpointTriggerProps) {
  const rest = omit(props, "tooltip", "children");
  const btn = () => (
    <Button variant="ghost" size="sm" {...rest}>
      {props.children}
    </Button>
  );
  return (
    <Show when={props.tooltip} fallback={btn()}>
      <Tooltip content={props.tooltip}>{btn()}</Tooltip>
    </Show>
  );
}
