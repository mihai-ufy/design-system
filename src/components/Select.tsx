import { Select as KSelect } from "@kobalte/core/select";
import type { JSX } from "@solidjs/web";
import "./Select.css";
import { Icon } from "../icons/Icon";
import { check, chevronDown } from "../icons/glyphs";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  label?: JSX.Element;
  description?: JSX.Element;
  error?: JSX.Element;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  name?: string;
  onChange?: (value: string | null) => void;
  /** Class for the root element. */
  class?: string;
}

/** Styled single-select built on Kobalte's Select. */
export function Select(props: SelectProps) {
  const find = (v?: string) => props.options.find((o) => o.value === v);
  return (
    <KSelect<SelectOption>
      class={["ds-select", `ds-select--${props.size ?? "md"}`, props.class]}
      options={props.options}
      optionValue="value"
      optionTextValue="label"
      optionDisabled="disabled"
      placeholder={props.placeholder ?? "Select..."}
      value={find(props.value)}
      defaultValue={find(props.defaultValue)}
      disabled={props.disabled}
      name={props.name}
      validationState={props.error ? "invalid" : "valid"}
      onChange={(o) => props.onChange?.(o ? o.value : null)}
      itemComponent={(p) => (
        <KSelect.Item item={p.item} class="ds-select__item">
          <KSelect.ItemLabel>{p.item.rawValue.label}</KSelect.ItemLabel>
          <KSelect.ItemIndicator class="ds-select__check"><Icon name="check" fallback={check} size="sm" /></KSelect.ItemIndicator>
        </KSelect.Item>
      )}
    >
      {props.label && <KSelect.Label class="ds-select__label">{props.label}</KSelect.Label>}
      <KSelect.HiddenSelect />
      <KSelect.Trigger class="ds-select__trigger">
        <KSelect.Value<SelectOption> class="ds-select__value">
          {(state) => state.selectedOption()?.label}
        </KSelect.Value>
        <KSelect.Icon class="ds-select__icon"><Icon name="chevron-down" fallback={chevronDown} size="sm" /></KSelect.Icon>
      </KSelect.Trigger>
      {props.description && <KSelect.Description class="ds-select__hint">{props.description}</KSelect.Description>}
      {props.error && <KSelect.ErrorMessage class="ds-select__error">{props.error}</KSelect.ErrorMessage>}
      <KSelect.Portal>
        <KSelect.Content class="ds-select__content">
          <KSelect.Listbox class="ds-select__listbox" />
        </KSelect.Content>
      </KSelect.Portal>
    </KSelect>
  );
}
