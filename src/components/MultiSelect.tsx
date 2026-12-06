import { ComboboxBase, type ComboboxBaseProps } from "./Combobox";
import { useControllable } from "./useControllable";

export type { ComboboxOption as MultiSelectOption } from "./Combobox";

export interface MultiSelectProps extends Omit<ComboboxBaseProps, "selected" | "multiple" | "onSelect" | "onRemoveLast"> {
  /** Controlled selection, in chip order: a pick or a removal then only calls onChange. */
  value?: string[];
  /** Initial selection when uncontrolled. @default [] */
  defaultValue?: string[];
  /**
   * Called with the new array on every pick, unpick and removal (a new pick goes last), also when controlled.
   * Backspace in an empty input calls it even when nothing is selected (with `[]`).
   */
  onChange?: (value: string[]) => void;
}

/**
 * Searchable multi select on ComboboxBase: chosen options appear as chips, in the order picked, each with a remove
 * button out of the tab order; Backspace in an empty input removes the last one. Picking an option again removes it,
 * and the list stays open after a pick, with the typed filter cleared.
 */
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
