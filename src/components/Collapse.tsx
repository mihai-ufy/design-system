import { Collapsible } from "@kobalte/core/collapsible";
import { Accordion } from "@kobalte/core/accordion";
import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Collapse.css";

export type CollapseSize = "sm" | "md" | "lg";

export interface CollapseProps {
  title: JSX.Element;
  children?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  size?: CollapseSize;
  onOpenChange?: (open: boolean) => void;
}

export interface CollapseGroupItem {
  value: string;
  title: JSX.Element;
  content: JSX.Element;
  disabled?: boolean;
}

export interface CollapseGroupProps {
  items: CollapseGroupItem[];
  /** "single" opens one item at a time; "multiple" allows several. */
  type?: "single" | "multiple";
  size?: CollapseSize;
  defaultValue?: string[];
  value?: string[];
  onChange?: (value: string[]) => void;
}

function Chevron() {
  return (
    <svg class="ds-collapse__icon" viewBox="0 0 16 16" width="16" height="16" fill="none"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

/** Single expandable section, built on Kobalte Collapsible. */
export function Collapse(props: CollapseProps) {
  return (
    <Collapsible
      class={`ds-collapse ds-collapse--${props.size ?? "md"}`}
      open={props.open}
      defaultOpen={props.defaultOpen}
      disabled={props.disabled}
      onOpenChange={props.onOpenChange}
    >
      <Collapsible.Trigger class="ds-collapse__trigger">
        <span class="ds-collapse__title">{props.title}</span>
        <Chevron />
      </Collapsible.Trigger>
      <Collapsible.Content class="ds-collapse__content">
        <div class="ds-collapse__body">{props.children}</div>
      </Collapsible.Content>
    </Collapsible>
  );
}

/** Grouped collapses (accordion), built on Kobalte Accordion. */
export function CollapseGroup(props: CollapseGroupProps) {
  const multiple = () => props.type === "multiple";
  return (
    <Accordion
      class={`ds-collapse-group ds-collapse--${props.size ?? "md"}`}
      multiple={multiple()}
      collapsible
      value={props.value}
      defaultValue={props.defaultValue}
      onChange={props.onChange}
    >
      <For each={props.items}>{(item) => (
        <Accordion.Item class="ds-collapse ds-collapse--grouped" value={item.value} disabled={item.disabled}>
          <Accordion.Header class="ds-collapse__header">
            <Accordion.Trigger class="ds-collapse__trigger">
              <span class="ds-collapse__title">{item.title}</span>
              <Chevron />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content class="ds-collapse__content ds-collapse__content--accordion">
            <div class="ds-collapse__body">{item.content}</div>
          </Accordion.Content>
        </Accordion.Item>
      )}</For>
    </Accordion>
  );
}
