"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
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
        flag: "🇳🇬",
        label: "Nigerian Naira",
    },
    {
        code: "USD",
        symbol: "$",
        flag: "🇺🇸",
        label: "US Dollar",
    },
    {
        code: "GBP",
        symbol: "€",
        flag: "🇪🇺",
        label: "Euro",
    },
    // Add more as needed
];

interface Props {
    className?: string;
    selectedCurrency?: string;
    amount: number;
    handleCurrencyCodeChange: (currencyCode: string) => void;
}

export default function CurrencyDropdown({
    className,
    selectedCurrency,
    amount,
    handleCurrencyCodeChange,
}: Props) {
    const [open, setOpen] = useState(false);

    const selected = currencies.find(cur => cur.code === selectedCurrency);

    return (
        <div className="w-full">
            {/* Currency Dropdown */}
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <div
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

                        <Button
                            variant="ghost"
                            className="ml-2 flex cursor-pointer items-center gap-3 !p-0 hover:bg-transparent"
                        >
                            <span className="h-[16px] w-[16px]">
                                {/* {selected?.flag} */}
                                <Image
                                    src={`data:image/png;base64,${countryNameToFlagMap[selected?.code || ""]}`}
                                    alt="country flag"
                                    width={16}
                                    height={16}
                                    className="h-[16px] w-[16px] rounded-full"
                                />
                            </span>
                            <span className="flex items-center gap-1">
                                <span className="text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                                    {selected?.code}
                                </span>
                                <ChevronDown
                                    className="h-4 w-4 p-0"
                                    color="#A4A7AE"
                                />
                            </span>
                        </Button>
                    </div>
                </PopoverTrigger>
                <PopoverContent className="max-h-auto overflow-y-aut left-0 w-fit min-w-[var(--radix-popover-trigger-width)] p-0">
                    <Command className="w-full">
                        <CommandInput placeholder="Search currency..." />
                        <CommandList className="max-h-[300px] overflow-y-auto">
                            {currencies.map(currency => (
                                <CommandItem
                                    key={currency.code}
                                    value={currency.code}
                                    onSelect={() => {
                                        handleCurrencyCodeChange(currency.code);
                                        setOpen(false);
                                    }}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-2">
                                        <span>{currency.flag}</span>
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
            </Popover>
        </div>
    );
}
