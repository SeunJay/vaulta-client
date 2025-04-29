"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
    const currentYear = new Date().getFullYear();
    const [year, setYear] = React.useState(date?.getFullYear() ?? currentYear);

    React.useEffect(() => {
        if (date !== undefined) {
            onChange({ target: { value: date?.toLocaleDateString(), name } });
        }
    }, [date]);

    const handleYearChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedYear = parseInt(event.target.value, 10);
        setYear(selectedYear);
        setDate(
            new Date(selectedYear, date?.getMonth() ?? 0, date?.getDate() ?? 1),
        );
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
                    <div className="relative max-h-40 w-full overflow-y-auto rounded-md border bg-white">
                        <select
                            className="w-full cursor-pointer bg-white p-2 text-black outline-none"
                            value={year}
                            onChange={handleYearChange}
                        >
                            {Array.from(
                                { length: 100 },
                                (_, i) => currentYear - i,
                            ).map(yr => (
                                <option key={yr} value={yr} className="p-2">
                                    {yr}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Calendar */}
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        initialFocus
                        disabled={disabled}
                        defaultMonth={new Date(year, date?.getMonth() ?? 0)}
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
