import React, { useState } from "react";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import EyeIcon from "@/components/svg_components/EyeIcon";
import CrossedEyeIcon from "@/components/svg_components/CrossedEyeIcon";
import ViewAccountModal from "@/components/modals/accounts/ViewAccountModal";
import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";
import { useTheme } from "@/context/ThemeContext";
import { useRouter } from "next/navigation";

interface Props {
    id: string;
    currencyCode: string;
    network: string;
    symbol: string;
    balance: string;
    isActive?: boolean;
    isDetailsAvailable?: boolean;
    allAccounts: FormattedAccount[];
    onClick: () => void;
}

const AccountCard = ({
    id,
    currencyCode,
    symbol,
    balance,
    allAccounts,
    isActive,
    network,
    onClick,
    isDetailsAvailable,
}: Props) => {
    const router = useRouter();
    const [clickedId, setClickedId] = useState("");
    const [isAccountBalanceVisible, setIsAccountBalanceVisible] =
        useState(false);
    const [modalVisible, setModalVisible] = useState(false);

    const handleModalVisibility = (status: boolean) => {
        setModalVisible(status);
    };

    const { theme } = useTheme();
    const isDarkMode = theme === "dark";
    const isLightMode = theme === "light";

    const renderViewAccountModal = () => {
        const modal = (
            <ViewAccountModal
                id={clickedId}
                isOpen={modalVisible}
                currencyCode={currencyCode}
                handleModalVisibility={handleModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div
            className={`relative h-[96px] w-full cursor-pointer rounded-[12px] border border-[#E9EAEB] px-[14px] py-[12px] hover:bg-[#FAFAFA] dark:border-[#373A41] dark:hover:bg-[#13161B] ${isActive && isLightMode ? "border-[#EAAA08]" : isActive && isDarkMode ? "!border-[#EAAA08]" : ""}`}
            onClick={onClick}
        >
            {renderViewAccountModal()}
            <div className="flex w-full items-center justify-between">
                <div className="flex flex-col gap-[12px]">
                    <div className="relative flex items-center gap-[2px]">
                        <Image
                            src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                            alt="country flag"
                            width={16}
                            height={16}
                            className="h-[16px] w-[16px] rounded-full"
                        />
                        {network !== "" && (
                            <Image
                                src={`data:image/png;base64,${countryNameToFlagMap[network]}`}
                                alt="crypto network"
                                width={8}
                                height={8}
                                className="absolute top-2 left-2 h-[8px] w-[8px] rounded-full"
                            />
                        )}
                    </div>

                    <div className="flex w-fit flex-row items-center justify-between">
                        <div className="flex flex-col">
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
                    </div>
                </div>
                {/* {isDetailsAvailable && (
                    <button
                        className="flex w-fit cursor-pointer items-center justify-center self-center rounded-[16px] border border-[#E9EAEB] px-[6px] py-[2px] md:w-[90px] md:px-[8px] md:py-[4px] dark:border-[#373A41]"
                        onClick={() => {
                            setClickedId(id);
                            router.push(`/accounts/${id}`);
                        }}
                    >
                        <span className="text-[12px] font-normal text-[#717680]">
                            View Details
                        </span>
                    </button>
                )} */}
                <button
                    className="flex w-fit cursor-pointer items-center justify-center self-center rounded-[16px] border border-[#E9EAEB] px-[6px] py-[2px] md:w-[90px] md:px-[8px] md:py-[4px] dark:border-[#373A41]"
                    onClick={() => {
                        setClickedId(id);
                        router.push(`/accounts/${id}`);
                    }}
                >
                    <span className="text-[12px] font-normal text-[#717680]">
                        View Details
                    </span>
                </button>
            </div>
        </div>
    );
};

export default AccountCard;
