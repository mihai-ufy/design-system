import "./Chart.css";
import { createSignal, For, Show, omit, onCleanup } from "solid-js";
import { useOverlayDir } from "./overlayDir";
import type { JSX } from "@solidjs/web";

export interface ChartSeries {
  /** Key of the value in each data row. Values go through `Number()`; one that isn't a number plots as 0. */
  key: string;
  /** Display label (legend, tooltip, data table header). Defaults to key. */
  label?: string;
  /** Any CSS color. Default var(--ds-chart-N), N = 1 to 5 by series index, repeating after five. */
  color?: string;
}

/** One row: the category label under `xKey` and a value under each series key. */
export type ChartDatum = Record<string, string | number>;

export interface ChartProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Rows, one per category, in axis order (mirrored in RTL). */
  data: ChartDatum[];
  /** Series to plot: a line, a filled line or one bar per row each. */
  series: ChartSeries[];
  /** Chart kind. Default "line". */
  type?: "line" | "area" | "bar";
  /** Key of the category label in each row; also the data table's first column header. Default "label". */
  xKey?: string;
  /** Accessible name of the plot (`role="img"`) and caption of the hidden data table; not set on the root. */
  "aria-label": string;
  /** Plot height in pixels (width follows the container). Default 260. */
  height?: number;
  /** Dashed horizontal lines at the five y-axis ticks. Default true. */
  grid?: boolean;
  /** Series names and colors below the plot. Default true. */
  legend?: boolean;
  /**
   * Tooltip and highlight for the hovered point or the one picked with the arrow keys; false also takes the plot
   * out of the tab order. Default true.
   */
  tooltip?: boolean;
  /** Format values in tooltip, axis and table. Default `String(v)`. */
  formatValue?: (v: number) => string;
}

/** Width until the plot is measured (and while it measures 0, e.g. hidden). */
const DEFAULT_W = 600;
/** Margins around the plotting area: room for the x labels below and the y labels at the start. */
const M = { t: 12, r: 12, b: 28, l: 40 };

/** Top of the y axis: v rounded up to 1, 2, 5 or 10 times a power of ten (1 when nothing is above 0). */
function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

/**
 * Line, area or bar chart drawn as SVG, with a visually hidden data table for screen readers. The y axis runs from 0
 * up to `niceMax` of the largest value. `class` and other div attributes go on the root.
 */
