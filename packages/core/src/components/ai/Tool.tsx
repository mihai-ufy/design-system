import { Disclosure } from "../disclosure";
import { createMemo, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { chevronDown, wrench } from "@neaguio/design-system-icons/glyphs";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import { CodeBlock } from "../CodeBlock";
import "./Tool.css";

export type ToolState =
  | "input-streaming"
  | "input-available"
  | "approval-requested"
  | "output-available"
  | "output-error"
  | "output-denied"
  /** The call never got a result (session interrupted, or a replayed log without one). */
  | "interrupted";

const STATE_META: Record<ToolState, { label: string; tone: "neutral" | "info" | "success" | "warning" | "danger" }> = {
  "input-streaming": { label: "Pending", tone: "neutral" },
  "input-available": { label: "Running", tone: "info" },
  "approval-requested": { label: "Awaiting approval", tone: "warning" },
  "output-available": { label: "Completed", tone: "success" },
  "output-error": { label: "Error", tone: "danger" },
  "output-denied": { label: "Denied", tone: "danger" },
  interrupted: { label: "Interrupted", tone: "neutral" },
};

// Tool calls come from the wire, so a value can be circular or hold a BigInt: both make JSON.stringify throw and
// unmount the whole transcript. Circular references print as "[Circular]", BigInts as plain digits, and anything
// else that still throws falls back to String() instead of crashing the render.
const json = (v: unknown): string => {
  try {
    const stack: unknown[] = [];
    return JSON.stringify(v, function (_key, value) {
      if (typeof value === "bigint") return Number.isSafeInteger(Number(value)) ? Number(value) : value.toString();
      if (typeof value !== "object" || value === null) return value;
      while (stack.length && stack[stack.length - 1] !== this) stack.pop();
      if (stack.includes(value)) return "[Circular]";
      stack.push(value);
      return value;
    }, 2) ?? "";
  } catch {
    return String(v);
  }
};

/** A usable text value: a non-blank string (trimmed) or a finite number; anything else reads as no value. */
const textOf = (v: unknown): string | undefined =>
  typeof v === "string" && v.trim() ? v.trim() : typeof v === "number" && Number.isFinite(v) ? String(v) : undefined;

export interface ToolProps {
  /** A ToolHeader and a ToolContent. */
  children?: JSX.Element;
  /** Controlled expanded state: a press then only calls onOpenChange. Default undefined (uncontrolled). Only a boolean counts. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. Default false. Only boolean `true` counts. */
  defaultOpen?: boolean;
  /** Called with the new state when the header is pressed, also when controlled. Only a function counts. */
  onOpenChange?: (open: boolean) => void;
  /** Extra class names on the root <div>. Only a non-blank string counts. */
  class?: string;
}

/** Collapsible container for one tool call, closed by default. Compose with ToolHeader and ToolContent. Takes no attributes besides class. */
export function Tool(props: ToolProps) {
  return (
    <Disclosure
      class={["ds-tool", typeof props.class === "string" && props.class.trim() ? props.class : undefined]}
      open={typeof props.open === "boolean" ? props.open : undefined}
      defaultOpen={props.defaultOpen === true}
      onOpenChange={typeof props.onOpenChange === "function" ? props.onOpenChange : undefined}
    >
      {props.children}
    </Disclosure>
  );
}

export interface ToolHeaderProps {
  /** Tool name, e.g. "web_search", in monospace. A blank or non-string name draws no name. */
  name: string;
  /** What the call does, e.g. the command or file path. Shown after the name, truncated, with the full text as a tooltip. Default none. A blank one draws nothing. */
  detail?: string;
  /** Shown as a ToolStatus badge. An unknown value draws an "Unknown" badge. */
  state: ToolState;
  /** Duration text after the badge, e.g. "1.2s". Default none. A blank one draws nothing. */
  duration?: string;
}

/**
 * Status badge of a call: "Pending", "Running" (with a spinner), "Awaiting approval", "Completed", "Error", "Denied" or
 * "Interrupted", in the state's tone. ToolHeader draws one; use it alone in a custom header.
 */
export function ToolStatus(props: { state: ToolState }) {
  // A state outside the union (a JS caller, a replayed log from an older version) must not unmount the transcript.
  const meta = () => STATE_META[props.state] ?? { label: "Unknown", tone: "neutral" as const };
  return (
    <Badge tone={meta().tone} size="sm" class="ds-tool__status" data-state={props.state}>
      <Show when={props.state === "input-available"}><Spinner size="sm" color="current" label="Running" /></Show>
      {meta().label}
    </Badge>
  );
}

/** The button that toggles the call: wrench icon, name, detail, status badge, duration and a chevron. Takes no class or other attributes. */
export function ToolHeader(props: ToolHeaderProps) {
  const name = () => textOf(props.name);
  const detail = () => textOf(props.detail);
  const duration = () => textOf(props.duration);
  return (
    <Disclosure.Trigger class="ds-tool__trigger">
      <Icon name="wrench" fallback={wrench} size="sm" class="ds-tool__icon" />
      <Show when={name()}>{(n) => <span class="ds-tool__name">{n()}</span>}</Show>
      <Show when={detail()}>{(d) => <span class="ds-tool__detail" title={d()}>{d()}</span>}</Show>
      <ToolStatus state={props.state} />
      <Show when={duration()}>{(d) => <span class="ds-tool__duration">{d()}</span>}</Show>
      <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-tool__chevron" />
    </Disclosure.Trigger>
  );
}

/** The call's details (ToolInput, ToolOutput); unmounted while the call is closed, once its closing animation ends. */
export function ToolContent(props: { children?: JSX.Element }) {
  return (
    <Disclosure.Content class="ds-tool__content">
      <div class="ds-tool__body">{props.children}</div>
    </Disclosure.Content>
  );
}

/** The call's parameters under a "Parameters" heading, pretty-printed as JSON in a CodeBlock (with a Copy button). Renders nothing while `input` is undefined or not serializable (a function, a symbol). */
export function ToolInput(props: { input: unknown }) {
  const code = createMemo(() => json(props.input));
  return (
    <Show when={code()}>
      <section class="ds-tool__section">
        <h4 class="ds-tool__heading">Parameters</h4>
        <CodeBlock code={code()} language="json" />
      </section>
    </Show>
  );
}

export interface ToolOutputProps {
  /** Result, in a CodeBlock under a "Result" heading: strings as they are, other values pretty-printed as JSON. Default none. A non-string value that is not serializable (a function, a symbol) draws nothing. */
  output?: unknown;
  /** Error message under an "Error" heading, in a role="alert" box that replaces the output. Default none. A blank one reads as no error. */
  errorText?: string;
  /** Label shown above the result (no syntax highlighting). Default "json" for structured output, "text" for strings. A blank one reads as the default. */
  language?: string;
}

/** The call's result or error. Renders nothing while output is undefined and there is no errorText. */
export function ToolOutput(props: ToolOutputProps) {
  const error = () => textOf(props.errorText);
  const code = createMemo(() => (typeof props.output === "string" ? props.output : json(props.output)));
  return (
    <Show when={error() || (props.output !== undefined && (typeof props.output === "string" || code() !== ""))}>
      <section class="ds-tool__section">
        <h4 class="ds-tool__heading">{error() ? "Error" : "Result"}</h4>
        <Show when={error()} fallback={<CodeBlock code={code()} language={textOf(props.language) ?? (typeof props.output === "string" ? "text" : "json")} />}>
          <div class="ds-tool__error" role="alert">{error()}</div>
        </Show>
      </section>
    </Show>
  );
}
