import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { getByRole } from "@testing-library/dom";
import { mount, settle, useStyles } from "./helpers";
import { Task, TaskTrigger, TaskContent, TaskItem, TaskItemFile, type TaskStatus } from "../packages/core/src/components/ai/Task";

const trigger = (c: Element) => c.querySelector<HTMLButtonElement>(".ds-task__trigger")!;
const srText = (li: Element) => li.querySelector(".ds-task__sr")?.textContent?.trim();

describe("Task", () => {
  it.each([
    { defaultOpen: undefined, callback: true },
    { defaultOpen: undefined, callback: false },
    { defaultOpen: false, callback: true },
  ])("starts open unless defaultOpen={false}; the trigger toggles it and the root's state (defaultOpen: $defaultOpen, onOpenChange: $callback)", async ({ defaultOpen, callback }) => {
    const fn = callback ? vi.fn() : undefined;
    const { container, user } = mount(() => (
      <Task class="mine" defaultOpen={defaultOpen} onOpenChange={fn}>
        <TaskTrigger title="Fix bug" />
        <TaskContent><TaskItem>Step A</TaskItem></TaskContent>
      </Task>
    ));
    const root = container.firstElementChild!;
    const t = trigger(container);
    expect(root.getAttribute("class")).toBe("ds-task mine");
    expect(t.tagName).toBe("BUTTON");
    expect(t.getAttribute("type")).toBe("button");
    const expectOpen = (open: boolean) => {
      expect(t.getAttribute("aria-expanded")).toBe(String(open));
      expect([root.hasAttribute("data-expanded"), root.hasAttribute("data-closed")]).toEqual([open, !open]);
      // Closed: the steps are not in the document at all.
      expect(root.textContent).toBe(open ? "Fix bugStep A (Completed)" : "Fix bug");
      if (open) expect(container.querySelector("ul.ds-task__list")!.closest(".ds-task__content")!.id).toBe(t.getAttribute("aria-controls"));
      else expect([t.hasAttribute("aria-controls"), container.querySelector(".ds-task__content")]).toEqual([false, null]);
    };
    const initial = defaultOpen ?? true;
    expectOpen(initial);
    await user.click(t); await settle();
    expectOpen(!initial);
    if (fn) expect(fn.mock.calls).toEqual([[!initial]]);
    await user.click(t); await settle();
    expectOpen(initial);
    if (fn) expect(fn.mock.calls).toEqual([[!initial], [initial]]);
  });

  it("controlled: open follows the prop, a press only asks for a change", async () => {
    const fn = vi.fn();
    const [open, setOpen] = createSignal(false);
    const { container, user } = mount(() => (
      <Task open={open()} onOpenChange={fn}><TaskTrigger title="T" /><TaskContent><TaskItem>Body</TaskItem></TaskContent></Task>
    ));
    const t = trigger(container);
    await user.click(t); await settle();
    expect(fn.mock.calls).toEqual([[true]]);
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".ds-task__content")).toBeNull();
    setOpen(true); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("true");
    expect(container.querySelector("ul")!.textContent).toBe("Body (Completed)");
    await user.click(t); await settle();
    expect(fn.mock.calls).toEqual([[true], [false]]);
    expect(t.getAttribute("aria-expanded")).toBe("true");
    setOpen(false); await settle();
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".ds-task__content")).toBeNull();
  });
});

it("degenerate statuses read as the part's default and blank meta/file draw nothing", () => {
  for (const bad of ["bogus", "", 42, null] as unknown[]) {
    const { container } = mount(() => (
      <Task>
        <TaskTrigger title="Build" status={bad as TaskStatus} meta={"   "} />
        <TaskContent><TaskItem status={bad as TaskStatus}>Step <TaskItemFile>{"  "}</TaskItemFile></TaskItem></TaskContent>
      </Task>
    ));
    const s = trigger(container).querySelector(".ds-task__status")!;
    expect([s.getAttribute("data-status"), s.getAttribute("class"), s.querySelector("[aria-label]")?.getAttribute("aria-label")]).toEqual(["pending", "ds-task__status ds-task__status--pending", "Pending"]);
    expect(container.querySelector(".ds-task__meta")).toBeNull();
    const li = container.querySelector("li")!;
    expect([li.getAttribute("class"), srText(li), li.getAttribute("aria-current"), li.textContent]).toEqual(["ds-task__item ds-task__item--done", "(Completed)", null, "Step  (Completed)"]); // the file chip draws nothing; the JSX space before it stays
    expect(container.querySelector(".ds-task__file")).toBeNull();
  }
});

