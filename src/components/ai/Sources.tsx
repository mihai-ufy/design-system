import { Disclosure } from "../disclosure";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { bookOpen, chevronDown } from "../../icons/glyphs";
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
  /** Number of sources, for the default label ("Used 1 source", "Used N sources"). Required even with children. */
  count: number;
  /** Replaces the default "Used N sources" label; the chevron stays. Default none. */
  children?: JSX.Element;
}

export interface SourcesContentProps { children?: JSX.Element }

export interface SourceProps {
  /** Link target; opens in a new tab. */
  href: string;
  /** Link text, after a book icon. Default the href. */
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

/** The toggle button: the label and a decorative chevron. Takes no class or other attributes. */
export function SourcesTrigger(props: SourcesTriggerProps) {
  return (
    <Disclosure.Trigger class="ds-sources__trigger">
      <Show when={props.children} fallback={<span>Used {props.count} {props.count === 1 ? "source" : "sources"}</span>}>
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

/** One <li> with a link that opens in a new tab (rel="noreferrer noopener"). */
export function Source(props: SourceProps) {
  return (
    <li class="ds-sources__item">
      <a class="ds-sources__link" href={props.href} target="_blank" rel="noreferrer noopener">
        <Show when={props.children} fallback={<><Icon name="book-open" fallback={bookOpen} size="xs" class="ds-sources__icon" /><span class="ds-sources__title">{props.title ?? props.href}</span></>}>
          {props.children}
        </Show>
      </a>
    </li>
  );
}

/** Convenience: a Sources (closed unless defaultOpen) with a counting trigger and one Source per item. */
export function SourcesList(props: { sources: SourceItem[]; defaultOpen?: boolean }) {
  return (
    <Sources defaultOpen={props.defaultOpen}>
      <SourcesTrigger count={props.sources.length} />
      <SourcesContent>
        <For each={props.sources}>{(s) => <Source href={s.href} title={s.title} />}</For>
      </SourcesContent>
    </Sources>
  );
}
