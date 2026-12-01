import { createSignal, onCleanup } from "solid-js";

/**
 * Copies text to the clipboard and flags it for 1.5s. `copied()` is `false`, or the key passed to `copy`
 * (`true` by default), so several copy buttons can share one helper: `copy(svg, "svg")`, `copied() === "svg"`.
 * Nothing is flagged when the clipboard write fails.
 */
export function createCopy<K = true>() {
  const [copied, setCopied] = createSignal<K | false>(false);
  let timer: ReturnType<typeof setTimeout>;
  onCleanup(() => clearTimeout(timer));
  const copy = async (text: string, key: K = true as K) => {
    try { await navigator.clipboard.writeText(text); } catch { return; }
    setCopied(() => key);
    clearTimeout(timer);
    timer = setTimeout(() => setCopied(false), 1500);
  };
  return [copied, copy] as const;
}
