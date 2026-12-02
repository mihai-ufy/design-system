import { render } from "@solidjs/web";
import { flush } from "solid-js";
import userEvent from "@testing-library/user-event";
import { afterEach } from "vitest";
import type { JSX } from "@solidjs/web";

const disposers: Array<() => void> = [];
afterEach(() => { while (disposers.length) disposers.pop()!(); document.body.innerHTML = ""; });

/** Mount a component into document.body; returns the container, a user-event instance and a settle() helper. */
export function mount(ui: () => JSX.Element) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  disposers.push(render(ui, container));
  flush();
  return { container, user: userEvent.setup({ document }), settle };
}
/** Let microtasks / effects run. */
export async function settle() { flush(); await new Promise((r) => setTimeout(r, 0)); flush(); }
/** Resolves after the next few animation frames, i.e. after work scheduled for "after paint" has run. */
export const painted = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
export { userEvent };
