import React, { useState } from "react";
import Image from "next/image";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { countryNameToFlagMap } from "@/constants/maps";
import ChevronDownIcon from "@/components/svg_components/ChevronDownIcon";
import EyeIcon from "@/components/svg_components/EyeIcon";
import CrossedEyeIcon from "@/components/svg_components/CrossedEyeIcon";
import ViewAccountModal from "@/components/modals/accounts/ViewAccountModal";
import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";
import { Check } from "lucide-react";
import { useAppDispatch } from "@/redux/hook";
import { updateActiveAccount } from "@/redux/dashboard/dashboardSlice";
import { useTheme } from "@/context/ThemeContext";

interface Props {
    id: string;
    currencyCode: string;
    symbol: string;
    balance: string;
    allAccounts: FormattedAccount[];
}

const AccountCard = ({
    id,
    currencyCode,
    symbol,
    balance,
    allAccounts,
}: Props) => {
    const [open, setOpen] = useState(false);
    const [isAccountBalanceVisible, setIsAccountBalanceVisible] =
        useState(false);
    const [modalVisible, setModalVisible] = useState(false);

    const handleModalVisibility = (status: boolean) => {
        setModalVisible(status);
    };

    const { theme } = useTheme();
    const isDarkMode = theme === "dark";

    const dispatch = useAppDispatch();

    const handleAccountSelection = (acct: FormattedAccount) => {
        dispatch(
            updateActiveAccount({
                id: acct.id,
                currencyCode: acct.currency,
                balance: acct.balance,
            }),
        );
        setOpen(false);
    };

    const renderViewAccountModal = () => {
        const modal = (
            <ViewAccountModal
                isOpen={modalVisible}
                handleModalVisibility={handleModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="relative h-[100px] w-full rounded-[12px] border border-[#E9EAEB] p-[10px] md:mx-0 md:h-[140px] md:w-[230px] dark:border-[#373A41]">
            {renderViewAccountModal()}
            <div className="flex flex-col gap-[12px]">
                <div className="flex items-center gap-[2px]">
                    <Image
                        src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                        alt="country flag"
                        width={16}
                        height={16}
                        className="h-[16px] w-[16px] rounded-full"
                    />
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger asChild>
                            <span
                                className="cursor-pointer"
                                onClick={() => setOpen(!open)}
                            >
                                <ChevronDownIcon
                                    strokeColor={`${isDarkMode ? "#fff" : "#000"}`}
                                />
                            </span>
                        </PopoverTrigger>
                        <PopoverContent
                            className="absolute top-4 left-[-20px] flex h-auto w-[220px] flex-col p-[8px]"
                            side="left"
                        >
                            {allAccounts.map(acct => (
                                <div
                                    className={`flex h-[40px] cursor-pointer items-center justify-between hover:bg-[#fafafa] dark:hover:bg-[#22262F] ${id === acct.id && !isDarkMode ? "bg-[#fafafa]" : id === acct.id && isDarkMode ? "bg-[#22262F]" : ""}`}
                                    key={acct.id}
                                    onClick={() => {
                                        handleAccountSelection(acct);
                                    }}
                                >
                                    <div className="flex items-center gap-[8px]">
                                        <Image
                                            src={`data:image/png;base64,${countryNameToFlagMap[acct.currency]}`}
                                            alt="country flag"
                                            width={24}
                                            height={24}
                                            className="h-[24px] w-[24px] rounded-full"
                                        />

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
                    </Popover>
                </div>

                <div className="flex flex-row justify-between gap-1 md:flex-col">
                    <div className="flex flex-col gap-1">
                        <button
                            className="m-0 flex cursor-pointer items-center gap-[10px] text-[12px] font-normal text-[#717680] dark:text-[#fff]"
                            onClick={() => {
                                setIsAccountBalanceVisible(
                                    !isAccountBalanceVisible,
                                );
                            }}
                        >
                            Available Balance
                            {isAccountBalanceVisible ? (
                                <EyeIcon />
                            ) : (
                                <CrossedEyeIcon />
                            )}
                        </button>

                        {isAccountBalanceVisible ? (
                            <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#fff]">
                                {`${symbol}${balance}`}
                            </h2>
                        ) : (
                            <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#fff]">
                                ****
                            </h2>
                        )}
                    </div>

                    <button
                        className="flex w-fit cursor-pointer items-center justify-center rounded-[16px] border border-[#E9EAEB] px-[6px] py-[2px] md:w-[90px] md:px-[8px] md:py-[4px] dark:border-[#373A41]"
                        onClick={() => setModalVisible(true)}
                    >
                        <span className="text-[12px] font-normal text-[#717680]">
                            View Details
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AccountCard;
