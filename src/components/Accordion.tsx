import "./Accordion.css";
import { Accordion as KAccordion } from "@kobalte/core/accordion";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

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

const cx = (base: string, extra?: string) => `${base} ${extra ?? ""}`.trim();

/** Vertically stacked set of expandable sections, built on Kobalte Accordion. */
export function Accordion(props: AccordionProps) {
  const multiple = () => props.type === "multiple";
  return (
    <KAccordion
      class={cx("ds-accordion", props.class)}
      multiple={multiple()}
      collapsible={multiple() ? undefined : props.collapsible ?? true}
      value={props.value}
      defaultValue={props.defaultValue}
      onChange={props.onValueChange}
    >
      {props.children}
    </KAccordion>
  );
}

export function AccordionItem(props: AccordionItemProps) {
  return (
    <KAccordion.Item class={cx("ds-accordion__item", props.class)} value={props.value} disabled={props.disabled}>
      {props.children}
    </KAccordion.Item>
  );
}

export function AccordionTrigger(props: AccordionTriggerProps) {
  return (
    <KAccordion.Header class="ds-accordion__header">
      <KAccordion.Trigger class={cx("ds-accordion__trigger", props.class)}>
        <span class="ds-accordion__title">{props.children}</span>
        <svg class="ds-accordion__icon" viewBox="0 0 16 16" width="16" height="16" fill="none"
          stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 6l4 4 4-4" />
        </svg>
      </KAccordion.Trigger>
    </KAccordion.Header>
  );
}

export function AccordionContent(props: AccordionContentProps) {
  return (
    <KAccordion.Content class={cx("ds-accordion__content", props.class)}>
      <div class="ds-accordion__body">{props.children}</div>
    </KAccordion.Content>
  );
}
