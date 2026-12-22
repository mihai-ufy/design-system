import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Table.css";

export interface TableProps extends JSX.HTMLAttributes<HTMLTableElement> {
  /** Cell padding density. Default "md"; any other value reads as "md". */
  size?: "sm" | "md" | "lg";
  /** Alternate row backgrounds. Default false; only a real boolean turns it on. */
  striped?: boolean;
  /** Highlight the row under the pointer. Default false; only a real boolean turns it on. */
  hoverable?: boolean;
  /**
   * Visible caption below the table. It names the `<table>` only when there is no `aria-label`, and never the scroll
   * region around it.
   */
  caption?: JSX.Element;
  /**
   * Let text in every cell wrap onto several lines, between words (a longer word makes the table scroll sideways). By
   * default cells stay on one line and the table scrolls sideways. Default false; only a real boolean turns it on.
   */
  wrap?: boolean;
  /** Fill the container's width (default true). `false`: as wide as the content, up to the container's width. */
  fullWidth?: boolean;
  /**
   * Header cells show their text as written, at the cells' text size, instead of as small uppercase labels: for
   * headers such as file names or code (`file.ts`, not `FILE.TS`), e.g. in a table rendered from Markdown. Default false;
   * only a real boolean turns it on.
   */
  plainHeaders?: boolean;
}

/**
 * A native `<table>` inside a focusable scroll region (`role="region"`, `tabindex="0"`). `aria-label` names both the
 * region (default "Scrollable table") and the `<table>`; `class` and every other attribute go on the `<table>`.
 */
export function Table(props: TableProps) {
  const rest = omit(props, "size", "striped", "hoverable", "caption", "wrap", "fullWidth", "plainHeaders", "class", "children", "aria-label");
  const fit = () => props.fullWidth === false;
  // Unknown sizes have no stylesheet rule, so they would draw at the base padding under a class nothing styles.
  const size = () => (props.size === "sm" || props.size === "lg" ? props.size : "md");
  // A blank or non-string name would unname the region (and set aria-label="" on the table); the default names
  // the region only, so the table keeps no aria-label of its own in that case.
  const label = () => (typeof props["aria-label"] === "string" && props["aria-label"].trim() ? props["aria-label"] : undefined);
  return (
    <div class={["ds-table-wrap", fit() && "ds-table-wrap--fit"]} tabindex="0" role="region" aria-label={label() ?? "Scrollable table"}>
      <table
        {...rest}
        aria-label={label()}
        class={["ds-table", `ds-table--${size()}`, props.striped === true && "ds-table--striped", props.hoverable === true && "ds-table--hoverable", props.wrap === true && "ds-table--wrap", fit() && "ds-table--fit", props.plainHeaders === true && "ds-table--plain-headers", props.class]}
      >
        <Show when={props.caption}><caption class="ds-table__caption">{props.caption}</caption></Show>
        {props.children}
      </table>
    </div>
  );
}

export interface TableSectionProps extends JSX.HTMLAttributes<HTMLTableSectionElement> {}
export function TableHead(props: TableSectionProps) {
  return <thead {...omit(props, "class")} class={["ds-table__head", props.class]} />;
}
export function TableBody(props: TableSectionProps) {
  return <tbody {...omit(props, "class")} class={["ds-table__body", props.class]} />;
}
export function TableFooter(props: TableSectionProps) {
  return <tfoot {...omit(props, "class")} class={["ds-table__foot", props.class]} />;
}
export function TableRow(props: JSX.HTMLAttributes<HTMLTableRowElement>) {
  return <tr {...omit(props, "class")} class={["ds-table__row", props.class]} />;
}

type Align = "start" | "center" | "end";
/** `start` is the default alignment, so only center/end get a modifier class; any other value reads as `start`. */
const alignClass = (base: string, align?: Align) => (align === "center" || align === "end" ? `${base}--${align}` : undefined);

export interface TableCellProps extends Omit<JSX.TdHTMLAttributes<HTMLTableCellElement>, "align"> {
  /** Text alignment. Default "start"; any other value reads as "start". */
  align?: Align;
  /** Let this cell's text wrap onto several lines (cells stay on one line by default). Default false; only a real boolean turns it on. */
  wrap?: boolean;
}
export function TableCell(props: TableCellProps) {
  return <td {...omit(props, "align", "wrap", "class")} class={["ds-table__td", alignClass("ds-table__td", props.align), props.wrap === true && "ds-table__td--wrap", props.class]} />;
}
export interface TableHeaderCellProps extends Omit<JSX.ThHTMLAttributes<HTMLTableCellElement>, "align"> {
  /** Text alignment. Default "start"; any other value reads as "start". */
  align?: Align;
  /** Let this header's text wrap onto several lines (headers stay on one line by default). Default false; only a real boolean turns it on. */
  wrap?: boolean;
}
/** A `<th>` with `scope="col"` unless you pass a valid `scope` (e.g. "row" for a header at the start of a body row); any other value reads as "col". */
export function TableHeaderCell(props: TableHeaderCellProps) {
  const scope = () => (props.scope === "row" || props.scope === "colgroup" || props.scope === "rowgroup" ? props.scope : "col");
  return <th scope={scope()} {...omit(props, "align", "wrap", "class", "scope")} class={["ds-table__th", alignClass("ds-table__th", props.align), props.wrap === true && "ds-table__th--wrap", props.class]} />;
}
