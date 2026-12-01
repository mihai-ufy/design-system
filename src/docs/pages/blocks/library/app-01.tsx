import { Avatar, Button, NavigationMenu, Text } from "../../../../index";
import type { BlockMeta } from "../registry";

export const meta: BlockMeta = { title: "Top navbar with NavigationMenu", category: "Application", description: "Application header with logo, mega-menu navigation and account actions.", height: 420 };

const links = (xs: string[][]) => (
  <ul style={{ margin: 0, padding: "var(--ds-space-2)", "list-style": "none", display: "grid", gap: "var(--ds-space-1)", "min-width": "240px" }}>
    {xs.map((x) => (
      <li><a href="#/blocks" style={{ display: "grid", padding: "var(--ds-space-2)", "border-radius": "var(--ds-radius-md)", color: "var(--ds-text)", "text-decoration": "none" }}>
        <span style={{ "font-weight": 600 }}>{x[0]}</span><span style={{ color: "var(--ds-text-muted)", "font-size": "var(--ds-text-sm)" }}>{x[1]}</span>
      </a></li>
    ))}
  </ul>
);

export default function App01() {
  return (
    <div style={{ height: "100%", background: "var(--ds-bg-alt)" }}>
      <header style={{ display: "flex", "align-items": "center", "flex-wrap": "wrap", gap: "var(--ds-space-4)", padding: "var(--ds-space-3) var(--ds-space-5)", background: "var(--ds-surface)", "border-bottom": "1px solid var(--ds-border)" }}>
        <Text weight="semibold" size="lg">Orbit</Text>
        <NavigationMenu items={[
          { value: "product", label: "Product", content: links([["Analytics", "Track key metrics"], ["Automation", "Build workflows"], ["Integrations", "Connect your stack"]]) },
          { value: "solutions", label: "Solutions", content: links([["Startups", "Ship faster"], ["Enterprise", "Scale securely"]]) },
          { value: "pricing", label: "Pricing", href: "#/blocks", active: true },
          { value: "docs", label: "Docs", href: "#/blocks" },
        ]} />
        <div style={{ "margin-inline-start": "auto", display: "flex", "align-items": "center", gap: "var(--ds-space-3)" }}>
          <Button size="sm" variant="ghost">Sign in</Button>
          <Button size="sm">Get started</Button>
          <Avatar name="Sam Rivera" size="sm" />
        </div>
      </header>
      <div style={{ padding: "var(--ds-space-8)", color: "var(--ds-text-muted)" }}>Page content</div>
    </div>
  );
}
