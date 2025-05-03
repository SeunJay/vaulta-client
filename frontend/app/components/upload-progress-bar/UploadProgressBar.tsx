import React from "react";

interface Props {
    totalSteps: number;
    currentStep: number;
    isComplete: boolean;
    fillColor: string;
    className?: string;
    isCompleteColor?: string;
}

const UploadProgressBar = ({
    totalSteps,
    currentStep,
    isComplete,
    fillColor,
    className,
    isCompleteColor,
}: Props) => {
    return (
        <div
            className={`relative flex h-[8px] w-full gap-2 rounded-[15px] bg-[#E9EAEB] p-0`}
        >
            <div
                className={`${isComplete ? "rounded-[15px] bg-[#34A853]" : "rounded-[15px] bg-[#f5f5f6]"}`}
                style={{
                    backgroundColor: !isComplete ? fillColor : isCompleteColor,
                    width: `${100 * (currentStep / totalSteps)}%`,
                }}
            ></div>

            {/* <span className="absolute -top-[4px] -right-8 text-[#414651] text-[11px]">
                {currentStep}%
            </span> */}
        </div>
    );
};

export default UploadProgressBar;
