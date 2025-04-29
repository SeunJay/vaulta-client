"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import Input from "./InputField";

interface IOption {
    value: string;
    label: string;
}

interface CustomSelectProps {
    options: IOption[];
    onSelect: (value: string) => void;
    name: string;
    value: string;
    onChange?: any;
    hint?: string; // Optional hint text
    height?: number;
    error?: boolean | string;
    disabled?: boolean;
}

const CustomSelect: React.FC<CustomSelectProps> = ({
    options,
    name,
    value,
    onSelect,
    onChange,
    hint,
    height = 80,
    error,
    disabled,
}) => {
    const memoizedOptions = useMemo(() => options, [options]);
    const [searchTerm, setSearchTerm] = useState("");
    const [filteredOptions, setFilteredOptions] = useState(memoizedOptions);

    useEffect(() => {
        const handler = setTimeout(() => {
            setFilteredOptions(
                memoizedOptions.filter(option =>
                    option.label
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()),
                ),
            );
        }, 600);
        return () => clearTimeout(handler);
    }, [searchTerm, memoizedOptions]);

    const handleSelect = useCallback(
        (value: string) => {
            onSelect(value);
            onChange?.({ target: { value, name } });
        },
        [onSelect, onChange, name],
    );

    let inputClasses = `h-[45px] w-full rounded-lg border`;

    if (disabled) {
        inputClasses += `h-[45px] w-full rounded-lg bg-gray-200 cursor-not-allowed`;
    } else if (error) {
        inputClasses += `h-[45px] w-full rounded-lg text-error-800 border-error-500 focus:ring-3 focus:ring-error-500/10  dark:text-error-400 dark:border-error-500`;
    }

    return (
        <div className="relative">
            <Select
                value={value}
                // onValueChange={value => {
                //     onSelect(value);
                //     onChange?.({ target: { value, name } });
                // }}
                onValueChange={handleSelect}
                disabled={disabled} // Prevent opening
            >
                <SelectTrigger className={inputClasses}>
                    <SelectValue placeholder="Select an option" />
                </SelectTrigger>

                <SelectContent
                    className="no-scrollbar max-h-[40vh] overflow-y-auto"
                    key={value}
                >
                    {options.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {hint && error && (
                <p
                    className={`absolute bottom-[-17.5] text-xs ${
                        error ? "text-error-500" : "text-gray-500"
                    }`}
                >
                    {hint}
                </p>
            )}
        </div>
    );
};

export default React.memo(CustomSelect);
