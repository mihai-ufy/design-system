import { For, Show, createMemo, createSignal } from "solid-js";
import {
  Avatar, Badge, BottomNavigation, Button, Card, CardMedia, Chip, EmptyState, IconButton,
  List, ListDivider, ListItem, ListItemAvatar, ListItemText, ListSubheader, Masonry, Paper,
  Rating, SpeedDial, Text, Timeline, TimelineContent, TimelineConnector, TimelineDot,
  TimelineItem, TimelineOppositeContent, TimelineSeparator, Toolbar,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Photo journal app shell", category: "Application", description: "Phone-width journal: toolbar, filterable masonry feed with CardMedia, saved list, activity timeline and a speed dial for new entries.", height: 760 };

type Tag = "travel" | "food" | "city";
type Tab = "feed" | "saved" | "activity" | "profile";
type Post = { id: number; title: string; place: string; tag: Tag; height: number };

const posts: Post[] = [
  { id: 1, title: "Harbour at first light", place: "Lisbon, Portugal", tag: "travel", height: 190 },
  { id: 2, title: "Pastel de nata, still warm", place: "Lisbon, Portugal", tag: "food", height: 140 },
  { id: 3, title: "Tram 28 at dusk", place: "Lisbon, Portugal", tag: "city", height: 220 },
  { id: 4, title: "Alfama lanes", place: "Lisbon, Portugal", tag: "travel", height: 160 },
  { id: 5, title: "Seafood cataplana", place: "Porto, Portugal", tag: "food", height: 200 },
  { id: 6, title: "Ribeira waterfront", place: "Porto, Portugal", tag: "city", height: 150 },
];

const filters = [
  { value: "all" as const, label: "All" },
  { value: "travel" as const, label: "Travel" },
  { value: "food" as const, label: "Food" },
  { value: "city" as const, label: "City" },
];

const activity = [
  { date: "Today", icon: "bookmark", color: "primary" as const, title: "Saved “Tram 28 at dusk”", detail: "Kept for the Lisbon print run." },
  { date: "Yesterday", icon: "image", color: "info" as const, title: "Added 3 photos", detail: "Alfama lanes, from the morning walk." },
  { date: "Mon", icon: "star", color: "warning" as const, title: "Rated the Lisbon trip 4.5", detail: "Harbour light was the highlight." },
  { date: "Sun", icon: "pencil", color: "grey" as const, title: "Started “Porto in two days”", detail: "Draft entry, not published yet." },
];

export default function App07() {
  const [tab, setTab] = createSignal<Tab>("feed");
  const [filter, setFilter] = createSignal<"all" | Tag>("all");
  const [saved, setSaved] = createSignal<number[]>([3]);
  const [notice, setNotice] = createSignal("");
  const visible = createMemo(() => (filter() === "all" ? posts : posts.filter((p) => p.tag === filter())));
  const savedPosts = createMemo(() => posts.filter((p) => saved().includes(p.id)));
  const toggleSaved = (id: number) =>
    setSaved((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Paper elevation={2} style={{ width: "100%", "max-width": "430px", margin: "0 auto", overflow: "hidden", "box-sizing": "border-box" }}>
        <Toolbar>
          <Text weight="semibold" as="span">Field notes</Text>
          <span style={{ flex: 1 }} />
          <Show when={saved().length > 0}><Badge size="sm">{saved().length} saved</Badge></Show>
          <IconButton aria-label="Search entries" size="sm"><Icon name="search" size="sm" /></IconButton>
        </Toolbar>
        <div style={{ display: "flex", gap: "var(--ds-space-2)", "flex-wrap": "wrap", padding: "0 var(--ds-space-4) var(--ds-space-3)", "box-sizing": "border-box" }}>
          <For each={filters}>{(f) => (
            <Chip size="sm" selectable selected={filter() === f.value} onClick={() => setFilter(f.value)}>{f.label}</Chip>
          )}</For>
        </div>
        <Show when={tab() === "feed"}>
          <div style={{ padding: "0 var(--ds-space-4) var(--ds-space-4)", "box-sizing": "border-box" }}>
            <Masonry cols={2} spacing={12}>
              <For each={visible()}>{(p) => (
                <Card padding="none" style={{ overflow: "hidden" }}>
                  <CardMedia src={`https://picsum.photos/seed/field-notes-${p.id}/640/480`} alt={p.title} height={p.height} />
                  <div style={{ display: "grid", gap: "var(--ds-space-1)", padding: "var(--ds-space-3)", "box-sizing": "border-box" }}>
                    <Text weight="semibold">{p.title}</Text>
                    <Text size="sm" color="muted">{p.place}</Text>
                    <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", gap: "var(--ds-space-2)" }}>
                      <Text size="sm" color="muted">{p.tag}</Text>
                      <IconButton
                        size="sm"
                        aria-label={saved().includes(p.id) ? `Remove ${p.title} from saved` : `Save ${p.title}`}
                        aria-pressed={saved().includes(p.id) ? "true" : "false"}
                        onClick={() => toggleSaved(p.id)}
                      >
                        <Icon name="bookmark" size="sm" />
                      </IconButton>
                    </div>
                  </div>
                </Card>
              )}</For>
            </Masonry>
          </div>
        </Show>
        <Show when={tab() === "saved"}>
          <div style={{ padding: "0 var(--ds-space-4) var(--ds-space-4)", "box-sizing": "border-box" }}>
            <Show when={savedPosts().length > 0} fallback={
              <EmptyState title="Nothing saved yet" description="Tap the bookmark on any entry and it will wait for you here."
                icon={<Icon name="bookmark" />} action={<Button size="sm" variant="secondary" onClick={() => setTab("feed")}>Browse entries</Button>} />
            }>
              <List aria-label="Saved entries">
                <ListSubheader>Saved entries</ListSubheader>
                <For each={savedPosts()}>{(p, i) => (
                  <>
                    <Show when={i() > 0}><ListDivider /></Show>
                    <ListItem secondaryAction={
                      <IconButton size="sm" aria-label={`Remove ${p.title} from saved`} onClick={() => toggleSaved(p.id)}>
                        <Icon name="x" size="sm" />
                      </IconButton>
                    }>
                      <ListItemAvatar><Avatar name={p.place} size="sm" /></ListItemAvatar>
                      <ListItemText primary={p.title} secondary={p.place} />
                    </ListItem>
                  </>
                )}</For>
              </List>
            </Show>
          </div>
        </Show>
        <Show when={tab() === "activity"}>
          <div style={{ padding: "0 var(--ds-space-4) var(--ds-space-4)", "box-sizing": "border-box" }}>
            <Timeline aria-label="Recent activity" size="small">
              <For each={activity}>{(a) => (
                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineConnector />
                    <TimelineDot color={a.color}><Icon name={a.icon as "bookmark" | "image" | "star" | "pencil"} size="sm" /></TimelineDot>
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineOppositeContent>{a.date}</TimelineOppositeContent>
                  <TimelineContent>
                    <Text weight="semibold">{a.title}</Text>
                    <Text size="sm" color="muted">{a.detail}</Text>
                  </TimelineContent>
                </TimelineItem>
              )}</For>
            </Timeline>
          </div>
        </Show>
        <Show when={tab() === "profile"}>
          <div style={{ display: "grid", gap: "var(--ds-space-3)", padding: "var(--ds-space-4)", "box-sizing": "border-box", "justify-items": "start" }}>
            <Avatar name="Mara Chen" size="lg" />
            <div>
              <Text weight="semibold">Mara Chen</Text>
              <Text size="sm" color="muted">12 entries · 3 cities</Text>
            </div>
            <Rating label="Trip rating" defaultValue={4} precision={0.5} />
            <Button variant="secondary" size="sm">Edit profile</Button>
          </div>
        </Show>
        <Show when={notice()}>{(n) => (
          <p role="status" style={{ margin: 0, padding: "0 var(--ds-space-4) var(--ds-space-3)", color: "var(--ds-text)" }}>{n()}</p>
        )}</Show>
        <div style={{ display: "flex", "justify-content": "flex-end", padding: "0 var(--ds-space-4) var(--ds-space-3)", "box-sizing": "border-box" }}>
          <SpeedDial label="New entry" actions={[
            { label: "New entry", icon: <Icon name="pencil" size="sm" />, onClick: () => { setTab("feed"); setNotice("New entry started."); } },
            { label: "Add photo", icon: <Icon name="image" size="sm" />, onClick: () => setNotice("Photo picker opened.") },
            { label: "Add note", icon: <Icon name="message-square" size="sm" />, onClick: () => setNotice("Note composer opened.") },
          ]} />
        </div>
        <BottomNavigation
          aria-label="Journal sections"
          value={tab()}
          onChange={(v) => setTab(v as Tab)}
          items={[
            { value: "feed", label: "Feed", icon: <Icon name="house" size="sm" /> },
            { value: "saved", label: "Saved", icon: <Icon name="bookmark" size="sm" /> },
            { value: "activity", label: "Activity", icon: <Icon name="clock" size="sm" /> },
            { value: "profile", label: "Profile", icon: <Icon name="user" size="sm" /> },
          ]}
        />
      </Paper>
    </div>
  );
}
