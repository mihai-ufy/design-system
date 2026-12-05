import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mount, settle } from "../helpers";
import ChangelogPage, { parseChangelog } from "../../src/docs/pages/resources/Changelog";

const md = `# Changelog

Intro with a [link](https://example.com).

## [Unreleased]

### Added

- \`Button\` takes \`size\`.
- A long entry
  that wraps.

## [1.0.0] - 2026-01-02

First release.

### Fixed

- Something.

[Unreleased]: https://example.com/compare
`;

describe("Changelog page", () => {
  it("parses versions, dates, notes, groups and wrapped entries", () => {
    expect(parseChangelog(md)).toEqual([
      { version: "Unreleased", date: undefined, notes: [], groups: [{ title: "Added", items: ["`Button` takes `size`.", "A long entry that wraps."] }] },
      { version: "1.0.0", date: "2026-01-02", notes: ["First release."], groups: [{ title: "Fixed", items: ["Something."] }] },
    ]);
  });

  it("lists the package's current version as the latest release", async () => {
    const { version } = JSON.parse(readFileSync("package.json", "utf8"));
    const releases = parseChangelog(readFileSync("CHANGELOG.md", "utf8"));
    expect(releases.find((r) => r.version !== "Unreleased")?.version).toBe(version);
    for (const r of releases) expect(r.groups.every((g) => g.items.length > 0)).toBe(true);

    const { container } = mount(() => <ChangelogPage />);
    await settle();
    const latest = container.querySelector(`#v${version.replace(/\./g, "\\.")}`)!;
    expect(latest.textContent).toBe(version);
    expect(latest.closest("section")!.querySelector(".ds-badge")!.textContent).toBe("Latest");
    expect(container.querySelector("#unreleased-added + ul code")).not.toBeNull();
  });
});
