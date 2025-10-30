import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { DialogDescription } from "@radix-ui/react-dialog";

interface ModalProps {
    isOpen: boolean;
    title: string;
    description: string;
    Icon: React.ElementType;
    iconBgColor?: string;
    handleModalVisibility: (status: boolean) => void;
    callback?: () => void;
}

const ConfirmationModal = ({
    isOpen,
    title,
    description,
    Icon,
    iconBgColor,
    handleModalVisibility,
    callback,
}: ModalProps) => {
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="w-full overflow-hidden pb-[25px] md:max-w-[400px] dark:border dark:bg-[#13161B]">
                {" "}
                <DialogHeader className="flex flex-col gap-[16px]">
                    <div
                        className="flex h-[48px] w-[48px] items-center justify-center rounded-full"
                        style={{ backgroundColor: iconBgColor }}
                    >
                        <Icon />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                            {title}
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]">
                            {description}
                        </DialogDescription>
                    </div>
                </DialogHeader>
                {/* Rings Pattern */}
                <div className="absolute -top-10 -left-10 z-40 hidden md:block">
                    <div className="absolute top-[-35] left-[-35] z-40 h-[250px] w-[250px] rounded-full border border-[#D5D7DA] opacity-30 dark:hidden" />
                    <div className="absolute top-[-8] left-[-5] h-[190px] w-[190px] rounded-full border border-[#D5D7DA] opacity-30 dark:hidden" />
                    <div className="absolute top-[20px] left-[20px] h-[140px] w-[140px] rounded-full border border-[#D5D7DA] opacity-30 dark:hidden" />
                    <div className="absolute top-[43px] left-[45px] h-[90px] w-[90px] rounded-full border border-[#D5D7DA] opacity-30 dark:hidden" />
                </div>
                <div className="mx-auto mt-[30px] flex w-full flex-col gap-[18px]">
                    <DialogFooter className="flex !justify-start">
                        <Button
                            type="submit"
                            className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] dark:border-[#0C0E12] dark:bg-[#0C0E12] dark:text-white"
                            onClick={() => {
                                callback && callback();
                                handleModalVisibility(false);
                            }}
                            variant="outline"
                        >
                            Okay
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ConfirmationModal;
