import { For } from "solid-js";
import { PageShell } from "../../PageShell";
import { Code, DoDont, Example, PropsTable, Section, type PropRow } from "../../kit";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "../../../../packages/core/src/components/Carousel";
import { Avatar } from "../../../../packages/core/src/components/Avatar";
import { Badge } from "../../../../packages/core/src/components/Badge";
import { Button } from "../../../../packages/core/src/components/Button";
import { Card } from "../../../../packages/core/src/components/Card";
import { Checkbox } from "../../../../packages/core/src/components/Checkbox";
import { Menu } from "../../../../packages/core/src/components/Menu";
import { Progress } from "../../../../packages/core/src/components/Progress";
import { Select } from "../../../../packages/core/src/components/Select";
import { Slider } from "../../../../packages/core/src/components/Slider";
import { Switch } from "../../../../packages/core/src/components/Switch";
import { TextField } from "../../../../packages/core/src/components/TextField";
import { Tooltip } from "../../../../packages/core/src/components/Tooltip";
import "./Carousel.css";

const props: PropRow[] = [
  ["Carousel orientation", '"horizontal" | "vertical"', '"horizontal"', "Scroll axis; also selects which arrow keys navigate. Any other value reads as \"horizontal\"."],
  ["Carousel class", "string", "-", "Extra class names on the root region. A non-string class draws none."],
  ["Carousel ...rest", "div attributes", "-", "aria-label (give every carousel one), id, style and so on go to the root. Your onKeyDown runs first; call preventDefault() to skip the built-in keys."],
  ["--ds-carousel-control-offset", "CSS length", "var(--ds-space-2)", "Inset of the prev/next buttons. Negative values (e.g. -44px) move them outside the slides."],
  ["CarouselContent", "div props", "-", "Scroll-snap viewport. Focusable (tabindex 0) so arrow keys, Home and End work; ref is forwarded. A vertical carousel needs a height on it."],
  ["CarouselItem", "div props", "-", "One slide (role=group, aria-roledescription=slide, labelled \"n of m\" unless you pass aria-label). Full width by default; set flex-basis for several per view."],
  ["CarouselPrevious / CarouselNext", "button props", "-", "Page by one viewport and land on a slide; rapid clicks add up. aria-disabled at the ends so focus stays put. Always type=\"button\"; a blank aria-label keeps the default name, and only boolean true disables. Children replace the default arrow icon; your onClick runs first, and preventDefault() skips the scroll."],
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
              <CarouselItem><div class="car__slide">https://example.com/releases/2.4/announcement</div></CarouselItem>
            </CarouselContent>
            <CarouselPrevious /><CarouselNext />
          </Carousel>
        </div>
      </Example>

      <Section title="Usage">
        <Code code={`import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@neaguio/design-system";`} />
      </Section>

      <Section title="Vertical" description={<>Set <code>orientation="vertical"</code> and give <code>CarouselContent</code> a height; Up and Down then move between slides.</>}>
        <Example class="car__demo" code={`<Carousel orientation="vertical" aria-label="Vertical slides">
  <CarouselContent style={{ height: "160px" }}>…</CarouselContent>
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

      <Section title="With cards" description="Set a flex-basis on CarouselItem for several cards per view; controls inside keep their own arrow keys.">
        <Example class="car__demo" code={`<Carousel aria-label="Project cards" style={{ "--ds-carousel-control-offset": "-44px" }}>
  <CarouselContent>
    <CarouselItem style={{ "flex-basis": "50%" }}>
      <Card title="Design review" footer={<Button size="sm">Join</Button>}>
        <TextField label="Note" placeholder="Add a note" />
      </Card>
    </CarouselItem>
    …
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>`}>
          <div class="car__wrap car__wrap--cards">
            <Carousel aria-label="Project cards">
              <CarouselContent>
                <CarouselItem class="car__cell">
                  <Card class="car__card" title="Design review" footer={<><Badge tone="info" size="sm">Today, 14:00</Badge><Button size="sm">Join</Button></>}>
                    <div class="car__people">
                      <Avatar name="Ada Lovelace" size="sm" />
                      <Avatar name="Grace Hopper" size="sm" />
                      <Avatar name="Alan Turing" size="sm" />
                    </div>
                    <TextField label="Note" placeholder="Add a note" />
                  </Card>
                </CarouselItem>
                <CarouselItem class="car__cell">
                  <Card class="car__card" title="Playback" footer={<><span>Living room</span><Tooltip content="Sync with all speakers"><Button size="sm" variant="secondary">Sync</Button></Tooltip></>}>
                    <Slider label="Volume" defaultValue={40} showValue format={(v) => `${v}%`} />
                    <Switch label="Shuffle" size="sm" />
                  </Card>
                </CarouselItem>
                <CarouselItem class="car__cell">
                  <Card class="car__card" title="Release 2.4" footer={<><Badge tone="success" size="sm">On track</Badge><Menu aria-label="Release actions" trigger="⋯" items={[{ label: "Edit" }, { label: "Duplicate" }, { type: "separator" }, { label: "Archive", danger: true }]} /></>}>
                    <Progress label="Tasks done" value={68} showValue />
                    <Checkbox label="Notify me on ship" size="sm" />
                  </Card>
                </CarouselItem>
                <CarouselItem class="car__cell">
                  <Card class="car__card" title="Workspace" footer={<><span>3 of 5 seats</span><Button size="sm" variant="ghost">Invite</Button></>}>
                    <Select label="Plan" size="sm" defaultValue="team" options={[{ value: "free", label: "Free" }, { value: "team", label: "Team" }, { value: "enterprise", label: "Enterprise" }]} />
                    <Switch label="Single sign-on" size="sm" defaultChecked />
                  </Card>
                </CarouselItem>
                <CarouselItem class="car__cell">
                  <Card class="car__card" title="Storage" footer={<><span>Renews 1 Jan</span><Button size="sm" variant="secondary">Upgrade</Button></>}>
                    <Progress label="Used" value={82} showValue />
                    <Checkbox label="Warn me at 90%" size="sm" defaultChecked />
                  </Card>
                </CarouselItem>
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
          <li>Focus the viewport and press Left/Right (Up/Down when vertical) to page like the buttons, which take the same keys; Home and End jump to the ends. In right-to-left pages Left and Right swap. Arrow keys inside slide controls (text fields, sliders, menus) are left to those controls.</li>
          <li>Tabbing to a control in a hidden slide scrolls that slide into view.</li>
          <li>Buttons are labelled "Previous slide" / "Next slide" and use <code>aria-disabled</code> at the ends, so a focused button keeps focus.</li>
          <li>A visually hidden live region announces "Slide n of m" after each move.</li>
          <li>Smooth scrolling is disabled under <code>prefers-reduced-motion</code>.</li>
        </ul>
      </Section>

      <Section title="API reference">
        <PropsTable rows={props} label="Parts and props" />
      </Section>
    </PageShell>
  );
}
