import "./Browser.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface BrowserProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Address shown in the toolbar; without it the toolbar shows only the dots. Like the whole toolbar, it is aria-hidden. */
  url?: string;
}

/**
 * A browser window frame (toolbar with three dots and the address) around a padded body, for page mockups and
 * screenshots. Other attributes go to the root div; to name the frame, pass a role such as "figure" with an aria-label.
 */
export function Browser(props: BrowserProps) {
  const rest = omit(props, "url", "class", "children");
  return (
    <div {...rest} class={["ds-browser", props.class]}>
      <div class="ds-browser__bar" aria-hidden="true">
        <span class="ds-browser__dots"><i /><i /><i /></span>
        <Show when={props.url}><span class="ds-browser__url">{props.url}</span></Show>
      </div>
      <div class="ds-browser__body">{props.children}</div>
    </div>
  );
}
