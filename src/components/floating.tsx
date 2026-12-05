import { autoUpdate, computePosition, flip, offset, shift, type Middleware, type Placement, type VirtualElement } from "@floating-ui/dom";
import { createEffect } from "solid-js";
import type { Direction } from "./Direction";

/**
 * Anchored positioning on Floating UI for every floating part (tooltips, hover cards, popovers): `position: fixed`, so
 * an ancestor's `overflow` does not clip it; flips to the other side and shifts along it to stay 8px inside the
 * viewport. Sets `--ds-floating-transform-origin` on the floating element: the side and corner it grows from (the one
 * facing the anchor). Extra middleware (`arrow`, `size`) is passed in by the parts that need it, so the others do not
 * bundle it.
 */
export interface FloatOptions {
  /** Physical placement (resolve logical `start`/`end` first); `-start`/`-end` alignments follow the element's `dir`. */
  placement: Placement;
  /** Distance from the anchor, in px. */
  gutter: number;
  /** Offset along the anchor's edge, in px (a submenu lines its first item up with its trigger). */
  alignOffset?: number;
  dir: Direction;
  /** An arrow element inside the floating one (see `FloatingArrow`); pass Floating UI's `arrow` middleware for it too. */
  arrow?: HTMLElement;
  /** Appended after offset, flip and shift. */
  middleware?: Middleware[];
  /** Called with the placement actually used (after flipping). */
  onPlacement?: (placement: Placement) => void;
}

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
type Side = keyof typeof OPPOSITE;

/** The side and corner the content grows from: the one facing the anchor. */
function transformOrigin(placement: Placement, dir: Direction) {
  const [side, align] = placement.split("-") as [Side, "start" | "end" | undefined];
  if (!align) return `${OPPOSITE[side]} center`;
  if (side === "left" || side === "right") return `${OPPOSITE[side]} ${align === "start" ? "top" : "bottom"}`;
  return `${OPPOSITE[side]} ${(align === "start") === (dir === "ltr") ? "left" : "right"}`;
}

/** Keeps `el` next to `anchor` until the returned cleanup runs. */
export function float(anchor: Element | VirtualElement, el: HTMLElement, o: FloatOptions): () => void {
  el.style.position = "fixed";
  const update = () => {
    const tip = o.arrow?.clientHeight ? o.arrow.clientHeight / 2 : 0;
    computePosition(anchor, el, {
      strategy: "fixed",
      placement: o.placement,
      middleware: [
        offset({ mainAxis: o.gutter + tip, alignmentAxis: o.alignOffset }),
        flip({ padding: 8 }),
        shift({ padding: 8 }),
        ...(o.middleware ?? []),
      ],
    }).then((pos) => {
      o.onPlacement?.(pos.placement);
      el.style.left = `${Math.round(pos.x)}px`;
      el.style.top = `${Math.round(pos.y)}px`;
      el.style.setProperty("--ds-floating-transform-origin", transformOrigin(pos.placement, o.dir));
      const a = pos.middlewareData.arrow;
      if (o.arrow && a) {
        const side = pos.placement.split("-")[0] as Side;
        Object.assign(o.arrow.style, { left: a.x != null ? `${a.x}px` : "", top: a.y != null ? `${a.y}px` : "", right: "", bottom: "", [side]: "100%" });
        o.arrow.dataset.side = side;
      }
    });
  };
  return autoUpdate(anchor, el, update);
}

/** Keeps `el()` next to `anchor()` while both exist; the options are tracked. */
export function createFloating(anchor: () => Element | VirtualElement | undefined, el: () => HTMLElement | undefined, options: () => FloatOptions) {
  createEffect(
    () => ({ a: anchor(), el: el(), o: options() }),
    ({ a, el, o }) => (a && el ? float(a, el, o) : undefined),
  );
}

/** Kobalte's popper arrow shape, pointing up; rotated to face the anchor. */
const ARROW_PATH = "M23,27.8c1.1,1.2,3.4,2.2,5,2.2h2H0h2c1.7,0,3.9-1,5-2.2l6.6-7.2c0.7-0.8,2-0.8,2.7,0L23,27.8L23,27.8z";

/** An arrow pointing at the anchor, drawn in `currentColor` (set it to the panel's background). Pass its element to `float`. */
export function FloatingArrow(props: { ref: (el: HTMLElement) => void; class?: string }) {
  return (
    <div ref={props.ref} class={["ds-floating-arrow", props.class]} aria-hidden="true">
      <svg viewBox="0 0 30 30" fill="currentColor"><path d={ARROW_PATH} /></svg>
    </div>
  );
}
