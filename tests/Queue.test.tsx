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
});
