import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { InlineCitation, InlineCitationText, InlineCitationCard, type CitationSource } from "../../../components/ai/InlineCitation";
import "./InlineCitation.css";

const props = [
  ["InlineCitation", "span props", "-", "Inline wrapper around the cited text and its card."],
  ["InlineCitationText", "span props", "-", "Highlights the cited phrase."],
  ["InlineCitationCard.sources", "CitationSource[]", "-", "Sources: title, url, description?, meta?. Badge shows first host plus +N."],
  ["InlineCitationCard.openDelay", "number", "150", "Hover delay in ms before the card opens."],
  ["InlineCitationCard.children", "JSX.Element", "-", "Replaces the default source carousel."],
  ["InlineCitationSource", "CitationSource", "-", "Standalone source block (title, URL, description)."],
];

const mdn: CitationSource = { title: "Using the Fetch API", url: "https://developer.mozilla.org/docs/Web/API/Fetch_API/Using_Fetch", description: "Fetch provides a JavaScript interface for accessing and manipulating parts of the HTTP pipeline, such as requests and responses.", meta: "MDN Web Docs" };
const web: CitationSource = { title: "Cancelling in-flight requests", url: "https://web.dev/articles/cancel-fetch", description: "AbortController lets you cancel one or more requests without waiting for them to settle.", meta: "web.dev, 2023" };
const spec: CitationSource = { title: "Fetch Living Standard", url: "https://fetch.spec.whatwg.org/", description: "The Fetch standard defines requests, responses, and the process that binds them.", meta: "WHATWG" };

export default function InlineCitationPage() {
  return (
    <PageShell title="Inline Citation" section="AI Elements">
      <div class="icp">
        <p>Inline Citation marks a phrase in AI-written text and reveals its sources in a card on hover or keyboard focus. Multiple sources can be paged through.</p>
        <h2>Examples</h2>
        <div class="icp__demo">
          <p>
            Modern browsers expose network access through a promise-based API.{" "}
            <InlineCitation>
              <InlineCitationText>Requests can be cancelled with an AbortSignal</InlineCitationText>
              <InlineCitationCard sources={[web, mdn, spec]} />
            </InlineCitation>
            {" "}and the same primitives underpin the platform's streaming responses.{" "}
            <InlineCitation>
              <InlineCitationText>Responses expose a readable body stream</InlineCitationText>
              <InlineCitationCard sources={[mdn]} />
            </InlineCitation>
          </p>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do place the card right after the claim it supports.</li>
          <li>Do pass several sources to one card when they back the same claim.</li>
          <li>Don't hide essential information only inside the hover card; the badge also links to the first source.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>The badge is a real link with an accessible name listing the host and extra source count.</li>
          <li>The card opens on keyboard focus as well as hover and closes with Escape.</li>
          <li>Carousel buttons are labelled and the current position is announced politely.</li>
        </ul>
      </div>
    </PageShell>
  );
}
