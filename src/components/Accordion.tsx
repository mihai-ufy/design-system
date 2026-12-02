import "./Accordion.css";
import { Disclosure, DisclosureGroup, DisclosureGroupItem } from "./disclosure";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { chevronDown } from "../icons/glyphs";

export interface AccordionProps {
  /** "single" opens one item at a time; "multiple" allows several. */
  type?: "single" | "multiple";
  /** Single mode only: allow closing the open item. Default true. */
  collapsible?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  class?: string;
  children?: JSX.Element;
}

export interface AccordionItemProps {
  value: string;
  disabled?: boolean;
  class?: string;
  children?: JSX.Element;
}

export interface AccordionTriggerProps {
  class?: string;
  children?: JSX.Element;
}

export interface AccordionContentProps {
  class?: string;
  children?: JSX.Element;
}

/** Vertically stacked set of expandable sections; Up/Down/Home/End move between the headers. */
export function Accordion(props: AccordionProps) {
  return (
    <DisclosureGroup
      class={["ds-accordion", props.class]}
      multiple={props.type === "multiple"}
      collapsible={props.collapsible}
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
    <DisclosureGroupItem class={["ds-accordion__item", props.class]} value={props.value} disabled={props.disabled}>
      {props.children}
    </DisclosureGroupItem>
  );
}

export function AccordionTrigger(props: AccordionTriggerProps) {
  return (
    <Disclosure.Header class="ds-accordion__header">
      <Disclosure.Trigger class={["ds-accordion__trigger", props.class]}>
        <span class="ds-accordion__title">{props.children}</span>
        <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-accordion__icon" />
      </Disclosure.Trigger>
    </Disclosure.Header>
  );
}

export function AccordionContent(props: AccordionContentProps) {
  return (
    <Disclosure.Content class={["ds-accordion__content", props.class]}>
      <div class="ds-accordion__body">{props.children}</div>
    </Disclosure.Content>
  );
}
