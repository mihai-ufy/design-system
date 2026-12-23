import { For, Show, createMemo, createSignal } from "solid-js";
import {
  Book, Browser, Button, ContextMenu, Description, ErrorMessage, Label, Menubar, MenubarCheckboxItem,
  MenubarContent, MenubarItem, MenubarLabel, MenubarMenu, MenubarRadioGroup, MenubarRadioItem, MenubarSeparator,
  MenubarShortcut, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger, Phone, Separator, Stack,
  Text, ThemeSwitcher, ThemeToggle, Toaster, toast, type MenuEntry,
} from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Reading desk", category: "Application", description: "A book in progress: a menubar edits the selected draft, a browser and a phone preview the same chapter, and a right-click menu works the draft list.", height: 1080 };

interface Draft { id: number; title: string; chapter: string; words: number }
type Density = "comfortable" | "compact";

const INITIAL: Draft[] = [
  { id: 1, title: "The Harbour Light", chapter: "Chapter 1 — First light", words: 1820 },
  { id: 2, title: "The Harbour Light", chapter: "Chapter 2 — The tide table", words: 2140 },
  { id: 3, title: "The Harbour Light", chapter: "Chapter 3 — Storm season", words: 960 },
];
const BODY = "The keeper checked the tide table twice before the bell, the way her grandfather had taught her: once for the water, once for what the water would bring in. By dawn the harbour was already arguing about the weather, and the light, as always, kept its own counsel.";

