import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import ActiveStepIcon from "@/components/svg_components/ActiveStepIcon";
import StepIcon from "@/components/svg_components/StepIcon";
import CheckIcon from "@/components/svg_components/CheckIcon";
import ConnectorLineIcon from "@/components/svg_components/ConnectorLineIcon";

interface Props {
    value: string;
    label: string;
    step: string;
    activeStep: string;
    isChecked?: boolean;
    isLastItem?: boolean;
    isFetching?: boolean;
    updateActiveStep: (step: string) => void;
}

const LoadingItem = () => {
    return (
        <>
            <div className="flex flex-col items-center gap-0.5">
                <Skeleton className="h-[24px] w-[24px] rounded-full" />

                <Skeleton className="h-[34px] w-[2px]" />
            </div>

            <div className="flex flex-col gap-1">
                <Skeleton className="h-[20px] w-[150px]" />
                <Skeleton className="h-[20px] w-[150px]" />
            </div>
        </>
    );
};

const HistoryItem = ({
    label,
    step,
    activeStep,
    value,
    isChecked = false,
    isLastItem = false,
    isFetching,
    updateActiveStep,
}: Props) => {
    const isActive = step === activeStep;
    return (
        <div
            className="flex cursor-pointer gap-[12px]"
            onClick={() => updateActiveStep(step)}
        >
            {isFetching ? (
                <LoadingItem />
            ) : (
                <>
                    {" "}
                    <div className="flex flex-col items-center gap-0.5">
                        {isChecked ? (
                            <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full bg-[#EAAA08]">
                                <CheckIcon strokeColor="#fff" />
                            </span>
                        ) : (
                            <span className="flex h-[24px] w-[24px] items-center justify-center">
                                {isActive ? (
                                    <ActiveStepIcon width="24" height="24" />
                                ) : (
                                    <StepIcon />
                                )}
                            </span>
                        )}

                        {!isLastItem && (
                            <ConnectorLineIcon
                                strokeColor={`${isActive ? "#CA8504" : isChecked ? "#CA8504" : "#E9EAEB"}`}
                            />
                        )}
                    </div>
                    <div className="flex flex-col gap-1">
                        <h2
                            className={`m-0 text-[14px] font-semibold text-[#414651] dark:text-white ${isActive && "text-[#A15C07]"}`}
                        >
                            {label}
                        </h2>
                        <p
                            className={`m-0 text-[14px] text-[#535862] dark:text-white ${isActive && "text-[#CA8504]"}`}
                        >
                            {value}
                        </p>
                    </div>
                </>
            )}
        </div>
    );
};

export default HistoryItem;
