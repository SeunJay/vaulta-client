import React, { useState } from "react";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import ChevronDownIcon from "@/components/svg_components/ChevronDownIcon";
import EyeIcon from "@/components/svg_components/EyeIcon";
import CrossedEyeIcon from "@/components/svg_components/CrossedEyeIcon";
import ViewAccountModal from "@/components/modals/accounts/ViewAccountModal";

interface Props {
    currencyCode: string;
    symbol: string;
    balance: string;
}

const AccountCard = ({ currencyCode, symbol, balance }: Props) => {
    const [isAccountBalanceVisible, setIsAccountBalanceVisible] =
        useState(false);
    const [modalVisible, setModalVisible] = useState(false);

    const handleModalVisibility = (status: boolean) => {
        setModalVisible(status);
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
        <div className="h-[100px] w-full rounded-[12px] border border-[#E9EAEB] p-[10px] md:mx-0 md:h-[140px] md:w-[230px] dark:border-[#373A41]">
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
                    <span className="cursor-pointer">
                        <ChevronDownIcon strokeColor="#000" />
                    </span>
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
