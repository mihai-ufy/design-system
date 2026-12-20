import { ComboboxBase, type ComboboxBaseProps } from "./Combobox";
import { useControllable } from "./useControllable";

export type { ComboboxOption as MultiSelectOption } from "./Combobox";

export interface MultiSelectProps extends Omit<ComboboxBaseProps, "selected" | "multiple" | "onSelect" | "onRemoveLast"> {
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

/** Duplicates would render doubled chips and one remove would clear them all: keep first occurrence only. */
const unique = (vs: string[]) => [...new Set(vs)];

/** Searchable multi select: chosen options appear as removable chips; Backspace removes the last one. */
export function MultiSelect(props: MultiSelectProps) {
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? [], (v) => props.onChange?.(v));
  return (
    <ComboboxBase
      {...props}
      multiple
      selected={unique(value())}
      onSelect={(v) => { const cur = unique(value()); setValue(cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]); }}
      onRemoveLast={() => { const cur = unique(value()); if (cur.length) setValue(cur.slice(0, -1)); }}
    />
  );
}
