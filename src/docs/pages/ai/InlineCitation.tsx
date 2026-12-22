import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { InlineCitation, InlineCitationText, InlineCitationCard, type CitationSource } from "../../../../packages/core/src/components/ai/InlineCitation";
import "./InlineCitation.css";

const cardProps: PropRow[] = [
  ["sources", "CitationSource[]", "-", "Required, at least one usable one (a non-blank, non-dangerous URL); sources without one are dropped, and if none remain the card draws nothing. The badge shows the first source's host without www. (a URL that doesn't parse, such as a relative one, as is) plus +N for the others, and links to it in a new tab."],
  ["openDelay", "number", "150", "Milliseconds the pointer or focus rests on the badge before the card opens. A non-finite value reads as the default, a negative one opens at once. It closes 150 ms after both have left; Escape and a press outside close it at once."],
  ["children", "JSX.Element", "-", "Card content in place of the default arrows, counter and current source."],
];

const partRows: PropRow[] = [
  ["InlineCitation", "span props", "-", "Inline wrapper (<span>) around the cited text and its card; class and other attributes go on it."],
  ["InlineCitationText", "span props", "-", "The cited phrase, on a soft primary background; class and other attributes go on its <span>."],
  ["InlineCitationSource", "CitationSource", "-", "Source block: the title, the URL as a link (new tab), then description and meta when given; e.g. for custom card children. Takes no class or other attributes."],
];

const sourceRows: PropRow[] = [
  ["title", "string", "-", "Bold first line."],
  ["url", "string", "-", "Linked under the title (new tab); the first source's host is the badge text."],
  ["description", "string", "-", "Summary, clamped to three lines."],
  ["meta", "string", "-", "Small muted line at the end, e.g. author or publication."],
];

const mdn: CitationSource = { title: "Using the Fetch API", url: "https://developer.mozilla.org/docs/Web/API/Fetch_API/Using_Fetch", description: "Fetch provides a JavaScript interface for accessing and manipulating parts of the HTTP pipeline, such as requests and responses.", meta: "MDN Web Docs" };
const web: CitationSource = { title: "Cancelling in-flight requests", url: "https://web.dev/articles/cancel-fetch", description: "AbortController lets you cancel one or more requests without waiting for them to settle.", meta: "web.dev, 2023" };
const spec: CitationSource = { title: "Fetch Living Standard", url: "https://fetch.spec.whatwg.org/", description: "The Fetch standard defines requests, responses, and the process that binds them.", meta: "WHATWG" };

export default function InlineCitationPage() {
  return (
    <PageShell title="Inline Citation" section="AI Elements" description="Marks a phrase in AI-written text and reveals its sources in a card on hover or keyboard focus.">
      <Example align="stretch" code={`const mdn: CitationSource = { title: "Using the Fetch API", url: "https://developer.mozilla.org/docs/Web/API/Fetch_API/Using_Fetch", description: "Fetch provides a JavaScript interface for accessing and manipulating parts of the HTTP pipeline, such as requests and responses.", meta: "MDN Web Docs" };
const web: CitationSource = { title: "Cancelling in-flight requests", url: "https://web.dev/articles/cancel-fetch", description: "AbortController lets you cancel one or more requests without waiting for them to settle.", meta: "web.dev, 2023" };
const spec: CitationSource = { title: "Fetch Living Standard", url: "https://fetch.spec.whatwg.org/", description: "The Fetch standard defines requests, responses, and the process that binds them.", meta: "WHATWG" };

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
</p>`}>
        <p class="icp__text">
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
      </Example>

      <Section title="Usage">
        <Code code={`import {
  InlineCitation,
  InlineCitationText,
  InlineCitationCard,
} from "@neaguio/design-system";

<InlineCitation>
  <InlineCitationText>Responses expose a readable body stream</InlineCitationText>
  <InlineCitationCard
    sources={[{ title: "Using the Fetch API", url: "https://…" }]}
  />
</InlineCitation>`} />
      </Section>

      <Section title="Multiple sources" description="Pass several sources to one card: the badge shows the first host and +2, and the card's arrows page through them, wrapping around.">
        <Example minHeight={300} code={`<InlineCitation>
  <InlineCitationText>Backed by three sources</InlineCitationText>
  <InlineCitationCard sources={[web, mdn, spec]} />
</InlineCitation>`}>
          <p class="icp__text">
            <InlineCitation>
              <InlineCitationText>Backed by three sources</InlineCitationText>
              <InlineCitationCard sources={[web, mdn, spec]} />
            </InlineCitation>
          </p>
        </Example>
      </Section>

      <Section title="In a narrow host" description="A long, unbreakable title or URL breaks inside the card instead of pushing the host sideways, and the card caps at the viewport.">
        <Example minHeight={300} code={`<div style={{ width: "200px", "max-width": "100%" }}>
  <InlineCitation>
    <InlineCitationText>Backed by a long source name</InlineCitationText>
    <InlineCitationCard sources={[{ title: "The-Extremely-Long-Unbreakable-Source-Title-Without-Spaces", url: "https://example.com/some/very/long/path/that/keeps/going/and/going", description: "A description with one unbreakablewordthatmustbreakinsideacard." }]} />
  </InlineCitation>
</div>`}>
          <div style={{ width: "200px", "max-width": "100%" }}>
            <InlineCitation>
              <InlineCitationText>Backed by a long source name</InlineCitationText>
              <InlineCitationCard sources={[{ title: "The-Extremely-Long-Unbreakable-Source-Title-Without-Spaces", url: "https://example.com/some/very/long/path/that/keeps/going/and/going", description: "A description with one unbreakablewordthatmustbreakinsideacard." }]} />
            </InlineCitation>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Place the card right after the claim it supports.", "Pass several sources to one card when they back the same claim."]}
          dont={["Hide essential information only inside the hover card; the badge also links to the first source.", "Rely on the card on touch screens: they have no hover, and a tap on the badge opens the first source."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The badge is a real link to the first source (it opens in a new tab), named after the host and the extra source count ("Source: web.dev and 2 more").</li>
          <li>The card opens on keyboard focus as well as hover, after <code>openDelay</code> either way. Escape or a press outside closes it at once, and it closes 150 ms after the pointer and focus have left. Escape from inside the card gives focus back to the badge.</li>
          <li>While it is open, Tab from the badge reaches the previous/next arrows and the source link, then moves on to the rest of the page; Shift+Tab from the card's first control goes back to the badge.</li>
          <li>The card has no role and the badge doesn't reference it (no <code>aria-describedby</code> or <code>aria-expanded</code>): screen readers don't announce it with the badge; Tab from the badge moves into it.</li>
          <li>Carousel buttons are labelled and the position (2/3) is a polite live region.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="InlineCitationCard"><PropsTable rows={cardProps} /></SubSection>
        <SubSection title="Other parts"><PropsTable rows={partRows} /></SubSection>
        <SubSection title="CitationSource"><PropsTable rows={sourceRows} /></SubSection>
      </Section>
    </PageShell>
  );
}
