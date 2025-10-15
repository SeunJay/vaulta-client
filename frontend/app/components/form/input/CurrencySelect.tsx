"use client";

import { useState } from "react";
import CurrencyInput, { CurrencyInputProps } from "react-currency-input-field";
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
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

const currencies = [
    {
        code: "NGN",
        symbol: "₦",
        label: "Nigerian Naira",
    },
    {
        code: "ZAR",
        symbol: "R",
        label: "ZAR",
    },
    {
        code: "USD",
        symbol: "$",
        label: "Dollars",
    },
    {
        code: "USDT",
        symbol: "$",
        label: "USDT",
    },
    {
        code: "USDC",
        symbol: "$",
        label: "USDC",
    },
    // Add more as needed
];

interface Props {
    className?: string;
    selectedCurrency?: string;
    amount: number;
    handleCurrencyCodeChange: (currencyCode: string) => void;
    containerRef?: React.RefObject<HTMLElement | null>;
    disabled?: boolean;
}

export default function CurrencyDropdown({
    className,
    selectedCurrency,
    amount,
    handleCurrencyCodeChange,
    containerRef,
    disabled = false,
}: Props) {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const sign = currencyDetails[selectedCurrency || ""]?.sign || "";
    const supportedCurrencies = Object.entries(currencyDetails ?? {})?.map(
        ([key, value]) => ({
            code: key,
            symbol: value.sign,
            label: value.name,
            status: value.status,
        }),
    );

    const [open, setOpen] = useState(false);
    const [amt, setAmt] = useState("1");

    const selected = supportedCurrencies.find(
        cur => cur.code === selectedCurrency,
    );

    return (
        <div className="w-full">
            <Popover open={open} onOpenChange={setOpen}>
                <div className="relative flex w-full items-center justify-between rounded-[8px] border">
                    <span className="w-[50%]">
                        <CurrencyInput
                            name={"currency"}
                            placeholder={""}
                            value={amount}
                            onValueChange={value => {
                                setAmt(value || "");
                            }}
                            className={`h-full w-full px-[12px] text-[13px] text-[#414651] focus:outline-none dark:text-[#fff]`}
                            autoComplete={"no"}
                            prefix={sign}
                            allowNegativeValue={false}
                            disabled={disabled}
                        />
                    </span>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            className={`flex h-[37px] !w-[90px] items-center justify-between gap-1 px-0 py-2 hover:bg-white ${className} dark:border-[#fff]`}
                        >
                            <div className="ml-1 flex cursor-pointer items-center gap-2">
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
                </div>
                <PopoverPortal>
                    <PopoverContent
                        forceMount
                        sideOffset={4}
                        className="max-h-auto z-[9999] w-[100px] min-w-[var(--radix-popover-trigger-width)] overflow-y-auto p-0"
                    >
                        <Command className="w-full" value={selectedCurrency}>
                            <CommandInput placeholder="Search currency..." />
                            <CommandList className="no-scrollbar max-h-[200px] cursor-pointer overflow-y-auto">
                                {supportedCurrencies.map(currency => (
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
