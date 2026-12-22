import { PageShell } from "../../PageShell";
import { DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Card } from "../../../../packages/core/src/components/Card";
import { CardMedia } from "../../../../packages/core/src/components/CardMedia";

const props: PropRow[] = [
  ["src", "string", "-", "Image source. A blank or non-string `src` draws nothing."],
  ["alt", "string", "-", "Accessible name for the image. Falls back to `title`, then to `\"\"` (decorative)."],
  ["title", "string", "-", "`title` attribute on the image, and the `alt` fallback when `alt` is blank. Blank draws no attribute."],
  ["height", "number", "180", "Display height in pixels, filling the width. Non-numbers read as 180; non-integers floor; values clamp to 40–480."],
  ["objectFit", '"cover" | "contain" | "fill" | "none" | "scale-down"', '"cover"', "How the image fills the block. Any other value reads as \"cover\"."],
  ["href", "string", "-", "Makes the whole image a link. A blank or dangerous (`javascript:`/`data:`/`vbscript:`) href renders a plain image instead."],
  ["target", "string", "-", "Link target, for use with `href`. `target=\"_blank\"` gets `rel=\"noopener noreferrer\"` unless you pass a non-blank `rel`."],
  ["rel", "string", "-", "Link rel, for use with `href`. A blank rel reads as no rel."],
  ["loading", '"lazy" | "eager"', '"lazy"', "Image loading. Only `eager` opts out of the default `lazy`."],
  ["class", "string", "-", "Extra class on the image. Blank or non-string values draw nothing."],
  ["...rest", "img attributes", "-", "Forwarded to the `<img>`; `id`, `data-*` and event handlers included."],
];

export default function CardMediaPage() {
  return (
    <PageShell title="Card media" section="Components" description="A media block for a Card — an image filling the width at a fixed height, cropped with object-fit, and linkable as a whole. MUI's CardMedia, in this system.">
      <Example code={`<Card padding="none" title="Sunset over the bay">
  <CardMedia src="/sunset.jpg" alt="Sunset over the bay" height={180} />
  <p style={{ padding: "var(--ds-space-4)" }}>Taken from the harbour wall.</p>
</Card>`}>
        <Card padding="none" title="Sunset over the bay">
          <CardMedia src="https://picsum.photos/seed/sunset/800/360" alt="Sunset over the bay" height={180} />
          <p style={{ padding: "var(--ds-space-4)", margin: 0 }}>Taken from the harbour wall.</p>
        </Card>
      </Example>

      <Section title="Usage">
        <Example code={`<CardMedia src="/harbour.jpg" alt="The harbour" height={120} objectFit="contain" />
<CardMedia src="/harbour.jpg" alt="The harbour" height={240} href="/photos/harbour" target="_blank" />`}>
          <div style={{ display: "flex", "flex-direction": "column", gap: "var(--ds-space-4)" }}>
            <CardMedia src="https://picsum.photos/seed/harbour/800/240" alt="The harbour, contained" height={120} objectFit="contain" />
            <CardMedia src="https://picsum.photos/seed/harbour/800/480" alt="The harbour, linked" height={240} href="/components/card-media" target="_blank" />
          </div>
        </Example>
        <p>Use <code>padding="none"</code> on the <code>Card</code> so the image sits flush against its top edge. <code>height</code> is a display height in pixels — the image fills the width and <code>object-fit</code> crops or contains it, so neighbouring cards keep the same media height whatever the source image's natural size.</p>
        <p>With an <code>href</code> the whole image is one link, with the same safe-href and <code>target="_blank"</code> guards as <code>Card</code>. Without one, give the image an <code>alt</code> — or a <code>title</code>, which doubles as its accessible name — or leave both blank for a decorative image.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use CardMedia when card media should line up at one height, whatever the source image's natural size.", "Give every meaningful image an alt (or a title); leave both blank only for decoration."]}
          dont={["Drop a bare <img> into a Card and expect a height or crop — that is CardMedia's job.", "Use CardMedia for a wall of images; that is ImageList."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The image is a native <code>img</code>: <code>alt</code> names it, and a blank <code>alt</code> marks it decorative.</li>
          <li>A linked media block is one link for the whole image, named by its <code>alt</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} />
      </Section>
    </PageShell>
  );
}
