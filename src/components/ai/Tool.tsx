import { Collapsible } from "@kobalte/core/collapsible";
import { Show, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons";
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
  | "output-denied";

const STATE_META: Record<ToolState, { label: string; tone: "neutral" | "info" | "success" | "warning" | "danger" }> = {
  "input-streaming": { label: "Pending", tone: "neutral" },
  "input-available": { label: "Running", tone: "info" },
  "approval-requested": { label: "Awaiting approval", tone: "warning" },
  "output-available": { label: "Completed", tone: "success" },
  "output-error": { label: "Error", tone: "danger" },
  "output-denied": { label: "Denied", tone: "danger" },
};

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
      class={`ds-tool ${props.class ?? ""}`}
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
  state: ToolState;
  /** Optional duration text, e.g. "1.2s". */
  duration?: string;
}

export function ToolStatus(props: { state: ToolState }) {
  const meta = createMemo(() => STATE_META[props.state]);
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
      <Icon name="wrench" size="sm" class="ds-tool__icon" />
      <span class="ds-tool__name">{props.name}</span>
      <ToolStatus state={props.state} />
      <Show when={props.duration}><span class="ds-tool__duration">{props.duration}</span></Show>
      <Icon name="chevron-down" size="sm" class="ds-tool__chevron" />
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
  const code = () => JSON.stringify(props.input, null, 2) ?? "";
  return (
    <section class="ds-tool__section">
      <h4 class="ds-tool__heading">Parameters</h4>
      <CodeBlock code={code()} language="json" />
    </section>
  );
}

export interface ToolOutputProps {
  output?: unknown;
  errorText?: string;
}

export function ToolOutput(props: ToolOutputProps) {
  const code = () => (typeof props.output === "string" ? props.output : JSON.stringify(props.output, null, 2) ?? "");
  return (
    <Show when={props.errorText || props.output !== undefined}>
      <section class="ds-tool__section">
        <h4 class="ds-tool__heading">{props.errorText ? "Error" : "Result"}</h4>
        <Show when={props.errorText} fallback={<CodeBlock code={code()} language="json" />}>
          <div class="ds-tool__error" role="alert">{props.errorText}</div>
        </Show>
      </section>
    </Show>
  );
}
