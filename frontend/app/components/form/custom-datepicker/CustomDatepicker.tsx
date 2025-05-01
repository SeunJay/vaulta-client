"use client";

import { CalendarIcon } from "lucide-react";
import React from "react";
import DatePicker, { Calendar, DateObject } from "react-multi-date-picker";

interface IDatePickerProps {
    name: string;
    value: string;
    onChange: (date: Date | undefined) => void;
    disabled?: boolean;
    error?: boolean | string;
    hint?: string;
}

const CustomDatepicker = ({
    name,
    value,
    onChange,
    disabled,
    error,
    hint,
}: IDatePickerProps) => {
    const handleDateChange = (date: DateObject | DateObject[] | null) => {
        if (Array.isArray(date)) {
            onChange(date[0]?.toDate() ?? undefined);
        } else {
            onChange(date?.toDate() ?? undefined);
        }
    };

    const parsedValue =
        value && !isNaN(Date.parse(value))
            ? new DateObject(new Date(value))
            : undefined;

    return (
        <div className="relative w-full">
            <DatePicker
                value={parsedValue}
                onChange={handleDateChange}
                disabled={disabled}
                className="w-full"
                aria-label={name}
                containerClassName="!w-full !rounded-[5px] !h-[40px]"
                containerStyle={{
                    width: "100%",
                    position: "relative",
                }}
            />

            <span className="absolute top-3 right-3 flex items-center text-gray-500">
                <CalendarIcon />
            </span>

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

export default CustomDatepicker;
