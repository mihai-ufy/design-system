import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { PromptInput } from "../src/components/ai/PromptInput";

const ta = (c: HTMLElement) => c.querySelector<HTMLTextAreaElement>("textarea")!;
const send = (c: HTMLElement) => c.querySelector<HTMLButtonElement>("button[type=submit]")!;
const file = (n: string, size = 10) => new File(["x".repeat(size)], n, { type: "text/plain" });

describe("PromptInput", () => {
  it("send is disabled until there is text; Enter submits trimmed text and clears", async () => {
    const onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <PromptInput onSubmit={onSubmit} />);
    expect(send(container).disabled).toBe(true);
    await user.type(ta(container), "  hello  ");
    await settle();
    expect(send(container).disabled).toBe(false);
    await user.keyboard("{Enter}");
    await settle();
    expect(onSubmit).toHaveBeenCalledWith({ text: "hello", attachments: [] });
    expect(ta(container).value).toBe("");
    expect(send(container).disabled).toBe(true);
  });
  it("Shift+Enter does not submit", async () => {
    const onSubmit = vi.fn();
    const { container, user } = mount(() => <PromptInput onSubmit={onSubmit} />);
    await user.type(ta(container), "a{Shift>}{Enter}{/Shift}b");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(ta(container).value).toBe("a\nb");
  });
  it("send button submits the form", async () => {
    const onSubmit = vi.fn();
    const { container, user } = mount(() => <PromptInput onSubmit={onSubmit} />);
    await user.type(ta(container), "hi");
    await user.click(send(container));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
  it("attaches files via input, lists, removes, and submits them", async () => {
    const onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <PromptInput onSubmit={onSubmit} />);
    const input = container.querySelector<HTMLInputElement>("input[type=file]")!;
    await user.upload(input, [file("a.txt"), file("b.png", 2048)]);
    await settle();
    expect(container.querySelectorAll(".ds-pi__file").length).toBe(2);
    expect(container.textContent).toContain("2.0 KB");
    expect(send(container).disabled).toBe(false);
    await user.click(container.querySelector("[aria-label='Remove a.txt']")!);
    await settle();
    expect(container.querySelectorAll(".ds-pi__file").length).toBe(1);
    await user.click(send(container));
    expect(onSubmit.mock.calls[0][0].attachments.map((a: any) => a.name)).toEqual(["b.png"]);
    await settle();
    expect(container.querySelector(".ds-pi__files")).toBeNull();
  });
  it("respects maxFiles and disables the attach button when full", async () => {
    const { container, user, settle } = mount(() => <PromptInput maxFiles={1} />);
    await user.upload(container.querySelector("input[type=file]")!, [file("a.txt"), file("b.txt")]);
    await settle();
    expect(container.querySelectorAll(".ds-pi__file").length).toBe(1);
    expect(container.querySelector<HTMLButtonElement>("[aria-label='Attach files']")!.disabled).toBe(true);
  });
  it("Backspace on empty text removes the last attachment", async () => {
    const { container, user, settle } = mount(() => <PromptInput />);
    await user.upload(container.querySelector("input[type=file]")!, [file("a.txt")]);
    await settle();
    ta(container).focus();
    await user.keyboard("{Backspace}");
    await settle();
    expect(container.querySelector(".ds-pi__file")).toBeNull();
  });
  it("streaming turns the button into Stop, which calls onStop and not onSubmit", async () => {
    const onStop = vi.fn(), onSubmit = vi.fn();
    const { container, user } = mount(() => <PromptInput status="streaming" onStop={onStop} onSubmit={onSubmit} />);
    expect(send(container).getAttribute("aria-label")).toBe("Stop generating");
    expect(container.querySelector("[role=status]")!.textContent).toBe("Responding");
    await user.click(send(container));
    expect(onStop).toHaveBeenCalledTimes(1);
    await user.type(ta(container), "x{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("status follows prop changes", async () => {
    const [st, setSt] = createSignal<"ready" | "error">("ready");
    const { container, settle } = mount(() => <PromptInput status={st()} />);
    setSt("error");
    await settle();
    expect(container.querySelector("[role=status]")!.textContent).toBe("Something went wrong");
  });
  it("disabled blocks typing, attaching and sending", async () => {
    const { container } = mount(() => <PromptInput disabled />);
    expect(ta(container).disabled).toBe(true);
    expect(send(container).disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>("[aria-label='Attach files']")!.disabled).toBe(true);
  });
});
