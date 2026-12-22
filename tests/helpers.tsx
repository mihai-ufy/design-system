import { readdirSync, readFileSync } from "node:fs";
import { render } from "@solidjs/web";
import { flush } from "solid-js";
import userEvent from "@testing-library/user-event";
import { afterEach } from "vitest";
import type { JSX } from "@solidjs/web";
import { lucide } from "../packages/icons/src/icons/sets/lucide";

const disposers: Array<() => void> = [];
const styles: HTMLStyleElement[] = [];
afterEach(() => {
  try { checkFallbackGlyphs(); } finally { while (disposers.length) disposers.pop()!(); document.body.innerHTML = ""; while (styles.length) styles.pop()!.remove(); }
});

let lucideNames: Map<string, string[]> | undefined;
/**
 * Components pass each Icon its Lucide glyph by hand (`<Icon name="check" fallback={check} />`), so a test can
 * catch a mismatched pair: any Lucide glyph left on screen must be the one its `data-icon` names.
 */
function checkFallbackGlyphs() {
  if (!lucideNames) {
    lucideNames = new Map();
    for (const [name, body] of Object.entries(lucide.icons)) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.innerHTML = body as string;
      lucideNames.set(svg.innerHTML, [...(lucideNames.get(svg.innerHTML) ?? []), name]);
    }
  }
  for (const svg of document.querySelectorAll("svg[data-icon]")) {
    const drawn = lucideNames.get(svg.innerHTML);
    const name = svg.getAttribute("data-icon")!;
    if (drawn && !drawn.includes(name)) throw new Error(`<Icon name="${name}"> drew Lucide's "${drawn[0]}" glyph: its fallback does not match its name`);
  }
}

/**
 * Inject real stylesheets (vitest runs with `css: false`) so getComputedStyle sees the declared values; removed after
 * the test. jsdom drops var(), so `var(--ds-*)` is replaced by the token's default value first. jsdom does no layout
 * and ignores media queries: this checks which declarations apply, not rendered sizes.
 */
export function useStyles(...files: string[]) {
  const tokens = new Map<string, string>();
  for (const f of readdirSync("packages/core/src/tokens").filter((f) => f.endsWith(".css")))
    for (const m of readFileSync(`packages/core/src/tokens/${f}`, "utf8").matchAll(/(--ds-[\w-]+)\s*:\s*([^;]+);/g)) if (!tokens.has(m[1])) tokens.set(m[1], m[2].trim());
  const style = document.createElement("style");
  // Tokens may point at other tokens (`--ds-surface: var(--ds-gray-0)`): substitute until nothing is left to resolve.
  let css = files.map((f) => readFileSync(f, "utf8")).join("\n");
  for (let i = 0, prev = ""; i < 10 && prev !== css; i++) { prev = css; css = css.replace(/var\((--ds-[\w-]+)\)/g, (s, name) => tokens.get(name) ?? s); }
  style.textContent = css;
  document.head.append(style);
  styles.push(style);
}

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
/**
 * A finger's tap as a browser delivers it: pointerdown and pointerup (touch), then the compatibility mousedown with its
 * focus change, then the click, with Solid's updates flushed between them as a browser's microtask checkpoints would.
 * The tap focuses `el` or its nearest focusable ancestor, or, on plain text, moves focus off whatever had it (Chrome);
 * `focus: false` is iOS Safari, where a tap focuses nothing. `user.pointer({ keys: "[TouchA]" })` fires focus and
 * click in one synchronous burst, which hides what a focus handler opened just before the click reacts to it.
 */
export async function tap(el: HTMLElement, { focus = true } = {}) {
  for (const type of ["pointerdown", "pointerup"]) {
    el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerType: "touch", isPrimary: true }));
    await settle();
  }
  el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  if (focus) {
    const target = el.closest<HTMLElement>("button, a[href], input, select, textarea, [tabindex]");
    if (target) target.focus();
    else (document.activeElement as HTMLElement | null)?.blur();
  }
  await settle();
  el.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
  el.click(); await settle();
}
export { userEvent };
