"use client";

import React, { useEffect, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import Image from "next/image";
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
import { countryNameToFlagMap } from "@/constants/maps";

interface IOption {
    label: string;
    value: string;
}

interface ISearchableSelectProps {
    name: string;
    options: IOption[];
    selected: string;
    defaultSelected?: string;
    onChange?: any;
    handleSelected?: (role: string) => void;
    hint?: string; // Optional hint text
    error?: boolean | string;
    disabled?: boolean;
    showIcon?: boolean;
}

export default function Dropdown({
    name,
    options,
    handleSelected,
    selected,
    onChange,
    hint,
    error,
    disabled,
    defaultSelected,
    showIcon = true,
}: ISearchableSelectProps) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (defaultSelected) {
            onChange({ target: { value: defaultSelected, name } });
        }
    }, [defaultSelected]);

    const selectedOption = options.find(opt => opt.value === selected)?.label;

    return (
        <div className="relative z-999 w-full cursor-pointer">
            <Popover
                open={open}
                onOpenChange={val => !disabled && setOpen(val)}
            >
                <PopoverTrigger asChild className="cursor-pointer">
                    <Button
                        variant="outline"
                        className={`h-[42px] w-full justify-between rounded-lg ${hint && "border border-red-500"} ${disabled && "!bg-gray-100"}`}
                    >
                        {selectedOption ? (
                            <>
                                <span className="flex items-center gap-[8px]">
                                    {showIcon && (
                                        <Image
                                            src={`data:image/png;base64,${countryNameToFlagMap[selectedOption]}`}
                                            alt="country flag"
                                            width={16}
                                            height={16}
                                            className="h-[16px] w-[16px] rounded-full"
                                        />
                                    )}

                                    {selectedOption}
                                </span>
                            </>
                        ) : (
                            <span>Select an option</span>
                        )}

                        <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    forceMount
                    sideOffset={4}
                    className="max-h-auto left-0 !z-99999 w-fit min-w-[var(--radix-popover-trigger-width)] overflow-y-auto bg-white"
                >
                    <Command className="w-full">
                        <CommandInput placeholder="Search..." />
                        <CommandList className="max-h-[300px] overflow-y-auto">
                            {options.map(option => (
                                <CommandItem
                                    key={option.value}
                                    value={option.value}
                                    onSelect={value => {
                                        handleSelected?.(value);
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
