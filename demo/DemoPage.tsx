import { useState } from "react";
import {
  Badge,
  Btn,
  Card,
  ChipGroup,
  DescriptionList,
  DetailPanel,
  EmptyState,
  ErrorState,
  KPI,
  KPIRow,
  ListDetail,
  ListRow,
  Modal,
  PageHead,
  Shell,
  Sidebar,
  Tabs,
  ThemeSwitch,
  DoneButtons,
  SAVE_LABELS,
  SaveState,
  leaveWhenStored,
  useAutosave,
  type BadgeTone,
  type NavGroup,
  type RowTone,
} from "../src/index.ts";

/*
 * The demo page of W-28: the sidebar, a card, the key numbers, chips, badges,
 * tabs, a list with a detail panel, the Modal, the empty state, and the error
 * state, in light and dark. All data is invented.
 */

export const DEMO_GROUPS: NavGroup[] = [
  {
    id: "core",
    title: "OrgMe",
    items: [
      { id: "today", label: "Today", href: "#today" },
      { id: "notes", label: "Notes", href: "#notes" },
      { id: "calendar", label: "Calendar", href: "#calendar" },
    ],
  },
  {
    id: "bookmarks",
    title: "Bookmarks",
    items: [{ id: "links", label: "Links", href: "#links" }],
  },
  {
    id: "corpus",
    title: "Corpus",
    items: [
      { id: "timeline", label: "Timeline", href: "#timeline" },
      { id: "import", label: "Import (not started)", href: "#import", disabled: true },
    ],
  },
];

interface DemoRecord {
  id: number;
  date: string;
  kind: string;
  title: string;
  source: string;
  state: { label: string; tone: BadgeTone } | null;
  group: "a" | "b";
}

const RECORDS: DemoRecord[] = [
  {
    id: 1,
    date: "8 Jan 2026",
    kind: "statement",
    title: "Sample person A gives notice for 31 March.",
    source: "Mail",
    state: null,
    group: "a",
  },
  {
    id: 2,
    date: "10 Jan 2026",
    kind: "commitment",
    title: "Sample person B promises an answer within 4 weeks.",
    source: "Mail",
    state: { label: "open", tone: "warn" },
    group: "b",
  },
  {
    id: 3,
    date: "2 Feb 2026",
    kind: "request",
    title: "Sample person A asks for an appointment.",
    source: "Chat",
    state: { label: "answered", tone: "ok" },
    group: "a",
  },
  {
    id: 4,
    date: "30 Apr 2026",
    kind: "decision",
    title: "Sample person B refuses the request.",
    source: "Mail",
    state: { label: "refused", tone: "bad" },
    group: "b",
  },
];

const TONES: Record<DemoRecord["group"], RowTone> = {
  a: { color: "var(--side-a)", soft: "var(--side-a-soft)" },
  b: { color: "var(--side-b)", soft: "var(--side-b-soft)" },
};

interface NoteDialogProps {
  note: string;
  onNote: (note: string) => void;
  onClose: () => void;
}

/** Changes the note of the demo. The text "fail" is refused, to show a failed write. */
function NoteDialog({ note, onNote, onClose }: NoteDialogProps) {
  const [text, setText] = useState(note);
  const save = useAutosave(text.trim() ? text : null, async (changed) => {
    if (changed === "fail") throw new Error("The demo refuses this text.");
    onNote(changed);
  });
  const close = () => void leaveWhenStored(save, onClose);
  return (
    <Modal onClose={close} labelledBy="demo-modal-title">
      <h2 id="demo-modal-title">Sample dialog</h2>
      <p>Each change is stored at once. Escape, the backdrop, and Done close this dialog.</p>
      <label>
        Note
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={save.onBlur}
        />
      </label>
      <SaveState save={save} invalid="Not saved yet: the note is empty." />
      <div className="ui-modal-actions">
        <DoneButtons save={save} onDone={onClose} labels={SAVE_LABELS.en} />
      </div>
    </Modal>
  );
}

