import { Switch as KSwitch } from "@kobalte/core/switch";
import "./Switch.css";
import type { JSX } from "@solidjs/web";

export interface SwitchProps {
  label: JSX.Element;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  name?: string;
  onChange?: (checked: boolean) => void;
}

/** Styled wrapper around Kobalte's Switch (prototype to validate Kobalte on Solid 2). */
export function Switch(props: SwitchProps) {
  return (
    <KSwitch
      class={`ds-switch ds-switch--${props.size ?? "md"}`}
      checked={props.checked}
      defaultChecked={props.defaultChecked}
      disabled={props.disabled}
      name={props.name}
      onChange={props.onChange}
    >
      <KSwitch.Input class="ds-switch__input" />
      <KSwitch.Control class="ds-switch__control">
        <KSwitch.Thumb class="ds-switch__thumb" />
      </KSwitch.Control>
      <KSwitch.Label class="ds-switch__label">{props.label}</KSwitch.Label>
    </KSwitch>
  );
}
