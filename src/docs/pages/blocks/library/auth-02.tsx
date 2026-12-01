import { Button, Checkbox, TextField } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Split-screen login", category: "Authentication", description: "Login form beside a branded gradient panel with a testimonial.", height: 600 };

export default function Auth02() {
  return (
    <div style={{ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(320px, 1fr))", "min-height": "100%", background: "var(--ds-bg)" }}>
      <div style={{ display: "grid", "grid-template-columns": "minmax(0, 1fr)", "place-items": "center", padding: "clamp(var(--ds-space-3), 4cqi, var(--ds-space-8))" }}>
        <form style={{ display: "grid", gap: "var(--ds-space-4)", width: "100%", "max-width": "340px" }} onSubmit={(e) => e.preventDefault()}>
          <div>
            <h2 style={{ margin: 0, color: "var(--ds-text)" }}>Sign in</h2>
            <p style={{ margin: "var(--ds-space-1) 0 0", color: "var(--ds-text-muted)" }}>Enter your credentials to access your workspace.</p>
          </div>
          <TextField label="Email" type="email" placeholder="you@example.com" autocomplete="email" />
          <TextField label="Password" type="password" autocomplete="current-password" />
          <Checkbox label="Keep me signed in" />
          <Button type="submit">Sign in</Button>
          <Button type="button" variant="secondary">Continue with SSO</Button>
          <p style={{ margin: 0, color: "var(--ds-text-muted)" }}>
            New here? <a href="#/blocks" style={{ color: "var(--ds-primary)" }}>Create an account</a>
          </p>
        </form>
      </div>
      <div style={{ display: "flex", "flex-direction": "column", "justify-content": "space-between", padding: "var(--ds-space-8)", "min-height": "260px", color: "#fff", background: "linear-gradient(135deg, var(--ds-primary), color-mix(in srgb, var(--ds-primary) 35%, #000))" }}>
        <div style={{ display: "flex", "align-items": "center", gap: "var(--ds-space-2)", "font-weight": 600 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2 2 7l10 5 10-5-10-5Z" /><path d="m2 17 10 5 10-5M2 12l10 5 10-5" /></svg>
          Acme Inc
        </div>
        <blockquote style={{ margin: 0 }}>
          <p style={{ margin: 0, "font-size": "1.125rem", "line-height": 1.5 }}>"We cut our onboarding time in half. The whole team was productive on day one."</p>
          <footer style={{ "margin-top": "var(--ds-space-3)", opacity: 0.85 }}>Sofia Davis, Head of Operations</footer>
        </blockquote>
      </div>
    </div>
  );
}
