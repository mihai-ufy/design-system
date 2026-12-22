import { Disclosure } from "../disclosure";
import { createMemo, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { bot, chevronDown } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { Spinner } from "../Spinner";
import { StatusDot } from "../StatusDot";
import "./Subagent.css";

export type SubagentStatus = "pending" | "running" | "completed" | "error";
export type SubagentToolStatus = "running" | "completed" | "error";

export interface SubagentToolCall {
  id: string;
  name: string;
  /** Any other value reads as "completed". */
  status: SubagentToolStatus;
  input?: unknown;
  output?: unknown;
  /** A blank or non-string value draws no error. */
  error?: string;
}

export interface SubagentProps {
  /** Subagent name, e.g. "researcher". A blank or non-string value reads as "Subagent". */
  name: string;
  /** Short description of the delegated task. Blank content draws no task section. */
  task?: JSX.Element;
  /** Default "completed"; any other value reads as "completed". */
  status?: SubagentStatus;
  /** Tool calls made by the subagent. A non-array draws none; entries without a non-blank string name draw nothing and are not counted. */
  tools?: SubagentToolCall[];
  /** Final result text (or any node). Blank content draws no result section. */
  result?: JSX.Element;
  /** Error message shown when status is "error". A blank or non-string value draws nothing. */
  error?: string;
  /** Run time in seconds. A non-finite, negative or non-number value draws no duration. */
  duration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  /** Only a function counts. */
  onOpenChange?: (open: boolean) => void;
  /** A non-string value draws no extra class. */
  class?: string;
  children?: JSX.Element;
}

const STATUS: Record<SubagentStatus, { label: string; tone: "neutral" | "info" | "success" | "danger" }> = {
  pending: { label: "Pending", tone: "neutral" },
  running: { label: "Running", tone: "info" },
  completed: { label: "Completed", tone: "success" },
  error: { label: "Error", tone: "danger" },
};

/** A known status, or the fallback: an unknown status has no entry in STATUS and would crash the badge. As in Task. */
const cleanStatus = (value: unknown, fallback: SubagentStatus): SubagentStatus =>
  value === "pending" || value === "running" || value === "completed" || value === "error" ? value : fallback;

const cleanToolStatus = (value: unknown): SubagentToolStatus =>
  value === "running" || value === "error" ? value : "completed";

/** A non-blank string, else the fallback: a blank name would leave the header unnamed. */
const named = (value: unknown, fallback: string): string => (typeof value === "string" && value.trim() ? value : fallback);

/** A non-blank string, or undefined: a blank class, error or tool name draws nothing. */
const nonBlank = (value: unknown): string | undefined => (typeof value === "string" && value.trim() ? value : undefined);

/** A finite, non-negative number, or undefined: NaN, Infinity and negative run times are not durations. */
const cleanDuration = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. As in Task. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

// Tool inputs/outputs come from the wire, so a value can be circular or hold a BigInt: both make JSON.stringify
// throw and unmount the whole transcript. As in Tool: circular references print as "[Circular]", BigInts as plain
// digits, and anything else that still throws falls back to String() instead of crashing the render.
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

const fmt = (v: unknown) => (typeof v === "string" ? v : json(v));

/** A usable tool call: a non-null object with a non-blank string name, its status and error cleaned. */
function cleanTool(raw: unknown): SubagentToolCall | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const name = nonBlank((raw as SubagentToolCall).name);
  if (!name) return undefined;
  const t = raw as SubagentToolCall;
  return { id: t.id, name, status: cleanToolStatus(t.status), input: t.input, output: t.output, error: nonBlank(t.error) };
}

const cleanTools = (raw: unknown): SubagentToolCall[] =>
  Array.isArray(raw) ? raw.flatMap((t) => { const c = cleanTool(t); return c ? [c] : []; }) : [];

