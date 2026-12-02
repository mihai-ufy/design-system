import "./Toggle.css";
import "./ToggleGroup.css";
import { ToggleGroup as KToggleGroup } from "@kobalte/core/toggle-group";
import { For, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { RtlLocale } from "./overlayDir";

export interface ToggleGroupItem {
  value: string;
  label: JSX.Element;
  disabled?: boolean;
  "aria-label"?: string;
}

export interface ToggleGroupProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
  items: ToggleGroupItem[];
  /** "single" allows one pressed item (default), "multiple" allows any number. */
  type?: "single" | "multiple";
  /** Pressed value: a string for single, a string[] for multiple. */
  value?: string | string[];
  defaultValue?: string | string[];
  /** Receives a string (or undefined when cleared) for single, a string[] for multiple. */
  onChange?: (value: string | string[] | undefined) => void;
  variant?: "default" | "outline";
  size?: "sm" | "md" | "lg";
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
}

/** A set of toggle buttons sharing one selection model, with roving keyboard focus (Kobalte ToggleGroup). */
export function ToggleGroup(props: ToggleGroupProps) {
  const rest = omit(props, "items", "type", "value", "defaultValue", "onChange", "variant", "size", "orientation", "disabled", "class");
  const multiple = () => props.type === "multiple";
  const variant = () => props.variant ?? "default";
  const orientation = () => props.orientation ?? "horizontal";
  // RtlLocale gives Kobalte an RTL locale so Left/Right arrow keys follow the visual order.
  return (
    <RtlLocale><KToggleGroup
      {...rest}
      multiple={multiple()}
      value={props.value as never}
      defaultValue={props.defaultValue as never}
      onChange={(v: unknown) => props.onChange?.((multiple() ? v : v ?? undefined) as string | string[] | undefined)}
      orientation={orientation()}
      disabled={props.disabled}
      class={["ds-togglegroup", `ds-togglegroup--${variant()}`, `ds-togglegroup--${orientation()}`, props.class]}
    >
      <For each={props.items}>{(item) => (
        <KToggleGroup.Item
          value={item.value}
          disabled={item.disabled}
          aria-label={item["aria-label"]}
          class={["ds-toggle", `ds-toggle--${variant()}`, `ds-toggle--${props.size ?? "md"}`]}
        >
          {item.label}
        </KToggleGroup.Item>
      )}</For>
    </KToggleGroup></RtlLocale>
  );
}
