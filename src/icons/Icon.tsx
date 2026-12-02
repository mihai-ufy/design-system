import "./Icon.css";
import { resolveGlyph, useProvidedIconSet } from "./context";
import type { IconDef, IconRenderProps, IconSet } from "./types";
// Type-only (erased): ./public is the module that pulls in the whole Lucide map.
import type { IconProps } from "./public";

export interface GlyphIconProps extends IconProps {
  /** Drawn as a Lucide glyph when the active set has no `name`: pass the matching export of ./glyphs. */
  fallback?: IconDef;
}

/**
 * The icon renderer components use: `<Icon name="check" fallback={check} />`. Only the fallback glyphs a
 * component passes get bundled; the public `Icon` (./public) passes the full Lucide map's glyph instead.
 */
export function Icon(props: GlyphIconProps) {
  const set = useProvidedIconSet();
  const resolved = () => resolveGlyph(set(), props.name, props.fallback);
  const px = () => (typeof props.size === "number" ? props.size : undefined);
  // Size classes go on every icon; the fill/stroke reset only on SVG-string icons, so plugged-in components keep their own paint.
  const cls = (set: IconSet, svg: boolean) =>
    [
      "ds-icon",
      px() === undefined && `ds-icon--${props.size ?? "md"}`,
      svg && "ds-icon--svg",
      svg && (set.stroke ? "ds-icon--stroke" : "ds-icon--fill"),
      `ds-icon--${set.id}`,
      props.class,
    ].filter(Boolean).join(" ");
  const style = () => (px() === undefined ? props.style : { width: `${px()}px`, height: `${px()}px`, ...props.style });
  const a11y = (): Pick<IconRenderProps, "aria-hidden" | "aria-label" | "role"> =>
    props.label ? { role: "img", "aria-label": props.label } : { "aria-hidden": "true" };

  return (
    <>
      {(() => {
        const r = resolved();
        if (typeof r.def === "function") {
          const Custom = r.def;
          return <Custom class={cls(r.set, false)} size={px()} style={style()} data-icon={props.name} {...a11y()} />;
        }
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={r.set.viewBox}
            width={px()}
            height={px()}
            class={cls(r.set, true)}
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
