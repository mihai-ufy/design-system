import { createSignal, onCleanup } from "solid-js";

/**
 * Copies text to the clipboard and flags the outcome for 1.5s. `copied()` is `false`, or the key passed to `copy`
 * (`true` by default), so several copy buttons can share one helper: `copy(svg, "svg")`, `copied() === "svg"`.
 * When the clipboard write fails (permission denied, a page that is not https), `failed()` holds the key instead, for
 * a "Copy failed" message. `copy` resolves to whether the text was copied.
 */
export function createCopy<K = true>() {
  const [copied, setCopied] = createSignal<K | false>(false);
  const [failed, setFailed] = createSignal<K | false>(false);
  let timer: ReturnType<typeof setTimeout>;
  onCleanup(() => clearTimeout(timer));
  const copy = async (text: string, key: K = true as K): Promise<boolean> => {
    // The executor runs right away, inside the click that allows the write (Safari refuses it later on). A missing
    // clipboard (a TypeError) becomes a rejection, so the flags are set after an await whatever the outcome.
    const ok = await new Promise<void>((resolve) => resolve(navigator.clipboard.writeText(text))).then(() => true, () => false);
    setCopied(() => (ok ? key : false));
    setFailed(() => (ok ? false : key));
    clearTimeout(timer);
    timer = setTimeout(() => { setCopied(false); setFailed(false); }, 1500);
    return ok;
  };
  return [copied, copy, failed] as const;
}
