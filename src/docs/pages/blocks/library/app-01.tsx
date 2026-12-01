import { Avatar, Button, Menu, NavigationMenu, Text } from "../../../../index";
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

const product = [["Analytics", "Track key metrics"], ["Automation", "Build workflows"], ["Integrations", "Connect your stack"]];
const solutions = [["Startups", "Ship faster"], ["Enterprise", "Scale securely"]];

// The full NavigationMenu needs ~720px; below that (measured on this block's own width, not the window)
// it is swapped for a compact menu button that also holds "Sign in". Inline styles can't hold @container rules, hence the <style>.
const responsive = `
  @container (max-width: 720px) { .app01-nav, .app01-wide { display: none; } }
  @container (min-width: 721px) { .app01-menu { display: none; } }
`;

export default function App01() {
  return (
    <div style={{ height: "100%", background: "var(--ds-bg-alt)", "container-type": "inline-size" }}>
      <style>{responsive}</style>
      <header style={{ display: "flex", "align-items": "center", "flex-wrap": "wrap", gap: "var(--ds-space-3) var(--ds-space-4)", padding: "var(--ds-space-3) var(--ds-space-5)", background: "var(--ds-surface)", "border-bottom": "1px solid var(--ds-border)" }}>
        <span class="app01-menu">
          <Menu aria-label="Open navigation" trigger={<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>} items={[
            { type: "group", label: "Product", items: product.map((x) => ({ label: x[0], href: "#/blocks" })) },
            { type: "group", label: "Solutions", items: solutions.map((x) => ({ label: x[0], href: "#/blocks" })) },
            { type: "separator" },
            { label: "Pricing", href: "#/blocks" },
            { label: "Docs", href: "#/blocks" },
            { type: "separator" },
            { label: "Sign in" },
          ]} />
        </span>
        <Text weight="semibold" size="lg">Orbit</Text>
        <NavigationMenu class="app01-nav" items={[
          { value: "product", label: "Product", content: links(product) },
          { value: "solutions", label: "Solutions", content: links(solutions) },
          { value: "pricing", label: "Pricing", href: "#/blocks", active: true },
          { value: "docs", label: "Docs", href: "#/blocks" },
        ]} />
        <div style={{ "margin-inline-start": "auto", display: "flex", "align-items": "center", gap: "var(--ds-space-3)" }}>
          <Button class="app01-wide" size="sm" variant="ghost">Sign in</Button>
          <Button size="sm">Get started</Button>
          <Avatar name="Sam Rivera" size="sm" />
        </div>
      </header>
      <div style={{ padding: "var(--ds-space-8)", color: "var(--ds-text-muted)" }}>Page content</div>
    </div>
  );
}
