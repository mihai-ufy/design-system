import { Disclosure } from "../disclosure";
import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { bookOpen, chevronDown } from "@neaguio/design-system-icons/glyphs";
import "./Sources.css";

export interface SourceItem {
  href: string;
  title: string;
}

export interface SourcesProps {
  /** A SourcesTrigger and a SourcesContent. */
  children?: JSX.Element;
  /** Controlled open state: a press on the trigger then only calls onOpenChange. Default undefined (uncontrolled). */
  open?: boolean;
  /** Initial open state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  /** Called with the new state when the trigger is pressed, also when controlled. */
  onOpenChange?: (open: boolean) => void;
  /** Extra class names on the root <div>. */
  class?: string;
}

export interface SourcesTriggerProps {
  /** Number of sources, for the default label ("Used 1 source", "Used N sources"). Fractions round down and negatives read as 0, as do NaN and infinities. Required even with children. */
  count: number;
  /** Replaces the default "Used N sources" label; the chevron stays. Default none. */
  children?: JSX.Element;
}

export interface SourcesContentProps { children?: JSX.Element }

export interface SourceProps {
  /** Link target; opens in a new tab. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) target renders nothing. */
  href: string;
  /** Link text, after a book icon. Default the href; a blank title reads as the href too. */
  title?: string;
  /** Replaces the icon and the title inside the link. */
  children?: JSX.Element;
}

/** Collapsible list of links the agent used for a reply, closed by default. Takes no attributes besides class. */
export function Sources(props: SourcesProps) {
  return (
    <Disclosure class={["ds-sources", props.class]} open={props.open} defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}>
      {props.children}
    </Disclosure>
  );
}

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped, so a `Source` never draws a dead or scriptable link.
 * Tabs and newlines are stripped and leading C0 controls/spaces ignored first, as the URL parser does,
 * so `java\tscript:` and `  javascript:` do not slip past the scheme test.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/** The toggle button: the label and a decorative chevron. Takes no class or other attributes. */
export function SourcesTrigger(props: SourcesTriggerProps) {
  const count = () => (Number.isFinite(props.count) ? Math.max(0, Math.trunc(props.count)) : 0);
  return (
    <Disclosure.Trigger class="ds-sources__trigger">
      <Show when={props.children} fallback={<span>Used {count()} source{count() === 1 ? "" : "s"}</span>}>
        {props.children}
      </Show>
      <Icon name="chevron-down" fallback={chevronDown} size="xs" class="ds-sources__chevron" />
    </Disclosure.Trigger>
  );
}

/** The <ul> of Source items; unmounted while closed, once its closing animation ends. */
export function SourcesContent(props: SourcesContentProps) {
  return (
    <Disclosure.Content class="ds-sources__content">
      <ul class="ds-sources__list">{props.children}</ul>
    </Disclosure.Content>
  );
}

/** One <li> with a link that opens in a new tab (rel="noreferrer noopener"). A blank or dangerous href renders nothing, and a blank title reads as the href. */
export function Source(props: SourceProps) {
  const href = () => safeHref(props.href);
  const title = () => {
    const t = typeof props.title === "string" ? props.title.trim() : "";
    return t || href()!;
  };
  return (
    <Show when={href()}>{(h) => (
      <li class="ds-sources__item">
        <a class="ds-sources__link" href={h()} target="_blank" rel="noreferrer noopener">
          <Show when={props.children} fallback={<><Icon name="book-open" fallback={bookOpen} size="xs" class="ds-sources__icon" /><span class="ds-sources__title">{title()}</span></>}>
            {props.children}
          </Show>
        </a>
      </li>
    )}</Show>
  );
}

/** Convenience: a Sources (closed unless defaultOpen) with a counting trigger and one Source per item. Items without a usable href (blank, dangerous or not an object) are dropped, as are repeats of an href already listed, so the trigger counts the links actually drawn; a non-array reads as empty. */
export function SourcesList(props: { sources: SourceItem[]; defaultOpen?: boolean }) {
  const items = createMemo(() => {
    const seen = new Set<string>();
    const out: { href: string; title?: string }[] = [];
    for (const s of Array.isArray(props.sources) ? props.sources : []) {
      const href = s && typeof s === "object" ? safeHref(s.href) : undefined;
      if (!href || seen.has(href)) continue;
      seen.add(href);
      const title = typeof s.title === "string" && s.title.trim() ? s.title.trim() : undefined;
      out.push(title ? { href, title } : { href });
    }
    return out;
  });
  return (
    <Sources defaultOpen={props.defaultOpen}>
      <SourcesTrigger count={items().length} />
      <SourcesContent>
        <For each={items()}>{(s) => <Source href={s.href} title={s.title} />}</For>
      </SourcesContent>
    </Sources>
  );
}
