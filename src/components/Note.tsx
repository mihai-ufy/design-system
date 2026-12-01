import "./Note.css";
import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface NoteProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  /** Optional bold heading. */
  title?: JSX.Element;
  /** Content aligned to the end, usually a button or link. */
  action?: JSX.Element;
}

export function Note(props: NoteProps) {
  const rest = omit(props, "tone", "title", "action", "class", "children");
  return (
    <div {...rest} role={props.role ?? (props.tone === "danger" ? "alert" : "note")} class={`ds-note ds-note--${props.tone ?? "neutral"} ${props.class ?? ""}`}>
      <div class="ds-note__body">
        <Show when={props.title}><strong class="ds-note__title">{props.title}</strong></Show>
        <div>{props.children}</div>
      </div>
      <Show when={props.action}><div class="ds-note__action">{props.action}</div></Show>
    </div>
  );
}
