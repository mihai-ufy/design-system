import { For } from "solid-js";
import { Button, Separator, TextField } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "CTA banner with footer", category: "Marketing", description: "Call-to-action banner with newsletter signup above a multi-column footer.", height: 620 };

const cols: [string, string[]][] = [
  ["Product", ["Features", "Pricing", "Changelog", "Roadmap"]],
  ["Company", ["About", "Careers", "Blog", "Contact"]],
  ["Legal", ["Privacy", "Terms", "Security"]],
];

export default function Mkt06() {
  return (
    <div style={{ display: "flex", "flex-direction": "column", "justify-content": "space-between", gap: "var(--ds-space-8)", padding: "var(--ds-space-6) clamp(var(--ds-space-4), 4cqi, var(--ds-space-6))", background: "var(--ds-bg)", "min-height": "100%", "box-sizing": "border-box" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-5)", "align-items": "center", "justify-content": "space-between", padding: "var(--ds-space-8) clamp(var(--ds-space-4), 6cqi, var(--ds-space-8))", "border-radius": "var(--ds-radius-lg)", background: "var(--ds-primary)", color: "var(--ds-on-primary)" }}>
        <div style={{ "max-width": "420px" }}>
          <h2 style={{ margin: "0 0 var(--ds-space-2)", "font-size": "1.75rem" }}>Ready to get started?</h2>
          <p style={{ margin: 0, opacity: 0.85 }}>Join thousands of teams building better products today.</p>
        </div>
        <Button variant="secondary" size="lg">Start free trial</Button>
      </div>
      <footer style={{ display: "grid", gap: "var(--ds-space-6)" }}>
        <div style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-6)" }}>
          <div style={{ flex: "1 1 220px", display: "grid", gap: "var(--ds-space-3)", "align-content": "start" }}>
            <strong style={{ color: "var(--ds-text)", "font-size": "1.125rem" }}>Acme</strong>
            <TextField label="Newsletter" type="email" placeholder="you@example.com" />
            <Button size="sm">Subscribe</Button>
          </div>
          <For each={cols}>{(c) => (
            <nav aria-label={c[0]} style={{ flex: "1 1 110px", display: "grid", gap: "var(--ds-space-2)", "align-content": "start" }}>
              <strong style={{ color: "var(--ds-text)" }}>{c[0]}</strong>
              <For each={c[1]}>{(l) => <a href="#/blocks" style={{ color: "var(--ds-text-muted)", "text-decoration": "none" }}>{l}</a>}</For>
            </nav>
          )}</For>
        </div>
        <Separator />
        <span style={{ color: "var(--ds-text-muted)", "font-size": "0.875rem" }}>2026 Acme, Inc. All rights reserved.</span>
      </footer>
    </div>
  );
}
