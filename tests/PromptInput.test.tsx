import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { mount } from "./helpers";
import { PromptInput, type PromptInputActionsApi, type PromptInputAttachment, type PromptInputStatus } from "../packages/core/src/components/ai/PromptInput";

const ta = (c: HTMLElement) => c.querySelector<HTMLTextAreaElement>("textarea")!;
const send = (c: HTMLElement) => c.querySelector<HTMLButtonElement>("button[type=submit]")!;
const attach = (c: HTMLElement) => c.querySelector<HTMLButtonElement>("[aria-label='Attach files']")!;
const picker = (c: HTMLElement) => c.querySelector<HTMLInputElement>("input[type=file]")!;
const remove = (c: HTMLElement, n: string) => c.querySelector<HTMLButtonElement>(`[aria-label="Remove ${n}"]`)!;
const byText = (c: HTMLElement, t: string) => [...c.querySelectorAll("button")].find((b) => b.textContent === t)!;
const live = (c: HTMLElement) => c.querySelector("[role=status]")!;
const icon = (c: HTMLElement) => send(c).querySelector("[data-icon]")?.getAttribute("data-icon");
const chips = (c: HTMLElement) => [...c.querySelectorAll(".ds-pi__file-name")].map((e) => e.textContent);
const files = (c: HTMLElement) => c.querySelectorAll(".ds-pi__file").length;
const file = (n: string, size = 10) => new File(["x".repeat(size)], n, { type: "text/plain" });
const att = (name: string, size = 10): PromptInputAttachment => ({ id: name, name, size, type: "text/plain", file: file(name, size) });
const dataEvent = (type: string, key: "dataTransfer" | "clipboardData", files: File[]) =>
  Object.assign(new Event(type, { bubbles: true, cancelable: true }), { [key]: { types: ["Files"], files } });
const drop = (c: HTMLElement, files: File[]) => c.querySelector("form")!.dispatchEvent(dataEvent("drop", "dataTransfer", files));
const deferred = () => {
  let resolve!: () => void, reject!: (e: unknown) => void;
  const promise = new Promise<void>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
};

