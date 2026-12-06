import { createSignal, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { chevronLeft, chevronRight } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { createHoverOverlay } from "../hoverOverlay";
import { useOverlayDir } from "../overlayDir";
import "./InlineCitation.css";

export interface CitationSource {
  /** Bold first line of the source block. */
  title: string;
  /** Linked under the title (new tab). The first source's host, without `www.`, is the badge text. */
  url: string;
  /** Summary under the URL, clamped to three lines. */
  description?: string;
  /** Small muted line at the end, e.g. author or publication. */
  meta?: string;
}

function hostname(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

/** Inline `<span>` around a cited phrase (InlineCitationText) and its InlineCitationCard; class and other attributes go on it. */
export function InlineCitation(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return <span {...rest} class={["ds-icite", props.class]}>{props.children}</span>;
}

/** The cited phrase, on a soft primary background; class and other attributes go on its `<span>`. */
export function InlineCitationText(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return <span {...rest} class={["ds-icite__text", props.class]}>{props.children}</span>;
}

export interface InlineCitationCardProps {
  /**
   * At least one. The badge shows the first source's host (a URL that doesn't parse, such as a relative one, as is)
   * plus `+N` for the others, and links to it.
   */
  sources: CitationSource[];
  /** Card content in place of the default: the Previous/Next arrows, the counter and the current source. */
  children?: JSX.Element;
  /**
   * Milliseconds the pointer or focus rests on the badge before the card opens (default 150). It closes 150 ms after
   * both have left; Escape and a press outside close it at once.
   */
  openDelay?: number;
}

/**
 * Badge showing the first source host (+N more) that reveals source details on hover or focus. The badge is a link to
 * the first source (new tab), named "Source: host and N more"; the card opens above it, below when there is no room,
 * and with several sources its arrows page through them, wrapping around. Takes no class or other attributes.
 */
export function InlineCitationCard(props: InlineCitationCardProps) {
  const [index, setIndex] = createSignal(0);
  const count = () => props.sources.length;
  const current = () => props.sources[index()];
  const step = (d: number) => setIndex((i) => (i + d + count()) % count());
  const host = () => hostname(props.sources[0]?.url ?? "");
  const dir = useOverlayDir();
  const overlay = createHoverOverlay({ kind: "card", openDelay: () => props.openDelay ?? 150, closeDelay: () => 150 });
  return (
    <>
      <a
        {...overlay.triggerProps}
        {...overlay.dataset()}
        class="ds-icite__trigger"
        href={props.sources[0]?.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Source: ${host()}${count() > 1 ? ` and ${count() - 1} more` : ""}`}
      >
        <Badge tone="neutral" size="sm" mono>
          {host()}{count() > 1 ? ` +${count() - 1}` : ""}
        </Badge>
      </a>
      <overlay.Content class="ds-icite__card" placement="top" gutter={6} dir={dir()}>
        <Show when={props.children} fallback={
          <>
            <Show when={count() > 1}>
              <div class="ds-icite__nav">
                <button type="button" class="ds-icite__arrow" aria-label="Previous source" onClick={() => step(-1)}><Icon name="chevron-left" fallback={chevronLeft} size="sm" class="ds-icon--mirror-rtl" /></button>
                <span class="ds-icite__count" aria-live="polite">{index() + 1}/{count()}</span>
                <button type="button" class="ds-icite__arrow" aria-label="Next source" onClick={() => step(1)}><Icon name="chevron-right" fallback={chevronRight} size="sm" class="ds-icon--mirror-rtl" /></button>
              </div>
            </Show>
            <Show when={current()}>
              {(s) => <InlineCitationSource {...s()} />}
            </Show>
          </>
        }>{props.children}</Show>
      </overlay.Content>
    </>
  );
}

export interface InlineCitationSourceProps extends CitationSource {}

/** Source details block: title, the URL as a link (new tab), then description and meta when given. Takes no class or other attributes. */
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
