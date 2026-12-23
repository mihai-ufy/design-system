import {
  AiContext, AppBar, Card, CardMedia, Capacity, Chart, Gauge, ImageList, Masonry, NumberField, Paper,
  Pagination, Phone, Progress, Rating, Slider, Spinner, Stack, Text,
} from "../../../../../packages/core/src/index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "At the clamps", category: "Application", description: "A numeric audit after the boolean and union audits closed: every clamped number in the catalog, drawn at both ends of its range and past it — elevations 0 and 24, media heights floored at 40 and past the 480 ceiling, star counts of 1 and 10 (and past both), meters asked for -20 and 140, pages 0 and 99 of five, tile counts and gaps clamped, fields pinned below their min and above their max, frames of 60 and 999 pixels, a chart asked for 20px and a context window past full. No unit test (blocks are verified by Bombadil); the finding is that nothing draws outside its range.", height: 2400 };

const TILES = [
  { id: "clamp-1", src: "https://picsum.photos/seed/clamp-a/320/240", alt: "Harbour at low water", title: "Harbour, low water" },
  { id: "clamp-2", src: "https://picsum.photos/seed/clamp-b/320/240", alt: "Market stalls", title: "Market stalls" },
  { id: "clamp-3", src: "https://picsum.photos/seed/clamp-c/320/240", alt: "Station clock", title: "Station clock" },
];
const VOLUME = [
  { label: "Mon", filed: 12 }, { label: "Tue", filed: 19 }, { label: "Wed", filed: 15 },
  { label: "Thu", filed: 23 }, { label: "Fri", filed: 21 },
];