it("a non-function onOpenChange and non-string classes do not throw or leak into the class lists", async () => {
  const { container, user } = mount(() => (
    <Task class={123 as never} onOpenChange={"nope" as never}>
      <TaskTrigger title="T" />
      <TaskContent><TaskItem class={42 as never}>Step</TaskItem></TaskContent>
    </Task>
  ));
  expect([container.firstElementChild!.getAttribute("class"), container.querySelector("li")!.getAttribute("class")]).toEqual(["ds-task", "ds-task__item ds-task__item--done"]);
  await user.click(trigger(container)); await settle();
  expect(trigger(container).getAttribute("aria-expanded")).toBe("false");
});

describe("TaskTrigger", () => {
  const cases: [TaskStatus | undefined, string, string, string | null, string | undefined][] = [
    [undefined, "pending", "Pending", "circle", "2/5"],
    ["pending", "pending", "Pending", "circle", undefined],
    ["done", "done", "Completed", "check", "2 steps"],
    ["error", "error", "Failed", "x", undefined],
    ["running", "running", "In progress", null, "1/3"],
  ];
  it.each(cases)("status %s draws a labelled %s icon that names the button with the title and meta", (status, drawn, label, icon, meta) => {
    useStyles("packages/core/src/components/ai/Task.css"); // flex items, so the accessible name has spaces between the parts
    const { container } = mount(() => <Task><TaskTrigger title="Build" status={status} meta={meta} /></Task>);
    const t = trigger(container);
    const s = t.querySelector(".ds-task__status")!;
    expect(s.getAttribute("data-status")).toBe(drawn);
    expect(s.getAttribute("class")).toBe(`ds-task__status ds-task__status--${drawn}`);
    const labelled = s.querySelectorAll("[aria-label]");
    expect(labelled).toHaveLength(1);
    expect(labelled[0].getAttribute("aria-label")).toBe(label);
    expect(labelled[0].getAttribute("data-icon")).toBe(icon);
    expect(labelled[0].getAttribute("role")).toBe(drawn === "running" ? "status" : "img");
    expect(!!s.querySelector(".ds-spinner")).toBe(drawn === "running");
    expect(t.querySelector(".ds-task__title")!.textContent).toBe("Build");
    expect(t.querySelector(".ds-task__meta")?.textContent ?? null).toBe(meta ?? null);
    expect(t.querySelector(".ds-task__chevron")!.getAttribute("aria-hidden")).toBe("true");
    // The docs' "the button reads Completed Install dependencies 2 steps".
    expect(getByRole(container, "button", { name: [label, "Build", meta].filter(Boolean).join(" ") })).toBe(t);
  });
});

