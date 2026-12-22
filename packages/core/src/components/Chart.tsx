import "./Chart.css";
import { createMemo, createSignal, For, Show, omit, onCleanup } from "solid-js";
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
  /** Rows, one per category, in axis order (mirrored in RTL). A non-array reads as no rows; entries that are not
   * objects draw nothing. A missing category label draws an empty one, never "undefined". */
  data: ChartDatum[];
  /** Series to plot: a line, a filled line or one bar per row each. A non-array reads as no series; entries that
   * are not objects or have a blank or non-string key draw nothing, and a duplicate key draws nothing (the first
   * wins). A blank label reads as the key, a blank color as the default. */
  series: ChartSeries[];
  /** Chart kind. Default "line"; any other value reads as "line". */
  type?: "line" | "area" | "bar";
  /** Key of the category label in each row; also the data table's first column header. Default "label"; a blank
   * or non-string value reads as "label". */
  xKey?: string;
  /** Accessible name of the plot (`role="img"`) and caption of the hidden data table; not set on the root. A blank
   * or non-string value draws no name. */
  "aria-label": string;
  /** Plot height in pixels (width follows the container). Default 260; a non-finite or non-positive value reads as
   * 260, and the height never goes below 80 so the axes keep room. */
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
  /** Format values in tooltip, axis and table. Default `String(v)`; a non-function reads as `String(v)`. Values
   * that are not finite numbers plot as 0 and negative values plot on the axis (the axis starts at 0), though
   * the table and tooltip still show the value as given. */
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

/** Rows as drawn: only objects from an array. */
function cleanData(data: unknown): ChartDatum[] {
  return Array.isArray(data) ? data.filter((r): r is ChartDatum => !!r && typeof r === "object" && !Array.isArray(r)) : [];
}

/** Series as drawn: objects with a non-blank string key, first key wins; blank labels/colors drop out. */
function cleanSeries(series: unknown): ChartSeries[] {
  if (!Array.isArray(series)) return [];
  const seen = new Set<string>(); const out: ChartSeries[] = [];
  for (const s of series) {
    if (!s || typeof s !== "object" || Array.isArray(s)) continue;
    const { key, label, color } = s as ChartSeries;
    if (typeof key !== "string" || !key.trim() || seen.has(key)) continue;
    seen.add(key);
    out.push({ key, ...(typeof label === "string" && label.trim() ? { label } : {}), ...(typeof color === "string" && color.trim() ? { color } : {}) });
  }
  return out;
}

