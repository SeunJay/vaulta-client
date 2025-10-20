import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import ActiveStepIcon from "@/components/svg_components/ActiveStepIcon";
import StepIcon from "@/components/svg_components/StepIcon";
import CheckIcon from "@/components/svg_components/CheckIcon";
import ConnectorLineIcon from "@/components/svg_components/ConnectorLineIcon";

interface HistoryItemProps {
    value: string;
    label: string;
    step: string;
    activeStep: string;
    isChecked?: boolean;
    isLastItem?: boolean;
    isFetching?: boolean;
    updateActiveStep: (step: string) => void;
}

const LoadingItem = React.memo(() => (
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
));

LoadingItem.displayName = 'LoadingItem';

const HistoryItem: React.FC<HistoryItemProps> = React.memo(({ 
    label,
    step,
    activeStep,
    value,
    isChecked = false,
    isLastItem = false,
    isFetching = false,
    updateActiveStep,
}) => {
    const isActive = step === activeStep;
    const connectorColor = isActive || isChecked ? "#CA8504" : "#E9EAEB";
    
    const handleClick = React.useCallback(() => {
        updateActiveStep(step);
    }, [updateActiveStep, step]);
    
    const labelClass = `m-0 text-[14px] font-semibold text-[#414651] dark:text-white ${isActive ? "text-[#A15C07]" : ""}`;
    const valueClass = `m-0 text-[14px] text-[#535862] dark:text-white ${isActive ? "text-[#CA8504]" : ""}`;
    
    if (isFetching) {
        return (
            <div className="flex cursor-pointer gap-[12px]">
                <LoadingItem />
            </div>
        );
    }

    return (
        <div className="flex cursor-pointer gap-[12px]" onClick={handleClick}>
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
                    <ConnectorLineIcon strokeColor={connectorColor} />
                )}
            </div>
            
            <div className="flex flex-col gap-1">
                <h2 className={labelClass}>{label}</h2>
                <p className={valueClass}>{value}</p>
            </div>
        </div>
    );
});

HistoryItem.displayName = 'HistoryItem';

export default HistoryItem;
