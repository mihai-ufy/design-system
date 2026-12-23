import { For, Show, createEffect, createMemo, createSignal, onCleanup } from "solid-js";
import {
  AspectRatio, Avatar, AvatarGroup, Button, ButtonLink, Chip, Drawer, EmptyState, ImageList,
  InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, LoadingDots, NativeSelect,
  Skeleton, ShowMore, Scroller, Separator, Spinner, SplitButton, Stack, StatusDot,
  TablePagination, Text, Toggle, type ImageListVariant,
} from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Shared album", category: "Application", description: "A shared photo album: an ImageList over an AspectRatio hero, searchable and sortable, with a details drawer, split share action and an upload that reports its progress.", height: 820 };

type Tag = "dawn" | "sea" | "market" | "street";
interface Photo { id: number; title: string; place: string; tag: Tag; date: string; rows: number; cols: number; archived?: boolean }

const INITIAL: Photo[] = [
  { id: 1, title: "Harbour at first light", place: "Lisbon, Portugal", tag: "dawn", date: "2026-12-18", rows: 2, cols: 2 },
  { id: 2, title: "Pastel de nata, still warm", place: "Lisbon, Portugal", tag: "market", date: "2026-12-17", rows: 1, cols: 1 },
  { id: 3, title: "Tram 28 at dusk", place: "Lisbon, Portugal", tag: "street", date: "2026-12-16", rows: 1, cols: 2 },
  { id: 4, title: "Seafood cataplana", place: "Porto, Portugal", tag: "market", date: "2026-12-15", rows: 1, cols: 1 },
  { id: 5, title: "Ribeira waterfront", place: "Porto, Portugal", tag: "sea", date: "2026-12-14", rows: 2, cols: 1 },
  { id: 6, title: "Alfama lanes", place: "Lisbon, Portugal", tag: "street", date: "2026-12-13", rows: 1, cols: 1 },
  { id: 7, title: "Ferry to Cacilhas", place: "Lisbon, Portugal", tag: "sea", date: "2026-12-12", rows: 1, cols: 1 },
  { id: 8, title: "Dawn over the Douro", place: "Porto, Portugal", tag: "dawn", date: "2026-12-11", rows: 1, cols: 2 },
  { id: 9, title: "Old archive scan", place: "Porto, Portugal", tag: "street", date: "2026-12-10", rows: 1, cols: 1, archived: true },
];
const TAGS = [
  { value: "all" as const, label: "All" },
  { value: "dawn" as Tag, label: "Dawn" },
  { value: "sea" as Tag, label: "Sea" },
  { value: "market" as Tag, label: "Market" },
  { value: "street" as Tag, label: "Street" },
];
const CONTRIBUTORS = [
  { name: "Mara Chen", online: true },
  { name: "Jonas Weber", online: true },
  { name: "Priya Nair", online: false },
];
const VARIANTS: { value: ImageListVariant; label: string }[] = [
  { value: "standard", label: "Grid" },
  { value: "quilted", label: "Quilted" },
  { value: "masonry", label: "Masonry" },
];

