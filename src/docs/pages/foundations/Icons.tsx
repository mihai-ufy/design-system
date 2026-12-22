import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, DocTable, Example, PropsTable, Section, SubSection } from "../../kit";
import { Button } from "../../../../packages/core/src/components/Button";
import { ToggleGroup } from "../../../../packages/core/src/components/ToggleGroup";
import { ICON_LIBRARIES, ICON_NAMES, Icon, IconProvider, type IconRenderProps } from "../../../../packages/icons/src/icons";
import { iconLibrary, iconLibraryId, setIconLibrary } from "../../iconLibrary";
import { href } from "../../router";
import { CREATE_PATH, ICONS_PATH } from "../../nav";
import "./Icons.css";

const SIZES = [
  ["xs", "--ds-icon-size-xs", "14px", "Badges, dense table cells, inline with small text"],
  ["sm", "--ds-icon-size-sm", "16px", "Buttons, inputs, menu items"],
  ["md", "--ds-icon-size-md", "20px", "Default: standalone icons, toolbars"],
  ["lg", "--ds-icon-size-lg", "24px", "Headers, navigation, empty states"],
  ["xl", "--ds-icon-size-xl", "32px", "Feature callouts and illustrations"],
] as const;

const HERO = ["search", "bell", "settings", "user", "mail", "calendar", "heart", "star", "folder", "download", "trash-2", "circle-check"] as const;

/** Demo override: a Solid component standing in for the "x" glyph. */
function SparkX(p: IconRenderProps) {
  return (
    <svg class={p.class} width={p.size} height={p.size} viewBox="0 0 24 24" aria-hidden={p["aria-hidden"]} aria-label={p["aria-label"]} role={p.role}>
      <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" />
    </svg>
  );
}

