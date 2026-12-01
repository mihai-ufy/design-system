import { Tabs as KTabs } from "@kobalte/core/tabs";
import { I18nProvider } from "@kobalte/core/i18n";
import { For } from "solid-js";
import { useDirection } from "./Direction";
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
}

/** Styled wrapper around Kobalte's Tabs. */
export function Tabs(props: TabsProps) {
  const ctxDir = useDirection();
  const rtl = () => ctxDir() === "rtl" || (typeof document !== "undefined" && document.documentElement.dir === "rtl");
  return (
    <I18nProvider locale={rtl() ? "ar" : "en"}>
    <KTabs
      class={`ds-tabs ds-tabs--${props.variant ?? "underline"} ds-tabs--${props.size ?? "md"}`}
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
          tallest panel and switching tabs never remounts content or shifts the layout. */}
      <div class="ds-tabs__panels">
        <For each={props.items}>{(item) => (
          <KTabs.Content class="ds-tabs__content" value={item.value} forceMount>{item.content}</KTabs.Content>
        )}</For>
      </div>
    </KTabs>
    </I18nProvider>
  );
}
