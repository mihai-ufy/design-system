import "./AiContext.css";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Popover } from "../Popover";
import { Progress } from "../Progress";

export interface AiContextUsage {
  input?: number;
  output?: number;
  reasoning?: number;
  cached?: number;
}

export interface AiContextProps {
  /** Tokens currently in the context window. A non-finite or negative value reads as 0. */
  usedTokens: number;
  /** Size of the model's context window. A non-finite or negative value reads as 0, so the percentage reads as 0%. */
  maxTokens: number;
  /** Per-category token counts; a row whose value is non-finite or negative draws nothing. */
  usage?: AiContextUsage;
  /** Cost per million tokens (USD) for input/output; enables a cost row. A non-finite or negative price draws no cost row. */
  pricing?: { input: number; output: number };
  /** Model name shown in the footer; a blank one draws nothing. */
  modelId?: string;
  placement?: "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end";
}

const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
/** A token count: a non-finite or negative value reads as 0, so NaN and Infinity never reach text, the ring or the bar. */
const count = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : 0);
const pctOf = (used: number, max: number) => (max > 0 ? Math.min(100, Math.max(0, (used / max) * 100)) : 0);
const tone = (p: number) => (p >= 90 ? "danger" : p >= 70 ? "warn" : "ok");

/** Circular usage ring. `percent` clamps to 0…100 (NaN reads as 0); a non-finite `size` below 8 reads as the default 20. */
export function AiContextRing(props: { percent: number; size?: number }) {
  const pct = () => (Number.isNaN(props.percent) ? 0 : Math.min(100, Math.max(0, props.percent)));
  const s = () => (Number.isFinite(props.size) && (props.size as number) >= 8 ? (props.size as number) : 20);
  const r = () => (s() - 3) / 2;
  const c = () => 2 * Math.PI * r();
  return (
    <svg class={["ds-aictx__ring", `ds-aictx__ring--${tone(pct())}`]} width={s()} height={s()} viewBox={`0 0 ${s()} ${s()}`} aria-hidden="true">
      <circle class="ds-aictx__ring-bg" cx={s() / 2} cy={s() / 2} r={r()} fill="none" stroke-width="3" />
      <circle class="ds-aictx__ring-fg" cx={s() / 2} cy={s() / 2} r={r()} fill="none" stroke-width="3" stroke-linecap="round"
        stroke-dasharray={`${(c() * pct()) / 100} ${c()}`} transform={`rotate(-90 ${s() / 2} ${s() / 2})`} />
    </svg>
  );
}

/**
 * The body takes every `AiContextProps` except `placement` — standalone there is no popover to
 * place, so accepting it only pretended the prop did something. Written out rather than as
 * `Omit<AiContextProps, "placement">` so the fields stay readable (and indexable) on their own.
 */
export interface AiContextContentProps {
  /** Tokens currently in the context window. A non-finite or negative value reads as 0. */
  usedTokens: number;
  /** Size of the model's context window. A non-finite or negative value reads as 0, so the percentage reads as 0%. */
  maxTokens: number;
  /** Per-category token counts; a row whose value is non-finite or negative draws nothing. */
  usage?: AiContextUsage;
  /** Cost per million tokens (USD) for input/output; enables a cost row. A non-finite or negative price draws no cost row. */
  pricing?: { input: number; output: number };
  /** Model name shown in the footer; a blank one draws nothing. */
  modelId?: string;
}

/** Usage details body (also usable standalone). */
export function AiContextContent(props: AiContextContentProps): JSX.Element {
  const used = () => count(props.usedTokens);
  const max = () => count(props.maxTokens);
  const pct = () => pctOf(used(), max());
  const rows = (): [string, number][] => [
    ["Input", props.usage?.input],
    ["Output", props.usage?.output],
    ["Reasoning", props.usage?.reasoning],
    ["Cached", props.usage?.cached],
  ].filter((r): r is [string, number] => typeof r[1] === "number" && Number.isFinite(r[1]) && r[1] >= 0);
  const priced = () => props.pricing && Number.isFinite(props.pricing.input) && props.pricing.input >= 0 && Number.isFinite(props.pricing.output) && props.pricing.output >= 0;
  const cost = () => (props.usage && priced()
    ? (count(props.usage.input) * (props.pricing!.input) + count(props.usage.output) * (props.pricing!.output)) / 1_000_000
    : undefined);
  const model = () => (typeof props.modelId === "string" && props.modelId.trim() ? props.modelId.trim() : undefined);
  return (
    <div class="ds-aictx__content">
      <div class="ds-aictx__head">
        <span>{pct().toFixed(1)}%</span>
        <span class="ds-aictx__muted">{compact(used())} / {compact(max())}</span>
      </div>
      <Progress value={pct()} size="sm" tone={tone(pct()) === "danger" ? "danger" : "primary"} label="Context window usage" />
      <dl class="ds-aictx__rows">
        <For each={rows()}>{(r) => (
          <div class="ds-aictx__row"><dt>{r[0]}</dt><dd>{compact(r[1])}</dd></div>
        )}</For>
        <Show when={cost() !== undefined}>
          <div class="ds-aictx__row ds-aictx__row--total"><dt>Total cost</dt><dd>${cost()!.toFixed(4)}</dd></div>
        </Show>
      </dl>
      <Show when={model()}><div class="ds-aictx__model">{model()}</div></Show>
    </div>
  );
}

/** Context-window indicator: a compact trigger that opens a usage breakdown. */
export function AiContext(props: AiContextProps) {
  const pct = () => pctOf(count(props.usedTokens), count(props.maxTokens));
  const { placement, ...content } = props;
  return (
    <Popover
      placement={placement ?? "bottom-start"}
      triggerClass="ds-aictx__trigger"
      title="Context window"
      trigger={
        <span class="ds-aictx__trigger-inner">
          <span class="ds-aictx__sr">Context window </span>
          <span class="ds-aictx__pct">{Math.round(pct())}%</span>
          <span class="ds-aictx__sr"> used</span>
          <AiContextRing percent={pct()} />
        </span>
      }
    >
      <AiContextContent {...content} />
    </Popover>
  );
}
