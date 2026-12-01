import "./Toggle.css";
import "./ToggleGroup.css";
import { ToggleGroup as KToggleGroup } from "@kobalte/core/toggle-group";
import { For, omit } from "solid-js";
import type { JSX } from "@solidjs/web";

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
  onChange?: (value: any) => void;
  variant?: "default" | "outline";
  size?: "sm" | "md" | "lg";
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
}

/** A set of toggle buttons sharing one selection model, with roving keyboard focus (Kobalte ToggleGroup). */
export function ToggleGroup(props: ToggleGroupProps) {
  const rest = omit(props, "items", "type", "value", "defaultValue", "onChange", "variant", "size", "orientation", "disabled", "class");
  return (
    <KToggleGroup
      {...(rest as any)}
      multiple={props.type === "multiple"}
      value={props.value as any}
      defaultValue={props.defaultValue as any}
      onChange={(v: any) => props.onChange?.(props.type === "multiple" ? v : v ?? undefined)}
      orientation={props.orientation ?? "horizontal"}
      disabled={props.disabled}
      class={`ds-togglegroup ds-togglegroup--${props.variant ?? "default"} ds-togglegroup--${props.orientation ?? "horizontal"} ${props.class ?? ""}`}
    >
      <For each={props.items}>{(item) => (
        <KToggleGroup.Item
          value={item.value}
          disabled={item.disabled}
          aria-label={item["aria-label"]}
          class={`ds-toggle ds-toggle--${props.variant ?? "default"} ds-toggle--${props.size ?? "md"}`}
        >
          {item.label}
        </KToggleGroup.Item>
      )}</For>
    </KToggleGroup>
  );
}
