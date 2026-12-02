import { createMemo, createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Badge } from "../Badge";
import "./FileTree.css";

export type FileChangeStatus = "added" | "modified" | "deleted";

export interface FileChange {
  path: string;
  status?: FileChangeStatus;
}

export interface FileTreeProps {
  /** Changed files, as slash-separated paths. */
  files: FileChange[];
  /** Controlled selected path. */
  selected?: string;
  onSelect?: (path: string) => void;
  /** Folder paths expanded initially. Defaults to all folders. */
  defaultExpanded?: string[];
  "aria-label"?: string;
  class?: string;
}

interface Node {
  name: string;
  path: string;
  folder: boolean;
  status?: FileChangeStatus;
  children: Node[];
}

interface Row { node: Node; level: number; index: number; size: number }

/** Build a nested, folders-first sorted tree from flat paths. */
export function buildFileTree(files: FileChange[]): Node[] {
  const root: Node = { name: "", path: "", folder: true, children: [] };
  for (const f of files) {
    const parts = f.path.split("/").filter(Boolean);
    let cur = root;
    parts.forEach((name, i) => {
      const path = parts.slice(0, i + 1).join("/");
      const last = i === parts.length - 1;
      let next = cur.children.find((c) => c.path === path);
      if (!next) {
        next = { name, path, folder: !last, status: last ? f.status : undefined, children: [] };
        cur.children.push(next);
      }
      cur = next;
    });
  }
  const sort = (n: Node) => {
    n.children.sort((a, b) => Number(b.folder) - Number(a.folder) || a.name.localeCompare(b.name));
    n.children.forEach(sort);
  };
  sort(root);
  return root.children;
}

function collectFolders(nodes: Node[], out: string[] = []) {
  for (const n of nodes) if (n.folder) { out.push(n.path); collectFolders(n.children, out); }
  return out;
}

function countFiles(n: Node): number {
  return n.folder ? n.children.reduce((s, c) => s + countFiles(c), 0) : 1;
}

