import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { DialogDescription } from "@radix-ui/react-dialog";
import { Spinner } from "@/components/ui/spinner";

interface ModalProps {
    isOpen: boolean;
    loading: boolean;
    isSuccessful: boolean;
    title: string;
    description: string;
    Icon: React.ElementType;
    iconBgColor?: string;
    handleModalVisibility: (status: boolean) => void;
    callback?: () => void;
    handler: () => void;
    onSuccessCallback?: () => void;
}

const AlertModal = ({
    isOpen,
    loading,
    title,
    description,
    Icon,
    iconBgColor,
    handleModalVisibility,
    callback,
    handler,
    isSuccessful,
    onSuccessCallback,
}: ModalProps) => {
    useEffect(() => {
        if (isSuccessful) {
            handleModalVisibility(false);
            onSuccessCallback && onSuccessCallback();
        }
    }, [isSuccessful]);
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="!max-w-[400px] overflow-hidden pb-[25px]">
                {" "}
                <DialogHeader className="flex flex-col gap-[16px]">
                    <div
                        className="flex h-[48px] w-[48px] items-center justify-center rounded-full"
                        style={{ backgroundColor: iconBgColor }}
                    >
                        <Icon />
                    </div>
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27]">
                            {title}
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862]">
                            {description}
                        </DialogDescription>
                    </div>
                </DialogHeader>
                {/* Rings Pattern */}
                <div className="absolute -top-10 -left-10 z-40">
                    <div className="absolute top-[-35] left-[-35] z-40 h-[250px] w-[250px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[-8] left-[-5] h-[190px] w-[190px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[20px] left-[20px] h-[140px] w-[140px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[43px] left-[45px] h-[90px] w-[90px] rounded-full border border-[#D5D7DA] opacity-30" />
                </div>
                <div className="mx-auto mt-[30px] flex w-full flex-col gap-[18px]">
                    <DialogFooter className="flex !justify-start gap-2.5">
                        <Button
                            type="button"
                            className="w-full flex-1 rounded-[5px] border !bg-[#fff] text-[14px] !text-[#414651]"
                            onClick={() => {
                                handleModalVisibility(false);
                                callback && callback();
                            }}
                        >
                            No
                        </Button>
                        <Button
                            type="submit"
                            className="w-full flex-1 rounded-[5px] bg-[#D92D20] text-[14px] !text-[#fff] hover:bg-[#D92D20]"
                            onClick={() => {
                                handler();
                                callback && callback();
                            }}
                        >
                            {loading ? <Spinner /> : "Yes"}
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default AlertModal;
