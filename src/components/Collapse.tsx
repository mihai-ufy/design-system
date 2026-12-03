import { Disclosure, DisclosureGroup, DisclosureGroupItem } from "./disclosure";
import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Collapse.css";
import { Icon } from "../icons/Icon";
import { chevronDown } from "../icons/glyphs";

export type CollapseSize = "sm" | "md" | "lg";

export interface CollapseProps {
  title: JSX.Element;
  children?: JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  size?: CollapseSize;
  onOpenChange?: (open: boolean) => void;
  /** Class for the root element. */
  class?: string;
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
  /** Class for the root element. */
  class?: string;
}

function Chevron() {
  return <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-collapse__icon" />;
}

/** Single expandable section. */
export function Collapse(props: CollapseProps) {
  return (
    <Disclosure
      class={["ds-collapse", `ds-collapse--${props.size ?? "md"}`, props.class]}
      open={props.open}
      defaultOpen={props.defaultOpen}
      disabled={props.disabled}
      onOpenChange={props.onOpenChange}
    >
      <Disclosure.Trigger class="ds-collapse__trigger">
        <span class="ds-collapse__title">{props.title}</span>
        <Chevron />
      </Disclosure.Trigger>
      <Disclosure.Content class="ds-collapse__content">
        <div class="ds-collapse__body">{props.children}</div>
      </Disclosure.Content>
    </Disclosure>
  );
}

/** Grouped collapses (accordion): arrow keys move between the headers. */
export function CollapseGroup(props: CollapseGroupProps) {
  return (
    <DisclosureGroup
      class={["ds-collapse-group", `ds-collapse--${props.size ?? "md"}`, props.class]}
      multiple={props.type === "multiple"}
      value={props.value}
      defaultValue={props.defaultValue}
      onChange={props.onChange}
    >
      <For each={props.items}>{(item) => (
        <DisclosureGroupItem class="ds-collapse ds-collapse--grouped" value={item.value} disabled={item.disabled}>
          <Disclosure.Header class="ds-collapse__header">
            <Disclosure.Trigger class="ds-collapse__trigger">
              <span class="ds-collapse__title">{item.title}</span>
              <Chevron />
            </Disclosure.Trigger>
          </Disclosure.Header>
          <Disclosure.Content class="ds-collapse__content ds-collapse__content--accordion">
            <div class="ds-collapse__body">{item.content}</div>
          </Disclosure.Content>
        </DisclosureGroupItem>
      )}</For>
    </DisclosureGroup>
  );
}
