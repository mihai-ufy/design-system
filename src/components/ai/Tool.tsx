import { Collapsible } from "@kobalte/core/collapsible";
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

const json = (v: unknown) => JSON.stringify(v, null, 2) ?? "";

export interface ToolProps {
  children?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
}

/** Collapsible container for one tool call. */
export function Tool(props: ToolProps) {
  return (
    <Collapsible
      class={["ds-tool", props.class]}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
    >
      {props.children}
    </Collapsible>
  );
}

export interface ToolHeaderProps {
  /** Tool name, e.g. "web_search". */
  name: string;
  /** What the call does, e.g. the command or file path. Shown after the name, truncated, with the full text as a tooltip. */
  detail?: string;
  state: ToolState;
  /** Optional duration text, e.g. "1.2s". */
  duration?: string;
}

export function ToolStatus(props: { state: ToolState }) {
  const meta = () => STATE_META[props.state];
  return (
    <Badge tone={meta().tone} size="sm" class="ds-tool__status" data-state={props.state}>
      <Show when={props.state === "input-available"}><Spinner size="sm" color="current" label="Running" /></Show>
      {meta().label}
    </Badge>
  );
}

export function ToolHeader(props: ToolHeaderProps) {
  return (
    <Collapsible.Trigger class="ds-tool__trigger">
      <Icon name="wrench" fallback={wrench} size="sm" class="ds-tool__icon" />
      <span class="ds-tool__name">{props.name}</span>
      <Show when={props.detail}><span class="ds-tool__detail" title={props.detail}>{props.detail}</span></Show>
      <ToolStatus state={props.state} />
      <Show when={props.duration}><span class="ds-tool__duration">{props.duration}</span></Show>
      <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-tool__chevron" />
    </Collapsible.Trigger>
  );
}

export function ToolContent(props: { children?: JSX.Element }) {
  return (
    <Collapsible.Content class="ds-tool__content">
      <div class="ds-tool__body">{props.children}</div>
    </Collapsible.Content>
  );
}

export function ToolInput(props: { input: unknown }) {
  return (
    <section class="ds-tool__section">
      <h4 class="ds-tool__heading">Parameters</h4>
      <CodeBlock code={json(props.input)} language="json" />
    </section>
  );
}

export interface ToolOutputProps {
  output?: unknown;
  errorText?: string;
  /** Label shown above the result. Default "json" for structured output, "text" for strings. */
  language?: string;
}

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
