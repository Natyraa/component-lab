# Component Lab

Five UI components built from scratch — Modal, Dropdown, Tabs, Tooltip, and a
generic DataTable — with no component library underneath. Each one is plain
React and CSS. The app itself is a showcase page: every component has a live,
interactive demo plus a small panel listing the keyboard support and ARIA
roles that are actually wired up (not just described).

![Component Lab screenshot](./screenshot.png)

## Components

### Modal
Opened and closed imperatively via a ref (`modalRef.current.open()`), not a
boolean prop — that's what `forwardRef` + `useImperativeHandle` are for here.
Renders through a portal into `document.body`, traps Tab/Shift+Tab focus
inside itself while open, restores focus to whatever triggered it on close,
and closes on Escape or on clicking the overlay.

### Dropdown
A menu button using the roving tabindex pattern: only the currently
highlighted item is in the page's Tab order, and arrow keys move both the
highlight and the actual browser focus between items. Closes on Escape or on
clicking outside, and returns focus to the trigger button either way.

### Tabs
A compound component: `<Tabs>` holds the selected value in Context, and
`Tabs.List`, `Tabs.Tab`, `Tabs.Panels`, `Tabs.Panel` each read only what they
need from it. Tabs and panels are matched by a `value` string rather than by
position, so nothing here depends on children order. Arrow keys move focus
and selection together between tabs, matching native tab-list behavior.

### Tooltip
Shows on hover and on keyboard focus (hover-only would make it invisible to
keyboard users). Wraps a single trigger element with `cloneElement` rather
than adding its own wrapper element, so it doesn't affect the trigger's
layout. Links itself to the trigger via `aria-describedby`.

### DataTable\<T\>
A generic component — `DataTable<TeamMember>` type-checks `columns` against
the actual shape of `TeamMember`, including an optional per-column `render`
function. Clicking a sortable column header sorts by it; clicking again
reverses the direction.

## Tech stack

React 19 + TypeScript, Vite, Vitest + React Testing Library for testing.
Plain CSS (no Tailwind, no CSS-in-JS) — each component has its own small
stylesheet next to it.

## Getting started

```bash
npm install
npm run dev     # start the dev server
npm run build   # type-check + production build
npm run test    # run the test suite once
```

## Structure

```
src/
├── components/
│   ├── Modal/
│   ├── Dropdown/
│   ├── Tabs/
│   ├── Tooltip/
│   └── DataTable/
├── hooks/
│   ├── useFocusTrap.ts     # used by Modal
│   └── useOutsideClick.ts  # used by Dropdown
├── App.tsx                 # the showcase page
└── __tests__/
```

Each component folder has the component and its stylesheet together. The two
shared hooks live at the top level since more than one component uses them.

## React features used, and where

A reference of every hook and React API used across the five components,
grouped by kind — useful for finding "where does this project use X" quickly.

**Core hooks**

| Hook | Where | Why |
|---|---|---|
| `useState` | All five components | Local state — open/closed, highlighted index, selected tab, sort key, etc. |
| `useEffect` | Modal (Escape key listener), `useFocusTrap`, `useOutsideClick`, Dropdown (focus after opening) | Side effects tied to DOM events and to when the component mounts/updates |
| `useRef` | Modal, Dropdown (trigger, container, and an array of item refs) | Direct DOM references without triggering re-renders |
| `useMemo` | DataTable (`sortedData`) | Only re-sorts when `data`, `sortKey`, or `sortDir` actually change |
| `useId` | Modal, Dropdown, Tabs, Tooltip | Unique, SSR-safe ids for ARIA attributes (`aria-labelledby`, `aria-describedby`) — safe even with multiple instances of the same component on one page |

**Less common hooks/patterns**

| Hook / pattern | Where | What it's doing |
|---|---|---|
| `forwardRef` | Modal | Lets a parent hold a ref to the component itself, not just a DOM node |
| `useImperativeHandle` | Modal | Exposes only `{ open(), close() }` to the parent — the internal `isOpen` state stays private |
| `createContext` + `useContext` | Tabs | The mechanism behind the compound component pattern — `Tabs.Tab`/`Tabs.Panel` read shared state without it being passed as props |
| Generic function component | `DataTable<T>` | Not a hook, but a TypeScript+React feature: `DataTable<TeamMember>` type-checks `columns` against T's actual shape |

**React DOM APIs**

| API | Where | Why |
|---|---|---|
| `createPortal` | Modal | Renders outside the normal DOM hierarchy, straight into `document.body` — avoids z-index/overflow fights with parent elements |
| `cloneElement` | Tooltip | Adds event handlers to the existing trigger element instead of wrapping it in an extra element that could break its layout |

**Custom hooks**

| Hook | What it does |
|---|---|
| `useFocusTrap(containerRef, isActive)` | Keeps Tab/Shift+Tab cycling inside the modal, restores focus on close |
| `useOutsideClick(containerRef, handler, isActive)` | Closes the dropdown when the user clicks elsewhere on the page |

## Testing

32 tests across five files, one per component, using React Testing Library
and `@testing-library/user-event` to simulate real clicks, hovers, and key
presses rather than calling internal methods directly. A few examples of
what's covered: Modal's focus trap actually keeps Tab cycling inside it;
Dropdown's arrow keys move real DOM focus, not just some internal "selected
index"; Tabs' aria-selected and tabindex update correctly as the arrow keys
move between tabs.

## Known limitations

- Tooltip positioning is simple CSS (anchored to the trigger's left edge, no
  collision detection) — it can still overflow the viewport in an unusual
  layout. A production tooltip would use something like Floating UI for
  proper placement logic.
- Dropdown and Tabs assume a flat list of items — no nested submenus or
  nested tabs.
- No Storybook — the showcase page in `App.tsx` serves the same purpose
  (one place to see and interact with every component) without the extra
  setup.
