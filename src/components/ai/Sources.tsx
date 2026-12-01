import { Collapsible } from "@kobalte/core/collapsible";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons";
import "./Sources.css";

export interface SourceItem {
  href: string;
  title: string;
}

export interface SourcesProps {
  children?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

export interface SourcesTriggerProps {
  /** Number of sources, used for the default label. */
  count: number;
  /** Override the default "Used N sources" label. */
  children?: JSX.Element;
}

export interface SourcesContentProps { children?: JSX.Element }

export interface SourceProps {
  href: string;
  title?: string;
  children?: JSX.Element;
}

function Chevron() {
  return (
    <Icon name="chevron-down" size="xs" class="ds-sources__chevron" />
  );
}

function BookIcon() {
  return (
    <Icon name="book-open" size="xs" class="ds-sources__icon" />
  );
}

/** Collapsible list of links the agent used for a reply. */
export function Sources(props: SourcesProps) {
  return (
    <Collapsible class={`ds-sources ${props.class ?? ""}`} open={props.open} defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}>
      {props.children}
    </Collapsible>
  );
}

export function SourcesTrigger(props: SourcesTriggerProps) {
  return (
    <Collapsible.Trigger class="ds-sources__trigger">
      <Show when={props.children} fallback={<span>Used {props.count} {props.count === 1 ? "source" : "sources"}</span>}>
        {props.children}
      </Show>
      <Chevron />
    </Collapsible.Trigger>
  );
}

export function SourcesContent(props: SourcesContentProps) {
  return (
    <Collapsible.Content class="ds-sources__content">
      <ul class="ds-sources__list">{props.children}</ul>
    </Collapsible.Content>
  );
}

export function Source(props: SourceProps) {
  return (
    <li class="ds-sources__item">
      <a class="ds-sources__link" href={props.href} target="_blank" rel="noreferrer noopener">
        <Show when={props.children} fallback={<><BookIcon /><span class="ds-sources__title">{props.title ?? props.href}</span></>}>
          {props.children}
        </Show>
      </a>
    </li>
  );
}

/** Convenience: render a whole list from data. */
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
