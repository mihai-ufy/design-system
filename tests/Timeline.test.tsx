import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineOppositeContent, TimelineSeparator } from "../packages/core/src/components/Timeline";
import { Icon } from "@neaguio/design-system-icons/Icon";
import { check } from "@neaguio/design-system-icons/glyphs";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-timeline");
const items = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>(".ds-timeline-item")];
const dot = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-timeline__dot");

function Sample(props: Record<string, unknown> = {}) {
  return (
    <Timeline aria-label="History" {...props}>
      <TimelineItem>
        <TimelineSeparator>
          <TimelineDot color="primary" />
          <TimelineConnector />
        </TimelineSeparator>
        <TimelineContent>First</TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineSeparator>
          <TimelineConnector />
          <TimelineDot variant="outlined" color="success"><Icon name="check" fallback={check} size="xs" /></TimelineDot>
          <TimelineConnector />
        </TimelineSeparator>
        <TimelineContent>Second</TimelineContent>
      </TimelineItem>
    </Timeline>
  );
}

describe("Timeline", () => {
  it("renders an ordered list of items with separator, dot, connector and content in order", () => {
    const { container } = mount(() => <Sample />);
    const ol = root(container)!;
    expect(ol.tagName).toBe("OL");
    expect(ol.getAttribute("aria-label")).toBe("History");
    expect(ol.className).toBe("ds-timeline ds-timeline--right ds-timeline--large");
    expect(items(container)).toHaveLength(2);
    expect(items(container)[0].querySelector(".ds-timeline__separator")).not.toBeNull();
    expect(items(container)[0].querySelector(".ds-timeline__dot")!.className).toBe("ds-timeline__dot ds-timeline__dot--filled ds-timeline__dot--primary");
    expect(items(container)[0].querySelectorAll(".ds-timeline__connector")).toHaveLength(1);
    expect(items(container)[0].querySelector(".ds-timeline__content")!.textContent).toBe("First");
    expect(items(container)[1].querySelector(".ds-timeline__dot")!.className).toBe("ds-timeline__dot ds-timeline__dot--outlined ds-timeline__dot--success");
    expect(items(container)[1].querySelectorAll(".ds-timeline__connector")).toHaveLength(2);
  });

  it("unknown position and size read as right and large, and a blank aria-label draws no attribute", () => {
    const { container } = mount(() => <Sample position={"diagonal" as never} size={"huge" as never} aria-label={"   " as never} />);
    const ol = root(container)!;
    expect(ol.className).toBe("ds-timeline ds-timeline--right ds-timeline--large");
    expect(ol.hasAttribute("aria-label")).toBe(false);
    expect(ol.getAttribute("data-position")).toBe("right");
  });

  it("applies known positions and sizes, forwarding id and data attributes", () => {
    const { container } = mount(() => <Sample position="alternate" size="small" id="tl" data-x="1" />);
    const ol = root(container)!;
    expect(ol.className).toBe("ds-timeline ds-timeline--alternate ds-timeline--small");
    expect(ol.getAttribute("id")).toBe("tl");
    expect(ol.getAttribute("data-x")).toBe("1");
  });

  it("places parts by role, not DOM order: content before separator still renders, with opposite on the other side", () => {
    const { container } = mount(() => (
      <Timeline>
        <TimelineItem>
          <TimelineContent>Event</TimelineContent>
          <TimelineOppositeContent>2026-01-01</TimelineOppositeContent>
          <TimelineSeparator><TimelineDot /></TimelineSeparator>
        </TimelineItem>
      </Timeline>
    ));
    const item = items(container)[0];
    expect(item.querySelector(".ds-timeline__content")!.textContent).toBe("Event");
    expect(item.querySelector(".ds-timeline__opposite")!.textContent).toBe("2026-01-01");
    expect(item.querySelector(".ds-timeline__dot")!.className).toBe("ds-timeline__dot ds-timeline__dot--filled ds-timeline__dot--inherit");
  });

  it("unknown dot variant and colour read as filled and inherit; a blank dot still draws", () => {
    const { container } = mount(() => <Timeline><TimelineItem><TimelineSeparator><TimelineDot variant={"ring" as never} color={"purple" as never} /></TimelineSeparator><TimelineContent>Event</TimelineContent></TimelineItem></Timeline>);
    expect(dot(container)!.className).toBe("ds-timeline__dot ds-timeline__dot--filled ds-timeline__dot--inherit");
    expect(dot(container)!.textContent).toBe("");
  });

  it("connectors are aria-hidden, and an item size overrides the timeline size", () => {
    const { container } = mount(() => (
      <Timeline size="small">
        <TimelineItem size="large"><TimelineSeparator><TimelineConnector /><TimelineDot /></TimelineSeparator><TimelineContent>Event</TimelineContent></TimelineItem>
        <TimelineItem size={"huge" as never}><TimelineSeparator><TimelineDot /></TimelineSeparator><TimelineContent>Next</TimelineContent></TimelineItem>
      </Timeline>
    ));
    const [first, second] = items(container);
    expect(first.className).toContain("ds-timeline-item--large");
    expect(second.className).toContain("ds-timeline-item--small");
    expect(first.querySelector(".ds-timeline__connector")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("draws nothing for blank content, separator or item, and a custom class lands on the root", () => {
    expect(root(mount(() => <Timeline>{""}</Timeline>).container)).toBeNull();
    expect(root(mount(() => <Timeline>   </Timeline>).container)).toBeNull();
    const { container } = mount(() => (
      <Timeline class="wide">
        <TimelineItem>
          <TimelineSeparator>{""}</TimelineSeparator>
          <TimelineContent>{""}</TimelineContent>
          <TimelineOppositeContent />
        </TimelineItem>
      </Timeline>
    ));
    expect(root(container)!.className).toBe("ds-timeline ds-timeline--right ds-timeline--large wide");
    expect(items(container)[0].querySelector(".ds-timeline__separator")).toBeNull();
    expect(items(container)[0].querySelector(".ds-timeline__content")).toBeNull();
    expect(items(container)[0].querySelector(".ds-timeline__opposite")).toBeNull();
  });

  it("hides the top connector of the first item and the bottom connector of the last from the stylesheet", () => {
    useStyles("packages/core/src/components/Timeline.css");
    const { container } = mount(() => (
      <Timeline>
        <TimelineItem><TimelineSeparator><TimelineConnector /><TimelineDot /><TimelineConnector /></TimelineSeparator><TimelineContent>First</TimelineContent></TimelineItem>
        <TimelineItem><TimelineSeparator><TimelineConnector /><TimelineDot /><TimelineConnector /></TimelineSeparator><TimelineContent>Last</TimelineContent></TimelineItem>
      </Timeline>
    ));
    const [firstTop, firstBottom] = items(container)[0].querySelectorAll(".ds-timeline__connector");
    const [lastTop, lastBottom] = items(container)[1].querySelectorAll(".ds-timeline__connector");
    expect(getComputedStyle(firstTop).display).toBe("none");
    expect(getComputedStyle(firstBottom).display).not.toBe("none");
    expect(getComputedStyle(lastTop).display).not.toBe("none");
    expect(getComputedStyle(lastBottom).display).toBe("none");
  });

  it("flips order for left and alternate positions, aligns opposite text, and sizes dots from the stylesheet", () => {
    useStyles("packages/core/src/components/Timeline.css");
    const { container } = mount(() => (
      <Timeline position="alternate" aria-label="History">
        <TimelineItem>
          <TimelineOppositeContent>Day one</TimelineOppositeContent>
          <TimelineSeparator><TimelineDot /></TimelineSeparator>
          <TimelineContent>First</TimelineContent>
        </TimelineItem>
        <TimelineItem>
          <TimelineOppositeContent>Day two</TimelineOppositeContent>
          <TimelineSeparator><TimelineDot /></TimelineSeparator>
          <TimelineContent>Second</TimelineContent>
        </TimelineItem>
      </Timeline>
    ));
    const [first, second] = items(container);
    expect(getComputedStyle(first.querySelector(".ds-timeline__content")!).order).toBe("3");
    expect(getComputedStyle(first.querySelector(".ds-timeline__opposite")!).order).toBe("1");
    expect(getComputedStyle(second.querySelector(".ds-timeline__content")!).order).toBe("1");
    expect(getComputedStyle(second.querySelector(".ds-timeline__opposite")!).order).toBe("3");
    expect(getComputedStyle(second.querySelector(".ds-timeline__opposite")!).textAlign).toBe("start");
    expect(getComputedStyle(first.querySelector(".ds-timeline__dot")!).width).toBe("32px");
    const small = mount(() => <Timeline size="small"><TimelineItem><TimelineSeparator><TimelineDot color="primary" /></TimelineSeparator><TimelineContent>Small</TimelineContent></TimelineItem></Timeline>).container;
    expect(getComputedStyle(dot(small)!).width).toBe("24px");
    expect(getComputedStyle(dot(small)!).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  it("fills and outlines dots in their colours from the stylesheet", () => {
    useStyles("packages/core/src/components/Timeline.css");
    const filled = mount(() => <Timeline><TimelineItem><TimelineSeparator><TimelineDot color="error" /></TimelineSeparator><TimelineContent>Bad</TimelineContent></TimelineItem></Timeline>).container;
    expect(getComputedStyle(dot(filled)!).borderTopColor).toBe("rgb(239, 68, 68)");
    const outlined = mount(() => <Timeline><TimelineItem><TimelineSeparator><TimelineDot variant="outlined" color="success" /></TimelineSeparator><TimelineContent>Good</TimelineContent></TimelineItem></Timeline>).container;
    expect(getComputedStyle(dot(outlined)!).backgroundColor).toBe("rgb(255, 255, 255)");
    expect(getComputedStyle(dot(outlined)!).borderTopColor).toBe("rgb(16, 185, 129)");
  });
});
