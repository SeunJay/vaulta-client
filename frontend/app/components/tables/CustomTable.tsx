"use client";

import * as React from "react";

import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";

import { Button } from "@/components/ui/button";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import SkeletonTable from "./SkeletonTable";
import SearchBarIcon from "../svg_components/SearchBarIcon";

interface ICustomTableProps<T extends object> {
    columns: ColumnDef<T>[];
    data: T[];
    page: number;
    isLoading?: boolean;
    hasNextPage?: boolean;
    isSearchMode?: boolean;
    isRowSelection?: boolean;
    previousCursor: string;
    nextCursor: string;
    resource?: string;
    searchTerm?: string;
    handleCursorChange: (cursor: string) => void;
    onSelectItem: (item: T) => void;
    isShowControls?: boolean;
    headerPadding?: string;
    hideOnMobile?: boolean;
}

const CustomTable = <T extends object>({
    data,
    columns,
    page,
    isLoading = false,
    isRowSelection = false,
    previousCursor,
    nextCursor,
    handleCursorChange,
    hasNextPage,
    onSelectItem,
    isSearchMode,
    resource,
    searchTerm,
    isShowControls = true,
    hideOnMobile = true,
    headerPadding = "px-6",
}: ICustomTableProps<T>) => {
    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] =
        React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] =
        React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState({});

    const table = useReactTable({
        data,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    });

    return (
        <>
            {isLoading ? (
                <SkeletonTable columnCount={columns.length} />
            ) : !isLoading && data.length === 0 ? (
                <div className="mx-auto mt-3 flex h-[400px] w-full items-center justify-center md:w-[500px]">
                    <section className="flex h-[150px] w-full flex-col items-center gap-[18px] lg:w-[500px]">
                        {isSearchMode ? (
                            <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[10px] border border-[#D5D7DA]">
                                <SearchBarIcon strokeColor="#414651" />
                            </div>
                        ) : null}

                        <div className="flex max-w-[350px] flex-col items-center gap-2">
                            <h2 className="m-0 text-[16px] font-semibold">
                                No {resource} Found
                            </h2>

                            {isSearchMode ? (
                                <p className="text-center text-[12px] text-[#535862]">
                                    {`Your search "${searchTerm}" did not match any
                                    records. Please try again.`}
                                </p>
                            ) : (
                                <p className="text-center text-[12px] text-[#535862]">
                                    No record was found. Please check again
                                    later
                                </p>
                            )}
                        </div>
                    </section>
                </div>
            ) : (
                <>
                    <Table
                        className={`mt-2 h-full ${hideOnMobile ? "hidden" : "mt-5"} rounded-4xl border md:table dark:border-[#373A41]`}
                    >
                        <TableHeader className="w-full bg-[#f6f6f6] dark:bg-[#181D27]">
                            {table.getHeaderGroups().map(headerGroup => (
                                <TableRow
                                    key={headerGroup.id}
                                    className="h-[50px] text-[12px] text-[#717680]"
                                >
                                    {headerGroup.headers.map(header => {
                                        return (
                                            <TableHead
                                                key={header.id}
                                                className={headerPadding}
                                            >
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                          header.column
                                                              .columnDef.header,
                                                          header.getContext(),
                                                      )}
                                            </TableHead>
                                        );
                                    })}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody className="w-full dark:bg-[#0C0E12]">
                            {table.getRowModel().rows?.length &&
                                table.getRowModel().rows.map(row => (
                                    <TableRow
                                        key={row.id}
                                        data-state={
                                            row.getIsSelected() && "selected"
                                        }
                                        onClick={() => {
                                            onSelectItem(row.original);
                                        }}
                                        className="h-[65px] cursor-pointer"
                                    >
                                        {row.getVisibleCells().map(cell => (
                                            <TableCell
                                                key={cell.id}
                                                className="px-[18px]"
                                            >
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext(),
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                        </TableBody>
                    </Table>
                    <section className="mb-[-10px] hidden h-[69px] w-full items-center rounded-b-lg border border-t-0 border-[#E9EAEB] px-5.5 md:flex dark:border-[#373A41]"></section>
                </>
            )}
            {data.length !== 0 ? (
                <div
                    className={`mt-4 ${hideOnMobile ? "hidden" : ""} items-center justify-end space-x-2 py-4 lg:flex`}
                >
                    {isRowSelection && (
                        <div className="text-muted-foreground flex-1 text-sm">
                            {table.getFilteredSelectedRowModel().rows.length} of{" "}
                            {table.getFilteredRowModel().rows.length} row(s)
                            selected.
                        </div>
                    )}
                    <div className="space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCursorChange(previousCursor)}
                            disabled={previousCursor === ""}
                            className={`${previousCursor === "" && "!cursor-not-allowed"} dark:bg-[#0C0E12]`}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCursorChange(nextCursor)}
                            disabled={nextCursor === ""}
                            className={`${nextCursor === "" && "!cursor-not-allowed"} dark:bg-[#0C0E12]`}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            ) : null}
        </>
    );
};

export default CustomTable;
