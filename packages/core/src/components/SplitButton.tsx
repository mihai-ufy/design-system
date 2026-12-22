import { createMemo, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button, type ButtonProps } from "./Button";
import { cleanMenuEntries, hasSelectableMenuEntry, Menu, type MenuEntry } from "./Menu";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { chevronDown } from "@neaguio/design-system-icons/glyphs";
import "./SplitButton.css";

export interface SplitButtonProps extends Omit<ButtonProps, "shape" | "suffix"> {
  /** Secondary actions shown in the dropdown. Non-arrays read as no items; unusable entries drop out. */
  items: MenuEntry[];
  /** Accessible name of the dropdown toggle, which also names the menu it opens (default "More actions"). A blank one reads as the default. */
  menuLabel?: string;
  children?: JSX.Element;
}

const VARIANTS = ["primary", "secondary", "ghost", "danger"] as const;
const SIZES = ["sm", "md", "lg"] as const;

/**
 * Primary action button joined to a dropdown of related actions. `variant`, `size` and `disabled` apply to both halves
 * and `class` to the wrapper; every other Button prop (`onClick`, `loading`, `style`…) goes to the main button.
 * Unknown `variant`/`size` read as `"primary"`/`"md"` and only boolean `true` disables or stretches (`fullWidth`).
 * `fullWidth` stretches the wrapper (the main button takes what the toggle leaves); with no selectable `items`, the
 * toggle is disabled and the main button still works.
 */
export function SplitButton(props: SplitButtonProps) {
  const rest = omit(props, "items", "menuLabel", "class", "variant", "size", "disabled", "fullWidth");
  const clean = createMemo(() => cleanMenuEntries(props.items));
  const variant = () => (VARIANTS as readonly string[]).includes(props.variant ?? "") ? props.variant! : "primary";
  const size = () => (SIZES as readonly string[]).includes(props.size ?? "") ? props.size! : "md";
  const isDisabled = () => props.disabled === true;
  const isFull = () => props.fullWidth === true;
  const menuLabel = () => (typeof props.menuLabel === "string" && props.menuLabel.trim() ? props.menuLabel.trim() : "More actions");
  return (
    <span class={["ds-split", `ds-split--${size()}`, isFull() && "ds-split--full", props.class]}>
      <Button {...rest} variant={variant()} size={size()} shape="square" suffix={undefined} disabled={isDisabled()} fullWidth={isFull()} class="ds-split__main" />
      <Menu
        items={clean()}
        placement="bottom-end"
        disabled={isDisabled() || !hasSelectableMenuEntry(clean())}
        aria-label={menuLabel()}
        triggerClass={`ds-btn ds-btn--${variant()} ds-btn--${size()} ds-btn--square ds-split__toggle`}
        trigger={<Icon name="chevron-down" fallback={chevronDown} size="sm" />}
      />
    </span>
  );
}
