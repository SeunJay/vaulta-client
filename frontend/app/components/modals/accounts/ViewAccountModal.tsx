import React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

const ViewAccountModal = ({ isOpen, handleModalVisibility }: Props) => {
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="!max-w-[640px] gap-0 overflow-hidden pb-[25px] dark:border dark:border-[#373A41]">
                <DialogHeader className="flex flex-col gap-[16px]">
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                            View Details
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]"></DialogDescription>
                    </div>
                </DialogHeader>

                <div className="mt-4 flex w-full items-center rounded-tl-[8px] rounded-tr-[8px] bg-[#FAFAFA] px-[12px] py-[10px] dark:border dark:border-[#373A41] dark:bg-[#000]">
                    <h2 className="text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                        Account Information
                    </h2>
                </div>
                <div className="flex w-full flex-col gap-[13px] rounded-br-[8px] rounded-bl-[8px] border border-t-0 border-[#E9EAEB] px-[12px] py-[16px] dark:border-[#373A41]">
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
                            Account Number
                        </h2>
                        <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                            1234567899
                        </h2>
                    </div>

                    <div className="flex w-full items-center justify-between">
                        <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                            Routing Number
                        </h2>
                        <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                            1234567899
                        </h2>
                    </div>

                    <div className="flex w-full items-center justify-between">
                        <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                            Account Type
                        </h2>
                        <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                            Savings
                        </h2>
                    </div>

                    <div className="flex w-full items-center justify-between">
                        <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                            Bank Address
                        </h2>
                        <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                            5a Columbia Street, 5th FLoor, US
                        </h2>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ViewAccountModal;
