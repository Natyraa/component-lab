import { useMemo, useState } from "react";
import "./dataTable.css";

export interface Column<T> {
  key: keyof T;
  header: string;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  getRowId: (item: T) => string | number;
}

/**
 * A generic component: `<T,>` is a type parameter, not a fixed shape, so
 * DataTable<Book> and DataTable<Order> both get full type-checking on
 * `columns` (TypeScript knows `key` has to be an actual key of T) and on
 * `render`, without the component needing to know what T is ahead of
 * time. The alternative — typing `data: unknown[]` — would lose that
 * checking entirely and push the burden onto every call site.
 */
export function DataTable<T>({ data, columns, getRowId }: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<keyof T | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sortedData = useMemo(() => {
    if (!sortKey) return data;

    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];

      let comparison = 0;
      if (typeof aVal === "number" && typeof bVal === "number") {
        comparison = aVal - bVal;
      } else {
        comparison = String(aVal).localeCompare(String(bVal));
      }

      return sortDir === "asc" ? comparison : -comparison;
    });
  }, [data, sortKey, sortDir]);

  function handleHeaderClick(column: Column<T>) {
    if (!column.sortable) return;

    if (sortKey === column.key) {
      setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(column.key);
      setSortDir("asc");
    }
  }

  return (
    <table className="data-table">
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={String(column.key)}>
              <button
                type="button"
                disabled={!column.sortable}
                className={`data-table-header ${sortKey === column.key ? "is-sorted" : ""}`}
                onClick={() => handleHeaderClick(column)}
              >
                {column.header}
                {sortKey === column.key && (
                  <span aria-hidden="true">{sortDir === "asc" ? " ▲" : " ▼"}</span>
                )}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedData.map((item) => (
          <tr key={getRowId(item)}>
            {columns.map((column) => (
              <td key={String(column.key)}>
                {column.render ? column.render(item) : String(item[column.key])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
