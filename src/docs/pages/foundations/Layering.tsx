import { createSignal, For } from "solid-js";
import { PageShell } from "../../PageShell";
import { DocTable, DoDont, Example, Section } from "../../kit";
import { AlertDialog } from "../../../../packages/core/src/components/AlertDialog";
import { Button } from "../../../../packages/core/src/components/Button";
import { Drawer } from "../../../../packages/core/src/components/Drawer";
import { Menu } from "../../../../packages/core/src/components/Menu";
import { Modal } from "../../../../packages/core/src/components/Modal";
import { Popover } from "../../../../packages/core/src/components/Popover";
import { Select } from "../../../../packages/core/src/components/Select";
import { TextField } from "../../../../packages/core/src/components/TextField";
import { Tooltip } from "../../../../packages/core/src/components/Tooltip";
import { Icon } from "../../../../packages/icons/src/icons";
import "./Layering.css";

const visibility = [{ value: "private", label: "Private" }, { value: "team", label: "Team" }, { value: "public", label: "Public" }];
const roles = [{ value: "viewer", label: "Viewer" }, { value: "editor", label: "Editor" }, { value: "owner", label: "Owner" }];
const people = ["Ada Lovelace", "Alan Turing", "Grace Hopper"];

const rules = [
  ["Escape", "Closes the newest layer only (a tooltip, a list or menu, a dialog); the next Escape closes the one under it."],
  ["Press outside", "Closes the newest layer only: a press on a drawer's overlay leaves the modal under it open. An alert dialog ignores it."],
  ["Tab", "Stays inside the top dialog; lists, menus and popovers opened from it count as inside."],
  ["Closing", "Focus goes back to the control that opened the layer; when one action closes two dialogs, to the outer one's trigger. A dialog animating out takes no presses."],
  ["Screen readers", "Everything under the top dialog is hidden from them; the page scrolls again once the last dialog closes."],
  ["Tooltips", "A tooltip closes when a dialog opens over its trigger, so it never takes that dialog's Escape; once dismissed with Escape it stays closed until the pointer leaves or focus moves."],
];

const portals = [
  ["Modal, Drawer, AlertDialog, CommandMenu", "<body>, overlay first"],
  ["Select list, Menu, ContextMenu, Menubar, the model selectors", "<body>"],
  ["Popover, DatePicker", "The dialog holding the trigger, else <body>"],
  ["Tooltip, ContextCard", "The dialog holding the trigger, else <body>"],
];

const nestedCode = `<Modal trigger={<Tooltip content="Name, visibility and members"><Button>Edit project</Button></Tooltip>}
  title="Project settings" actions={<Button onClick={() => setOpen(false)}>Save</Button>} open={open()} onOpenChange={setOpen}>
  <TextField label="Name" />
  <Select label="Visibility" options={visibility} />
  <Tooltip content="Opens a drawer"><Button onClick={() => setMembers(true)}>Members</Button></Tooltip>
  <Menu trigger="⋯" aria-label="More actions" items={[{ label: "Archive…", onSelect: () => setArchive(true) }]} />
</Modal>
<Drawer open={members()} onOpenChange={setMembers} title="Members">
  <Tooltip content="Remove Ada"><Button aria-label="Remove Ada" onClick={() => setRemove("Ada")} /></Tooltip>
  <Modal trigger={<Button>Invite</Button>} title="Invite a member">…</Modal>
</Drawer>
<AlertDialog open={!!remove()} onOpenChange={(v) => v || setRemove(null)} title="Remove member?" />`;

/** Icon-only button with a tooltip naming it. */
function IconButton(props: { label: string; tip: string; icon: string; onClick?: () => void }) {
  return (
    <Tooltip content={props.tip}>
      <Button variant="ghost" shape="circle" size="sm" aria-label={props.label} prefix={<Icon name={props.icon as "info"} size="sm" />} onClick={() => props.onClick?.()} />
    </Tooltip>
  );
}

