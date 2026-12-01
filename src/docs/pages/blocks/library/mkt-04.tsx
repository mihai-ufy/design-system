import { For } from "solid-js";
import { Avatar, Card } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Testimonials", category: "Marketing", description: "Customer quotes with avatars in a responsive grid.", height: 520 };

const quotes = [
  { name: "Priya Raman", role: "CTO, Northwind", text: "We cut our release cycle in half. The components are polished and accessible out of the box." },
  { name: "Marcus Lee", role: "Design Lead, Fable", text: "Finally a system our designers and engineers both love. Theming just works, light or dark." },
  { name: "Sofia Alvarez", role: "Founder, Lumen", text: "Support has been outstanding. We went from prototype to production in under three weeks." },
  { name: "Tom Becker", role: "Engineer, Acme", text: "Clean APIs and great docs. I rarely have to leave the editor to figure something out." },
];
const stars = () => (
  <div style={{ display: "flex", gap: "2px", color: "var(--ds-primary)" }} aria-label="5 out of 5 stars" role="img">
    <For each={[1, 2, 3, 4, 5]}>{() => <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5 7.5-.7z" /></svg>}</For>
  </div>
);

export default function Mkt04() {
  return (
    <div style={{ padding: "var(--ds-space-8) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <h2 style={{ margin: "0 0 var(--ds-space-6)", "text-align": "center", color: "var(--ds-text)", "font-size": "clamp(1.5rem, 6cqi, 2rem)" }}>Loved by teams everywhere</h2>
      <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "var(--ds-space-4)", "max-width": "960px", margin: "0 auto" }}>
        <For each={quotes}>{(q) => (
          <Card>
            <figure style={{ margin: 0, display: "grid", gap: "var(--ds-space-3)" }}>
              {stars()}
              <blockquote style={{ margin: 0, color: "var(--ds-text)" }}>"{q.text}"</blockquote>
              <figcaption style={{ display: "flex", gap: "var(--ds-space-3)", "align-items": "center" }}>
                <Avatar name={q.name} />
                <span style={{ display: "grid" }}>
                  <strong style={{ color: "var(--ds-text)" }}>{q.name}</strong>
                  <span style={{ color: "var(--ds-text-muted)", "font-size": "0.875rem" }}>{q.role}</span>
                </span>
              </figcaption>
            </figure>
          </Card>
        )}</For>
      </div>
    </div>
  );
}
