import { createEffect, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { check, x } from "@neaguio/design-system-icons/glyphs";
import { Collapse } from "../Collapse";
import { Badge } from "../Badge";
import { Button } from "../Button";
import { createLastFocus } from "../lastFocus";
import "./Queue.css";

export interface QueueItemData {
  id: string;
  title: string;
  description?: string;
  completed?: boolean;
  attachments?: { name: string }[];
}

/** Only entries a row can act on: an object with a non-blank string id (toggle/remove are keyed by it) and title.
    A non-array list, malformed entries and duplicate ids (the first wins) are dropped instead of crashing the render
    or naming two rows the same, as a JS caller passing partial data would otherwise. */
function cleanItems(list: unknown): QueueItemData[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: QueueItemData[] = [];
  for (const i of list) {
    if (!i || typeof i !== "object") continue;
    const { id, title } = i as Partial<QueueItemData>;
    if (typeof id !== "string" || !id.trim() || typeof title !== "string" || !title.trim() || seen.has(id)) continue;
    seen.add(id);
    out.push(i as QueueItemData);
  }
  return out;
}

/** A blank (whitespace-only) label reads as no label, so the default heading/message applies. */
const namedLabel = (v: string | undefined, fallback: string) => (typeof v === "string" && v.trim() ? v : fallback);

export interface QueueProps {
  /** All items; split into pending and completed sections. Malformed entries and duplicate ids are dropped. */
  items: QueueItemData[];
  onToggle?: (id: string, completed: boolean) => void;
  onRemove?: (id: string) => void;
  /** Heading of the pending section. Default "Queued". */
  pendingLabel?: string;
  /** Heading of the completed section. Default "Completed". */
  completedLabel?: string;
  /** Message when there are no items at all. Default "Queue is empty." */
  empty?: JSX.Element;
  class?: string;
}

export function QueueItem(props: { item: QueueItemData; onToggle?: QueueProps["onToggle"]; onRemove?: QueueProps["onRemove"] }) {
  // Attachments are badges, not structure: a non-array or nameless entry renders nothing, never a row of empty pills.
  const files = () => (Array.isArray(props.item.attachments)
    ? props.item.attachments.filter((f): f is { name: string } => !!f && typeof f.name === "string" && !!f.name.trim())
    : []);
  return (
    <li class="ds-queue__item" data-id={props.item.id} data-completed={props.item.completed ? "" : undefined}>
      <button
        type="button"
        role="checkbox"
        aria-checked={props.item.completed ? "true" : "false"}
        aria-label={`${props.item.completed ? "Mark pending" : "Mark complete"}: ${props.item.title}`}
        class="ds-queue__indicator"
        onClick={() => props.onToggle?.(props.item.id, !props.item.completed)}
      >
        <Show when={props.item.completed}><Icon name="check" fallback={check} size="xs" class="ds-queue__check-icon" /></Show>
      </button>
      <div class="ds-queue__main">
        <span class="ds-queue__title">{props.item.title}</span>
        <Show when={props.item.description}>
          <span class="ds-queue__desc">{props.item.description}</span>
        </Show>
        <Show when={files().length}>
          <div class="ds-queue__files">
            <For each={files()}>{(f) => <Badge mono size="sm">{f.name}</Badge>}</For>
          </div>
        </Show>
      </div>
      <Show when={props.onRemove}>
        <Button class="ds-queue__remove" size="sm" variant="ghost" shape="circle" aria-label={`Remove ${props.item.title}`}
          onClick={() => props.onRemove?.(props.item.id)}>
          <Icon name="x" fallback={x} size="xs" />
        </Button>
      </Show>
    </li>
  );
}

export function QueueSection(props: { label: string; items: QueueItemData[]; tone: "info" | "success"; onToggle?: QueueProps["onToggle"]; onRemove?: QueueProps["onRemove"] }) {
  const list = () => cleanItems(props.items);
  return (
    <Collapse
      class="ds-queue__section"
      size="sm"
      defaultOpen
      title={<span class="ds-queue__heading">{props.label}<Badge tone={props.tone} size="sm">{list().length}</Badge></span>}
    >
      <Show when={list().length} fallback={<p class="ds-queue__none">Nothing here.</p>}>
        <ul class="ds-queue__list" aria-label={props.label}>
          <For each={list()}>{(item) => <QueueItem item={item} onToggle={props.onToggle} onRemove={props.onRemove} />}</For>
        </ul>
      </Show>
    </Collapse>
  );
}

/** Where focus was in an item: the control, its item and part, its section and its place in the list. */
interface ItemFocus { el: Element; id: string; part: string; section: number; index: number }

/**
 * Todo-style queue split into pending and completed sections. When the items change under focus, focus follows: a
 * toggled item's checkbox in its new section; for a removed item, the same control on the next item (else the previous
 * one, else the section's toggle, else the empty message).
 */
export function Queue(props: QueueProps) {
  const all = () => cleanItems(props.items);
  const pending = () => all().filter((i) => !i.completed);
  const done = () => all().filter((i) => i.completed);
  const emptyText = () => (typeof props.empty === "string" && !props.empty.trim() ? "Queue is empty." : props.empty ?? "Queue is empty.");
  let root!: HTMLDivElement;
  const focus = createLastFocus();
  let info: ItemFocus | null = null;
  const onFocusIn = (e: FocusEvent) => {
    focus.onFocusIn(e);
    const t = e.target as Element, li = t.closest<HTMLElement>(".ds-queue__item");
    const part = [".ds-queue__indicator", ".ds-queue__remove"].find((p) => t.closest(p));
    const sections = [...root.querySelectorAll(".ds-queue__section")];
    info = li && part ? { el: t, id: li.dataset.id!, part, section: sections.findIndex((x) => x.contains(li)), index: [...li.parentElement!.children].indexOf(li) } : null;
  };
  // Every change that can move or remove an item: a new array, or a store updated in place (completed, splice).
  createEffect(() => [all(), ...all().map((i) => i.completed)], () => {
    const a = document.activeElement, el = focus.get();
    if (!info || !el || info.el !== el || el.isConnected || (a && a !== document.body)) return;
    const { id, part, section, index } = info;
    const items = (scope: ParentNode) => [...scope.querySelectorAll<HTMLElement>(".ds-queue__item")];
    const sec = root.querySelectorAll(".ds-queue__section")[section];
    const moved = items(root).find((li) => li.dataset.id === id);
    const near = sec ? items(sec)[Math.min(index, items(sec).length - 1)] : undefined;
    const item = moved ?? near;
    (item?.querySelector<HTMLElement>(part) ?? item?.querySelector<HTMLElement>(".ds-queue__indicator")
      ?? sec?.querySelector<HTMLElement>(".ds-collapse__trigger") ?? root.querySelector<HTMLElement>(".ds-queue__none"))?.focus();
  }, { defer: true });
  return (
    <div ref={root} class={["ds-queue", props.class]} onFocusIn={onFocusIn} onFocusOut={focus.onFocusOut}>
      <Show when={all().length} fallback={<p class="ds-queue__none" tabindex={-1}>{emptyText()}</p>}>
        <QueueSection label={namedLabel(props.pendingLabel, "Queued")} tone="info" items={pending()} onToggle={props.onToggle} onRemove={props.onRemove} />
        <QueueSection label={namedLabel(props.completedLabel, "Completed")} tone="success" items={done()} onToggle={props.onToggle} onRemove={props.onRemove} />
      </Show>
    </div>
  );
}
