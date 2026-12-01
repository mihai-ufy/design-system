import "./Icon.css";
import type { JSX } from "@solidjs/web";
import { resolveIcon, useIconSet } from "./context";
import type { IconName, IconRenderProps } from "./types";

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface IconProps {
  /** Semantic name (Lucide vocabulary); the active `IconProvider` set decides the glyph. */
  name: IconName;
  /** Token size (`--ds-icon-size-*`) or a px number. Default "md" (20px); "xs" is 14px. */
  size?: IconSize | number;
  /** Accessible name. Omit for decorative icons (they get aria-hidden). */
  label?: string;
  class?: string;
  style?: JSX.CSSProperties;
}

/** Renders a semantic icon from the active set. Inherits color through currentColor. */
export function Icon(props: IconProps) {
  const set = useIconSet();
  const resolved = () => resolveIcon(set(), props.name);
  const px = () => (typeof props.size === "number" ? props.size : undefined);
  // Size classes go on every icon; the fill/stroke reset only on SVG-string icons, so plugged-in components keep their own paint.
  const cls = (svg: boolean) => {
    const s = resolved().set;
    return [
      "ds-icon",
      px() === undefined && `ds-icon--${props.size ?? "md"}`,
      svg && "ds-icon--svg",
      svg && (s.stroke ? "ds-icon--stroke" : "ds-icon--fill"),
      `ds-icon--${s.id}`,
      props.class,
    ].filter(Boolean).join(" ");
  };
  const style = () => (px() === undefined ? props.style : { width: `${px()}px`, height: `${px()}px`, ...props.style });
  const a11y = (): Pick<IconRenderProps, "aria-hidden" | "aria-label" | "role"> =>
    props.label ? { role: "img", "aria-label": props.label } : { "aria-hidden": "true" };

  return (
    <>
      {(() => {
        const r = resolved();
        if (typeof r.def === "function") {
          const Custom = r.def;
          return <Custom class={cls(false)} size={px()} style={style()} data-icon={props.name} {...a11y()} />;
        }
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={r.set.viewBox}
            width={px()}
            height={px()}
            class={cls(true)}
            style={style()}
            data-icon={props.name}
            {...a11y()}
            innerHTML={r.def}
          />
        );
      })()}
    </>
  );
}