export default function IconsPage() {
  return (
    <PageShell
      title="Icons"
      section="Foundations"
      description={<>One <code>&lt;Icon&gt;</code> component with semantic names; the active set decides how each glyph looks, so you can switch Lucide for Tabler, Phosphor, Remix, Hugeicons or your own icons in one place.</>}
    >
      <Example class="icons__hero" label="Icons" code={`<Icon name="search" />
<Icon name="bell" />
<Icon name="settings" />`}>
        <For each={HERO}>{(n) => <Icon name={n} size="lg" />}</For>
      </Example>

      <Section title="Usage">
        <Code code={`import { Icon } from "@neaguio/design-system-icons";

<Icon name="search" />
<Icon name="triangle-alert" size="sm" label="Warning" />`} />
        <p>
          Components draw their own icons through the same set, so a swap restyles chevrons, close buttons and spinners
          everywhere. Need an icon outside the set? Browse and copy any of thousands in the <a href={href(ICONS_PATH)}>icon gallery</a>.
        </p>
      </Section>

      <Section title="The set" description={<>The {ICON_NAMES.length} names the design system uses (Lucide's vocabulary), drawn live with the docs' current library.</>}>
        <ToggleGroup class="icons__libs" aria-label="Docs icon library" size="sm" variant="outline" value={iconLibraryId()}
          onChange={(v) => v && setIconLibrary(v as string)} items={ICON_LIBRARIES.map((l) => ({ value: l.id, label: l.name }))} />
        <Example align="stretch" padding="sm" class="icons__grid" label={`${iconLibrary().name} icon set`}>
          <For each={ICON_NAMES}>{(n) => (
            <div class="icons__cell"><Icon name={n} size="lg" /><code>{n}</code></div>
          )}</For>
        </Example>
        <p class="icons__muted">
          Switching here changes the icons across these docs (and in Blocks and <a href={href(CREATE_PATH)}>Create</a>, where you can also pick one for your theme).
        </p>
      </Section>

      <Section title="Sizes" description="Five token sizes; pass a number for anything else.">
        <Example class="icons__row" minHeight={160} code={`<Icon name="search" size="xs" />
<Icon name="search" size="sm" />
<Icon name="search" />
<Icon name="search" size="lg" />
<Icon name="search" size="xl" />
<Icon name="search" size={40} />`}>
          <For each={SIZES}>{(s) => <div><Icon name="search" size={s[0]} />{s[0]}</div>}</For>
          <div><Icon name="search" size={40} />40</div>
        </Example>
        <DocTable columns={["Size", "Token", "Value", "Use"]}>
          <For each={SIZES}>{(s) => <tr><td>{s[0]}</td><td><code>{s[1]}</code></td><td>{s[2]}</td><td>{s[3]}</td></tr>}</For>
          <tr><td>stroke</td><td><code>--ds-icon-stroke</code></td><td>1.5</td><td>Line weight of stroke sets; filled sets ignore it</td></tr>
        </DocTable>
        <Code lang="css" title="Thicker lines everywhere" code={`:root { --ds-icon-stroke: 2; }`} />
      </Section>

      <Section title="Color" description={<>Icons paint with <code>currentColor</code>: set the text color of the icon or its parent.</>}>
        <Example class="icons__row" minHeight={160} code={`<span style={{ color: "var(--ds-success)" }}><Icon name="circle-check" size="lg" /></span>
<Icon name="circle-x" size="lg" style={{ color: "var(--ds-danger)" }} />`}>
          <div style={{ color: "var(--ds-text)" }}><Icon name="info" size="lg" />text</div>
          <div><Icon name="info" size="lg" />muted</div>
          <div style={{ color: "var(--ds-primary)" }}><Icon name="info" size="lg" />primary</div>
          <div style={{ color: "var(--ds-success)" }}><Icon name="circle-check" size="lg" />success</div>
          <div style={{ color: "var(--ds-danger)" }}><Icon name="circle-x" size="lg" />danger</div>
        </Example>
      </Section>

      <Section title="Swap the library" description={<>Wrap the app in <code>IconProvider</code> with another set; every <code>Icon</code> and component below it follows.</>}>
        <Code code={`import { IconProvider } from "@neaguio/design-system-icons";
import { tabler } from "@neaguio/design-system-icons/sets/tabler";

<IconProvider set={tabler}>
  <App />
</IconProvider>`} />
        <DocTable columns={["Library", "Import", "License", "Full library"]}>
          <For each={ICON_LIBRARIES}>{(l) => (
            <tr>
              <td><a href={l.homepage} target="_blank" rel="noreferrer">{l.name}</a></td>
              <td><code>{l.id === "lucide" ? `lucide from "@neaguio/design-system-icons"` : `${l.id} from "@neaguio/design-system-icons/sets/${l.id}"`}</code></td>
              <td>{l.license}</td>
              <td><code>{l.pkg}</code></td>
            </tr>
          )}</For>
        </DocTable>
        <p>
          Lucide is the default and ships with the icons package; each other set is a separate module of a few KB with the same
          names, so only the one you import ends up in your bundle. Compare them side by side in the <a href={href(ICONS_PATH)}>icon gallery</a>.
        </p>
      </Section>

      <Section title="Override single icons" description={<>Pass <code>icons</code> to patch a few glyphs on top of the current set, as SVG markup or Solid components.</>}>
        <Example class="icons__ctx" minHeight={160} code={`import { Icon, IconProvider, type IconRenderProps } from "@neaguio/design-system-icons";

function SparkX(p: IconRenderProps) {
  return (
    <svg class={p.class} width={p.size} height={p.size} viewBox="0 0 24 24" aria-hidden={p["aria-hidden"]}>
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.5" />
    </svg>
  );
}

<IconProvider icons={{
  x: SparkX,                                              // a Solid component
  heart: '<path fill="currentColor" d="M12 21 3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6z"/>', // SVG markup, 24×24
}}>
  <Icon name="x" /> <Icon name="heart" />
</IconProvider>`}>
          <span><Icon name="x" size="lg" /><Icon name="heart" size="lg" /> set</span>
          <Icon name="arrow-right" size="lg" class="icons__muted" />
          <IconProvider icons={{ x: SparkX, heart: '<path fill="currentColor" d="M12 21 3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6z"/>' }}>
            <span style={{ color: "var(--ds-primary)" }}><Icon name="x" size="lg" /><Icon name="heart" size="lg" /> overridden</span>
          </IconProvider>
        </Example>
        <p>
          Markup strings are drawn in the set's <code>viewBox</code> (24×24 for every bundled set except Phosphor's 256×256).
          Providers nest: an inner one patches only its subtree.
        </p>
      </Section>

      <Section title="Use any Solid icon components" description="Map semantic names to components from your own package or any Solid 2 icon library.">
        <Code code={`import { IconProvider, type IconDef, type IconName, type IconRenderProps } from "@neaguio/design-system-icons";
import { SearchIcon, CloseIcon } from "./my-icons";

// A renderer gets { class, size?, aria-hidden?, aria-label?, role? }.
const a11y = (p: IconRenderProps) => ({ "aria-hidden": p["aria-hidden"], "aria-label": p["aria-label"], role: p.role });

const mine: Partial<Record<IconName, IconDef>> = {
  search: (p) => <SearchIcon class={p.class} width={p.size} {...a11y(p)} />,
  x: (p) => <CloseIcon class={p.class} width={p.size} {...a11y(p)} />,
};

<IconProvider icons={mine}>…</IconProvider>`} />
        <p>
          Forward <code>class</code>: it carries <code>ds-icon</code> and the size class, so the component picks up the
          size tokens. Icon packages built for Solid 1.x (such as <code>lucide-solid</code>) don't run on Solid 2; copy the
          SVG from the <a href={href(ICONS_PATH)}>gallery</a> instead.
        </p>
      </Section>

      <Section title="Build a custom set" description={<>An <code>IconSet</code> is plain data; names you leave out fall back to Lucide.</>}>
        <Code code={`import type { IconSet } from "@neaguio/design-system-icons";

export const brand: IconSet = {
  id: "brand",
  name: "Brand",
  viewBox: "0 0 24 24",
  stroke: true, // stroke-drawn: the svg gets stroke-width: var(--ds-icon-stroke)
  icons: {
    search: '<g fill="none" stroke="currentColor"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></g>',
    // …
  },
};`} />
        <DocTable wrap columns={["Field", "Type", "Description"]} rows={[
          [<code>id</code>, <code>string</code>, "Stable id; also the ds-icon--<id> class on every svg."],
          [<code>name</code>, <code>string</code>, "Display name."],
          [<code>viewBox</code>, <code>string</code>, "viewBox for markup strings."],
          [<code>stroke</code>, <code>boolean</code>, <>Stroke set: weight comes from <code>--ds-icon-stroke</code>, so leave <code>stroke-width</code> out of the markup.</>],
          [<code>icons</code>, <code>Partial&lt;Record&lt;IconName, IconDef&gt;&gt;</code>, "SVG markup strings or Solid components per semantic name."],
        ]} />
        <p>
          The bundled sets are generated from the <code>@iconify-json</code> packages by <code>npm run icons:gen</code>
          (<code>scripts/icons/map.mjs</code> maps each name per library).
        </p>
      </Section>

      <Section title="Right-to-left" description={<>Add <code>ds-icon--mirror-rtl</code> to directional icons so they flip under <code>dir="rtl"</code>.</>}>
        <Example class="icons__ctx" minHeight={160} code={`<Icon name="arrow-right" class="ds-icon--mirror-rtl" />
<Icon name="chevron-left" class="ds-icon--mirror-rtl" />`}>
          <span class="icons__dir" dir="ltr">LTR <Icon name="arrow-right" class="ds-icon--mirror-rtl" /> <Icon name="chevron-left" class="ds-icon--mirror-rtl" /></span>
          <span class="icons__dir" dir="rtl">RTL <Icon name="arrow-right" class="ds-icon--mirror-rtl" /> <Icon name="chevron-left" class="ds-icon--mirror-rtl" /></span>
        </Example>
        <p>Only mirror icons that point somewhere (arrows, chevrons, “back”). Clocks, checkmarks and logos keep their orientation.</p>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={[
            <>Use the semantic name for what the icon means (<code>trash-2</code> for delete), not how it looks.</>,
            <>Match the icon size to the adjacent text and keep a <code>--ds-space-2</code> gap.</>,
            "Swap libraries with IconProvider instead of importing glyphs per component.",
          ]}
          dont={[
            "Mix filled and outline sets in one interface.",
            "Rely on an icon or its color alone to convey meaning; add a label.",
            "Set stroke-width per icon; change --ds-icon-stroke instead.",
          ]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Without <code>label</code> an icon is decorative: it gets <code>aria-hidden="true"</code> and is skipped by screen readers.</li>
          <li>With <code>label</code> it becomes <code>role="img"</code> with that <code>aria-label</code>; use it when the icon carries meaning on its own (a status, a warning).</li>
          <li>For icon-only buttons, label the button and keep the icon decorative.</li>
        </ul>
        <Example class="icons__ctx" minHeight={120} code={`<Button shape="circle" variant="ghost" aria-label="Settings">
  <Icon name="settings" />
</Button>
<Icon name="triangle-alert" label="Warning" />`}>
          <Button shape="circle" variant="ghost" aria-label="Settings"><Icon name="settings" /></Button>
          <span style={{ color: "var(--ds-warning-text)" }}><Icon name="triangle-alert" label="Warning" /></span>
        </Example>
      </Section>

      <Section title="API reference">
        <SubSection title="Icon">
          <PropsTable rows={[
            ["name", "IconName", "-", <>One of <code>ICON_NAMES</code> (Lucide vocabulary). The active set decides the glyph; missing names fall back to Lucide.</>],
            ["size", `"xs" | "sm" | "md" | "lg" | "xl" | number`, `"md"`, "Token size (14, 16, 20, 24, 32px) or a px number."],
            ["label", "string", "-", "Accessible name. Omit for decorative icons (aria-hidden)."],
            ["class", "string", "-", <>Extra classes, e.g. <code>ds-icon--mirror-rtl</code>.</>],
            ["style", "JSX.CSSProperties", "-", "Inline styles on the svg."],
          ]} />
        </SubSection>
        <SubSection title="IconProvider">
          <PropsTable label="IconProvider props" rows={[
            ["set", "IconSet", "parent set", <>A whole set, e.g. <code>tabler</code> from <code>@neaguio/design-system-icons/sets/tabler</code>. Lucide is in the icons package root.</>],
            ["icons", "Partial<Record<IconName, IconDef>>", "-", "Per-icon overrides layered on the set: SVG markup strings or Solid components."],
            ["children", "JSX.Element", "-", "The subtree that draws with this set."],
          ]} />
          <p>
            Also exported: <code>useIconSet()</code> (accessor for the active set), <code>ICON_NAMES</code>,
            <code> ICON_LIBRARIES</code> (id, name, license, homepage, npm package and a lazy <code>load()</code> per library) and the types
            <code> IconSet</code>, <code>IconDef</code>, <code>IconRenderProps</code>, <code>IconName</code>.
          </p>
        </SubSection>
      </Section>
    </PageShell>
  );
}
