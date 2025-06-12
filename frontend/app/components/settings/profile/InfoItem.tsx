import React from "react";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";

interface Props {
    title: string;
    value: string;
    isCountry?: boolean;
    icon: React.ReactNode;
}

const InfoItem = ({ title, value, icon, isCountry }: Props) => {
    return (
        <div className="flex h-auto gap-[12px]">
            {isCountry ? (
                <Image
                    src={`data:image/png;base64,${countryNameToFlagMap[value]}`}
                    alt={'country flag'}
                    width={20}
                    height={20}
                    className="h-[20px] w-[20px] rounded-full"
                />
            ) : (
                <>{icon}</>
            )}

            <div className="flex h-[38px] flex-col gap-1">
                <h2 className="m-0 text-[14px] font-normal text-[#535862] dark:text-white">
                    {title}
                </h2>
                <p className="text-[14px] font-medium text-[#171717] dark:text-white">
                    {value}
                </p>
            </div>
        </div>
    );
};

export default InfoItem;
