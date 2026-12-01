import type { Component } from "solid-js";

export interface BlockMeta {
  title: string;
  category: string;
  description: string;
  /** Preview stage height in px (default 480). */
  height?: number;
}
/** `id` is the file name in ./library (without `.tsx`), also the block's anchor. */
export interface BlockEntry { id: string; meta: BlockMeta; component: Component; code: string }

/**
 * Every file in ./library is a block: `export const meta: BlockMeta` + a default component.
 * Blocks are self-contained (design-system components + inline token styles) so the code can be copied as is.
 */
const modules = import.meta.glob<{ meta: BlockMeta; default: Component }>("./library/*.tsx", { eager: true });
const sources = import.meta.glob<string>("./library/*.tsx", { eager: true, query: "?raw", import: "default" });

const ORDER = ["Application", "Authentication", "Dashboard", "Sidebar", "Settings", "Marketing", "Commerce", "Data", "Forms", "AI"];

export const BLOCKS: BlockEntry[] = Object.entries(modules)
  .map(([p, m]) => ({ id: p.replace("./library/", "").replace(/\.tsx$/, ""), meta: m.meta, component: m.default, code: sources[p] }))
  .sort((a, b) => ORDER.indexOf(a.meta.category) - ORDER.indexOf(b.meta.category) || a.id.localeCompare(b.id));

export const CATEGORIES = ORDER.filter((c) => BLOCKS.some((b) => b.meta.category === c));
