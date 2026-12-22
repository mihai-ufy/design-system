import "./Item.css";
import { omit, createContext, useContext, Show } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import { Separator } from "./Separator";

const InGroup = /* @__PURE__ */ createContext(false);

const variants = ["default", "outline", "muted"] as const;
const sizes = ["default", "sm"] as const;
const tags = ["div", "li", "button", "section"] as const;
const types = ["button", "submit", "reset"] as const;
const mediaVariants = ["default", "icon", "image"] as const;

const oneOf = <T extends readonly string[]>(list: T, value: string | undefined, fallback: T[number]): T[number] =>
  (list as readonly string[]).includes(value ?? "") ? (value as T[number]) : fallback;

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped, so an item never draws a dead or scriptable link.
 * Tabs and newlines are stripped and leading C0 controls/spaces ignored first, as the URL parser does,
 * so `java\tscript:` and `  javascript:` do not slip past the scheme test. As in ContextCard and Sources.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/** Children that draw nothing: blank text, an empty array of blank text, or no children at all. */
function hasChildren(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasChildren);
  return true;
}

export interface ItemProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Visual style: transparent, bordered, or filled. An unknown variant reads as "default". */
  variant?: "default" | "outline" | "muted";
  /** Padding and gap density. An unknown size reads as "default". */
  size?: "default" | "sm";
  /** Render as a link (<a>). A blank or dangerous (`javascript:`/`data:`/`vbscript:`) target renders no link. */
  href?: string;
  target?: string;
  rel?: string;
  /** Element to render when no href is set. An unknown element reads as "div". */
  as?: "div" | "li" | "button" | "section";
  /** Button type when rendered as a `<button>` (default "button", so it never submits a surrounding form by accident). An unknown type reads as "button". */
  type?: "button" | "submit" | "reset";
  /** Only the boolean `true` disables; a truthy string such as `"false"` does not. */
  disabled?: boolean;
}

export function Item(props: ItemProps) {
  const rest = omit(props, "variant", "size", "href", "target", "rel", "as", "type", "disabled", "class", "children");
  const variant = () => oneOf(variants, props.variant, "default");
  const size = () => oneOf(sizes, props.size, "default");
  const disabled = () => props.disabled === true;
  const href = () => safeHref(props.href);
  const tag = () => (href() !== undefined && !disabled() ? "a" : oneOf(tags, props.as, "div"));
  const inGroup = useContext(InGroup);
  const interactive = () => tag() === "a" || tag() === "button";
  /** Attributes that depend on the rendered element; spread after `rest` so they win. */
  const own = (): Record<string, unknown> => {
    switch (tag()) {
      case "a": {
        const rel = typeof props.rel === "string" && props.rel.trim() ? props.rel : undefined;
        return { href: href(), target: typeof props.target === "string" && props.target.trim() ? props.target : undefined,
          rel: rel ?? (props.target === "_blank" ? "noopener noreferrer" : undefined) };
      }
      case "button": return { disabled: disabled() || undefined, type: oneOf(types, props.type, "button") };
      case "section": return {};
      default: return { "aria-disabled": disabled() ? "true" : undefined };
    }
  };
  const item = () => (
    <Dynamic
      component={tag()}
      role={inGroup && (tag() === "div" || tag() === "section") ? "listitem" : undefined}
      {...rest}
      {...own()}
      data-variant={variant()}
      data-size={size()}
      data-disabled={disabled() ? "" : undefined}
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
  /** Icon gives a bordered square; image crops to a rounded thumbnail. An unknown variant reads as "default". */
  variant?: "default" | "icon" | "image";
}
export function ItemMedia(props: ItemMediaProps) {
  const rest = omit(props, "variant", "class", "children");
  const v = () => oneOf(mediaVariants, props.variant, "default");
  // A blank media draws only an empty square; draw nothing.
  return (
    <Show when={hasChildren(props.children)}>
      <div {...rest} data-variant={v()} class={["ds-item__media", `ds-item__media--${v()}`, props.class]}>{props.children}</div>
    </Show>
  );
}

export function ItemContent(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasChildren(props.children)}>
      <div {...rest} class={["ds-item__content", props.class]}>{props.children}</div>
    </Show>
  );
}

export function ItemTitle(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasChildren(props.children)}>
      <div {...rest} class={["ds-item__title", props.class]}>{props.children}</div>
    </Show>
  );
}

export function ItemDescription(props: JSX.HTMLAttributes<HTMLParagraphElement>) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasChildren(props.children)}>
      <p {...rest} class={["ds-item__description", props.class]}>{props.children}</p>
    </Show>
  );
}

export function ItemActions(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return (
    <Show when={hasChildren(props.children)}>
      <div {...rest} class={["ds-item__actions", props.class]}>{props.children}</div>
    </Show>
  );
}

export function ItemSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class", "children");
  return <Separator {...rest} class={["ds-item__separator", props.class]} />;
}
