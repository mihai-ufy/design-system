import { ComboboxBase, type ComboboxBaseProps } from "./Combobox";
import { useControllable } from "./useControllable";

export type { ComboboxOption as MultiSelectOption } from "./Combobox";

export interface MultiSelectProps extends Omit<ComboboxBaseProps, "selected" | "multiple" | "onSelect" | "onRemoveLast"> {
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

/**
 * Usable values only: a non-array reads as no selection (a bare string must not split into one-letter values),
 * entries that are not non-empty strings drop out, and duplicates keep their first occurrence (doubled chips
 * would draw twice and one remove would clear them all).
 */
const cleanValues = (raw: unknown): string[] => {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: string[] = [];
  for (const v of raw) if (typeof v === "string" && v && !seen.has(v)) { seen.add(v); out.push(v); }
  return out;
};

/** Searchable multi select: chosen options appear as removable chips; Backspace removes the last one. With `allowCustomValue`, typed text becomes a chip of its own. */
export function MultiSelect(props: MultiSelectProps) {
  const [value, setValue] = useControllable(() => props.value, props.defaultValue ?? [], (v) => { if (typeof props.onChange === "function") props.onChange(v); });
  return (
    <ComboboxBase
      {...props}
      multiple
      selected={cleanValues(value())}
      onSelect={(v) => { if (v === null) return; const cur = cleanValues(value()); setValue(cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]); }}
      onRemoveLast={() => { const cur = cleanValues(value()); if (cur.length) setValue(cur.slice(0, -1)); }}
    />
  );
}