describe("TaskItem", () => {
  it("defaults to done; each step says its status to assistive tech and the running one is the current step; li attributes pass through; file chips", () => {
    const { container } = mount(() => (
      <Task>
        <TaskTrigger title="T" />
        <TaskContent>
          <TaskItem>Default</TaskItem>
          <TaskItem id="s1" class="extra" data-x="1" title="tip" aria-current="true">Attrs</TaskItem>
          <TaskItem status="done">Reading <TaskItemFile>src/a.ts</TaskItemFile></TaskItem>
          <TaskItem status="running">Now</TaskItem>
          <TaskItem status="pending">Later</TaskItem>
          <TaskItem status="error">Broke</TaskItem>
        </TaskContent>
      </Task>
    ));
    const li = [...container.querySelectorAll("li")];
    expect(li.map((l) => l.getAttribute("class"))).toEqual([
      "ds-task__item ds-task__item--done", "ds-task__item ds-task__item--done extra", "ds-task__item ds-task__item--done",
      "ds-task__item ds-task__item--running", "ds-task__item ds-task__item--pending", "ds-task__item ds-task__item--error",
    ]);
    expect(li.map(srText)).toEqual(["(Completed)", "(Completed)", "(Completed)", "(In progress)", "(Pending)", "(Failed)"]);
    // aria-current comes from status only: the "true" passed to the done step is dropped.
    expect(li.map((l) => l.getAttribute("aria-current"))).toEqual([null, null, null, "step", null, null]);
    expect(li.map((l) => l.textContent)).toEqual([
      "Default (Completed)", "Attrs (Completed)", "Reading src/a.ts (Completed)", "Now (In progress)", "Later (Pending)", "Broke (Failed)",
    ]);
    expect([li[1].id, li[1].getAttribute("data-x"), li[1].getAttribute("title")]).toEqual(["s1", "1", "tip"]);
    const chip = li[2].querySelector(".ds-task__file")!;
    expect(chip.getAttribute("class")).toBe("ds-badge ds-badge--outline ds-badge--sm ds-badge--mono ds-task__file");
    expect(chip.textContent).toBe("src/a.ts");
    expect(chip.querySelector("svg[data-icon='file']")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("the trigger's icon, the step's status text and aria-current follow a changing status", async () => {
    const [status, setStatus] = createSignal<TaskStatus>("pending");
    const { container } = mount(() => (
      <Task><TaskTrigger title="Build" status={status()} /><TaskContent><TaskItem status={status()}>Step</TaskItem></TaskContent></Task>
    ));
    const li = container.querySelector("li")!;
    const icon = () => container.querySelector(".ds-task__status [aria-label]")!;
    const spinning = () => !!container.querySelector(".ds-task__status .ds-spinner");
    expect([srText(li), li.getAttribute("aria-current"), icon().getAttribute("aria-label"), spinning()]).toEqual(["(Pending)", null, "Pending", false]);
    setStatus("running"); await settle();
    expect([srText(li), li.getAttribute("aria-current"), icon().getAttribute("aria-label"), spinning()]).toEqual(["(In progress)", "step", "In progress", true]);
    setStatus("done"); await settle();
    expect([srText(li), li.getAttribute("aria-current"), icon().getAttribute("aria-label"), spinning()]).toEqual(["(Completed)", null, "Completed", false]);
  });

  it("styles: pending steps keep full opacity and continue the timeline dashed; running steps use the main text color, error steps the danger text color", () => {
    useStyles("packages/core/src/components/ai/Task.css");
    const { container } = mount(() => (
      <Task>
        <TaskContent>
          <TaskItem status="done">Done</TaskItem>
          <TaskItem status="pending">Later</TaskItem>
          <TaskItem status="error">Broke</TaskItem>
          <TaskItem status="running">Now</TaskItem>
        </TaskContent>
      </Task>
    ));
    const { container: trigContainer } = mount(() => <Task><TaskTrigger title="T" meta="1/2" /></Task>);
    const trig = trigContainer.querySelector(".ds-task__trigger")!;
    expect(getComputedStyle(trig).flexWrap).toBe("wrap");
    expect(getComputedStyle(trig.querySelector(".ds-task__title")!).overflowWrap).toBe("anywhere");
    expect(getComputedStyle(trig.querySelector(".ds-task__meta")!).overflowWrap).toBe("anywhere");
    const [done, pending, error, running] = [...container.querySelectorAll("li")].map((l) => getComputedStyle(l));
    expect(pending.opacity === "" || pending.opacity === "1").toBe(true);
    expect(pending.color).toBe(done.color);
    expect(pending.borderInlineStartStyle || pending.borderLeftStyle).toBe("dashed");
    expect(done.borderInlineStartStyle || done.borderLeftStyle).toBe("solid");
    expect(error.color).toBe("rgb(185, 28, 28)"); // --ds-danger-text: 6.5:1 on white, where --ds-danger is 3.8:1
    expect([done.color, running.color]).toEqual(["rgb(107, 107, 107)", "rgb(10, 10, 10)"]); // --ds-text-secondary, --ds-text
    expect(getComputedStyle(container.querySelector(".ds-task__item")!).overflowWrap).toBe("anywhere");
    const sr = getComputedStyle(container.querySelector(".ds-task__sr")!);
    expect(sr.position).toBe("absolute");
    expect(sr.width).toBe("1px");
  });
});
