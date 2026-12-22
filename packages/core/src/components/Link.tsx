import "./Link.css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cleanClass, hasContent } from "./sanitize";

export type LinkColor = "primary" | "inherit" | "secondary" | "danger" | "success" | "warning";
export type LinkUnderline = "hover" | "always" | "none";
export type LinkSize = "inherit" | "sm" | "md" | "lg";

export interface LinkProps extends Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "color"> {
  /** Link target. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) href draws no `href`, so it navigates nowhere. */
  href: string;
  /** Colour. Default "primary"; any other value reads as "primary". "inherit" takes the surrounding text colour. */
  color?: LinkColor;
  /** "hover" underlines on hover and focus (the default); "always" always underlines; "none" never does. Any other value reads as "hover". */
  underline?: LinkUnderline;
  /** Font size. Default "inherit" (the surrounding text); any other value reads as "inherit". */
  size?: LinkSize;
  /** Link text. Blank or empty children draw nothing. */
  children?: JSX.Element;
  /** Extra class on the root. Blank or non-string values draw nothing. */
  class?: string;
}

const colors = ["primary", "inherit", "secondary", "danger", "success", "warning"] as const;
const underlines = ["hover", "always", "none"] as const;
const sizes = ["inherit", "sm", "md", "lg"] as const;

/** A known member of `list`, or `fallback`: unknown values have no stylesheet rule, so they would draw unstyled. As in Button. */
const oneOf = <T extends readonly string[]>(list: T, value: unknown, fallback: T[number]): T[number] =>
  typeof value !== "string" ? fallback : (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped. Tabs and newlines are stripped and leading
 * C0 controls/spaces ignored first, as the URL parser does, so `java\tscript:` does not slip past.
 * As in Button.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/**
 * An inline text link (`<a href>`), distinct from `ButtonLink`, which is a link styled as a button:
 * no padding, no background and no fixed height, so it sits inside a sentence or a paragraph and
 * takes the surrounding font by default. Every native anchor attribute is forwarded; `target="_blank"`
 * gets `rel="noopener noreferrer"` unless you pass a non-blank `rel`.
 */
export function Link(props: LinkProps) {
  const rest = omit(props, "color", "underline", "size", "href", "target", "rel", "class", "children");
  const color = () => oneOf(colors, props.color, "primary");
  const underline = () => oneOf(underlines, props.underline, "hover");
  const size = () => oneOf(sizes, props.size, "inherit");
  /** A blank target draws no target attribute; a non-blank one is trimmed, so `" _blank "` still gets the guard below. */
  const target = () => (typeof props.target === "string" && props.target.trim() ? props.target.trim() : undefined);
  const rel = () =>
    typeof props.rel === "string" && props.rel.trim() ? props.rel : target() === "_blank" ? "noopener noreferrer" : undefined;
  return (
    <Show when={hasContent(props.children)}>
      <a
        {...rest}
        href={safeHref(props.href)}
        target={target()}
        rel={rel()}
        class={["ds-link", `ds-link--${color()}`, `ds-link--underline-${underline()}`, (size() === "inherit" ? "ds-link--inherit-size" : `ds-link--${size()}`), cleanClass(props.class)]}
      >
        {props.children}
      </a>
    </Show>
  );
}
