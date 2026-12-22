import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { PageShell } from "../../PageShell";
import { Section, SubSection } from "../../kit";
import { Badge } from "../../../../packages/core/src/components/Badge";
import changelog from "../../../../CHANGELOG.md?raw";

export interface Release {
  /** `Unreleased` or a version number. */
  version: string;
  date?: string;
  /** Text between the version heading and its first group. */
  notes: string[];
  groups: { title: string; items: string[] }[];
}

/**
 * Releases in CHANGELOG.md, newest first. Keep a Changelog layout: `## [version] - date`, then `### Added` / `Changed` /
 * `Fixed` groups of `- ` entries; indented lines continue the entry above.
 */
export function parseChangelog(md: string): Release[] {
  const releases: Release[] = [];
  for (const line of md.split("\n")) {
    const heading = line.match(/^## \[(.+?)\](?: - (\S+))?/);
    if (heading) { releases.push({ version: heading[1], date: heading[2], notes: [], groups: [] }); continue; }
    const release = releases.at(-1);
    if (!release) continue;
    const group = release.groups.at(-1);
    const items = group?.items;
    if (line.startsWith("### ")) release.groups.push({ title: line.slice(4).trim(), items: [] });
    else if (line.startsWith("- ")) items?.push(line.slice(2).trim());
    else if (/^\s+\S/.test(line) && items?.length) items[items.length - 1] += ` ${line.trim()}`;
    else if (line.trim() && !group && !/^\[[^\]]+\]: /.test(line)) release.notes.push(line.trim());
  }
  return releases;
}

/** The inline Markdown the changelog uses: `code` and [links](url). */
function inline(text: string): JSX.Element {
  return text.split(/(`[^`]+`|\[[^\]]+\]\([^)\s]+\))/).map((part) => {
    if (part.startsWith("`")) return <code>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    return link ? <a href={link[2]}>{link[1]}</a> : part;
  });
}

// Right after a release, `Unreleased` has no entries yet.
const releases = parseChangelog(changelog).filter((r) => r.notes.length || r.groups.length);
const latest = releases.find((r) => r.version !== "Unreleased");

export default function ChangelogPage() {
  return (
    <PageShell
      title="Changelog"
      section="Resources"
      description={<>Notable changes to <code>@neaguio/design-system</code>, newest first, from <code>CHANGELOG.md</code> in the repository.</>}
    >
      <For each={releases}>{(r) => {
        const id = r.version === "Unreleased" ? "unreleased" : `v${r.version}`;
        return (
          <Section
            title={r.version}
            id={id}
            description={r.version === "Unreleased"
              ? "Merged, not yet published to npm."
              : <>{r.date}<Show when={r === latest}> <Badge tone="info">Latest</Badge></Show></>}
          >
            <For each={r.notes}>{(note) => <p>{inline(note)}</p>}</For>
            <For each={r.groups}>{(g) => (
              <SubSection title={g.title} id={`${id}-${g.title.toLowerCase()}`}>
                <ul><For each={g.items}>{(item) => <li>{inline(item)}</li>}</For></ul>
              </SubSection>
            )}</For>
          </Section>
        );
      }}</For>
    </PageShell>
  );
}
