import {
  createContext,
  useContext,
  useId,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import "./tabs.css";

interface TabsContextValue {
  selectedValue: string;
  setSelectedValue: (value: string) => void;
  idBase: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(componentName: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error(`<Tabs.${componentName}> must be rendered inside <Tabs>`);
  }
  return ctx;
}

interface TabsProps {
  defaultValue: string;
  children: ReactNode;
}

/**
 * The compound component pattern: <Tabs> only sets up shared state
 * (which tab is selected) and hands it to its children through context.
 * Tabs.List, Tabs.Tab, Tabs.Panels, and Tabs.Panel each read only the
 * slice of that state they need, and the caller composes them freely —
 * <Tabs.Tab> doesn't have to be a direct child of <Tabs.List>, and
 * nothing here relies on children order or React.Children.map, unlike
 * an index-based version of this pattern would.
 *
 * Tabs are matched by `value` (a string each Tab/Panel pair shares)
 * rather than by position, which is what makes this all work.
 */
function Tabs({ defaultValue, children }: TabsProps) {
  const [selectedValue, setSelectedValue] = useState(defaultValue);
  const idBase = useId();

  return (
    <TabsContext.Provider value={{ selectedValue, setSelectedValue, idBase }}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

function TabsList({ children }: { children: ReactNode }) {
  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const tabs = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    );
    const currentIndex = tabs.findIndex((tab) => tab === document.activeElement);
    if (currentIndex === -1) return;

    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    if (e.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") nextIndex = 0;
    if (e.key === "End") nextIndex = tabs.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      tabs[nextIndex].focus();
      tabs[nextIndex].click();
    }
  }

  return (
    <div className="tabs-list" role="tablist" onKeyDown={handleKeyDown}>
      {children}
    </div>
  );
}

function Tab({ value, children }: { value: string; children: ReactNode }) {
  const { selectedValue, setSelectedValue, idBase } = useTabsContext("Tab");
  const isSelected = selectedValue === value;

  return (
    <button
      type="button"
      role="tab"
      id={`${idBase}-tab-${value}`}
      aria-selected={isSelected}
      aria-controls={`${idBase}-panel-${value}`}
      tabIndex={isSelected ? 0 : -1}
      className={`tabs-tab ${isSelected ? "is-selected" : ""}`}
      onClick={() => setSelectedValue(value)}
    >
      {children}
    </button>
  );
}

function Panels({ children }: { children: ReactNode }) {
  return <div className="tabs-panels">{children}</div>;
}

function Panel({ value, children }: { value: string; children: ReactNode }) {
  const { selectedValue, idBase } = useTabsContext("Panel");
  const isSelected = selectedValue === value;

  return (
    <div
      role="tabpanel"
      id={`${idBase}-panel-${value}`}
      aria-labelledby={`${idBase}-tab-${value}`}
      hidden={!isSelected}
      className="tabs-panel"
    >
      {isSelected && children}
    </div>
  );
}

Tabs.List = TabsList;
Tabs.Tab = Tab;
Tabs.Panels = Panels;
Tabs.Panel = Panel;

export { Tabs };
