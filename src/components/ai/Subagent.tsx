import { Collapsible } from "@kobalte/core/collapsible";
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import { StatusDot } from "../StatusDot";
import "./Subagent.css";

export type SubagentStatus = "pending" | "running" | "completed" | "error";
export type SubagentToolStatus = "running" | "completed" | "error";

export interface SubagentToolCall {
  id: string;
  name: string;
  status: SubagentToolStatus;
  input?: unknown;
  output?: unknown;
  error?: string;
}

export interface SubagentProps {
  /** Subagent name, e.g. "researcher". */
  name: string;
  /** Short description of the delegated task. */
  task?: JSX.Element;
  status?: SubagentStatus;
  /** Tool calls made by the subagent. */
  tools?: SubagentToolCall[];
  /** Final result text (or any node). */
  result?: JSX.Element;
  /** Error message shown when status is "error". */
  error?: string;
  /** Run time in seconds. */
  duration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  class?: string;
  children?: JSX.Element;
}

const STATUS: Record<SubagentStatus, { label: string; tone: "neutral" | "info" | "success" | "danger" }> = {
  pending: { label: "Pending", tone: "neutral" },
  running: { label: "Running", tone: "info" },
  completed: { label: "Completed", tone: "success" },
  error: { label: "Error", tone: "danger" },
};

function Chevron() {
  return (
    <svg class="ds-subagent__chevron" viewBox="0 0 16 16" width="16" height="16" fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

function BotIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="5.5" width="10" height="7" rx="2" />
      <path d="M8 5.5V3M6 8.5v1M10 8.5v1" />
      <circle cx="8" cy="2.5" r=".5" />
    </svg>
  );
}

const fmt = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v, null, 2));

/** A single tool call row inside a Subagent. Expands to show input and output. */
export function SubagentTool(props: { tool: SubagentToolCall }) {
  const t = () => props.tool;
  const hasDetail = () => t().input !== undefined || t().output !== undefined || !!t().error;
  return (
    <Collapsible class="ds-subagent__tool" disabled={!hasDetail()}>
      <Collapsible.Trigger class="ds-subagent__tool-trigger">
        <Show when={t().status === "running"} fallback={
          <StatusDot tone={t().status === "error" ? "danger" : "success"} label={t().status === "error" ? "Failed" : "Done"} />
        }>
          <Spinner size="sm" label="Running" />
        </Show>
        <code class="ds-subagent__tool-name">{t().name}</code>
        <Show when={hasDetail()}><Chevron /></Show>
      </Collapsible.Trigger>
      <Collapsible.Content class="ds-subagent__tool-content">
        <div class="ds-subagent__tool-body">
          <Show when={t().input !== undefined}>
            <div class="ds-subagent__label">Input</div>
            <pre class="ds-subagent__pre" dir="ltr">{fmt(t().input)}</pre>
          </Show>
          <Show when={t().error}>
            <div class="ds-subagent__label">Error</div>
            <pre class="ds-subagent__pre ds-subagent__pre--error" dir="auto">{t().error}</pre>
          </Show>
          <Show when={t().output !== undefined && !t().error}>
            <div class="ds-subagent__label">Output</div>
            <pre class="ds-subagent__pre" dir="ltr">{fmt(t().output)}</pre>
          </Show>
        </div>
      </Collapsible.Content>
    </Collapsible>
  );
}

/** Collapsible card showing a subagent run: task, tool calls and result. */
export function Subagent(props: SubagentProps) {
  const status = () => props.status ?? "completed";
  const s = () => STATUS[status()];
  const count = () => props.tools?.length ?? 0;
  return (
    <Collapsible
      class={`ds-subagent ds-subagent--${status()} ${props.class ?? ""}`}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
    >
      <Collapsible.Trigger class="ds-subagent__trigger">
        <span class="ds-subagent__icon"><BotIcon /></span>
        <span class="ds-subagent__name">{props.name}</span>
        <Badge tone={s().tone} size="sm">
          <Show when={status() === "running"}><Spinner size="sm" color="current" label="Running" /></Show>
          {s().label}
        </Badge>
        <span class="ds-subagent__meta" dir="auto">
          <Show when={count() > 0}>{count()} tool call{count() === 1 ? "" : "s"}</Show>
          <Show when={props.duration !== undefined}>{count() > 0 ? " · " : ""}{props.duration}s</Show>
        </span>
        <Chevron />
      </Collapsible.Trigger>
      <Collapsible.Content class="ds-subagent__content">
        <div class="ds-subagent__body">
          <Show when={props.task}>
            <div>
              <div class="ds-subagent__label">Task</div>
              <div class="ds-subagent__task">{props.task}</div>
            </div>
          </Show>
          <Show when={count() > 0}>
            <div>
              <div class="ds-subagent__label">Tool calls</div>
              <div class="ds-subagent__tools">
                <For each={props.tools}>{(t) => <SubagentTool tool={t} />}</For>
              </div>
            </div>
          </Show>
          {props.children}
          <Show when={props.error && status() === "error"}>
            <div role="alert" class="ds-subagent__error">{props.error}</div>
          </Show>
          <Show when={props.result}>
            <div>
              <div class="ds-subagent__label">Result</div>
              <div class="ds-subagent__result">{props.result}</div>
            </div>
          </Show>
        </div>
      </Collapsible.Content>
    </Collapsible>
  );
}
