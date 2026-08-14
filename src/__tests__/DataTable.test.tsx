import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataTable, type Column } from "../components/DataTable/DataTable";

interface Person {
  id: number;
  name: string;
  age: number;
}

const people: Person[] = [
  { id: 1, name: "Charlie", age: 25 },
  { id: 2, name: "Alice", age: 30 },
  { id: 3, name: "Bob", age: 20 },
];

const columns: Column<Person>[] = [
  { key: "name", header: "Name", sortable: true },
  { key: "age", header: "Age", sortable: true },
];

function getBodyRows() {
  const table = screen.getByRole("table");
  const rows = within(table).getAllByRole("row");
  return rows.slice(1); // drop the header row
}

describe("DataTable", () => {
  it("renders one row per data item, in the given order by default", () => {
    render(<DataTable data={people} columns={columns} getRowId={(p) => p.id} />);
    const rows = getBodyRows();
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByText("Charlie")).toBeInTheDocument();
  });

  it("sorts ascending on the first click of a sortable column", async () => {
    const user = userEvent.setup();
    render(<DataTable data={people} columns={columns} getRowId={(p) => p.id} />);

    await user.click(screen.getByRole("button", { name: /^Name/ }));

    const rows = getBodyRows();
    expect(within(rows[0]).getByText("Alice")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Charlie")).toBeInTheDocument();
  });

  it("reverses to descending on a second click of the same column", async () => {
    const user = userEvent.setup();
    render(<DataTable data={people} columns={columns} getRowId={(p) => p.id} />);

    const nameHeader = screen.getByRole("button", { name: /^Name/ });
    await user.click(nameHeader);
    await user.click(nameHeader);

    const rows = getBodyRows();
    expect(within(rows[0]).getByText("Charlie")).toBeInTheDocument();
  });

  it("sorts numeric columns numerically, not lexicographically", async () => {
    const user = userEvent.setup();
    render(<DataTable data={people} columns={columns} getRowId={(p) => p.id} />);

    await user.click(screen.getByRole("button", { name: /^Age/ }));

    const rows = getBodyRows();
    expect(within(rows[0]).getByText("20")).toBeInTheDocument();
    expect(within(rows[1]).getByText("25")).toBeInTheDocument();
    expect(within(rows[2]).getByText("30")).toBeInTheDocument();
  });

  it("uses a column's render() function when provided", () => {
    const withRender: Column<Person>[] = [
      { key: "name", header: "Name" },
      { key: "age", header: "Age", render: (p) => `${p.age} years old` },
    ];
    render(<DataTable data={people} columns={withRender} getRowId={(p) => p.id} />);
    expect(screen.getAllByText(/years old/).length).toBe(3);
  });

  it("does not attach a click handler to non-sortable columns", async () => {
    const nonSortable: Column<Person>[] = [{ key: "name", header: "Name" }];
    render(<DataTable data={people} columns={nonSortable} getRowId={(p) => p.id} />);

    const header = screen.getByRole("button", { name: "Name" });
    expect(header).toBeDisabled();
  });
});
