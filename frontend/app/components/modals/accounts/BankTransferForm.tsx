import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import CopyIcon from "@/components/svg_components/CopyIcon";
import { Check } from "lucide-react";
import { toast } from "react-toastify";

interface Props {
    handleModalVisibility: (status: boolean) => void;
}

const BankTransferForm = ({ handleModalVisibility }: Props) => {
    const [isCopied, setIsCopied] = useState(false);
    const [textToCopy, setTextToCopy] = useState("");

    const handleCopy = async (textToCopy: string) => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            setIsCopied(true);
            toast.success("Copied successfully", {
                position: "top-right",
            });
            setTimeout(() => setIsCopied(false), 1500); // reset copied message
        } catch (err) {
            console.error("Failed to copy: ", err);
        }
    };

    return (
        <section className="mt-[20px] flex w-full flex-col gap-[20px]">
            <div className="flex flex-col gap-[6px]">
                <h2 className="m-0 text-[14px] leading-[20px] font-medium text-[#414651] dark:text-[#fff]">
                    Account Name
                </h2>

                <div className="flex h-[40px] w-full items-center rounded-[8px] border border-[#D5D7DA] px-[14px] py-[10px]">
                    <span className="text-[14px] font-normal text-[#181D27] dark:text-[#fff]">
                        Tunde Dada
                    </span>
                </div>
            </div>

            <div className="flex flex-col gap-[6px]">
                <h2 className="m-0 text-[14px] leading-[20px] font-medium text-[#414651] dark:text-[#fff]">
                    Account Number
                </h2>

                <div className="flex w-full">
                    <div className="flex h-[40px] w-[80%] items-center rounded-[8px] rounded-r-none border border-r-0 border-[#D5D7DA] px-[14px] py-[10px]">
                        <span className="text-[14px] font-normal text-[#181D27] dark:text-[#fff]">
                            0123456789
                        </span>
                    </div>
                    <div
                        className="flex h-[40px] w-[98px] cursor-pointer items-center gap-[6px] rounded-[8px] rounded-l-none border border-[#D5D7DA] px-[15px] py-[10px]"
                        onClick={() => {
                            handleCopy("0123456789");
                        }}
                    >
                        <CopyIcon />

                        <span className="text-[14px] font-medium text-[#414651]">
                            {isCopied ? (
                                <Check className="h-4 w-4 text-[#067647]" />
                            ) : (
                                "Copy"
                            )}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-[6px]">
                <h2 className="m-0 text-[14px] leading-[20px] font-medium text-[#414651] dark:text-[#fff]">
                    Routing Number
                </h2>

                <div className="flex w-full">
                    <div className="flex h-[40px] w-[80%] items-center rounded-[8px] rounded-r-none border border-r-0 border-[#D5D7DA] px-[14px] py-[10px]">
                        <span className="text-[14px] font-normal text-[#181D27] dark:text-[#fff]">
                            0123456700
                        </span>
                    </div>
                    <div
                        className="flex h-[40px] w-[98px] cursor-pointer items-center gap-[6px] rounded-[8px] rounded-l-none border border-[#D5D7DA] px-[15px] py-[10px]"
                        onClick={() => {
                            handleCopy("0123456700");
                        }}
                    >
                        <CopyIcon />
                        <span className="text-[14px] font-medium text-[#414651]">
                            Copy
                        </span>
                    </div>
                </div>
            </div>

            <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => handleModalVisibility(false)}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    onClick={() => handleModalVisibility(false)}
                >
                    Done
                </Button>
            </div>
        </section>
    );
};

export default BankTransferForm;
