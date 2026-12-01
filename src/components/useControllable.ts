import { createSignal } from "solid-js";

/** Controlled-or-uncontrolled state: `get()` wins when defined, otherwise internal state. */
export function useControllable<T>(get: () => T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = createSignal(initial as Exclude<T, Function>) as unknown as [() => T, (v: () => T) => void];
  const value = () => get() ?? inner();
  const set = (v: T) => { setInner(() => v); onChange?.(v); };
  return [value, set] as const;
}