export default function App42() {
  return (
    <Stack gap={5} style={{ "max-width": "860px", margin: "0 auto", padding: "var(--ds-space-5)", "box-sizing": "border-box", "min-width": 0 }}>
      <Stack gap={1}>
        <Text as="h2" size="xl" weight="semibold">At the clamps</Text>
        <Text color="muted">Every number below is outside, or at the very edge of, the range its component accepts. The components clamp instead of drawing a crushed bar, a page that does not exist, or a frame taller than the page — the labels say what was asked, the render says what was drawn.</Text>
      </Stack>

      <Card title="Elevation, 0 to 24" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <AppBar title="Elevation 0 — flat" elevation={0} />
          <AppBar title="Elevation 24 — deepest step" elevation={24} />
          <Stack direction="row" gap={3} wrap>
            <Paper elevation={99} style={{ padding: "var(--ds-space-4)" }}>
              <Text size="sm">Paper asked for 99: clamped to 24.</Text>
            </Paper>
            <Paper variant="outlined" elevation={99} style={{ padding: "var(--ds-space-4)" }}>
              <Text size="sm">Outlined Paper ignores elevation 99 entirely.</Text>
            </Paper>
          </Stack>
        </Stack>
      </Card>

      <Stack direction="row" gap={4} wrap style={{ "min-width": 0 }}>
        <Card title="Height 0 reads as 40" padding="none" style={{ flex: "1 1 280px", "min-width": 0 }}>
          <CardMedia src="https://picsum.photos/seed/clamp-low/640/240" alt="A thin strip of harbour" title="Floor height" height={0} />
        </Card>
        <Card title="Height 999 reads as 480" padding="none" style={{ flex: "1 1 280px", "min-width": 0 }}>
          <CardMedia src="https://picsum.photos/seed/clamp-high/640/480" alt="Harbour at full height" title="Ceiling height" height={999} />
        </Card>
      </Stack>

      <Card title="Star counts, 1 to 10" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
            <Rating max={1} value={1} readOnly label="One star, full" />
            <Rating max={10} value={10} readOnly label="Ten stars, full" />
            <Rating max={99} value={10} readOnly label="Asked for 99 stars: caps at 10" />
            <Rating max={0} value={9} readOnly label="Asked for 0 stars: falls back to 5" />
          </Stack>
          <Text size="sm" color="muted">A sub-1 count reads as the 5-star default; a count past 10 caps, and the value snaps onto the surviving grid.</Text>
        </Stack>
      </Card>

      <Card title="Meters at both ends" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Stack gap={2} style={{ "min-width": 0 }}>
            <Progress value={-20} max={50} showValue label="Progress asked for -20 of 50" />
            <Progress value={140} max={100} showValue label="Progress asked for 140 of 100" />
          </Stack>
          <Stack direction="row" gap={4} wrap style={{ "align-items": "center" }}>
            <Gauge value={-5} label="Gauge asked for -5" />
            <Gauge value={250} max={200} label="Gauge asked for 250 of 200" />
            <Capacity value={-10} max={80} segments={1} label="Capacity asked for -10, one segment" />
            <Capacity value={999} max={80} segments={250} label="Capacity asked for 999, 250 segments" />
          </Stack>
          <Stack direction="row" gap={4} wrap style={{ "align-items": "center" }}>
            <Spinner value={-10} label="Spinner asked for -10" />
            <Spinner value={140} label="Spinner asked for 140" />
          </Stack>
          <AiContext usedTokens={140000} maxTokens={100000} modelId="clamp-model" />
        </Stack>
      </Card>

      <Card title="Pages past the end" padding="sm">
        <Stack gap={3} style={{ "min-width": 0 }}>
          <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
            <Text size="sm">Page 0 of 5:</Text>
            <Pagination total={5} page={0} showLabels />
          </Stack>
          <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
            <Text size="sm">Page 99 of 5:</Text>
            <Pagination total={5} page={99} showLabels />
          </Stack>
          <Stack direction="row" gap={3} wrap style={{ "align-items": "center" }}>
            <Text size="sm">Total 0:</Text>
            <Pagination total={0} showLabels />
          </Stack>
        </Stack>
      </Card>

      <Card title="Tiles, fields and tracks" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Stack gap={1}>
            <Text size="sm" weight="semibold">ImageList: cols 0, gap -5, rowHeight 10 (reads 1, 0, 40)</Text>
            <ImageList items={TILES} cols={0} gap={-5} rowHeight={10} aria-label="Clamped tile list, low" />
          </Stack>
          <Stack gap={1}>
            <Text size="sm" weight="semibold">ImageList: cols 99, gap 99 (reads 12, 32)</Text>
            <ImageList items={TILES} cols={99} gap={99} rowHeight={40} aria-label="Clamped tile list, high" />
          </Stack>
          <Stack gap={3} style={{ "min-width": 0 }}>
            <NumberField label="Below the floor: asked -5, min 10" min={10} max={20} value={-5} />
            <NumberField label="Above the ceiling: asked 99, max 20" min={10} max={20} value={99} />
            <Slider label="Slider asked for 99 of 10" min={0} max={10} value={99} showValue />
            <Slider label="Slider asked for -5 of 10" min={0} max={10} value={-5} showValue />
          </Stack>
        </Stack>
      </Card>

      <Card title="Frames, charts and spacing" padding="sm">
        <Stack gap={4} style={{ "min-width": 0 }}>
          <Stack direction="row" gap={4} wrap>
            <Phone width={60} role="figure" aria-label="Phone frame asked for 60 pixels, clamped to 120">
              <div style={{ padding: "var(--ds-space-4)" }}>
                <Text weight="semibold">60 asked, 120 drawn</Text>
                <Text size="sm" color="muted">The notch and side padding need the 120px floor.</Text>
              </div>
            </Phone>
            <Phone width={999} role="figure" aria-label="Phone frame asked for 999 pixels, clamped to 480">
              <div style={{ padding: "var(--ds-space-4)" }}>
                <Text weight="semibold">999 asked, 480 drawn</Text>
                <Text size="sm" color="muted">The frame never grows taller than the page.</Text>
              </div>
            </Phone>
          </Stack>
          <Stack gap={1}>
            <Text size="sm" weight="semibold">Chart asked for 20px high: floor is 80</Text>
            <Chart type="bar" height={20} aria-label="Chart clamped to its 80 pixel floor" data={VOLUME} series={[{ key: "filed", label: "Filed" }]} />
          </Stack>
          <Stack gap={1}>
            <Text size="sm" weight="semibold">Masonry spacing -10 (reads 0) and 99 (reads 48)</Text>
            <Masonry spacing={-10} cols={2}>
              <Text size="sm">First column, no gap.</Text>
              <Text size="sm">Second column, no gap.</Text>
            </Masonry>
            <Masonry spacing={99} cols={2}>
              <Text size="sm">First column, 48px gap.</Text>
              <Text size="sm">Second column, 48px gap.</Text>
            </Masonry>
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}