const TONE = { added: "success", modified: "warning", deleted: "danger" } as const;
const LETTER = { added: "A", modified: "M", deleted: "D" } as const;
/** Left/right arrows swap meaning in RTL. */
const MIRRORED_KEY: Record<string, string> = { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" };

function Icon(props: { folder: boolean; open: boolean }) {
  return (
    <svg class="ds-filetree__icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor"
      stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      {props.folder
        ? <path d={props.open ? "M2 12.5V4a1 1 0 011-1h3l1.5 1.5H13a1 1 0 011 1V6M2 12.5l1.6-5.2a1 1 0 01.95-.7H14.5a.6.6 0 01.57.78L13.6 12a1 1 0 01-.95.7H3a1 1 0 01-1-.2z" : "M2 4a1 1 0 011-1h3l1.5 1.5H13a1 1 0 011 1V12a1 1 0 01-1 1H3a1 1 0 01-1-1z"} />
        : <path d="M4 2h5l3 3v8a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1zM9 2v3h3" />}
    </svg>
  );
}

/** Folder tree of files an agent changed. Roving-tabindex tree with full keyboard support. */
export function FileTree(props: FileTreeProps): JSX.Element {
  const tree = createMemo(() => buildFileTree(props.files));
  const [expanded, setExpanded] = createSignal<string[]>(props.defaultExpanded ?? collectFolders(buildFileTree(props.files)));
  const [inner, setInner] = createSignal<string | undefined>(undefined);
  const [focusPath, setFocusPath] = createSignal<string | undefined>(undefined);
  const selected = () => props.selected ?? inner();

  const rows = createMemo<Row[]>(() => {
    const out: Row[] = [];
    const open = expanded();
    const walk = (nodes: Node[], level: number) => {
      nodes.forEach((node, i) => {
        out.push({ node, level, index: i + 1, size: nodes.length });
        if (node.folder && open.includes(node.path)) walk(node.children, level + 1);
      });
    };
    walk(tree(), 1);
    return out;
  });

  const tabbable = () => {
    const r = rows();
    return (r.find((x) => x.node.path === focusPath()) ?? r.find((x) => x.node.path === selected()) ?? r[0])?.node.path;
  };

  const toggle = (path: string, force?: boolean) =>
    setExpanded((cur) => {
      const has = cur.includes(path);
      const want = force ?? !has;
      return want === has ? cur : want ? [...cur, path] : cur.filter((p) => p !== path);
    });

  const select = (n: Node) => {
    setFocusPath(n.path);
    if (n.folder) toggle(n.path);
    else { setInner(n.path); props.onSelect?.(n.path); }
  };

  let el!: HTMLUListElement;
  const focusRow = (path?: string) => {
    if (!path) return;
    setFocusPath(path);
    queueMicrotask(() => el.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)?.focus());
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const r = rows();
    const { node, level } = r[i];
    const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
    const key = (rtl && MIRRORED_KEY[e.key]) || e.key;
    switch (key) {
      case "ArrowDown": focusRow(r[Math.min(i + 1, r.length - 1)].node.path); break;
      case "ArrowUp": focusRow(r[Math.max(i - 1, 0)].node.path); break;
      case "Home": focusRow(r[0].node.path); break;
      case "End": focusRow(r[r.length - 1].node.path); break;
      case "ArrowRight":
        if (node.folder) {
          if (!expanded().includes(node.path)) toggle(node.path, true);
          else if (r[i + 1] && r[i + 1].level > level) focusRow(r[i + 1].node.path);
        }
        break;
      case "ArrowLeft":
        if (node.folder && expanded().includes(node.path)) toggle(node.path, false);
        else for (let j = i - 1; j >= 0; j--) if (r[j].level < level) { focusRow(r[j].node.path); break; }
        break;
      case "Enter": case " ": select(node); break;
      default: return;
    }
    e.preventDefault();
  };

  return (
    <ul ref={el} role="tree" aria-label={props["aria-label"] ?? "Changed files"} class={["ds-filetree", props.class]}>
      <For each={rows()} keyed={(r) => r.node.path}>{(row, i) => {
        const n = () => row().node;
        const open = () => expanded().includes(n().path);
        return (
          <li role="none">
            <div
              role="treeitem"
              data-path={n().path}
              class={["ds-filetree__item", !n().folder && selected() === n().path && "ds-filetree__item--selected"]}
              style={{ "padding-inline-start": `calc(var(--ds-space-2) + ${row().level - 1} * var(--ds-space-4))` }}
              tabindex={tabbable() === n().path ? 0 : -1}
              aria-level={row().level}
              aria-setsize={row().size}
              aria-posinset={row().index}
              aria-expanded={n().folder ? (open() ? "true" : "false") : undefined}
              aria-selected={n().folder ? undefined : (selected() === n().path ? "true" : "false")}
              onClick={() => select(n())}
              onFocus={() => setFocusPath(n().path)}
              onKeyDown={(e: KeyboardEvent) => onKey(e, i())}
            >
              <svg class={["ds-filetree__chev", open() && "ds-filetree__chev--open", !n().folder && "ds-filetree__chev--hidden"]}
                viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4l4 4-4 4" /></svg>
              <Icon folder={n().folder} open={open()} />
              <span class={["ds-filetree__name", n().status === "deleted" && "ds-filetree__name--deleted"]}>{n().name}</span>
              <Show when={n().folder}>
                <span class="ds-filetree__count">{countFiles(n())}</span>
              </Show>
              <Show when={n().status}>
                <Badge tone={TONE[n().status!]} size="sm" mono class="ds-filetree__badge" aria-label={n().status}>{LETTER[n().status!]}</Badge>
              </Show>
            </div>
          </li>
        );
      }}</For>
    </ul>
  );
}
