import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Section, SubSection } from "../../kit";
import { Badge } from "../../../components/Badge";

const releases = [
  {
    version: "0.2.0",
    date: "2026-12-01",
    current: true,
    groups: [
      ["Components", [
        "Added, after comparing against the shadcn/ui component list: Alert dialog, Aspect ratio, Breadcrumb, Button group, Context menu, Field, Input OTP, Native select, Separator and Toggle group.",
        "Pagination: showLabels adds Previous/Next text to the arrow buttons.",
      ]],
      ["Documentation", [
        "Each new component has a docs page with examples, props, usage and accessibility notes.",
        "Fixed a broken selector in the Toggle docs page styles.",
      ]],
      ["Tooling", [
        "Registered the new components in the ds CLI registry; removed the incorrect value default from the Progress entry.",
      ]],
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-01",
    current: false,
    groups: [
      ["Components", [
        "Added Button, TextField, Card and Badge.",
        "Added Switch, built on Kobalte, as the first headless-based component.",
      ]],
      ["Foundations", [
        "Added design tokens (--ds-*) for color, typography, spacing, radius, materials and motion.",
      ]],
      ["Tooling", [
        "Added the ds CLI so agents can search and look up components from the registry.",
        "Migrated the project to Solid 2.0 (@solidjs/web).",
      ]],
      ["Documentation", [
        "Added the docs site structure with navigation and a page shell.",
        "Wrote the Getting started pages: Introduction, Installation, Solid 2.0 support and Theming.",
        "Wrote the Foundations pages: Colors, Typography, Spacing, Radius, Materials, Icons, Grid and Motion.",
        "Added research notes on the Solid 2.0 ecosystem.",
        "Moved hosting off GitHub Pages.",
      ]],
    ],
  },
] as const;

export default function ChangelogPage() {
  return (
    <PageShell title="Changelog" section="Resources" description="Notable changes to the design system, newest first.">
      <For each={releases}>{(r) => (
        <Section
          title={r.version}
          id={`v${r.version}`}
          description={<>{r.date}{r.current && <> <Badge tone="info">Current</Badge></>}</>}
        >
          <For each={r.groups}>{(g) => (
            <SubSection title={g[0]} id={`v${r.version}-${g[0].toLowerCase()}`}>
              <ul><For each={g[1]}>{(item) => <li>{item}</li>}</For></ul>
            </SubSection>
          )}</For>
        </Section>
      )}</For>
    </PageShell>
  );
}
