import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle } from "./helpers";
import { FileTree, buildFileTree } from "../src/components/ai/FileTree";

const files = [
  { path: "src/b.ts", status: "modified" as const },
  { path: "src/a.ts", status: "added" as const },
  { path: "src/lib/x.ts", status: "deleted" as const },
  { path: "README.md" },
];
const items = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[role=treeitem]")];
const names = (c: HTMLElement) => items(c).map((i) => i.dataset.path);

describe("buildFileTree", () => {
  it("nests paths, folders first then alphabetical", () => {
    const t = buildFileTree(files);
    expect(t.map((n) => n.name)).toEqual(["src", "README.md"]);
    expect(t[0].children.map((n) => n.name)).toEqual(["lib", "a.ts", "b.ts"]);
  });
});

describe("FileTree", () => {
  it("renders a labelled tree with all folders expanded by default and aria metadata", () => {
    const { container } = mount(() => <FileTree files={files} aria-label="Changes" />);
    expect(container.querySelector("[role=tree]")!.getAttribute("aria-label")).toBe("Changes");
    expect(names(container)).toEqual(["src", "src/lib", "src/lib/x.ts", "src/a.ts", "src/b.ts", "README.md"]);
    const src = items(container)[0];
    expect(src.getAttribute("aria-expanded")).toBe("true");
    expect(src.getAttribute("aria-level")).toBe("1");
    expect(src.getAttribute("aria-setsize")).toBe("2");
    expect(src.getAttribute("aria-posinset")).toBe("1");
    expect(src.querySelector(".ds-filetree__count")!.textContent).toBe("3");
    expect(items(container)[2].getAttribute("aria-level")).toBe("3");
    expect(items(container)[2].getAttribute("aria-selected")).toBe("false");
  });
  it("defaultExpanded limits what is shown; clicking a folder toggles it", async () => {
    const { container, user } = mount(() => <FileTree files={files} defaultExpanded={[]} />);
    expect(names(container)).toEqual(["src", "README.md"]);
    await user.click(items(container)[0]); await settle();
    expect(names(container)).toContain("src/a.ts");
    expect(items(container)[0].getAttribute("aria-expanded")).toBe("true");
    await user.click(items(container)[0]); await settle();
    expect(names(container)).toEqual(["src", "README.md"]);
  });
  it("selecting a file calls onSelect and marks it selected (uncontrolled)", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <FileTree files={files} onSelect={fn} />);
    await user.click(items(container).find((i) => i.dataset.path === "src/a.ts")!); await settle();
    expect(fn).toHaveBeenCalledExactlyOnceWith("src/a.ts");
    const a = items(container).find((i) => i.dataset.path === "src/a.ts")!;
    expect(a.getAttribute("aria-selected")).toBe("true");
    expect(a.classList.contains("ds-filetree__item--selected")).toBe(true);
  });
  it("controlled selected wins over internal state", async () => {
    const [sel, setSel] = createSignal("README.md");
    const { container, user } = mount(() => <FileTree files={files} selected={sel()} />);
    expect(items(container).find((i) => i.dataset.path === "README.md")!.getAttribute("aria-selected")).toBe("true");
    await user.click(items(container).find((i) => i.dataset.path === "src/a.ts")!); await settle();
    expect(items(container).find((i) => i.dataset.path === "README.md")!.getAttribute("aria-selected")).toBe("true");
    setSel("src/b.ts"); await settle();
    expect(items(container).find((i) => i.dataset.path === "src/b.ts")!.getAttribute("aria-selected")).toBe("true");
  });
  it("roving tabindex: exactly one tabbable row, arrows move focus", async () => {
    const { container, user } = mount(() => <FileTree files={files} />);
    const tabbable = () => items(container).filter((i) => i.tabIndex === 0).map((i) => i.dataset.path);
    expect(tabbable()).toEqual(["src"]);
    items(container)[0].focus();
    await user.keyboard("{ArrowDown}"); await settle();
    expect(document.activeElement).toBe(items(container)[1]);
    expect(tabbable()).toEqual(["src/lib"]);
    await user.keyboard("{End}"); await settle();
    expect(document.activeElement!.getAttribute("data-path")).toBe("README.md");
    await user.keyboard("{Home}"); await settle();
    expect(document.activeElement!.getAttribute("data-path")).toBe("src");
  });
  it("keeps focus on the same row when toggling a folder from the keyboard", async () => {
    const { container, user } = mount(() => <FileTree files={files} />);
    const src = items(container)[0];
    src.focus();
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(document.activeElement).toBe(src);
    expect(src.isConnected).toBe(true);
  });
  it("ArrowLeft collapses an open folder, ArrowRight expands and then enters it", async () => {
    const { container, user } = mount(() => <FileTree files={files} />);
    items(container)[0].focus();
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(names(container)).toEqual(["src", "README.md"]);
    await user.keyboard("{ArrowRight}"); await settle();
    expect(items(container)[0].getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{ArrowRight}"); await settle();
    expect(document.activeElement!.getAttribute("data-path")).toBe("src/lib");
    await user.keyboard("{ArrowRight}{ArrowRight}"); await settle();
    expect(document.activeElement!.getAttribute("data-path")).toBe("src/lib/x.ts");
    await user.keyboard("{ArrowLeft}"); await settle();
    expect(document.activeElement!.getAttribute("data-path")).toBe("src/lib");
  });
  it("Enter and Space select a file", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => <FileTree files={files} onSelect={fn} />);
    items(container).find((i) => i.dataset.path === "README.md")!.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it("status badges expose the status name and deleted files are struck", () => {
    const { container } = mount(() => <FileTree files={files} />);
    const x = items(container).find((i) => i.dataset.path === "src/lib/x.ts")!;
    expect(x.textContent).toContain("D");
    expect(x.querySelector(".ds-filetree__name--deleted")).not.toBeNull();
    expect(x.querySelector(".ds-filetree__badge")!.getAttribute("aria-label")).toBe("deleted");
  });
});
