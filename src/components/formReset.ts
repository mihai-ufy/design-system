import { createEffect } from "solid-js";

/**
 * Runs `handler` after the form owning `input()` has been reset. A reset restores inputs without a change event, so
 * components that mirror an input's state in a signal resync here. The handler runs a task later, once the browser
 * has restored the values.
 */
export function onFormReset(input: () => { form: HTMLFormElement | null } | undefined, handler: () => void) {
  createEffect(() => true, () => {
    const form = input()?.form;
    if (!form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onReset = () => { clearTimeout(timer); timer = setTimeout(handler); };
    form.addEventListener("reset", onReset);
    return () => { clearTimeout(timer); form.removeEventListener("reset", onReset); };
  });
}
