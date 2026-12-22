import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { FileTree, buildFileTree, type FileChange } from "../packages/core/src/components/ai/FileTree";

const files = [
  { path: "src/b.ts", status: "modified" as const },
  { path: "src/a.ts", status: "added" as const },
  { path: "src/lib/x.ts", status: "deleted" as const },
  { path: "README.md" },
];
const ALL = ["src", "src/lib", "src/lib/x.ts", "src/a.ts", "src/b.ts", "README.md"];
const items = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[role=treeitem]")];
const names = (c: HTMLElement) => items(c).map((i) => i.dataset.path);
const item = (c: HTMLElement, path: string) => c.querySelector<HTMLElement>(`[role=treeitem][data-path="${path}"]`)!;
const selectedPaths = (c: HTMLElement) => items(c).filter((i) => i.getAttribute("aria-selected") === "true").map((i) => i.dataset.path);
const tabStops = (c: HTMLElement) => items(c).filter((i) => i.tabIndex === 0).map((i) => i.dataset.path);
const active = () => document.activeElement!.getAttribute("data-path");
const keydown = (el: HTMLElement, key: string) => {
  const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  el.dispatchEvent(ev);
  return ev;
};

describe("FileTree", () => {
  it("builds the tree folders first, then by name, and renders it labelled, every folder open, with aria metadata, file counts and status badges", async () => {
    const t = buildFileTree(files);
    expect(t.map((n) => n.name)).toEqual(["src", "README.md"]);
    expect(t[0].children.map((n) => n.name)).toEqual(["lib", "a.ts", "b.ts"]);
    expect(buildFileTree([{ path: "/docs//a.md" }]).map((n) => [n.path, n.children.map((c) => c.path)])).toEqual([["docs", ["docs/a.md"]]]);

    const [list, setList] = createSignal<FileChange[]>(files);
    const { container } = mount(() => <FileTree files={list()} aria-label="Changes" class="k" />);
    const tree = container.querySelector<HTMLElement>("[role=tree]")!;
    expect(tree.getAttribute("aria-label")).toBe("Changes");
    expect(tree.className).toBe("ds-filetree k");
    expect(names(container)).toEqual(ALL);
    const src = item(container, "src"), x = item(container, "src/lib/x.ts");
    expect(src.getAttribute("aria-expanded")).toBe("true");
    expect(src.getAttribute("aria-level")).toBe("1");
    expect(src.getAttribute("aria-setsize")).toBe("2");
    expect(src.getAttribute("aria-posinset")).toBe("1");
    expect(src.hasAttribute("aria-selected")).toBe(false);
    expect(src.querySelector(".ds-filetree__count")!.textContent).toBe("3");
    expect(x.getAttribute("aria-level")).toBe("3");
    expect(x.getAttribute("aria-selected")).toBe("false");
    expect(x.hasAttribute("aria-expanded")).toBe(false);
    expect(x.querySelector(".ds-filetree__count")).toBeNull();
    // Status: a letter, the status name as the badge's label and a tone; only deleted files are struck.
    const badge = (path: string) => {
      const b = item(container, path).querySelector(".ds-filetree__badge");
      return b && [b.textContent, b.getAttribute("aria-label"), [...b.classList].find((c) => /^ds-badge--(success|warning|danger)$/.test(c))];
    };
    expect(["src/a.ts", "src/b.ts", "src/lib/x.ts", "README.md"].map(badge)).toEqual([
      ["A", "added", "ds-badge--success"], ["M", "modified", "ds-badge--warning"], ["D", "deleted", "ds-badge--danger"], null,
    ]);
    expect([...container.querySelectorAll(".ds-filetree__name--deleted")].map((n) => n.textContent)).toEqual(["x.ts"]);

    // Every folder open is decided at mount: a folder that only appears in a later `files` starts closed.
    setList([...files, { path: "docs/guide.md" }]); await settle();
    expect(names(container)).toEqual(["docs", ...ALL]);
    expect(item(container, "docs").getAttribute("aria-expanded")).toBe("false");

    // Without aria-label and class.
    const bare = mount(() => <FileTree files={files} />).container.querySelector("[role=tree]")!;
    expect(bare.getAttribute("aria-label")).toBe("Changed files");
    expect(bare.className).toBe("ds-filetree");
  });

  it.each([{ onSelect: true }, { onSelect: false }])(
    "uncontrolled (onSelect: $onSelect): defaultExpanded sets the open folders once, at mount; a click opens or closes a folder, or selects a file and reports its path",
    async ({ onSelect }) => {
      const fn = vi.fn();
      const [open, setOpen] = createSignal<string[]>([]);
      const { container, user } = mount(() => <FileTree files={files} defaultExpanded={open()} onSelect={onSelect ? fn : undefined} />);
      expect(names(container)).toEqual(["src", "README.md"]);
      expect(item(container, "src").getAttribute("aria-expanded")).toBe("false");
      await user.click(item(container, "src")); await settle();
      expect(names(container)).toEqual(["src", "src/lib", "src/a.ts", "src/b.ts", "README.md"]);
      expect(item(container, "src").getAttribute("aria-expanded")).toBe("true");
      expect(selectedPaths(container)).toEqual([]);
      await user.click(item(container, "src/a.ts")); await settle();
      expect(fn.mock.calls).toEqual(onSelect ? [["src/a.ts"]] : []);
      expect(selectedPaths(container)).toEqual(["src/a.ts"]);
      expect(item(container, "src/a.ts").classList.contains("ds-filetree__item--selected")).toBe(true);
      expect(container.querySelectorAll(".ds-filetree__item--selected").length).toBe(1);
      await user.click(item(container, "src")); await settle();
      expect(names(container)).toEqual(["src", "README.md"]);
      setOpen(["src"]); await settle();
      expect(names(container)).toEqual(["src", "README.md"]);
      expect(fn).toHaveBeenCalledTimes(onSelect ? 1 : 0);
    },
  );

  it.each([{ onSelect: true }, { onSelect: false }])(
    "controlled (onSelect: $onSelect): the selected prop decides the selection and the first tab stop; a click on a file only reports it",
    async ({ onSelect }) => {
      const fn = vi.fn();
      const [sel, setSel] = createSignal("README.md");
      const { container, user } = mount(() => <FileTree files={files} selected={sel()} onSelect={onSelect ? fn : undefined} />);
      expect(selectedPaths(container)).toEqual(["README.md"]);
      expect(tabStops(container)).toEqual(["README.md"]);
      await user.click(item(container, "src/a.ts")); await settle();
      expect(fn.mock.calls).toEqual(onSelect ? [["src/a.ts"]] : []);
      expect(selectedPaths(container)).toEqual(["README.md"]);
      expect(tabStops(container)).toEqual(["src/a.ts"]);
      setSel("src/b.ts"); await settle();
      expect(selectedPaths(container)).toEqual(["src/b.ts"]);
      expect(item(container, "src/b.ts").classList.contains("ds-filetree__item--selected")).toBe(true);
    },
  );

  it.each([
    { dir: "ltr", fwd: "ArrowRight", back: "ArrowLeft" },
    { dir: "rtl", fwd: "ArrowLeft", back: "ArrowRight" },
  ])(
    "keys ($dir): one tab stop that follows focus; Up/Down/Home/End move, $fwd opens or enters a folder, $back closes it or goes to the parent; arrows don't select",
    async ({ dir, fwd, back }) => {
      document.documentElement.dir = dir;
      try {
        const { container, user } = mount(() => <FileTree files={files} />);
        expect(tabStops(container)).toEqual(["src"]);
        const src = item(container, "src");
        src.focus();
        await user.keyboard("{ArrowDown}"); await settle();
        expect(document.activeElement).toBe(items(container)[1]);
        expect(tabStops(container)).toEqual(["src/lib"]);
        // Up, then Up on the first row stays; Down on the last row stays.
        await user.keyboard("{ArrowUp}{ArrowUp}"); await settle();
        expect(active()).toBe("src");
        await user.keyboard("{End}{ArrowDown}"); await settle();
        expect(active()).toBe("README.md");
        await user.keyboard("{Home}"); await settle();
        expect(active()).toBe("src");

        // Closing or opening a folder keeps focus on the same row element.
        await user.keyboard(`{${back}}`); await settle();
        expect(names(container)).toEqual(["src", "README.md"]);
        expect(document.activeElement).toBe(src);
        expect(src.isConnected).toBe(true);
        await user.keyboard(`{${fwd}}`); await settle();
        expect(src.getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(src);
        await user.keyboard(`{${fwd}}`); await settle();
        expect(active()).toBe("src/lib");
        // Into the open src/lib, then forward on a file does nothing.
        await user.keyboard(`{${fwd}}{${fwd}}`); await settle();
        expect(active()).toBe("src/lib/x.ts");
        await user.keyboard(`{${back}}`); await settle();
        expect(active()).toBe("src/lib");
        // Back on an open folder closes it, on a closed one goes to the parent.
        await user.keyboard(`{${back}}`); await settle();
        expect(names(container)).toEqual(["src", "src/lib", "src/a.ts", "src/b.ts", "README.md"]);
        expect(active()).toBe("src/lib");
        await user.keyboard(`{${back}}`); await settle();
        expect(active()).toBe("src");
        expect(selectedPaths(container)).toEqual([]);
        expect(keydown(src, "x").defaultPrevented).toBe(false);
        expect(keydown(src, "ArrowDown").defaultPrevented).toBe(true);
      } finally { document.documentElement.dir = ""; }
    },
  );

  it("degenerate inputs draw nothing or fall back: bad files/status/expansion/label, file-folder collisions, deep indent", async () => {
    // buildFileTree: non-arrays, bad entries, blank segments and unknown statuses drop out; duplicates keep the first.
    expect(buildFileTree(undefined as never)).toEqual([]);
    expect(buildFileTree(null as never)).toEqual([]);
    expect(buildFileTree([null, { path: 42 }, {}, { path: "  " }, { path: "a/ /b" }, { path: "a.ts", status: "weird" as never }] as never)).toEqual([
      { name: "a", path: "a", folder: true, status: undefined, children: [{ name: "b", path: "a/b", folder: false, status: undefined, children: [] }] },
      { name: "a.ts", path: "a.ts", folder: false, status: undefined, children: [] },
    ]);
    expect(buildFileTree([{ path: "a.ts", status: "added" as const }, { path: "a.ts", status: "deleted" as const }])[0].status).toBe("added");
    // A path with children is a folder in either entry order, and keeps no badge.
    for (const order of [[{ path: "src" }, { path: "src/a.ts" }], [{ path: "src/a.ts" }, { path: "src", status: "deleted" as const }]] as const) {
      const t = buildFileTree(order as never);
      expect([t[0].folder, t[0].status, t[0].children.map((c) => c.path)]).toEqual([true, undefined, ["src/a.ts"]]);
    }

    // Mounted: a non-array defaultExpanded reads as none (a string must not open folders by substring), a blank
    // label falls back, and a deep path's indent stops at six steps so its name keeps room.
    const deep = "a/b/c/d/e/f/g/h/i/file.ts";
    const { container } = mount(() => <FileTree files={[{ path: deep, status: "added" as const }]} defaultExpanded={"a" as never} aria-label="  " />);
    const tree = container.querySelector<HTMLElement>("[role=tree]")!;
    expect(tree.getAttribute("aria-label")).toBe("Changed files");
    expect(names(container)).toEqual(["a"]);
    expect(item(container, "a").getAttribute("aria-expanded")).toBe("false");
    const chain = deep.split("/").slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join("/"));
    const expandedAll = mount(() => <FileTree files={[{ path: deep }]} defaultExpanded={["a", ...chain, "a", 42, "nope"] as never} />);
    const leaf = item(expandedAll.container, deep);
    expect(leaf.getAttribute("aria-level")).toBe("10");
    expect(leaf.getAttribute("style")).toContain("6 * var(--ds-space-4)");
    expect(leaf.querySelector(".ds-filetree__name")!.textContent).toBe("file.ts");
    // A string defaultExpanded must not open the "a" folder above by substring match either.
    expect(container.querySelector(".ds-filetree__badge")).toBeNull();
  });

  it("Enter and Space select a file, also when it is already selected, and open or close a folder; a focused row becomes the tab stop", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <FileTree files={files} onSelect={fn} />);
    item(container, "README.md").focus(); await settle();
    expect(tabStops(container)).toEqual(["README.md"]);
    await user.keyboard("{Enter}"); await settle();
    expect(fn.mock.calls).toEqual([["README.md"]]);
    expect(selectedPaths(container)).toEqual(["README.md"]);
    await user.keyboard(" "); await settle();
    expect(fn.mock.calls).toEqual([["README.md"], ["README.md"]]);
    item(container, "src").focus();
    await user.keyboard("{Enter}"); await settle();
    expect(names(container)).toEqual(["src", "README.md"]);
    await user.keyboard(" "); await settle();
    expect(names(container)).toEqual(ALL);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(selectedPaths(container)).toEqual(["README.md"]);
  });
});
