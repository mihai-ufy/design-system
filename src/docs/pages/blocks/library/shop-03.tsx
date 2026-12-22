import { createSignal, For } from "solid-js";
import { Button, Card, Separator, Text } from "../../../../../packages/core/src/index";
import { Icon } from "../../../../../packages/icons/src/icons/index";;
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Shopping cart", category: "Commerce", description: "Cart line items with quantity steppers, remove and live subtotal.", height: 560 };

const initial = [
  { id: 1, name: "Canvas Weekender", variant: "Olive", price: 128, qty: 1, g: "135deg, #f59e0b, #ef4444" },
  { id: 2, name: "Ceramic Pour-over", variant: "White", price: 54, qty: 2, g: "135deg, #06b6d4, #3b82f6" },
  { id: 3, name: "Linen Throw Blanket", variant: "Oat", price: 78, qty: 1, g: "135deg, #f97316, #facc15" },
];

export default function Shop03() {
  const [items, setItems] = createSignal(initial);
  const setQty = (id: number, d: number) => setItems((l) => l.map((x) => (x.id === id ? { ...x, qty: Math.max(1, x.qty + d) } : x)));
  const remove = (id: number) => setItems((l) => l.filter((x) => x.id !== id));
  const subtotal = () => items().reduce((s, x) => s + x.price * x.qty, 0);
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <Card title={`Shopping cart (${items().reduce((s, x) => s + x.qty, 0)})`} style={{ "max-width": "640px", margin: "0 auto" }}>
        <div style={{ display: "grid", gap: "var(--ds-space-4)" }}>
          <For each={items()} fallback={<Text color="muted">Your cart is empty.</Text>}>{(it) => (
            <div style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-3)", "align-items": "center" }}>
              <div style={{ width: "64px", height: "64px", "flex-shrink": 0, "border-radius": "var(--ds-radius-md)", background: `linear-gradient(${it.g})` }} />
              <div style={{ flex: "999 1 140px", display: "grid" }}>
                <strong style={{ color: "var(--ds-text)" }}>{it.name}</strong>
                <Text as="span" size="sm" color="muted">{it.variant}</Text>
              </div>
              <div style={{ flex: "1 0 auto", display: "flex", "align-items": "center", "justify-content": "space-between", gap: "var(--ds-space-3)" }}>
                <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)", color: "var(--ds-text)" }}>
                  <Button size="sm" variant="secondary" aria-label={`Decrease ${it.name}`} onClick={() => setQty(it.id, -1)}><Icon name="minus" size="sm" /></Button>
                  <span aria-live="polite" style={{ "min-width": "1.5rem", "text-align": "center" }}>{it.qty}</span>
                  <Button size="sm" variant="secondary" aria-label={`Increase ${it.name}`} onClick={() => setQty(it.id, 1)}><Icon name="plus" size="sm" /></Button>
                </div>
                <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-3)" }}>
                  <strong style={{ "min-width": "64px", "text-align": "right", color: "var(--ds-text)" }}>${it.price * it.qty}</strong>
                  <Button size="sm" variant="ghost" onClick={() => remove(it.id)}>Remove</Button>
                </div>
              </div>
            </div>
          )}</For>
          <Separator />
          <div style={{ display: "flex", "justify-content": "space-between", color: "var(--ds-text)" }}>
            <span>Subtotal</span><strong>${subtotal()}</strong>
          </div>
          <Button fullWidth disabled={items().length === 0}>Checkout</Button>
        </div>
      </Card>
    </div>
  );
}
