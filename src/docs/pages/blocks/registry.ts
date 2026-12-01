import type { Component } from "solid-js";

export interface BlockMeta {
  title: string;
  category: string;
  description: string;
  /** Preview stage height in px (default 480). */
  height?: number;
}
export interface BlockEntry { id: string; file: string; meta: BlockMeta; component: Component; code: string }

/**
 * Every file in ./library is a block: `export const meta: BlockMeta` + a default component.
 * Blocks are self-contained (design-system components + inline token styles) so the code can be copied as is.
 */
const modules = import.meta.glob<{ meta: BlockMeta; default: Component }>("./library/*.tsx", { eager: true });
const sources = import.meta.glob<string>("./library/*.tsx", { eager: true, query: "?raw", import: "default" });

const ORDER = ["Application", "Authentication", "Dashboard", "Sidebar", "Settings", "Marketing", "Commerce", "Data", "Forms", "AI"];

export const BLOCKS: BlockEntry[] = Object.entries(modules)
  .map(([p, m]) => {
    const file = p.replace("./library/", "").replace(/\.tsx$/, "");
    return { id: file, file, meta: m.meta, component: m.default, code: sources[p] };
  })
  .sort((a, b) => ORDER.indexOf(a.meta.category) - ORDER.indexOf(b.meta.category) || a.file.localeCompare(b.file));

export const CATEGORIES = ORDER.filter((c) => BLOCKS.some((b) => b.meta.category === c));
