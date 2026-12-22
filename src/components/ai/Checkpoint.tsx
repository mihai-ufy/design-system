import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { bookmark } from "../../icons/glyphs";
import { Button, type ButtonProps } from "../Button";
import { Tooltip } from "../Tooltip";
import "./Checkpoint.css";

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Collapse. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/** A non-blank string, or undefined: a whitespace-only class or name would draw nothing usable. */
const nonBlank = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

export interface CheckpointProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Marks this checkpoint as the one currently restored/active. Default false; only boolean `true` counts. */
  active?: boolean;
}

/** A marked point in a conversation: icon, label/actions and a rule. Compose with CheckpointIcon, CheckpointLabel and CheckpointTrigger. A blank one draws nothing, not a stray rule. */
export function Checkpoint(props: CheckpointProps) {
  const rest = omit(props, "active", "class", "children");
  return (
    <Show when={hasContent(props.children)}>
      <div {...rest} class={["ds-checkpoint", props.active === true && "ds-checkpoint--active", nonBlank(props.class)]}>
        {props.children}
        <span class="ds-checkpoint__rule" aria-hidden="true" />
      </div>
    </Show>
  );
}

export function CheckpointIcon(props: { children?: JSX.Element }) {
  return <span class="ds-checkpoint__icon"><Show when={hasContent(props.children)} fallback={<Icon name="bookmark" fallback={bookmark} size="xs" />}>{props.children}</Show></span>;
}

export function CheckpointLabel(props: { children?: JSX.Element }) {
  // A blank label would still take a flex slot and push the rule out of a narrow host.
  return <Show when={hasContent(props.children)}><span class="ds-checkpoint__label">{props.children}</span></Show>;
}

export interface CheckpointTriggerProps extends ButtonProps {
  /** Tooltip text shown on hover/focus. A blank one draws no tooltip. */
  tooltip?: JSX.Element;
}

/** Ghost button (with optional tooltip) that restores the conversation to this checkpoint. Unnamed and blank draws nothing, not an empty button. */
export function CheckpointTrigger(props: CheckpointTriggerProps) {
  const rest = omit(props, "tooltip", "children");
  const named = () => !!nonBlank(props["aria-label"]) || !!nonBlank(props["aria-labelledby"]);
  const btn = () => (
    <Button variant="ghost" size="sm" {...rest}>
      {props.children}
    </Button>
  );
  return (
    <Show when={hasContent(props.children) || named()}>
      <Show when={hasContent(props.tooltip)} fallback={btn()}>
        <Tooltip content={props.tooltip}>{btn()}</Tooltip>
      </Show>
    </Show>
  );
}
