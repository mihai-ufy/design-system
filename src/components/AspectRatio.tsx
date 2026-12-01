import "./AspectRatio.css";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface AspectRatioProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Width / height ratio, e.g. 16 / 9. */
  ratio?: number;
}

export function AspectRatio(props: AspectRatioProps) {
  const rest = omit(props, "ratio", "class", "style", "children");
  const style = () => {
    const s = props.style;
    return { ...(s && typeof s === "object" ? s : {}), "--ds-aspect-ratio": String(props.ratio ?? 1) } as JSX.CSSProperties;
  };
  return (
    <div {...rest} class={`ds-aspect-ratio ${props.class ?? ""}`.trim()} style={style()}>
      {props.children}
    </div>
  );
}
