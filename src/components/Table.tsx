import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Table.css";

export interface TableProps extends JSX.HTMLAttributes<HTMLTableElement> {
  /** Cell padding density. Default "md". */
  size?: "sm" | "md" | "lg";
  /** Alternate row backgrounds. Default false. */
  striped?: boolean;
  /** Highlight the row under the pointer. Default false. */
  hoverable?: boolean;
  /**
   * Visible caption below the table. It names the `<table>` only when there is no `aria-label`, and never the scroll
   * region around it.
   */
  caption?: JSX.Element;
  /**
   * Let text in every cell wrap onto several lines, between words (a longer word makes the table scroll sideways). By
   * default cells stay on one line and the table scrolls sideways. Default false.
   */
  wrap?: boolean;
  /** Fill the container's width (default true). `false`: as wide as the content, up to the container's width. */
  fullWidth?: boolean;
  /**
   * Header cells show their text as written, at the cells' text size, instead of as small uppercase labels: for
   * headers such as file names or code (`file.ts`, not `FILE.TS`), e.g. in a table rendered from Markdown. Default false.
   */
  plainHeaders?: boolean;
}

/**
 * A native `<table>` inside a focusable scroll region (`role="region"`, `tabindex="0"`). `aria-label` names both the
 * region (default "Scrollable table") and the `<table>`; `class` and every other attribute go on the `<table>`.
 */
export function Table(props: TableProps) {
  const rest = omit(props, "size", "striped", "hoverable", "caption", "wrap", "fullWidth", "plainHeaders", "class", "children");
  const fit = () => props.fullWidth === false;
  return (
    <div class={["ds-table-wrap", fit() && "ds-table-wrap--fit"]} tabindex="0" role="region" aria-label={props["aria-label"] ?? "Scrollable table"}>
      <table
        {...rest}
        class={["ds-table", `ds-table--${props.size ?? "md"}`, props.striped && "ds-table--striped", props.hoverable && "ds-table--hoverable", props.wrap && "ds-table--wrap", fit() && "ds-table--fit", props.plainHeaders && "ds-table--plain-headers", props.class]}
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
/** `start` is the default alignment, so only center/end get a modifier class. */
const alignClass = (base: string, align?: Align) => align && align !== "start" && `${base}--${align}`;

export interface TableCellProps extends Omit<JSX.TdHTMLAttributes<HTMLTableCellElement>, "align"> {
  /** Text alignment. Default "start". */
  align?: Align;
  /** Let this cell's text wrap onto several lines (cells stay on one line by default). Default false. */
  wrap?: boolean;
}
export function TableCell(props: TableCellProps) {
  return <td {...omit(props, "align", "wrap", "class")} class={["ds-table__td", alignClass("ds-table__td", props.align), props.wrap && "ds-table__td--wrap", props.class]} />;
}
export interface TableHeaderCellProps extends Omit<JSX.ThHTMLAttributes<HTMLTableCellElement>, "align"> {
  /** Text alignment. Default "start". */
  align?: Align;
  /** Let this header's text wrap onto several lines (headers stay on one line by default). Default false. */
  wrap?: boolean;
}
/** A `<th>` with `scope="col"` unless you pass `scope` (e.g. "row" for a header at the start of a body row). */
export function TableHeaderCell(props: TableHeaderCellProps) {
  return <th scope="col" {...omit(props, "align", "wrap", "class")} class={["ds-table__th", alignClass("ds-table__th", props.align), props.wrap && "ds-table__th--wrap", props.class]} />;
}
