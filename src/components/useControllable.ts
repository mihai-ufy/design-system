import { createSignal } from "solid-js";

/** Controlled-or-uncontrolled state: `get()` wins unless it is `undefined` (so `null` is a controlled value), otherwise internal state. */
export function useControllable<T>(get: () => T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = createSignal(initial as Exclude<T, Function>) as unknown as [() => T, (v: () => T) => void];
  const value = () => { const v = get(); return v !== undefined ? v : inner(); };
  const set = (v: T) => { setInner(() => v); onChange?.(v); };
  return [value, set] as const;
}