/** A single tool call row inside a Subagent. Expands to show input and output. */
export function SubagentTool(props: { tool: SubagentToolCall }) {
  // A degenerate tool draws nothing rather than an unnamed, wrongly-stated row; Subagent already filters these,
  // this keeps a directly used SubagentTool safe too.
  const t = createMemo(() => cleanTool(props.tool));
  const status = () => cleanToolStatus(t()?.status);
  const hasDetail = () => !!t() && ((t()!.input !== undefined && fmt(t()!.input) !== "") ||
    (t()!.output !== undefined && fmt(t()!.output) !== "") || !!t()!.error);
  return (
    <Show when={t()}>
      {(tool) => (
      <Disclosure class="ds-subagent__tool" disabled={!hasDetail()}>
        <Disclosure.Trigger class="ds-subagent__tool-trigger">
          <Show when={status() === "running"} fallback={
            <StatusDot tone={status() === "error" ? "danger" : "success"} label={status() === "error" ? "Failed" : "Done"} />
          }>
            <Spinner size="sm" label="Running" />
          </Show>
          <Show when={tool().name}><code class="ds-subagent__tool-name">{tool().name}</code></Show>
          <Show when={hasDetail()}><Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-subagent__chevron" /></Show>
        </Disclosure.Trigger>
        <Disclosure.Content class="ds-subagent__tool-content">
          <div class="ds-subagent__tool-body">
            <Show when={tool().input !== undefined && fmt(tool().input) !== ""}>
              <div class="ds-subagent__label">Input</div>
              <pre class="ds-subagent__pre" dir="ltr">{fmt(tool().input)}</pre>
            </Show>
            <Show when={tool().error}>
              <div class="ds-subagent__label">Error</div>
              <pre class="ds-subagent__pre ds-subagent__pre--error" dir="auto">{tool().error}</pre>
            </Show>
            <Show when={tool().output !== undefined && !tool().error && fmt(tool().output) !== ""}>
              <div class="ds-subagent__label">Output</div>
              <pre class="ds-subagent__pre" dir="ltr">{fmt(tool().output)}</pre>
            </Show>
          </div>
        </Disclosure.Content>
      </Disclosure>
      )}
    </Show>
  );
}

/** Collapsible card showing a subagent run: task, tool calls and result. */
export function Subagent(props: SubagentProps) {
  const status = () => cleanStatus(props.status, "completed");
  const s = () => STATUS[status()];
  const toolList = createMemo(() => cleanTools(props.tools));
  const count = () => toolList().length;
  const duration = () => cleanDuration(props.duration);
  const error = () => nonBlank(props.error);
  return (
    <Disclosure
      class={["ds-subagent", `ds-subagent--${status()}`, nonBlank(props.class)]}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={(open) => { if (typeof props.onOpenChange === "function") props.onOpenChange(open); }}
    >
      <Disclosure.Trigger class="ds-subagent__trigger">
        <span class="ds-subagent__icon"><Icon name="bot" fallback={bot} size="sm" /></span>
        <span class="ds-subagent__name">{named(props.name, "Subagent")}</span>
        <Badge tone={s().tone} size="sm">
          <Show when={status() === "running"}><Spinner size="sm" color="current" label="Running" /></Show>
          {s().label}
        </Badge>
        <span class="ds-subagent__meta" dir="auto">
          <Show when={count() > 0}>{count()} tool call{count() === 1 ? "" : "s"}</Show>
          <Show when={duration() !== undefined}>{count() > 0 ? " · " : ""}{duration()}s</Show>
        </span>
        <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-subagent__chevron" />
      </Disclosure.Trigger>
      <Disclosure.Content class="ds-subagent__content">
        <div class="ds-subagent__body">
          <Show when={hasContent(props.task)}>
            <div>
              <div class="ds-subagent__label">Task</div>
              <div class="ds-subagent__task">{props.task}</div>
            </div>
          </Show>
          <Show when={count() > 0}>
            <div>
              <div class="ds-subagent__label">Tool calls</div>
              <div class="ds-subagent__tools">
                <For each={toolList()}>{(t) => <SubagentTool tool={t} />}</For>
              </div>
            </div>
          </Show>
          {props.children}
          <Show when={error() && status() === "error"}>
            <div role="alert" class="ds-subagent__error">{error()}</div>
          </Show>
          <Show when={hasContent(props.result)}>
            <div>
              <div class="ds-subagent__label">Result</div>
              <div class="ds-subagent__result">{props.result}</div>
            </div>
          </Show>
        </div>
      </Disclosure.Content>
    </Disclosure>
  );
}
