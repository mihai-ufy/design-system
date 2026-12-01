import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Collapse } from "../Collapse";
import { Badge } from "../Badge";
import { Button } from "../Button";
import "./Queue.css";

export interface QueueItemData {
  id: string;
  title: string;
  description?: string;
  completed?: boolean;
  attachments?: { name: string }[];
}

export interface QueueProps {
  /** All items; split into pending and completed sections. */
  items: QueueItemData[];
  onToggle?: (id: string, completed: boolean) => void;
  onRemove?: (id: string) => void;
  pendingLabel?: string;
  completedLabel?: string;
  /** Message when there are no items at all. */
  empty?: JSX.Element;
  class?: string;
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
  );
}

export function QueueItem(props: { item: QueueItemData; onToggle?: QueueProps["onToggle"]; onRemove?: QueueProps["onRemove"] }) {
  return (
    <li class="ds-queue__item" data-completed={props.item.completed ? "" : undefined}>
      <button
        type="button"
        role="checkbox"
        aria-checked={props.item.completed ? "true" : "false"}
        aria-label={`${props.item.completed ? "Mark pending" : "Mark complete"}: ${props.item.title}`}
        class="ds-queue__indicator"
        onClick={() => props.onToggle?.(props.item.id, !props.item.completed)}
      >
        <Show when={props.item.completed}><Check /></Show>
      </button>
      <div class="ds-queue__main">
        <span class="ds-queue__title">{props.item.title}</span>
        <Show when={props.item.description}>
          <span class="ds-queue__desc">{props.item.description}</span>
        </Show>
        <Show when={props.item.attachments?.length}>
          <div class="ds-queue__files">
            <For each={props.item.attachments}>{(f) => <Badge mono size="sm">{f.name}</Badge>}</For>
          </div>
        </Show>
      </div>
      <Show when={props.onRemove}>
        <Button size="sm" variant="ghost" shape="circle" aria-label={`Remove ${props.item.title}`}
          onClick={() => props.onRemove?.(props.item.id)}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"
            stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
        </Button>
      </Show>
    </li>
  );
}

export function QueueSection(props: { label: string; items: QueueItemData[]; tone: "info" | "success"; onToggle?: QueueProps["onToggle"]; onRemove?: QueueProps["onRemove"] }) {
  return (
    <Collapse
      size="sm"
      defaultOpen
      title={<span class="ds-queue__heading">{props.label}<Badge tone={props.tone} size="sm">{props.items.length}</Badge></span>}
    >
      <Show when={props.items.length} fallback={<p class="ds-queue__none">Nothing here.</p>}>
        <ul class="ds-queue__list" aria-label={props.label}>
          <For each={props.items}>{(item) => <QueueItem item={item} onToggle={props.onToggle} onRemove={props.onRemove} />}</For>
        </ul>
      </Show>
    </Collapse>
  );
}

/** Todo-style queue split into pending and completed sections. */
export function Queue(props: QueueProps) {
  const pending = () => props.items.filter((i) => !i.completed);
  const done = () => props.items.filter((i) => i.completed);
  return (
    <div class={`ds-queue ${props.class ?? ""}`}>
      <Show when={props.items.length} fallback={<p class="ds-queue__none">{props.empty ?? "Queue is empty."}</p>}>
        <QueueSection label={props.pendingLabel ?? "Queued"} tone="info" items={pending()} onToggle={props.onToggle} onRemove={props.onRemove} />
        <QueueSection label={props.completedLabel ?? "Completed"} tone="success" items={done()} onToggle={props.onToggle} onRemove={props.onRemove} />
      </Show>
    </div>
  );
}