/** A category label as drawn: a missing value is empty, never the string "undefined". */
function labelOf(row: ChartDatum | undefined, xKey: string): string {
  const v = row?.[xKey];
  return v === undefined || v === null ? "" : String(v);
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
  const rows = createMemo(() => cleanData(props.data));
  const seriesList = createMemo(() => cleanSeries(props.series));
  const type = (): "line" | "area" | "bar" => (props.type === "area" || props.type === "bar" ? props.type : "line");
  const xKey = () => (typeof props.xKey === "string" && props.xKey.trim() ? props.xKey : "label");
  const H = () => (typeof props.height === "number" && Number.isFinite(props.height) && props.height > 0 ? Math.max(80, props.height) : 260);
  const fmt = (v: number) => (typeof props.formatValue === "function" ? props.formatValue(v) : String(v));
  const ariaLabel = () => (typeof props["aria-label"] === "string" && props["aria-label"].trim() ? props["aria-label"] : undefined);
  const color = (i: number) => seriesList()[i].color ?? `var(--ds-chart-${(i % 5) + 1})`;
  const name = (i: number) => seriesList()[i].label ?? seriesList()[i].key;
  /** The value as given, with a non-finite or non-numeric one read as 0; negatives stay negative for display. */
  const val = (row: ChartDatum, i: number) => { const v = Number(row[seriesList()[i].key]); return Number.isFinite(v) ? v : 0; };
  /** The value as plotted: the axis starts at 0, so negatives sit on the axis instead of below it. */
  const plotVal = (row: ChartDatum, i: number) => Math.max(0, val(row, i));
  const n = () => rows().length;
  const max = () => niceMax(Math.max(0, ...rows().flatMap((r) => seriesList().map((_s, i) => plotVal(r, i)))));
  const iw = () => Math.max(0, W() - M.l - M.r);
  const ih = () => Math.max(0, H() - M.t - M.b);
  const activeValid = () => active() !== null && active()! < n();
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
  const path = (s: number) => rows().map((r, i) => `${i ? "L" : "M"}${x(i)},${y(plotVal(r, s))}`).join(" ");
  const areaPath = (s: number) => (n() ? `${path(s)} L${x(n() - 1)},${y(0)} L${x(0)},${y(0)} Z` : "");
  const barW = () => Math.min(40, (band() * 0.7) / Math.max(1, seriesList().length));

  const onKey = (e: KeyboardEvent) => {
    if (!n()) return; // No rows: there is no point to pick, and a tooltip would read a missing row.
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
        aria-label={ariaLabel()}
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
          <For each={rows()}>{(r, i) => <text class="ds-chart__tick" x={x(i())} y={H() - 8} text-anchor={tickAnchor(i())}>{labelOf(r, xKey())}</text>}</For>
          <Show when={bar()}>
            <For each={seriesList()}>{(_s, si) => (
              <For each={rows()}>{(r, i) => (
                <rect
                  class="ds-chart__bar" fill={color(si())} rx="3"
                  opacity={active() === null || active() === i() ? 1 : 0.5}
                  x={mx(x0(i()) - (barW() * seriesList().length) / 2 + barW() * si()) - (rtl() ? barW() : 0)} width={barW()}
                  y={y(plotVal(r, si()))} height={y(0) - y(plotVal(r, si()))}
                />
              )}</For>
            )}</For>
          </Show>
          <Show when={!bar()}>
            <For each={seriesList()}>{(_s, si) => (
              <g>
                <Show when={type() === "area"}><path class="ds-chart__area" d={areaPath(si())} fill={color(si())} /></Show>
                <path class="ds-chart__line" d={path(si())} stroke={color(si())} />
              </g>
            )}</For>
            <Show when={activeValid()}>
              <line class="ds-chart__cursor" x1={x(active()!)} x2={x(active()!)} y1={M.t} y2={y(0)} />
              <For each={seriesList()}>{(_s, si) => (
                <circle class="ds-chart__dot" cx={x(active()!)} cy={y(plotVal(rows()[active()!], si()))} r="4" fill={color(si())} />
              )}</For>
            </Show>
          </Show>
          <Show when={props.tooltip !== false}>
            <For each={rows()}>{(_r, i) => (
              <rect class="ds-chart__hit" x={mx(x0(i()) - hitW() / 2) - (rtl() ? hitW() : 0)} y={M.t}
                width={hitW()} height={ih()} onMouseEnter={() => setActive(i())} />
            )}</For>
          </Show>
        </svg>
      </div>
      <Show when={props.tooltip !== false && activeValid()}>
        <div class="ds-chart__tooltip" role="status" style={{ left: `${tooltipLeft()}px` }}>
          <div class="ds-chart__tooltip-title">{labelOf(rows()[active()!], xKey())}</div>
          <For each={seriesList()}>{(_s, si) => (
            <div class="ds-chart__tooltip-row">
              <span class="ds-chart__tooltip-name"><span class="ds-chart__swatch" style={{ background: color(si()) }} />{name(si())}</span>
              <span class="ds-chart__tooltip-value">{fmt(val(rows()[active()!], si()))}</span>
            </div>
          )}</For>
        </div>
      </Show>
      <Show when={props.legend !== false}>
        <ul class="ds-chart__legend">
          <For each={seriesList()}>{(_s, si) => (
            <li class="ds-chart__legend-item"><span class="ds-chart__swatch" style={{ background: color(si()) }} />{name(si())}</li>
          )}</For>
        </ul>
      </Show>
      <table class="ds-chart__table">
        <caption>{ariaLabel()}</caption>
        <thead><tr><th scope="col">{xKey()}</th><For each={seriesList()}>{(_s, si) => <th scope="col">{name(si())}</th>}</For></tr></thead>
        <tbody>
          <For each={rows()}>{(r) => (
            <tr><th scope="row">{labelOf(r, xKey())}</th><For each={seriesList()}>{(_s, si) => <td>{fmt(val(r, si()))}</td>}</For></tr>
          )}</For>
        </tbody>
      </table>
    </div>
  );
}
