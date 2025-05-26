import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import AlertCircle from "@/components/svg_components/AlertCircle";
import SmallCopyIcon from "@/components/svg_components/SmallCopyIcon";

interface Props {
    handleModalVisibility: (status: boolean) => void;
}

const BankTransferForm = ({ handleModalVisibility }: Props) => {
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
        <section className="mt-[20px] flex w-full flex-col gap-[20px]">
            <div className="flex w-full flex-col">
                <div className="flex h-[40px] w-full items-center gap-[8px] rounded-[8px] rounded-br-none rounded-bl-none bg-[#FAFAFA] px-[12px] py-[10px]">
                    <AlertCircle />
                    <h2 className="text-[14px] font-medium text-[#181D27] dark:text-white">
                        Account Information
                    </h2>
                </div>

                <div className="flex flex-col gap-[13px] rounded-[8px] rounded-tl-none rounded-tr-none border border-t-0 border-[#E9EAEB] px-[12px] pt-[16px] pb-[12px]">
                    <div className="flex w-full items-center justify-between">
                        <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                            Account Name
                        </h2>
                        <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                            Tunde Dada
                        </h2>
                    </div>
                    <div className="flex w-full items-center justify-between">
                        <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                            Bank Name
                        </h2>
                        <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                            Zenith Bank
                        </h2>
                    </div>
                    <div className="flex w-full items-center justify-between">
                        <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                            Account Number
                        </h2>
                        <h2 className="m-0 flex items-center gap-[10px] text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                            1234567899
                            <button
                                className="cursor-pointer"
                                onClick={() => handleCopy("1234567899")}
                            >
                                {isCopied ? (
                                    <Check color="#067647" size={15} />
                                ) : (
                                    <SmallCopyIcon />
                                )}
                            </button>
                        </h2>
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
