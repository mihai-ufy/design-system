import { createSignal, For } from "solid-js";
import { Badge, Pagination } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Paginated list", category: "Data", description: "Article list with page navigation and result count.", height: 560 };

const all = Array.from({ length: 47 }, (_, i) => ({
  title: ["Shipping a design system", "Tokens that scale", "Dark mode done right", "Accessible forms", "Motion with restraint", "Charts without chartjunk", "Testing components"][i % 7] + ` (part ${Math.floor(i / 7) + 1})`,
  author: ["Maya Chen", "Luis Ortega", "Priya Nair", "Tom Becker"][i % 4],
  tag: ["Design", "Engineering", "Guide"][i % 3],
  mins: 3 + (i % 9),
}));
const PER = 6;

export default function Data05() {
  const [page, setPage] = createSignal(1);
  const pages = Math.ceil(all.length / PER);
  const slice = () => all.slice((page() - 1) * PER, page() * PER);
  return (
    <div style={{ padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg-alt)", "min-height": "100%", "box-sizing": "border-box" }}>
      <div style={{ "max-width": "640px", margin: "0 auto", display: "grid", gap: "var(--ds-space-4)" }}>
        <ul style={{ "list-style": "none", margin: 0, padding: 0, background: "var(--ds-surface)", border: "1px solid var(--ds-border)", "border-radius": "var(--ds-radius-lg)" }}>
          <For each={slice()}>{(a, i) => (
            <li style={{ display: "flex", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-3)", padding: "var(--ds-space-3) var(--ds-space-4)", "border-top": i() ? "1px solid var(--ds-border)" : "none" }}>
              <div style={{ "min-width": 0 }}>
                <div style={{ color: "var(--ds-text)" }}>{a.title}</div>
                <div style={{ color: "var(--ds-text-muted)", "font-size": "0.8125rem" }}>{a.author} · {a.mins} min read</div>
              </div>
              <Badge tone="neutral" size="sm">{a.tag}</Badge>
            </li>
          )}</For>
        </ul>
        <div style={{ display: "flex", "flex-wrap": "wrap", "justify-content": "space-between", "align-items": "center", gap: "var(--ds-space-3)" }}>
          <span style={{ color: "var(--ds-text-muted)" }}>Showing {(page() - 1) * PER + 1}-{Math.min(page() * PER, all.length)} of {all.length}</span>
          <Pagination total={pages} page={page()} onChange={setPage} />
        </div>
      </div>
    </div>
  );
}
