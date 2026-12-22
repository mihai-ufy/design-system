import { Show, omit } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import "./Card.css";

export interface CardProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Heading at the top, an `<h3 class="ds-card__title">`; not set as the title attribute. A blank title draws no heading. */
  title?: string;
  /** Background: "muted" is --ds-bg-alt, "flat" transparent; every variant keeps the border and has no shadow. Default "default"; any other value reads as "default". */
  variant?: "default" | "muted" | "flat";
  /** Inner padding: 0, --ds-space-3, -4 or -6 (12, 16, 24px). Default "md"; any other value reads as "md". */
  padding?: "none" | "sm" | "md" | "lg";
  /**
   * Adds a pointer cursor, a lift on hover and a focus ring while the card or anything in it has focus; use with a link
   * or button inside, or tabindex. Default false. Only boolean `true` counts.
   */
  interactive?: boolean;
  /** Footer content (actions, metadata): a `<footer>` under a divider, its children in a row spaced apart. A blank footer draws no divider. */
  footer?: JSX.Element;
  /** Renders the whole card as a link (`<a class="ds-card">`) with the interactive styles. Don't nest links or buttons inside. A blank (or dangerous: `javascript:`, `data:`, `vbscript:`) href renders a `<section>` instead. */
  href?: string;
  /** Link target, for use with href. `target="_blank"` gets `rel="noopener noreferrer"` unless you pass a non-blank rel. */
  target?: string;
  /** Link rel, for use with href. A blank rel reads as no rel, so it never defeats the `_blank` guard above. */
  rel?: string;
}

const variants = ["default", "muted", "flat"] as const;
const paddings = ["none", "sm", "md", "lg"] as const;

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw under a class nothing styles. */
const oneOf = <T extends readonly string[]>(list: T, value: string | undefined, fallback: T[number]): T[number] =>
  (list as readonly string[]).includes(value ?? "") ? (value as T[number]) : fallback;

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped, so a card never draws a dead or scriptable link.
 * Tabs and newlines are stripped and leading C0 controls/spaces ignored first, as the URL parser does,
 * so `java\tscript:` and `  javascript:` do not slip past the scheme test. As in ContextCard and Item.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Collapse. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

/**
 * A bordered surface that groups related content: the title, the children, then the footer. Renders a `<section>`, or
 * an `<a>` when href is set; other attributes (id, tabindex, aria-*, event handlers) are forwarded to it.
 */
export function Card(props: CardProps) {
  const rest = omit(props, "title", "variant", "padding", "interactive", "footer", "href", "target", "rel", "class", "children");
  const variant = () => oneOf(variants, props.variant, "default");
  const padding = () => oneOf(paddings, props.padding, "md");
  const href = () => safeHref(props.href);
  const isLink = () => href() !== undefined;
  /** A blank target draws no target attribute; a non-blank one is trimmed, so `" _blank "` still gets the guard below. */
  const target = () => (typeof props.target === "string" && props.target.trim() ? props.target.trim() : undefined);
  const rel = () =>
    typeof props.rel === "string" && props.rel.trim() ? props.rel : target() === "_blank" ? "noopener noreferrer" : undefined;
  return (
    <Dynamic
      component={isLink() ? "a" : "section"}
      {...rest}
      href={isLink() ? href() : undefined}
      target={isLink() ? target() : undefined}
      rel={isLink() ? rel() : undefined}
      class={[
        "ds-card",
        `ds-card--${variant()}`,
        `ds-card--pad-${padding()}`,
        (props.interactive === true || isLink()) && "ds-card--interactive",
        props.class,
      ]}
    >
      <Show when={hasContent(props.title)}><h3 class="ds-card__title">{props.title}</h3></Show>
      {props.children}
      <Show when={hasContent(props.footer)}><footer class="ds-card__footer">{props.footer}</footer></Show>
    </Dynamic>
  );
}
