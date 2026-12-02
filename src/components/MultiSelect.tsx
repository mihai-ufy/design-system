import { ComboboxBase, type ComboboxBaseProps } from "./Combobox";
import { useControllable } from "./useControllable";

export type { ComboboxOption as MultiSelectOption } from "./Combobox";

export interface MultiSelectProps extends Omit<ComboboxBaseProps, "selected" | "multiple" | "onSelect" | "onRemoveLast"> {
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

/** Searchable multi select: chosen options appear as removable chips; Backspace removes the last one. */
export function MultiSelect(props: MultiSelectProps) {
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? [], (v) => props.onChange?.(v));
  return (
    <ComboboxBase
      {...props}
      multiple
      selected={value()}
      onSelect={(v) => setValue(value().includes(v) ? value().filter((x) => x !== v) : [...value(), v])}
      onRemoveLast={() => setValue(value().slice(0, -1))}
    />
  );
}
