import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount, settle, useStyles } from "./helpers";
import { Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile, type TaskStatus } from "../src/components/ai/Task";

const trigger = (c: Element) => c.querySelector<HTMLButtonElement>(".ds-task__trigger")!;
const srText = (li: Element) => li.querySelector(".ds-task__sr")?.textContent?.trim();

describe("Task", () => {
  it("is open by default; the trigger toggles it and reports the change", async () => {
    const fn = vi.fn();
    const { container, user } = mount(() => (
      <Task onOpenChange={fn}>
        <TaskTrigger title="Fix bug" />
        <TaskContent><TaskItem>Step A</TaskItem></TaskContent>
      </Task>
    ));
    const t = trigger(container);
    expect(t.tagName).toBe("BUTTON");
    expect(t.getAttribute("type")).toBe("button");
    expect(t.getAttribute("aria-expanded")).toBe("true");
    const list = container.querySelector("ul.ds-task__list")!;
    expect(list.closest(".ds-task__content")!.id).toBe(t.getAttribute("aria-controls"));
    expect(list.textContent).toContain("Step A");
    await user.click(t); await settle();
    expect(fn).toHaveBeenLastCalledWith(false);
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(t.hasAttribute("aria-controls")).toBe(false);
    await user.click(t); await settle();
    expect(fn).toHaveBeenLastCalledWith(true);
    expect(t.getAttribute("aria-expanded")).toBe("true");
  });

  it("defaultOpen={false} starts closed, with no steps in the document", () => {
    const { container } = mount(() => (
      <Task defaultOpen={false}><TaskTrigger title="T" /><TaskContent><TaskItem>Hidden</TaskItem></TaskContent></Task>
    ));
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".ds-task__content")).toBeNull();
    expect(container.textContent).not.toContain("Hidden");
  });

  it("controlled: open follows the prop, a press only asks for a change", async () => {
    const fn = vi.fn();
    const [open, setOpen] = createSignal(false);
    const { container, user } = mount(() => (
      <Task open={open()} onOpenChange={fn}><TaskTrigger title="T" /><TaskContent><TaskItem>Body</TaskItem></TaskContent></Task>
    ));
    await user.click(trigger(container)); await settle();
    expect(fn).toHaveBeenLastCalledWith(true);
    expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
    setOpen(true); await settle();
    expect(trigger(container).getAttribute("aria-expanded")).toBe("true");
    expect(container.textContent).toContain("Body");
  });

  it("root carries ds-task plus the caller's class, and the expanded state for styling", async () => {
    const { container, user } = mount(() => <Task class="mine"><TaskTrigger title="T" /></Task>);
    const root = container.querySelector(".ds-task")!;
    expect(root.getAttribute("class")).toBe("ds-task mine");
    expect(root.hasAttribute("data-expanded")).toBe(true);
    await user.click(trigger(container)); await settle();
    expect(root.hasAttribute("data-closed")).toBe(true);
    expect(root.hasAttribute("data-expanded")).toBe(false);
  });
});

