"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type {
  VisibilityState,
  SortingState,
  ColumnFiltersState,
  ColumnDef,
} from "@tanstack/react-table";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { IconSearch } from "@tabler/icons-react";

type GenericDataTableProps<T extends { id: number | string }> = {
  data: T[];
  columns: ColumnDef<T>[];
  initialPageSize?: number;
  className?: string;
  onBulkDelete?: (selected: T[]) => void;
  toolbarActions?: React.ReactNode;

  // 💡 MODIFIED PROPS for external pagination control
  isLoading?: boolean;
  meta?: { totalItems: number; totalPages: number };
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
};

export function GenericDataTable<T extends { id: number | string }>({
  data: initialData,
  columns,
  initialPageSize = 10,
  className,
  onBulkDelete,
  toolbarActions,
  // Destructure external pagination props
  isLoading = false,
  meta,
  currentPage: currentPageProp = 1,
  pageSize: pageSizeProp = initialPageSize,
  onPageChange,
  onPageSizeChange,
}: GenericDataTableProps<T>) {
  const [data, setData] = React.useState<T[]>(() => initialData);
  const [rowSelection, setRowSelection] = React.useState({});
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  // 💡 FIX: Ensure sorting state is initialized
  const [sorting, setSorting] = React.useState<SortingState>([]);

  // Internal pagination state is used when external props are not provided
  const [pagination, setPagination] = React.useState({
    pageIndex: currentPageProp - 1,
    pageSize: pageSizeProp,
  });
  const [globalFilter, setGlobalFilter] = React.useState("");

  // Use external pagination logic if hooks are provided
  const hasExternalPagination = onPageChange && onPageSizeChange && meta;

  // Sync data
  React.useEffect(() => {
    setData(initialData);
  }, [initialData]);

  // Sync external pagination changes to internal state
  React.useEffect(() => {
    if (hasExternalPagination) {
      setPagination({ pageIndex: currentPageProp - 1, pageSize: pageSizeProp });
    }
  }, [currentPageProp, pageSizeProp, hasExternalPagination]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination: hasExternalPagination
        ? { pageIndex: currentPageProp - 1, pageSize: pageSizeProp }
        : pagination,
    },
    // Manual pagination is needed when external data is used (RTK Query)
    manualPagination: hasExternalPagination,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    // Custom pagination handler to call external props or update local state
    onPaginationChange: (updater) => {
      if (hasExternalPagination) {
        const newState =
          typeof updater === "function"
            ? updater({
                pageIndex: currentPageProp - 1,
                pageSize: pageSizeProp,
              })
            : updater;
        if (newState.pageIndex !== currentPageProp - 1) {
          onPageChange(newState.pageIndex + 1);
        }
        if (newState.pageSize !== pageSizeProp) {
          onPageSizeChange(newState.pageSize);
        }
      } else {
        setPagination(updater);
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // Keep row ID generation
    getRowId: (row) => String((row as any).id),
  });

  function handleBulkDelete() {
    const selectedRowModel = table.getSelectedRowModel();
    const selectedRows = selectedRowModel.rows.map((r) => r.original);

    if (selectedRows.length === 0) return;

    if (onBulkDelete) {
      onBulkDelete(selectedRows);
      return;
    }

    if (
      !confirm(
        `Delete ${selectedRows.length} selected item(s)? This cannot be undone.`
      )
    )
      return;

    const selectedMap = selectedRowModel.rows.reduce<Record<string, boolean>>(
      (acc, r) => {
        acc[r.id] = true;
        return acc;
      },
      {}
    );

    setData((d) => d.filter((r) => !selectedMap[String((r as any).id)]));
    setRowSelection({});
  }

  // Determine current display page and total pages
  const displayCurrentPage = hasExternalPagination
    ? currentPageProp
    : table.getState().pagination.pageIndex + 1;
  const displayTotalPages = hasExternalPagination
    ? meta?.totalPages || 1
    : table.getPageCount();
  const displayTotalRows = hasExternalPagination
    ? meta?.totalItems || 0
    : table.getFilteredRowModel().rows.length;

  return (
    <div className={`flex flex-col gap-4 w-full ${className ?? ""}`}>
      {/* Top toolbar: search on left, actions (like Add Manager) on right */}
      <div className="flex items-center justify-between gap-2 px-2">
        <div className="flex items-center w-full max-w-lg gap-2">
          <Label htmlFor="table-search" className="sr-only">
            Search
          </Label>
          <div className="relative w-full">
            <Input
              id="table-search"
              placeholder="Search..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
            />
            <IconSearch className="absolute right-3 top-3 size-4 text-muted-foreground" />
          </div>
        </div>

        {/* Toolbar Actions (custom from parent) */}
        {toolbarActions && (
          <div className="flex items-center gap-2">{toolbarActions}</div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden border rounded-lg">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted">
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {/* Display loading state */}
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  <p className="text-muted-foreground">Loading data...</p>
                </TableCell>
              </TableRow>
            ) : (
              // Use paginated rows for internal pagination, or simply the full data for external (as external fetch controls data subset)
              table
                .getRowModel()
                .rows.filter((r) => {
                  if (!globalFilter) return true;
                  const q = globalFilter.toLowerCase();
                  return Object.values(r.original).some((val) =>
                    String(val ?? "")
                      .toLowerCase()
                      .includes(q)
                  );
                })
                // Only slice rows if using internal pagination (not external)
                .slice(
                  !hasExternalPagination
                    ? table.getState().pagination.pageIndex *
                        table.getState().pagination.pageSize
                    : 0,
                  !hasExternalPagination
                    ? (table.getState().pagination.pageIndex + 1) *
                        table.getState().pagination.pageSize
                    : initialData.length
                )
                .map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
            )}

            {/* Display no results when filtered or loaded data is empty */}
            {!isLoading && table.getRowModel().rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-2">
        <div className="text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {displayTotalRows} selected
        </div>

        <div className="flex items-center gap-2">
          {/* Always show page info, even for internal TanStack pagination */}
          <div className="text-sm">
            Page {displayCurrentPage} of {displayTotalPages}
          </div>

          <Button
            variant="outline"
            size="icon"
            // Use external page props if available, otherwise rely on TanStack logic
            onClick={() =>
              hasExternalPagination
                ? onPageChange(displayCurrentPage - 1)
                : table.previousPage()
            }
            disabled={displayCurrentPage <= 1 || isLoading}
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() =>
              hasExternalPagination
                ? onPageChange(displayCurrentPage + 1)
                : table.nextPage()
            }
            disabled={displayCurrentPage >= displayTotalPages || isLoading}
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