export default function App11() {
  const [drafts, setDrafts] = createSignal<Draft[]>(INITIAL);
  const [selectedId, setSelectedId] = createSignal(1);
  const [showBookmarks, setShowBookmarks] = createSignal(true);
  const [density, setDensity] = createSignal<Density>("comfortable");
  const [note, setNote] = createSignal("");
  const [noteError, setNoteError] = createSignal(false);
  const [savedNote, setSavedNote] = createSignal("");
  const [published, setPublished] = createSignal(false);
  const [notice, setNotice] = createSignal("");

  const selected = createMemo(() => drafts().find((d) => d.id === selectedId()) ?? drafts()[0]);
  const bodyStyle = () => density() === "compact"
    ? { padding: "var(--ds-space-4)", "font-size": "13px", "line-height": "1.5" }
    : { padding: "var(--ds-space-6)", "font-size": "15px", "line-height": "1.7" };

  const say = (text: string) => setNotice(text);
  const addDraft = () => {
    const id = Math.max(0, ...drafts().map((d) => d.id)) + 1;
    setDrafts((all) => [...all, { id, title: "Untitled draft", chapter: `Draft ${id} — untitled`, words: 0 }]);
    setSelectedId(id);
    toast.success({ title: "Draft created", description: `Draft ${id} is selected.` });
    say(`Draft ${id} created and selected.`);
  };
  const renameSelected = () => {
    setDrafts((all) => all.map((d) => d.id === selectedId() && !d.chapter.includes("(revised)")
      ? { ...d, chapter: `${d.chapter} (revised)` } : d));
    toast.show({ title: "Draft renamed", description: selected().chapter });
    say(`${selected().chapter} renamed.`);
  };
  const duplicateSelected = () => {
    const src = selected();
    const id = Math.max(0, ...drafts().map((d) => d.id)) + 1;
    setDrafts((all) => [...all, { ...src, id, chapter: `${src.chapter} — copy` }]);
    setSelectedId(id);
    toast.success({ title: "Draft duplicated", description: `${src.chapter} — copy` });
    say(`${src.chapter} duplicated.`);
  };
  const deleteSelected = () => {
    if (drafts().length <= 1) return;
    const name = selected().chapter;
    setDrafts((all) => all.filter((d) => d.id !== selectedId()));
    setSelectedId(drafts().find((d) => d.id !== selectedId())?.id ?? 1);
    toast.error({ title: "Draft deleted", description: name });
    say(`${name} deleted.`);
  };
  const publish = () => {
    setPublished(true);
    toast.success({ title: "Published", description: `${selected().chapter} is live.` });
    say(`${selected().chapter} published.`);
  };
  const saveNote = () => {
    if (note().trim().length < 10) {
      setNoteError(true);
      toast.error({ title: "Note not saved", description: "Write at least 10 characters first." });
      return;
    }
    setNoteError(false);
    setSavedNote(note().trim());
    toast.success({ title: "Note saved", description: "Only editors can see it." });
    say("Editor's note saved.");
  };

  const draftMenu: MenuEntry[] = [
    { label: "Rename selected draft", onSelect: renameSelected },
    { label: "Duplicate selected draft", onSelect: duplicateSelected },
    { type: "separator" },
    { label: "Delete selected draft", danger: true, disabled: drafts().length <= 1, onSelect: deleteSelected },
  ];

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Toaster />
      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
          <div style={{ "min-width": 0 }}>
            <Text weight="semibold" as="h3">Reading desk</Text>
            <Text size="sm" color="muted">One draft, three views: the cover, the browser and the phone.</Text>
          </div>
          <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
            <ThemeSwitcher defaultValue="system" onChange={(t) => say(`Theme set to ${t}.`)} />
            <ThemeToggle aria-label="Switch theme" />
          </Stack>
        </Stack>

        <Menubar aria-label="Reading desk">
          <MenubarMenu value="file">
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={addDraft}>New draft <MenubarShortcut>Ctrl+N</MenubarShortcut></MenubarItem>
              <MenubarItem onSelect={publish}>Publish chapter <MenubarShortcut>Ctrl+S</MenubarShortcut></MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={() => say("The desk only keeps drafts written here.")}>Open file…</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="edit">
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={renameSelected}>Rename selected draft</MenubarItem>
              <MenubarItem onSelect={duplicateSelected}>Duplicate selected draft</MenubarItem>
              <MenubarSeparator />
              <MenubarItem danger disabled={drafts().length <= 1} onSelect={deleteSelected}>Delete selected draft</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu value="view">
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem checked={showBookmarks()} onChange={setShowBookmarks}>Show bookmarks</MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarLabel>Density</MenubarLabel>
              <MenubarRadioGroup value={density()} onChange={(v) => setDensity(v as Density)}>
                <MenubarRadioItem value="comfortable">Comfortable</MenubarRadioItem>
                <MenubarRadioItem value="compact">Compact</MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSeparator />
              <MenubarSub>
                <MenubarSubTrigger>Share</MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onSelect={() => { toast.show({ title: "Link emailed", description: selected().chapter }); say("Share link emailed."); }}>Email link</MenubarItem>
                  <MenubarItem onSelect={() => { toast.success({ title: "Link copied", description: `harbourlight.example/read/${selectedId()}` }); say("Share link copied."); }}>Copy link</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        <Show when={showBookmarks()}>
          <Stack direction="row" wrap style={{ "min-width": 0 }}>
            <For each={drafts()}>{(d) => (
              <Button size="sm" variant={d.id === selectedId() ? "primary" : "secondary"} onClick={() => setSelectedId(d.id)}>
                {d.chapter}
              </Button>
            )}</For>
          </Stack>
        </Show>

        <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "var(--ds-space-4)", "align-items": "start" }}>
          <Stack gap={3} style={{ "min-width": 0 }}>
            <div style={{ display: "flex", gap: "var(--ds-space-4)", "align-items": "flex-start", "flex-wrap": "wrap" }}>
              <Book title={selected().title} subtitle={selected().chapter} color="#2456a6" width={160} role="figure" aria-label={`${selected().title}, ${selected().chapter}`} />
              <div style={{ "min-width": "180px", flex: 1 }}>
                <Text weight="semibold">{selected().chapter}</Text>
                <Text size="sm" color="muted">{selected().words} words · {drafts().length} drafts</Text>
                <Show when={published()} fallback={<Text size="sm" color="muted">Not published yet.</Text>}>
                  <Text size="sm">Published — readers can open this chapter.</Text>
                </Show>
              </div>
            </div>

            <ContextMenu items={draftMenu}>
              <Stack gap={2} style={{ "min-width": 0 }}>
                <Text weight="semibold" as="h4">Drafts — right-click for actions</Text>
                <For each={drafts()}>{(d) => (
                  <Button size="sm" variant={d.id === selectedId() ? "primary" : "secondary"} onClick={() => setSelectedId(d.id)}>
                    {d.chapter} · {d.words} words
                  </Button>
                )}</For>
              </Stack>
            </ContextMenu>

            <Description title="Editor's note" hint="Only editors see this note. It never reaches the browser or phone preview.">
              <Text size="sm">{savedNote() || "No note saved yet. Write one below and save it."}</Text>
            </Description>

            <Stack gap={2} style={{ "min-width": 0 }}>
              <Label for="app-11-note" required>Chapter note</Label>
              <input class="ds-input" id="app-11-note" type="text" placeholder="e.g. Hold the tide-table scene for the audio edition"
                value={note()} onInput={(e) => { setNote(e.currentTarget.value); setNoteError(false); }}
                aria-invalid={noteError() ? "true" : undefined}
                aria-describedby={noteError() ? "app-11-note-error" : undefined} />
              <Show when={noteError()}>
                <ErrorMessage id="app-11-note-error">Write at least 10 characters so the note says something.</ErrorMessage>
              </Show>
              <div>
                <Button size="sm" onClick={saveNote}>Save note</Button>
              </div>
            </Stack>
          </Stack>

          <Stack gap={3} style={{ "min-width": 0 }}>
            <Browser url={`harbourlight.example/read/${selectedId()}`} role="figure" aria-label="Desktop preview of the selected chapter">
              <div style={bodyStyle()}>
                <Text weight="semibold" as="h4">{selected().chapter}</Text>
                <Text size="sm">{BODY}</Text>
                <Text size="sm" color="muted">Density: {density()} · {selected().words} words</Text>
              </div>
            </Browser>
            <div style={{ display: "flex", "justify-content": "center" }}>
              <Phone width={240} role="figure" aria-label="Phone preview of the selected chapter">
                <div style={{ padding: "var(--ds-space-4)" }}>
                  <Text weight="semibold" as="h4">{selected().chapter}</Text>
                  <Text size="sm">{BODY.slice(0, 120)}…</Text>
                  <Button size="sm" onClick={() => { toast.show({ title: "Continuing", description: selected().chapter }); say("Continuing in the phone preview."); }}>Continue reading</Button>
                </div>
              </Phone>
            </div>
          </Stack>
        </div>

        <Separator />
        <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, color: "var(--ds-text)" }}>{n()}</p>}</Show>
        <Text size="sm" color="muted">The menubar, the draft list and the previews share one selected draft — pick a chapter anywhere and all three views follow.</Text>
      </Stack>
    </div>
  );
}
