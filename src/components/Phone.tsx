import "./Phone.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface PhoneProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Frame width in px; height follows a 9:19 ratio. */
  width?: number;
}

export function Phone(props: PhoneProps) {
  const rest = omit(props, "width", "class", "children", "style");
  return (
    <div {...rest} class={["ds-phone", props.class]} style={{ "--ds-phone-width": `${props.width ?? 240}px`, ...(typeof props.style === "object" ? props.style : {}) }}>
      <span class="ds-phone__notch" aria-hidden="true" />
      <div class="ds-phone__screen">{props.children}</div>
    </div>
  );
}
