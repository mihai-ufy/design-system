import { HoverCard } from "@kobalte/core/hover-card";
import { createSignal, For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Badge } from "../Badge";
import "./InlineCitation.css";

export interface CitationSource {
  title: string;
  url: string;
  description?: string;
  /** Optional author / publication line. */
  meta?: string;
}

function hostname(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

/** Wrapper for a cited phrase and its source badge. */
export function InlineCitation(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return <span {...rest} class={["ds-icite", props.class]}>{props.children}</span>;
}

/** The cited text, subtly highlighted. */
export function InlineCitationText(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return <span {...rest} class={["ds-icite__text", props.class]}>{props.children}</span>;
}

export interface InlineCitationCardProps {
  sources: CitationSource[];
  /** Custom hover content; defaults to the source carousel. */
  children?: JSX.Element;
  openDelay?: number;
}

/** Badge showing the first source host (+N more) that reveals source details on hover or focus. */
export function InlineCitationCard(props: InlineCitationCardProps) {
  const [index, setIndex] = createSignal(0);
  const count = () => props.sources.length;
  const current = () => props.sources[index()];
  const step = (d: number) => setIndex((i) => (i + d + count()) % count());
  return (
    <HoverCard openDelay={props.openDelay ?? 150} closeDelay={150} placement="top" gutter={6}>
      <HoverCard.Trigger
        as="a"
        class="ds-icite__trigger"
        href={props.sources[0]?.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Source: ${hostname(props.sources[0]?.url ?? "")}${count() > 1 ? ` and ${count() - 1} more` : ""}`}
      >
        <Badge tone="neutral" size="sm" mono>
          {hostname(props.sources[0]?.url ?? "")}{count() > 1 ? ` +${count() - 1}` : ""}
        </Badge>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content class="ds-icite__card">
          <Show when={props.children} fallback={
            <>
              <Show when={count() > 1}>
                <div class="ds-icite__nav">
                  <button type="button" class="ds-icite__arrow" aria-label="Previous source" onClick={() => step(-1)}><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4 6 8l4 4" /></svg></button>
                  <span class="ds-icite__count" aria-live="polite">{index() + 1}/{count()}</span>
                  <button type="button" class="ds-icite__arrow" aria-label="Next source" onClick={() => step(1)}><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4l4 4-4 4" /></svg></button>
                </div>
              </Show>
              <Show when={current()}>
                {(s) => <InlineCitationSource title={s().title} url={s().url} description={s().description} meta={s().meta} />}
              </Show>
            </>
          }>{props.children}</Show>
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard>
  );
}

export interface InlineCitationSourceProps extends CitationSource {}

/** Source details block: title, URL, description. */
export function InlineCitationSource(props: InlineCitationSourceProps) {
  return (
    <div class="ds-icite__source">
      <div class="ds-icite__title">{props.title}</div>
      <a class="ds-icite__url" href={props.url} target="_blank" rel="noopener noreferrer">{props.url}</a>
      <Show when={props.description}><p class="ds-icite__desc">{props.description}</p></Show>
      <Show when={props.meta}><div class="ds-icite__meta">{props.meta}</div></Show>
    </div>
  );
}
