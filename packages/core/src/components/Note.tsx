import "./Note.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { x } from "@neaguio/design-system-icons/glyphs";
import { hasContent } from "./sanitize";

export interface NoteProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Color treatment. An unknown tone reads as "neutral". */
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** Optional bold heading. A blank one draws nothing. */
  title?: JSX.Element;
  /** Content aligned to the end, usually a button or link. A blank one draws nothing. */
  action?: JSX.Element;
  /** Leading icon, aligned with the top of the body (usually an `<Icon>`). A blank one draws nothing. */
  icon?: JSX.Element;
  /** Renders a dismiss button that calls this; the caller removes or hides the note, Note keeps no visibility state. Only a function counts. */
  onClose?: () => void;
}

const tones = ["neutral", "info", "success", "warning", "danger"] as const;

export function Note(props: NoteProps) {
  const rest = omit(props, "tone", "title", "action", "icon", "onClose", "class", "children");
  // An unknown tone has no --ds-note-* rule, so the note would draw with no border or background;
  // read it as neutral, and let only a sanitized danger tone use the alert role.
  const tone = () => ((tones as readonly string[]).includes(props.tone ?? "") ? props.tone : "neutral");
  // A blank role would override the default with an invalid empty attribute; only a non-blank string wins.
  const role = () => (typeof props.role === "string" && props.role.trim() ? props.role : tone() === "danger" ? "alert" : "note");
  // A note with no title, action or content is an empty padded box (an empty alert for danger); draw nothing.
  // An icon or a dismiss button alone is not content either: they only ride along with the text.
  const hasAnyContent = () => hasContent(props.title) || hasContent(props.action) || hasContent(props.children);
  const dismissable = () => typeof props.onClose === "function";
  return (
    <Show when={hasAnyContent()}>
      <div {...rest} role={role()} class={["ds-note", `ds-note--${tone()}`, props.class]}>
        <Show when={hasContent(props.icon)}><span class="ds-note__icon">{props.icon}</span></Show>
        <div class="ds-note__body">
          <Show when={hasContent(props.title)}><strong class="ds-note__title">{props.title}</strong></Show>
          <div>{props.children}</div>
        </div>
        <Show when={hasContent(props.action)}><div class="ds-note__action">{props.action}</div></Show>
        <Show when={dismissable()}>
          <button type="button" class="ds-note__close" aria-label="Dismiss" onClick={() => props.onClose?.()}>
            <Icon name="x" fallback={x} size="xs" />
          </button>
        </Show>
      </div>
    </Show>
  );
}
