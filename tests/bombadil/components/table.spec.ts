import { always, extract } from "@antithesishq/bombadil";
import type { State } from "@antithesishq/bombadil/browser";
import { explore } from "../shared.ts";
export * from "../page.ts";
// Clicks on the demos (anywhere while a layer is open), keys anywhere, at desktop and phone widths.
export const { page_never_blank, defaultActions, page_actions } = explore("/components/table", { widths: [1280, 390] });

const KNOWN = new Set(["sm", "md", "lg", "striped", "hoverable", "wrap", "fit", "plain-headers"]);
const tables = extract((s: State) =>
  [...s.document.querySelectorAll(".ds-table-wrap")].map((w) => {
    const t = w.querySelector("table")!;
    const cols = [...t.querySelectorAll("thead tr")].map((r) => r.children.length);
    const cls = (e: Element) => [...e.classList];
    return {
      role: w.getAttribute("role"), label: w.getAttribute("aria-label") ?? "", tab: (w as HTMLElement).tabIndex,
      headCols: cols[0] ?? 0,
      rowsMatch: [...t.querySelectorAll("tbody tr")].every((r) => cols.length === 0 || r.children.length === cols[0]),
      thScope: [...t.querySelectorAll("th")].every((h) => ["col", "row", "colgroup", "rowgroup"].includes(h.getAttribute("scope") ?? "")),
      // Degenerate props must never leak an unstyled class: only known sizes/flags, and center/end/wrap cell modifiers.
      knownClasses: cls(t).every((c) => !c.startsWith("ds-table--") || KNOWN.has(c.slice("ds-table--".length)))
        && [...t.querySelectorAll("th, td")].every((c) => cls(c).every((k) => !k.startsWith("ds-table__t") || ["ds-table__th", "ds-table__td", "ds-table__th--center", "ds-table__th--end", "ds-table__th--wrap", "ds-table__td--center", "ds-table__td--end", "ds-table__td--wrap"].includes(k))),
    };
  }));
export const table_region_labelled_focusable = always(() =>
  tables.current.every((x) => x.role === "region" && x.label.trim().length > 0 && x.tab === 0));
export const table_rows_match_header = always(() => tables.current.every((x) => x.rowsMatch));
export const table_headers_scoped = always(() => tables.current.every((x) => x.thScope));
export const table_classes_are_known = always(() => tables.current.every((x) => x.knownClasses));
