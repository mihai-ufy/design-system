import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, SubSection, type PropRow } from "../../kit";
import { InlineCitation, InlineCitationText, InlineCitationCard, type CitationSource } from "../../../components/ai/InlineCitation";
import "./InlineCitation.css";

const cardProps: PropRow[] = [
  ["sources", "CitationSource[]", "-", "Sources: { title, url, description?, meta? }. The badge shows the first host plus +N."],
  ["openDelay", "number", "150", "Hover delay in ms before the card opens."],
  ["children", "JSX.Element", "-", "Replaces the default source carousel."],
];

const partRows: PropRow[] = [
  ["InlineCitation", "span props", "-", "Inline wrapper around the cited text and its card."],
  ["InlineCitationText", "span props", "-", "Highlights the cited phrase."],
  ["InlineCitationSource", "CitationSource", "-", "Standalone source block (title, URL, description), e.g. for custom card children."],
];

const mdn: CitationSource = { title: "Using the Fetch API", url: "https://developer.mozilla.org/docs/Web/API/Fetch_API/Using_Fetch", description: "Fetch provides a JavaScript interface for accessing and manipulating parts of the HTTP pipeline, such as requests and responses.", meta: "MDN Web Docs" };
const web: CitationSource = { title: "Cancelling in-flight requests", url: "https://web.dev/articles/cancel-fetch", description: "AbortController lets you cancel one or more requests without waiting for them to settle.", meta: "web.dev, 2023" };
const spec: CitationSource = { title: "Fetch Living Standard", url: "https://fetch.spec.whatwg.org/", description: "The Fetch standard defines requests, responses, and the process that binds them.", meta: "WHATWG" };

export default function InlineCitationPage() {
  return (
    <PageShell title="Inline Citation" section="AI Elements" description="Marks a phrase in AI-written text and reveals its sources in a card on hover or keyboard focus.">
      <Example align="stretch" code={`<InlineCitation>
  <InlineCitationText>Requests can be cancelled with an AbortSignal</InlineCitationText>
  <InlineCitationCard sources={[web, mdn, spec]} />
</InlineCitation>`}>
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

      <Section title="Multiple sources" description="Pass several sources to one card; they can be paged through.">
        <Example minHeight={300} code={`<InlineCitationCard sources={[web, mdn, spec]} />`}>
          <p class="icp__text">
            <InlineCitation>
              <InlineCitationText>Backed by three sources</InlineCitationText>
              <InlineCitationCard sources={[web, mdn, spec]} />
            </InlineCitation>
          </p>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Place the card right after the claim it supports.", "Pass several sources to one card when they back the same claim."]}
          dont={["Hide essential information only inside the hover card; the badge also links to the first source."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>The badge is a real link with an accessible name listing the host and extra source count.</li>
          <li>The card opens on keyboard focus as well as hover and closes with Escape.</li>
          <li>While it is open, Tab from the badge reaches the previous/next arrows and the source link, then moves on to the rest of the page.</li>
          <li>Carousel buttons are labelled and the current position is announced politely.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <SubSection title="InlineCitationCard"><PropsTable rows={cardProps} /></SubSection>
        <SubSection title="Other parts"><PropsTable rows={partRows} /></SubSection>
      </Section>
    </PageShell>
  );
}
