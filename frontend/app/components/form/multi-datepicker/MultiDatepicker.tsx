"use client";

import { CalendarIcon } from "lucide-react";
import React from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import "react-multi-date-picker/styles/layouts/mobile.css";
import "react-multi-date-picker/styles/backgrounds/bg-dark.css";
import { useTheme } from "@/context/ThemeContext";

interface IDatePickerProps {
    name: string;
    value: string[]; // array of ISO date strings
    onChange: (dates: Date[] | undefined) => void;
    disabled?: boolean;
    error?: boolean | string;
    hint?: string;
    className?: string;
    showIcon?: boolean;
}

const MultiDatepicker = ({
    name,
    value,
    onChange,
    disabled,
    error,
    hint,
    showIcon = true,
}: IDatePickerProps) => {
    const { theme } = useTheme();
    // Convert array of ISO strings to array of DateObjects
    const parsedValue =
        value && value.length
            ? value.map(v => new DateObject(new Date(v)))
            : undefined;

    const handleDateChange = (dates: DateObject[] | DateObject | null) => {
        if (Array.isArray(dates)) {
            const selectedDates = dates.map(d => d.toDate());
            onChange(selectedDates.length ? selectedDates : undefined);
        } else if (dates) {
            onChange([dates.toDate()]);
        } else {
            onChange(undefined);
        }
    };

    return (
        <div className="relative w-full">
            <DatePicker
                value={parsedValue}
                onChange={handleDateChange}
                disabled={disabled}
                range
                className={`rmdp-mobile dark:bg-gray w-full ${
                    theme === "dark" ? "bg-dark" : "rmdp-light"
                }`}
                aria-label={name}
                containerClassName="!w-full !rounded-[5px] !h-[20px] mt-[-20px]"
                containerStyle={{
                    width: "100%",
                    position: "relative",
                    height: "20px",
                }}
                placeholder="Select dates"
            />
            {showIcon && (
                <span className="absolute top-3 right-3 flex items-center text-gray-500">
                    <CalendarIcon />
                </span>
            )}

            {hint && (
                <p
                    className={`absolute mt-1 text-xs ${
                        error ? "text-red-500" : "text-gray-500"
                    }`}
                >
                    {hint}
                </p>
            )}
        </div>
    );
};

export default MultiDatepicker;
