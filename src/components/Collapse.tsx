import { Disclosure, DisclosureGroup, DisclosureGroupItem } from "./disclosure";
import { For, Show, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Collapse.css";
import { Icon } from "../icons/Icon";
import { chevronDown } from "../icons/glyphs";

export type CollapseSize = "sm" | "md" | "lg";

export interface CollapseProps {
  /** Trigger label. A blank one draws nothing. */
  title: JSX.Element;
  /** Section content. A blank one draws no panel. */
  children?: JSX.Element;
  /** Only boolean `true` counts; anything else reads as closed. */
  open?: boolean;
  /** Only boolean `true` counts; anything else reads as closed. */
  defaultOpen?: boolean;
  /** Only boolean `true` counts; anything else reads as enabled. */
  disabled?: boolean;
  /** Default "md"; any other value reads as "md". */
  size?: CollapseSize;
  /** Only a function counts; anything else is ignored. */
  onOpenChange?: (open: boolean) => void;
  /** Class for the root element. Blank or non-string values draw nothing. */
  class?: string;
}

export interface CollapseGroupItem {
  value: string;
  title: JSX.Element;
  content: JSX.Element;
  disabled?: boolean;
}

export interface CollapseGroupProps {
  /** Sections: entries without a non-blank string `value` or a non-blank `title`, and duplicate values (first wins), are dropped. */
  items: CollapseGroupItem[];
  /** "single" opens one item at a time; "multiple" allows several. Any other value reads as "single". */
  type?: "single" | "multiple";
  /** Default "md"; any other value reads as "md". */
  size?: CollapseSize;
  /** Open item values. Unknown, blank and duplicate values drop out. */
  defaultValue?: string[];
  /** Open item values. Unknown, blank and duplicate values drop out. */
  value?: string[];
  /** Only a function counts; anything else is ignored. */
  onChange?: (value: string[]) => void;
  /** Class for the root element. Blank or non-string values draw nothing. */
  class?: string;
}

/** Content that draws nothing: blank text, an empty array of blank text, or no content at all. */
function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}

const sizeOf = (v: unknown): CollapseSize => (v === "sm" || v === "lg" ? v : "md");

/** A non-blank string, else nothing: a blank or non-string `class` draws no class. */
const cleanClass = (value: unknown): string | undefined => (typeof value === "string" && value.trim() ? value : undefined);

/** Only values that name a usable item, de-duplicated, first occurrence wins. */
function cleanValues(raw: unknown, known: ReadonlySet<string>): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of raw) if (typeof v === "string" && v.trim() && known.has(v) && !seen.has(v)) { seen.add(v); out.push(v); }
  return out;
}

function Chevron() {
  return <Icon name="chevron-down" fallback={chevronDown} size="sm" class="ds-collapse__icon" />;
}

/** Single expandable section. */
export function Collapse(props: CollapseProps) {
  // A blank title would draw an unnamed chevron-only button; draw nothing instead.
  return (
    <Show when={hasContent(props.title)}>
      <Disclosure
        class={["ds-collapse", `ds-collapse--${sizeOf(props.size)}`, cleanClass(props.class)]}
        open={props.open === undefined ? undefined : props.open === true}
        defaultOpen={props.defaultOpen === true}
        disabled={props.disabled === true}
        onOpenChange={typeof props.onOpenChange === "function" ? props.onOpenChange : undefined}
      >
        <Disclosure.Trigger class="ds-collapse__trigger">
          <span class="ds-collapse__title">{props.title}</span>
          <Chevron />
        </Disclosure.Trigger>
        <Show when={hasContent(props.children)}>
          <Disclosure.Content class="ds-collapse__content">
            <div class="ds-collapse__body">{props.children}</div>
          </Disclosure.Content>
        </Show>
      </Disclosure>
    </Show>
  );
}

/** Grouped collapses (accordion): arrow keys move between the headers. */
export function CollapseGroup(props: CollapseGroupProps) {
  const items = createMemo<CollapseGroupItem[]>(() => {
    if (!Array.isArray(props.items)) return [];
    const seen = new Set<string>();
    const out: CollapseGroupItem[] = [];
    for (const item of props.items) {
      if (!item || typeof item !== "object") continue;
      const value = (item as CollapseGroupItem).value;
      if (typeof value !== "string" || !value.trim() || seen.has(value)) continue;
      if (!hasContent((item as CollapseGroupItem).title)) continue;
      seen.add(value);
      out.push({ ...item, disabled: (item as CollapseGroupItem).disabled === true });
    }
    return out;
  });
  const known = () => new Set(items().map((item) => item.value));
  return (
    <DisclosureGroup
      class={["ds-collapse-group", `ds-collapse--${sizeOf(props.size)}`, cleanClass(props.class)]}
      multiple={props.type === "multiple"}
      value={props.value === undefined ? undefined : cleanValues(props.value, known())}
      defaultValue={cleanValues(props.defaultValue, known())}
      onChange={typeof props.onChange === "function" ? props.onChange : undefined}
    >
      <For each={items()}>{(item) => (
        <DisclosureGroupItem class="ds-collapse ds-collapse--grouped" value={item.value} disabled={item.disabled}>
          <Disclosure.Header class="ds-collapse__header">
            <Disclosure.Trigger class="ds-collapse__trigger">
              <span class="ds-collapse__title">{item.title}</span>
              <Chevron />
            </Disclosure.Trigger>
          </Disclosure.Header>
          <Show when={hasContent(item.content)}>
            <Disclosure.Content class="ds-collapse__content ds-collapse__content--accordion">
              <div class="ds-collapse__body">{item.content}</div>
            </Disclosure.Content>
          </Show>
        </DisclosureGroupItem>
      )}</For>
    </DisclosureGroup>
  );
}
