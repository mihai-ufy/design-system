import "./List.css";
import { Show, createContext, omit, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, cleanString, hasContent } from "./sanitize";

const ListDense = /* @__PURE__ */ createContext<() => boolean>(() => false);

const oneOf = <T extends readonly string[]>(list: T, value: string | undefined, fallback: T[number]): T[number] =>
  (list as readonly string[]).includes(value ?? "") ? (value as T[number]) : fallback;

export interface ListProps extends Omit<JSX.HTMLAttributes<HTMLUListElement>, "class"> {
  /** Tighter rows: smaller item padding and icon/avatar columns. Only boolean `true` counts. Default false. */
  dense?: boolean;
  /** No vertical padding on the list itself. Only boolean `true` counts. Default false. */
  disablePadding?: boolean;
  /** Accessible name of the list. A blank or non-string name draws no attribute. */
  "aria-label"?: string;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

/**
 * A list container, MUI's List in this system: a `<ul>` whose rows are `ListItem` (plain) or
 * `ListItemButton` (pressable), with `ListItemIcon`/`ListItemAvatar`/`ListItemText` slots inside a row,
 * `ListSubheader` headings and `ListDivider` rules between them. A `List` may nest inside a `ListItem`.
 * `dense` reaches every row through context, so a nested list opts in on its own. Degenerate props read
 * as defaults: only boolean `true` counts for `dense`/`disablePadding`, and blank labels draw nothing.
 */
export function List(props: ListProps) {
  const rest = omit(props, "dense", "disablePadding", "aria-label", "class", "children");
  const dense = () => props.dense === true;
  return (
    <ListDense value={dense}>
      <ul
        {...rest}
        aria-label={cleanString(props["aria-label"])}
        data-dense={dense() ? "" : undefined}
        data-disable-padding={props.disablePadding === true ? "" : undefined}
        class={["ds-list", dense() && "ds-list--dense", props.disablePadding === true && "ds-list--no-padding", cleanClass(props.class)]}
      >
        {props.children}
      </ul>
    </ListDense>
  );
}

export interface ListItemProps extends Omit<JSX.HTMLAttributes<HTMLLIElement>, "class" | "children"> {
  /** Tighter row than the surrounding `List`. Only boolean `true` counts; otherwise the list's `dense` applies. */
  dense?: boolean;
  /** No horizontal padding on this row. Only boolean `true` counts. Default false. */
  disableGutters?: boolean;
  /** Only boolean `true` disables: the row dims and is marked `aria-disabled`. Default false. */
  disabled?: boolean;
  /** Trailing control (a switch, a button) drawn at the row's right edge. Blank content draws nothing. */
  secondaryAction?: JSX.Element;
  /** Extra class on the row. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** One plain row in a `List`: a flex `<li>` holding icon/avatar/text slots and an optional trailing action. */
export function ListItem(props: ListItemProps) {
  const rest = omit(props, "dense", "disableGutters", "disabled", "secondaryAction", "class", "children");
  const parentDense = useContext(ListDense);
  const dense = () => props.dense === true || parentDense();
  const disabled = () => props.disabled === true;
  return (
    <li
      {...rest}
      aria-disabled={disabled() ? "true" : undefined}
      data-dense={dense() ? "" : undefined}
      data-disabled={disabled() ? "" : undefined}
      class={["ds-list-item", dense() && "ds-list-item--dense", props.disableGutters === true && "ds-list-item--no-gutters", cleanClass(props.class)]}
    >
      {props.children}
      <Show when={hasContent(props.secondaryAction)}>
        <div class="ds-list-item__action">{props.secondaryAction}</div>
      </Show>
    </li>
  );
}

export interface ListItemButtonProps extends Omit<JSX.HTMLAttributes<HTMLButtonElement>, "class" | "children"> {
  /** Tighter row than the surrounding `List`. Only boolean `true` counts; otherwise the list's `dense` applies. */
  dense?: boolean;
  /** No horizontal padding on this row. Only boolean `true` counts. Default false. */
  disableGutters?: boolean;
  /** Only boolean `true` disables the button. Default false. */
  disabled?: boolean;
  /** Marks the current destination: `aria-current="true"` and the selected style. Only boolean `true` counts. */
  selected?: boolean;
  /** Extra class on the button. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** A pressable row in a `List`: an `<li>` wrapping a full-width `<button type="button">`, so it is a valid
 *  list child and a single keyboard tab stop. Activation happens on press; arrows do not move between rows. */
export function ListItemButton(props: ListItemButtonProps) {
  const rest = omit(props, "dense", "disableGutters", "disabled", "selected", "class", "children");
  const parentDense = useContext(ListDense);
  const dense = () => props.dense === true || parentDense();
  const disabled = () => props.disabled === true;
  const selected = () => props.selected === true;
  return (
    <li class="ds-list-item-button">
      <button
        {...rest}
        type="button"
        disabled={disabled() || undefined}
        aria-current={selected() ? "true" : undefined}
        data-dense={dense() ? "" : undefined}
        data-selected={selected() ? "" : undefined}
        class={["ds-list-item-button__button", dense() && "ds-list-item-button--dense", props.disableGutters === true && "ds-list-item-button--no-gutters", selected() && "ds-list-item-button--selected", cleanClass(props.class)]}
      >
        {props.children}
      </button>
    </li>
  );
}

export interface ListItemIconProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra class on the icon slot. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** Leading icon slot of a row: a fixed-width column so text aligns across rows. Blank content draws nothing. */
export function ListItemIcon(props: ListItemIconProps) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasContent(props.children)}>
      <div {...rest} aria-hidden="true" class={["ds-list-item__icon", cleanClass(props.class)]}>{props.children}</div>
    </Show>
  );
}

