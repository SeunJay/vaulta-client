import React from "react";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import { paymentMethodToIconMap } from "@/constants/currencyMaps";

interface Props {
    iconName: string;
    name: string;
    fee: string;
    prompt: string;
    currencyCode: string;
    balance: number;
    amount: number;
    paymentMethod: string;
    index: number;
    onChange: (method: string) => void;
}

const PaymentMethodCard = ({
    index,
    iconName,
    name,
    fee,
    prompt,
    currencyCode,
    paymentMethod,
    onChange,
    balance,
    amount,
}: Props) => {
    // const isDisabled = index === 0 && balance < amount;
    const isDisabled = balance < amount;

    const isFeeEmpty = fee === "";
    const isActive = isFeeEmpty
        ? paymentMethod === currencyCode
        : paymentMethod === iconName;

    const handleClick = () => {
        if (isDisabled) return;
        onChange(isFeeEmpty ? currencyCode : iconName);
    };

    const renderIcon = () => {
        if (isFeeEmpty) {
            const flag = countryNameToFlagMap[currencyCode];
            return (
                <Image
                    src={`data:image/png;base64,${flag}`}
                    alt="country flag"
                    width={16}
                    height={16}
                    className="h-[16px] w-[16px] rounded-full"
                />
            );
        }

        const IconComponent = paymentMethodToIconMap[iconName];
        return IconComponent?.({ width: "16", height: "16" });
    };

    return (
        <div
            className={`w-full cursor-pointer rounded-[12px] border-2 p-[10px] transition-colors ${
                isActive
                    ? "border-[#EAAA08]"
                    : "border-[#E9EAEB] hover:border-[#EAAA08]"
            } ${isDisabled && "cursor-not-allowed opacity-14"}`}
            onClick={handleClick}
        >
            <div className="flex gap-[12px]">
                <span className="flex h-[32px] w-[32px] flex-shrink-0 items-center justify-center rounded-[8px] border border-[#D5D7DA]">
                    {renderIcon()}
                </span>

                <div className="flex flex-col gap-0.5">
                    <h2 className="text-[12px] font-medium text-[#414651] dark:text-white">
                        {name}
                        <span className="ml-1.5 font-normal text-[#535862] dark:text-[#a19f9f]">
                            {fee}
                        </span>
                    </h2>
                    <p className="text-[12px] leading-[17px] text-[#535862] dark:text-[#a19f9f]">
                        {prompt}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PaymentMethodCard;
