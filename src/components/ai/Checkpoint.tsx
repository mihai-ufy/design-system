import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { bookmark } from "../../icons/glyphs";
import { Button, type ButtonProps } from "../Button";
import { Tooltip } from "../Tooltip";
import "./Checkpoint.css";

export interface CheckpointProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Marks this checkpoint as the one currently restored: the text and the rule take the primary color. @default false */
  active?: boolean;
}

/**
 * A marked point in a conversation: a `<div>` holding its children (CheckpointIcon, CheckpointLabel, CheckpointTrigger)
 * followed by a decorative rule (`aria-hidden`) that fills the rest of the row. It has no role: `separator` would make
 * its children presentational and hide the trigger. Other attributes are forwarded to the div.
 */
export function Checkpoint(props: CheckpointProps) {
  const rest = omit(props, "active", "class", "children");
  return (
    <div {...rest} class={["ds-checkpoint", props.active && "ds-checkpoint--active", props.class]}>
      {props.children}
      <span class="ds-checkpoint__rule" aria-hidden="true" />
    </div>
  );
}

/** The icon slot: its children, or by default a bookmark icon (`aria-hidden`). Takes no class or other attributes. */
export function CheckpointIcon(props: { children?: JSX.Element }) {
  return <span class="ds-checkpoint__icon"><Show when={props.children} fallback={<Icon name="bookmark" fallback={bookmark} size="xs" />}>{props.children}</Show></span>;
}

/** Small text that doesn't wrap, such as a timestamp. Takes no class or other attributes. */
export function CheckpointLabel(props: { children?: JSX.Element }) {
  return <span class="ds-checkpoint__label">{props.children}</span>;
}

export interface CheckpointTriggerProps extends ButtonProps {
  /**
   * Wraps the button in a Tooltip with this content: it opens at once on keyboard focus, after 300 ms on hover, and
   * describes the button (`aria-describedby`) while open.
   */
  tooltip?: JSX.Element;
}

/**
 * The restore button: a Button with `variant` "ghost" and `size` "sm" unless you pass others; every Button prop and
 * attribute (`onClick`, `aria-label`, `aria-disabled`, `class`...) goes to the `<button>`. It restores nothing by
 * itself: do that in `onClick`.
 */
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
