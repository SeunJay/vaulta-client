"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { PopoverPortal } from "@radix-ui/react-popover";

import {
    Command,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { countryNameToFlagMap } from "@/constants/maps";

const currencies = [
    {
        code: "NGN",
        symbol: "₦",
        label: "Nigerian Naira",
    },
    {
        code: "USD",
        symbol: "$",
        label: "US Dollar",
    },
    {
        code: "GBP",
        symbol: "£",
        label: "Euro",
    },
    // Add more as needed
];

interface Props {
    className?: string;
    selectedCurrency?: string;
    amount: number;
    handleCurrencyCodeChange: (currencyCode: string) => void;
    containerRef?: React.RefObject<HTMLElement | null>;
}

export default function CurrencyDropdown({
    className,
    selectedCurrency,
    amount,
    handleCurrencyCodeChange,
    containerRef,
}: Props) {
    const [open, setOpen] = useState(false);

    const selected = currencies.find(cur => cur.code === selectedCurrency);

    return (
        <div className="z-999 w-full">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="ghost"
                        className={`flex h-[37px] w-[200px] items-center justify-between gap-1 rounded-[8px] border px-3 py-2 ${className} dark:border-[#fff]`}
                    >
                        <div className="flex items-center gap-1.5">
                            <span className="text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                                {selected?.symbol}
                            </span>
                            <span className="text-[14px] font-normal text-[#181D27] dark:text-[#fff]">
                                {amount.toLocaleString()}
                            </span>
                        </div>
                        <div className="ml-2 flex cursor-pointer items-center gap-3">
                            <Image
                                src={`data:image/png;base64,${countryNameToFlagMap[selected?.code || ""]}`}
                                alt="country flag"
                                width={16}
                                height={16}
                                className="h-[16px] w-[16px] rounded-full"
                            />
                            <span className="flex items-center gap-1">
                                <span className="text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                                    {selected?.code}
                                </span>
                                <ChevronDown
                                    className="h-4 w-4 p-0"
                                    color="#A4A7AE"
                                />
                            </span>
                        </div>
                    </Button>
                </PopoverTrigger>
                <PopoverPortal container={containerRef?.current}>
                    <PopoverContent
                        forceMount
                        sideOffset={4}
                        className="max-h-auto left-0 z-[9999] w-fit min-w-[var(--radix-popover-trigger-width)] overflow-y-auto p-0"
                    >
                        <Command className="w-full" value={selectedCurrency}>
                            <CommandInput placeholder="Search currency..." />
                            <CommandList className="max-h-[300px] overflow-y-auto">
                                {currencies.map(currency => (
                                    <CommandItem
                                        key={currency.code}
                                        value={currency.code}
                                        onSelect={value => {
                                            handleCurrencyCodeChange(value);
                                            setOpen(false);
                                        }}
                                        className="flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span>{currency.code}</span>
                                        </div>
                                        {selectedCurrency === currency.code && (
                                            <Check className="text-primary h-4 w-4" />
                                        )}
                                    </CommandItem>
                                ))}
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </PopoverPortal>
            </Popover>
        </div>
    );
}
