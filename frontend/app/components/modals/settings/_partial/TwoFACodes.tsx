import React, { useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { Button } from "@/components/ui/button";
import DownloadIcon from "@/components/svg_components/DownloadIcon";
import CopyIcon from "@/components/svg_components/CopyIcon";
import { Check } from "lucide-react";
import { useAppSelector } from "@/redux/hook";
import { getRecoveryCodes } from "@/redux/settings/settingsSlice";
import QRCodeListDocument from "@/components/PDFs/2FAPDF";

interface Props {
    updateActiveStep: (step: string) => void;
}

const TwoFACodes = ({ updateActiveStep }: Props) => {
    const [isCopied, setIsCopied] = useState(false);
    const recoveryCodes = useAppSelector(getRecoveryCodes);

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

            <div className="mx-auto grid w-[80%] grid-cols-2 gap-[8px] rounded-[8px] border border-[#E9EAEB] bg-[#FAFAFA] p-[16px]">
                {recoveryCodes.map(code => (
                    <h2
                        className="m-0 text-center text-[13px] font-medium"
                        key={code}
                    >
                        {code}
                    </h2>
                ))}
            </div>

            <div className="mx-auto flex w-[45%] justify-between gap-[20px]">
                <PDFDownloadLink
                    document={<QRCodeListDocument codes={recoveryCodes} />}
                    fileName="codes.pdf"
                >
                    <button className="flex cursor-pointer gap-1.5 text-[14px] text-[#535862] dark:text-white">
                        <DownloadIcon />
                        Download
                    </button>
                </PDFDownloadLink>

                <button
                    className="flex cursor-pointer gap-1.5 text-[14px] text-[#535862] dark:text-white"
                    onClick={() => handleCopy(recoveryCodes.join(" "))}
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
