import "./Breadcrumb.css";
import { omit } from "solid-js";
import { Dynamic, type JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { chevronRight, ellipsis } from "@neaguio/design-system-icons/glyphs";

export interface BreadcrumbProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Accessible name of the navigation landmark; an `aria-label` attribute is ignored. Default "Breadcrumb". */
  label?: string;
}

/** The `nav` landmark; holds a BreadcrumbList. */
export function Breadcrumb(props: BreadcrumbProps) {
  const rest = omit(props, "label", "class");
  return <nav {...rest} aria-label={props.label ?? "Breadcrumb"} class={["ds-breadcrumb", props.class]} />;
}

/** The ordered list of crumbs: BreadcrumbItem and BreadcrumbSeparator. */
export function BreadcrumbList(props: JSX.OlHTMLAttributes<HTMLOListElement>) {
  const rest = omit(props, "class");
  return <ol {...rest} class={["ds-breadcrumb__list", props.class]} />;
}

/** One crumb: wraps a BreadcrumbLink, BreadcrumbPage or BreadcrumbEllipsis. */
export function BreadcrumbItem(props: JSX.LiHTMLAttributes<HTMLLIElement>) {
  const rest = omit(props, "class");
  return <li {...rest} class={["ds-breadcrumb__item", props.class]} />;
}

/** A link with `href`; with `onClick` and no `href` (state-driven navigation) a `<button type="button">` styled the same. */
export type BreadcrumbLinkProps =
  | (JSX.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string })
  | (JSX.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined; onClick: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent> })
  | (JSX.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: undefined; onClick?: undefined });

export function BreadcrumbLink(props: BreadcrumbLinkProps) {
  const rest = omit(props, "class");
  const button = () => props.href === undefined && !!props.onClick;
  return <Dynamic component={button() ? "button" : "a"} type={button() ? "button" : undefined} {...rest} class={["ds-breadcrumb__link", props.class]} />;
}

/** The current page: a span with no href that takes no focus, exposed as a disabled link with `aria-current="page"`. */
export function BreadcrumbPage(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return <span {...rest} role="link" aria-disabled="true" aria-current="page" class={["ds-breadcrumb__page", props.class]} />;
}

/** Hidden from assistive tech. Children replace the default chevron. */
export function BreadcrumbSeparator(props: JSX.LiHTMLAttributes<HTMLLIElement>) {
  const rest = omit(props, "class", "children");
  return (
    <li {...rest} role="presentation" aria-hidden="true" class={["ds-breadcrumb__separator", props.class]}>
      {props.children ?? <Icon name="chevron-right" fallback={chevronRight} size="xs" />}
    </li>
  );
}

/** Stands for collapsed levels: an ellipsis icon hidden from assistive tech (it gets the attributes), then a visually
 * hidden "More". Children are ignored. */
export function BreadcrumbEllipsis(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return (
    <>
      <span {...rest} role="presentation" aria-hidden="true" class={["ds-breadcrumb__ellipsis", props.class]}>
        <Icon name="ellipsis" fallback={ellipsis} size="sm" />
      </span>
      <span class="ds-breadcrumb__sr">More</span>
    </>
  );
}