export function Chart(props: ChartProps) {
  const rest = omit(props, "data", "series", "type", "xKey", "height", "grid", "legend", "tooltip", "formatValue", "class", "aria-label");
  const [W, setW] = createSignal(DEFAULT_W);
  let ro: ResizeObserver | undefined;
  onCleanup(() => ro?.disconnect());
  const measure = (el: HTMLElement) => {
    const update = () => { const w = Math.round(el.clientWidth); if (w > 0) setW(w); };
    update();
    if (typeof ResizeObserver !== "undefined") { ro = new ResizeObserver(update); ro.observe(el); }
  };
  const [active, setActive] = createSignal<number | null>(null);
  const dir = useOverlayDir();
  const rtl = () => dir() === "rtl";
  /** Mirror a viewBox x coordinate in RTL. */
  const mx = (v: number) => (rtl() ? W() - v : v);
  const type = () => props.type ?? "line";
  const xKey = () => props.xKey ?? "label";
  const H = () => props.height ?? 260;
  const fmt = (v: number) => (props.formatValue ? props.formatValue(v) : String(v));
  const color = (i: number) => props.series[i].color ?? `var(--ds-chart-${(i % 5) + 1})`;
  const name = (i: number) => props.series[i].label ?? props.series[i].key;
  const val = (row: ChartDatum, i: number) => Number(row[props.series[i].key]) || 0;
  const n = () => props.data.length;
  const max = () => niceMax(Math.max(0, ...props.data.flatMap((r) => props.series.map((_s, i) => val(r, i)))));
  const iw = () => W() - M.l - M.r;
  const ih = () => H() - M.t - M.b;
  const band = () => iw() / Math.max(1, n());
  const bar = () => type() === "bar";
  /** Width of each point's hover target, centred on the point: a bar band, or the gap between line points. */
  const hitW = () => (bar() || n() < 2 ? band() : iw() / (n() - 1));
  const x0 = (i: number) => M.l + (bar() ? band() * (i + 0.5) : n() > 1 ? (iw() * i) / (n() - 1) : iw() / 2);
  const x = (i: number) => mx(x0(i));
  const y = (v: number) => M.t + ih() - (v / max()) * ih();
  /** X tick anchor by physical position, so the first/last label stays inside the plot (mirrored in RTL via x()). */
  const tickAnchor = (i: number) => (x(i) <= M.l ? "start" : x(i) >= W() - M.r ? "end" : "middle");
  /** Tooltip left (px), clamped so a tooltip up to its 14rem CSS cap never spills past the chart root. */
  const tooltipLeft = () => {
    const half = Math.min(112, Math.max(0, (W() - 12) / 2));
    return Math.min(W() - half, Math.max(half, x(active()!)));
  };
  const ticks = () => [0, 1, 2, 3, 4].map((t) => (max() * t) / 4);
  const path = (s: number) => props.data.map((r, i) => `${i ? "L" : "M"}${x(i)},${y(val(r, s))}`).join(" ");
  const areaPath = (s: number) => `${path(s)} L${x(n() - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const barW = () => Math.min(40, (band() * 0.7) / Math.max(1, props.series.length));

  const onKey = (e: KeyboardEvent) => {
    const cur = active();
    const fwd = rtl() ? "ArrowLeft" : "ArrowRight", back = rtl() ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) { e.preventDefault(); setActive(cur === null ? 0 : Math.min(n() - 1, cur + 1)); }
    else if (e.key === back) { e.preventDefault(); setActive(cur === null ? n() - 1 : Math.max(0, cur - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(n() - 1); }
    else if (e.key === "Escape") setActive(null);
  };

  return (
    <div {...rest} class={["ds-chart", `ds-chart--${type()}`, props.class]}>
      <div
        ref={measure}
        class="ds-chart__plot"
        role="img"
        aria-label={props["aria-label"]}
        tabindex={props.tooltip === false ? undefined : 0}
        onKeyDown={onKey}
        onFocusOut={() => setActive(null)}
        onMouseLeave={() => setActive(null)}
      >
        <svg class="ds-chart__svg" width={W()} height={H()} viewBox={`0 0 ${W()} ${H()}`} aria-hidden="true">
          <Show when={props.grid !== false}>
            <For each={ticks()}>{(t) => <line class="ds-chart__grid" x1={mx(M.l)} x2={mx(W() - M.r)} y1={y(t)} y2={y(t)} />}</For>
          </Show>
          <line class="ds-chart__axis" x1={mx(M.l)} x2={mx(W() - M.r)} y1={y(0)} y2={y(0)} />
          <For each={ticks()}>{(t) => <text class="ds-chart__tick" x={mx(M.l - 6)} y={y(t) + 4} text-anchor="end">{fmt(t)}</text>}</For>
          <For each={props.data}>{(r, i) => <text class="ds-chart__tick" x={x(i())} y={H() - 8} text-anchor={tickAnchor(i())}>{String(r[xKey()])}</text>}</For>
          <Show when={bar()}>
            <For each={props.series}>{(_s, si) => (
              <For each={props.data}>{(r, i) => (
                <rect
                  class="ds-chart__bar" fill={color(si())} rx="3"
                  opacity={active() === null || active() === i() ? 1 : 0.5}
                  x={mx(x0(i()) - (barW() * props.series.length) / 2 + barW() * si()) - (rtl() ? barW() : 0)} width={barW()}
                  y={y(val(r, si()))} height={y(0) - y(val(r, si()))}
                />
              )}</For>
            )}</For>
          </Show>
          <Show when={!bar()}>
            <For each={props.series}>{(_s, si) => (
              <g>
                <Show when={type() === "area"}><path class="ds-chart__area" d={areaPath(si())} fill={color(si())} /></Show>
                <path class="ds-chart__line" d={path(si())} stroke={color(si())} />
              </g>
            )}</For>
            <Show when={active() !== null}>
              <line class="ds-chart__cursor" x1={x(active()!)} x2={x(active()!)} y1={M.t} y2={y(0)} />
              <For each={props.series}>{(_s, si) => (
                <circle class="ds-chart__dot" cx={x(active()!)} cy={y(val(props.data[active()!], si()))} r="4" fill={color(si())} />
              )}</For>
            </Show>
          </Show>
          <Show when={props.tooltip !== false}>
            <For each={props.data}>{(_r, i) => (
              <rect class="ds-chart__hit" x={mx(x0(i()) - hitW() / 2) - (rtl() ? hitW() : 0)} y={M.t}
                width={hitW()} height={ih()} onMouseEnter={() => setActive(i())} />
            )}</For>
          </Show>
        </svg>
      </div>
      <Show when={props.tooltip !== false && active() !== null}>
        <div class="ds-chart__tooltip" role="status" style={{ left: `${tooltipLeft()}px` }}>
          <div class="ds-chart__tooltip-title">{String(props.data[active()!][xKey()])}</div>
          <For each={props.series}>{(_s, si) => (
            <div class="ds-chart__tooltip-row">
              <span class="ds-chart__tooltip-name"><span class="ds-chart__swatch" style={{ background: color(si()) }} />{name(si())}</span>
              <span class="ds-chart__tooltip-value">{fmt(val(props.data[active()!], si()))}</span>
            </div>
          )}</For>
        </div>
      </Show>
      <Show when={props.legend !== false}>
        <ul class="ds-chart__legend">
          <For each={props.series}>{(_s, si) => (
            <li class="ds-chart__legend-item"><span class="ds-chart__swatch" style={{ background: color(si()) }} />{name(si())}</li>
          )}</For>
        </ul>
      </Show>
      <table class="ds-chart__table">
        <caption>{props["aria-label"]}</caption>
        <thead><tr><th scope="col">{xKey()}</th><For each={props.series}>{(_s, si) => <th scope="col">{name(si())}</th>}</For></tr></thead>
        <tbody>
          <For each={props.data}>{(r) => (
            <tr><th scope="row">{String(r[xKey()])}</th><For each={props.series}>{(_s, si) => <td>{fmt(val(r, si()))}</td>}</For></tr>
          )}</For>
        </tbody>
      </table>
    </div>
  );
}
