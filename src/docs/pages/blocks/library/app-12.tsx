import { For, Show, createSignal } from "solid-js";
import {
  AiContextContent, Badge, Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator, Button, ButtonGroup, ButtonGroupSeparator, Card, ChainOfThought,
  ChainOfThoughtSearchResults, ChainOfThoughtStep, ChatInput, createCopy, InlineCitation,
  InlineCitationCard, InlineCitationSource, InlineCitationText, InputGroup, InputGroupAddon,
  InputGroupButton, InputGroupTextarea, InputGroupText, List, ListDivider, ListItem, ListItemIcon,
  ListItemText, ListSubheader, Message, MessageAction, MessageActions, MessageBranch, MessageContent,
  Separator, Stack, Table, TableBody, TableCell, TableFooter, TableHead, TableHeaderCell, TableRow,
  Text, type CitationSource,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Source review", category: "Application", description: "A reviewer checks an assistant's answer about the retention change before it is published: branchable answer, inline citations, an evidence table with totals, a pre-publish checklist and a reviewer note.", height: 1420 };

const SOURCES: CitationSource[] = [
  { title: "Retention policy v4", url: "https://policy.example/retention-v4", description: "Drafts created before 1 January keep the old 12-month retention; drafts created from 1 January move to 6 months.", meta: "Policy library · Updated 2026-12-15" },
  { title: "Release notes 4.2", url: "https://release.example/4.2", description: "The retention change shipped in 4.2 and applies at creation time, not at edit time.", meta: "Release notes · 2026-12-12" },
  { title: "Support handbook", url: "https://support.example/retention", description: "Agents should tell users to export drafts before 1 January if they need longer retention.", meta: "Support handbook · Updated 2026-11-30" },
];

const VERSIONS = [
  "No — the change applies at creation, so drafts already written keep 12 months. Drafts created from 1 January get 6 months.",
  "Not exactly. The cut-over is by creation date, not by last edit: a draft written in December and edited in February still keeps 12 months, while a draft created on 1 January is already on the 6-month rule.",
];

const CHECKS = [
  { icon: "check", title: "Dates match the policy", detail: "1 January cut-over, checked against Retention policy v4." },
  { icon: "external-link", title: "Every citation opens its source", detail: "All three sources resolve; the handbook one is the oldest." },
  { icon: "file-text", title: "Drafts, not edits", detail: "Creation date decides — the answer says so in both versions." },
] as const;

export default function App12() {
  const [version, setVersion] = createSignal(0);
  const [helpful, setHelpful] = createSignal(false);
  const [copied, copyText] = createCopy();
  const [note, setNote] = createSignal("");
  const [savedNote, setSavedNote] = createSignal("");
  const [noteError, setNoteError] = createSignal(false);
  const [decision, setDecision] = createSignal<"pending" | "approved" | "changes">("pending");
  const [followups, setFollowups] = createSignal<string[]>([]);
  const [notice, setNotice] = createSignal("");

  const copyVersion = () => copyText(VERSIONS[version()]);
  const saveNote = () => {
    if (note().trim().length < 10) {
      setNoteError(true);
      setNotice("Write at least 10 characters so the note says something.");
      return;
    }
    setNoteError(false);
    setSavedNote(note().trim());
    setNotice("Reviewer note saved — only reviewers see it.");
  };

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Breadcrumb aria-label="Source review">
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink onClick={() => setNotice("Home is outside this review.")}>Home</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink onClick={() => setNotice("Research is outside this review.")}>Research</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Source review</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <Stack direction="row" justify="between" align="start" wrap style={{ "min-width": 0 }}>
          <div style={{ "min-width": 0 }}>
            <Text weight="semibold" as="h3">Source review</Text>
            <Text size="sm" color="muted">Does the new retention policy apply to drafts created before 1 January?</Text>
          </div>
          <Show when={decision() !== "pending"} fallback={<Badge tone="warning" size="sm">Awaiting review</Badge>}>
            <Badge tone={decision() === "approved" ? "success" : "danger"} size="sm">
              {decision() === "approved" ? "Approved" : "Changes requested"}
            </Badge>
          </Show>
        </Stack>

        <Message from="assistant" name="Assistant" showAvatar>
          <MessageContent>
            <p style={{ margin: "0 0 var(--ds-space-2)" }}>
              <InlineCitation>
                <InlineCitationText>Retention is decided by when a draft is created</InlineCitationText>
                <InlineCitationCard sources={[SOURCES[0], SOURCES[1]]} />
              </InlineCitation>
              {" — so "}
              <InlineCitation>
                <InlineCitationText>drafts written before 1 January keep 12 months</InlineCitationText>
                <InlineCitationCard sources={[SOURCES[2]]} />
              </InlineCitation>
              {". "}
              {VERSIONS[version()]}
            </p>
            <ChainOfThought title="How this answer was built" defaultOpen>
              <ChainOfThoughtStep label="Search the policy library" status="complete"
                description="Three sources matched “retention” and “draft”.">
                <ChainOfThoughtSearchResults results={["Policy library", "Release notes", "Support handbook"]} />
              </ChainOfThoughtStep>
              <ChainOfThoughtStep label="Check the dates" status="complete"
                description="The handbook entry is older than the policy, so it was quoted, not trusted." />
              <ChainOfThoughtStep label="Draft the answer" status="active"
                description="Two wordings kept: one short, one spelling out the creation-date rule." />
            </ChainOfThought>
          </MessageContent>
          <MessageActions label="Answer actions">
            <MessageBranch count={VERSIONS.length} index={version()} onIndexChange={setVersion} />
            <MessageAction label={copied() ? "Copied" : "Copy"} onClick={copyVersion}>
              <Icon name="copy" size="xs" />
            </MessageAction>
            <MessageAction label="Helpful" pressed={helpful()} onClick={() => setHelpful(!helpful())}>
              <Icon name="thumbs-up" size="xs" />
            </MessageAction>
            <MessageAction label="Regenerate" onClick={() => setVersion((version() + 1) % VERSIONS.length)}>
              <Icon name="refresh-cw" size="xs" />
            </MessageAction>
          </MessageActions>
        </Message>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Sources checked</Text>
          <For each={SOURCES}>{(s) => <InlineCitationSource {...s} />}</For>
        </Stack>

        <Table caption="Evidence by source" wrap>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Source</TableHeaderCell>
              <TableHeaderCell>Claim</TableHeaderCell>
              <TableHeaderCell align="end">Status</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Retention policy v4</TableCell>
              <TableCell>Before 1 January: 12 months</TableCell>
              <TableCell align="end"><Badge tone="success" size="sm">Confirmed</Badge></TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Release notes 4.2</TableCell>
              <TableCell>Applies at creation, not at edit</TableCell>
              <TableCell align="end"><Badge tone="success" size="sm">Confirmed</Badge></TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Support handbook</TableCell>
              <TableCell>Export drafts before 1 January</TableCell>
              <TableCell align="end"><Badge tone="warning" size="sm">Needs a second look</Badge></TableCell>
            </TableRow>
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>3 sources checked</TableCell>
              <TableCell>2 confirmed, 1 older than the policy</TableCell>
              <TableCell align="end">2 / 3</TableCell>
            </TableRow>
          </TableFooter>
        </Table>

        <List>
          <ListSubheader>Pre-publish checks</ListSubheader>
          <For each={CHECKS}>{(c) => (
            <>
              <ListItem>
                <ListItemIcon><Icon name={c.icon} size="sm" /></ListItemIcon>
                <ListItemText primary={c.title} secondary={c.detail} />
              </ListItem>
              <ListDivider variant="inset" />
            </>
          )}</For>
        </List>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Reviewer note</Text>
          <InputGroup aria-label="Reviewer note">
            <InputGroupAddon align="start"><InputGroupText>Reviewer</InputGroupText></InputGroupAddon>
            <InputGroupTextarea id="app-12-note" aria-label="Reviewer note" placeholder="e.g. Ask the handbook owner to refresh the export advice before publishing"
              value={note()} maxlength={240}
              onInput={(e) => { setNote(e.currentTarget.value); setNoteError(false); }} />
            <InputGroupAddon align="end">
              <InputGroupText>{note().length}/240</InputGroupText>
              <InputGroupButton onClick={saveNote}>Save note</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <Show when={noteError()}>
            <Text size="sm" color="danger">Write at least 10 characters so the note says something.</Text>
          </Show>
          <Show when={savedNote()}>
            <Text size="sm">Saved: {savedNote()}</Text>
          </Show>
        </Stack>

        <Stack gap={3} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Context window</Text>
          <Card>
            <AiContextContent usedTokens={41200} maxTokens={128000}
              usage={{ input: 31000, output: 4200, reasoning: 3800, cached: 6200 }}
              pricing={{ input: 3, output: 12 }} modelId="assistant-4" />
          </Card>
        </Stack>

        <Stack gap={2} style={{ "min-width": 0 }}>
          <Text weight="semibold" as="h4">Follow-up</Text>
          <ChatInput label="Follow-up question" placeholder="Ask a follow-up about the sources…"
            onSend={(text) => { setFollowups((all) => [...all, text]); setNotice(`Follow-up queued: ${text}`); }} />
          <For each={followups()}>{(f) => <Text size="sm" color="muted">Queued: {f}</Text>}</For>
        </Stack>

        <Separator />

        <ButtonGroup label="Decision">
          <Button variant="secondary" onClick={() => { setDecision("changes"); setNotice("Changes requested — the answer goes back for another version."); }}>Request changes</Button>
          <ButtonGroupSeparator />
          <Button onClick={() => { setDecision("approved"); setNotice("Approved — the answer can be published."); }}>Approve and publish</Button>
        </ButtonGroup>

        <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, color: "var(--ds-text)" }}>{n()}</p>}</Show>
        <Text size="sm" color="muted">The answer, its sources, the evidence table and the decision share one review: change the version and the copy action follows, save a note and only reviewers see it.</Text>
      </Stack>
    </div>
  );
}
