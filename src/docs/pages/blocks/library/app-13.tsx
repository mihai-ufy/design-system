import { For, Show, createSignal } from "solid-js";
import {
  Badge, Button, Card, CollapseGroup, DirectionProvider, QueueSection, SourcesList, Stack, SubagentTool,
  SuggestionList, Tabs, TestRow, TestSummary, Text, ToolStatus, useDirection, type Direction,
  type QueueItemData, type TestCase, type TestSuite,
} from "../../../../../packages/core/src/index";
import { Icon, IconProvider, useIconSet } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Launch console", category: "Application", description: "A bilingual launch handoff: one direction switch mirrors the whole console, an icon override restyles a subtree, and the agent's queue, sources and test results stay one click away.", height: 1640 };

const NOTES = [
  {
    value: "notes", title: "Launch notes",
    content: <Text size="sm">The console opens in English (LTR) by default. Switching direction re-renders the same content with the rail, tabs and suggestions mirrored — no per-component flags.</Text>,
  },
  {
    value: "limits", title: "Known limits",
    content: <Text size="sm">Arabic copy is a placeholder translation: layout and direction are real, wording is not. Numbers and dates keep their own order inside the text.</Text>,
  },
  {
    value: "rollback", title: "Rollback plan",
    content: <Text size="sm">Revert the launch flag, then restore the previous build from the last green run. The queue below keeps the steps that have not run yet.</Text>,
  },
];

const INITIAL_QUEUE: QueueItemData[] = [
  { id: "announce", title: "Announce the launch", description: "Post the changelog in both languages.", attachments: [{ name: "announcement.md" }] },
  { id: "monitor", title: "Watch error rates for an hour", description: "Escalate above 1% on the launch page." },
  { id: "backup", title: "Snapshot the previous build", completed: true, attachments: [{ name: "build-6.0.1" }] },
];

const SUITES: TestSuite[] = [
  {
    name: "Launch page",
    tests: [
      { name: "Renders in LTR and RTL", status: "passed", duration: 812 },
      { name: "Direction switch mirrors the tabs", status: "passed", duration: 640 },
      { name: "Announcement copy present", status: "failed", duration: 1180, error: "Arabic announcement is still the English placeholder.", stack: "at render (launch.test.tsx:42)\n    at run (launch.test.tsx:18)" },
    ],
  },
  {
    name: "Handoff queue",
    tests: [
      { name: "Completed steps stay completed", status: "passed", duration: 230 },
      { name: "Removing a step keeps focus on the next one", status: "skipped" },
    ],
  },
];

const ALL_TESTS: TestCase[] = SUITES.flatMap((s) => s.tests);

/** Reads the nearest DirectionProvider, so the label follows the switch instead of restating it. */
function DirectionReadout() {
  const direction = useDirection();
  return (
    <Text size="sm" color="muted">
      Direction: {direction()} — the row, the tabs and the suggestions below follow it.
    </Text>
  );
}

/** Reads the active icon set, so the override row names what it actually drew with. */
function IconSetReadout() {
  const set = useIconSet();
  return <Text size="sm" color="muted">Active set: {set().name} (only the star glyph is overridden).</Text>;
}

