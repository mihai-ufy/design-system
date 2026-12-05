import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { PromptInput, type PromptInputActionsApi, type PromptInputAttachment } from "../src/components/ai/PromptInput";

const ta = (c: HTMLElement) => c.querySelector<HTMLTextAreaElement>("textarea")!;
const send = (c: HTMLElement) => c.querySelector<HTMLButtonElement>("button[type=submit]")!;
const file = (n: string, size = 10) => new File(["x".repeat(size)], n, { type: "text/plain" });
const dataEvent = (type: string, key: "dataTransfer" | "clipboardData", files: File[]) =>
  Object.assign(new Event(type, { bubbles: true, cancelable: true }), { [key]: { types: ["Files"], files } });
const drop = (c: HTMLElement, files: File[]) => c.querySelector("form")!.dispatchEvent(dataEvent("drop", "dataTransfer", files));

describe("PromptInput", () => {
  it("send is disabled until there is text; Enter submits trimmed text and clears", async () => {
    const onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <PromptInput onSubmit={onSubmit} />);
    expect(send(container).disabled).toBe(true);
    expect(send(container).getAttribute("aria-label")).toBe("Send message");
    expect(container.querySelector("form")!.getAttribute("aria-label")).toBe("Message");
    expect(ta(container).placeholder).toBe("Send a message...");
    await user.type(ta(container), "   ");
    await settle();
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

  it("the send button shows an arrow when ready and a stop square while streaming", () => {
    const icon = (c: HTMLElement) => send(c).querySelector("[data-icon]")?.getAttribute("data-icon");
    expect(icon(mount(() => <PromptInput />).container)).toBe("arrow-up");
    expect(icon(mount(() => <PromptInput status="streaming" />).container)).toBe("square-filled");
  });
  it("a custom aria-label names the form", () => {
    const { container } = mount(() => <PromptInput aria-label="Ask the assistant" />);
    expect(container.querySelector("form")!.getAttribute("aria-label")).toBe("Ask the assistant");
  });
  it("submitting the form never navigates", () => {
    const { container } = mount(() => <PromptInput />);
    const ev = new Event("submit", { bubbles: true, cancelable: true });
    container.querySelector("form")!.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });
  it("sizes and long extensions are shown compactly", async () => {
    const { container, user, settle } = mount(() => <PromptInput />);
    await user.upload(container.querySelector("input[type=file]")!, [file("a.txt", 1023), file("b.txt", 1024), file("notes.markdown", 1024 * 1024)]);
    await settle();
    expect([...container.querySelectorAll(".ds-pi__file")].map((e) => e.textContent)).toEqual(["TXTa.txt1023 B", "TXTb.txt1.0 KB", "MARKnotes.markdown1.0 MB"]);
  });
  it("Backspace with text deletes text, not the last attachment", async () => {
    const { container, user, settle } = mount(() => <PromptInput />);
    await user.upload(container.querySelector("input[type=file]")!, [file("a.txt")]);
    await user.type(ta(container), "ab{Backspace}");
    await settle();
    expect(ta(container).value).toBe("a");
    expect(container.querySelectorAll(".ds-pi__file").length).toBe(1);
  });
  it("submitted shows a spinner and a Stop button", () => {
    const { container } = mount(() => <PromptInput status="submitted" />);
    expect(send(container).getAttribute("aria-busy")).toBe("true");
    expect(send(container).getAttribute("aria-label")).toBe("Stop generating");
    expect(send(container).querySelector("[data-icon]")).toBeNull();
  });
  it("dragging files over the field highlights it; dropping attaches them", async () => {
    const { container, settle } = mount(() => <PromptInput />);
    const form = container.querySelector("form")!;
    expect(form.classList.contains("ds-pi")).toBe(true);
    expect(form.classList.contains("ds-pi--drag")).toBe(false);
    const over = dataEvent("dragover", "dataTransfer", []);
    form.dispatchEvent(over);
    await settle();
    expect(over.defaultPrevented).toBe(true);
    expect(form.classList.contains("ds-pi--drag")).toBe(true);
    form.dispatchEvent(new Event("dragleave", { bubbles: true }));
    await settle();
    expect(form.classList.contains("ds-pi--drag")).toBe(false);
    form.dispatchEvent(dataEvent("dragover", "dataTransfer", []));
    const ev = dataEvent("drop", "dataTransfer", [file("photo.png", 1.5 * 1024 * 1024)]);
    form.dispatchEvent(ev);
    await settle();
    expect(ev.defaultPrevented).toBe(true);
    expect(form.classList.contains("ds-pi--drag")).toBe(false);
    expect(container.querySelector(".ds-pi__file")!.textContent).toBe("PNGphoto.png1.5 MB");
  });
  it("dragging text (not files) does not highlight the field", async () => {
    const { container, settle } = mount(() => <PromptInput />);
    const form = container.querySelector("form")!;
    form.dispatchEvent(Object.assign(new Event("dragover", { bubbles: true, cancelable: true }), { dataTransfer: { types: ["text/plain"] } }));
    await settle();
    expect(form.classList.contains("ds-pi--drag")).toBe(false);
  });
  it("pasting files attaches them; pasting text does not", async () => {
    const { container, settle } = mount(() => <PromptInput />);
    const pasteFiles = dataEvent("paste", "clipboardData", [file("notes.md", 512)]);
    ta(container).dispatchEvent(pasteFiles);
    await settle();
    expect(pasteFiles.defaultPrevented).toBe(true);
    expect(container.querySelector(".ds-pi__file")!.textContent).toBe("MDnotes.md512 B");
    const pasteText = dataEvent("paste", "clipboardData", []);
    ta(container).dispatchEvent(pasteText);
    expect(pasteText.defaultPrevented).toBe(false);
  });
  it("the attach button opens the file picker", async () => {
    const { container, user } = mount(() => <PromptInput />);
    const input = container.querySelector<HTMLInputElement>("input[type=file]")!;
    const click = vi.spyOn(input, "click");
    await user.click(container.querySelector("[aria-label='Attach files']")!);
    expect(click).toHaveBeenCalledTimes(1);
  });
  it("disabled ignores dropped files and is styled as disabled", async () => {
    const { container, settle } = mount(() => <PromptInput disabled />);
    expect(container.querySelector("form")!.classList.contains("ds-pi--disabled")).toBe(true);
    drop(container, [file("a.txt")]);
    await settle();
    expect(container.querySelector(".ds-pi__file")).toBeNull();
  });
  it("without onSubmit, sending still clears the field", async () => {
    const { container, user, settle } = mount(() => <PromptInput />);
    await user.type(ta(container), "hi{Enter}");
    await settle();
    expect(ta(container).value).toBe("");
  });

  describe("async onSubmit", () => {
    const deferred = () => {
      let resolve!: () => void, reject!: (e: unknown) => void;
      const promise = new Promise<void>((res, rej) => { resolve = res; reject = rej; });
      return { promise, resolve, reject };
    };
    const files = (c: HTMLElement) => c.querySelectorAll(".ds-pi__file").length;

    it("keeps the draft while the send is pending, then clears it when it resolves", async () => {
      const d = deferred();
      const onSubmit = vi.fn(() => d.promise);
      const { container, user, settle } = mount(() => <PromptInput onSubmit={onSubmit} />);
      await user.upload(container.querySelector("input[type=file]")!, [file("a.txt")]);
      await user.type(ta(container), "hello{Enter}");
      await settle();
      expect(ta(container).value).toBe("hello");
      expect(files(container)).toBe(1);
      expect(container.querySelector("form")!.getAttribute("aria-busy")).toBe("true");
      // Loading: inert but focusable, so a failed send can be retried from it.
      expect(send(container).getAttribute("aria-disabled")).toBe("true");
      expect(send(container).getAttribute("aria-busy")).toBe("true");
      d.resolve();
      await settle();
      expect(ta(container).value).toBe("");
      expect(files(container)).toBe(0);
      expect(send(container).hasAttribute("aria-busy")).toBe(false);
      expect(container.querySelector("form")!.hasAttribute("aria-busy")).toBe(false);
    });

    it("does not submit twice while pending", async () => {
      const d = deferred();
      const onSubmit = vi.fn(() => d.promise);
      const { container, user, settle } = mount(() => <PromptInput onSubmit={onSubmit} />);
      await user.type(ta(container), "hello{Enter}");
      await settle();
      await user.keyboard("{Enter}");
      container.querySelector("form")!.requestSubmit();
      await settle();
      expect(onSubmit).toHaveBeenCalledTimes(1);
      d.resolve();
      await settle();
    });

    it("locks the draft while pending so what is cleared is what was sent", async () => {
      const d = deferred();
      const { container, user, settle } = mount(() => <PromptInput onSubmit={() => d.promise} />);
      await user.upload(container.querySelector("input[type=file]")!, [file("a.txt")]);
      await user.type(ta(container), "hello{Enter}");
      await settle();
      expect(ta(container).readOnly).toBe(true);
      expect(container.querySelector<HTMLButtonElement>("[aria-label='Attach files']")!.disabled).toBe(true);
      expect(container.querySelector<HTMLButtonElement>("[aria-label='Remove a.txt']")!.disabled).toBe(true);
      await user.type(ta(container), "{Backspace}");
      await settle();
      expect(ta(container).value).toBe("hello");
      expect(files(container)).toBe(1);
      d.resolve();
      await settle();
      expect(ta(container).readOnly).toBe(false);
      expect(container.querySelector<HTMLButtonElement>("[aria-label='Attach files']")!.disabled).toBe(false);
    });

    it("while an attachments-only send is pending, Backspace and drops do not change the files", async () => {
      const d = deferred();
      const { container, user, settle } = mount(() => <PromptInput onSubmit={() => d.promise} />);
      await user.upload(container.querySelector("input[type=file]")!, [file("a.txt")]);
      await user.click(send(container));
      await settle();
      ta(container).focus();
      await user.keyboard("{Backspace}");
      drop(container, [file("b.txt")]);
      await settle();
      expect(files(container)).toBe(1);
      d.resolve();
      await settle();
    });

    it("keeps the draft and reports the error to onSubmitError when the send rejects", async () => {
      const d = deferred();
      const onSubmitError = vi.fn();
      const { container, user, settle } = mount(() => <PromptInput onSubmit={() => d.promise} onSubmitError={onSubmitError} />);
      await user.upload(container.querySelector("input[type=file]")!, [file("a.txt")]);
      await user.type(ta(container), "hello{Enter}");
      await settle();
      const err = new Error("offline");
      d.reject(err);
      await settle();
      expect(onSubmitError).toHaveBeenCalledWith(err, { text: "hello", attachments: [expect.objectContaining({ name: "a.txt" })] });
      expect(ta(container).value).toBe("hello");
      expect(files(container)).toBe(1);
      expect(send(container).disabled).toBe(false);
      expect(ta(container).readOnly).toBe(false);
    });

    it("without onSubmitError a failed send is re-thrown, not swallowed", async () => {
      const err = new Error("boom");
      const seen: unknown[] = [];
      const onRejection = (e: unknown) => { seen.push(e); };
      process.on("unhandledRejection", onRejection);
      try {
        const { container, user, settle } = mount(() => <PromptInput onSubmit={() => Promise.reject(err)} />);
        await user.type(ta(container), "hello{Enter}");
        await settle();
        await new Promise((r) => setTimeout(r, 10));
        expect(seen).toEqual([err]);
        expect(ta(container).value).toBe("hello");
      } finally {
        process.off("unhandledRejection", onRejection);
      }
    });
  });

  describe("text value", () => {
    it("defaultValue seeds the field; onValueChange reports typing", async () => {
      const onValueChange = vi.fn();
      const { container, user } = mount(() => <PromptInput defaultValue="draft" onValueChange={onValueChange} />);
      expect(ta(container).value).toBe("draft");
      expect(send(container).disabled).toBe(false);
      await user.type(ta(container), "!");
      expect(onValueChange).toHaveBeenLastCalledWith("draft!");
    });

    it("value is controlled: the field shows the parent's value and sends it", async () => {
      const [v, setV] = createSignal("");
      const onSubmit = vi.fn();
      const { container, user, settle } = mount(() => <PromptInput value={v()} onValueChange={setV} onSubmit={onSubmit} />);
      setV("from outside");
      await settle();
      expect(ta(container).value).toBe("from outside");
      await user.type(ta(container), "!");
      await settle();
      expect(v()).toBe("from outside!");
      await user.keyboard("{Enter}");
      await settle();
      expect(onSubmit).toHaveBeenCalledWith({ text: "from outside!", attachments: [] });
      expect(v()).toBe("");
      expect(ta(container).value).toBe("");
    });

    it("the field grows to fit text set from outside, up to 200px", async () => {
      const [v, setV] = createSignal("");
      const { container, settle } = mount(() => <PromptInput value={v()} />);
      let h = 80;
      Object.defineProperty(ta(container), "scrollHeight", { get: () => h });
      setV("line\nline\nline");
      await settle();
      expect(ta(container).style.height).toBe("80px");
      h = 500;
      setV("much more");
      await settle();
      expect(ta(container).style.height).toBe("200px");
    });
  });

  describe("files", () => {
    const att = (name: string, size = 10): PromptInputAttachment => ({ id: name, name, size, type: "text/plain", file: file(name, size) });
    const chips = (c: HTMLElement) => [...c.querySelectorAll(".ds-pi__file-name")].map((e) => e.textContent);

    it("defaultFiles seeds the attachments; onFilesChange reports attach and remove", async () => {
      const onFilesChange = vi.fn();
      const { container, user, settle } = mount(() => <PromptInput defaultFiles={[att("a.txt")]} onFilesChange={onFilesChange} />);
      expect(chips(container)).toEqual(["a.txt"]);
      expect(send(container).disabled).toBe(false);
      await user.upload(container.querySelector("input[type=file]")!, [file("b.txt")]);
      await settle();
      expect(chips(container)).toEqual(["a.txt", "b.txt"]);
      expect(onFilesChange.mock.lastCall![0].map((a: PromptInputAttachment) => a.name)).toEqual(["a.txt", "b.txt"]);
      await user.click(container.querySelector("[aria-label='Remove a.txt']")!);
      await settle();
      expect(chips(container)).toEqual(["b.txt"]);
      expect(onFilesChange.mock.lastCall![0].map((a: PromptInputAttachment) => a.name)).toEqual(["b.txt"]);
    });

    it("files is controlled: files added from outside (a page-wide drop) show up and are sent, then cleared", async () => {
      const [fs, setFs] = createSignal<PromptInputAttachment[]>([]);
      const onSubmit = vi.fn();
      const { container, user, settle } = mount(() => <PromptInput files={fs()} onFilesChange={setFs} onSubmit={onSubmit} />);
      setFs([att("dropped.png")]);
      await settle();
      expect(chips(container)).toEqual(["dropped.png"]);
      await user.click(send(container));
      await settle();
      expect(onSubmit).toHaveBeenCalledWith({ text: "", attachments: [att("dropped.png")] });
      expect(fs()).toEqual([]);
      expect(chips(container)).toEqual([]);
    });

    it("files over maxFiles are reported through onFilesRejected instead of vanishing", async () => {
      const onFilesRejected = vi.fn();
      const { container, user, settle } = mount(() => <PromptInput maxFiles={2} defaultFiles={[att("a.txt")]} onFilesRejected={onFilesRejected} />);
      const b = file("b.txt"), c = file("c.txt"), d = file("d.txt");
      await user.upload(container.querySelector("input[type=file]")!, [b, c, d]);
      await settle();
      expect(chips(container)).toEqual(["a.txt", "b.txt"]);
      expect(onFilesRejected).toHaveBeenCalledTimes(1);
      expect(onFilesRejected).toHaveBeenCalledWith([c, d], "max-files");
    });

    it("a controlled list already over maxFiles takes no more files", async () => {
      const onFilesRejected = vi.fn();
      const { container } = mount(() => <PromptInput maxFiles={1} files={[att("a.txt"), att("b.txt")]} onFilesRejected={onFilesRejected} />);
      const c = file("c.txt"), d = file("d.txt");
      drop(container, [c, d]);
      expect(onFilesRejected).toHaveBeenCalledWith([c, d], "max-files");
    });

    it("when no file fits, the list is left alone", async () => {
      const onFilesChange = vi.fn(), onFilesRejected = vi.fn();
      const { container } = mount(() => <PromptInput maxFiles={1} defaultFiles={[att("a.txt")]} onFilesChange={onFilesChange} onFilesRejected={onFilesRejected} />);
      drop(container, [file("b.txt")]);
      expect(onFilesRejected).toHaveBeenCalledTimes(1);
      expect(onFilesChange).not.toHaveBeenCalled();
    });

    it("onFilesRejected is not called when everything fits", async () => {
      const onFilesRejected = vi.fn();
      const { container, user, settle } = mount(() => <PromptInput maxFiles={2} onFilesRejected={onFilesRejected} />);
      await user.upload(container.querySelector("input[type=file]")!, [file("a.txt"), file("b.txt")]);
      await settle();
      expect(chips(container)).toEqual(["a.txt", "b.txt"]);
      expect(onFilesRejected).not.toHaveBeenCalled();
    });
  });

  describe("actions", () => {
    const byText = (c: HTMLElement, t: string) => [...c.querySelectorAll("button")].find((b) => b.textContent === t)!;

    it("renders extra actions next to the submit button", () => {
      const { container } = mount(() => <PromptInput actions={<button type="button">Later</button>} />);
      expect(byText(container, "Later").nextElementSibling).toBe(send(container));
    });

    it("a second send action sends the draft through its own handler while streaming", async () => {
      let resolve!: () => void;
      const interrupt = vi.fn(() => new Promise<void>((r) => { resolve = r; }));
      const onSubmit = vi.fn(), onStop = vi.fn();
      const { container, user, settle } = mount(() => (
        <PromptInput status="streaming" onSubmit={onSubmit} onStop={onStop}
          actions={(api) => <button type="button" disabled={!api.canSend()} onClick={() => api.submit(interrupt)}>Interrupt and send</button>} />
      ));
      expect(byText(container, "Interrupt and send").disabled).toBe(true);
      await user.upload(container.querySelector("input[type=file]")!, [file("a.txt")]);
      await user.type(ta(container), "change of plan");
      await settle();
      expect(byText(container, "Interrupt and send").disabled).toBe(false);
      await user.click(byText(container, "Interrupt and send"));
      await settle();
      expect(interrupt).toHaveBeenCalledWith({ text: "change of plan", attachments: [expect.objectContaining({ name: "a.txt" })] });
      expect(onSubmit).not.toHaveBeenCalled();
      expect(onStop).not.toHaveBeenCalled();
      expect(byText(container, "Interrupt and send").disabled).toBe(true);
      expect(ta(container).value).toBe("change of plan");
      resolve();
      await settle();
      expect(ta(container).value).toBe("");
      expect(container.querySelector(".ds-pi__file")).toBeNull();
    });

    it("submit() without a handler uses onSubmit, and returns once the send settles", async () => {
      const onSubmit = vi.fn(() => Promise.resolve());
      let api!: PromptInputActionsApi;
      const { container, user, settle } = mount(() => <PromptInput onSubmit={onSubmit} actions={(a) => { api = a; return null; }} />);
      await user.type(ta(container), "hi");
      await settle();
      await api.submit();
      expect(onSubmit).toHaveBeenCalledWith({ text: "hi", attachments: [] });
      await settle();
      expect(ta(container).value).toBe("");
    });

    it("submit() rejects with the handler's error when there is no onSubmitError", async () => {
      const err = new Error("nope");
      let api!: PromptInputActionsApi;
      const { container, user, settle } = mount(() => <PromptInput actions={(a) => { api = a; return null; }} />);
      await user.type(ta(container), "hi");
      await settle();
      await expect(api.submit(() => Promise.reject(err))).rejects.toBe(err);
      await settle();
      expect(ta(container).value).toBe("hi");
    });
  });
  // Found by Bombadil (focusNotDropped in tests/bombadil/shared.ts): a control that removes or disables itself under
  // focus dropped it to <body>.
  describe("focus when a control goes away", () => {
    it("Remove hands focus to the next file, else the previous one, else the text field", async () => {
      const { container, user, settle } = mount(() => <PromptInput />);
      await user.upload(container.querySelector("input[type=file]")!, [file("a.txt"), file("b.txt"), file("c.txt")]);
      await settle();
      const remove = (n: string) => container.querySelector<HTMLButtonElement>(`[aria-label="Remove ${n}"]`)!;
      await user.click(remove("b.txt"));
      await settle();
      expect(document.activeElement).toBe(remove("c.txt"));
      await user.click(remove("c.txt"));
      await settle();
      expect(document.activeElement).toBe(remove("a.txt"));
      await user.click(remove("a.txt"));
      await settle();
      expect(document.activeElement).toBe(ta(container));
    });
    it("the send button gives focus to the text field when a send clears the draft", async () => {
      const { container, user, settle } = mount(() => <PromptInput onSubmit={() => {}} />);
      await user.type(ta(container), "hi");
      await user.click(send(container));
      await settle();
      expect(send(container).disabled).toBe(true);
      expect(document.activeElement).toBe(ta(container));
    });
    it("Stop with an empty draft gives focus to the text field", async () => {
      const [status, setStatus] = createSignal<"ready" | "streaming">("streaming");
      const { container, user, settle } = mount(() => <PromptInput status={status()} onStop={() => setStatus("ready")} />);
      await user.click(send(container));
      await settle();
      expect(send(container).getAttribute("aria-label")).toBe("Send message");
      expect(document.activeElement).toBe(ta(container));
    });
    it("the attach button gives focus to the text field when the files fill it up", async () => {
      const { container, user, settle } = mount(() => <PromptInput maxFiles={1} />);
      const attach = container.querySelector<HTMLButtonElement>('[aria-label="Attach files"]')!;
      attach.focus();
      await user.upload(container.querySelector("input[type=file]")!, [file("a.txt")]);
      await settle();
      expect(attach.disabled).toBe(true);
      expect(document.activeElement).toBe(ta(container));
    });
  });
  // Found with Bombadil (prompt_textarea_fits_its_text in tests/bombadil/ai/prompt-input.spec.ts): narrowing the window
  // rewrapped the text but the field kept its height, hiding the last lines.
  it("fits the text again when the field's width changes", async () => {
    const observers: ResizeObserverCallback[] = [];
    vi.stubGlobal("ResizeObserver", class { constructor(cb: ResizeObserverCallback) { observers.push(cb); } observe() {} disconnect() {} });
    try {
      const { container, user, settle } = mount(() => <PromptInput />);
      const t = ta(container);
      let width = 600;
      Object.defineProperty(t, "clientWidth", { configurable: true, get: () => width });
      Object.defineProperty(t, "scrollHeight", { configurable: true, get: () => (width < 400 ? 120 : 60) });
      await user.type(t, "a long message");
      await settle();
      expect(t.style.height).toBe("60px");
      width = 390;
      for (const cb of observers) cb([], {} as ResizeObserver);
      await new Promise((r) => requestAnimationFrame(r));
      expect(t.style.height).toBe("120px");
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
