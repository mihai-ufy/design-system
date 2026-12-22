import "./Accordion.css";
import { Disclosure, DisclosureGroup, DisclosureGroupItem } from "./disclosure";
import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { chevronDown } from "../icons/glyphs";

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

export interface AccordionProps {
  /** "single" opens one item at a time; "multiple" allows several. Any other value reads as "single". */
  type?: "single" | "multiple";
  /** Single mode only: allow closing the open item. Default true. Only boolean `false` locks it open. */
  collapsible?: boolean;
  /** Open item values. Blank, non-string and duplicate entries drop out; an unknown value opens nothing. */
  value?: string[];
  /** Open item values. Blank, non-string and duplicate entries drop out; an unknown value opens nothing. */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  class?: string;
  children?: JSX.Element;
}

export interface AccordionItemProps {
  /** Unique identifier of the item. A blank or non-string value draws nothing; a duplicate draws nothing (first wins). */
  value: string;
  /** Only boolean `true` disables; a truthy string such as `"false"` stays enabled. */
  disabled?: boolean;
  class?: string;
  children?: JSX.Element;
}

export interface AccordionTriggerProps {
  class?: string;
  /** Runs before the toggle; calling `preventDefault()` in it leaves the item as it was. */
  onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  /** A blank trigger draws nothing. */
  children?: JSX.Element;
}

export interface AccordionContentProps {
  class?: string;
  /** Blank content draws no panel. */
  children?: JSX.Element;
}

/** Vertically stacked set of expandable sections; Up/Down/Home/End move between the headers. */
export function Accordion(props: AccordionProps) {
  return (
    <DisclosureGroup
      class={["ds-accordion", props.class]}
      multiple={props.type === "multiple"}
      collapsible={props.collapsible === false ? false : undefined}
      value={props.value}
      defaultValue={props.defaultValue}
      onChange={props.onValueChange}
    >
      {props.children}
    </DisclosureGroup>
  );
}

export function AccordionItem(props: AccordionItemProps) {
  return (
    <DisclosureGroupItem class={["ds-accordion__item", props.class]} value={props.value} disabled={props.disabled === true}>
      {props.children}
    </DisclosureGroupItem>
  );
}

export function AccordionTrigger(props: AccordionTriggerProps) {
  // A blank trigger would draw a chevron-only button with no name; draw nothing instead.
  return (
    <Show when={hasContent(props.children)}>
      <Disclosure.Header class="ds-accordion__header">
        <Disclosure.Trigger class={["ds-accordion__trigger", props.class]} onClick={props.onClick}>
          <span class="ds-accordion__title">{props.children}</span>
          <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-accordion__icon" />
        </Disclosure.Trigger>
      </Disclosure.Header>
    </Show>
  );
}

export function AccordionContent(props: AccordionContentProps) {
  // Blank content would draw an empty padded region; draw no panel instead.
  return (
    <Show when={hasContent(props.children)}>
      <Disclosure.Content class={["ds-accordion__content", props.class]}>
        <div class="ds-accordion__body">{props.children}</div>
      </Disclosure.Content>
    </Show>
  );
}
