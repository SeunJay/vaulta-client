// hooks/useTransactionFilters.ts
import { useState } from "react";
import { DateRange } from "react-day-picker";

const useTransactionsFilters = () => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isTypeOpen, setIsTypeOpen] = useState(false);
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [isDateOpen, setIsDateOpen] = useState(false);
    const [selectedDates, setSelectedDates] = useState<Date[]>();
    const [checkedTypes, setCheckedTypes] = useState<string[]>([]);
    const [checkedStatuses, setCheckedStatuses] = useState<string[]>([]);
    const [dateRange, setDateRange] = useState<DateRange | undefined>();

    const toggleFilterPopover = (status: boolean) => setIsFilterOpen(status);
    const toggleTypePopover = (status: boolean) => setIsTypeOpen(status);
    const toggleStatusPopover = (status: boolean) => setIsStatusOpen(status);
    const toggleDatePopover = (status: boolean) => setIsDateOpen(status);

    const handleDateRangeChange = (dateRange: DateRange | undefined) => {
        setDateRange(dateRange);
    };

    const toggleType = (type: string) =>
        setCheckedTypes(prev =>
            prev.includes(type)
                ? prev.filter(t => t !== type)
                : [...prev, type],
        );

    const toggleStatus = (status: string) => {
        setCheckedStatuses(prev =>
            prev.includes(status)
                ? prev.filter(s => s !== status)
                : [...prev, status],
        );
    };

    return {
        isFilterOpen,
        toggleFilterPopover,
        isTypeOpen,
        toggleTypePopover,
        isStatusOpen,
        toggleStatusPopover,
        selectedDates,
        setSelectedDates,
        checkedTypes,
        toggleType,
        checkedStatuses,
        toggleStatus,
        isDateOpen,
        toggleDatePopover,
        dateRange,
        handleDateRangeChange,
    };
};

export default useTransactionsFilters;
