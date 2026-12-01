import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "../../../components/Carousel";
import "./Carousel.css";

const props: PropRow[] = [
  ["Carousel orientation", '"horizontal" | "vertical"', '"horizontal"', "Scroll axis; also selects which arrow keys navigate."],
  ["Carousel class", "string", "-", "Extra class names on the root region."],
  ["CarouselContent", "div props", "-", "Scroll-snap viewport. Focusable (tabindex 0) so arrow keys work."],
  ["CarouselItem", "div props", "-", "One slide (role=group, aria-roledescription=slide). Full width by default; override flex-basis for multiple per view."],
  ["CarouselPrevious / CarouselNext", "button props", "-", "Scroll one viewport. Auto-disabled at the ends. Children replace the default arrow icon."],
];

const slides = [1, 2, 3, 4, 5];

export default function CarouselPage() {
  return (
    <PageShell title="Carousel" section="Components" description="A series of slides using native CSS scroll-snap, with previous/next buttons and arrow-key navigation.">
      <Example class="car__demo" code={`<Carousel aria-label="Numbered slides">
  <CarouselContent>
    <CarouselItem>Slide 1</CarouselItem>
    <CarouselItem>Slide 2</CarouselItem>
    …
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>`}>
        <div class="car__wrap">
          <Carousel aria-label="Numbered slides">
            <CarouselContent>
              <For each={slides}>{(n) => <CarouselItem><div class="car__slide">Slide {n}</div></CarouselItem>}</For>
            </CarouselContent>
            <CarouselPrevious /><CarouselNext />
          </Carousel>
        </div>
      </Example>

      <Section title="Usage">
        <Code code={`import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "design-system";`} />
      </Section>

      <Section title="Vertical" description={<>Set <code>orientation="vertical"</code>; Up and Down then move between slides.</>}>
        <Example class="car__demo" code={`<Carousel orientation="vertical" aria-label="Vertical slides">
  <CarouselContent>…</CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>`}>
          <div class="car__wrap car__wrap--v">
            <Carousel orientation="vertical" aria-label="Vertical slides">
              <CarouselContent>
                <For each={slides}>{(n) => <CarouselItem><div class="car__slide">Slide {n}</div></CarouselItem>}</For>
              </CarouselContent>
              <CarouselPrevious /><CarouselNext />
            </Carousel>
          </div>
        </Example>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Use it for browsable media or cards where each item stands alone.", <>Give the carousel an <code>aria-label</code>.</>]}
          dont={["Hide critical content or required actions in later slides.", "Use it for a small set of items that fits on screen."]}
        />
      </Section>

      <Section title="Accessibility">
        <ul>
          <li>Root is <code>role="region"</code> with <code>aria-roledescription="carousel"</code>; slides are groups with <code>aria-roledescription="slide"</code>.</li>
          <li>Focus the viewport and press Left/Right (Up/Down when vertical) to move between slides.</li>
          <li>Buttons are labelled "Previous slide" / "Next slide" and disabled at the ends.</li>
          <li>Smooth scrolling is disabled under <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} label="Parts and props" />
      </Section>
    </PageShell>
  );
}
