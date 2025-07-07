"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { format, startOfYear, endOfYear, eachMonthOfInterval } from "date-fns";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { DateRange } from "react-day-picker";
import { useMediaQuery } from "@/hooks/media-query/useMediaQuery";

interface IDatePickerProps {
    name: string;
    defaultDate?: string;
    date: DateRange | undefined;
    onChange?: any;
    // setDate: React.Dispatch<React.SetStateAction<DateRange | undefined>>;
    error?: boolean | string;
    hint?: string;
    disabled?: boolean;
    mode?: "range";
    handleDateRangeChange: (dateRange: DateRange | undefined) => void;
}

export function DateRangePicker({
    date,
    // setDate,
    name,
    onChange,
    error,
    hint,
    disabled,
    handleDateRangeChange,
}: IDatePickerProps) {
    const isMobile = useMediaQuery("(max-width: 640px)");
    const defaultFrom = date?.from || new Date();
    const [month, setMonth] = React.useState<number>(defaultFrom.getMonth());
    const [year, setYear] = React.useState<number>(defaultFrom.getFullYear());

    const years = React.useMemo(() => {
        const currentYear = new Date().getFullYear();
        return Array.from(
            { length: currentYear - 1900 + 1 },
            (_, i) => currentYear - i,
        );
    }, []);

    const months = React.useMemo(() => {
        return eachMonthOfInterval({
            start: startOfYear(new Date(year, 0, 1)),
            end: endOfYear(new Date(year, 0, 1)),
        });
    }, [year]);

    React.useEffect(() => {
        if (date?.from) {
            onChange?.({
                target: {
                    name,
                    value: `${date.from.toLocaleDateString()}${
                        date.to ? " - " + date.to.toLocaleDateString() : ""
                    }`,
                },
            });
        }
    }, [date]);

    React.useEffect(() => {
        if (date?.from) {
            setYear(date.from.getFullYear());
        }
    }, [date]);

    const handleMonthChange = (selectedMonth: string) => {
        const newMonth = parseInt(selectedMonth, 10);
        setMonth(newMonth);
    };

    const handleYearChange = (selectedYear: string) => {
        const newYear = parseInt(selectedYear, 10);
        setYear(newYear);
        handleDateRangeChange(undefined);
    };

    const formattedDate = date?.from
        ? date.to
            ? `${format(date.from, "MMM dd, yyyy")} - ${format(date.to, "MMM dd, yyyy")}`
            : `${format(date.from, "MMM dd, yyyy")} - End`
        : "Pick a date range";

    let buttonClass = cn(
        "h-[40px] w-full justify-start text-left font-normal border border-[#D5D7DA]",
        !date?.from && "text-muted-foreground",
    );

    if (error) {
        buttonClass = cn(
            "h-[40px] w-full justify-start border border-red-500 text-left font-normal",
            !date?.from && "text-muted-foreground",
        );
    } else if (disabled) {
        buttonClass = cn(
            "h-[40px] w-full justify-start bg-gray-100 cursor-not-allowed text-left font-normal",
            !date?.from && "text-muted-foreground",
        );
    }

    return (
        <div className="relative">
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant={"ghost"}
                        className={buttonClass}
                        disabled={disabled}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        <span className="hidden md:block">{formattedDate}</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="z-9999 w-auto space-y-2 p-2"
                    align="start"
                >
                    <div className="flex justify-center space-x-1 p-2">
                        <Select
                            onValueChange={handleYearChange}
                            value={year.toString()}
                        >
                            <SelectTrigger className="w-[120px]">
                                <SelectValue placeholder="Year" />
                            </SelectTrigger>
                            <SelectContent>
                                {years.map(y => (
                                    <SelectItem key={y} value={y.toString()}>
                                        {y}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Calendar
                        mode="range"
                        selected={date}
                        onSelect={handleDateRangeChange}
                        initialFocus
                        disabled={disabled}
                        defaultMonth={new Date(year, month)}
                        month={new Date(year, month)}
                        onMonthChange={newMonth => {
                            setMonth(newMonth.getMonth());
                            setYear(newMonth.getFullYear());
                        }}
                        numberOfMonths={isMobile ? 1 : 2}
                        className="dark:bg-[#0C0E12]"
                        classNames={{
                            day_selected:
                                "bg-[#CA8504] text-white hover:bg-[#CA8504] !rounded-full",

                            day_range_start:
                                "bg-[#CA8504] text-white rounded-l-md",
                            day_range_end:
                                "bg-[#CA8504] text-white rounded-r-md",
                        }}
                    />
                </PopoverContent>
            </Popover>

            {hint && error && (
                <p className="text-error-500 absolute text-xs">{hint}</p>
            )}
        </div>
    );
}
