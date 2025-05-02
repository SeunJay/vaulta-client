"use client";
import React from "react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface IOption {
    value: string;
    label: string;
}

interface CustomSelectProps {
    options: IOption[];
    onSelect: (value: string) => void;
    value: string;
}

const MobileTabSelect: React.FC<CustomSelectProps> = ({
    options,
    value,
    onSelect,
}) => {
    let inputClasses = `h-[45px] w-full rounded-lg border`;

    return (
        <div className="relative w-[80%] md:w-[60%] lg:w-[50%] xl:hidden">
            <Select
                value={value}
                onValueChange={value => {
                    onSelect(value);
                }}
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
        </div>
    );
};

export default MobileTabSelect;
