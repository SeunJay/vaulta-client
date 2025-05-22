import React, { useState } from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import FilterLinesIcon from "@/components/svg_components/FilterLinesIcon";
import AccountFilterSubsection from "./AccountFilterSubsection";
import MultiDatepicker from "@/components/form/multi-datepicker/MultiDatepicker";

interface Props {
    isOpen: boolean;
    isStatusOpen: boolean;
    isTypeOpen: boolean;
    checkedStatuses: string[];
    checkedTypes: string[];
    toggleFilterPopover: (status: boolean) => void;
    toggleTypePopover: (status: boolean) => void;
    toggleStatusPopover: (status: boolean) => void;
    toggleStatus: (status: string) => void;
    toggleType: (status: string) => void;
}

const AccountFilterPopover = ({
    isOpen,
    isStatusOpen,
    isTypeOpen,
    checkedStatuses,
    checkedTypes,
    toggleType,
    toggleStatusPopover,
    toggleFilterPopover,
    toggleStatus,
    toggleTypePopover,
}: Props) => {
    const [dateOpen, setDateOpen] = useState(false);
    const [selectedDates, setSelectedDates] = useState<Date[] | undefined>(
        undefined,
    );

    const handleDateChange = (dates: Date[] | undefined) => {
        setSelectedDates(dates);
        // Optionally trigger filtering logic here
    };

    return (
        <Popover
            open={isOpen}
            onOpenChange={() => toggleFilterPopover(!isOpen)}
        >
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className="h-[40px] cursor-pointer font-normal"
                >
                    <FilterLinesIcon /> Filters
                </Button>
            </PopoverTrigger>
            <PopoverContent
                side="bottom"
                className="z-50 ml-5 flex h-auto w-[120px] flex-col rounded-[8px] p-0 md:w-[130px]"
            >
                <AccountFilterSubsection
                    label="Type"
                    open={isTypeOpen}
                    onOpen={toggleTypePopover}
                    options={["inflow", "outflow"]}
                    checkedStatuses={checkedTypes}
                    onToggle={toggleType}
                />
                <AccountFilterSubsection
                    label="Status"
                    open={isStatusOpen}
                    onOpen={toggleStatusPopover}
                    options={["successful", "pending", "failed"]}
                    checkedStatuses={checkedStatuses}
                    onToggle={toggleStatus}
                />
                {/* <Popover
                    open={dateOpen}
                    onOpenChange={() => setDateOpen(!dateOpen)}
                >
                    <PopoverTrigger asChild>
                        <div className="flex h-[36px] w-full items-center justify-between px-[12px] py-[8px] cursor-pointer">
                            <span className="text-[13px] leading-[20px] font-normal text-[#535862]">
                                Date Created
                            </span>
                        </div>
                    </PopoverTrigger>
                    <PopoverContent
                        side="right"
                        className="left-0 z-50 mt-7 ml-3.5 flex h-auto w-fit flex-col gap-[16px] rounded-[8px] p-[8px]"
                    >
                        <MultiDatepicker
                            name="transaction-dates"
                            value={
                                selectedDates?.map(date =>
                                    date.toISOString(),
                                ) || []
                            }
                            onChange={handleDateChange}
                            showIcon={false}
                        />
                    </PopoverContent>
                </Popover> */}
            </PopoverContent>
        </Popover>
    );
};

export default AccountFilterPopover;
