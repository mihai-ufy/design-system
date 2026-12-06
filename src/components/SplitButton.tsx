import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button, type ButtonProps } from "./Button";
import { Menu, type MenuEntry } from "./Menu";
import { Icon } from "../icons/Icon";
import { chevronDown } from "../icons/glyphs";
import "./SplitButton.css";

export interface SplitButtonProps extends Omit<ButtonProps, "shape" | "suffix"> {
  /** Secondary actions shown in the dropdown. */
  items: MenuEntry[];
  /** Accessible name of the dropdown toggle, which also names the menu it opens (default "More actions"). */
  menuLabel?: string;
  children?: JSX.Element;
}

/**
 * Primary action button joined to a dropdown of related actions. `variant`, `size` and `disabled` apply to both halves
 * and `class` to the wrapper; every other Button prop (`onClick`, `loading`, `style`…) goes to the main button.
 */
export function SplitButton(props: SplitButtonProps) {
  const rest = omit(props, "items", "menuLabel", "class");
  const variant = () => props.variant ?? "primary";
  const size = () => props.size ?? "md";
  return (
    <span class={["ds-split", `ds-split--${size()}`, props.class]}>
      <Button {...rest} class="ds-split__main" />
      <Menu
        items={props.items}
        placement="bottom-end"
        disabled={!!props.disabled}
        aria-label={props.menuLabel ?? "More actions"}
        triggerClass={`ds-btn ds-btn--${variant()} ds-btn--${size()} ds-btn--square ds-split__toggle`}
        trigger={<Icon name="chevron-down" fallback={chevronDown} size="sm" />}
      />
    </span>
  );
}