export default function App10() {
  const [photos, setPhotos] = createSignal<Photo[]>(INITIAL);
  const [query, setQuery] = createSignal("");
  const [tag, setTag] = createSignal<"all" | Tag>("all");
  const [sort, setSort] = createSignal("newest");
  const [showArchived, setShowArchived] = createSignal(false);
  const [variant, setVariant] = createSignal<ImageListVariant>("quilted");
  const [page, setPage] = createSignal(1);
  const [pageSize, setPageSize] = createSignal(6);
  const [detailsOpen, setDetailsOpen] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  const [uploading, setUploading] = createSignal(false);
  const [progress, setProgress] = createSignal(0);
  const [uploads, setUploads] = createSignal(0);
  let timer: ReturnType<typeof setInterval> | undefined;
  onCleanup(() => { if (timer) clearInterval(timer); });

  const refilter = () => setPage(1);
  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase();
    const list = photos().filter((p) =>
      (showArchived() || !p.archived) &&
      (tag() === "all" || p.tag === tag()) &&
      (!q || `${p.title} ${p.place}`.toLowerCase().includes(q)));
    if (sort() === "oldest") list.sort((a, b) => a.date.localeCompare(b.date));
    else if (sort() === "title") list.sort((a, b) => a.title.localeCompare(b.title));
    else list.sort((a, b) => b.date.localeCompare(a.date));
    return list;
  });
  // Keep the page inside the filtered range when a page-size change shrinks it.
  createEffect(() => [filtered().length, pageSize()] as const, ([len, size]) => {
    const max = Math.max(1, Math.ceil(len / size));
    if (page() > max) setPage(max);
  });
  const paged = createMemo(() => filtered().slice((page() - 1) * pageSize(), page() * pageSize()));
  const items = createMemo(() => paged().map((p) => ({
    src: `https://picsum.photos/seed/harbour-${p.id}/640/480`,
    alt: p.title,
    title: p.title,
    subtitle: `${p.place} · ${p.date}`,
    rows: p.rows,
    cols: p.cols,
  })));
  const hero = () => photos()[0];
  const startUpload = () => {
    if (uploading()) return;
    setUploading(true);
    setProgress(0);
    timer = setInterval(() => {
      setProgress((v) => {
        const next = v + 25;
        if (next >= 100) {
          if (timer) clearInterval(timer);
          setUploading(false);
          const n = uploads() + 1;
          setUploads(n);
          setPhotos((all) => [{ id: 100 + n, title: `Uploaded photo ${n}`, place: "Harbour, Portugal", tag: "sea" as Tag, date: "2026-12-22", rows: 1, cols: 1 }, ...all]);
          setNotice(`Uploaded photo ${n} — it is first in the album.`);
          refilter();
          return 100;
        }
        return next;
      });
    }, 160);
  };

  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Stack gap={4} style={{ "max-width": "880px", margin: "0 auto", "box-sizing": "border-box" }}>
        <Stack direction="row" justify="between" align="start" style={{ "flex-wrap": "wrap" }}>
          <div>
            <Text weight="semibold" as="h3">Harbour album</Text>
            <Text size="sm" color="muted">{photos().length} photos · {CONTRIBUTORS.length} contributors</Text>
          </div>
          <Stack direction="row" align="center" style={{ "flex-wrap": "wrap" }}>
            <AvatarGroup aria-label="Contributors">
              <For each={CONTRIBUTORS}>{(c) => <Avatar name={c.name} size="sm" />}</For>
            </AvatarGroup>
            <SplitButton onClick={() => setNotice("Share link copied to the clipboard.")} items={[
              { label: "Copy link", onSelect: () => setNotice("Share link copied to the clipboard.") },
              { label: "Email album", onSelect: () => setNotice("Album sent by email.") },
              { type: "separator" },
              { label: "Download all", onSelect: () => setNotice("Download started.") },
            ]}>Share</SplitButton>
          </Stack>
        </Stack>

        <Show when={hero()} fallback={<Skeleton shape="rect" height={320} />}>
          <div>
            <AspectRatio ratio={16 / 9}>
              <img src={`https://picsum.photos/seed/harbour-${hero()!.id}/960/540`} alt={hero()!.title} loading="lazy" />
            </AspectRatio>
            <Stack direction="row" justify="between" align="center" style={{ padding: "var(--ds-space-2) 0 0" }}>
              <Text weight="semibold">{hero()!.title}</Text>
              <Text size="sm" color="muted">
                <StatusDot tone="success" pulse label="Two contributors online" /> {CONTRIBUTORS.filter((c) => c.online).length} online
              </Text>
            </Stack>
          </div>
        </Show>

        <ShowMore collapsedHeight={72}>
          <Text size="sm">A running album of the December trip: dawn light on the harbour, market mornings, and the lanes in between.</Text>
          <Text size="sm">Everyone with edit access can add photos from the phone. Archived photos stay out of the grid until someone asks for them again, and every upload lands at the top so the newest picture is never buried.</Text>
        </ShowMore>

        <Stack gap={3}>
          <InputGroup aria-label="Search photos">
            <InputGroupAddon disablePointerEvents><Icon name="search" size="sm" /></InputGroupAddon>
            <InputGroupInput placeholder="Search titles or places" aria-label="Search titles or places"
              value={query()} onInput={(e) => { setQuery(e.currentTarget.value); refilter(); }} />
            <InputGroupAddon align="end"><InputGroupButton onClick={() => { setQuery(""); refilter(); }}>Clear</InputGroupButton></InputGroupAddon>
          </InputGroup>
          <Stack direction="row" justify="between" align="center" style={{ "flex-wrap": "wrap" }}>
            <Stack direction="row" align="center" style={{ "flex-wrap": "wrap" }}>
              <NativeSelect aria-label="Sort photos" value={sort()} onChange={(e) => { setSort(e.currentTarget.value); refilter(); }}
                options={[
                  { value: "newest", label: "Newest first" },
                  { value: "oldest", label: "Oldest first" },
                  { value: "title", label: "Title A–Z" },
                ]} />
              <Toggle pressed={showArchived()} onChange={setShowArchived}>Show archived</Toggle>
              <Stack direction="row" align="center" style={{ "flex-wrap": "wrap" }}>
                <For each={VARIANTS}>{(v) => (
                  <Button variant={variant() === v.value ? "primary" : "secondary"} size="sm" onClick={() => setVariant(v.value)}>{v.label}</Button>
                )}</For>
              </Stack>
            </Stack>
            <Button variant="secondary" size="sm" onClick={startUpload} disabled={uploading()}>Upload photo</Button>
          </Stack>
          <Scroller orientation="horizontal" label="Album tags" style={{ padding: "var(--ds-space-1) 0" }}>
            <Stack direction="row" style={{ "flex-wrap": "nowrap" }}>
              <For each={TAGS}>{(t) => (
                <Chip size="sm" selectable selected={tag() === t.value} onClick={() => { setTag(t.value); refilter(); }}>{t.label}</Chip>
              )}</For>
            </Stack>
          </Scroller>
        </Stack>

        <Show when={uploading()}>
          <Stack direction="row" align="center" style={{ "flex-wrap": "wrap" }}>
            <Spinner value={progress()} label="Uploading photo" />
            <Text size="sm"><LoadingDots label="Uploading" /> Uploading… {progress()}%</Text>
            <Skeleton shape="rect" height={120} />
          </Stack>
        </Show>
        <Show when={items().length > 0} fallback={
          <EmptyState title="No photos match" description="Try a different search, tag or sort — or show archived photos."
            action={<Button size="sm" variant="secondary" onClick={() => { setQuery(""); setTag("all"); refilter(); }}>Clear filters</Button>} />
        }>
          <ImageList items={items()} variant={variant()} cols={3} gap={6} rowHeight={180} lazy aria-label="Album photos" />
        </Show>
        <TablePagination count={filtered().length} page={page()} onPageChange={setPage}
          pageSize={pageSize()} onPageSizeChange={setPageSize} pageSizeOptions={[4, 6, 12]} />
        <Separator />
        <Show when={notice()}>{(n) => <p role="status" style={{ margin: 0, color: "var(--ds-text)" }}>{n()}</p>}</Show>
        <ButtonLink href="#/blocks" variant="secondary">Open the full album</ButtonLink>
      </Stack>

      <Drawer open={detailsOpen()} onOpenChange={setDetailsOpen} side="end"
        trigger={<Button variant="secondary" size="sm">Album details</Button>}
        title="Harbour album"
        description="Shared with the December trip crew."
        actions={<Button variant="secondary" onClick={() => setDetailsOpen(false)}>Close</Button>}>
        <Stack gap={3}>
          <For each={CONTRIBUTORS}>{(c) => (
            <Stack direction="row" align="center">
              <Avatar name={c.name} size="sm" />
              <Text size="sm">{c.name}</Text>
              <StatusDot tone={c.online ? "success" : "neutral"} label={c.online ? `${c.name} online` : `${c.name} offline`} />
            </Stack>
          )}</For>
          <Text size="sm" color="muted">Created 2026-12-10 · {photos().length} photos · Grid, quilted and masonry layouts.</Text>
        </Stack>
      </Drawer>
    </div>
  );
}
