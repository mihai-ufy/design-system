import "./Item.css";
import { omit, createContext, useContext } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import { Separator } from "./Separator";

const InGroup = /* @__PURE__ */ createContext(false);

export interface ItemProps extends JSX.HTMLAttributes<HTMLElement> {
  variant?: "default" | "outline" | "muted";
  size?: "default" | "sm";
  /** Render as a link (<a>). */
  href?: string;
  target?: string;
  rel?: string;
  /** Element to render when no href is set. */
  as?: "div" | "li" | "button" | "section";
  /** Button type when rendered as a `<button>` (default "button", so it never submits a surrounding form by accident). */
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

export function Item(props: ItemProps) {
  const rest = omit(props, "variant", "size", "href", "target", "rel", "as", "type", "disabled", "class", "children");
  const variant = () => props.variant ?? "default";
  const size = () => props.size ?? "default";
  const tag = () => (props.href !== undefined && !props.disabled ? "a" : props.as ?? "div");
  const inGroup = useContext(InGroup);
  const interactive = () => tag() === "a" || tag() === "button";
  /** Attributes that depend on the rendered element; spread after `rest` so they win. */
  const own = (): Record<string, unknown> => {
    switch (tag()) {
      case "a": return { href: props.href, target: props.target, rel: props.rel ?? (props.target === "_blank" ? "noopener noreferrer" : undefined) };
      case "button": return { disabled: props.disabled };
      case "section": return {};
      default: return { "aria-disabled": props.disabled ? "true" : undefined };
    }
  };
  const item = () => (
    <Dynamic
      component={tag()}
      type={tag() === "button" ? props.type ?? "button" : undefined}
      role={inGroup && (tag() === "div" || tag() === "section") ? "listitem" : undefined}
      {...rest}
      {...own()}
      data-variant={variant()}
      data-size={size()}
      data-disabled={props.disabled ? "" : undefined}
      data-interactive={interactive() ? "" : undefined}
      class={["ds-item", `ds-item--${variant()}`, `ds-item--${size()}`, props.class]}
    >
      {props.children}
    </Dynamic>
  );
  // In a group (role="list") every item must be a listitem. A link or button keeps its own role, so it gets a
  // listitem wrapper instead.
  return inGroup && interactive() ? <div role="listitem" class="ds-item-group__item">{item()}</div> : item();
}

export function ItemGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <InGroup value={true}><div role="list" {...rest} class={["ds-item-group", props.class]}>{props.children}</div></InGroup>;
}

export interface ItemMediaProps extends JSX.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "icon" | "image";
}
export function ItemMedia(props: ItemMediaProps) {
  const rest = omit(props, "variant", "class", "children");
  const v = () => props.variant ?? "default";
  return <div {...rest} data-variant={v()} class={["ds-item__media", `ds-item__media--${v()}`, props.class]}>{props.children}</div>;
}

export function ItemContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={["ds-item__content", props.class]}>{props.children}</div>;
}

export function ItemTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={["ds-item__title", props.class]}>{props.children}</div>;
}

export function ItemDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class", "children");
  return <p {...rest} class={["ds-item__description", props.class]}>{props.children}</p>;
}

export function ItemActions(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={["ds-item__actions", props.class]}>{props.children}</div>;
}

export function ItemSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <Separator {...rest} class={["ds-item__separator", props.class]} />;
}
