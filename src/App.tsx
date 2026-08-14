import { useRef, useState } from "react";
import { Modal, type ModalHandle } from "./components/Modal/Modal";
import { Dropdown, type DropdownOption } from "./components/Dropdown/Dropdown";
import { Tabs } from "./components/Tabs/Tabs";
import { Tooltip } from "./components/Tooltip/Tooltip";
import { DataTable, type Column } from "./components/DataTable/DataTable";
import "./app.css";

const sortOptions: DropdownOption[] = [
  { value: "name", label: "Name" },
  { value: "date", label: "Date added" },
  { value: "price", label: "Price" },
];

interface TeamMember {
  id: number;
  name: string;
  role: string;
  experience: number;
}

const team: TeamMember[] = [
  { id: 1, name: "Alina Marku", role: "Frontend Engineer", experience: 3 },
  { id: 2, name: "Besnik Krasniqi", role: "Backend Engineer", experience: 5 },
  { id: 3, name: "Drita Hoxha", role: "Design Lead", experience: 4 },
  { id: 4, name: "Fatjon Sula", role: "Frontend Engineer", experience: 2 },
];

const columns: Column<TeamMember>[] = [
  { key: "name", header: "Name", sortable: true },
  { key: "role", header: "Role", sortable: true },
  {
    key: "experience",
    header: "Experience",
    sortable: true,
    render: (member) => `${member.experience} yr${member.experience === 1 ? "" : "s"}`,
  },
];

export default function App() {
  const modalRef = useRef<ModalHandle>(null);
  const [selectedSort, setSelectedSort] = useState<string | null>(null);

  return (
    <div className="app">
      <header className="app-header">
        <p className="eyebrow">Component Lab</p>
        <h1>Five components, built from scratch</h1>
        <p>
          No component library underneath — each piece here is plain React
          and CSS. Every demo is interactive; the spec panel next to it
          lists the keyboard support and ARIA roles actually wired up.
        </p>
      </header>

      <Section
        title="Modal"
        api="forwardRef + useImperativeHandle"
        specs={[
          "role=\"dialog\", aria-modal=\"true\"",
          "Focus moves into the modal on open, returns to the trigger on close",
          "Tab / Shift+Tab cycle within the modal",
          "Escape closes it",
        ]}
      >
        <button type="button" className="demo-btn" onClick={() => modalRef.current?.open()}>
          Open modal
        </button>
        <Modal ref={modalRef} title="Delete this item?">
          <p>This can't be undone. The item will be permanently removed.</p>
          <div className="modal-demo-actions">
            <button type="button" className="demo-btn" onClick={() => modalRef.current?.close()}>
              Cancel
            </button>
            <button
              type="button"
              className="demo-btn demo-btn-primary"
              onClick={() => modalRef.current?.close()}
            >
              Delete
            </button>
          </div>
        </Modal>
      </Section>

      <Section
        title="Dropdown"
        api="Roving tabindex"
        specs={[
          "aria-haspopup=\"menu\", aria-expanded",
          "role=\"menu\" / role=\"menuitem\"",
          "↑ / ↓ move the highlight, Home/End jump to ends",
          "Enter selects, Escape closes and refocuses the trigger",
        ]}
      >
        <Dropdown label="Sort by…" options={sortOptions} onSelect={(o) => setSelectedSort(o.label)} />
        <p className="demo-readout">
          {selectedSort ? `Selected: ${selectedSort}` : "Nothing selected yet"}
        </p>
      </Section>

      <Section
        title="Tabs"
        api="Compound component (context-based)"
        specs={[
          "role=\"tablist\" / \"tab\" / \"tabpanel\"",
          "Tabs matched to panels by value, not position",
          "← / → move focus and selection, Home/End jump to ends",
          "Only the selected tab is in the Tab order",
        ]}
      >
        <Tabs defaultValue="overview">
          <Tabs.List>
            <Tabs.Tab value="overview">Overview</Tabs.Tab>
            <Tabs.Tab value="usage">Usage</Tabs.Tab>
            <Tabs.Tab value="a11y">Accessibility</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panels>
            <Tabs.Panel value="overview">
              Tabs.List, Tabs.Tab, Tabs.Panels, and Tabs.Panel are all attached
              to the Tabs function as static properties, so the import stays
              a single line.
            </Tabs.Panel>
            <Tabs.Panel value="usage">
              {`<Tabs defaultValue="overview">`}<br />
              {`  <Tabs.List>`}<br />
              {`    <Tabs.Tab value="overview">Overview</Tabs.Tab>`}<br />
              {`  </Tabs.List>`}<br />
              {`  ...`}<br />
              {`</Tabs>`}
            </Tabs.Panel>
            <Tabs.Panel value="a11y">
              Try it with a keyboard: focus a tab, then use the arrow keys —
              focus and selection move together, which is the expected
              behavior for a tablist.
            </Tabs.Panel>
          </Tabs.Panels>
        </Tabs>
      </Section>

      <Section
        title="Tooltip"
        api="cloneElement"
        specs={[
          "role=\"tooltip\"",
          "Shows on hover AND keyboard focus",
          "aria-describedby links the trigger to the tooltip text",
        ]}
      >
        <Tooltip content="Saves your changes immediately">
          <button type="button" className="demo-btn">
            Save
          </button>
        </Tooltip>
        <p className="demo-hint">Hover, or Tab to it — try both.</p>
      </Section>

      <Section
        title="DataTable<T>"
        api="Generic component"
        specs={[
          "DataTable<TeamMember> — columns are type-checked against T",
          "Click a sortable header to sort; click again to reverse",
          "render() lets a column format its own cell without losing types",
        ]}
      >
        <DataTable data={team} columns={columns} getRowId={(m) => m.id} />
      </Section>
    </div>
  );
}

function Section({
  title,
  api,
  specs,
  children,
}: {
  title: string;
  api: string;
  specs: string[];
  children: React.ReactNode;
}) {
  return (
    <section className="demo-section">
      <div className="demo-stage">
        <div className="demo-stage-header">
          <h2>{title}</h2>
          <span className="api-chip">{api}</span>
        </div>
        <div className="demo-stage-body">{children}</div>
      </div>
      <aside className="spec-sheet">
        <p className="spec-sheet-label">Spec</p>
        <ul>
          {specs.map((spec) => (
            <li key={spec}>{spec}</li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
