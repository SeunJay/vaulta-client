import React from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import FlagIcon from "@/components/svg_components/FlagIcon";

interface Props {
    isOpen: boolean;
    comments: string;
    handleModalVisibility: (status: boolean) => void;
}

const FeedbackModal = ({ isOpen, comments, handleModalVisibility }: Props) => {
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="flex w-[90%] max-w-[620px] flex-col gap-[15px] overflow-hidden pb-[20px]">
                <DialogHeader className="flex flex-col gap-[16px]">
                    <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[10px] border border-[#D5D7DA]">
                        <FlagIcon />
                    </div>

                    <DialogTitle className="m-0 text-[15px] leading-[24px] font-semibold text-[#181D27]">
                        Review Comment(s)
                    </DialogTitle>
                </DialogHeader>
                <div className="absolute -top-10 -left-10 z-40">
                    {/* <div className="absolute top-[-35] left-[-35] z-40 h-[250px] w-[250px] rounded-full border border-[#D5D7DA] opacity-30" /> */}
                    <div className="absolute top-[-8] left-[-5] h-[190px] w-[190px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[20px] left-[20px] h-[140px] w-[140px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[43px] left-[45px] h-[90px] w-[90px] rounded-full border border-[#D5D7DA] opacity-30" />
                </div>
                <div className="h-[100px] w-full rounded-[10px] border p-[10px] text-[14px] font-normal text-[#181D27]">
                    {comments}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default FeedbackModal;
