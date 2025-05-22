// hooks/useTransactionFilters.ts
import { useState } from "react";
import { DateRange } from "react-day-picker";

const usePayoutsFilters = () => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isTypeOpen, setIsTypeOpen] = useState(false);
    const [isDateOpen, setIsDateOpen] = useState(false);
    const [selectedDates, setSelectedDates] = useState<Date[]>();
    const [checkedTypes, setCheckedTypes] = useState<string[]>([]);
    const [dateRange, setDateRange] = useState<DateRange | undefined>();

    const toggleFilterPopover = (status: boolean) => setIsFilterOpen(status);
    const toggleTypePopover = (status: boolean) => setIsTypeOpen(status);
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

    return {
        isFilterOpen,
        toggleFilterPopover,
        isTypeOpen,
        toggleTypePopover,
        selectedDates,
        setSelectedDates,
        checkedTypes,
        toggleType,
        isDateOpen,
        toggleDatePopover,
        dateRange,
        handleDateRangeChange,
    };
};

export default usePayoutsFilters;
