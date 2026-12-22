import { Disclosure } from "../disclosure";
import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { chevronDown, wrench } from "../../icons/glyphs";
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

export interface ToolProps {
  /** A ToolHeader and a ToolContent. */
  children?: JSX.Element;
  /** Controlled expanded state: a press then only calls onOpenChange. Default undefined (uncontrolled). */
  open?: boolean;
  /** Initial expanded state when uncontrolled. Default false. */
  defaultOpen?: boolean;
  /** Called with the new state when the header is pressed, also when controlled. */
  onOpenChange?: (open: boolean) => void;
  /** Extra class names on the root <div>. */
  class?: string;
}

/** Collapsible container for one tool call, closed by default. Compose with ToolHeader and ToolContent. Takes no attributes besides class. */
export function Tool(props: ToolProps) {
  return (
    <Disclosure
      class={["ds-tool", props.class]}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
    >
      {props.children}
    </Disclosure>
  );
}

export interface ToolHeaderProps {
  /** Tool name, e.g. "web_search", in monospace. */
  name: string;
  /** What the call does, e.g. the command or file path. Shown after the name, truncated, with the full text as a tooltip. Default none. */
  detail?: string;
  /** Shown as a ToolStatus badge. */
  state: ToolState;
  /** Duration text after the badge, e.g. "1.2s". Default none. */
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
  return (
    <Disclosure.Trigger class="ds-tool__trigger">
      <Icon name="wrench" fallback={wrench} size="sm" class="ds-tool__icon" />
      <span class="ds-tool__name">{props.name}</span>
      <Show when={props.detail}><span class="ds-tool__detail" title={props.detail}>{props.detail}</span></Show>
      <ToolStatus state={props.state} />
      <Show when={props.duration}><span class="ds-tool__duration">{props.duration}</span></Show>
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

/** The call's parameters under a "Parameters" heading, pretty-printed as JSON in a CodeBlock (with a Copy button). */
export function ToolInput(props: { input: unknown }) {
  return (
    <section class="ds-tool__section">
      <h4 class="ds-tool__heading">Parameters</h4>
      <CodeBlock code={json(props.input)} language="json" />
    </section>
  );
}

export interface ToolOutputProps {
  /** Result, in a CodeBlock under a "Result" heading: strings as they are, other values pretty-printed as JSON. Default none. */
  output?: unknown;
  /** Error message under an "Error" heading, in a role="alert" box that replaces the output. Default none. */
  errorText?: string;
  /** Label shown above the result (no syntax highlighting). Default "json" for structured output, "text" for strings. */
  language?: string;
}

/** The call's result or error. Renders nothing while output is undefined and there is no errorText. */
export function ToolOutput(props: ToolOutputProps) {
  const code = () => (typeof props.output === "string" ? props.output : json(props.output));
  return (
    <Show when={props.errorText || props.output !== undefined}>
      <section class="ds-tool__section">
        <h4 class="ds-tool__heading">{props.errorText ? "Error" : "Result"}</h4>
        <Show when={props.errorText} fallback={<CodeBlock code={code()} language={props.language ?? (typeof props.output === "string" ? "text" : "json")} />}>
          <div class="ds-tool__error" role="alert">{props.errorText}</div>
        </Show>
      </section>
    </Show>
  );
}
