import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Avatar, AvatarGroup } from "../../../components/Avatar";
import "./Avatar.css";

const IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='#6b8cf5'/><circle cx='20' cy='16' r='7' fill='#fff'/><rect x='8' y='26' width='24' height='14' rx='7' fill='#fff'/></svg>`);

const props = [
  ["src", "string", "—", "Image URL; initials show if absent or it fails to load"],
  ["name", "string", "—", "Required. Accessible name and source of initials"],
  ["size", '"xs" | "sm" | "md" | "lg" | "xl"', '"md"', "20, 24, 32, 40 or 64px"],
  ["shape", '"circle" | "square"', '"circle"', "Square uses the md radius"],
  ["fallback", "JSX.Element", "initials", "Custom fallback content"],
];

export default function AvatarPage() {
  return (
    <PageShell title="Avatar" section="Components">
      <div class="avt">
        <p>An avatar represents a person or entity with an image, falling back to initials when no image is available.</p>

        <h2>Image and fallback</h2>
        <div class="avt__row">
          <Avatar name="Ada Lovelace" src={IMG} />
          <Avatar name="Grace Hopper" />
          <Avatar name="Alan Turing" src="/broken.png" />
          <Avatar name="Linus" />
        </div>

        <h2>Sizes</h2>
        <div class="avt__row">
          <For each={["xs", "sm", "md", "lg", "xl"] as const}>{(s) => <Avatar name="Ada Lovelace" size={s} src={IMG} />}</For>
        </div>

        <h2>Shapes</h2>
        <div class="avt__row">
          <Avatar name="Ada Lovelace" src={IMG} size="lg" />
          <Avatar name="Ada Lovelace" src={IMG} size="lg" shape="square" />
          <Avatar name="Grace Hopper" size="lg" shape="square" />
        </div>

        <h2>Group</h2>
        <div class="avt__row">
          <AvatarGroup>
            <Avatar name="Ada Lovelace" src={IMG} />
            <Avatar name="Grace Hopper" />
            <Avatar name="Alan Turing" />
            <Avatar name="Margaret Hamilton" />
          </AvatarGroup>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td>{p[2]}</td><td>{p[3]}</td></tr>}</For>
          </tbody>
        </table>

        <h2>Guidance</h2>
        <ul>
          <li>Do use square images cropped around the subject; they are cover-fitted.</li>
          <li>Do use AvatarGroup for stacked participants and summarize overflow with a count avatar via <code>fallback</code>.</li>
          <li>Don't use avatars as decoration or for content images.</li>
          <li>Don't rely on color alone to tell people apart; keep names available nearby.</li>
        </ul>

        <h2>Accessibility</h2>
        <p>The avatar exposes <code>role="img"</code> with the name as its label, and the inner image is hidden from assistive tech to avoid duplicate announcements. When the name is already printed beside the avatar, the label is redundant but harmless.</p>
      </div>
    </PageShell>
  );
}
