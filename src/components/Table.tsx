import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "./Table.css";

export interface TableProps extends JSX.HTMLAttributes<HTMLTableElement> {
  size?: "sm" | "md" | "lg";
  striped?: boolean;
  hoverable?: boolean;
  /** Visible caption, also the accessible name of the table. */
  caption?: JSX.Element;
}

export function Table(props: TableProps) {
  const rest = omit(props, "size", "striped", "hoverable", "caption", "class", "children");
  return (
    <div class="ds-table-wrap" tabindex="0" role="region" aria-label={props["aria-label"] ?? "Scrollable table"}>
      <table
        {...rest}
        class={["ds-table", `ds-table--${props.size ?? "md"}`, props.striped && "ds-table--striped", props.hoverable && "ds-table--hoverable", props.class]}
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
  align?: Align;
}
export function TableCell(props: TableCellProps) {
  return <td {...omit(props, "align", "class")} class={["ds-table__td", alignClass("ds-table__td", props.align), props.class]} />;
}
export interface TableHeaderCellProps extends Omit<JSX.ThHTMLAttributes<HTMLTableCellElement>, "align"> {
  align?: Align;
}
export function TableHeaderCell(props: TableHeaderCellProps) {
  return <th scope="col" {...omit(props, "align", "class")} class={["ds-table__th", alignClass("ds-table__th", props.align), props.class]} />;
}