export function DemoPage() {
  const [group, setGroup] = useState("");
  const [tab, setTab] = useState("list");
  const [selected, setSelected] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [note, setNote] = useState("Sample note");
  const [failed, setFailed] = useState(true);

  const rows = RECORDS.filter((r) => !group || r.group === group);
  const record = RECORDS.find((r) => r.id === selected);

  return (
    <Shell
      title={<strong>orgme-ui</strong>}
      sidebar={(close) => (
        <Sidebar
          brand={
            <>
              OrgMe<small>Design package demo</small>
            </>
          }
          groups={DEMO_GROUPS}
          currentId="timeline"
          onNavigate={close}
          footer={<ThemeSwitch />}
        />
      )}
    >
      <p className="ui-note">
        Demo page with invented data. It shows each part of the design package.
      </p>
      <PageHead title="Timeline" sub="4 records from 8 Jan 2026 to 30 Apr 2026.">
        <KPIRow>
          <KPI value={4} label="records" />
          <KPI value={2} label="people" />
          <KPI value={1} label="open items" />
          <KPI value="1,250.00 EUR" label="paid" />
        </KPIRow>
      </PageHead>

      <Card title="Filters and states">
        <ChipGroup
          label="Side"
          allLabel="All"
          value={group}
          onChange={setGroup}
          options={[
            { value: "a", label: "Side A" },
            { value: "b", label: "Side B" },
          ]}
        />
        <div className="ui-row-meta">
          <Badge>neutral</Badge>
          <Badge tone="accent">accent</Badge>
          <Badge tone="ok">answered</Badge>
          <Badge tone="warn">open</Badge>
          <Badge tone="bad">refused</Badge>
          <Badge tone="outline-bad">overdue</Badge>
        </div>
        <div className="ui-row-meta">
          <Btn onClick={() => setModalOpen(true)}>Open the dialog</Btn>
          <Btn variant="secondary">Secondary</Btn>
          <Btn variant="ghost">Ghost</Btn>
          <Btn disabled>Disabled</Btn>
        </div>
      </Card>

      <Tabs
        label="Views"
        selected={tab}
        onSelect={setTab}
        tabs={[
          { id: "list", label: `List (${rows.length})` },
          { id: "empty", label: "Empty (0)" },
          { id: "error", label: "Error" },
        ]}
      >
        {tab === "list" && (
          <ListDetail
            list={rows.map((r) => (
              <ListRow
                key={r.id}
                when={r.date}
                kind={r.kind}
                title={r.title}
                tone={TONES[r.group]}
                selected={r.id === selected}
                onSelect={() => setSelected(r.id)}
                meta={
                  <>
                    <Badge>{r.source}</Badge>
                    {r.state && <Badge tone={r.state.tone}>{r.state.label}</Badge>}
                  </>
                }
              />
            ))}
            detail={
              record && (
                <DetailPanel
                  label="Record"
                  kind={record.kind}
                  title={record.title}
                  tone={TONES[record.group]}
                  onClose={() => setSelected(null)}
                >
                  <DescriptionList
                    items={[
                      ["When", record.date],
                      ["Source", record.source],
                    ]}
                  />
                  <h2 className="ui-section-title">Quote</h2>
                  <blockquote>
                    A sample quote with a <mark>marked phrase</mark>.
                  </blockquote>
                  <pre className="ui-source">
                    [2026-01-10 18:40] Sample person B: … sample text …
                  </pre>
                </DetailPanel>
              )
            }
          />
        )}
        {tab === "empty" && (
          <EmptyState>No record matches these filters. Remove one filter to see more.</EmptyState>
        )}
        {tab === "error" &&
          (failed ? (
            <ErrorState onRetry={() => setFailed(false)}>The server did not answer.</ErrorState>
          ) : (
            <EmptyState>Loaded again. The list is empty.</EmptyState>
          ))}
      </Tabs>

      <Card title="Table">
        <div className="ui-scroll">
          <table>
            <thead>
              <tr>
                <th>Topic</th>
                <th className="num">Records</th>
                <th className="num">Open</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Sample topic one</td>
                <td className="num">3</td>
                <td className="num">1</td>
              </tr>
              <tr>
                <td>Sample topic two</td>
                <td className="num">1</td>
                <td className="num">0</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Fixed-width text: <code>make gates</code>
        </p>
      </Card>

      {modalOpen && <NoteDialog note={note} onNote={setNote} onClose={() => setModalOpen(false)} />}
    </Shell>
  );
}
