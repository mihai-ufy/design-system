import { createEffect, createMemo, createSignal, createUniqueId, For, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useControllable } from "./useControllable";
import { focusable, isRtl, rovingKeydown } from "./roving";
import { useOverlayDir } from "./overlayDir";
import "./Tabs.css";

export interface TabItem {
  value: string;
  label: JSX.Element;
  content?: JSX.Element;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: "underline" | "secondary";
  size?: "sm" | "md" | "lg";
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  "aria-label"?: string;
  class?: string;
}

const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable]:not([contenteditable="false"])';

/**
 * WAI-ARIA tabs with automatic activation: arrow keys (mirrored in RTL), Home and End move focus and select; only the
 * selected tab is a tab stop. Panels stay mounted (see below).
 */
export function Tabs(props: TabsProps) {
  const uid = createUniqueId();
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? props.items[0]?.value, (v) => { if (v !== undefined) props.onChange?.(v); });
  const orientation = () => props.orientation ?? "horizontal";
  const isDisabled = (item: TabItem) => !!(props.disabled || item.disabled);
  const hasPanels = () => props.items.some((item) => item.content != null);
  // Values may hold characters that ids (space-separated in aria-controls/labelledby) cannot.
  const idPart = (v: string) => v.replace(/[^A-Za-z0-9-]/g, (c) => `_${c.charCodeAt(0).toString(16)}_`);
  const tabId = (v: string) => `ds-tabs-${uid}-tab-${idPart(v)}`;
  const panelId = (v: string) => `ds-tabs-${uid}-panel-${idPart(v)}`;
  // There is always a selected tab: the value when it names an enabled tab, else the first enabled tab (else, all
  // disabled, the value's tab or the first). It is also the tab stop.
  const selected = createMemo(() => {
    const items = props.items;
    const match = items.find((item) => item.value === value());
    return (match && !isDisabled(match) ? match : items.find((item) => !isDisabled(item)) ?? match ?? items[0])?.value;
  });
  // A value that cannot be selected (missing, or a disabled tab) is replaced and reported through onChange.
  createEffect(() => [selected(), value()] as const, ([sel, v]) => { if (sel !== undefined && sel !== v) setValue(sel); });
  const select = (item: TabItem) => { if (!isDisabled(item) && item.value !== value()) setValue(item.value); };

  let list!: HTMLDivElement;
  let indicator!: HTMLDivElement;
  const tabs = () => focusable(list.querySelectorAll('[role="tab"]'));
  const onKeyDown = (e: KeyboardEvent) => {
    const target = rovingKeydown(e, tabs(), { orientation: orientation(), rtl: isRtl(list) });
    const item = target && props.items.find((i) => tabId(i.value) === target.id);
    if (item) select(item);
    // rovingKeydown only focuses: in a strip that scrolls, the focused tab can land off-screen
    // (focus() does not scroll a scrollable ancestor reliably). Bring it into the strip's view.
    if (target && typeof target.scrollIntoView === "function") {
      // A tab wider than the strip can never fit: "nearest" would centre it and hide both edges,
      // so align its start edge instead. Ordinary tabs use "nearest" and stay put when already visible.
      const tooWide = orientation() === "vertical" ? target.offsetHeight > list.clientHeight : target.offsetWidth > list.clientWidth;
      target.scrollIntoView(tooWide ? { block: orientation() === "vertical" ? "start" : "nearest", inline: orientation() === "vertical" ? "nearest" : "start" } : { block: "nearest", inline: "nearest" });
    }
  };

  // The indicator is sized and moved under the selected tab through two custom properties.
  const placeIndicator = () => {
    const tab = list?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!tab || !indicator) return;
    const vertical = orientation() === "vertical";
    const offset = vertical ? tab.offsetTop
      : isRtl(list) ? -(list.offsetWidth - tab.offsetWidth - tab.offsetLeft) : tab.offsetLeft;
    indicator.style.setProperty("--ds-tabs-indicator-size", `${vertical ? tab.offsetHeight : tab.offsetWidth}px`);
    indicator.style.setProperty("--ds-tabs-indicator-offset", `${offset}px`);
  };
  const dir = useOverlayDir();
  createEffect(() => [selected(), orientation(), props.items, dir()], placeIndicator);
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => placeIndicator());
    createEffect(() => props.items, () => {
      ro.disconnect();
      ro.observe(list);
      for (const tab of list.querySelectorAll('[role="tab"]')) ro.observe(tab);
    });
    onCleanup(() => ro.disconnect());
  }
  if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") {
    // A `dir` flip (on <html>, or a DirectionProvider above) moves every tab to the other side but
    // changes no size, so neither the effect's reactive sources (useOverlayDir reads document.dir
    // imperatively) nor ResizeObserver re-place the indicator: it would keep the old direction's
    // offset, past the list's edge in RTL. Re-place it on any dir change.
    const mo = new MutationObserver(() => placeIndicator());
    mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["dir"] });
    onCleanup(() => mo.disconnect());
  }

  return (
    <div
      class={["ds-tabs", `ds-tabs--${props.variant ?? "underline"}`, `ds-tabs--${props.size ?? "md"}`, props.class]}
      data-orientation={orientation()}
    >
      <div
        ref={list}
        role="tablist"
        class="ds-tabs__list"
        aria-label={props["aria-label"]}
        aria-orientation={orientation()}
        data-orientation={orientation()}
        onKeyDown={onKeyDown}
      >
        <For each={props.items}>{(item) => {
          const isSelected = () => item.value === selected();
          return (
            <button
              type="button"
              role="tab"
              id={tabId(item.value)}
              class="ds-tabs__trigger"
              aria-selected={isSelected() ? "true" : "false"}
              aria-controls={hasPanels() ? panelId(item.value) : undefined}
              tabindex={isSelected() && !isDisabled(item) ? 0 : -1}
              disabled={isDisabled(item)}
              data-selected={isSelected() ? "" : undefined}
              data-disabled={isDisabled(item) ? "" : undefined}
              data-orientation={orientation()}
              onClick={(e) => { e.currentTarget.focus(); select(item); }}
            >
              {item.label}
            </button>
          );
        }}</For>
        <div ref={indicator} class="ds-tabs__indicator" role="presentation" data-orientation={orientation()} />
      </div>
      {/* Panels stay mounted and share one grid cell, so the container keeps the height of the
          tallest panel and switching tabs never remounts content or shifts the layout. Without any
          content the component is a plain tab strip: no empty panels (they would be tab stops). */}
      <Show when={hasPanels()}>
        <div class="ds-tabs__panels">
          <For each={props.items}>{(item) => {
            // The selected panel is a tab stop only when nothing inside it can take focus.
            const [hasTabbable, setHasTabbable] = createSignal(false);
            let panel!: HTMLDivElement;
            createEffect(() => true, () => {
              const update = () => setHasTabbable(!!panel.querySelector(TABBABLE));
              update();
              const mo = new MutationObserver(update);
              mo.observe(panel, { subtree: true, childList: true, attributes: true, attributeFilter: ["tabindex", "disabled", "href"] });
              return () => mo.disconnect();
            });
            const isSelected = () => item.value === selected();
            return (
              <div
                ref={panel}
                role="tabpanel"
                id={panelId(item.value)}
                class="ds-tabs__content"
                aria-labelledby={tabId(item.value)}
                tabindex={isSelected() ? (hasTabbable() ? undefined : 0) : -1}
                data-selected={isSelected() ? "" : undefined}
                data-orientation={orientation()}
              >
                {item.content}
              </div>
            );
          }}</For>
        </div>
      </Show>
    </div>
  );
}
