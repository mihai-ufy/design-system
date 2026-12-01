import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "../../../components/Carousel";
import "./Carousel.css";

const props = [
  ["Carousel orientation", '"horizontal" | "vertical"', '"horizontal"', "Scroll axis; also selects which arrow keys navigate."],
  ["Carousel class", "string", "-", "Extra class names on the root region."],
  ["CarouselContent", "div props", "-", "Scroll-snap viewport. Focusable (tabindex 0) so arrow keys work."],
  ["CarouselItem", "div props", "-", "One slide (role=group, aria-roledescription=slide). Full width by default; override flex-basis for multiple per view."],
  ["CarouselPrevious / CarouselNext", "button props", "-", "Scroll one viewport. Auto-disabled at the ends. Children replace the default arrow icon."],
];

const slides = [1, 2, 3, 4, 5];

export default function CarouselPage() {
  return (
    <PageShell title="Carousel" section="Components">
      <div class="car">
        <p>Carousel shows a series of slides using native CSS scroll-snap, with previous/next buttons and arrow-key navigation.</p>

        <h2>Horizontal</h2>
        <div class="car__wrap">
          <Carousel aria-label="Numbered slides">
            <CarouselContent>
              <For each={slides}>{(n) => <CarouselItem><div class="car__slide">Slide {n}</div></CarouselItem>}</For>
            </CarouselContent>
            <CarouselPrevious /><CarouselNext />
          </Carousel>
        </div>

        <h2>Vertical</h2>
        <div class="car__wrap car__wrap--v">
          <Carousel orientation="vertical" aria-label="Vertical slides">
            <CarouselContent>
              <For each={slides}>{(n) => <CarouselItem><div class="car__slide">Slide {n}</div></CarouselItem>}</For>
            </CarouselContent>
            <CarouselPrevious /><CarouselNext />
          </Carousel>
        </div>

        <h2>Props</h2>
        <table>
          <thead><tr><th>Part / prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
          <tbody>
            <For each={props}>{(p) => (
              <tr><td><code>{p[0]}</code></td><td><code>{p[1]}</code></td><td><code>{p[2]}</code></td><td>{p[3]}</td></tr>
            )}</For>
          </tbody>
        </table>

        <h2>Usage</h2>
        <ul>
          <li>Do use it for browsable media or cards where each item stands alone.</li>
          <li>Do give the carousel an <code>aria-label</code>.</li>
          <li>Don't hide critical content or required actions in later slides.</li>
          <li>Don't use it for a small set of items that fits on screen.</li>
        </ul>

        <h2>Accessibility</h2>
        <ul>
          <li>Root is <code>role="region"</code> with <code>aria-roledescription="carousel"</code>; slides are groups with <code>aria-roledescription="slide"</code>.</li>
          <li>Focus the viewport and press Left/Right (Up/Down when vertical) to move between slides.</li>
          <li>Buttons are labelled "Previous slide" / "Next slide" and disabled at the ends.</li>
          <li>Smooth scrolling is disabled under <code>prefers-reduced-motion</code>.</li>
        </ul>
      </div>
    </PageShell>
  );
}
