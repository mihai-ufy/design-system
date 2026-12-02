import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { file as fileGlyph, x } from "../../icons/glyphs";
import "./Attachment.css";

export interface AttachmentProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onClick"> {
  /** File name shown in the chip. */
  name: string;
  /** Media type, e.g. "image/png". Used to choose the preview/icon. */
  mediaType?: string;
  /** Image URL; rendered as a thumbnail when the media type is an image. */
  url?: string;
  /** Secondary text such as a file size. */
  description?: string;
  /** "chip" is compact inline; "card" is a larger tile. */
  variant?: "chip" | "card";
  /** Shows a remove button when provided. */
  onRemove?: () => void;
  /** Accessible label for the remove button. Defaults to "Remove <name>". */
  removeLabel?: string;
}

const isImage = (t?: string) => !!t && t.startsWith("image/");

/** File or image attachment with an optional remove action. */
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
