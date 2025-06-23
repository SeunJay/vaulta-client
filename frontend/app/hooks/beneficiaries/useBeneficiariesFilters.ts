// hooks/useTransactionFilters.ts
import { useState } from "react";

const useBeneficiariesFilters = () => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isTypeOpen, setIsTypeOpen] = useState(false);
    const [isPaymentMethodOpen, setIsPaymentMethodOpen] = useState(false);
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [selectedDates, setSelectedDates] = useState<Date[]>();
    const [checkedTypes, setCheckedTypes] = useState<string[]>([]);
    const [checkedStatuses, setCheckedStatuses] = useState<string[]>([]);
    const [checkedPaymentMethods, setCheckedPaymentMethods] = useState<
        string[]
    >([]);

    const toggleFilterPopover = (status: boolean) => setIsFilterOpen(status);
    const toggleTypePopover = (status: boolean) => setIsTypeOpen(status);
    const togglePaymentMethodPopover = (status: boolean) =>
        setIsPaymentMethodOpen(status);
    const toggleStatusPopover = (status: boolean) => setIsStatusOpen(status);

    const toggleType = (type: string) =>
        setCheckedTypes(prev =>
            prev.includes(type)
                ? prev.filter(t => t !== type)
                : [...prev, type],
        );

    const togglePaymentMethod = (type: string) =>
        setCheckedPaymentMethods(prev =>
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
        togglePaymentMethodPopover,
        checkedPaymentMethods,
        togglePaymentMethod,
        isPaymentMethodOpen
    };
};

export default useBeneficiariesFilters;
