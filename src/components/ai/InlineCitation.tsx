import { createMemo, createSignal, Show, omit } from "solid-js";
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

/**
 * A usable link target, or undefined: blank targets and the schemes a URL parser would still run
 * (`javascript:`, `data:`, `vbscript:`) are dropped, so a citation never draws a dead or scriptable link.
 * Tabs and newlines are stripped and leading C0 controls/spaces ignored first, as the URL parser does,
 * so `java\tscript:` and `  javascript:` do not slip past the scheme test. As in Sources and ContextCard.
 */
const safeHref = (href: unknown): string | undefined => {
  if (typeof href !== "string") return undefined;
  const cleaned = href.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  return cleaned && !/^(javascript|data|vbscript):/i.test(cleaned) ? cleaned : undefined;
};

/** A delay in whole milliseconds: a non-finite value reads as the default, a negative one as at once. As in ContextCard. */
const delay = (value: number | undefined, fallback: number): number =>
  (value !== undefined && Number.isFinite(value)) ? Math.max(0, Math.trunc(value)) : fallback;

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in ContextCard. */
function hasContent(value: unknown): boolean {
  if (value == null || typeof value === "boolean") return false;
  if (typeof value === "string" || typeof value === "number") return String(value).trim().length > 0;
  if (Array.isArray(value)) return value.some(hasContent);
  return true;
}

/** A source worth drawing: an object with a usable URL. A blank title reads as its host (as in Sources). */
function usableSource(s: unknown): { title: string; url: string; description?: string; meta?: string } | undefined {
  if (!s || typeof s !== "object") return undefined;
  const url = safeHref((s as CitationSource).url);
  if (!url) return undefined;
  const title = typeof (s as CitationSource).title === "string" && (s as CitationSource).title!.trim() ? (s as CitationSource).title!.trim() : hostname(url);
  const out: { title: string; url: string; description?: string; meta?: string } = { title, url };
  if (typeof (s as CitationSource).description === "string" && (s as CitationSource).description!.trim()) out.description = (s as CitationSource).description;
  if (typeof (s as CitationSource).meta === "string" && (s as CitationSource).meta!.trim()) out.meta = (s as CitationSource).meta;
  return out;
}

/** Inline `<span>` around a cited phrase (InlineCitationText) and its InlineCitationCard; class and other attributes go on it. */
export function InlineCitation(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return <Show when={hasContent(props.children)}><span {...rest} class={["ds-icite", props.class]}>{props.children}</span></Show>;
}

/** The cited phrase, on a soft primary background; class and other attributes go on its `<span>`. */
export function InlineCitationText(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class", "children");
  return <Show when={hasContent(props.children)}><span {...rest} class={["ds-icite__text", props.class]}>{props.children}</span></Show>;
}

export interface InlineCitationCardProps {
  /**
   * At least one usable one (a non-blank, non-dangerous URL); sources without one are dropped, and if none remain the card draws nothing. The badge shows the first source's host (a URL that doesn't parse, such as a relative one, as is)
   * plus `+N` for the others, and links to it.
   */
  sources: CitationSource[];
  /** Card content in place of the default: the Previous/Next arrows, the counter and the current source. */
  children?: JSX.Element;
  /**
   * Milliseconds the pointer or focus rests on the badge before the card opens (default 150). A non-finite value reads as the default, a negative one opens at once. It closes 150 ms after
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
  // Only usable sources (a safe URL) count, so a blank or scriptable entry never draws a dead link
  // and the badge, counter and arrows all agree on the list actually shown.
  const usable = createMemo(() => (Array.isArray(props.sources) ? props.sources : []).map(usableSource).filter((s): s is NonNullable<typeof s> => !!s));
  const count = () => usable().length;
  // The list may shrink under a later index (a filtered source set): stay on the last drawn source.
  const currentIndex = () => Math.min(index(), Math.max(0, count() - 1));
  const current = () => usable()[currentIndex()];
  const step = (d: number) => setIndex((i) => ((Math.min(i, Math.max(0, count() - 1)) + d) % count() + count()) % count());
  const host = () => hostname(usable()[0]?.url ?? "");
  const dir = useOverlayDir();
  const overlay = createHoverOverlay({ kind: "card", openDelay: () => delay(props.openDelay, 150), closeDelay: () => 150 });
  // No usable source: no badge, no card, nothing to focus.
  return (
    <Show when={count() > 0}>
      <a
        {...overlay.triggerProps}
        {...overlay.dataset()}
        class="ds-icite__trigger"
        href={usable()[0]?.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Source: ${host()}${count() > 1 ? ` and ${count() - 1} more` : ""}`}
      >
        <Badge tone="neutral" size="sm" mono>
          {host()}{count() > 1 ? ` +${count() - 1}` : ""}
        </Badge>
      </a>
      <overlay.Content class="ds-icite__card" placement="top" gutter={6} dir={dir()}>
        <Show when={hasContent(props.children)} fallback={
          <>
            <Show when={count() > 1}>
              <div class="ds-icite__nav">
                <button type="button" class="ds-icite__arrow" aria-label="Previous source" onClick={() => step(-1)}><Icon name="chevron-left" fallback={chevronLeft} size="sm" class="ds-icon--mirror-rtl" /></button>
                <span class="ds-icite__count" aria-live="polite">{currentIndex() + 1}/{count()}</span>
                <button type="button" class="ds-icite__arrow" aria-label="Next source" onClick={() => step(1)}><Icon name="chevron-right" fallback={chevronRight} size="sm" class="ds-icon--mirror-rtl" /></button>
              </div>
            </Show>
            <Show when={current()}>
              {(s) => <InlineCitationSource {...s()} />}
            </Show>
          </>
        }>{props.children}</Show>
      </overlay.Content>
    </Show>
  );
}

export interface InlineCitationSourceProps extends CitationSource {}

/** Source details block: title, the URL as a link (new tab), then description and meta when given. Takes no class or other attributes. */
export function InlineCitationSource(props: InlineCitationSourceProps) {
  const source = () => usableSource(props);
  return (
    <Show when={source()}>{(s) => (
      <div class="ds-icite__source">
        <div class="ds-icite__title">{s().title}</div>
        <a class="ds-icite__url" href={s().url} target="_blank" rel="noopener noreferrer">{s().url}</a>
        <Show when={s().description}><p class="ds-icite__desc">{s().description}</p></Show>
        <Show when={s().meta}><div class="ds-icite__meta">{s().meta}</div></Show>
      </div>
    )}</Show>
  );
}