// Several tests check where focus goes when a control removes or disables itself under focus: found by Bombadil
// (focusNotDropped in tests/bombadil/shared.ts), such a control dropped focus to <body>.
describe("PromptInput", () => {
  it("sends the trimmed text with Enter or Send (not Shift+Enter, an IME's Enter or blank text), clears it and focuses the field; defaults; class and attributes reach the form", async () => {
    const onSubmit = vi.fn(), onValueChange = vi.fn();
    const { container, user, settle } = mount(() => <PromptInput defaultValue="draft" onValueChange={onValueChange} onSubmit={onSubmit} class="x" id="pi" />);
    const form = container.querySelector("form")!;
    expect(form.className).toBe("ds-pi x");
    expect(form.id).toBe("pi");
    expect(form.getAttribute("aria-label")).toBe("Message");
    expect(form.hasAttribute("aria-busy")).toBe(false);
    expect(ta(container).getAttribute("aria-label")).toBe("Message");
    expect(ta(container).placeholder).toBe("Send a message...");
    expect(ta(container).value).toBe("draft");
    expect(live(container).getAttribute("aria-live")).toBe("polite");
    expect(live(container).textContent).toBe("");
    expect(icon(container)).toBe("arrow-up");
    expect(send(container).getAttribute("aria-label")).toBe("Send message");
    expect(send(container).disabled).toBe(false);
    await user.type(ta(container), "!");
    expect(onValueChange).toHaveBeenLastCalledWith("draft!");
    await user.clear(ta(container));
    await settle();
    expect(send(container).disabled).toBe(true);
    await user.type(ta(container), "   ");
    await settle();
    expect(send(container).disabled).toBe(true);
    await user.type(ta(container), "  hello  ");
    await settle();
    expect(send(container).disabled).toBe(false);
    const composing = new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true });
    ta(container).dispatchEvent(composing);
    expect(composing.defaultPrevented).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    await settle();
    expect(onSubmit).toHaveBeenCalledWith({ text: "hello", attachments: [] });
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(ta(container).value).toBe("");
    expect(send(container).disabled).toBe(true);
    await user.type(ta(container), "a{Shift>}{Enter}{/Shift}b");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(ta(container).value).toBe("a\nb");
    await user.click(send(container));
    await settle();
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(onSubmit).toHaveBeenLastCalledWith({ text: "a\nb", attachments: [] });
    // Send disabled itself under focus.
    expect(send(container).disabled).toBe(true);
    expect(document.activeElement).toBe(ta(container));
    // Degenerate text and names: a non-string value reads as "", blank placeholder/aria-label as the defaults.
    const { container: c2 } = mount(() => <PromptInput value={42 as never} placeholder="   " aria-label="  " />);
    expect(ta(c2).value).toBe("");
    expect(ta(c2).placeholder).toBe("Send a message...");
    expect(c2.querySelector("form")!.getAttribute("aria-label")).toBe("Message");
    expect(send(c2).disabled).toBe(true);
  });

  it("without onSubmit a send still clears the draft; a custom aria-label names the form, not the textarea; tools follow Attach and actions sit right before Send; a submit event never navigates", async () => {
    const { container, user, settle } = mount(() => (
      <PromptInput aria-label="Ask the assistant" tools={<button type="button">Model</button>} actions={<button type="button">Later</button>} />
    ));
    const form = container.querySelector("form")!;
    expect(form.getAttribute("aria-label")).toBe("Ask the assistant");
    expect(ta(container).getAttribute("aria-label")).toBe("Message");
    expect(attach(container).nextElementSibling).toBe(byText(container, "Model"));
    expect(byText(container, "Later").nextElementSibling).toBe(send(container));
    const ev = new Event("submit", { bubbles: true, cancelable: true });
    form.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    await user.type(ta(container), "hi{Enter}");
    await settle();
    expect(ta(container).value).toBe("");
  });

  it("status: submitted shows a spinner on an inert Stop button, streaming a Stop button that calls onStop (focus goes to the field when it leaves an empty draft), error leaves Send; Enter neither sends nor stops while busy; each is announced", async () => {
    const [status, setStatus] = createSignal<PromptInputStatus>("submitted");
    const onStop = vi.fn(() => setStatus("ready")), onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <PromptInput status={status()} onStop={onStop} onSubmit={onSubmit} />);
    expect(send(container).getAttribute("aria-busy")).toBe("true");
    expect(send(container).getAttribute("aria-disabled")).toBe("true");
    expect(send(container).getAttribute("aria-label")).toBe("Stop generating");
    expect(send(container).querySelector("[data-icon]")).toBeNull();
    expect(live(container).textContent).toBe("Sending");
    await user.type(ta(container), "x{Enter}");
    await user.click(send(container));
    await settle();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onStop).not.toHaveBeenCalled();
    await user.clear(ta(container));
    setStatus("streaming");
    await settle();
    expect(send(container).getAttribute("aria-label")).toBe("Stop generating");
    expect(send(container).hasAttribute("aria-busy")).toBe(false);
    expect(send(container).disabled).toBe(false);
    expect(icon(container)).toBe("square-filled");
    expect(live(container).textContent).toBe("Responding");
    await user.click(send(container));
    await settle();
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(send(container).getAttribute("aria-label")).toBe("Send message");
    expect(send(container).disabled).toBe(true);
    expect(document.activeElement).toBe(ta(container));
    expect(live(container).textContent).toBe("");
    setStatus("streaming");
    await settle();
    await user.type(ta(container), "x{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onStop).toHaveBeenCalledTimes(1);
    setStatus("error");
    await settle();
    expect(live(container).textContent).toBe("Something went wrong");
    expect(send(container).getAttribute("aria-label")).toBe("Send message");
    expect(icon(container)).toBe("arrow-up");
    await user.keyboard("{Enter}");
    await settle();
    expect(onSubmit).toHaveBeenCalledWith({ text: "x", attachments: [] });
    // An unknown status reads as "ready": no announcement, Send with the arrow.
    setStatus("bogus" as never);
    await settle();
    expect(live(container).textContent).toBe("");
    expect(icon(container)).toBe("arrow-up");
    expect(send(container).getAttribute("aria-label")).toBe("Send message");
  });

  it("disabled: the field, Attach and Send are disabled (even with a draft), drops and pastes are ignored, canSend() is false and nothing sends", async () => {
    const onSubmit = vi.fn();
    let api!: PromptInputActionsApi;
    const { container, settle } = mount(() => <PromptInput disabled defaultValue="hi" onSubmit={onSubmit} actions={(a) => { api = a; return null; }} />);
    expect(container.querySelector("form")!.className).toBe("ds-pi ds-pi--disabled");
    expect(ta(container).disabled).toBe(true);
    expect(send(container).disabled).toBe(true);
    expect(attach(container).disabled).toBe(true);
    drop(container, [file("a.txt")]);
    ta(container).dispatchEvent(dataEvent("paste", "clipboardData", [file("b.txt")]));
    await settle();
    expect(container.querySelector(".ds-pi__file")).toBeNull();
    expect(api.canSend()).toBe(false);
    await api.submit();
    container.querySelector("form")!.requestSubmit();
    await settle();
    expect(onSubmit).not.toHaveBeenCalled();
    // Only boolean true disables: a truthy string leaves the field usable.
    const { container: c3 } = mount(() => <PromptInput disabled={"yes" as never} defaultValue="hi" />);
    expect(ta(c3).disabled).toBe(false);
    expect(send(c3).disabled).toBe(false);
  });

  it("attaches files from the picker (filtered by accept), a drop and a paste (not filtered), up to 5 by default: chips show type, name and compact size; Remove and Backspace remove them; a send takes them and clears the list", async () => {
    const onSubmit = vi.fn();
    const { container, user, settle } = mount(() => <PromptInput accept="text/plain" onSubmit={onSubmit} />);
    const input = picker(container);
    expect(input.accept).toBe("text/plain");
    const click = vi.spyOn(input, "click");
    await user.click(attach(container));
    expect(click).toHaveBeenCalledTimes(1);
    await user.upload(input, [file("a.txt", 1023), file("b.txt", 1024), file("README", 1024 * 1024)]);
    await settle();
    const texts = () => [...container.querySelectorAll(".ds-pi__file")].map((e) => e.textContent);
    expect(texts()).toEqual(["TXTa.txt1023 B", "TXTb.txt1.0 KB", "README1.0 MB"]); // README has no extension: no badge inventing one from its name
    expect(container.querySelector(".ds-pi__files")!.getAttribute("aria-label")).toBe("Attachments");
    expect(send(container).disabled).toBe(false);

    const form = container.querySelector("form")!;
    const textOver = Object.assign(new Event("dragover", { bubbles: true, cancelable: true }), { dataTransfer: { types: ["text/plain"] } });
    form.dispatchEvent(textOver);
    await settle();
    expect(textOver.defaultPrevented).toBe(false);
    expect(form.classList.contains("ds-pi--drag")).toBe(false);
    const over = dataEvent("dragover", "dataTransfer", []);
    form.dispatchEvent(over);
    await settle();
    expect(over.defaultPrevented).toBe(true);
    expect(form.classList.contains("ds-pi--drag")).toBe(true);
    form.dispatchEvent(Object.assign(new Event("dragleave", { bubbles: true }), { relatedTarget: ta(container) }));
    await settle();
    expect(form.classList.contains("ds-pi--drag")).toBe(true);
    form.dispatchEvent(new Event("dragleave", { bubbles: true }));
    await settle();
    expect(form.classList.contains("ds-pi--drag")).toBe(false);
    form.dispatchEvent(dataEvent("dragover", "dataTransfer", []));
    const dropped = dataEvent("drop", "dataTransfer", [file("photo.png", 1.5 * 1024 * 1024)]);
    form.dispatchEvent(dropped);
    await settle();
    expect(dropped.defaultPrevented).toBe(true);
    expect(form.classList.contains("ds-pi--drag")).toBe(false);
    const pasted = dataEvent("paste", "clipboardData", [new File(["x".repeat(512)], "spec.pdf", { type: "application/pdf" })]);
    ta(container).dispatchEvent(pasted);
    await settle();
    expect(pasted.defaultPrevented).toBe(true);
    expect(texts().slice(3)).toEqual(["PNGphoto.png1.5 MB", "PDFspec.pdf512 B"]);
    expect(attach(container).disabled).toBe(true);
    const pasteText = dataEvent("paste", "clipboardData", []);
    ta(container).dispatchEvent(pasteText);
    expect(pasteText.defaultPrevented).toBe(false);

    // Remove hands focus to the next file's Remove, else the previous one's, else the text field.
    await user.click(remove(container, "b.txt"));
    await settle();
    expect(document.activeElement).toBe(remove(container, "README"));
    await user.click(remove(container, "spec.pdf"));
    await settle();
    expect(document.activeElement).toBe(remove(container, "photo.png"));
    expect(chips(container)).toEqual(["a.txt", "README", "photo.png"]);
    expect(attach(container).disabled).toBe(false);
    await user.type(ta(container), "ab{Backspace}");
    await settle();
    expect(ta(container).value).toBe("a");
    expect(files(container)).toBe(3);
    await user.keyboard("{Backspace}");
    await settle();
    await user.keyboard("{Backspace}");
    await settle();
    expect(ta(container).value).toBe("");
    expect(chips(container)).toEqual(["a.txt", "README"]);
    await user.click(send(container));
    expect(onSubmit).toHaveBeenCalledWith({ text: "", attachments: [expect.objectContaining({ name: "a.txt" }), expect.objectContaining({ name: "README" })] });
    await settle();
    expect(container.querySelector(".ds-pi__files")).toBeNull();
    await user.upload(input, [file(".gitignore"), file("archive.")]);
    await settle();
    expect(texts()).toEqual([".gitignore10 B", "archive.10 B"]); // a leading or trailing dot is not an extension
    await user.click(remove(container, ".gitignore"));
    await settle();
    expect(document.activeElement).toBe(remove(container, "archive."));
    await user.click(remove(container, "archive."));
    await settle();
    expect(document.activeElement).toBe(ta(container));
    // Degenerate default files: null/blank entries drop, duplicate ids keep their first, bad sizes read as 0 B.
    const { container: c4 } = mount(() => (
      <PromptInput defaultFiles={[
        null,
        { id: "1", name: "  ", size: 10, type: "text/plain" },
        { id: "1", name: "first.txt", size: Infinity, type: "text/plain" },
        { id: "1", name: "dupe.txt", size: 20, type: "text/plain" },
        { id: 7, name: "bad-size.bin", size: -3, type: "text/plain" },
      ] as never} />
    ));
    expect(chips(c4)).toEqual(["first.txt", "bad-size.bin"]);
    expect([...c4.querySelectorAll(".ds-pi__file-size")].map((e) => e.textContent)).toEqual(["0 B", "0 B"]);
    expect([...c4.querySelectorAll(".ds-pi__file-remove")].map((e) => e.getAttribute("aria-label"))).toEqual(["Remove first.txt", "Remove bad-size.bin"]);
  });

  it("maxFiles: defaultFiles seed the list; files that don't fit go to onFilesRejected (once per batch, not when all fit) and leave a full list alone; Attach disables when full, giving focus to the field; onFilesChange reports attach and remove", async () => {
    const onFilesChange = vi.fn(), onFilesRejected = vi.fn();
    const { container, user, settle } = mount(() => <PromptInput maxFiles={2} defaultFiles={[att("a.txt")]} onFilesChange={onFilesChange} onFilesRejected={onFilesRejected} />);
    const reported = () => onFilesChange.mock.lastCall![0].map((a: PromptInputAttachment) => a.name);
    expect(chips(container)).toEqual(["a.txt"]);
    expect(send(container).disabled).toBe(false);
    attach(container).focus();
    const b = file("b.txt"), c = file("c.txt"), d = file("d.txt"), e = file("e.txt");
    await user.upload(picker(container), [b, c, d]);
    await settle();
    expect(chips(container)).toEqual(["a.txt", "b.txt"]);
    expect(reported()).toEqual(["a.txt", "b.txt"]);
    expect(onFilesRejected.mock.calls).toEqual([[[c, d], "max-files"]]);
    expect(attach(container).disabled).toBe(true);
    expect(document.activeElement).toBe(ta(container));
    drop(container, [e]);
    await settle();
    expect(onFilesRejected).toHaveBeenLastCalledWith([e], "max-files");
    expect(onFilesChange).toHaveBeenCalledTimes(1);
    expect(chips(container)).toEqual(["a.txt", "b.txt"]);
    await user.click(remove(container, "a.txt"));
    await settle();
    expect(chips(container)).toEqual(["b.txt"]);
    expect(reported()).toEqual(["b.txt"]);
    expect(attach(container).disabled).toBe(false);
    await user.upload(picker(container), [file("f.txt")]);
    await settle();
    expect(chips(container)).toEqual(["b.txt", "f.txt"]);
    expect(onFilesRejected).toHaveBeenCalledTimes(2);
    // Degenerate limits: NaN/Infinity/non-numbers read as 5, a negative as 0, a fraction rounds down.
    const attachDisabled = (m: unknown) => { const { container: c } = mount(() => <PromptInput maxFiles={m as number} defaultFiles={[att("a.txt"), att("b.txt")]} />); return attach(c).disabled; };
    expect(attachDisabled(NaN)).toBe(false);
    expect(attachDisabled(Infinity)).toBe(false);
    expect(attachDisabled("2" as never)).toBe(false);
    expect(attachDisabled(-1)).toBe(true);
    expect(attachDisabled(2.9)).toBe(true); // rounds to 2, already full
    expect(attachDisabled(3)).toBe(false);
  });

  // The width part was found with Bombadil (prompt_textarea_fits_its_text in tests/bombadil/ai/prompt-input.spec.ts):
  // narrowing the window rewrapped the text but the field kept its height, hiding the last lines.
  it("value and files are controlled: the parent's text and files (a page-wide drop) show and are sent, then reported as \"\" and []; the field fits its text up to 200px, again when its width changes; a list already over maxFiles takes no more", async () => {
    const observers: ResizeObserverCallback[] = [];
    vi.stubGlobal("ResizeObserver", class { constructor(cb: ResizeObserverCallback) { observers.push(cb); } observe() {} disconnect() {} });
    try {
      const [v, setV] = createSignal("");
      const [fs, setFs] = createSignal<PromptInputAttachment[]>([att("a.txt"), att("b.txt")]);
      const onSubmit = vi.fn(), onFilesRejected = vi.fn();
      const { container, user, settle } = mount(() => (
        <PromptInput value={v()} onValueChange={setV} files={fs()} onFilesChange={setFs} maxFiles={1} onFilesRejected={onFilesRejected} onSubmit={onSubmit} />
      ));
      const t = ta(container);
      let width = 600, h = 80;
      Object.defineProperty(t, "clientWidth", { configurable: true, get: () => width });
      Object.defineProperty(t, "scrollHeight", { configurable: true, get: () => h });
      const c = file("c.txt"), d = file("d.txt");
      drop(container, [c, d]);
      expect(onFilesRejected).toHaveBeenCalledWith([c, d], "max-files");
      setFs([att("dropped.png")]);
      setV("line\nline\nline");
      await settle();
      expect(chips(container)).toEqual(["dropped.png"]);
      expect(t.value).toBe("line\nline\nline");
      expect(t.style.height).toBe("80px");
      h = 500;
      setV("from outside");
      await settle();
      expect(t.style.height).toBe("200px");
      h = 60;
      await user.type(t, "!");
      await settle();
      expect(v()).toBe("from outside!");
      expect(t.style.height).toBe("60px");
      width = 390;
      h = 120;
      for (const cb of observers) cb([], {} as ResizeObserver);
      await new Promise((r) => requestAnimationFrame(r));
      expect(t.style.height).toBe("120px");
      await user.keyboard("{Enter}");
      await settle();
      expect(onSubmit).toHaveBeenCalledWith({ text: "from outside!", attachments: [att("dropped.png")] });
      expect(v()).toBe("");
      expect(fs()).toEqual([]);
      expect(t.value).toBe("");
      expect(chips(container)).toEqual([]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  describe("async onSubmit", () => {
    it("while the send is pending the draft is kept and locked (aria-busy form, read-only field, Attach and Remove disabled, Send loading but focusable, no second send); it is cleared when the send resolves", async () => {
      const d = deferred();
      const onSubmit = vi.fn(() => d.promise);
      const { container, user, settle } = mount(() => <PromptInput onSubmit={onSubmit} />);
      const form = container.querySelector("form")!;
      await user.upload(picker(container), [file("a.txt")]);
      await user.type(ta(container), "hello{Enter}");
      await settle();
      expect(ta(container).value).toBe("hello");
      expect(files(container)).toBe(1);
      expect(form.getAttribute("aria-busy")).toBe("true");
      expect(send(container).getAttribute("aria-disabled")).toBe("true");
      expect(send(container).getAttribute("aria-busy")).toBe("true");
      expect(ta(container).readOnly).toBe(true);
      expect(attach(container).disabled).toBe(true);
      expect(remove(container, "a.txt").disabled).toBe(true);
      await user.keyboard("{Enter}");
      form.requestSubmit();
      await user.type(ta(container), "{Backspace}");
      await settle();
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(ta(container).value).toBe("hello");
      expect(files(container)).toBe(1);
      d.resolve();
      await settle();
      expect(ta(container).value).toBe("");
      expect(files(container)).toBe(0);
      expect(send(container).hasAttribute("aria-busy")).toBe(false);
      expect(form.hasAttribute("aria-busy")).toBe(false);
      expect(ta(container).readOnly).toBe(false);
      expect(attach(container).disabled).toBe(false);
    });

    it("a failed send keeps the draft and goes to onSubmitError, also from submit(handler); while an attachments-only send is pending, Backspace and drops leave the files alone", async () => {
      let d = deferred();
      const onSubmitError = vi.fn();
      let api!: PromptInputActionsApi;
      const { container, user, settle } = mount(() => (
        <PromptInput onSubmit={() => d.promise} onSubmitError={onSubmitError} actions={(a) => { api = a; return null; }} />
      ));
      const sent = (text: string) => ({ text, attachments: [expect.objectContaining({ name: "a.txt" })] });
      await user.upload(picker(container), [file("a.txt")]);
      await user.click(send(container));
      await settle();
      ta(container).focus();
      await user.keyboard("{Backspace}");
      drop(container, [file("b.txt")]);
      await settle();
      expect(files(container)).toBe(1);
      const offline = new Error("offline");
      d.reject(offline);
      await settle();
      expect(onSubmitError).toHaveBeenLastCalledWith(offline, sent(""));
      expect(files(container)).toBe(1);
      d = deferred();
      await user.type(ta(container), "hello{Enter}");
      await settle();
      const err = new Error("still offline");
      d.reject(err);
      await settle();
      expect(onSubmitError).toHaveBeenLastCalledWith(err, sent("hello"));
      expect(ta(container).value).toBe("hello");
      expect(files(container)).toBe(1);
      expect(send(container).disabled).toBe(false);
      expect(ta(container).readOnly).toBe(false);
      const nope = new Error("nope");
      await expect(api.submit(() => Promise.reject(nope))).resolves.toBeUndefined();
      expect(onSubmitError).toHaveBeenLastCalledWith(nope, sent("hello"));
      expect(onSubmitError).toHaveBeenCalledTimes(3);
    });

    it("without onSubmitError a failed send is re-thrown, not swallowed, and submit(handler) rejects with the handler's error; the draft is kept", async () => {
      const err = new Error("boom"), nope = new Error("nope");
      const seen: unknown[] = [];
      const onRejection = (e: unknown) => { seen.push(e); };
      process.on("unhandledRejection", onRejection);
      try {
        let api!: PromptInputActionsApi;
        const { container, user, settle } = mount(() => <PromptInput onSubmit={() => Promise.reject(err)} actions={(a) => { api = a; return null; }} />);
        await user.type(ta(container), "hello{Enter}");
        await settle();
        await new Promise((r) => setTimeout(r, 10));
        expect(seen).toEqual([err]);
        expect(ta(container).value).toBe("hello");
        await expect(api.submit(() => Promise.reject(nope))).rejects.toBe(nope);
        await settle();
        expect(ta(container).value).toBe("hello");
      } finally {
        process.off("unhandledRejection", onRejection);
      }
    });
  });

  it("a function actions gets submit() and canSend(): a second send action sends the draft through its own handler while streaming (not onSubmit or onStop); submit() without a handler uses onSubmit and resolves once the send settles; it does nothing while canSend() is false", async () => {
    let resolve!: () => void;
    const interrupt = vi.fn(() => new Promise<void>((r) => { resolve = r; }));
    const onSubmit = vi.fn(() => Promise.resolve()), onStop = vi.fn();
    let api!: PromptInputActionsApi;
    const { container, user, settle } = mount(() => (
      <PromptInput status="streaming" onSubmit={onSubmit} onStop={onStop}
        actions={(a) => { api = a; return <button type="button" disabled={!a.canSend()} onClick={() => a.submit(interrupt)}>Interrupt and send</button>; }} />
    ));
    const interruptButton = () => byText(container, "Interrupt and send");
    expect(interruptButton().disabled).toBe(true);
    expect(interruptButton().nextElementSibling).toBe(send(container));
    await api.submit(interrupt);
    expect(interrupt).not.toHaveBeenCalled();
    await user.upload(picker(container), [file("a.txt")]);
    await user.type(ta(container), "change of plan");
    await settle();
    expect(interruptButton().disabled).toBe(false);
    await user.click(interruptButton());
    await settle();
    expect(interrupt).toHaveBeenCalledWith({ text: "change of plan", attachments: [expect.objectContaining({ name: "a.txt" })] });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onStop).not.toHaveBeenCalled();
    expect(interruptButton().disabled).toBe(true);
    expect(ta(container).value).toBe("change of plan");
    resolve();
    await settle();
    expect(ta(container).value).toBe("");
    expect(container.querySelector(".ds-pi__file")).toBeNull();
    await user.type(ta(container), "hi");
    await settle();
    await api.submit();
    expect(onSubmit).toHaveBeenCalledWith({ text: "hi", attachments: [] });
    await settle();
    expect(ta(container).value).toBe("");
  });
});
