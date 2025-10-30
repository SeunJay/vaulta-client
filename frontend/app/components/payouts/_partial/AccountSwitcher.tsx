import { currencyNameToSymbol } from "@/constants/currencyMaps";
import React, { useState } from "react";
import Image from "next/image";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { countryNameToFlagMap } from "@/constants/maps";
import ChevronDownIcon from "@/components/svg_components/ChevronDownIcon";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import { Check } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";
import { updateActiveAccount } from "@/redux/dashboard/dashboardSlice";
import { useTheme } from "@/context/ThemeContext";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

interface Props {
    id: string;
    currencyCode: string;
    balance: string;
    network: string;
}

const AccountSwitcher = ({ id, currencyCode, balance, network }: Props) => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const [open, setOpen] = useState(false);
    const symbol = currencyDetails[currencyCode]?.sign || "";
    const { allAccounts } = useFetchAllAccounts();

    const { theme } = useTheme();
    const isDarkMode = theme === "dark";

    const dispatch = useAppDispatch();

    const handleAccountSelection = (acct: FormattedAccount) => {
        dispatch(
            updateActiveAccount({
                id: acct.id,
                currencyCode: acct.currency,
                balance: acct.balance,
                network: acct?.network ?? "",
                wallet_address: acct?.wallet_address ?? "",
                details: acct.details,
            }),
        );
        setOpen(false);
    };

    return (
        <div className="flex items-center gap-[8px]">
            <div className="relative h-auto w-auto">
                <Image
                    src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                    alt="country flag"
                    width={40}
                    height={40}
                    className="h-[40px] w-[40px] rounded-full"
                />
                {network && (
                    <Image
                        src={`data:image/png;base64,${countryNameToFlagMap[network]}`}
                        alt="country flag"
                        width={16}
                        height={16}
                        className="absolute top-6 right-[-3] h-[16px] w-[16px] rounded-full border-2 border-white"
                    />
                )}
            </div>
            <div className="flex flex-col gap-[6px]">
                <Popover open={open} onOpenChange={setOpen}>
                    <div className="flex items-center gap-3.5 text-[14px] font-semibold text-[#717680]">
                        <span className="">{currencyCode} Balance</span>

                        <PopoverTrigger asChild>
                            <span
                                className="flex h-[17.5px] w-[17.5px] cursor-pointer items-center justify-center rounded-full border border-[#E9EAEB]"
                                onClick={() => {
                                    setOpen(!open);
                                }}
                            >
                                <ChevronDownIcon
                                    strokeColor={`${isDarkMode ? "#fff" : "#181D27"}`}
                                    width="16"
                                    height="16"
                                />
                            </span>
                        </PopoverTrigger>
                        <PopoverContent className="z-9999 flex h-auto w-[220px] flex-col p-[8px]">
                            {allAccounts.map(acct => (
                                <div
                                    className={`flex h-[40px] cursor-pointer items-center justify-between hover:bg-[#fafafa] dark:hover:bg-[#22262F] ${id === acct.id && !isDarkMode ? "bg-[#fafafa]" : id === acct.id && isDarkMode ? "bg-[#22262F]" : ""}`}
                                    key={acct.id}
                                    onClick={() => {
                                        handleAccountSelection(acct);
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

                                    {id === acct.id && (
                                        <Check className="h-4 w-4 text-[#CA8504]" />
                                    )}
                                </div>
                            ))}
                        </PopoverContent>
                    </div>
                </Popover>
                <p className="m-0 text-[12px] text-[#717680] dark:text-white">
                    {`${symbol}${balance.toLocaleString()}`}
                </p>
            </div>
        </div>
    );
};

export default AccountSwitcher;
