import { createSignal, createStore } from "solid-js";
import { describe, it, expect, vi } from "vitest";
import { mount } from "./helpers";
import { Queue, type QueueItemData } from "../src/components/ai/Queue";

const items: QueueItemData[] = [
  { id: "1", title: "Write docs", description: "soon", attachments: [{ name: "a.md" }] },
  { id: "2", title: "Fix bug", completed: true },
];

describe("Queue", () => {
  it("splits items into pending and completed lists with counts", () => {
    const { container } = mount(() => <Queue items={items} />);
    const lists = container.querySelectorAll("ul.ds-queue__list");
    expect(lists.length).toBe(2);
    expect(lists[0].getAttribute("aria-label")).toBe("Queued");
    expect(lists[0].textContent).toContain("Write docs");
    expect(lists[0].textContent).toContain("a.md");
    expect(lists[1].textContent).toContain("Fix bug");
  });
  it("checkbox reflects completion and toggles", async () => {
    const onToggle = vi.fn();
    const { container, user } = mount(() => <Queue items={items} onToggle={onToggle} />);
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
  it("shows empty message", () => {
    const { container } = mount(() => <Queue items={[]} empty="Nothing queued" />);
    expect(container.textContent).toBe("Nothing queued");
  });
  // Found by Bombadil (focusNotDropped in tests/bombadil/shared.ts): toggling or removing an item dropped focus to <body>.
  describe("focus when an item moves or goes away", () => {
    const three: QueueItemData[] = [{ id: "a", title: "A" }, { id: "b", title: "B" }, { id: "c", title: "C", completed: true }];
    const setup = () => {
      const [list, setList] = createSignal(three);
      const m = mount(() => (
        <Queue items={list()} onToggle={(id, completed) => setList((l) => l.map((i) => (i.id === id ? { ...i, completed } : i)))}
          onRemove={(id) => setList((l) => l.filter((i) => i.id !== id))} />
      ));
      const named = (label: string) => m.container.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
      return { ...m, named };
    };
    it("a toggled item keeps focus on its checkbox in the other section", async () => {
      const { user, settle, named } = setup();
      await user.click(named("Mark complete: A"));
      await settle();
      expect(document.activeElement).toBe(named("Mark pending: A"));
    });
    it("removing an item moves focus to the next one's Remove, else the previous one's", async () => {
      const { user, settle, named } = setup();
      await user.click(named("Remove A"));
      await settle();
      expect(document.activeElement).toBe(named("Remove B"));
      await user.click(named("Remove B"));
      await settle();
      // The Queued list is empty: its section's toggle.
      expect(document.activeElement?.classList.contains("ds-collapse__trigger")).toBe(true);
      expect(document.activeElement?.textContent).toContain("Queued");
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
    it("removing the last item of a list moves focus to the one before it", async () => {
      const [list, setList] = createSignal<QueueItemData[]>([{ id: "a", title: "A" }, { id: "b", title: "B" }]);
      const { container, user, settle } = mount(() => <Queue items={list()} onRemove={(id) => setList((l) => l.filter((i) => i.id !== id))} />);
      await user.click(container.querySelector<HTMLButtonElement>('[aria-label="Remove B"]')!);
      await settle();
      expect(document.activeElement).toBe(container.querySelector('[aria-label="Remove A"]'));
    });
  });
});
