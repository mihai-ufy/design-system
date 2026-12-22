import { Show, createSignal, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { file as fileGlyph, x } from "../../icons/glyphs";
import "./Attachment.css";

export interface AttachmentProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onClick"> {
  /** File name, on one line with an ellipsis; also the root's aria-label (unless one is passed) and in the remove label. A blank or non-string name draws nothing. */
  name: string;
  /** Media type, e.g. "image/png": an image/* type with a url shows a thumbnail; anything else shows a file icon. Case-insensitive. */
  mediaType?: string;
  /** Image URL for the thumbnail; used only when mediaType is image/*. Not a link. A blank, scriptable (`javascript:`/`vbscript:`) or non-image `data:` url shows the file icon instead. */
  url?: string;
  /** Secondary text under the name, such as a file size. A blank one draws nothing. */
  description?: string;
  /**
   * "chip" is a compact inline row; "card" is a 120px tile with a larger preview and the remove button in its corner.
   * Default "chip". An unknown variant reads as "chip".
   */
  variant?: "chip" | "card";
  /** Shows a remove button, which calls it (with no arguments) when pressed. Only a function shows one. */
  onRemove?: () => void;
  /** Accessible label for the remove button. Default "Remove <name>"; a blank one reads as the default. */
  removeLabel?: string;
}

/** A non-blank string, as given; anything else reads as absent. */
const text = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v : undefined);

/** MIME types are case-insensitive, and may carry parameters ("image/png; charset=..."). */
const isImageType = (t?: string) => (text(t)?.trim().toLowerCase().startsWith("image/") ?? false);

/**
 * A usable image source, or undefined: blank sources and the schemes a URL parser would still run
 * (`javascript:`, `vbscript:`) are dropped, and `data:` is kept only for images, since a thumbnail is
 * not a link. Tabs and newlines are stripped and leading C0 controls/spaces ignored first, as the URL
 * parser does, so `java\tscript:` does not slip past the scheme test.
 */
const safeImageUrl = (url: unknown): string | undefined => {
  if (typeof url !== "string") return undefined;
  const cleaned = url.replace(/[\t\r\n]/g, "").replace(/^[\x00-\x20]+/, "").trimEnd();
  if (!cleaned || /^(javascript|vbscript):/i.test(cleaned)) return undefined;
  if (/^data:/i.test(cleaned) && !/^data:image\//i.test(cleaned)) return undefined;
  return cleaned;
};

/**
 * A file or image attached to a message: a thumbnail or file icon (decorative), the name and description, then children
 * and an optional remove button. Renders a `<div role="group">` labelled by the name; role, aria-label and other
 * attributes (id, data-*, event handlers; onClick is left out of the type) are forwarded.
 */
export function Attachment(props: AttachmentProps) {
  const rest = omit(props, "name", "mediaType", "url", "description", "variant", "onRemove", "removeLabel", "class", "children");
  const name = () => text(props.name);
  const variant = () => (props.variant === "card" ? "card" : "chip");
  const url = () => safeImageUrl(props.url);
  const [failed, setFailed] = createSignal<string | undefined>(undefined);
  // A thumbnail that fails to load falls back to the file icon, as Avatar falls back to initials.
  const image = () => isImageType(props.mediaType) && !!url() && failed() !== url();
  const removable = () => typeof props.onRemove === "function";
  return (
    <Show when={name()}>
      <div
        {...rest}
        role={props.role ?? "group"}
        aria-label={text(props["aria-label"]) ?? name()}
        data-variant={variant()}
        class={["ds-attachment", `ds-attachment--${variant()}`, props.class]}
      >
        <span class="ds-attachment__preview" aria-hidden="true">
          <Show when={image()} fallback={<Icon name="file" fallback={fileGlyph} size="sm" />}>
            <img class="ds-attachment__img" src={url()} alt="" onError={() => setFailed(url())} />
          </Show>
        </span>
        <span class="ds-attachment__body">
          <span class="ds-attachment__name">{name()}</span>
          <Show when={text(props.description)}>
            <span class="ds-attachment__desc">{text(props.description)}</span>
          </Show>
        </span>
        {props.children}
        <Show when={removable()}>
          <button
            type="button"
            class="ds-attachment__remove"
            aria-label={text(props.removeLabel) ?? `Remove ${name()}`}
            onClick={() => props.onRemove?.()}
          >
            <Icon name="x" fallback={x} size="xs" class="ds-attachment__remove-icon" />
          </button>
        </Show>
      </div>
    </Show>
  );
}
