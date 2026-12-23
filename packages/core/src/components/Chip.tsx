import "./Chip.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { x } from "@neaguio/design-system-icons/glyphs";
import { callHandler } from "./callHandler";
import { useControllable } from "./useControllable";
import { cleanClass, hasContent } from "./sanitize";

export type ChipTone = "neutral" | "info" | "success" | "warning" | "danger" | "solid" | "outline";
export type ChipSize = "sm" | "md" | "lg";

export interface ChipProps extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, "onClick"> {
  /** Color treatment. Default "neutral"; any other value reads as "neutral". */
  tone?: ChipTone;
  /** Padding and font size. Default "md"; any other value reads as "md". */
  size?: ChipSize;
  /** Leading icon element. `avatar` wins when both are given. */
  icon?: JSX.Element;
  /** Leading avatar element (usually an `Avatar`). Wins over `icon`. */
  avatar?: JSX.Element;
  /** Only boolean `true` counts: the label becomes a button that toggles `selected`. Default false. */
  selectable?: boolean;
  /** Selected state; setting it makes the chip controlled. Default false. */
  selected?: boolean;
  /** Initial selected state when uncontrolled. Only boolean `true` counts. Default false. */
  defaultSelected?: boolean;
  /** Called with the new selected state when a selectable chip is pressed, also when controlled. Only a function counts. */
  onSelectedChange?: (selected: boolean) => void;
  /** Pressing the label; its presence (or `selectable`) makes the label a button. */
  onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  /** Renders a delete button that calls this. Only a function counts. */
  onDelete?: () => void;
  /** Only boolean `true` counts; disables the label and delete buttons. Default false. */
  disabled?: boolean;
  /** Label. A blank one draws nothing. */
  children?: JSX.Element;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const tones = ["neutral", "info", "success", "warning", "danger", "solid", "outline"] as const;

/** An interactive chip: a label that can be clicked, selected and deleted, unlike the display-only `Badge`. */
export function Chip(props: ChipProps) {
  const rest = omit(props, "tone", "size", "icon", "avatar", "selectable", "selected", "defaultSelected",
    "onSelectedChange", "onClick", "onDelete", "disabled", "children", "class");
  const tone = () => ((tones as readonly string[]).includes(props.tone ?? "") ? props.tone : "neutral");
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  const disabled = () => props.disabled === true;
  const selectable = () => props.selectable === true;
  const clickable = () => typeof props.onClick === "function" || Array.isArray(props.onClick);
  const deletable = () => typeof props.onDelete === "function";
  const [selected, setSelected] = useControllable(
    () => (typeof props.selected === "boolean" ? props.selected : undefined),
    props.defaultSelected === true,
    typeof props.onSelectedChange === "function" ? (v: boolean) => props.onSelectedChange!(v) : undefined,
  );
  // The delete button is named after a text label; anything else falls back to a generic name.
  const deleteLabel = () =>
    typeof props.children === "string" || typeof props.children === "number"
      ? `Remove ${String(props.children).trim()}`
      : "Remove chip";
  return (
    <Show when={hasContent(props.children)}>
      <span
        {...rest}
        class={["ds-chip", `ds-chip--${tone()}`, `ds-chip--${size()}`, selected() && "ds-chip--selected", disabled() && "ds-chip--disabled", cleanClass(props.class)]}
      >
        <Show when={props.avatar}>
          <span class="ds-chip__avatar">{props.avatar}</span>
        </Show>
        <Show when={!props.avatar && hasContent(props.icon)}>
          <span class="ds-chip__icon">{props.icon}</span>
        </Show>
        <Show
          when={clickable() || selectable()}
          fallback={<span class="ds-chip__label">{props.children}</span>}
        >
          <button
            type="button"
            class="ds-chip__button"
            disabled={disabled()}
            aria-pressed={selectable() ? (selected() ? "true" : "false") : undefined}
            onClick={(e) => {
              callHandler(props.onClick, e);
              if (selectable()) setSelected(!selected());
            }}
          >
            {props.children}
          </button>
        </Show>
        <Show when={deletable()}>
          <button
            type="button"
            class="ds-chip__delete"
            aria-label={deleteLabel()}
            disabled={disabled()}
            onClick={() => props.onDelete?.()}
          >
            <Icon name="x" fallback={x} size="xs" />
          </button>
        </Show>
      </span>
    </Show>
  );
}
