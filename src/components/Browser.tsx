import "./Browser.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

/** A usable address: a non-blank string, trimmed. Anything else draws no pill: a blank `url` used to draw an
 * empty pill and a non-string one rendered as text. */
const cleanUrl = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

/** A non-blank string class, or undefined: a non-string class stringified into the class list (`class={123}` drew a `123` class). */
const cleanClass = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

export interface BrowserProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Address shown in the toolbar; without it the toolbar shows only the dots. Like the whole toolbar, it is aria-hidden.
   * Only a non-blank string counts (trimmed); anything else draws no pill. */
  url?: string;
}

/**
 * A browser window frame (toolbar with three dots and the address) around a padded body, for page mockups and
 * screenshots. Other attributes go to the root div; to name the frame, pass a role such as "figure" with an aria-label.
 */
export function Browser(props: BrowserProps) {
  const rest = omit(props, "url", "class", "children");
  const url = () => cleanUrl(props.url);
  return (
    <div {...rest} class={["ds-browser", cleanClass(props.class)]}>
      <div class="ds-browser__bar" aria-hidden="true">
        <span class="ds-browser__dots"><i /><i /><i /></span>
        <Show when={url()}><span class="ds-browser__url">{url()}</span></Show>
      </div>
      <div class="ds-browser__body">{props.children}</div>
    </div>
  );
}
