import "./Resizable.css";
import { createContext, createSignal, omit, onSettled, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isRtl } from "./roving";

type Direction = "horizontal" | "vertical";
interface PanelCfg { min: () => number; max: () => number; def: () => number | undefined }
interface Ctx {
  direction: () => Direction;
  sizes: () => number[];
  addPanel: (cfg: PanelCfg) => number;
  addHandle: () => number;
  cfg: (i: number) => PanelCfg | undefined;
  resize: (handle: number, delta: number) => void;
  /** Group length in px along its direction. */
  length: () => number;
}
const ResizableContext = /* @__PURE__ */ createContext<Ctx>();

export interface ResizablePanelGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
  direction?: Direction;
  /** Called with the panel sizes (percentages) after every change. */
  onLayout?: (sizes: number[]) => void;
}

export function ResizablePanelGroup(props: ResizablePanelGroupProps) {
  const rest = omit(props, "direction", "onLayout", "class", "children");
  const direction = () => props.direction ?? "horizontal";
  const [sizes, setSizes] = createSignal<number[]>([]);
  const panels: PanelCfg[] = [];
  let handles = 0;
  let el!: HTMLDivElement;

  // Once all panels have registered, resolve defaults into sizes that total 100: unspecified panels share the
  // remainder equally, and specified sizes that do not total 100 (30 + 30, or 120 on its own) are scaled to fill it.
  // Sizes are clamped to each panel's min/max first, so a default outside its own limits does not leak through.
  onSettled(() => {
    const defs = panels.map((p) => { const d = p.def(); return d === undefined ? undefined : Math.min(Math.max(d, p.min()), p.max()); });
    const free = defs.filter((d) => d === undefined).length;
    const used = defs.reduce<number>((s, d) => s + (d ?? 0), 0);
    if (free && used < 100) setSizes(defs.map((d) => d ?? (100 - used) / free));
    else if (used <= 0) setSizes(defs.map(() => 100 / defs.length)); // every default was 0: share equally
    else setSizes(defs.map((d) => (d ?? 0) * (100 / used)));
  });

  const ctx: Ctx = {
    direction,
    sizes,
    addPanel: (cfg) => panels.push(cfg) - 1,
    addHandle: () => handles++,
    cfg: (i) => panels[i],
    length: () => {
      const r = el.getBoundingClientRect();
      return direction() === "vertical" ? r.height : r.width;
    },
    resize: (k, delta) => {
      const s = sizes().slice();
      const a = panels[k], b = panels[k + 1];
      if (!a || !b || s[k] === undefined || s[k + 1] === undefined) return;
      const total = s[k] + s[k + 1];
      const na = Math.min(Math.max(s[k] + delta, a.min(), total - b.max()), a.max(), total - b.min());
      if (na === s[k]) return;
      s[k] = na;
      s[k + 1] = total - na;
      setSizes(s);
      props.onLayout?.(s);
    },
  };

  return (
    <ResizableContext value={ctx}>
      <div
        {...rest}
        ref={el}
        data-orientation={direction()}
        class={["ds-resizable", `ds-resizable--${direction()}`, props.class]}
      >
        {props.children}
      </div>
    </ResizableContext>
  );
}

export interface ResizablePanelProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Initial size in percent. Panels without one share the remaining space. */
  defaultSize?: number;
  /** Minimum size in percent. Default 0. */
  minSize?: number;
  /** Maximum size in percent. Default 100. */
  maxSize?: number;
}

export function ResizablePanel(props: ResizablePanelProps) {
  const rest = omit(props, "defaultSize", "minSize", "maxSize", "class", "style");
  const ctx = useContext(ResizableContext)!;
  const index = ctx.addPanel({
    min: () => props.minSize ?? 0,
    max: () => props.maxSize ?? 100,
    def: () => props.defaultSize,
  });
  const grow = () => ctx.sizes()[index] ?? props.defaultSize ?? 1;
  return (
    <div
      {...rest}
      data-panel=""
      class={["ds-resizable__panel", props.class]}
      style={{ ...(typeof props.style === "object" ? props.style : {}), "flex-grow": grow() }}
    />
  );
}

export interface ResizableHandleProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Show a visible grip. */
  withHandle?: boolean;
  disabled?: boolean;
}

const STEP = 5;

export function ResizableHandle(props: ResizableHandleProps) {
  const rest = omit(props, "withHandle", "disabled", "class", "onKeyDown", "onPointerDown", "onPointerMove", "onPointerUp", "onPointerCancel");
  const ctx = useContext(ResizableContext)!;
  const index = ctx.addHandle();
  const [dragging, setDragging] = createSignal(false);
  const vertical = () => ctx.direction() === "vertical";
  const now = () => ctx.sizes()[index];
  // The floor is the panel's own min, raised by what the next panel's max leaves for this one.
  const min = () => {
    const a = ctx.cfg(index), b = ctx.cfg(index + 1), s = ctx.sizes();
    if (!a || !b || s[index] === undefined || s[index + 1] === undefined) return a?.min() ?? 0;
    return Math.max(a.min(), s[index] + s[index + 1] - b.max());
  };
  const max = () => {
    const s = ctx.sizes();
    const next = ctx.cfg(index + 1);
    const a = ctx.cfg(index);
    if (!a || !next || s[index] === undefined) return 100;
    return Math.min(a.max(), s[index] + s[index + 1] - next.min());
  };
  let active = false;
  let startPos = 0;
  let startSize = 0;
  let startLen = 0;

  const onPointerDown: JSX.EventHandler<HTMLDivElement, PointerEvent> = (e) => {
    if (props.disabled || e.button > 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    startPos = vertical() ? e.clientY : e.clientX;
    startSize = now() ?? 0;
    startLen = ctx.length();
    active = true;
    setDragging(true);
    e.preventDefault();
  };
  const onPointerMove: JSX.EventHandler<HTMLDivElement, PointerEvent> = (e) => {
    if (!active || !startLen) return;
    const pos = vertical() ? e.clientY : e.clientX;
    const sign = !vertical() && isRtl(e.currentTarget) ? -1 : 1;
    ctx.resize(index, startSize + (sign * (pos - startPos) / startLen) * 100 - (now() ?? 0));
  };
  const end = () => { active = false; setDragging(false); };

  const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (e) => {
    if (props.disabled) return;
    const rtl = isRtl(e.currentTarget);
    const dec = vertical() ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const inc = vertical() ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const cur = now() ?? 0;
    let delta: number | undefined;
    if (e.key === dec) delta = -STEP;
    else if (e.key === inc) delta = STEP;
    else if (e.key === "Home") delta = min() - cur;
    else if (e.key === "End") delta = max() - cur;
    if (delta === undefined) return;
    e.preventDefault();
    ctx.resize(index, delta);
  };

  return (
    <div
      {...rest}
      role="separator"
      tabindex={props.disabled ? undefined : 0}
      aria-orientation={vertical() ? "horizontal" : "vertical"}
      aria-valuenow={now() === undefined ? undefined : Math.round(now()!)}
      aria-valuemin={Math.round(min())}
      aria-valuemax={Math.round(max())}
      aria-disabled={props.disabled ? "true" : undefined}
      data-orientation={ctx.direction()}
      data-dragging={dragging() ? "" : undefined}
      class={["ds-resizable__handle", props.class]}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <Show when={props.withHandle}><span class="ds-resizable__grip" aria-hidden="true" /></Show>
    </div>
  );
}
