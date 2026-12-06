import "./TreeView.css";
import { createSignal, For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../icons/Icon";
import { chevronRight } from "../icons/glyphs";
import { useControllable } from "./useControllable";
import { isRtl } from "./roving";

export interface TreeNode {
  /** Unique across the whole tree: selection and expansion are kept by id. */
  id: string;
  /** Row content. */
  label: JSX.Element;
  /** Child nodes. A node with at least one is a branch that opens and closes; without, a leaf. */
  children?: TreeNode[];
}

/** Other `ul` attributes go on the root list (`role` stays `tree`). */
export interface TreeViewProps extends Omit<JSX.HTMLAttributes<HTMLUListElement>, "onSelect"> {
  /** Root nodes. */
  nodes: TreeNode[];
  /** Selected node id (controlled). Uncontrolled, nothing is selected at first. */
  selected?: string;
  /** Called with the node's id on a click, Enter or Space, also when it is already selected and when controlled. Arrow
   * keys move focus without selecting. */
  onSelect?: (id: string) => void;
  /** Ids of the branches open at first; read once at mount (expansion is not controllable). Default []. */
  defaultExpanded?: string[];
  /** Accessible name of the tree; an `aria-label` attribute is ignored (`aria-labelledby` passes through). */
  label?: string;
}

export function TreeView(props: TreeViewProps) {
  const rest = omit(props, "nodes", "selected", "onSelect", "defaultExpanded", "label", "class");
  const [open, setOpen] = createSignal(new Set(props.defaultExpanded ?? []));
  const [current, select] = useControllable<string | undefined>(() => props.selected, undefined, (id) => props.onSelect?.(id!));
  const toggle = (id: string, to?: boolean) =>
    setOpen((s) => { const n = new Set(s); (to ?? !n.has(id)) ? n.add(id) : n.delete(id); return n; });
  /** Click, Enter or Space: select the node and open or close it if it has children. */
  const activate = (n: TreeNode) => { select(n.id); if (n.children?.length) toggle(n.id); };
  let root!: HTMLUListElement;
  // Collapsed branches are not rendered; offsetParent also skips items hidden with CSS.
  const items = () => [...root.querySelectorAll<HTMLElement>('[role="treeitem"]')].filter((el) => el.offsetParent !== null);
  const focusAt = (el?: HTMLElement | null) => el?.focus();

  const onKey = (e: KeyboardEvent, n: TreeNode) => {
    const el = e.currentTarget as HTMLElement;
    // Only the item's own keys: one a nested item does not use (ArrowRight on a leaf) bubbles here, and must not act
    // as if this item had focus.
    if (e.target !== el) return;
    const list = items(), i = list.indexOf(el);
    const has = !!n.children?.length;
    const rtl = isRtl(root);
    const fwd = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === "ArrowDown") focusAt(list[i + 1]);
    else if (e.key === "ArrowUp") focusAt(list[i - 1]);
    else if (e.key === "Home") focusAt(list[0]);
    else if (e.key === "End") focusAt(list[list.length - 1]);
    else if (e.key === fwd && has) open().has(n.id) ? focusAt(el.querySelector<HTMLElement>('[role="treeitem"]')) : toggle(n.id, true);
    else if (e.key === back) open().has(n.id) && has ? toggle(n.id, false) : focusAt(el.parentElement?.closest<HTMLElement>('[role="treeitem"]'));
    else if (e.key === "Enter" || e.key === " ") activate(n);
    else return;
    e.preventDefault(); e.stopPropagation();
  };

  const Branch = (p: { nodes: TreeNode[]; root?: boolean }) => (
    <ul
      {...(p.root ? rest : {})}
      ref={(el: HTMLUListElement) => { if (p.root) root = el; }}
      role={p.root ? "tree" : "group"}
      aria-label={p.root ? props.label : undefined}
      class={p.root ? ["ds-tree", props.class] : "ds-tree__group"}
    >
      <For each={p.nodes}>{(n, idx) => (
        <li
          class="ds-tree__item" role="treeitem"
          tabindex={p.root && idx() === 0 ? 0 : -1}
          aria-expanded={n.children?.length ? (open().has(n.id) ? "true" : "false") : undefined}
          aria-selected={current() === n.id ? "true" : "false"}
          onKeyDown={(e) => onKey(e, n)}
        >
          <div class="ds-tree__row" onClick={() => activate(n)}>
            <span class="ds-tree__chevron" aria-hidden="true" data-open={open().has(n.id) ? "" : undefined} data-leaf={n.children?.length ? undefined : ""}><Icon name="chevron-right" fallback={chevronRight} size="xs" /></span>
            {n.label}
          </div>
          <Show when={n.children?.length && open().has(n.id)}><Branch nodes={n.children!} /></Show>
        </li>
      )}</For>
    </ul>
  );

  return <Branch nodes={props.nodes} root />;
}
