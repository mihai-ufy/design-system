import "./Breadcrumb.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

const cx = (base: string, extra?: unknown) => (typeof extra === "string" && extra ? `${base} ${extra}` : base);

export interface BreadcrumbProps extends JSX.HTMLAttributes<HTMLElement> {
  /** Accessible name of the navigation landmark. */
  label?: string;
}

export function Breadcrumb(props: BreadcrumbProps) {
  const rest = omit(props, "label", "class");
  return <nav {...rest} aria-label={props.label ?? "Breadcrumb"} class={cx("ds-breadcrumb", props.class)} />;
}

export function BreadcrumbList(props: JSX.OlHTMLAttributes<HTMLOListElement>) {
  const rest = omit(props, "class");
  return <ol {...rest} class={cx("ds-breadcrumb__list", props.class)} />;
}

export function BreadcrumbItem(props: JSX.LiHTMLAttributes<HTMLLIElement>) {
  const rest = omit(props, "class");
  return <li {...rest} class={cx("ds-breadcrumb__item", props.class)} />;
}

export function BreadcrumbLink(props: JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const rest = omit(props, "class");
  return <a {...rest} class={cx("ds-breadcrumb__link", props.class)} />;
}

export function BreadcrumbPage(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return <span {...rest} role="link" aria-disabled="true" aria-current="page" class={cx("ds-breadcrumb__page", props.class)} />;
}

export function BreadcrumbSeparator(props: JSX.LiHTMLAttributes<HTMLLIElement>) {
  const rest = omit(props, "class", "children");
  return (
    <li {...rest} role="presentation" aria-hidden="true" class={cx("ds-breadcrumb__separator", props.class)}>
      {props.children ?? (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </li>
  );
}

export function BreadcrumbEllipsis(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return (
    <>
      <span {...rest} role="presentation" aria-hidden="true" class={cx("ds-breadcrumb__ellipsis", props.class)}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
          <circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" />
        </svg>
      </span>
      <span class="ds-breadcrumb__sr">More</span>
    </>
  );
}
