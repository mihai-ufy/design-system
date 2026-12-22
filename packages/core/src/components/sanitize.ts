// Shared guards for degenerate props, used instead of each component redefining the same check. Plain
// TypeScript (no JSX), so the library build ships it once and lib/solid/ re-exports it from lib/.

/** A non-blank string class, or undefined: a blank or non-string `class` drew a blank or numeric class. */
export function cleanClass(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

/** A non-blank string class, or undefined: string entries only, nested arrays flattened. */
export function cleanClassList(value: unknown): string | string[] | undefined {
  if (typeof value === "string") return value.trim() ? value : undefined;
  if (Array.isArray(value)) {
    const cleaned: string[] = [];
    for (const entry of value) {
      const c = cleanClassList(entry);
      if (typeof c === "string") cleaned.push(c);
      else if (c) cleaned.push(...c);
    }
    return cleaned.length ? cleaned : undefined;
  }
  return undefined;
}

/** A non-blank string, or undefined: a blank or non-string value names nothing. */
export function nonBlank(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

/** A non-blank string, trimmed, or undefined. */
export function cleanString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/** Content that draws something: blank text, an empty array of blank text, or no content draws nothing. */
export function hasContent(children: unknown): boolean {
  if (children == null || typeof children === "boolean") return false;
  if (typeof children === "string" || typeof children === "number") return String(children).trim().length > 0;
  if (Array.isArray(children)) return children.some(hasContent);
  return true;
}
