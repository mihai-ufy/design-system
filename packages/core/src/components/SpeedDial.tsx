import "./SpeedDial.css";
import { For, Show, createMemo, createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { plus, x } from "@neaguio/design-system-icons/glyphs";
import { callHandler } from "./callHandler";
import { useControllable } from "./useControllable";
import { cleanClass, cleanString, hasContent } from "./sanitize";

export type SpeedDialDirection = "up" | "down" | "left" | "right";

export interface SpeedDialAction {
  /** Accessible name and visible label of the action button. A blank or non-string label drops the action. */
  label: string;
  /** Icon drawn beside the label. Blank or empty icons draw no icon slot. */
  icon?: JSX.Element;
  /** Pressing the action. Only a function counts. The dial closes and focus returns to the main button. */
  onClick?: () => void;
  /** Only boolean `true` counts: the action cannot be pressed. */
  disabled?: boolean;
}

export interface SpeedDialProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
  /** Actions revealed by the main button. Non-arrays read as no actions, and a dial with none draws nothing. */
  actions: SpeedDialAction[];
  /** Accessible name of the main button. A blank or non-string name reads as "Actions". */
  label?: string;
  /** Icon of the main button when closed. Defaults to a plus; blank or empty values draw the default. */
  icon?: JSX.Element;
  /** Icon of the main button when open. Defaults to a cross; blank or empty values draw the default. */
  openIcon?: JSX.Element;
  /** Open state (controlled). Only boolean `true` counts as open; leave undefined for uncontrolled. */
  open?: boolean;
  /** Initially open when uncontrolled. Only boolean `true` counts. Default false. */
  defaultOpen?: boolean;
  /** Called with the new open state on toggle, Escape or an action press, also when controlled. Only a function counts. */
  onOpenChange?: (open: boolean) => void;
  /** Side the actions expand towards. Default "up"; any other value reads as "up". */
  direction?: SpeedDialDirection;
  /** Only boolean `true` counts: the main button and every action are disabled. */
  disabled?: boolean;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const directions = ["up", "down", "left", "right"] as const;

/**
 * A floating action button that expands into a row or column of action buttons, MUI's SpeedDial in this system.
 * The actions stay in flow beside the button (no portal or viewport flipping): the root is a flex stack laid
 * out by `direction`, so the dial composes inside a page or a card. The main button is a disclosure trigger —
 * `aria-expanded` / `aria-controls`, Escape closes and returns focus, pressing an action runs it, closes and
 * returns focus to the main button. Only boolean `true` opens or disables, unknown directions read as "up".
 */
export function SpeedDial(props: SpeedDialProps) {
  const rest = omit(props, "actions", "label", "icon", "openIcon", "open", "defaultOpen", "onOpenChange", "direction", "disabled", "class", "onKeyDown");
  const uid = createUniqueId();
  const actionsId = `ds-speed-dial-${uid}-actions`;
  const cleaned = createMemo<SpeedDialAction[]>(() => {
    if (!Array.isArray(props.actions)) return [];
    const out: SpeedDialAction[] = [];
    for (const raw of props.actions) {
      if (!raw || typeof raw !== "object") continue;
      const r = raw as Partial<SpeedDialAction> & { label?: unknown; onClick?: unknown; disabled?: unknown };
      const label = cleanString(r.label);
      if (!label) continue;
      out.push({
        label,
        ...(hasContent(r.icon) ? { icon: r.icon } : {}),
        ...(typeof r.onClick === "function" ? { onClick: r.onClick as () => void } : {}),
        disabled: r.disabled === true,
      });
    }
    return out;
  });
  const [open, setOpen] = useControllable(
    () => (props.open === undefined ? undefined : props.open === true),
    props.defaultOpen === true,
    typeof props.onOpenChange === "function" ? (v: boolean) => props.onOpenChange!(v) : undefined,
  );
  const direction = () => (directions as readonly string[]).includes(props.direction ?? "") ? props.direction! : "up";
  const disabled = () => props.disabled === true;
  const ariaLabel = () => cleanString(props.label) ?? "Actions";
  let fab: HTMLButtonElement | undefined;
  const closeAndFocus = () => { setOpen(false); fab?.focus(); };
  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    callHandler(props.onKeyDown, e);
    if (e.defaultPrevented || e.key !== "Escape" || !open()) return;
    e.preventDefault();
    closeAndFocus();
  };
  return (
    <Show when={cleaned().length > 0}>
      <div
        {...rest}
        onKeyDown={onKeyDown}
        class={["ds-speed-dial", `ds-speed-dial--${direction()}`, cleanClass(props.class)]}
      >
        <button
          ref={fab}
          type="button"
          class="ds-speed-dial__fab"
          aria-label={ariaLabel()}
          aria-expanded={open() ? "true" : "false"}
          aria-haspopup="true"
          aria-controls={open() ? actionsId : undefined}
          disabled={disabled()}
          onClick={() => { if (!disabled()) setOpen(!open()); }}
        >
          <Show
            when={open()}
            fallback={<Show when={hasContent(props.icon)} fallback={<Icon name="plus" fallback={plus} />}><span class="ds-speed-dial__icon" aria-hidden="true">{props.icon}</span></Show>}
          >
            <Show when={hasContent(props.openIcon)} fallback={<Icon name="x" fallback={x} />}><span class="ds-speed-dial__icon" aria-hidden="true">{props.openIcon}</span></Show>
          </Show>
        </button>
        <Show when={open()}>
          <div class="ds-speed-dial__actions" id={actionsId} role="group" aria-label={ariaLabel()}>
            <For each={cleaned()}>
              {(action) => (
                <button
                  type="button"
                  class="ds-speed-dial__action"
                  aria-label={action.label}
                  disabled={disabled() || action.disabled === true}
                  onClick={() => {
                    if (disabled() || action.disabled === true) return;
                    action.onClick?.();
                    closeAndFocus();
                  }}
                >
                  <Show when={hasContent(action.icon)}>
                    <span class="ds-speed-dial__icon" aria-hidden="true">{action.icon}</span>
                  </Show>
                  <span class="ds-speed-dial__action-label">{action.label}</span>
                </button>
              )}
            </For>
          </div>
        </Show>
      </div>
    </Show>
  );
}