export default function LayeringPage() {
  const [settings, setSettings] = createSignal(false);
  const [members, setMembers] = createSignal(false);
  const [archive, setArchive] = createSignal(false);
  const [rename, setRename] = createSignal(false);
  const [remove, setRemove] = createSignal<string | null>(null);
  return (
    <PageShell
      title="Layering"
      section="Foundations"
      description="Dialogs, drawers, menus, lists and tooltips stack in the order they open: the newest is on top, it alone answers Escape and outside presses, and closing it hands focus back to the layer under it."
    >
      <Example label="Nested layers" code={nestedCode}>
        <IconButton label="Project help" tip="How layers stack" icon="circle-help" />
        <Modal
          open={settings()}
          onOpenChange={setSettings}
          trigger={<Tooltip content="Name, visibility and members"><Button>Edit project</Button></Tooltip>}
          title="Project settings"
          description="Changes apply to everyone on the project."
          actions={<>
            <AlertDialog
              trigger={<Tooltip content="This cannot be undone"><Button variant="danger">Delete</Button></Tooltip>}
              title="Delete project?"
              description="The project and its history are removed for everyone."
              actionLabel="Delete"
              variant="danger"
              onAction={() => setSettings(false)}
            />
            <Button onClick={() => setSettings(false)}>Save</Button>
          </>}
        >
          <div class="layering__stack">
            <TextField label="Name" value="Atlas" />
            <Select label="Visibility" options={visibility} defaultValue="team" />
            <div class="layering__row">
              <Tooltip content="Opens a drawer"><Button variant="secondary" onClick={() => setMembers(true)}>Members</Button></Tooltip>
              <Popover trigger="What is this?" title="Projects">
                Projects group pages and people.
                <IconButton label="Copy project link" tip="Copies the link" icon="link" />
              </Popover>
              <IconButton label="Visibility help" tip="Who can open the project" icon="info" />
              <Menu
                trigger={<Icon name="ellipsis" size="sm" />}
                aria-label="More actions"
                triggerVariant="ghost"
                triggerShape="circle"
                items={[
                  { label: "Rename…", onSelect: () => setRename(true) },
                  { label: "Duplicate" },
                  { type: "separator" },
                  { label: "Archive…", danger: true, onSelect: () => setArchive(true) },
                ]}
              />
            </div>
          </div>
        </Modal>
        <Drawer
          open={members()}
          onOpenChange={setMembers}
          title="Members"
          description="People who can open Atlas."
          actions={<Button onClick={() => setMembers(false)}>Done</Button>}
        >
          <ul class="layering__people">
            <For each={people}>{(name) => (
              <li>
                <Select label={name} size="sm" options={roles} defaultValue="editor" />
                <IconButton label={`Remove ${name}`} tip={`Remove ${name.split(" ")[0]}`} icon="trash" onClick={() => setRemove(name)} />
              </li>
            )}</For>
          </ul>
          <Modal
            size="sm"
            trigger={<Tooltip content="Sends an email invite"><Button variant="secondary">Invite</Button></Tooltip>}
            title="Invite a member"
            actions={<Button>Send invite</Button>}
          >
            <div class="layering__row">
              <TextField label="Email" type="email" />
              <IconButton label="Invite help" tip="They get editor access" icon="info" />
            </div>
          </Modal>
        </Drawer>
        <AlertDialog
          open={remove() !== null}
          onOpenChange={(v) => { if (!v) setRemove(null); }}
          title={`Remove ${remove() ?? ""}?`}
          description="They lose access to Atlas right away."
          actionLabel="Remove"
          variant="danger"
        />
        <AlertDialog open={archive()} onOpenChange={setArchive} title="Archive Atlas?" description="Archived projects are read-only." actionLabel="Archive" />
        <Modal open={rename()} onOpenChange={setRename} size="sm" title="Rename project" actions={<Button onClick={() => setRename(false)}>Rename</Button>}>
          <TextField label="New name" value="Atlas" />
        </Modal>
      </Example>

      <Section title="What answers first" description="Every layer registers on one stack when it opens; input goes to the top of it.">
        <DocTable columns={["Input", "What happens"]} wrap>
          <For each={rules}>{(r) => <tr><td>{r[0]}</td><td>{r[1]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section title="Stacking" description="Every layer sits at z-index 50 and is portaled to the end of <body> when it opens, so the newest is drawn on top.">
        <DocTable columns={["Layer", "Portaled into"]}>
          <For each={portals}>{(r) => <tr><td>{r[0]}</td><td>{r[1]}</td></tr>}</For>
        </DocTable>
      </Section>

      <Section title="Guidelines">
        <DoDont
          do={["Open a confirmation (AlertDialog) from a modal or drawer when an action inside it is destructive.", "Give every icon-only button in a layer a tooltip and an aria-label."]}
          dont={["Build a whole flow out of nested dialogs: past a confirmation or a side panel, give the task its own page.", "Close the layer under a new one yourself; let the stack hand focus back."]}
        />
      </Section>
    </PageShell>
  );
}
