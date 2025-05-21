import React from "react";
import { TabsTrigger } from "@/components/ui/tabs";
import VerticalSeparator from "@/components/svg_components/VerticalSeparator";
import ActiveStepIcon from "@/components/svg_components/ActiveStepIcon";
import StepIcon from "@/components/svg_components/StepIcon";
import CheckIcon from "@/components/svg_components/CheckIcon";

interface KybTabItemProps {
    value: string;
    label: string;
    description: string;
    activeTab: string;
    isSignedOff: boolean;
    isLastItem?: boolean;
}

const KybTabItem = ({
    value,
    label,
    description,
    activeTab,
    isSignedOff,
    isLastItem,
}: KybTabItemProps) => {
    return (
        <TabsTrigger
            value={value}
            className={`flex h-[40px] w-full cursor-pointer items-center justify-between gap-1.5 p-0 text-left text-[#414651] !shadow-none data-[state=active]:text-[#A15C07] dark:border-0 dark:bg-[#0C0E12]`}
        >
            <div className="flex h-[50px] gap-[8px]">
                <div className="flex flex-col items-center gap-1">
                    {isSignedOff ? (
                        <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full bg-[#EAAA08]">
                            <CheckIcon strokeColor="#fff" />
                        </span>
                    ) : (
                        <span className="flex h-[24px] w-[24px] items-center justify-center">
                            {activeTab === value ? (
                                <ActiveStepIcon />
                            ) : (
                                <StepIcon />
                            )}
                        </span>
                    )}
                    {!isLastItem && (
                        <VerticalSeparator
                            fillColor={`${isSignedOff ? "#EAAA08" : "#E9EAEB"}`}
                        />
                    )}
                </div>

                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[14px] leading-[20px] font-semibold data-[state=active]:text-[#A15C07]">
                        {label}
                    </h2>

                    <p className="m-0 text-[14px] leading-[20px] font-normal data-[state=active]:text-[#CA8504]">
                        {description}
                    </p>
                </div>
            </div>
        </TabsTrigger>
    );
};

export default KybTabItem;
