import { PageShell } from "../../PageShell";
import "./Avatar.css";

const props = [
  ["src", "string", "-", "Image URL. When missing or it fails to load, the fallback shows."],
  ["alt", "string", "-", "Accessible name. Use the person's name; use empty string if a name is shown next to it."],
  ["name", "string", "-", "Used to derive initials for the fallback."],
  ["size", '"sm" | "md" | "lg"', '"md"', "24px, 40px or 56px."],
  ["shape", '"circle" | "square"', '"circle"', "Square uses the md radius, for organizations or workspaces."],
  ["class", "string", "-", "Extra class on the root element."],
];

export default function AvatarPage() {
  return (
    <PageShell title="Avatar" section="Components">
      <div class="av">
        <div class="av__notice">
          <p><strong>Planned, not yet implemented.</strong> Avatar is listed as planned in the registry. Nothing can be imported yet, and the examples below are static mockups. The API is a proposal and may change.</p>
        </div>

        <p>An avatar represents a person or entity with an image, falling back to initials when no image is available.</p>

        <h2>Anatomy</h2>
        <div class="av__row">
          <span class="av__a av__a--img" aria-hidden="true">AB</span>
          <span class="av__a">AB</span>
        </div>
        <ul>
          <li>Container: a fixed square with full or md radius, clipped to its shape.</li>
          <li>Image: fills the container, cropped with cover.</li>
          <li>Fallback: one or two uppercase initials on a soft primary background.</li>
        </ul>

        <h2>Sizes</h2>
        <div class="av__row">
          <span class="av__a av__a--sm">AB</span>
          <span class="av__a">AB</span>
          <span class="av__a av__a--lg">AB</span>
        </div>

        <h2>Shapes</h2>
        <div class="av__row">
          <span class="av__a">AB</span>
          <span class="av__a av__a--sq">AB</span>
        </div>

        <h2>Group</h2>
        <p>A group overlaps avatars with a surface-colored ring. Show a limited number and a count for the rest.</p>
        <div class="av__row">
          <span class="av__stack">
            <span class="av__a">AB</span>
            <span class="av__a">CD</span>
            <span class="av__a">EF</span>
            <span class="av__a">+4</span>
          </span>
        </div>

        <h2>Proposed props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            {props.map((p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>
            ))}
          </tbody>
        </table>

        <h2>Usage</h2>
        <h3>Do</h3>
        <ul>
          <li>Always provide a name so the initials fallback is meaningful.</li>
          <li>Use the same size for avatars in one list.</li>
          <li>Pair with a visible name where space allows.</li>
        </ul>
        <h3>Don't</h3>
        <ul>
          <li>Don't use avatars as decorative icons; use an icon instead.</li>
          <li>Don't rely on color alone to tell people apart.</li>
          <li>Don't stretch non-square images; crop them.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Images need an <code>alt</code> with the person's name. If the name is adjacent as text, use empty alt to avoid repetition.</li>
          <li>The initials fallback should be exposed with the full name as its accessible label, not read letter by letter.</li>
          <li>Initials text must meet 4.5:1 contrast against its background.</li>
          <li>If an avatar is clickable, wrap it in a button or link with a visible focus ring and a minimum 24px target.</li>
        </ul>
      </div>
    </PageShell>
  );
}