describe("TaskTrigger", () => {
  const cases: [TaskStatus | undefined, string, string][] = [
    [undefined, "pending", "Pending"],
    ["pending", "pending", "Pending"],
    ["done", "done", "Completed"],
    ["error", "error", "Failed"],
    ["running", "running", "In progress"],
  ];
  it.each(cases)("status %s draws a labelled %s icon", (status, drawn, label) => {
    const { container } = mount(() => <Task><TaskTrigger title="Build" status={status} /></Task>);
    const s = container.querySelector(".ds-task__status")!;
    expect(s.getAttribute("data-status")).toBe(drawn);
    expect(s.classList.contains(`ds-task__status--${drawn}`)).toBe(true);
    const labelled = s.querySelectorAll("[aria-label]");
    expect(labelled).toHaveLength(1);
    expect(labelled[0].getAttribute("aria-label")).toBe(label);
    if (drawn === "running") expect(s.querySelector(".ds-spinner")).not.toBeNull();
    else expect(labelled[0].getAttribute("role")).toBe("img");
  });

  it("the status icon follows the status as it changes", async () => {
    const [status, setStatus] = createSignal<TaskStatus>("running");
    const { container } = mount(() => <Task><TaskTrigger title="Build" status={status()} /></Task>);
    expect(container.querySelector(".ds-task__status .ds-spinner")).not.toBeNull();
    setStatus("done"); await settle();
    expect(container.querySelector(".ds-task__status .ds-spinner")).toBeNull();
    expect(container.querySelector(".ds-task__status [aria-label]")!.getAttribute("aria-label")).toBe("Completed");
  });

  it("shows the title and the meta text; no meta element without meta; the chevron is decorative", () => {
    const { container } = mount(() => (
      <div>
        <Task><TaskTrigger title="With meta" meta="2/5" /></Task>
        <Task><TaskTrigger title="Without meta" /></Task>
      </div>
    ));
    const [a, b] = [...container.querySelectorAll(".ds-task__trigger")];
    expect(a.querySelector(".ds-task__title")!.textContent).toBe("With meta");
    expect(a.querySelector(".ds-task__meta")!.textContent).toBe("2/5");
    expect(b.querySelector(".ds-task__meta")).toBeNull();
    expect(a.querySelector(".ds-task__chevron")!.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("TaskItem", () => {
  it("defaults to done; each step says its status to assistive tech, and the running one is the current step", () => {
    const { container } = mount(() => (
      <Task>
        <TaskTrigger title="T" />
        <TaskContent>
          <TaskItem>Default</TaskItem>
          <TaskItem status="done">Done</TaskItem>
          <TaskItem status="running">Now</TaskItem>
          <TaskItem status="pending">Later</TaskItem>
          <TaskItem status="error">Broke</TaskItem>
        </TaskContent>
      </Task>
    ));
    const li = [...container.querySelectorAll("li.ds-task__item")];
    expect(li.map((l) => [...l.classList].find((c) => c.startsWith("ds-task__item--")))).toEqual([
      "ds-task__item--done", "ds-task__item--done", "ds-task__item--running", "ds-task__item--pending", "ds-task__item--error",
    ]);
    expect(li.map(srText)).toEqual(["(Completed)", "(Completed)", "(In progress)", "(Pending)", "(Failed)"]);
    expect(li.map((l) => l.getAttribute("aria-current"))).toEqual([null, null, "step", null, null]);
    expect(li[2].textContent).toBe("Now (In progress)");
  });

  it("status text and aria-current follow a changing status", async () => {
    const [status, setStatus] = createSignal<TaskStatus>("pending");
    const { container } = mount(() => <Task><TaskContent><TaskItem status={status()}>Step</TaskItem></TaskContent></Task>);
    const li = container.querySelector("li")!;
    expect(srText(li)).toBe("(Pending)");
    setStatus("running"); await settle();
    expect(srText(li)).toBe("(In progress)");
    expect(li.getAttribute("aria-current")).toBe("step");
    setStatus("done"); await settle();
    expect(srText(li)).toBe("(Completed)");
    expect(li.hasAttribute("aria-current")).toBe(false);
  });

  it("passes through li attributes and class", () => {
    const { container } = mount(() => (
      <Task><TaskContent><TaskItem id="s1" class="extra" data-x="1" title="tip">Step</TaskItem></TaskContent></Task>
    ));
    const li = container.querySelector("li")!;
    expect(li.id).toBe("s1");
    expect(li.getAttribute("class")).toBe("ds-task__item ds-task__item--done extra");
    expect(li.getAttribute("data-x")).toBe("1");
    expect(li.getAttribute("title")).toBe("tip");
  });

  it("styles: pending steps keep full opacity and continue the timeline dashed; error steps use the danger text color", () => {
    useStyles("src/components/ai/Task.css");
    const { container } = mount(() => (
      <Task>
        <TaskContent>
          <TaskItem status="done">Done</TaskItem>
          <TaskItem status="pending">Later</TaskItem>
          <TaskItem status="error">Broke</TaskItem>
        </TaskContent>
      </Task>
    ));
    const [done, pending, error] = [...container.querySelectorAll("li")].map((l) => getComputedStyle(l));
    expect(pending.opacity === "" || pending.opacity === "1").toBe(true);
    expect(pending.color).toBe(done.color);
    expect(pending.borderInlineStartStyle || pending.borderLeftStyle).toBe("dashed");
    expect(done.borderInlineStartStyle || done.borderLeftStyle).toBe("solid");
    expect(error.color).toBe("rgb(220, 38, 38)"); // --ds-danger-text: 4.8:1 on white, where --ds-danger is 3.8:1
    const sr = getComputedStyle(container.querySelector(".ds-task__sr")!);
    expect(sr.position).toBe("absolute");
    expect(sr.width).toBe("1px");
  });
});

describe("TaskItemFile", () => {
  it("is an outline mono Badge with a decorative file icon", () => {
    const { container } = mount(() => (
      <Task><TaskContent><TaskItem>Reading <TaskItemFile>src/a.ts</TaskItemFile></TaskItem></TaskContent></Task>
    ));
    const chip = container.querySelector(".ds-task__file")!;
    expect([...chip.classList]).toEqual(expect.arrayContaining(["ds-badge", "ds-badge--outline", "ds-badge--sm", "ds-badge--mono"]));
    expect(chip.textContent).toBe("src/a.ts");
    const icon = chip.querySelector("svg[data-icon='file']")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
  });
});
