import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Check } from "lucide-react";
import SmallCopyIcon from "@/components/svg_components/SmallCopyIcon";
import OrangeIcon from "@/components/svg_components/OrangeIcon";

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    apiKey: string;
}

const APISecretModal = ({ isOpen, apiKey, handleModalVisibility }: Props) => {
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
        <Dialog open={isOpen}>
            <DialogContent>
                <DialogHeader className="flex flex-col items-center gap-1 md:items-start">
                    <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-white">
                        Get new API Secret
                    </DialogTitle>
                    <DialogDescription className="m-0 text-[12px] leading-[24px] font-normal text-[#535862] dark:text-white">
                        Your API secret key has been successfully generated.
                    </DialogDescription>
                </DialogHeader>

                <div className="mt-[0px] flex flex-col gap-[20px]">
                    <p className="mx-auto my-0 w-[90%] text-center text-[13px] font-medium text-[#131316] md:w-[70%] dark:text-white">
                        Please copy and store it securely - it is required for
                        authenticating all API requests .
                    </p>

                    <div className="mx-auto flex h-auto w-[90%] flex-wrap rounded-[8px] border border-[#E9EAEB] bg-[#FAFAFA] p-[8px] md:max-w-[336px] md:p-[16px]">
                        <p className="m-0 text-[12px] font-medium break-all text-[#181D27]">
                            {apiKey}
                        </p>
                    </div>

                    <div className="mx-auto flex w-[90%] items-center gap-[7px] md:max-w-[190px]">
                        <button
                            className="cursor-pointer"
                            onClick={() => handleCopy(apiKey)}
                        >
                            {isCopied ? (
                                <Check color="#A4A7AE" size={15} />
                            ) : (
                                <SmallCopyIcon />
                            )}
                        </button>

                        <span className="m-0 text-[14px] font-medium text-[#535862]">
                            Copy API Secret Key
                        </span>
                    </div>

                    <div className="mx-auto flex w-fit items-start gap-[16px]">
                        <div className="flex items-center gap-[6px]">
                            <div className="flex h-[22.8px] w-[22.8px] items-center justify-center rounded-[24px] border border-[#e9ca90]">
                                <div className="flex h-[16.8px] w-[16.8px] items-center justify-center rounded-full border-[1.2px] border-[#e4ad45]">
                                    <OrangeIcon />
                                </div>
                            </div>
                        </div>

                        <p className="m-0 text-[12px] text-[#535862]">
                            Once you close this modal, you won’t be able to view
                            this API secret again. If lost, you’ll need to
                            generate a new API secret; doing so will
                            automatically invalidate the previous one.
                        </p>
                    </div>

                    <div className="mx-auto mt-[12px] mb-[20px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:mb-0 md:flex-row md:gap-3">
                        <Button
                            variant="ghost"
                            className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                            type="button"
                            onClick={() => {
                                handleModalVisibility(false);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="primary"
                            className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                            onClick={() => {
                                handleModalVisibility(false);
                            }}
                        >
                            I have Copied it
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default APISecretModal;
