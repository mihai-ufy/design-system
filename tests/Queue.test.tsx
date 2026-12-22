import { createSignal, createStore } from "solid-js";
import { describe, it, expect, vi } from "vitest";
import { mount, useStyles } from "./helpers";
import { Queue, type QueueItemData } from "../packages/core/src/components/ai/Queue";

const items: QueueItemData[] = [
  { id: "1", title: "Write docs", description: "soon", attachments: [{ name: "a.md" }] },
  { id: "2", title: "Fix bug", completed: true },
];

describe("Queue", () => {
  it("splits items into pending and completed lists, dropping malformed or duplicate entries", () => {
    const { container } = mount(() => <Queue items={items} />);
    const lists = container.querySelectorAll("ul.ds-queue__list");
    expect(lists.length).toBe(2);
    expect(lists[0].getAttribute("aria-label")).toBe("Queued");
    expect(lists[0].textContent).toContain("Write docs");
    expect(lists[0].textContent).toContain("a.md");
    expect(lists[1].textContent).toContain("Fix bug");
    // A JS caller passing partial data must not crash the page or name two rows the same: non-array,
    // null, id-less, title-less and duplicate-id entries drop, as do nameless attachments.
    const messy = mount(() => <Queue items={[{ id: "1", title: "Ok", attachments: [{ name: "" }, {}, { name: "x.md" }] }, null, { id: "2" }, { id: "1", title: "Dupe" }, { id: "3", title: "Bad", attachments: "nope" as never }] as never} pendingLabel=" " />);
    // "Bad" is a valid row whose attachments are not: it renders, with no file pills.
    expect([...messy.container.querySelectorAll(".ds-queue__title")].map((e) => e.textContent)).toEqual(["Ok", "Bad"]);
    expect([...messy.container.querySelectorAll(".ds-queue__files .ds-badge")].map((e) => e.textContent)).toEqual(["x.md"]);
    expect(messy.container.querySelector("ul.ds-queue__list")?.getAttribute("aria-label")).toBe("Queued");
    expect(() => mount(() => <Queue items={undefined as never} />)).not.toThrow();
    expect(document.body.textContent).toContain("Queue is empty.");
  });
  it("checkbox reflects completion and toggles, and its 16px circle keeps a 24px hit area", async () => {
    useStyles("packages/core/src/components/ai/Queue.css", "packages/core/src/components/Collapse.css");
    const onToggle = vi.fn();
    const { container, user } = mount(() => <Queue items={items} onToggle={onToggle} />);
    // ::before grows the hit area 4px past the drawn circle, as in Radio; long words break inside the row.
    const indicator = container.querySelector(".ds-queue__indicator")!;
    expect(getComputedStyle(indicator, "::before").inset).toBe("-5px"); // -5px: inset is against the padding box, so this is 4px past the 1px border
    expect(getComputedStyle(indicator).width).toBe("16px");
    expect(getComputedStyle(container.querySelector(".ds-queue__title")!).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(container.querySelector(".ds-queue__desc")!).overflowWrap).toBe("anywhere");
    const boxes = container.querySelectorAll<HTMLButtonElement>("[role=checkbox]");
    expect(boxes[0].getAttribute("aria-checked")).toBe("false");
    expect(boxes[1].getAttribute("aria-checked")).toBe("true");
    await user.click(boxes[0]);
    expect(onToggle).toHaveBeenCalledWith("1", true);
    await user.click(boxes[1]);
    expect(onToggle).toHaveBeenCalledWith("2", false);
  });
  it("remove buttons only exist with onRemove", async () => {
    const onRemove = vi.fn();
    const a = mount(() => <Queue items={items} />);
    expect(a.container.querySelector("[aria-label^=Remove]")).toBeNull();
    const b = mount(() => <Queue items={items} onRemove={onRemove} />);
    await b.user.click(b.container.querySelector("[aria-label='Remove Fix bug']")!);
    expect(onRemove).toHaveBeenCalledWith("2");
  });
  it("shows empty message, falling back on a blank one", () => {
    const { container } = mount(() => <Queue items={[]} empty="Nothing queued" />);
    expect(container.textContent).toBe("Nothing queued");
    expect(mount(() => <Queue items={[]} empty=" " />).container.textContent).toBe("Queue is empty.");
  });
  // Found by Bombadil (focusNotDropped in tests/bombadil/shared.ts): toggling or removing an item dropped focus to <body>.
  describe("focus when an item moves or goes away", () => {
    it("removing an item moves focus to the next one's Remove, else the previous one's, else the section's toggle", async () => {
      const [list, setList] = createSignal<QueueItemData[]>([{ id: "a", title: "A" }, { id: "b", title: "B" }, { id: "c", title: "C", completed: true }]);
      const { container, user, settle } = mount(() => <Queue items={list()} onRemove={(id) => setList((l) => l.filter((i) => i.id !== id))} />);
      const named = (label: string) => container.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
      await user.click(named("Remove A"));
      await settle();
      expect(document.activeElement).toBe(named("Remove B"));
      await user.click(named("Remove B"));
      await settle();
      // The Queued list is empty: its section's toggle.
      expect(document.activeElement?.classList.contains("ds-collapse__trigger")).toBe(true);
      expect(document.activeElement?.textContent).toContain("Queued");
      // No next item: the one before takes focus.
      const [last, setLast] = createSignal<QueueItemData[]>([{ id: "a", title: "A" }, { id: "b", title: "B" }]);
      const m = mount(() => <Queue items={last()} onRemove={(id) => setLast((l) => l.filter((i) => i.id !== id))} />);
      await m.user.click(m.container.querySelector<HTMLButtonElement>('[aria-label="Remove B"]')!);
      await m.settle();
      expect(document.activeElement).toBe(m.container.querySelector('[aria-label="Remove A"]'));
    });
    it("follows items a store updates in place", async () => {
      const [store, setStore] = createStore({ items: [{ id: "a", title: "A" }, { id: "b", title: "B" }] as QueueItemData[] });
      const { container, user, settle } = mount(() => (
        <Queue items={store.items} onToggle={(id, completed) => setStore((s) => { s.items.find((i) => i.id === id)!.completed = completed; })}
          onRemove={(id) => setStore((s) => { s.items.splice(s.items.findIndex((i) => i.id === id), 1); })} />
      ));
      const named = (label: string) => container.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
      await user.click(named("Mark complete: A"));
      await settle();
      expect(document.activeElement).toBe(named("Mark pending: A"));
      await user.click(named("Remove A"));
      await settle();
      expect(document.activeElement?.textContent).toContain("Completed");
    });
    it("does not take focus back once the user has moved it away", async () => {
      const [list, setList] = createSignal<QueueItemData[]>([{ id: "a", title: "A" }]);
      const { container, user, settle } = mount(() => <><p>Chat text</p><Queue items={list()} onToggle={() => {}} /></>);
      await user.click(container.querySelector<HTMLButtonElement>('[aria-label="Mark complete: A"]')!);
      await user.click(container.querySelector("p")!);
      await settle();
      setList([{ id: "a", title: "A" }]);
      await settle();
      expect(document.activeElement).toBe(document.body);
    });
  });
});
