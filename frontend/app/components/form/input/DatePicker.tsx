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

interface IDatePickerProps {
    name: string;
    defaultDate?: string;
    date: Date | undefined;
    onChange?: any;
    setDate: React.Dispatch<React.SetStateAction<Date | undefined>>;
    error?: boolean | string;
    hint?: string; // Optional hint text
    disabled?: boolean;
    mode?: "single" | "default" | "multiple" | "range";
}

export function DatePicker({
    date,
    setDate,
    name,
    onChange,
    error,
    hint,
    disabled,
}: IDatePickerProps) {
    const [month, setMonth] = React.useState<number>(
        date ? date.getMonth() : new Date().getMonth(),
    );
    const [year, setYear] = React.useState<number>(
        date ? date.getFullYear() : new Date().getFullYear(),
    );

    const years = React.useMemo(() => {
        const currentYear = new Date().getFullYear();
        return Array.from(
            { length: currentYear - 1900 + 1 },
            (_, i) => currentYear - i,
        );
    }, []);

    const months = React.useMemo(() => {
        if (year) {
            return eachMonthOfInterval({
                start: startOfYear(new Date(year, 0, 1)),
                end: endOfYear(new Date(year, 0, 1)),
            });
        }
        return [];
    }, [year]);

    React.useEffect(() => {
        if (date !== undefined) {
            onChange?.({ target: { value: date?.toLocaleDateString(), name } });
        }
    }, [date]);

    React.useEffect(() => {
        if (date) {
            setYear(date.getFullYear());
        }
    }, [date]);

    const handleMonthChange = (selectedMonth: string) => {
        const newMonth = parseInt(selectedMonth, 10);
        setMonth(newMonth);
        if (date) {
            const newDate = new Date(date);
            newDate.setMonth(newMonth);
            setDate(newDate);
        } else {
            setDate(new Date(year, newMonth, 1));
        }
    };

    const handleYearChange = (selectedYear: string) => {
        const newYear = parseInt(selectedYear, 10);
        setYear(newYear);
        if (date) {
            const newDate = new Date(date);
            newDate.setFullYear(newYear);
            setDate(newDate);
        }
    };

    let buttonClass = cn(
        "h-[45px] w-full justify-start text-left font-normal",
        !date && "text-muted-foreground",
    );

    if (error) {
        buttonClass = cn(
            "h-[45px] w-full justify-start border border-red-500 text-left font-normal",
            !date && "text-muted-foreground",
        );
    } else if (disabled) {
        buttonClass = cn(
            "h-[45px] w-full justify-start bg-gray-100 cursor-not-allowed text-left font-normal",
            !date && "text-muted-foreground",
        );
    }

    return (
        <div className="relative">
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant={"outline"} className={buttonClass}>
                        <CalendarIcon />
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto space-y-2 p-2" align="start">
                    {/* Year Selector - Scrollable Dropdown */}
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
                        <Select
                            onValueChange={handleMonthChange}
                            value={month.toString()}
                        >
                            <SelectTrigger className="w-[120px]">
                                <SelectValue placeholder="Month" />
                            </SelectTrigger>
                            <SelectContent>
                                {months.map((m, index) => (
                                    <SelectItem
                                        key={index}
                                        value={index.toString()}
                                    >
                                        {format(m, "MMMM")}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Calendar */}
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        initialFocus
                        disabled={disabled}
                        defaultMonth={new Date(year, date?.getMonth() ?? 0)}
                        month={new Date(year, month)}
                        onMonthChange={newMonth => {
                            setMonth(newMonth.getMonth());
                            setYear(newMonth.getFullYear());
                        }}
                    />
                </PopoverContent>
            </Popover>

            {/* Optional Hint Text */}
            {hint && error && (
                <p
                    className={`absolute text-xs ${
                        error ? "text-error-500" : "text-gray-500"
                    }`}
                >
                    {hint}
                </p>
            )}
        </div>
    );
}
