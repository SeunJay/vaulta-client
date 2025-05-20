import React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

const AccountSelectModal = ({ isOpen, handleModalVisibility }: Props) => {
    return (
        <Dialog onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="!max-w-[220px] gap-[20px] overflow-hidden pb-[25px] dark:border dark:border-[#373A41]">
                <DialogHeader className="flex flex-col gap-[16px]">
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                            Fund Wallet
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]">
                            Make a transfer to the account details below.
                        </DialogDescription>
                    </div>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
};

export default AccountSelectModal;
