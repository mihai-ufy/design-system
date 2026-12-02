import { Tabs as KTabs } from "@kobalte/core/tabs";
import { For, Show } from "solid-js";
import { RtlLocale } from "./overlayDir";
import type { JSX } from "@solidjs/web";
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

/**
 * Styled wrapper around Kobalte's Tabs.
 *
 * With `solid-js/attribution` enabled, Solid reports EFFECT_RELAY_TEAR for each trigger on mount. It comes
 * from Kobalte 2.0.0 itself (a bare `<Tabs>` with only triggers reports it too): triggers register in its
 * DOM collection from effects, then TabsRoot sets the focused key from an effect, so every trigger
 * re-renders its tabindex once. Nothing in this wrapper can seed that state; it needs a Kobalte fix.
 */
export function Tabs(props: TabsProps) {
  return (
    <RtlLocale>
    <KTabs
      class={["ds-tabs", `ds-tabs--${props.variant ?? "underline"}`, `ds-tabs--${props.size ?? "md"}`, props.class]}
      value={props.value}
      defaultValue={props.defaultValue ?? props.items[0]?.value}
      onChange={props.onChange}
      orientation={props.orientation}
      disabled={props.disabled}
    >
      <KTabs.List class="ds-tabs__list" aria-label={props["aria-label"]}>
        <For each={props.items}>{(item) => (
          <KTabs.Trigger class="ds-tabs__trigger" value={item.value} disabled={item.disabled}>
            {item.label}
          </KTabs.Trigger>
        )}</For>
        <KTabs.Indicator class="ds-tabs__indicator" />
      </KTabs.List>
      {/* Panels stay mounted and share one grid cell, so the container keeps the height of the
          tallest panel and switching tabs never remounts content or shifts the layout. Without any
          content the component is a plain tab strip: no empty panels (Kobalte makes those tab stops). */}
      <Show when={props.items.some((item) => item.content != null)}>
        <div class="ds-tabs__panels">
          <For each={props.items}>{(item) => (
            <KTabs.Content class="ds-tabs__content" value={item.value} forceMount>{item.content}</KTabs.Content>
          )}</For>
        </div>
      </Show>
    </KTabs>
    </RtlLocale>
  );
}
