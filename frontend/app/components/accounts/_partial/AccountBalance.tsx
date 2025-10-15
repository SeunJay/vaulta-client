import { currencyNameToSymbol } from "@/constants/currencyMaps";
import React, { useState } from "react";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import { useTheme } from "@/context/ThemeContext";
import EyeIcon from "@/components/svg_components/EyeIcon";
import CrossedEyeIcon from "@/components/svg_components/CrossedEyeIcon";
import ViewAccountModal from "@/components/modals/accounts/ViewAccountModal";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

interface Props {
    id: string;
    currencyCode: string;
    balance: string;
    network: string;
    isDetailsAvailable: boolean;
}

const cryptoCurrencies = ["USDC", "USDT"];

const AccountBalance = ({
    id,
    currencyCode,
    balance,
    network,
    isDetailsAvailable,
}: Props) => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const sign = currencyDetails[currencyCode]?.sign || "";
    const [isAccountBalanceVisible, setIsAccountBalanceVisible] =
        useState(false);
    const [modalVisible, setModalVisible] = useState(false);

    const symbol = currencyNameToSymbol[currencyCode];

    const handleModalVisibility = (status: boolean) => {
        setModalVisible(status);
    };

    const { theme } = useTheme();
    const isDarkMode = theme === "dark";

    const renderViewAccountModal = () => {
        const modal = (
            <ViewAccountModal
                id={id}
                isOpen={modalVisible}
                currencyCode={currencyCode}
                handleModalVisibility={handleModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="flex gap-[8px]">
            {renderViewAccountModal()}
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
            <div className="flex flex-col gap-[2px] p-0">
                <div className="flex items-center gap-3.5 text-[14px] font-semibold text-[#717680]">
                    <button
                        className="m-0 flex cursor-pointer items-center gap-[10px] text-[12px] font-normal text-[#717680] dark:text-[#fff]"
                        onClick={() => {
                            setIsAccountBalanceVisible(
                                !isAccountBalanceVisible,
                            );
                        }}
                    >
                        {currencyCode} Balance
                        {isAccountBalanceVisible ? (
                            <EyeIcon />
                        ) : (
                            <CrossedEyeIcon />
                        )}
                    </button>
                </div>

                {isAccountBalanceVisible ? (
                    <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#fff]">
                        {`${sign}${balance}`}
                    </h2>
                ) : (
                    <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-[#fff]">
                        ****
                    </h2>
                )}

                {!cryptoCurrencies.includes(currencyCode) ? (
                    isDetailsAvailable && (
                        <button
                            className="flex h-[22px] w-[90px] cursor-pointer items-center justify-center rounded-[16px] border border-[#E9EAEB] dark:border-[#373A41]"
                            onClick={() => {
                                setModalVisible(true);
                            }}
                        >
                            <span className="text-[12px] font-medium text-[#414651]">
                                View Details
                            </span>
                        </button>
                    )
                ) : (
                    <button
                        className="flex h-[22px] w-[90px] cursor-pointer items-center justify-center rounded-[16px] border border-[#E9EAEB] dark:border-[#373A41]"
                        onClick={() => {
                            setModalVisible(true);
                        }}
                    >
                        <span className="text-[12px] font-medium text-[#414651]">
                            View Details
                        </span>
                    </button>
                )}
            </div>
        </div>
    );
};

export default AccountBalance;