export interface ListItemAvatarProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Extra class on the avatar slot. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** Leading avatar slot of a row: a 40px column (32px dense). Blank content draws nothing. */
export function ListItemAvatar(props: ListItemAvatarProps) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasContent(props.children)}>
      <div {...rest} class={["ds-list-item__avatar", cleanClass(props.class)]}>{props.children}</div>
    </Show>
  );
}

export interface ListItemTextProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "class" | "children"> {
  /** Main line. A blank or non-string value draws no primary line; `children` then become the primary line. */
  primary?: JSX.Element;
  /** Supporting line under `primary`. A blank or non-string value draws no secondary line. */
  secondary?: JSX.Element;
  /** Ellipsize the primary line instead of wrapping. Only boolean `true` counts. Default false. */
  primaryNoWrap?: boolean;
  /** Extra class on the text block. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** The text block of a row: a `primary` line with an optional muted `secondary` line under it. A block with
 *  neither draws nothing; without `primary`, `children` take its place. */
export function ListItemText(props: ListItemTextProps) {
  const rest = omit(props, "primary", "secondary", "primaryNoWrap", "class", "children");
  const primary = () => (hasContent(props.primary) ? props.primary : props.children);
  return (
    <Show when={hasContent(props.primary) || hasContent(props.secondary) || hasContent(props.children)}>
      <div {...rest} class={["ds-list-item__text", cleanClass(props.class)]}>
        <Show when={hasContent(primary())}>
          <span class={["ds-list-item__primary", props.primaryNoWrap === true && "ds-list-item__primary--nowrap"]}>{primary()}</span>
        </Show>
        <Show when={hasContent(props.secondary)}>
          <span class="ds-list-item__secondary">{props.secondary}</span>
        </Show>
      </div>
    </Show>
  );
}

export interface ListSubheaderProps extends Omit<JSX.HTMLAttributes<HTMLLIElement>, "class" | "children"> {
  /** Sticks to the top of a scrolling ancestor while its group scrolls. Only boolean `true` counts. Default false. */
  sticky?: boolean;
  /** Extra class on the subheader. Blank or non-string values draw nothing. */
  class?: string;
  children?: JSX.Element;
}

/** A heading row inside a `List`: an `<li>` set apart in muted small caps. Blank content draws nothing. */
export function ListSubheader(props: ListSubheaderProps) {
  const rest = omit(props, "sticky", "class", "children");
  return (
    <Show when={hasContent(props.children)}>
      <li {...rest} class={["ds-list-subheader", props.sticky === true && "ds-list-subheader--sticky", cleanClass(props.class)]}>{props.children}</li>
    </Show>
  );
}

export interface ListDividerProps extends Omit<JSX.HTMLAttributes<HTMLLIElement>, "class"> {
  /** `full` spans the row, `middle` leaves the icon column clear, `inset` starts after the icon column.
   *  Any other value reads as "full". Default "full". */
  variant?: "full" | "middle" | "inset";
  /** Extra class on the divider. Blank or non-string values draw nothing. */
  class?: string;
}

/** A rule between rows: a purely visual `<li role="separator">`, `aria-hidden` so it adds no noise to the list. */
export function ListDivider(props: ListDividerProps) {
  const rest = omit(props, "variant", "class", "children");
  const variant = () => oneOf(["full", "middle", "inset"] as const, props.variant, "full");
  return (
    <li
      {...rest}
      role="separator"
      aria-hidden="true"
      data-variant={variant()}
      class={["ds-list-divider", `ds-list-divider--${variant()}`, cleanClass(props.class)]}
    />
  );
}
