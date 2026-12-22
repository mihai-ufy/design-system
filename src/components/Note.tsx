import "./Note.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

export interface NoteProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Color treatment. An unknown tone reads as "neutral". */
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** Optional bold heading. A blank one draws nothing. */
  title?: JSX.Element;
  /** Content aligned to the end, usually a button or link. A blank one draws nothing. */
  action?: JSX.Element;
}

const tones = ["neutral", "info", "success", "warning", "danger"] as const;

export function Note(props: NoteProps) {
  const rest = omit(props, "tone", "title", "action", "class", "children");
  // An unknown tone has no --ds-note-* rule, so the note would draw with no border or background;
  // read it as neutral, and let only a sanitized danger tone use the alert role.
  const tone = () => ((tones as readonly string[]).includes(props.tone ?? "") ? props.tone : "neutral");
  // A blank role would override the default with an invalid empty attribute; only a non-blank string wins.
  const role = () => (typeof props.role === "string" && props.role.trim() ? props.role : tone() === "danger" ? "alert" : "note");
  // A note with no title, action or content is an empty padded box (an empty alert for danger); draw nothing.
  const hasAnyContent = () => hasContent(props.title) || hasContent(props.action) || hasContent(props.children);
  return (
    <Show when={hasAnyContent()}>
      <div {...rest} role={role()} class={["ds-note", `ds-note--${tone()}`, props.class]}>
        <div class="ds-note__body">
          <Show when={hasContent(props.title)}><strong class="ds-note__title">{props.title}</strong></Show>
          <div>{props.children}</div>
        </div>
        <Show when={hasContent(props.action)}><div class="ds-note__action">{props.action}</div></Show>
      </div>
    </Show>
  );
}
