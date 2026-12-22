import { For } from "solid-js";
import { Badge, Button, Card, Text } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Product card grid", category: "Commerce", description: "Responsive grid of product cards with gradient imagery, price and add-to-cart.", height: 640 };

const products = [
  { name: "Canvas Weekender", price: "$128", tag: "New", g: "135deg, #f59e0b, #ef4444" },
  { name: "Ceramic Pour-over", price: "$54", g: "135deg, #06b6d4, #3b82f6" },
  { name: "Merino Crew Sweater", price: "$96", tag: "Sale", g: "135deg, #8b5cf6, #ec4899" },
  { name: "Walnut Desk Tray", price: "$42", g: "135deg, #10b981, #84cc16" },
  { name: "Linen Throw Blanket", price: "$78", g: "135deg, #f97316, #facc15" },
  { name: "Brass Desk Lamp", price: "$149", tag: "New", g: "135deg, #6366f1, #0ea5e9" },
];

export default function Shop01() {
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg)", "min-height": "100%", "box-sizing": "border-box" }}>
      <h2 style={{ margin: "0 0 var(--ds-space-4)", color: "var(--ds-text)" }}>New arrivals</h2>
      <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fill, minmax(min(100%, 190px), 1fr))", gap: "var(--ds-space-4)" }}>
        <For each={products}>{(p) => (
          <Card padding="none" style={{ overflow: "hidden" }}>
            <div style={{ position: "relative", "aspect-ratio": "4 / 3", background: `linear-gradient(${p.g})` }}>
              {p.tag ? <span style={{ position: "absolute", top: "var(--ds-space-2)", left: "var(--ds-space-2)" }}><Badge tone="solid" size="sm">{p.tag}</Badge></span> : null}
            </div>
            <div style={{ display: "grid", gap: "var(--ds-space-3)", padding: "var(--ds-space-3)" }}>
              <div style={{ display: "flex", "justify-content": "space-between", gap: "var(--ds-space-2)" }}>
                <strong style={{ color: "var(--ds-text)" }}>{p.name}</strong>
                <Text as="span">{p.price}</Text>
              </div>
              <Button size="sm" variant="secondary" fullWidth prefix={<Icon name="shopping-cart" size="sm" />}>Add to cart</Button>
            </div>
          </Card>
        )}</For>
      </div>
    </div>
  );
}
