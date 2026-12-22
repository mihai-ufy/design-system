import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { ImageList } from "../../../../packages/core/src/components/ImageList";

const props: PropRow[] = [
  ["items", "ImageListItem[]", "-", "Images to draw: each needs a non-blank `src`, with optional `alt`, `title`, `subtitle`, `rows`/`cols` (quilted only) and a safe `href`. Non-arrays read as no images, and a list with none draws nothing."],
  ["variant", '"standard" | "masonry" | "quilted"', '"standard"', "`standard` crops every tile to `rowHeight`; `masonry` keeps natural heights in columns; `quilted` honours per-item `rows`/`cols` spans. Any other value reads as `\"standard\"`."],
  ["cols", "number", "3", "Number of columns. Clamped to 1…12."],
  ["gap", "number", "4", "Gap between tiles in pixels. Clamped to 0…32."],
  ["rowHeight", "number", "180", "Tile height in pixels for `standard` and `quilted`. Clamped to 40…480. Ignored by `masonry`."],
  ["lazy", "boolean", "false", "Only boolean `true` counts: every image loads lazily."],
  ["aria-label", "string", "-", "Accessible name of the list. A blank or non-string name draws no attribute."],
  ["class", "string", "-", "Extra class names."],
  ["...rest", "ul attributes", "-", "Forwarded to the root `<ul>`; `id`, `data-*` and event handlers included."],
];

const standard = [
  { src: "https://picsum.photos/seed/ds-mountain/400/300", alt: "Mountain valley", title: "Mountain valley", subtitle: "At dawn" },
  { src: "https://picsum.photos/seed/ds-river/400/300", alt: "River bend", title: "River bend" },
  { src: "https://picsum.photos/seed/ds-city/400/300", alt: "City skyline", title: "City skyline", href: "https://example.test/city" },
  { src: "https://picsum.photos/seed/ds-field/400/300", alt: "Open field", title: "Open field" },
  { src: "https://picsum.photos/seed/ds-coast/400/300", alt: "Coastline", title: "Coastline" },
  { src: "https://picsum.photos/seed/ds-forest/400/300", alt: "Forest path", title: "Forest path" },
];

const masonry = [
  { src: "https://picsum.photos/seed/ds-tall-1/400/560", alt: "Tall cliff", title: "Tall cliff" },
  { src: "https://picsum.photos/seed/ds-wide-1/400/260", alt: "Wide plain", title: "Wide plain" },
  { src: "https://picsum.photos/seed/ds-tall-2/400/480", alt: "Tall tower", title: "Tall tower" },
  { src: "https://picsum.photos/seed/ds-square-1/400/400", alt: "Square lake", title: "Square lake" },
  { src: "https://picsum.photos/seed/ds-wide-2/400/280", alt: "Wide sea", title: "Wide sea" },
  { src: "https://picsum.photos/seed/ds-tall-3/400/520", alt: "Tall dune", title: "Tall dune" },
];

const quilted = [
  { src: "https://picsum.photos/seed/ds-hero/800/600", alt: "Hero panorama", title: "Hero panorama", rows: 2, cols: 2 },
  { src: "https://picsum.photos/seed/ds-side-1/400/300", alt: "Side one", title: "Side one" },
  { src: "https://picsum.photos/seed/ds-side-2/400/300", alt: "Side two", title: "Side two" },
  { src: "https://picsum.photos/seed/ds-side-3/400/300", alt: "Side three", title: "Side three" },
  { src: "https://picsum.photos/seed/ds-side-4/400/300", alt: "Side four", title: "Side four" },
];

export default function ImageListPage() {
  return (
    <PageShell title="Image list" section="Components" description="A responsive image grid — standard tiles, masonry columns or quilted spans — MUI's ImageList, in this system.">
      <Example code={`<ImageList items={[
  { src: "https://picsum.photos/seed/ds-mountain/400/300", alt: "Mountain valley", title: "Mountain valley" },
  { src: "https://picsum.photos/seed/ds-river/400/300", alt: "River bend", title: "River bend" },
]} aria-label="Photos" />`}>
        <ImageList items={standard} aria-label="Photos" />
      </Example>

      <Section title="Usage">
        <Example code={`import { ImageList } from "@neaguio/design-system";

<ImageList items={photos} cols={4} gap={8} aria-label="Photos" />`}>
          <ImageList items={standard} cols={4} gap={8} aria-label="Photos" />
        </Example>
        <p>Items are data, not children: give each a `src` and an `alt` (or a `title`, which doubles as the alt fallback). Items without a usable `src` drop out, and a list with none draws nothing.</p>
      </Section>

      <Section title="Masonry">
        <Example code={`<ImageList items={photos} variant="masonry" cols={3} />`}>
          <ImageList items={masonry} variant="masonry" aria-label="Masonry photos" />
        </Example>
        <p>Masonry uses CSS columns, so every image keeps its natural aspect ratio and captions sit under the image instead of overlaying it.</p>
      </Section>

      <Section title="Quilted">
        <Example code={`<ImageList items={[
  { src: hero, alt: "Hero panorama", rows: 2, cols: 2 },
  { src: side, alt: "Side one" },
]} variant="quilted" />`}>
          <ImageList items={quilted} variant="quilted" aria-label="Quilted photos" />
        </Example>
        <p>Quilted keeps the fixed `rowHeight` grid but honours per-item `rows`/`cols` spans — the hero tile takes 2×2. Spans are ignored in `standard` and `masonry`.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Give every image an `alt`, or a `title` that can serve as one; decorative tiles can omit both.", "Use `masonry` when the natural shapes matter and `standard` when a uniform row matters.", "Link a tile with `href` — dangerous targets are dropped and draw a plain image."]}
          dont={["Put interactive controls inside tiles; a tile is an image, optionally a link (use Card for rich content).", "Use it for sequential viewing — that is Carousel's job."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The root is a <code>ul</code> of <code>li</code> tiles, named with <code>aria-label</code> when given.</li>
          <li>Images carry `alt`; a missing `alt` falls back to the tile's `title`, then to `""` for decorative tiles.</li>
          <li>Captions are real <code>figcaption</code> text under the image, so screen readers reach them without hovering.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
