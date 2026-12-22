import { createSignal, For } from "solid-js";
import { Badge, Button, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, Choicebox, Radio, Text } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Product detail with options", category: "Commerce", description: "Image carousel with size Choicebox, color Radio and add-to-cart.", height: 660 };

const slides = ["135deg, #6366f1, #ec4899", "135deg, #06b6d4, #10b981", "135deg, #f59e0b, #ef4444"];

export default function Shop02() {
  const [size, setSize] = createSignal(["m"]);
  const [color, setColor] = createSignal("sand");
  return (
    <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "var(--ds-space-8)", padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg)", "min-height": "100%", "box-sizing": "border-box", "align-content": "start" }}>
      <Carousel style={{ position: "relative", "align-self": "start" }}>
        <CarouselContent style={{ "border-radius": "var(--ds-radius-lg)" }}>
          <For each={slides}>{(g, i) => (
            <CarouselItem>
              <div role="img" aria-label={`Product photo ${i() + 1}`} style={{ "aspect-ratio": "1 / 1", background: `linear-gradient(${g})` }} />
            </CarouselItem>
          )}</For>
        </CarouselContent>
        <CarouselPrevious style={{ left: "var(--ds-space-2)" }} />
        <CarouselNext style={{ right: "var(--ds-space-2)" }} />
      </Carousel>
      <div style={{ display: "grid", gap: "var(--ds-space-5)", "align-content": "start" }}>
        <div style={{ display: "grid", gap: "var(--ds-space-2)" }}>
          <span style={{ "justify-self": "start" }}><Badge tone="success" size="sm">In stock</Badge></span>
          <h2 style={{ margin: 0, color: "var(--ds-text)" }}>Trail Runner Jacket</h2>
          <Text size="xl">$149.00</Text>
          <Text color="muted">A lightweight, packable shell with taped seams and a water-repellent finish. Built for long days on the trail.</Text>
        </div>
        <Choicebox label="Size" value={size()} onChange={setSize} options={[
          { value: "s", label: "S" }, { value: "m", label: "M" }, { value: "l", label: "L" }, { value: "xl", label: "XL", disabled: true, description: "Sold out" },
        ]} />
        <Radio label="Color" orientation="horizontal" value={color()} onChange={setColor} options={[
          { value: "sand", label: "Sand" }, { value: "forest", label: "Forest" }, { value: "slate", label: "Slate" },
        ]} />
        <div style={{ display: "flex", gap: "var(--ds-space-3)", "flex-wrap": "wrap" }}>
          <Button size="lg" prefix={<Icon name="shopping-cart" size="sm" />}>Add to cart</Button>
          <Button size="lg" variant="secondary" prefix={<Icon name="heart" size="sm" />}>Save for later</Button>
        </div>
      </div>
    </div>
  );
}
