import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import DownloadIcon from "@/components/svg_components/DownloadIcon";
import CopyIcon from "@/components/svg_components/CopyIcon";
import { Check } from "lucide-react";

interface Props {
    updateActiveStep: (step: string) => void;
}

const TwoFACodes = ({ updateActiveStep }: Props) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = async (textToCopy: string) => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            setIsCopied(true);

            setTimeout(() => setIsCopied(false), 1500); // reset copied message
        } catch (err) {
            console.error("Failed to copy: ", err);
        }
    };

    return (
        <div className="flex w-full flex-col items-center justify-center gap-[20px]">
            <p className="m-0 text-[14px] font-medium text-[#131316] dark:text-white">
                Save these codes...
            </p>

            <div className="flex w-[80%] flex-col gap-[8px] rounded-[8px] border border-[#E9EAEB] bg-[#FAFAFA] p-[16px]">
                <div className="mx-auto flex w-[65%] justify-between text-[#181D27]">
                    <h2 className="m-0 text-[13px] font-medium">JBSWY3DP</h2>
                    <h2 className="m-0 text-[13px] font-medium">JBSWY3DP</h2>
                </div>
                <div className="mx-auto flex w-[65%] justify-between text-[#181D27]">
                    <h2 className="m-0 text-[13px] font-medium">JBSWY3DP</h2>
                    <h2 className="m-0 text-[13px] font-medium">JBSWY3DP</h2>
                </div>
                <div className="mx-auto flex w-[65%] justify-between text-[#181D27]">
                    <h2 className="m-0 text-[13px] font-medium">JBSWY3DP</h2>
                    <h2 className="m-0 text-[13px] font-medium">JBSWY3DP</h2>
                </div>
                <div className="mx-auto flex w-[65%] justify-between text-[#181D27]">
                    <h2 className="m-0 text-[13px] font-medium">JBSWY3DP</h2>
                    <h2 className="m-0 text-[13px] font-medium">JBSWY3DP</h2>
                </div>
            </div>

            <div className="mx-auto flex w-[45%] justify-between gap-[20px]">
                <button className="flex cursor-pointer gap-1.5 text-[14px] text-[#535862] dark:text-white">
                    <DownloadIcon />
                    Download
                </button>

                <button
                    className="flex cursor-pointer gap-1.5 text-[14px] text-[#535862] dark:text-white"
                    onClick={() =>
                        handleCopy(
                            "JBSWY3DP JBSWY3DP JBSWY3DP JBSWY3DP JBSWY3DP JBSWY3DP JBSWY3DP",
                        )
                    }
                >
                    {isCopied ? (
                        <Check color="#067647" size={20} />
                    ) : (
                        <CopyIcon />
                    )}
                    Copy all
                </button>
            </div>
            <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => updateActiveStep("qr-code")}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    onClick={() => updateActiveStep("complete-setup")}
                >
                    Next
                </Button>
            </div>
        </div>
    );
};

export default TwoFACodes;
