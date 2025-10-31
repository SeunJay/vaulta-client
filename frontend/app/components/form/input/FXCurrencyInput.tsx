import Image from "next/image";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { useTheme } from "@/context/ThemeContext";
import React, { useEffect, useRef, useState } from "react";
import CurrencyInput from "react-currency-input-field";
import { countryNameToFlagMap } from "@/constants/maps";
import ChevronDownIcon from "@/components/svg_components/ChevronDownIcon";
import { Check } from "lucide-react";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

interface FXAccount {
    id: string;
    currencyCode: string;
    balance: string;
    network: string;
}

interface Props {
    account: FXAccount;
    accounts: FormattedAccount[];
    onChange: (id: string) => void;
    labelText: string;
    otherSelectedCurrency?: string;
    amount: string;
    disabled?: boolean;
    onAmountChange: (amount: string) => void;
    isHideBalance?: boolean;
}

const FXCurrencyInput = ({
    labelText,
    account,
    accounts,
    otherSelectedCurrency,
    onChange,
    amount,
    onAmountChange,
    disabled = false,
    isHideBalance = true,
}: Props) => {
    const currencyDetails = useAppSelector(getCurrencyDetails);

    const currencyCode = account.currencyCode;
    const [open, setOpen] = useState(false);

    const { theme } = useTheme();
    const isDarkMode = theme === "dark";

    const symbol = currencyDetails[currencyCode]?.sign || "";

    const spanRef = useRef<HTMLSpanElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // 👇 Focus input only once on mount
    useEffect(() => {
        const inputEl = wrapperRef.current?.querySelector("input");
        inputEl?.focus();
    }, []);

    // 👇 Resize input width based on content, without changing focus
    useEffect(() => {
        const inputEl = wrapperRef.current?.querySelector("input");
        if (inputEl && spanRef.current) {
            const spanWidth = spanRef.current.offsetWidth;
            inputEl.style.width = `${spanWidth + 10}px`;
        }
    }, [amount]);

    return (
        <div className="h-[90px] w-full rounded-[8px] border border-[#D5D7DA] bg-[#FAFAFA] p-[16px] hover:border-[#CA8504] dark:border-[#373A41] dark:bg-[#0C0E12] hover:dark:border-[#CA8504]">
            <section className="flex h-full w-full flex-col gap-[4px]">
                {/* Label + Balance */}
                <div className="flex items-center justify-between">
                    <label className="m-0 text-[14px] leading-[20px] font-medium text-[#181D27] dark:text-[#fff]">
                        {labelText}
                    </label>
                    {isHideBalance && (
                        <p className="m-0 text-[14px] text-[#717680]">
                            Bal:
                            <span className="font-semibold">
                                {symbol}
                                {account.balance}
                            </span>
                        </p>
                    )}
                </div>

                {/* Currency selector + Input */}
                <div className="flex items-center justify-between">
                    <div className="relative flex items-center gap-2">
                        {/* Flag */}
                        <Image
                            src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                            alt="country flag"
                            width={16}
                            height={16}
                            className="h-[16px] w-[16px] rounded-full"
                        />

                        {account.network !== "" && (
                            <Image
                                src={`data:image/png;base64,${countryNameToFlagMap[account.network]}`}
                                alt="crypto network"
                                width={8}
                                height={8}
                                className="absolute top-2.5 left-2 h-[8px] w-[8px] rounded-full"
                            />
                        )}

                        {/* Dropdown */}
                        <div className="flex flex-col gap-[6px]">
                            <Popover open={open} onOpenChange={setOpen}>
                                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#717680]">
                                    <span className="font-normal text-[#181D27] dark:text-white">
                                        {currencyCode}
                                    </span>

                                    <PopoverTrigger asChild>
                                        <span
                                            className="flex h-[17.5px] w-[17.5px] cursor-pointer items-center justify-center rounded-full border border-[#E9EAEB]"
                                            onClick={() => setOpen(!open)}
                                        >
                                            <ChevronDownIcon
                                                strokeColor={
                                                    isDarkMode
                                                        ? "#fff"
                                                        : "#181D27"
                                                }
                                                width="16"
                                                height="16"
                                            />
                                        </span>
                                    </PopoverTrigger>

                                    <PopoverContent className="no-scrollbar z-[9999] flex max-h-[200px] w-[170px] flex-col gap-3 overflow-y-auto p-[8px]">
                                        {accounts.map(acct => (
                                            <div
                                                className={`flex h-[55px] cursor-pointer items-center justify-between hover:bg-[#fafafa] dark:hover:bg-[#22262F] ${
                                                    otherSelectedCurrency ===
                                                    acct.currency
                                                        ? "!cursor-not-allowed opacity-10"
                                                        : ""
                                                } ${
                                                    account.id === acct.id
                                                        ? isDarkMode
                                                            ? "bg-[#22262F]"
                                                            : "bg-[#fafafa]"
                                                        : ""
                                                }`}
                                                key={acct.id}
                                                onClick={() => {
                                                    if (
                                                        otherSelectedCurrency ===
                                                        acct.currency
                                                    )
                                                        return;
                                                    onChange(acct.id);
                                                    setOpen(false);
                                                }}
                                            >
                                                <div className="relative flex items-center gap-[8px]">
                                                    <Image
                                                        src={`data:image/png;base64,${countryNameToFlagMap[acct.currency]}`}
                                                        alt="country flag"
                                                        width={24}
                                                        height={24}
                                                        className="h-[24px] w-[24px] rounded-full"
                                                    />
                                                    {acct.network !== "" && (
                                                        <Image
                                                            src={`data:image/png;base64,${countryNameToFlagMap[acct.network || ""]}`}
                                                            alt="crypto network"
                                                            width={10}
                                                            height={10}
                                                            className="absolute top-3 left-3.5 h-[10px] w-[10px] rounded-full"
                                                        />
                                                    )}
                                                    <span className="text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                                                        {acct.currency}
                                                    </span>
                                                </div>
                                                {account.id === acct.id && (
                                                    <Check className="h-4 w-4 text-[#CA8504]" />
                                                )}
                                            </div>
                                        ))}
                                    </PopoverContent>
                                </div>
                            </Popover>
                        </div>
                    </div>

                    {/* Amount Input */}
                    <div
                        ref={wrapperRef}
                        className="relative flex items-center gap-1"
                    >
                        <span className="m-0 text-[20px] font-semibold text-[#717680]">
                            {currencyDetails[currencyCode]?.sign || ""}
                        </span>
                        <CurrencyInput
                            name="currency"
                            placeholder=""
                            value={amount}
                            onValueChange={value => onAmountChange(value || "")}
                            className="h-full px-[1px] text-[20px] font-semibold text-[#414651] focus:outline-none dark:text-[#fff]"
                            autoComplete="off"
                            allowNegativeValue={false}
                            style={{ width: "auto" }}
                            disabled={disabled}
                        />
                        {/* Hidden span for width calculation */}
                        <span
                            ref={spanRef}
                            className="pointer-events-none absolute top-0 left-0 z-[-1] text-[20px] font-semibold whitespace-pre opacity-0"
                        >
                            {amount || "0"}
                        </span>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default FXCurrencyInput;