export default function App13() {
  const [direction, setDirection] = createSignal<Direction>("ltr");
  const [queue, setQueue] = createSignal<QueueItemData[]>(INITIAL_QUEUE);
  const [notice, setNotice] = createSignal("");
  const [openSections, setOpenSections] = createSignal<string[]>(["notes"]);

  const toggleQueue = (id: string, completed: boolean) => {
    setQueue((all) => all.map((item) => (item.id === id ? { ...item, completed } : item)));
    setNotice(completed ? `Done: ${queue().find((item) => item.id === id)?.title ?? id}` : `Back in the queue: ${queue().find((item) => item.id === id)?.title ?? id}`);
  };
  const removeQueue = (id: string) => {
    setQueue((all) => all.filter((item) => item.id !== id));
    setNotice(`Removed from the queue: ${id}`);
  };
  const pending = () => queue().filter((item) => !item.completed);
  const done = () => queue().filter((item) => item.completed);

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
          <div style={{ "min-width": 0 }}>
            <Text weight="semibold" as="h3">Launch console</Text>
            <Text size="sm" color="muted">One console, two directions — the switch below changes the whole subtree, not one widget.</Text>
          </div>
          <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
            <Button variant={direction() === "ltr" ? "primary" : "secondary"} aria-pressed={direction() === "ltr" ? "true" : "false"} onClick={() => { setDirection("ltr"); setNotice("Direction: left to right."); }}>LTR</Button>
            <Button variant={direction() === "rtl" ? "primary" : "secondary"} aria-pressed={direction() === "rtl" ? "true" : "false"} onClick={() => { setDirection("rtl"); setNotice("Direction: right to left."); }}>RTL</Button>
          </Stack>
        </Stack>

        <DirectionProvider direction={direction()} lang={direction() === "rtl" ? "ar" : "en"}>
          <Card>
            <Stack gap={3} style={{ "min-width": 0 }}>
              <DirectionReadout />
              <Stack direction="row" justify="between" align="center" wrap style={{ "min-width": 0 }}>
                <Badge>Start</Badge>
                <Text size="sm" color="muted">The rail starts on the inline-start side…</Text>
                <Badge tone="info">End</Badge>
              </Stack>
              <Tabs aria-label="Launch sections" defaultValue="overview" items={[
                { value: "overview", label: "Overview", content: <Text size="sm">Launch is green except the Arabic announcement. Direction mirrors arrow keys here, too.</Text> },
                { value: "checklist", label: "Checklist", content: <Text size="sm">Three notes, one queue, one test run — all below this card.</Text> },
                { value: "sources", label: "Sources", content: <Text size="sm">The sources list under the queue links the policy and the release notes.</Text> },
              ]} />
              <SuggestionList label="Ask the console" onSelect={(s) => setNotice(`Question queued: ${s}`)}
                items={["Is the Arabic announcement ready?", "What is the rollback plan?", "Which tests are still failing?"]} />
            </Stack>
          </Card>
        </DirectionProvider>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Launch notes</Text>
          <CollapseGroup items={NOTES} type="multiple" defaultValue={["notes"]}
            onChange={(value) => { setOpenSections(value); setNotice(`${value.length} note section${value.length === 1 ? "" : "s"} open.`); }} />
          <Text size="sm" color="muted">Open: {openSections().join(", ") || "none"} — arrow keys move between the headers.</Text>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Icons in this console</Text>
          <Card>
            <Stack gap={3} style={{ "min-width": 0 }}>
              <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
                <Icon name="check" size="md" label="Default check" />
                <Icon name="star" size="md" label="Default star" />
                <Text size="sm">Default set, inherited from the app.</Text>
              </Stack>
              <IconProvider icons={{ star: '<path d="M12 2 22 12 12 22 2 12Z" fill="currentColor"/>' }}>
                <Stack gap={2} style={{ "min-width": 0 }}>
                  <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
                    <Icon name="check" size="md" label="Overridden subtree check" />
                    <Icon name="star" size="md" label="Overridden star" />
                    <Text size="sm">Inside the override: only the star changed, the check is untouched.</Text>
                  </Stack>
                  <IconSetReadout />
                </Stack>
              </IconProvider>
            </Stack>
          </Card>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Handoff queue</Text>
          <QueueSection label="Queued" tone="info" items={pending()} onToggle={toggleQueue} onRemove={removeQueue} />
          <QueueSection label="Completed" tone="success" items={done()} onToggle={toggleQueue} onRemove={removeQueue} />
        </Stack>

        <SourcesList defaultOpen sources={[
          { title: "Retention policy v4", href: "https://policy.example/retention-v4" },
          { title: "Release notes 6.0", href: "https://release.example/6.0" },
          { title: "Launch runbook", href: "https://runbook.example/launch" },
        ]} />

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Test results</Text>
          <TestSummary suites={SUITES} />
          <ul style={{ margin: 0, padding: 0, "list-style": "none", "box-sizing": "border-box" }}>
            <For each={ALL_TESTS}>{(test) => <TestRow test={test} onSelect={() => setNotice(`Selected test: ${test.name}`)} />}</For>
          </ul>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Agent tool calls</Text>
          <Stack direction="row" align="center" wrap style={{ "min-width": 0 }}>
            <Text size="sm">Copy step:</Text>
            <ToolStatus state="output-available" />
            <Text size="sm">Publish step:</Text>
            <ToolStatus state="approval-requested" />
          </Stack>
          <SubagentTool tool={{
            id: "translate-announcement",
            name: "translate_announcement",
            status: "error",
            input: { locale: "ar", source: "announcement.md" },
            error: "No Arabic translation was provided; the English placeholder was kept.",
          }} />
        </Stack>

        <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, color: "var(--ds-text)" }}>{n()}</p>}</Show>
        <Text size="sm" color="muted">Direction, icons, queue, sources and results share one handoff: flip the direction and the card above mirrors, override one glyph and the rest of the console keeps its set.</Text>
      </Stack>
    </div>
  );
}
