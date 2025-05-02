import { countryNameToFlagMap } from "@/constants/maps";
import Image from "next/image";
import React from "react";

interface Props {
    name: string;
    value: string | string[];
    isCountry?: boolean;
}

const KybInfoItem = ({ name, value, isCountry }: Props) => {
    return (
        <div className="flex w-full items-center justify-between">
            <h2 className="m-0 text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                {name}
            </h2>
            {value && Array.isArray(value) ? (
                <>
                    <h2 className="m-0 flex items-center gap-3 text-[14px] font-medium text-[#181D27]">
                        {value.map((item, i) => {
                            return (
                                <div
                                    className="flex items-center gap-2.5"
                                    key={i}
                                >
                                    {isCountry && (
                                        <Image
                                            src={`data:image/png;base64,${countryNameToFlagMap[item]}`}
                                            alt="country flag"
                                            width={24}
                                            height={24}
                                            className="h-[24px] w-[24px] rounded-full"
                                        />
                                    )}
                                    <span
                                        key={item}
                                        className="dark:text-[#fff]"
                                    >
                                        {item}
                                    </span>
                                </div>
                            );
                        })}
                    </h2>
                </>
            ) : (
                <div className="flex items-center gap-2.5">
                    {isCountry && value && (
                        <Image
                            src={`data:image/png;base64,${countryNameToFlagMap[value]}`}
                            alt="country flag"
                            width={24}
                            height={24}
                            className="h-[24px] w-[24px] rounded-full"
                        />
                    )}
                    <h2 className="m-0 flex items-center gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                        {value}
                    </h2>
                </div>
            )}
        </div>
    );
};

export default KybInfoItem;
