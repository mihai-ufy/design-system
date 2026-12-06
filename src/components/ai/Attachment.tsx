import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { file as fileGlyph, x } from "../../icons/glyphs";
import "./Attachment.css";

export interface AttachmentProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onClick"> {
  /** File name, on one line with an ellipsis; also the root's aria-label (unless one is passed) and in the remove label. */
  name: string;
  /** Media type, e.g. "image/png": an image/* type with a url shows a thumbnail; anything else shows a file icon. */
  mediaType?: string;
  /** Image URL for the thumbnail; used only when mediaType is image/*. Not a link. */
  url?: string;
  /** Secondary text under the name, such as a file size. */
  description?: string;
  /**
   * "chip" is a compact inline row; "card" is a 120px tile with a larger preview and the remove button in its corner.
   * Default "chip".
   */
  variant?: "chip" | "card";
  /** Shows a remove button, which calls it (with no arguments) when pressed. */
  onRemove?: () => void;
  /** Accessible label for the remove button. Default "Remove <name>". */
  removeLabel?: string;
}

const isImage = (t?: string) => !!t && t.startsWith("image/");

/**
 * A file or image attached to a message: a thumbnail or file icon (decorative), the name and description, then children
 * and an optional remove button. Renders a `<div role="group">` labelled by the name; role, aria-label and other
 * attributes (id, data-*, event handlers; onClick is left out of the type) are forwarded.
 */
export function Attachment(props: AttachmentProps) {
  const rest = omit(props, "name", "mediaType", "url", "description", "variant", "onRemove", "removeLabel", "class", "children");
  const variant = () => props.variant ?? "chip";
  const image = () => isImage(props.mediaType) && !!props.url;
  return (
    <div
      {...rest}
      role={props.role ?? "group"}
      aria-label={props["aria-label"] ?? props.name}
      data-variant={variant()}
      class={["ds-attachment", `ds-attachment--${variant()}`, props.class]}
    >
      <span class="ds-attachment__preview" aria-hidden="true">
        <Show when={image()} fallback={<Icon name="file" fallback={fileGlyph} size="sm" />}>
          <img class="ds-attachment__img" src={props.url} alt="" />
        </Show>
      </span>
      <span class="ds-attachment__body">
        <span class="ds-attachment__name">{props.name}</span>
        <Show when={props.description}>
          <span class="ds-attachment__desc">{props.description}</span>
        </Show>
      </span>
      {props.children}
      <Show when={props.onRemove}>
        <button
          type="button"
          class="ds-attachment__remove"
          aria-label={props.removeLabel ?? `Remove ${props.name}`}
          onClick={() => props.onRemove?.()}
        >
          <Icon name="x" fallback={x} size="xs" class="ds-attachment__remove-icon" />
        </button>
      </Show>
    </div>
  );
}
