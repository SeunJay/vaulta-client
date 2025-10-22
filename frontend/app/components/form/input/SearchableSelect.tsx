"use client";

import React, { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
    Command,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

interface IOption {
    label: string;
    value: string;
}

interface ISearchableSelectProps {
    name: string;
    options: IOption[];
    selected: string;
    onChange?: any;
    handleSelected: (role: string) => void;
    hint?: string; // Optional hint text
    className?: string;
    error?: boolean | string;
    disabled?: boolean;
}

export default function SearchableSelect({
    name,
    options,
    handleSelected,
    selected,
    onChange,
    hint,
    error,
    disabled,
    className,
}: ISearchableSelectProps) {
    const [open, setOpen] = useState(false);

    return (
        <div className="relative w-full">
            <Popover
                open={open}
                onOpenChange={val => !disabled && setOpen(val)}
            >
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        className={`h-[44px] w-full justify-between rounded-lg dark:bg-[#0C0E12] ${className} ${hint && "border border-red-500"} ${disabled && "!bg-gray-100"}`}
                    >
                        {selected
                            ? options.find(opt => opt.value === selected)?.label
                            : "Select an option"}
                        <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className={`max-h-auto z-9999 w-full min-w-[var(--radix-popover-trigger-width)] overflow-y-auto dark:bg-[#0C0E12] ${className}`}
                >
                    <Command className={`w-full dark:bg-[#0C0E12] ${className}`}>
                        <CommandInput placeholder="Search..." />
                        <CommandList className="max-h-[300px] overflow-y-auto">
                            {options.map(option => (
                                <CommandItem
                                    key={option.value}
                                    value={option.value}
                                    onSelect={value => {
                                        handleSelected(value);
                                        onChange({ target: { value, name } });
                                        setOpen(false);
                                    }}
                                    className="flex items-center justify-between"
                                >
                                    {option.label}
                                    {selected === option.value && (
                                        <Check className="text-primary h-4 w-4" />
                                    )}
                                </CommandItem>
                            ))}
                        </CommandList>
                    </Command>
                </PopoverContent>
                {/* Optional Hint Text */}
                {hint && (
                    <p className={`absolute text-xs ${"text-red-500"}`}>
                        {hint}
                    </p>
                )}
            </Popover>
        </div>
    );
}
