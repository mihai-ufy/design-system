import "./Item.css";
import { omit, createContext, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Separator } from "./Separator";


const InGroup = createContext(false);

const cx = (base: string, extra?: unknown) => `${base} ${typeof extra === "string" ? extra : ""}`.trim();

export interface ItemProps extends JSX.HTMLAttributes<HTMLElement> {
  variant?: "default" | "outline" | "muted";
  size?: "default" | "sm";
  /** Render as a link (<a>). */
  href?: string;
  target?: string;
  rel?: string;
  /** Element to render when no href is set. */
  as?: "div" | "li" | "button" | "section";
  disabled?: boolean;
}

export function Item(props: ItemProps) {
  const rest = omit(props, "variant", "size", "href", "target", "rel", "as", "disabled", "class", "children");
  const variant = () => props.variant ?? "default";
  const size = () => props.size ?? "default";
  const tag = () => (props.href !== undefined && !props.disabled ? "a" : props.as ?? "div");
  const inGroup = useContext(InGroup);
  const interactive = () => tag() === "a" || tag() === "button";
  const cls = () => cx(`ds-item ds-item--${variant()} ds-item--${size()}`, props.class);
  const common = () => ({
    "data-variant": variant(),
    "data-size": size(),
    "data-disabled": props.disabled ? "" : undefined,
    "data-interactive": interactive() ? "" : undefined,
  });
  return (
    <>
      {tag() === "a" ? (
        <a {...(rest as any)} {...common()} class={cls()} href={props.href} target={props.target}
          rel={props.rel ?? (props.target === "_blank" ? "noopener noreferrer" : undefined)}>{props.children}</a>
      ) : tag() === "button" ? (
        <button type="button" {...(rest as any)} {...common()} class={cls()} disabled={props.disabled}>{props.children}</button>
      ) : tag() === "li" ? (
        <li {...(rest as any)} {...common()} class={cls()} aria-disabled={props.disabled ? "true" : undefined}>{props.children}</li>
      ) : tag() === "section" ? (
        <section role={inGroup ? "listitem" : undefined} {...(rest as any)} {...common()} class={cls()}>{props.children}</section>
      ) : (
        <div role={inGroup ? "listitem" : undefined} {...(rest as any)} {...common()} class={cls()} aria-disabled={props.disabled ? "true" : undefined}>{props.children}</div>
      )}
    </>
  );
}

export function ItemGroup(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <InGroup value={true}><div role="list" {...rest} class={cx("ds-item-group", props.class)}>{props.children}</div></InGroup>;
}

export interface ItemMediaProps extends JSX.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "icon" | "image";
}
export function ItemMedia(props: ItemMediaProps) {
  const rest = omit(props, "variant", "class", "children");
  const v = () => props.variant ?? "default";
  return <div {...rest} data-variant={v()} class={cx(`ds-item__media ds-item__media--${v()}`, props.class)}>{props.children}</div>;
}

export function ItemContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={cx("ds-item__content", props.class)}>{props.children}</div>;
}

export function ItemTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={cx("ds-item__title", props.class)}>{props.children}</div>;
}

export function ItemDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class", "children");
  return <p {...rest} class={cx("ds-item__description", props.class)}>{props.children}</p>;
}

export function ItemActions(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <div {...rest} class={cx("ds-item__actions", props.class)}>{props.children}</div>;
}

export function ItemSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <Separator {...rest} class={cx("ds-item__separator", props.class)} />;
}
