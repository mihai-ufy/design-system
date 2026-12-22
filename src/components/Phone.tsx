import "./Phone.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface PhoneProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Frame width in px; height follows a 9:19 ratio, and the frame shrinks to fit a narrower container. Default 240; a non-finite, non-positive or non-number value reads as 240, below 120 clamps up to 120 and above 480 clamps down to 480. */
  width?: number;
}

/** A usable frame width: a finite number above 0, clamped to 120…480 so a stray 0, NaN or 10000 cannot draw a
 * crushed or page-tall frame (the screen's 12px side padding and the notch need the 120px floor); anything else
 * reads as the 240px default. `max-width: 100%` still shrinks the frame inside a narrower host. */
const phoneWidth = (w: unknown): number =>
  typeof w === "number" && Number.isFinite(w) && w > 0 ? Math.min(480, Math.max(120, w)) : 240;

/**
 * A phone frame (9:19, with a notch hidden from assistive tech) around a screen that scrolls its content. Other
 * attributes go to the root div (a string or object `style` is merged with the width, and `width` wins over a
 * `--ds-phone-width` in the caller's style); to name the frame, pass a role such as "figure" with an aria-label.
 */
export function Phone(props: PhoneProps) {
  const rest = omit(props, "width", "class", "children", "style");
  // The width reaches the CSS as a variable, merged into a string or object `style` the way AspectRatio does:
  // a string style used to be dropped outright, and a `--ds-phone-width` in the caller's style used to win.
  const style = () => {
    const w = phoneWidth(props.width);
    return typeof props.style === "string"
      ? `${props.style};--ds-phone-width:${w}px`
      : { ...props.style, "--ds-phone-width": `${w}px` };
  };
  return (
    <div {...rest} class={["ds-phone", props.class]} style={style()}>
      <span class="ds-phone__notch" aria-hidden="true" />
      <div class="ds-phone__screen">{props.children}</div>
    </div>
  );
}
