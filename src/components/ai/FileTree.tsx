import { createMemo, createSignal, For, Show, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Icon } from "../../icons/Icon";
import { chevronRight, file, folder, folderOpen } from "../../icons/glyphs";
import { Badge } from "../Badge";
import { useControllable } from "../useControllable";
import "./FileTree.css";
import { isRtl } from "../roving";

export type FileChangeStatus = "added" | "modified" | "deleted";

export interface FileChange {
  /** Slash-separated path; empty segments (a leading or doubled slash) are ignored. */
  path: string;
  /** Shown as a badge: A (added), M (modified), D (deleted, also struck through). Without it, no badge. */
  status?: FileChangeStatus;
}

export interface FileTreeProps {
  /** Changed files, as slash-separated paths. Folders are built from the paths and listed first, then by name. */
  files: FileChange[];
  /** Selected file path; setting it makes the selection controlled. Uncontrolled, nothing is selected at first. */
  selected?: string;
  /** Called with the file's path on a click, Enter or Space on a file, also when it is already selected and when
   * controlled. Folders open or close instead; arrow keys only move focus. */
  onSelect?: (path: string) => void;
  /** Folder paths open at first. Default: every folder. Read once at mount, so a folder that only appears in a later
   * `files` starts closed. */
  defaultExpanded?: string[];
  /** Accessible name of the tree. Default "Changed files". */
  "aria-label"?: string;
  /** Extra class on the root list (role=tree). No other attributes are forwarded. */
  class?: string;
}

interface FileNode {
  name: string;
  path: string;
  folder: boolean;
  status?: FileChangeStatus;
  children: FileNode[];
}

interface Row { node: FileNode; level: number; index: number; size: number }

/** Build a nested, folders-first sorted tree from flat paths. */
export function buildFileTree(files: FileChange[]): FileNode[] {
  const root: FileNode = { name: "", path: "", folder: true, children: [] };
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
  const sort = (n: FileNode) => {
    n.children.sort((a, b) => Number(b.folder) - Number(a.folder) || a.name.localeCompare(b.name));
    n.children.forEach(sort);
  };
  sort(root);
  return root.children;
}

function collectFolders(nodes: FileNode[], out: string[] = []) {
  for (const n of nodes) if (n.folder) { out.push(n.path); collectFolders(n.children, out); }
  return out;
}

function countFiles(n: FileNode): number {
  return n.folder ? n.children.reduce((s, c) => s + countFiles(c), 0) : 1;
}

const TONE = { added: "success", modified: "warning", deleted: "danger" } as const;
const LETTER = { added: "A", modified: "M", deleted: "D" } as const;
/** Left/right arrows swap meaning in RTL. */
const MIRRORED_KEY: Record<string, string> = { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" };

/**
 * Folder tree of the files an agent changed: a status badge (A, M, D) per file, a file count per folder. A WAI-ARIA
 * tree with one tab stop (the last focused row; before that the selected file, else the first row): arrow keys
 * (mirrored in RTL), Home and End move focus; a click, Enter or Space selects a file or opens or closes a folder.
 */
export function FileTree(props: FileTreeProps): JSX.Element {
  const tree = createMemo(() => buildFileTree(props.files));
  const [expanded, setExpanded] = createSignal<string[]>(untrack(() => props.defaultExpanded ?? collectFolders(tree())));
  const [selected, setSelected] = useControllable<string | undefined>(() => props.selected, undefined, (p) => props.onSelect?.(p!));
  const [focusPath, setFocusPath] = createSignal<string | undefined>(undefined);

  const rows = createMemo<Row[]>(() => {
    const out: Row[] = [];
    const open = expanded();
    const walk = (nodes: FileNode[], level: number) => {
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

  const select = (n: FileNode) => {
    setFocusPath(n.path);
    if (n.folder) toggle(n.path);
    else setSelected(n.path);
  };

  let el!: HTMLUListElement;
  const focusRow = (path?: string) => {
    if (!path) return;
    setFocusPath(path);
    queueMicrotask(() => el.querySelector<HTMLElement>(`[data-path="${CSS.escape(path)}"]`)?.focus());
  };

  const onKey = (e: KeyboardEvent & { currentTarget: HTMLElement }, i: number) => {
    const r = rows();
    const { node, level } = r[i];
    const rtl = isRtl(e.currentTarget);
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
              onKeyDown={(e) => onKey(e, i())}
            >
              <Icon name="chevron-right" fallback={chevronRight} size="xs"
                class={`ds-filetree__chev${open() ? " ds-filetree__chev--open" : ""}${n().folder ? "" : " ds-filetree__chev--hidden"}`} />
              <Icon name={n().folder ? (open() ? "folder-open" : "folder") : "file"} fallback={n().folder ? (open() ? folderOpen : folder) : file} size="sm" class="ds-filetree__icon" />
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
