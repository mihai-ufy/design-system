import { describe, it, expect } from "vitest";
import { mount, useStyles } from "./helpers";
import { List, ListItem, ListItemButton, ListItemIcon, ListItemAvatar, ListItemText, ListSubheader, ListDivider } from "../packages/core/src/components/List";

const root = (c: HTMLElement) => c.querySelector<HTMLElement>(".ds-list");

describe("List", () => {
  it("renders a ul of li rows with icon, text and divider slots", () => {
    const { container } = mount(() => (
      <List id="settings" data-x="1" aria-label="Settings">
        <ListSubheader>General</ListSubheader>
        <ListItem>
          <ListItemIcon><span>★</span></ListItemIcon>
          <ListItemText primary="Wi-Fi" secondary="Connected" />
        </ListItem>
        <ListDivider />
        <ListItem>
          <ListItemAvatar><span>AL</span></ListItemAvatar>
          <ListItemText primary="Ada" />
        </ListItem>
      </List>
    ));
    const list = root(container)!;
    expect(list.tagName).toBe("UL");
    expect(list.getAttribute("id")).toBe("settings");
    expect(list.getAttribute("data-x")).toBe("1");
    expect(list.getAttribute("aria-label")).toBe("Settings");
    expect(list.querySelectorAll(":scope > li")).toHaveLength(4);
    expect(container.querySelector(".ds-list-subheader")?.textContent).toBe("General");
    expect(container.querySelector(".ds-list-item__primary")?.textContent).toBe("Wi-Fi");
    expect(container.querySelector(".ds-list-item__secondary")?.textContent).toBe("Connected");
    const divider = container.querySelector<HTMLElement>(".ds-list-divider")!;
    expect(divider.tagName).toBe("LI");
    expect(divider.getAttribute("role")).toBe("separator");
    expect(divider.getAttribute("aria-hidden")).toBe("true");
    expect(divider.getAttribute("data-variant")).toBe("full");
  });

  it("only boolean true counts for dense and disablePadding; dense reaches rows via context", () => {
    const truthy = mount(() => <List dense={1 as never} disablePadding={"yes" as never}><ListItem>One</ListItem></List>).container;
    expect(root(truthy)!.classList.contains("ds-list--dense")).toBe(false);
    expect(root(truthy)!.classList.contains("ds-list--no-padding")).toBe(false);
    expect(truthy.querySelector(".ds-list-item")!.classList.contains("ds-list-item--dense")).toBe(false);
    const dense = mount(() => <List dense disablePadding><ListItem>One</ListItem></List>).container;
    expect(root(dense)!.classList.contains("ds-list--dense")).toBe(true);
    expect(root(dense)!.classList.contains("ds-list--no-padding")).toBe(true);
    expect(dense.querySelector(".ds-list-item")!.classList.contains("ds-list-item--dense")).toBe(true);
    // A row can tighten itself inside a non-dense list.
    const own = mount(() => <List><ListItem dense>One</ListItem></List>).container;
    expect(own.querySelector(".ds-list-item")!.classList.contains("ds-list-item--dense")).toBe(true);
    // Blank aria-label draws no attribute.
    expect(root(mount(() => <List aria-label="  "><ListItem>One</ListItem></List>).container)!.hasAttribute("aria-label")).toBe(false);
  });

  it("ListItem draws disableGutters, disabled and a secondaryAction slot only when it has content", () => {
    const { container } = mount(() => (
      <List>
        <ListItem disableGutters disabled secondaryAction={<button type="button">Toggle</button>}>Row</ListItem>
        <ListItem secondaryAction={"   "}>Blank action</ListItem>
      </List>
    ));
    const [first, second] = [...container.querySelectorAll<HTMLElement>(".ds-list-item")];
    expect(first.classList.contains("ds-list-item--no-gutters")).toBe(true);
    expect(first.getAttribute("aria-disabled")).toBe("true");
    expect(first.querySelector(".ds-list-item__action")?.textContent).toBe("Toggle");
    expect(second.querySelector(".ds-list-item__action")).toBeNull();
    expect(second.hasAttribute("aria-disabled")).toBe(false);
  });

  it("ListItemButton renders a real button in an li, with type, selected and disabled guards", async () => {
    const { container } = mount(() => (
      <List>
        <ListItemButton selected>Home</ListItemButton>
        <ListItemButton disabled>Work</ListItemButton>
      </List>
    ));
    const buttons = [...container.querySelectorAll<HTMLButtonElement>(".ds-list-item-button__button")];
    expect(buttons).toHaveLength(2);
    expect(buttons.every((b) => b.parentElement?.tagName === "LI")).toBe(true);
    expect(buttons.every((b) => b.type === "button")).toBe(true);
    expect(buttons[0].getAttribute("aria-current")).toBe("true");
    expect(buttons[0].classList.contains("ds-list-item-button--selected")).toBe(true);
    expect(buttons[1].disabled).toBe(true);
    expect(buttons[1].hasAttribute("aria-current")).toBe(false);
    // Selected only on boolean true.
    const notSelected = mount(() => <List><ListItemButton selected={1 as never}>Home</ListItemButton></List>).container;
    expect(notSelected.querySelector(".ds-list-item-button__button")!.hasAttribute("aria-current")).toBe(false);
    // Pressing the enabled button works; the disabled one does not fire.
    let clicks = 0;
    const { container: c2, user: u2 } = mount(() => (
      <List><ListItemButton onClick={() => clicks++}>Home</ListItemButton><ListItemButton disabled onClick={() => clicks++}>Work</ListItemButton></List>
    ));
    const [on, off] = [...c2.querySelectorAll<HTMLButtonElement>(".ds-list-item-button__button")];
    await u2.click(on); expect(clicks).toBe(1);
    await u2.click(off); expect(clicks).toBe(1);
  });

  it("blank icon, avatar, text and subheader content draws nothing; children become the primary line", () => {
    const { container } = mount(() => (
      <List>
        <ListSubheader>{"   "}</ListSubheader>
        <ListItem>
          <ListItemIcon>{""}</ListItemIcon>
          <ListItemAvatar />
          <ListItemText primary="  " secondary="  " />
        </ListItem>
        <ListItem><ListItemText>Children primary</ListItemText></ListItem>
        <ListItem><ListItemText primary="Title" primaryNoWrap>ignored</ListItemText></ListItem>
      </List>
    ));
    expect(container.querySelector(".ds-list-subheader")).toBeNull();
    expect(container.querySelector(".ds-list-item__icon")).toBeNull();
    expect(container.querySelector(".ds-list-item__avatar")).toBeNull();
    expect(container.querySelectorAll(".ds-list-item__text")).toHaveLength(2);
    expect(container.querySelectorAll(".ds-list-item__primary")).toHaveLength(2);
    expect(container.querySelectorAll(".ds-list-item__primary")[1].textContent).toBe("Title");
    expect(container.querySelectorAll(".ds-list-item__primary")[1].classList.contains("ds-list-item__primary--nowrap")).toBe(true);
  });

  it("divider variants land, unknown variants read as full; sticky subheaders stick only on boolean true", () => {
    const { container } = mount(() => (
      <List>
        <ListSubheader sticky>Today</ListSubheader>
        <ListSubheader sticky={1 as never}>Tomorrow</ListSubheader>
        <ListDivider variant="inset" />
        <ListDivider variant={"weird" as never} />
      </List>
    ));
    const [sticky, notSticky] = [...container.querySelectorAll<HTMLElement>(".ds-list-subheader")];
    expect(sticky.classList.contains("ds-list-subheader--sticky")).toBe(true);
    expect(notSticky.classList.contains("ds-list-subheader--sticky")).toBe(false);
    const [inset, fallback] = [...container.querySelectorAll<HTMLElement>(".ds-list-divider")];
    expect(inset.getAttribute("data-variant")).toBe("inset");
    expect(inset.classList.contains("ds-list-divider--inset")).toBe(true);
    expect(fallback.getAttribute("data-variant")).toBe("full");
  });

  it("nested lists draw inside a row and a custom class lands", () => {
    const { container } = mount(() => (
      <List class="extra" aria-label="Places">
        <ListItem>
          <ListItemText primary="Trips" />
          <List dense><ListItem>Lisbon</ListItem></List>
        </ListItem>
      </List>
    ));
    expect(root(container)!.classList.contains("extra")).toBe(true);
    expect(container.querySelectorAll("ul.ds-list")).toHaveLength(2);
    expect(container.querySelector("ul.ds-list--dense .ds-list-item")?.textContent).toBe("Lisbon");
    expect(root(mount(() => <List class={42 as never}><ListItem>One</ListItem></List>).container)!.className).toBe("ds-list");
  });

  it("applies row padding, button height and divider indent from the stylesheet", () => {
    useStyles("packages/core/src/components/List.css");
    const { container } = mount(() => (
      <List>
        <ListItem><ListItemText primary="One" /></ListItem>
        <ListItemButton>Two</ListItemButton>
        <ListDivider variant="inset" />
      </List>
    ));
    expect(getComputedStyle(container.querySelector(".ds-list-item")!).display).toBe("flex");
    expect(getComputedStyle(container.querySelector(".ds-list-item-button__button")!).minHeight).toBe("48px");
    expect(getComputedStyle(container.querySelector(".ds-list-divider")!).borderTopWidth).toBe("1px");
    expect(getComputedStyle(container.querySelector(".ds-list-divider")!).marginInlineStart).toBe("56px");
  });
});
