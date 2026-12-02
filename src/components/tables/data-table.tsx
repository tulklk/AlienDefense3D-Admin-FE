"use client";
import { useI18n } from "@/providers/locale-provider";
import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { Search } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Empty, Notice, Skeleton } from "@/components/ui/primitives";
import { messageFor } from "@/lib/api/http";
import type { Options, Page } from "@/lib/api/types";

export function useFilters() {
  const [options, setOptions] = useState<Options>({ page: 0 });
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setOptions((current) => ({ ...current, search, page: 0 })), 250);
    return () => clearTimeout(timer);
  }, [search]);
  function change<Key extends keyof Options>(key: Key, value: Options[Key]) {
    setOptions((current) => ({ ...current, ...(key === "page" ? {} : { page: 0 }), [key]: value }));
  }
  return { options, search, setSearch, change };
}
export type Filters = ReturnType<typeof useFilters>;
export function FilterBar({
  filters,
  children,
  label = "Search records",
}: {
  filters: Filters;
  children?: ReactNode;
  label?: string;
}) {
  const { t } = useI18n();
  return (
    <div className="filters">
      <div className="search-box">
        <Search size={17} />
        <input
          aria-label={t(label)}
          placeholder={t(label)}
          value={filters.search}
          maxLength={120}
          onChange={(event) => filters.setSearch(event.target.value)}
        />
      </div>
      {children}
    </div>
  );
}
export function FilterSelect({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: string[];
  value?: string;
  onChange: (value: string) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="filter-label">
      <label htmlFor={id}>{t(label)}</label>
      <select id={id} value={value ?? ""} onChange={(event) => onChange(event.target.value)}>
        <option value="">{t("All")}</option>
        {values.map((option) => (
          <option key={option} value={option}>
            {t(option)}
          </option>
        ))}
      </select>
    </div>
  );
}
export function QueryState({
  loading,
  error,
  retry,
}: {
  loading: boolean;
  error: unknown;
  retry: () => void;
}) {
  const { t } = useI18n();
  if (loading) return <Skeleton />;
  if (error)
    return (
      <div className="padded stack">
        <Notice tone="error">{messageFor(error)}</Notice>
        <div>
          <button className="button secondary small" onClick={retry}>
            {t("Try again")}
          </button>
        </div>
      </div>
    );
  return null;
}
export function DataTable<T extends { id: string }>({
  label,
  columns,
  data,
  page,
  onPage,
  loading,
  error,
  retry,
}: {
  label: string;
  columns: ColumnDef<T>[];
  data?: Page<T>;
  page: number;
  onPage: (page: number) => void;
  loading: boolean;
  error: unknown;
  retry: () => void;
}) {
  const { t, number } = useI18n();
  // This table renders the current server page and delegates ordering and filters to the data adapter.
  // eslint-disable-next-line react-hooks/incompatible-library -- Table state is consumed directly by this component.
  const table = useReactTable({
    data: data?.rows ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    manualPagination: true,
  });
  if (loading || error) return <QueryState loading={loading} error={error} retry={retry} />;
  const total = data?.total ?? 0;
  return (
    <>
      {!table.getRowModel().rows.length ? (
        <Empty />
      ) : (
        <div
          className="table-scroll"
          role="region"
          aria-label={t("{label} table scrolling area", { label: t(label) })}
          tabIndex={0}
        >
          <table className="data-table" aria-label={t(label)}>
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => (
                    <th
                      key={header.id}
                      scope="col"
                      className={header.column.id === "actions" ? "col-actions" : undefined}
                    >
                      {typeof header.column.columnDef.header === "string"
                        ? t(header.column.columnDef.header)
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cell.column.id === "actions" ? "col-actions" : undefined}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pagination">
        <span aria-live="polite">
          {total
            ? t("{first}–{last} of {total}", {
                first: number(page * 10 + 1),
                last: number(Math.min(page * 10 + 10, total)),
                total: number(total),
              })
            : t("0 records")}
        </span>
        <div>
          <button
            className="button secondary small"
            disabled={page === 0}
            onClick={() => onPage(page - 1)}
          >
            {t("Previous")}
          </button>
          <button
            className="button secondary small"
            disabled={(page + 1) * 10 >= total}
            onClick={() => onPage(page + 1)}
          >
            {t("Next")}
          </button>
        </div>
      </div>
    </>
  );
}
