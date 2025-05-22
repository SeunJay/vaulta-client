import React, { useState } from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import FilterLinesIcon from "@/components/svg_components/FilterLinesIcon";
import AccountFilterSubsection from "./AccountFilterSubsection";
import ChevronRightIcon from "@/components/svg_components/ChevronRightIcon";
import { DateRange } from "react-day-picker";
import { DateRangePicker } from "@/components/form/input/DateRangePicker";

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
    const [range, setRange] = useState<DateRange | undefined>();

    const [dateOpen, setDateOpen] = useState(false);

    const handleChange = (e: { target: { name: string; value: string } }) => {
        console.log(`${e.target.name}: ${e.target.value}`);
    };

    // console.log(range?.from?.toLocaleDateString());
    // console.log(range?.to?.toLocaleDateString());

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

                <Popover
                    open={dateOpen}
                    onOpenChange={() => setDateOpen(!dateOpen)}
                >
                    <PopoverTrigger asChild>
                        <div className="h-[36px] w-full cursor-pointer items-center justify-between px-[12px] py-[8px] md:flex">
                            <span className="text-[13px] leading-[20px] font-normal text-[#535862] dark:text-white">
                                Date
                            </span>

                            <span className="cursor-pointer" tabIndex={0}>
                                <ChevronRightIcon />
                            </span>
                        </div>
                    </PopoverTrigger>
                    <PopoverContent
                        side="right"
                        className="left-0 z-50 mt-0 ml-1.5 flex h-auto w-fit flex-col gap-[16px] rounded-[8px] p-[8px]"
                    >
                        <DateRangePicker
                            name="reportingRange"
                            date={range}
                            setDate={setRange}
                            onChange={handleChange}
                        />
                    </PopoverContent>
                </Popover>
            </PopoverContent>
        </Popover>
    );
};

export default AccountFilterPopover;
