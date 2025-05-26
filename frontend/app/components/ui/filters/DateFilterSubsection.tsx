import React from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { DateRangePicker } from "@/components/form/input/DateRangePicker";
import ChevronRightIcon from "@/components/svg_components/ChevronRightIcon";
import { DateRange } from "react-day-picker";

interface Props {
    isDateOpen: boolean;
    toggleDatePopover: (status: boolean) => void;
    dateRange: DateRange | undefined;
    handleDateRangeChange: (dateRange: DateRange | undefined) => void;
}

const DateFilterSubsection = ({
    isDateOpen,
    toggleDatePopover,
    dateRange,
    handleDateRangeChange,
}: Props) => {
    return (
        <Popover
            open={isDateOpen}
            onOpenChange={() => toggleDatePopover(!isDateOpen)}
        >
            <PopoverTrigger asChild>
                <div className="h-[36px] w-full cursor-pointer items-center justify-between px-[12px] py-[8px] md:flex dark:bg-[#0C0E12]">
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
                className="left-0 z-50 mt-0 ml-1.5 flex h-auto w-fit flex-col gap-[16px] rounded-[8px] p-[8px] dark:bg-[#0C0E12]"
            >
                <DateRangePicker
                    name="dateRange"
                    date={dateRange}
                    handleDateRangeChange={handleDateRangeChange}
                    onChange={() => {}}
                />
            </PopoverContent>
        </Popover>
    );
};

export default DateFilterSubsection;
